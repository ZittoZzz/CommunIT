#!/usr/bin/env python3
"""Stage or install the daily collector for an explicitly selected saved board.

This updates only the existing collection service/timer, never the web service.
Restarting the persistent timer can trigger a missed run. Use the repository
virtual environment.
"""
import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from backend.source_index import load_sources


def quoted(value, *, command=False):
    value = str(value)
    if any(char in value for char in '\n\r\0'):
        raise ValueError('Paths cannot contain control characters.')
    value = value.replace('\\', '\\\\').replace('"', '\\"').replace('%', '%%')
    if command:
        value = value.replace('$', '$$')
    return '"' + value + '"'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', required=True, type=Path)
    parser.add_argument('--config', type=Path, default=ROOT / 'sources.community.json')
    parser.add_argument('--output-dir', required=True, type=Path,
                        help='New directory for reviewable units, metadata and previous-unit backups.')
    parser.add_argument('--install', action='store_true', help='Install verified units and restart only the timer.')
    args = parser.parse_args()
    database = args.database.resolve(strict=True)
    config = args.config.resolve(strict=True)
    python = ROOT / '.venv/bin/python'
    if not os.access(python, os.X_OK):
        parser.error('Install the repository virtual environment first.')
    if database == (ROOT / 'data/ctfinder.sqlite3').resolve():
        parser.error('Choose the explicitly managed board database, not the protected main database.')
    sources = load_sources(config)
    enabled = sum(s.get('enabled') is not False for s in sources)
    if not enabled:
        parser.error('The selected profile has no enabled sources.')
    with sqlite3.connect(database.as_uri() + '?mode=ro', uri=True) as db:
        count = db.execute('SELECT count(*) FROM events').fetchone()[0]
        db.execute('SELECT id FROM sources LIMIT 1').fetchone()
        db.execute('SELECT id FROM announcements LIMIT 1').fetchone()
    report = ROOT / 'data/last-community-collection.json'
    service = f'''[Unit]
Description=Collect CommunIT community events
After=network-online.target

[Service]
Type=oneshot
WorkingDirectory={str(ROOT).replace('%', '%%')}
Environment={quoted('CTF_DATABASE=' + str(database))}
Environment={quoted('CTF_SOURCES=' + str(config))}
Environment=CTF_ENABLE_MANUAL_FETCH=0
ExecStart={quoted(python, command=True)} -m backend.collect --database {quoted(database, command=True)} --config {quoted(config, command=True)} --report {quoted(report, command=True)}
TimeoutStartSec=15min
'''
    timer = '''[Unit]
Description=Refresh CommunIT community events daily at 06:00 Asia/Manila

[Timer]
OnCalendar=*-*-* 06:00:00 Asia/Manila
Persistent=true
AccuracySec=1min
Unit=ctfinder-ph-collect.service

[Install]
WantedBy=timers.target
'''
    output = args.output_dir.resolve()
    output.mkdir(parents=True, exist_ok=False)
    units = {'ctfinder-ph-collect.service': service, 'ctfinder-ph-collect.timer': timer}
    for name, content in units.items():
        (output / name).write_text(content)
    subprocess.run(['systemd-analyze', '--user', 'verify', *[str(output / name) for name in units]], check=True)
    metadata = {'prepared_at': datetime.now(timezone.utc).isoformat(), 'project': str(ROOT),
                'database': str(database), 'config': str(config), 'report': str(report),
                'existing_events': count, 'profile_sources': len(sources), 'enabled_sources': enabled,
                'schedule': '06:00 Asia/Manila daily; persistent catch-up', 'installed': False}
    (output / 'result.json').write_text(json.dumps(metadata, indent=2) + '\n')
    if args.install:
        state = subprocess.run(['systemctl', '--user', 'show', 'ctfinder-ph-collect.service',
                                '--property=ActiveState', '--value'], check=True, capture_output=True, text=True).stdout.strip()
        if state not in ('inactive', 'failed'):
            raise RuntimeError('Collector is running; allow it to finish before changing its target.')
        unit_dir = Path(os.environ.get('XDG_CONFIG_HOME', str(Path.home() / '.config'))) / 'systemd/user'
        unit_dir.mkdir(parents=True, exist_ok=True)
        backup = output / 'previous-units'
        backup.mkdir()
        for name in units:
            target = unit_dir / name
            if target.exists():
                shutil.copy2(target, backup / name)
            shutil.copyfile(output / name, target)
        subprocess.run(['systemctl', '--user', 'daemon-reload'], check=True)
        subprocess.run(['systemctl', '--user', 'enable', 'ctfinder-ph-collect.timer'], check=True)
        subprocess.run(['systemctl', '--user', 'restart', 'ctfinder-ph-collect.timer'], check=True)
        metadata['installed'] = True
        (output / 'result.json').write_text(json.dumps(metadata, indent=2) + '\n')
    print(json.dumps(metadata, indent=2))


if __name__ == '__main__':
    main()
