import json
import pytest
from backend.deployment_release import FIXED, prepare_release


@pytest.fixture
def source(tmp_path):
    root = tmp_path / 'checkout'
    for name in (*FIXED, 'backend/learning_review_policies.json', 'backend/app.py',
                 'frontend/src/main.tsx', 'frontend/public/brand.svg', 'deploy/requirements.txt'):
        file = root / name
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text('{}')
    (root / 'frontend/vite.config.ts').write_text("const productionAssets = ['brand.svg'];")
    for name in ('data/owner/config.json', '.env', 'frontend/.env.production',
                 'frontend/public/prototypes/rejected.html', 'frontend/dist/old.html'):
        file = root / name
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text('must-not-export')
    return root


def test_release_contains_current_source_and_only_approved_public_assets(source, tmp_path):
    output = tmp_path / 'release'
    result = prepare_release(output, root=source)
    assert (output / 'backend/app.py').read_text() == '{}'
    assert (output / 'frontend/public/brand.svg').is_file()
    assert result['base_commit'] is None
    assert result['includes_uncommitted_source'] is True
    assert not any('must-not-export' in file.read_text() for file in output.rglob('*') if file.is_file())
    assert json.loads((output / 'release-manifest.json').read_text()) == result


def test_existing_output_is_not_overwritten(source, tmp_path):
    output = tmp_path / 'release'
    output.mkdir()
    marker = output / 'keep'
    marker.write_text('unchanged')
    with pytest.raises(ValueError, match='never overwritten'):
        prepare_release(output, root=source)
    assert marker.read_text() == 'unchanged'


def test_symlink_cannot_smuggle_private_file_into_release(source, tmp_path):
    file = source / 'frontend/src/hidden.ts'
    file.symlink_to(source / 'data/owner/config.json')
    output = tmp_path / 'release'
    with pytest.raises(ValueError, match='symbolic links'):
        prepare_release(output, root=source)
    assert not output.exists()


def test_output_must_not_modify_source_tree(source):
    with pytest.raises(ValueError, match='ignored data'):
        prepare_release(source / 'frontend/release', root=source)


def test_output_traversal_cannot_escape_ignored_data(source):
    with pytest.raises(ValueError, match='ignored data'):
        prepare_release(source / 'data/../frontend/release', root=source)
    assert not (source / 'frontend/release').exists()


def test_missing_input_leaves_no_partial_release(source, tmp_path):
    (source / 'frontend/package-lock.json').unlink()
    output = tmp_path / 'release'
    with pytest.raises(ValueError, match='Missing release input'):
        prepare_release(output, root=source)
    assert not output.exists()
