"""Migration preparation preserves originals and exposes differences without merging."""
import hashlib
import json
from pathlib import Path
import sqlite3

import pytest

from backend import db as storage
from backend import deployment_snapshot as snapshot
from backend.source_index import load_exclude_paid_training, load_listing_scope, load_sources


STAMP = '2026-12-04T01:00:00+00:00'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def source(identifier='official', **extra):
    return {'id': identifier, 'name': identifier, 'kind': 'html',
            'url': f'https://example.test/{identifier}', **extra}


def profile(path, **value):
    path.write_text(json.dumps({'sources': [source()], **value}))
    return path


def database(path, *, event_name='event-one', review='approved'):
    db = storage.connect(path)
    db.execute('INSERT INTO sources(id,name,url,kind) VALUES (?,?,?,?)',
               ('official', 'Official', 'https://example.test/', 'html'))
    db.execute('INSERT INTO events VALUES (?,?,?)', (event_name, '{"edition":"2026"}', STAMP))
    db.execute('''INSERT INTO announcements(id,event_id,source_id,url,payload,first_seen,last_seen,changed_at)
                  VALUES (1,?,?,?,?,?,?,?)''',
               (event_name, 'official', 'https://example.test/event', '{"saved":"evidence"}', STAMP, STAMP, STAMP))
    db.execute('INSERT INTO revisions(announcement_id,observed_at,facts_json,evidence_json,source_id) VALUES (?,?,?,?,?)',
               (1, STAMP, '{"name":"original"}', '{"quote":"retained"}', 'official'))
    db.execute('INSERT INTO retired_event_keys VALUES (?,?)', ('opaque-retired-identity', STAMP))
    db.execute('INSERT INTO learning_auto_reviews VALUES (?,?,?,?,?,?,?,?,?)',
               ('candidate', 'official', 'aws_student_rewards', 1, review, 'Saved decision', STAMP, STAMP, 'offer'))
    db.execute('INSERT INTO learning_auto_review_history VALUES (?,?,?,?,?,?,?,?,?)',
               (1, 'candidate', 'official', 'aws_student_rewards', 1, review, 'Saved decision', STAMP, '{}'))
    db.execute('INSERT INTO global_opportunities VALUES (?,?,?,?,?)',
               ('manual-offer', 'official', '{"kind":"manual"}', STAMP, STAMP))
    db.execute('INSERT INTO global_opportunity_revisions VALUES (?,?,?,?)',
               (1, 'manual-offer', STAMP, '{"original":"offer"}'))
    db.commit()
    db.close()
    return path


@pytest.fixture
def inputs(tmp_path):
    return {'served_database': database(tmp_path / 'served-original.sqlite3'),
            'scheduled_database': database(tmp_path / 'scheduled-original.sqlite3', review='needs_review'),
            'served_sources': profile(tmp_path / 'served-original.json'),
            'scheduled_sources': profile(tmp_path / 'scheduled-original.json'),
            'output': tmp_path / 'bundle'}


def read_json(path):
    return json.loads(path.read_text())


def all_rows(path):
    with sqlite3.connect(path.as_uri() + '?mode=ro', uri=True) as db:
        names = [row[0] for row in db.execute("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name")]
        return {name: sorted(db.execute('SELECT * FROM "' + name.replace('"', '""') + '"').fetchall(), key=repr)
                for name in names}


def test_separate_snapshots_preserve_every_table_and_flag_review_holds(inputs, monkeypatch):
    from backend import network
    monkeypatch.setattr(network, 'Client', lambda *a, **kw: pytest.fail('Snapshot preparation must never collect'))
    before_hashes = {name: digest(path) for name, path in inputs.items() if name != 'output'}
    before_rows = {name: all_rows(inputs[f'{name}_database']) for name in ('served', 'scheduled')}
    report = snapshot.prepare_deployment_snapshot(**inputs)
    output = inputs['output']
    assert report['publish_ready'] is False and report['status'] == 'review_required'
    assert not (output / 'INCOMPLETE.json').exists()
    assert report['unresolved_difference_count'] > 0
    for label in ('served', 'scheduled'):
        assert all_rows(output / f'{label}.sqlite3') == before_rows[label]
        inventory = read_json(output / f'{label}.inventory.json')
        assert set(inventory['tables']) == set(before_rows[label])
        for name, rows in before_rows[label].items():
            assert inventory['tables'][name]['row_count'] == len(rows)
        assert inventory['tables']['revisions']['rows'][0]['values']['evidence_json'] == '{"quote":"retained"}'
        assert inventory['tables']['global_opportunities']['rows'][0]['values']['checked_at'] == STAMP
        assert inventory['tables']['retired_event_keys']['rows'][0]['key'] == {'key': 'opaque-retired-identity'}
        assert digest(output / f'{label}.sqlite3') == report['snapshots'][label]['database_sha256']
    comparison = read_json(output / 'comparison.json')
    changed = comparison['tables']['learning_auto_reviews']['changed_shared_rows'][0]
    assert changed['columns']['status']['served'] == 'approved'
    assert changed['columns']['status']['scheduled'] == 'needs_review'
    assert comparison['tables']['learning_auto_review_history']['changed_shared_rows']
    for name, before in before_hashes.items():
        assert digest(inputs[name]) == before
    assert output.stat().st_mode & 0o777 == 0o700
    assert all(path.stat().st_mode & 0o777 == 0o600 for path in output.iterdir())


def test_comparison_is_deterministic_and_tracks_unique_ids_schema_and_no_pk_rows(inputs, tmp_path):
    with sqlite3.connect(inputs['scheduled_database']) as db:
        db.execute('INSERT INTO events VALUES (?,?,?)', ('scheduled-only', '{}', STAMP))
        db.execute('CREATE TABLE extra_history(value BLOB)')
        db.executemany('INSERT INTO extra_history VALUES (?)', [(b'\x00\xff',), (b'\x00\xff',)])
        db.execute('CREATE INDEX extra_events_index ON events(first_seen)')
    with sqlite3.connect(inputs['served_database']) as db:
        db.execute('CREATE TABLE extra_history(value BLOB)')
        db.execute('INSERT INTO extra_history VALUES (?)', (b'\x00\xff',))
    first = snapshot.prepare_deployment_snapshot(**inputs)
    second_path = tmp_path / 'second'
    snapshot.prepare_deployment_snapshot(**{**inputs, 'output': second_path})
    assert (inputs['output'] / 'comparison.json').read_bytes() == (second_path / 'comparison.json').read_bytes()
    diff = read_json(inputs['output'] / 'comparison.json')
    assert diff['tables']['events']['only_scheduled'] == [{'id': 'scheduled-only'}]
    assert diff['schema']['only_scheduled'] == [{'type': 'index', 'name': 'extra_events_index'}]
    assert len(diff['tables']['extra_history']['only_scheduled']) == 1
    inventory = read_json(inputs['output'] / 'scheduled.inventory.json')
    assert inventory['tables']['extra_history']['key_strategy'] == 'row_hash_multiset'
    assert inventory['tables']['extra_history']['rows'][0]['values']['value'] == {'$sqlite_blob_base64': 'AP8='}
    assert first['publish_ready'] is False


def test_flattening_preserves_effective_scope_overrides_manual_sources_and_leaf_window(inputs, tmp_path):
    parent = profile(tmp_path / 'parent.json', listing_scope='philippines', online_scope='public',
                     exclude_paid_training=True, listing_window_days=45,
                     sources=[source('base', kind='opportunity_calendar'), source('excluded')])
    manual = source('reviewed-ignite', kind='reviewed_submission', collection_tier='manual')
    local = source('new-calendar', kind='opportunity_calendar', online_scope='verified', listing_scope='philippines')
    served = profile(inputs['served_sources'], extends=parent.name, exclude_sources=['excluded'],
                     sources=[manual, local], source_overrides={'base': {'enabled': False, 'hide_saved_events': True}})
    expected = load_sources(served)
    snapshot.prepare_deployment_snapshot(**inputs)
    flattened = inputs['output'] / 'served.sources.json'
    value = read_json(flattened)
    assert not {'extends', 'source_overrides', 'exclude_sources', 'online_scope', 'listing_window_days'}.intersection(value)
    assert load_listing_scope(flattened) == 'philippines'
    assert load_exclude_paid_training(flattened) is True
    actual = load_sources(flattened)
    for row in expected:
        if row['kind'] == 'reviewed_submission':
            row['listing_scope'] = 'philippines'
    assert actual == expected
    assert next(row for row in actual if row['id'] == 'new-calendar')['online_scope'] == 'verified'
    report = read_json(inputs['output'] / 'report.json')
    assert report['snapshots']['served']['profile_normalizations'][0]['source_id'] == 'reviewed-ignite'
    assert len(report['snapshots']['served']['profile_dependencies']) == 2


def test_flattening_preserves_index_order_with_local_empty_index(inputs, tmp_path):
    index = tmp_path / 'index.json'
    index.write_text('{"publishers":[]}')
    profile(inputs['served_sources'], publisher_index=index.name, sources=[
        source('tavily', kind='tavily'), source('search', kind='opportunity_search'), source('first')])
    expected = load_sources(inputs['served_sources'])
    snapshot.prepare_deployment_snapshot(**inputs)
    flat = inputs['output'] / 'served.sources.json'
    assert load_sources(flat) == expected
    assert read_json(flat)['publisher_index'] == 'empty-publisher-index.json'
    assert read_json(inputs['output'] / 'empty-publisher-index.json') == {'publishers': []}


def test_nonrepresentable_active_source_scope_fails_before_creating_output(inputs, tmp_path):
    parent = profile(tmp_path / 'parent.json', listing_scope='philippines')
    profile(inputs['served_sources'], extends=parent.name, sources=[source('later-source', listing_scope='all')])
    with pytest.raises(snapshot.SnapshotError, match='Cannot flatten differing app/source listing scope'):
        snapshot.prepare_deployment_snapshot(**inputs)
    assert not inputs['output'].exists()


def test_wal_commit_is_copied_without_source_checkpoint_or_retention(inputs):
    writer = sqlite3.connect(inputs['served_database'])
    try:
        assert writer.execute('PRAGMA journal_mode=WAL').fetchone()[0] == 'wal'
        writer.execute('INSERT INTO events VALUES (?,?,?)', ('uncheckpointed', '{}', '2000-01-01'))
        writer.commit()
        main_before = digest(inputs['served_database'])
        wal = Path(str(inputs['served_database']) + '-wal')
        wal_before = digest(wal)
        snapshot.prepare_deployment_snapshot(**inputs)
        assert digest(inputs['served_database']) == main_before
        assert digest(wal) == wal_before
        assert writer.execute('PRAGMA journal_mode').fetchone()[0] == 'wal'
        copied = all_rows(inputs['output'] / 'served.sqlite3')
        assert any(row[0] == 'uncheckpointed' for row in copied['events'])
        assert not list(inputs['output'].glob('*-wal'))
    finally:
        writer.close()


def test_each_database_snapshot_is_pinned_before_a_concurrent_commit(inputs, monkeypatch):
    original = snapshot._copy_database
    called = False
    def copy_with_writer(source_db, target):
        nonlocal called
        if not called:
            called = True
            with sqlite3.connect(inputs['scheduled_database']) as writer:
                writer.execute('INSERT INTO events VALUES (?,?,?)', ('concurrent', '{}', STAMP))
        original(source_db, target)
    monkeypatch.setattr(snapshot, '_copy_database', copy_with_writer)
    snapshot.prepare_deployment_snapshot(**inputs)
    assert any(row[0] == 'concurrent' for row in all_rows(inputs['scheduled_database'])['events'])
    assert not any(row[0] == 'concurrent' for row in all_rows(inputs['output'] / 'scheduled.sqlite3')['events'])


@pytest.mark.parametrize('kind', ['directory', 'file', 'output_symlink', 'parent_symlink'])
def test_existing_or_symlink_outputs_are_never_modified(inputs, tmp_path, kind):
    output = inputs['output']
    if kind == 'directory':
        output.mkdir(); (output / 'keep').write_text('preserve')
    elif kind == 'file':
        output.write_text('preserve')
    elif kind == 'output_symlink':
        output.symlink_to(inputs['served_database'])
    else:
        parent = tmp_path / 'alias'; parent.symlink_to(tmp_path, target_is_directory=True)
        inputs['output'] = parent / 'new-output'
    before = digest(inputs['served_database'])
    with pytest.raises(snapshot.SnapshotError):
        snapshot.prepare_deployment_snapshot(**inputs)
    assert digest(inputs['served_database']) == before
    if kind == 'directory': assert (output / 'keep').read_text() == 'preserve'
    if kind == 'file': assert output.read_text() == 'preserve'
    assert not (tmp_path / 'new-output').exists()


@pytest.mark.parametrize('kind', ['symlink_database', 'symlink_profile', 'symlink_parent_profile',
                                 'symlink_before_parent_traversal', 'inheritance_cycle'])
def test_ambiguous_source_paths_and_cycles_are_refused(inputs, tmp_path, kind):
    if kind == 'symlink_database':
        alias = tmp_path / 'alias.sqlite3'; alias.symlink_to(inputs['served_database'])
        inputs['served_database'] = alias
    elif kind == 'symlink_profile':
        alias = tmp_path / 'alias.json'; alias.symlink_to(inputs['served_sources'])
        inputs['served_sources'] = alias
    elif kind == 'symlink_parent_profile':
        alias = tmp_path / 'alias.json'; alias.symlink_to(inputs['scheduled_sources'])
        profile(inputs['served_sources'], sources=[], extends=alias.name)
    elif kind == 'symlink_before_parent_traversal':
        nested = tmp_path / 'nested'; nested.mkdir()
        alias = tmp_path / 'alias'; alias.symlink_to(nested, target_is_directory=True)
        profile(inputs['served_sources'], sources=[], extends='alias/../scheduled-original.json')
    else:
        profile(inputs['served_sources'], sources=[], extends=inputs['served_sources'].name)
    with pytest.raises(snapshot.SnapshotError):
        snapshot.prepare_deployment_snapshot(**inputs)
    assert not inputs['output'].exists()


@pytest.mark.parametrize('kind', ['owner_only', 'mixed_owner', 'unrelated', 'view_only', 'missing'])
def test_non_event_or_owner_databases_are_rejected_before_copy(inputs, tmp_path, kind):
    bad = tmp_path / 'bad.sqlite3'
    if kind == 'mixed_owner':
        database(bad)
    if kind != 'missing':
        with sqlite3.connect(bad) as db:
            if 'owner' in kind:
                db.execute('CREATE TABLE owner_sessions(token TEXT)')
            elif kind == 'view_only':
                db.execute("CREATE VIEW events AS SELECT 'x' AS id")
            else:
                db.execute('CREATE TABLE unrelated(value TEXT)')
    inputs['scheduled_database'] = bad
    before = digest(bad) if bad.exists() else None
    with pytest.raises(snapshot.SnapshotError):
        snapshot.prepare_deployment_snapshot(**inputs)
    assert not inputs['output'].exists()
    if before: assert digest(bad) == before


def test_owner_config_alias_rejected_without_reading_credentials(inputs, tmp_path, monkeypatch):
    owner_root = tmp_path / 'fake-root/data/owner'
    owner_root.mkdir(parents=True)
    credential = owner_root / 'config.json'
    credential.write_text('must not read')
    alias = tmp_path / 'innocent-name.json'; alias.hardlink_to(credential)
    monkeypatch.setattr(snapshot, 'ROOT', tmp_path / 'fake-root')
    original = Path.read_bytes
    def guarded(path):
        if path.samefile(credential): pytest.fail('Owner credential file was read')
        return original(path)
    monkeypatch.setattr(Path, 'read_bytes', guarded)
    with pytest.raises(snapshot.SnapshotError, match='Owner files'):
        snapshot.prepare_deployment_snapshot(**{**inputs, 'served_sources': alias})
    assert not inputs['output'].exists()


def test_new_output_cannot_be_inside_a_database_or_protected_path(inputs, tmp_path, monkeypatch):
    with pytest.raises(snapshot.SnapshotError):
        snapshot.prepare_deployment_snapshot(**{**inputs, 'output': inputs['served_database'] / 'child'})
    (tmp_path / 'data').mkdir()
    monkeypatch.setattr(snapshot, 'ROOT', tmp_path)
    with pytest.raises(snapshot.SnapshotError, match='protected production database'):
        snapshot.prepare_deployment_snapshot(**{**inputs, 'output': tmp_path / 'data/ctfinder.sqlite3'})
    assert not (tmp_path / 'data/ctfinder.sqlite3').exists()


@pytest.mark.parametrize('relative', ['frontend/public/snapshot', 'frontend/dist/snapshot',
                                    'data/../frontend/public/snapshot', 'backend/snapshot'])
def test_repository_outputs_cannot_expose_private_snapshots(inputs, tmp_path, monkeypatch, relative):
    root = tmp_path / 'repo'
    for name in ('data', 'frontend/public', 'frontend/dist', 'backend'):
        (root / name).mkdir(parents=True, exist_ok=True)
    monkeypatch.setattr(snapshot, 'ROOT', root)
    destination = root / relative
    with pytest.raises(snapshot.SnapshotError, match='Repository outputs must be under ignored data/'):
        snapshot.prepare_deployment_snapshot(**{**inputs, 'output': destination})
    assert not destination.exists()


def test_repository_data_and_explicit_external_outputs_are_allowed(inputs, tmp_path, monkeypatch):
    root = tmp_path / 'repo'; (root / 'data').mkdir(parents=True)
    monkeypatch.setattr(snapshot, 'ROOT', root)
    for output in (root / 'data/snapshot', tmp_path / 'external-snapshot'):
        assert snapshot.prepare_deployment_snapshot(**{**inputs, 'output': output})['publish_ready'] is False


def test_symlink_output_route_is_rejected_before_parent_traversal(inputs, tmp_path):
    nested = tmp_path / 'nested'; nested.mkdir()
    alias = tmp_path / 'alias'; alias.symlink_to(nested, target_is_directory=True)
    with pytest.raises(snapshot.SnapshotError, match='Symlink paths are not allowed'):
        snapshot.prepare_deployment_snapshot(**{**inputs, 'output': alias / '../bundle'})
    assert not inputs['output'].exists()


def test_foreign_key_violations_are_visible_and_never_repaired(inputs):
    with sqlite3.connect(inputs['scheduled_database']) as db:
        db.execute("UPDATE announcements SET event_id='missing-event'")
    before = digest(inputs['scheduled_database'])
    snapshot.prepare_deployment_snapshot(**inputs)
    inv = read_json(inputs['output'] / 'scheduled.inventory.json')
    diff = read_json(inputs['output'] / 'comparison.json')
    assert inv['foreign_key_violations']
    assert {'kind': 'foreign_key_violations', 'snapshot': 'scheduled'} in diff['unresolved_differences']
    assert digest(inputs['scheduled_database']) == before


def test_changed_sqlite_value_types_are_not_hidden_by_python_numeric_equality(inputs):
    for label, number in [('served', 1), ('scheduled', 1.0)]:
        with sqlite3.connect(inputs[f'{label}_database']) as db:
            db.execute('CREATE TABLE typed_values(id TEXT PRIMARY KEY, value)')
            db.execute('INSERT INTO typed_values VALUES (?,?)', ('same', number))
    snapshot.prepare_deployment_snapshot(**inputs)
    changed = read_json(inputs['output'] / 'comparison.json')['tables']['typed_values']['changed_shared_rows'][0]
    assert type(changed['columns']['value']['served']) is int
    assert type(changed['columns']['value']['scheduled']) is float


def test_source_profile_change_during_copy_prevents_a_completed_report(inputs, monkeypatch):
    original = snapshot._copy_database
    changed = False
    def changing_profile(source_db, target):
        nonlocal changed
        original(source_db, target)
        if not changed:
            changed = True
            profile(inputs['served_sources'], exclude_paid_training=True)
    monkeypatch.setattr(snapshot, '_copy_database', changing_profile)
    with pytest.raises(snapshot.SnapshotError, match='Source configuration changed during preparation'):
        snapshot.prepare_deployment_snapshot(**inputs)
    assert (inputs['output'] / 'INCOMPLETE.json').exists()
    assert not (inputs['output'] / 'report.json').exists()


def test_failure_leaves_explicit_incomplete_marker_without_ready_report(inputs, monkeypatch):
    def failed_copy(*args):
        raise OSError('Simulated disk failure')
    monkeypatch.setattr(snapshot, '_copy_database', failed_copy)
    with pytest.raises(OSError, match='Simulated disk failure'):
        snapshot.prepare_deployment_snapshot(**inputs)
    assert read_json(inputs['output'] / 'INCOMPLETE.json')['publish_ready'] is False
    assert not (inputs['output'] / 'report.json').exists()


def test_cli_requires_every_input_and_reports_review_required(inputs, capsys, monkeypatch):
    monkeypatch.setenv('CTF_DATABASE', str(inputs['served_database']))
    with pytest.raises(SystemExit) as missing:
        snapshot.main(['--output', str(inputs['output'])])
    assert missing.value.code == 2 and not inputs['output'].exists()
    capsys.readouterr()
    args = [part for key, value in inputs.items() for part in ('--' + key.replace('_', '-'), str(value))]
    assert snapshot.main(args) == 0
    message = json.loads(capsys.readouterr().out)
    assert message['status'] == 'review_required' and message['publish_ready'] is False
    with pytest.raises(SystemExit) as existing:
        snapshot.main(args)
    assert existing.value.code == 2
    assert 'existing outputs are never replaced' in capsys.readouterr().err
