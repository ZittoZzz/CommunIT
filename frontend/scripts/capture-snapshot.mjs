// Read public projections only. Never read SQLite, owner config or private APIs.
// Usage: node frontend/scripts/capture-snapshot.mjs ORIGIN NEW_SNAPSHOT_DIRECTORY
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

const [origin, directory] = process.argv.slice(2);
if (!origin || !directory) throw new Error('Supply the running site origin and a new snapshot directory.');
const url = new URL(origin);
if (url.origin !== origin || url.username || url.password || !['http:', 'https:'].includes(url.protocol)) throw new Error('Supply an HTTP(S) origin without a path or credentials.');
const files = {};
const payloads = {};
for (const name of ['events', 'opportunities', 'public-sources']) {
  const response = await fetch(`${origin}/api/${name}`, {signal: AbortSignal.timeout(20000), redirect: 'error'});
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error(`Public ${name} export failed (${response.status}).`);
  const payload = await response.json();
  const lists = name === 'public-sources' ? ['communities', 'platforms'] : [name];
  if (!lists.every(key => Array.isArray(payload[key]))) throw new Error(`Invalid public ${name} payload.`);
  const raw = JSON.stringify(payload, null, 2) + '\n';
  payloads[name] = raw;
  files[name] = {sha256: createHash('sha256').update(raw).digest('hex'), bytes: Buffer.byteLength(raw), ...Object.fromEntries(lists.map(key => [key, payload[key].length]))};
}
mkdirSync(resolve(directory));
for (const [name, raw] of Object.entries(payloads)) writeFileSync(resolve(directory, `${name}.json`), raw);
const manifest = {captured_at: new Date().toISOString(), timezone: 'Asia/Manila', files};
writeFileSync(resolve(directory, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify(manifest, null, 2));
