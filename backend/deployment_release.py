"""Export current application source, including uncommitted work, without private data.

This is local preparation only: no Git changes, database access, build or deployment.
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent.parent
FIXED = (
    'requirements.txt', 'sources.json', 'sources.community.json', 'source-index.json',
    'frontend/package.json', 'frontend/package-lock.json', 'frontend/tsconfig.json',
    'frontend/vite.config.ts', 'frontend/index.html', 'frontend/vercel.json',
    'frontend/scripts/vercel-build.mjs',
    'scripts/read-aws-public.cjs', 'scripts/read-learning-catalog.cjs',
    'scripts/public-browser-transport.cjs',
    'docs/azure-vercel-beta.md', 'docs/google-accounts.md', 'docs/brand/google-sign-in.md',
    'docs/browser-renderer-security.md', 'docs/readiness-qualification.md', 'docs/collector-health.md',
)


def no_links(path):
    path = Path(path).absolute()
    if any(part.is_symlink() for part in (path, *path.parents)):
        raise ValueError('Release inputs/output must not traverse symbolic links.')
    # Path.absolute() retains '..'; normalize only after checking every original
    # component so neither traversal nor a link can bypass the output boundary.
    return Path(os.path.abspath(path))


def release_files(root):
    files = {root / name for name in FIXED}
    files.update((root / 'backend').glob('*.py'))
    files.add(root / 'backend/learning_review_policies.json')
    for tree, suffixes in (
        ('frontend/src', {'.ts', '.tsx', '.css', '.svg', '.png', '.jpg', '.webp', '.json'}),
        ('deploy', {'.txt', '.py', '.md', '.service', '.timer', '.example'}),
    ):
        for path in (root / tree).rglob('*'):
            if path.is_symlink():
                raise ValueError('Release source trees must not contain symbolic links.')
            if path.is_file() and path.suffix in suffixes and '__pycache__' not in path.parts:
                files.add(path)
    # Follow the same approved public-asset list as the production Vite build.
    config = no_links(root / 'frontend/vite.config.ts').read_text()
    match = re.search(r'const productionAssets\s*=\s*(\[[\s\S]*?\]);', config)
    if not match:
        raise ValueError('Cannot read the production public-asset allowlist.')
    assets = ast.literal_eval(match.group(1))
    for asset in assets:
        if not isinstance(asset, str) or Path(asset).is_absolute() or '..' in Path(asset).parts:
            raise ValueError('Unsafe production asset path.')
        files.add(root / 'frontend/public' / asset)
    for path in files:
        no_links(path)
        if not path.is_file() or not path.is_relative_to(root):
            raise ValueError(f'Missing release input: {path.relative_to(root)}')
    return sorted(files)


def prepare_release(output, *, root=ROOT):
    root = no_links(root).resolve()
    output = no_links(output)
    if output.exists():
        raise ValueError('Choose a new output directory; existing releases are never overwritten.')
    if output == root or root.is_relative_to(output):
        raise ValueError('Output cannot contain the source checkout.')
    if output.is_relative_to(root) and not output.is_relative_to(root / 'data'):
        raise ValueError('Inside this checkout, release output must be under ignored data/.')
    files = release_files(root)
    output.mkdir(parents=True, mode=0o700)
    manifest = {'format_version': 1, 'kind': 'source-only', 'deployed': False,
                'includes_uncommitted_source': True, 'includes_credentials': False,
                'includes_databases': False, 'files': {}}
    for source in files:
        relative = source.relative_to(root)
        destination = output / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)
        manifest['files'][relative.as_posix()] = hashlib.sha256(destination.read_bytes()).hexdigest()
    try:
        result = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=root, capture_output=True, text=True, check=True)
        manifest['base_commit'] = result.stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        manifest['base_commit'] = None
    (output / 'release-manifest.json').write_text(json.dumps(manifest, indent=2, sort_keys=True) + '\n')
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    try:
        manifest = prepare_release(args.output)
    except (OSError, ValueError, SyntaxError) as error:
        parser.exit(1, f'{error}\n')
    print(json.dumps({'output': str(args.output.resolve()), 'files': len(manifest['files']),
                      'deployed': False, 'credentials_and_databases_included': False}))


if __name__ == '__main__':
    main()
