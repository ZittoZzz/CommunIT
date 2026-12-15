"""Build only an isolated copy of the saved December 10 weekly-home release."""
from pathlib import Path
import hashlib
import json
import os
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
BASE = REPO / 'data/weekly-home-live-2026-12-10/candidate/frontend'
OUT = REPO / 'data/calendar-email-reminder-2026-12-10'
TARGET = OUT / 'frontend'

def hashes(root):
    return {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in sorted(root.rglob('*')) if p.is_file() and 'node_modules' not in p.parts}

def protected():
    return {name: hashes(path) for name, path in {
        'main': REPO / 'frontend/src', 'saved-source': BASE,
        'saved-build': BASE.parent / 'build', 'installed-local-build': REPO / 'frontend/dist',
    }.items()}

def change(file, old, new):
    path = TARGET / file
    content = path.read_text()
    assert content.count(old) == 1, f'Expected one match in {file}: {old[:90]}'
    path.write_text(content.replace(old, new))

OUT.mkdir(exist_ok=True)
before = protected()
if not (OUT / 'protected-before.json').exists():
    (OUT / 'protected-before.json').write_text(json.dumps(before, indent=2) + '\n')
if TARGET.exists():
    shutil.rmtree(TARGET)
shutil.copytree(BASE, TARGET, ignore=shutil.ignore_patterns('node_modules', 'dist', '*.tsbuildinfo'))
(TARGET / 'node_modules').symlink_to(REPO / 'frontend/node_modules', target_is_directory=True)
change('src/accounts.tsx', 'export function AccountProvider(', (HERE / 'reminder.tsx').read_text() + '\nexport function AccountProvider(')
change('src/listing-tools.tsx', "import {ListingCalendar} from './listing-calendar';", "import {ListingCalendar} from './listing-calendar';\nimport {CalendarEmailReminder} from './accounts';\nimport './calendar-email-reminder.css';")
change('src/listing-tools.tsx', '    </div>\n    \n  </div>;', '    </div>\n    <CalendarEmailReminder/>\n  </div>;')
# An inline phone calendar changes listing geometry when it closes. Commit that
# layout and remeasure the shared rail before calculating the date destination.
change('src/listing-calendar.tsx', "import {useEffect, useMemo, useState} from 'react';", "import {useEffect, useMemo, useState} from 'react';\nimport {flushSync} from 'react-dom';")
change('src/listing-calendar.tsx', 'collapse = false, onExpand}', 'collapse = false, onExpand, onCollapse}')
change('src/listing-calendar.tsx', 'onExpand?: () => void}', 'onExpand?: () => void; onCollapse?: () => void}')
change('src/listing-calendar.tsx', 'if (!matchMedia(expandedQuery).matches) setExpanded(false); jump(day);', 'if (!matchMedia(expandedQuery).matches) { flushSync(() => setExpanded(false)); onCollapse?.(); } jump(day);')
change('src/listing-tools.tsx', 'onExpand={expand}/>', 'onExpand={expand} onCollapse={measure}/>')
shutil.copyfile(HERE / 'reminder.css', TARGET / 'src/calendar-email-reminder.css')
# These guards exist only in the local prototype copy.
change('src/accounts.tsx', "if (staticSnapshot) throw new AccountError('Accounts aren’t available in this saved preview.', 503);", "if (staticSnapshot || import.meta.env.VITE_CALENDAR_EMAIL_PREVIEW === 'true') throw new AccountError('Prototype only. Account changes and email sending are disabled.', 503);")
change('src/accounts.tsx', 'disabled={busy || !session.configured || staticSnapshot}', 'disabled={true}')
change('src/accounts.tsx', '<span>Sign in with Google</span></button>', '<span>Sign in with Google</span></button><p className="account-small">Local prototype. Sign-in and email sending are disabled.</p>')
env = dict(os.environ, VITE_CALENDAR_EMAIL_PREVIEW='true')
env['PATH'] = str(REPO / '.tools/node/bin') + os.pathsep + env['PATH']
with (OUT / 'build.log').open('w') as log:
    subprocess.run(['npm', 'run', 'build', '--', '--outDir', '../build', '--emptyOutDir'], cwd=TARGET, env=env, stdout=log, stderr=subprocess.STDOUT, check=True)
after = protected()
assert before == after, 'Protected sources or builds changed'
(OUT / 'protected-after.json').write_text(json.dumps(after, indent=2) + '\n')
print('Prototype built; main and saved source/build hashes unchanged.')
