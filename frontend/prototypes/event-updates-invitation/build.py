"""Rebuild only the isolated prototype from its saved deployed baseline."""
from pathlib import Path
import os
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
BASE = REPO / 'data/event-poster-live-2026-12-10/candidate/frontend'
OUT = REPO / 'data/event-updates-invitation-2026-12-10'
TARGET = OUT / 'frontend'

if not BASE.is_dir():
    raise SystemExit('The saved December 10 deployed baseline is required.')
OUT.mkdir(exist_ok=True)
if TARGET.exists():
    shutil.rmtree(TARGET)
shutil.copytree(BASE, TARGET, ignore=shutil.ignore_patterns('node_modules', 'dist', '*.tsbuildinfo'))
(TARGET / 'node_modules').symlink_to(REPO / 'frontend/node_modules', target_is_directory=True)
subprocess.run(['patch', '-p1', '-i', str(HERE / 'runtime.patch')], cwd=TARGET, check=True)
shutil.copyfile(HERE / 'invitation.css', TARGET / 'src/event-updates-invitation.css')
shutil.copyfile(HERE / 'freshness.tsx', TARGET / 'src/listing-freshness.tsx')
fixtures = REPO / 'data/event-poster-square-2026-12-10'
shutil.copyfile(fixtures / 'events-original.json', OUT / 'events.json')
shutil.copytree(fixtures / 'media', OUT / 'media', dirs_exist_ok=True)
env = dict(os.environ, VITE_INVITATION_PREVIEW='true')
env['PATH'] = str(REPO / '.tools/node/bin') + os.pathsep + env['PATH']
with (OUT / 'build.log').open('w') as log:
    subprocess.run(['npm', 'run', 'build', '--', '--outDir', '../build'], cwd=TARGET, env=env, stdout=log, stderr=subprocess.STDOUT, check=True)
print(f'Built {OUT / "build"}')
