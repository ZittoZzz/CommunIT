"""Prepare two private, separate migration snapshots without collecting or merging.

Every input is explicit. Source databases are opened with SQLite mode=ro; only
the new output directory is written. A report describes stored state, not public
eligibility or permission to publish it. Run with --help for the required paths.
"""
from __future__ import annotations

import argparse
import base64
from contextlib import ExitStack, closing
from datetime import datetime, timezone
import hashlib
import json
import math
import os
from pathlib import Path
import sqlite3

from .source_index import load_exclude_paid_training, load_listing_scope, load_sources

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_COLUMNS = {
    'events': {'id', 'identity_json', 'first_seen'},
    'announcements': {'id', 'event_id', 'source_id', 'url', 'payload', 'first_seen', 'last_seen'},
    'sources': {'id', 'name', 'url', 'kind'},
}
PRIVATE_TABLES = {'owner_sessions', 'owner_limits', 'analytics_events'}
TRANSFORMS = {'extends', 'publisher_index', 'exclude_sources', 'source_overrides',
              'sources', 'online_scope', 'listing_scope', 'exclude_paid_training'}


class SnapshotError(ValueError):
    """An unsafe or non-equivalent preparation request."""


def _json(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)


def _digest(value):
    return hashlib.sha256(_json(value).encode()).hexdigest()


def _file_digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def _plain_path(value):
    # Check the lexical route before removing '..': a symlink followed by '..'
    # can resolve somewhere different from os.path.abspath's lexical result.
    raw = Path(value)
    if not raw.is_absolute():
        raw = Path.cwd() / raw
    if any(part.is_symlink() for part in (raw, *raw.parents)):
        raise SnapshotError(f'Symlink paths are not allowed: {raw}')
    path = Path(os.path.abspath(raw))
    return path


def _owner_path(path):
    owner_root = ROOT / 'data/owner'
    if path == owner_root or owner_root in path.parents:
        raise SnapshotError('Owner files must be handled separately; they are not snapshot inputs or outputs.')
    private_paths = [owner_root / 'config.json', owner_root / 'analytics.sqlite3']
    private_paths.extend(Path(os.environ[name]) for name in ('COMMUNIT_OWNER_CONFIG', 'COMMUNIT_ANALYTICS_DATABASE')
                         if os.environ.get(name))
    for other in private_paths:
        other = other.resolve()
        if path == other or other in path.parents or (path.exists() and other.exists() and path.samefile(other)):
            raise SnapshotError('Owner files must be handled separately; they are not snapshot inputs or outputs.')


def _input(value):
    path = _plain_path(value)
    _owner_path(path)
    if not path.is_file():
        raise SnapshotError(f'Input must be an existing regular file: {path}')
    return path


def _quote(name):
    return '"' + name.replace('"', '""') + '"'


def _read_only(path):
    db = sqlite3.connect(path.as_uri() + '?mode=ro', uri=True, timeout=30)
    try:
        db.row_factory = sqlite3.Row
        db.execute('PRAGMA query_only=ON')
        db.execute('BEGIN')
    except Exception:
        db.close()
        raise
    return db


def _validate_database(db):
    tables = {row['name'] for row in db.execute("SELECT name FROM sqlite_schema WHERE type='table'")}
    if PRIVATE_TABLES.intersection(tables) or any(name.startswith('owner_') for name in tables):
        raise SnapshotError('Owner/analytics databases cannot be copied by this tool, even alongside event tables.')
    for name, required in REQUIRED_COLUMNS.items():
        if name not in tables:
            raise SnapshotError(f'Not an event database: missing table {name}')
        columns = {row['name'] for row in db.execute(f'PRAGMA table_info({_quote(name)})')}
        if required - columns:
            raise SnapshotError(f'Not an event database: {name} is missing required columns')


def _profile_documents(path, parents=()):
    path = _input(path)
    if path in parents:
        raise SnapshotError('Source configuration inheritance cycle')
    raw = path.read_bytes()
    value = json.loads(raw)
    if not isinstance(value, dict) or not isinstance(value.get('sources'), list):
        raise SnapshotError(f'Not a source configuration: {path}')
    documents = []
    if value.get('extends'):
        if not isinstance(value['extends'], str):
            raise SnapshotError('extends must be a configuration path')
        documents.extend(_profile_documents(path.parent / value['extends'], (*parents, path)))
    documents.append({'path': str(path), 'kind': 'configuration',
                      'sha256': hashlib.sha256(raw).hexdigest(), 'value': value})
    if value.get('publisher_index'):
        if not isinstance(value['publisher_index'], str):
            raise SnapshotError('publisher_index must be a file path')
        index_path = _input(path.parent / value['publisher_index'])
        index_raw = index_path.read_bytes()
        documents.append({'path': str(index_path), 'kind': 'publisher_index',
                          'sha256': hashlib.sha256(index_raw).hexdigest(), 'value': json.loads(index_raw)})
    return documents


def _flatten_profile(path):
    documents = _profile_documents(path)
    leaf = next(item['value'] for item in documents if item['path'] == str(path))
    sources = load_sources(path)
    scope = load_listing_scope(path)
    exclude = load_exclude_paid_training(path)
    # app.py intentionally reads the listing window from the leaf only. It is
    # not inherited, unlike scope/exclude_paid_training. Keep that distinction.
    window = leaf.get('listing_window_days')
    if window is not None and (not isinstance(window, int) or isinstance(window, bool) or window <= 0):
        raise SnapshotError('listing_window_days must be a positive integer')
    flat = {key: value for key, value in leaf.items() if key not in TRANSFORMS}
    flat['exclude_paid_training'] = exclude
    normalized = []
    if scope != 'all':
        flat['listing_scope'] = scope
        for source in sources:
            if source.get('listing_scope') == scope:
                continue
            # A manual reviewed submission never fetches or runs the ingestion
            # scope gate. Recording the app's scope does not change its behavior.
            if source['kind'] != 'reviewed_submission':
                raise SnapshotError(f"Cannot flatten differing app/source listing scope without changing behavior: {source['id']}")
            normalized.append({'source_id': source['id'], 'field': 'listing_scope',
                               'before': source.get('listing_scope'), 'after': scope,
                               'reason': 'Manual reviewed submission: collection remains manual/no-fetch.'})
            source['listing_scope'] = scope
    flat['sources'] = sources
    # No global online_scope: the loader already applied it at each inheritance
    # level. Reapplying it would overwrite a later source's explicit behavior.
    # An empty local index preserves the loader's stable source order in the
    # unusual case where an indexed root interleaves supplemental source kinds.
    no_index_order = sorted(sources, key=lambda source: 2 if source['kind'] in ('tavily', 'brave')
                            else 1 if source['kind'] == 'opportunity_search' else 0)
    if no_index_order != sources:
        flat['publisher_index'] = 'empty-publisher-index.json'
    return {'flat': flat, 'settings': {'listing_scope': scope, 'exclude_paid_training': exclude,
                                     'listing_window_days': window},
            'normalizations': normalized, 'documents': documents}


def _value(value):
    if isinstance(value, bytes):
        return {'$sqlite_blob_base64': base64.b64encode(value).decode('ascii')}
    if isinstance(value, float) and not math.isfinite(value):
        return {'$sqlite_float': repr(value)}
    return value


def _inventory(path):
    with closing(_read_only(path)) as db:
        integrity = [row[0] for row in db.execute('PRAGMA integrity_check')]
        foreign_keys = [list(row) for row in db.execute('PRAGMA foreign_key_check')]
        if integrity != ['ok']:
            raise SnapshotError(f'Snapshot failed SQLite integrity check: {path.name}')
        schema = [dict(row) for row in db.execute(
            'SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name,tbl_name')]
        tables = {}
        for definition in schema:
            if definition['type'] != 'table':
                continue
            name = definition['name']
            columns = [dict(row) for row in db.execute(f'PRAGMA table_xinfo({_quote(name)})')]
            keys = [col['name'] for col in sorted(columns, key=lambda col: col['pk']) if col['pk']]
            values = [{key: _value(value) for key, value in dict(row).items()}
                      for row in db.execute(f'SELECT * FROM {_quote(name)}')]
            values.sort(key=_json)
            by_key = [_json({key: row[key] for key in keys}) for row in values] if keys else []
            usable_keys = bool(keys) and len(set(by_key)) == len(values)
            rows, occurrences = [], {}
            for value in values:
                digest = _digest(value)
                occurrences[digest] = occurrences.get(digest, 0) + 1
                key = {col: value[col] for col in keys} if usable_keys else {
                    'row_sha256': digest, 'occurrence': occurrences[digest]}
                rows.append({'key': key, 'sha256': digest, 'values': value})
            rows.sort(key=lambda row: _json(row['key']))
            tables[name] = {
                'columns': columns, 'primary_key': keys,
                'key_strategy': 'primary_key' if usable_keys else 'row_hash_multiset',
                'foreign_keys': [dict(row) for row in db.execute(f'PRAGMA foreign_key_list({_quote(name)})')],
                'row_count': len(rows), 'rows_sha256': _digest(rows), 'rows': rows,
            }
        return {'schema': schema, 'schema_sha256': _digest(schema), 'tables': tables,
                'integrity_check': integrity, 'foreign_key_violations': foreign_keys,
                'logical_sha256': _digest({'schema': schema, 'tables': tables}),
                'user_version': db.execute('PRAGMA user_version').fetchone()[0],
                'application_id': db.execute('PRAGMA application_id').fetchone()[0]}


def _compare_rows(left, right):
    old = {_json(row['key']): row for row in left}
    new = {_json(row['key']): row for row in right}
    common = old.keys() & new.keys()
    changed = []
    for key in sorted(common):
        before, after = old[key], new[key]
        if before['sha256'] == after['sha256']:
            continue
        columns = sorted(before['values'].keys() | after['values'].keys())
        changed.append({'key': before['key'], 'served_sha256': before['sha256'],
                        'scheduled_sha256': after['sha256'], 'columns': {
                            name: {'served_present': name in before['values'],
                                   'scheduled_present': name in after['values'],
                                   'served': before['values'].get(name),
                                   'scheduled': after['values'].get(name)}
                            for name in columns if name not in before['values'] or name not in after['values']
                            or _json(before['values'][name]) != _json(after['values'][name])}})
    return {'only_served': [old[key]['key'] for key in sorted(old.keys() - new.keys())],
            'only_scheduled': [new[key]['key'] for key in sorted(new.keys() - old.keys())],
            'identical_shared_rows': len(common) - len(changed), 'changed_shared_rows': changed}


def _comparison(served, scheduled, profiles):
    tables = {}
    unresolved = []
    for name in sorted(served['tables'].keys() | scheduled['tables'].keys()):
        left, right = served['tables'].get(name), scheduled['tables'].get(name)
        entry = {'served_present': left is not None, 'scheduled_present': right is not None}
        if left is None or right is None:
            entry['comparison'] = 'table_missing'
            unresolved.append({'kind': 'table_missing', 'table': name})
        else:
            comparable = left['key_strategy'] == right['key_strategy'] and left['primary_key'] == right['primary_key']
            entry['schema_equal'] = left['columns'] == right['columns'] and left['foreign_keys'] == right['foreign_keys']
            if comparable:
                entry.update(_compare_rows(left['rows'], right['rows']))
                entry['comparison'] = 'stored_keys_only'
                if entry['only_served'] or entry['only_scheduled'] or entry['changed_shared_rows']:
                    unresolved.append({'kind': 'table_rows_differ', 'table': name})
            else:
                entry['comparison'] = 'incompatible_keys_see_inventories'
                unresolved.append({'kind': 'table_keys_differ', 'table': name})
            if not entry['schema_equal']:
                unresolved.append({'kind': 'table_schema_differs', 'table': name})
        tables[name] = entry
    def schema_rows(inventory):
        return [{'key': {'type': item['type'], 'name': item['name']}, 'values': item, 'sha256': _digest(item)}
                for item in inventory['schema']]
    schema = _compare_rows(schema_rows(served), schema_rows(scheduled))
    if served['schema_sha256'] != scheduled['schema_sha256']:
        unresolved.append({'kind': 'database_schema_differs'})
    profile_rows = []
    for profile in profiles:
        profile_rows.append([{'key': {'id': source['id']}, 'values': source, 'sha256': _digest(source)}
                             for source in profile['flat']['sources']])
    source_difference = _compare_rows(*profile_rows)
    settings_equal = profiles[0]['settings'] == profiles[1]['settings']
    order = [[source['id'] for source in profile['flat']['sources']] for profile in profiles]
    if (not settings_equal or order[0] != order[1] or source_difference['only_served']
            or source_difference['only_scheduled'] or source_difference['changed_shared_rows']):
        unresolved.append({'kind': 'effective_source_profiles_differ'})
    for label, inventory in [('served', served), ('scheduled', scheduled)]:
        if inventory['foreign_key_violations']:
            unresolved.append({'kind': 'foreign_key_violations', 'snapshot': label})
    return {'tables': tables, 'schema': schema,
            'source_profiles': {'settings_equal': settings_equal,
                                'served_settings': profiles[0]['settings'],
                                'scheduled_settings': profiles[1]['settings'],
                                'served_order': order[0], 'scheduled_order': order[1],
                                'sources': source_difference},
            'unresolved_differences': unresolved,
            'notes': ['Stored primary-key equality is not proof of semantic identity across databases; integer history IDs can collide.',
                      'Tables without unique primary keys use full-row hashes with multiplicity; changed rows appear as additions/removals.',
                      'No row was selected as authoritative, merged, refreshed, pruned or approved for publication.']}


def _write_json(path, value):
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w') as stream:
        json.dump(value, stream, indent=2, ensure_ascii=False, sort_keys=True, allow_nan=False)
        stream.write('\n')


def _copy_database(source, target):
    fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    os.close(fd)
    with closing(sqlite3.connect(target)) as destination:
        source.backup(destination)
        # Only the NEW copy changes journal mode, making a standalone portable
        # artifact. Never checkpoint or change journal settings on the source.
        destination.execute('PRAGMA journal_mode=DELETE')


def prepare_deployment_snapshot(*, served_database, scheduled_database, served_sources, scheduled_sources, output):
    paths = [_input(value) for value in (served_database, scheduled_database, served_sources, scheduled_sources)]
    destination = _plain_path(output)
    _owner_path(destination)
    if destination.exists():
        raise SnapshotError('Output must be a new directory; existing outputs are never replaced.')
    if ROOT == destination or ROOT in destination.parents:
        if ROOT / 'data' not in destination.parents:
            raise SnapshotError('Repository outputs must be under ignored data/, never source or public asset directories.')
    if not destination.parent.is_dir():
        raise SnapshotError('The output parent must already exist.')
    protected = ROOT / 'data/ctfinder.sqlite3'
    if destination == protected or protected in destination.parents:
        raise SnapshotError('The protected production database cannot be an output.')
    if any(destination == path or destination in path.parents or path in destination.parents for path in paths):
        raise SnapshotError('Output must not overlap any input.')
    profiles = [_flatten_profile(path) for path in paths[2:]]
    with ExitStack() as stack:
        originals = [stack.enter_context(closing(_read_only(path))) for path in paths[:2]]
        for db in originals:
            _validate_database(db)  # Establish and hold each read snapshot before writing anything.
        destination.mkdir(mode=0o700)
        _write_json(destination / 'INCOMPLETE.json', {'status': 'incomplete', 'publish_ready': False,
                                                    'message': 'Do not use partial artifacts; rerun into a new directory.'})
        if any('publisher_index' in profile['flat'] for profile in profiles):
            _write_json(destination / 'empty-publisher-index.json', {'publishers': []})
        snapshots, inventories = {}, []
        for index, label in enumerate(('served', 'scheduled')):
            db_path = destination / f'{label}.sqlite3'
            config_path = destination / f'{label}.sources.json'
            _copy_database(originals[index], db_path)
            _write_json(config_path, profiles[index]['flat'])
            if (load_sources(config_path) != profiles[index]['flat']['sources']
                    or load_listing_scope(config_path) != profiles[index]['settings']['listing_scope']
                    or load_exclude_paid_training(config_path) != profiles[index]['settings']['exclude_paid_training']):
                raise SnapshotError(f'Flattened {label} profile does not preserve effective runtime behavior.')
            inventory = _inventory(db_path)
            inventories.append(inventory)
            inventory_path = destination / f'{label}.inventory.json'
            _write_json(inventory_path, inventory)
            snapshots[label] = {'database': db_path.name, 'database_sha256': _file_digest(db_path),
                                'inventory': inventory_path.name, 'inventory_sha256': _file_digest(inventory_path),
                                'source_profile': config_path.name, 'source_profile_sha256': _file_digest(config_path),
                                'input_database': str(paths[index]), 'input_sources': str(paths[index + 2]),
                                'row_counts': {name: table['row_count'] for name, table in inventory['tables'].items()},
                                'logical_sha256': inventory['logical_sha256'],
                                'profile_normalizations': profiles[index]['normalizations'],
                                'profile_dependencies': profiles[index]['documents']}
        comparison = _comparison(*inventories, profiles)
        _write_json(destination / 'comparison.json', comparison)
        # Fail if configuration dependencies changed during preparation. DB
        # writers may continue: the two open read transactions remain stable.
        for profile in profiles:
            for document in profile['documents']:
                if _file_digest(_input(document['path'])) != document['sha256']:
                    raise SnapshotError('Source configuration changed during preparation; rerun into a new directory.')
        report = {'format_version': 1, 'status': 'review_required', 'publish_ready': False,
                  'created_at': datetime.now(timezone.utc).isoformat(), 'snapshots': snapshots,
                  'comparison': 'comparison.json', 'comparison_sha256': _file_digest(destination / 'comparison.json'),
                  'unresolved_difference_count': len(comparison['unresolved_differences']),
                  'notes': ['Snapshots are individually consistent; they are not a cross-database atomic transaction.',
                            'All stored tables are inventoried, including history, retirement keys and learning review state.',
                            'No collection, verification, expiry refresh, data merge, owner setup or deployment was performed.',
                            'Review is required even if no stored differences are found. Public eligibility was not evaluated.']}
        _write_json(destination / 'report.json', report)
        (destination / 'INCOMPLETE.json').unlink()
        return report


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('served-database', 'scheduled-database', 'served-sources', 'scheduled-sources'):
        parser.add_argument('--' + name, required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path, help='New private directory under an existing parent.')
    args = parser.parse_args(argv)
    try:
        report = prepare_deployment_snapshot(**vars(args))
    except (SnapshotError, sqlite3.Error, OSError, ValueError, TypeError, KeyError) as exc:
        parser.exit(2, f'Snapshot preparation failed: {exc}\n')
    print(json.dumps({'status': report['status'], 'publish_ready': False,
                      'report': str(args.output.absolute() / 'report.json'),
                      'unresolved_difference_count': report['unresolved_difference_count']}, indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
