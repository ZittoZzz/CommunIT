"""Cache only the artwork referenced by the saved public event snapshot."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
import hashlib
import json
import shutil

REPO = Path(__file__).resolve().parents[3]
OUT = REPO / 'data/weekly-home-2026-12-10'
OUT.mkdir(exist_ok=True)
(OUT / 'media').mkdir(exist_ok=True)
source = REPO / 'data/event-updates-live-2026-12-10/events-after.json'
shutil.copyfile(source, OUT / 'events.json')
shutil.copyfile(REPO / 'data/share-previews-2026-12-06/artifact-final/snapshot/opportunities.json', OUT / 'opportunities.json')
events = json.loads(source.read_text())['events']
existing = json.loads((OUT / 'media.json').read_text()) if (OUT / 'media.json').exists() else {}

def cache(event):
    key, url = event['id'], event.get('image_url')
    if key in existing and (OUT / 'media' / existing[key]['file']).is_file():
        return key, existing[key]
    if not url:
        return key, None
    matches = list((REPO / 'data/email-heads-up-pink-2026-12-10/media').glob(key + '.*'))
    try:
        if matches:
            body, suffix = matches[0].read_bytes(), matches[0].suffix
        else:
            with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0 CommunIT local prototype artwork cache'}), timeout=20) as response:
                kind = response.headers.get_content_type()
                if not kind.startswith('image/'):
                    raise ValueError('Expected an image')
                suffix = {'image/png': '.png', 'image/webp': '.webp', 'image/jpeg': '.jpg'}.get(kind, '.img')
                body = response.read(12 * 1024 * 1024)
        name = key + suffix
        (OUT / 'media' / name).write_bytes(body)
        return key, {'file': name, 'origin': url, 'sha256': hashlib.sha256(body).hexdigest(), 'kind': 'existing organizer artwork'}
    except Exception as error:
        print(f'Artwork unavailable for {key}: {error}', flush=True)
        return key, None

with ThreadPoolExecutor(max_workers=4) as pool:
    manifest = {key: record for key, record in pool.map(cache, events) if record}
(OUT / 'media.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(f'Cached {len(manifest)}/{len(events)} public posters; missing artwork uses the existing placeholder.')
