// Build only public frontend assets and an already captured public API snapshot.
// Usage: node frontend/scripts/build-snapshot.mjs SNAPSHOT_DIRECTORY NEW_OUTPUT_DIRECTORY [PUBLIC_ORIGIN]
import {readFileSync, writeFileSync, mkdirSync, realpathSync, copyFileSync} from 'node:fs';
import {resolve, relative, sep, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {publicOrigin, staticSharing} from './static-sharing.mjs';

const frontend = fileURLToPath(new URL('..', import.meta.url));
const root = resolve(frontend, '..');
const [input, output, requestedOrigin] = process.argv.slice(2);
const origin = publicOrigin(requestedOrigin);
if (!input || !output) throw new Error('Supply the snapshot directory and a new output directory under data/.');
const snapshot = realpathSync(input), destination = resolve(output);
const inside = relative(realpathSync(resolve(root, 'data')), realpathSync(resolve(destination, '..')));
if (inside === '..' || inside.startsWith(`..${sep}`) || inside.startsWith(sep)) throw new Error('Output must be under the repository data/ directory.');
const manifest = JSON.parse(readFileSync(resolve(snapshot, 'manifest.json'), 'utf8'));
if (!/(Z|[+-]\d{2}:\d{2})$/.test(manifest.captured_at || '') || !Number.isFinite(Date.parse(manifest.captured_at))) throw new Error('Snapshot capture date is invalid.');
for (const name of ['events', 'opportunities', 'public-sources']) {
  const raw = readFileSync(resolve(snapshot, `${name}.json`));
  if (createHash('sha256').update(raw).digest('hex') !== manifest.files?.[name]?.sha256) throw new Error(`Snapshot integrity check failed: ${name}`);
  const value = JSON.parse(raw);
  const lists = name === 'public-sources' ? ['communities', 'platforms'] : [name];
  if (!lists.every(key => Array.isArray(value[key]))) throw new Error(`Invalid public payload: ${name}`);
}
// Refuse an existing directory rather than letting Vite erase unrelated files.
mkdirSync(destination);
const result = spawnSync('npm', ['run', 'build', '--', '--outDir', destination], {
  cwd: frontend, stdio: 'inherit', env: {...process.env,
    VITE_STATIC_SNAPSHOT: manifest.captured_at,
    COMMUNIT_SNAPSHOT_DIRECTORY: snapshot,
  },
});
if (result.error || result.status !== 0) throw result.error || new Error('Static snapshot build failed.');
copyFileSync(resolve(frontend, 'public/brand/communit-share.png'), resolve(destination, 'brand/communit-share.png'));
const sharing = staticSharing(readFileSync(resolve(destination, 'index.html'), 'utf8'),
  JSON.parse(readFileSync(resolve(snapshot, 'events.json'), 'utf8')).events, origin);
for (const [name, html] of sharing.files) {
  mkdirSync(dirname(resolve(destination, name)), {recursive: true});
  writeFileSync(resolve(destination, name), html);
}
writeFileSync(resolve(destination, 'vercel.json'), JSON.stringify(sharing.config, null, 2) + '\n');
console.log(`Static-only deployment ready: ${destination}`);
