from pathlib import Path
import os, shutil, subprocess
REPO = Path(__file__).resolve().parents[3]
ROOT = REPO / 'data/footer-community-2026-12-10'
FRONTEND = ROOT / 'frontend'
for name in ['footer.css']:
    shutil.copyfile(Path(__file__).parent / name, FRONTEND / 'src' / 'footer-community.css')
link = FRONTEND / 'node_modules'
if not link.exists(): link.symlink_to(REPO / 'frontend/node_modules', target_is_directory=True)
env = {k:v for k,v in os.environ.items() if not k.startswith('VITE_')}
env['PATH'] = str(REPO / '.tools/node/bin') + os.pathsep + env['PATH']
env['VITE_EVENT_DEPTH_PREVIEW'] = 'true'
with (ROOT / 'build.log').open('w') as log:
    subprocess.run(['npm','run','build','--','--outDir',str(ROOT/'build'),'--emptyOutDir'],cwd=FRONTEND,env=env,stdout=log,stderr=subprocess.STDOUT,check=True)
print('Built local footer prototype')
