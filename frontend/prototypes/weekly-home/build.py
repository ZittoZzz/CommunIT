"""Build the weekly-home prototype from the saved deployed frontend only."""
from pathlib import Path
import hashlib
import json
import os
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
BASE = REPO / 'data/event-updates-live-2026-12-10/candidate/frontend'
OUT = REPO / 'data/weekly-home-2026-12-10'
TARGET = OUT / 'frontend'

def hashes(root):
    return {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in sorted(root.rglob('*')) if p.is_file()}

def change(file, old, new):
    path = TARGET / file
    text = path.read_text()
    if text.count(old) != 1:
        raise RuntimeError(f'Expected one match in {file}: {old[:100]}')
    path.write_text(text.replace(old, new))

if not BASE.is_dir():
    raise SystemExit('The saved December 10 deployed source is required.')
OUT.mkdir(exist_ok=True)
protected = {'main': hashes(REPO / 'frontend/src'),
             'saved-build': hashes(REPO / 'data/event-updates-live-2026-12-10/candidate/build')}
if not (OUT / 'protected-before.json').exists():
    (OUT / 'protected-before.json').write_text(json.dumps(protected, indent=2) + '\n')
if TARGET.exists():
    shutil.rmtree(TARGET)
shutil.copytree(BASE, TARGET, ignore=shutil.ignore_patterns('node_modules', 'dist', '*.tsbuildinfo'))
(TARGET / 'node_modules').symlink_to(REPO / 'frontend/node_modules', target_is_directory=True)
for name in ('weekly-home.tsx', 'weekly-home.css', 'warm-hero.tsx', 'brand-loading.tsx', 'brand-loading.css'):
    shutil.copyfile(HERE / name, TARGET / 'src' / name)
change('src/warm-discovery.tsx', "import {WarmHero} from './warm-hero';", "import {WarmHero} from './warm-hero';\nimport {WeeklyHome} from './weekly-home';")
change('src/warm-discovery.tsx', '{!readingOnly && <WarmHero events={board.data?.events ?? []} typingProgress={heroTypingProgress} refined={refined} interactive={noFilters}/>}', '{!readingOnly && <WarmHero events={board.data?.events ?? []} typingProgress={heroTypingProgress} refined={refined} interactive={noFilters}/>}\n      <WeeklyHome board={board} today={dateFilter.today} onSelect={selectEvent}/>')
change('src/listing-tools.tsx', "import {ListingFreshness} from './listing-freshness';", '')
change('src/listing-tools.tsx', '{board.data && <ListingFreshness events={board.filtered} today={today}/>}', '')
# Preserve the exact opening link, not the duplicate event in the main list.
change('src/App.tsx', 'type ReturnPosition = { y: number; id: string; direct?: boolean };', 'type ReturnPosition = { y: number; id: string; focusId?: string; direct?: boolean };')
change('src/App.tsx', '{y: savedReturn.y, id: savedReturn.id} : null)', "{y: savedReturn.y, id: savedReturn.id, focusId: typeof savedReturn.focusId === 'string' ? savedReturn.focusId : undefined} : null)")
change('src/App.tsx', 'returnPosition.current = { y: window.scrollY, id };', "returnPosition.current = { y: window.scrollY, id, focusId: document.activeElement instanceof HTMLElement ? document.activeElement.id : undefined };")
change('src/App.tsx', 'returnPosition.current = {y: position.y, id: position.id};', "returnPosition.current = {y: position.y, id: position.id, focusId: typeof position.focusId === 'string' ? position.focusId : undefined};")
change('src/App.tsx', 'const { y, id, direct } = returnPosition.current;\n      const card = document.getElementById(`notice-${id}`);', 'const { y, id, direct, focusId } = returnPosition.current;\n      const card = (focusId ? document.getElementById(focusId) : null) || document.getElementById(`notice-${id}`);')
# Preview-only account guards: no real Google sign-in, account mutation, or mail.
change('src/accounts.tsx', "if (staticSnapshot) throw new AccountError('Accounts aren’t available in this saved preview.', 503);", "if (staticSnapshot || import.meta.env.VITE_WEEKLY_PREVIEW === 'true') throw new AccountError('Prototype only. Account changes and email sending are disabled.', 503);")
change('src/accounts.tsx', 'disabled={busy || !session.configured || staticSnapshot}', 'disabled={true}')
change('src/accounts.tsx', '<span>Sign in with Google</span></button>', '<span>Sign in with Google</span></button><p className="account-small">Prototype only. Google sign-in and email sending are disabled.</p>')
env = dict(os.environ, VITE_WEEKLY_PREVIEW='true')
env['PATH'] = str(REPO / '.tools/node/bin') + os.pathsep + env['PATH']
with (OUT / 'build.log').open('w') as log:
    subprocess.run(['npm', 'run', 'build', '--', '--outDir', '../build', '--emptyOutDir'], cwd=TARGET, env=env, stdout=log, stderr=subprocess.STDOUT, check=True)
after = {'main': hashes(REPO / 'frontend/src'),
         'saved-build': hashes(REPO / 'data/event-updates-live-2026-12-10/candidate/build')}
assert protected == after, 'A protected application file changed during build.'
(OUT / 'protected-after.json').write_text(json.dumps(after, indent=2) + '\n')
print(f'Built {OUT / "build"}; protected source and saved build unchanged.')
