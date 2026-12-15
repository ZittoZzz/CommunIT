"""Isolated desktop 90% / mobile floating-navigation prototype."""
from pathlib import Path
import shutil, subprocess, os, hashlib, json
REPO=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
ROOT=REPO/'data/mobile-compact-scroll-2026-12-11'
DEST=ROOT/'frontend'
DEST.mkdir(parents=True,exist_ok=True)
protected={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (REPO/'frontend/src').rglob('*') if p.is_file()}
for name in ['src','public']: shutil.copytree(REPO/'frontend'/name,DEST/name,dirs_exist_ok=True)
for name in ['package.json','tsconfig.json','vite.config.ts','index.html']: shutil.copy2(REPO/'frontend'/name,DEST/name)
if not (DEST/'node_modules').exists(): (DEST/'node_modules').symlink_to(REPO/'frontend/node_modules',target_is_directory=True)
shutil.copy2(HERE/'prototype.css',DEST/'src/prototype.css')
# The approved feature is now in main; keep the prototype's CSS override isolated.
p=DEST/'src/main.tsx'
p.write_text(p.read_text().replace("'./compact-scroll.css'", "'./prototype.css'"))
assert 'mobile-calendar-host' in (DEST/'src/listing-calendar.tsx').read_text()
env=dict(os.environ,PATH=str(REPO/'.tools/node/bin')+':'+os.environ['PATH'])
subprocess.run(['npm','run','build','--','--outDir',str(ROOT/'build'),'--emptyOutDir'],cwd=DEST,env=env,check=True)
assert all(hashlib.sha256(Path(f).read_bytes()).hexdigest()==h for f,h in protected.items())
(ROOT/'protected-build.json').write_text(json.dumps({'verified_main_files':len(protected)},indent=2))
