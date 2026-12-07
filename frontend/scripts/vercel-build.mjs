// Only Vercel's build calls this guard; normal local builds remain unchanged.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function deploymentOrigins(env) {
  const origins = ['COMMUNIT_BACKEND_ORIGIN', 'COMMUNIT_PUBLIC_ORIGIN'].map(key => {
    const value = env[key];
    let url;
    try { url = new URL(value); } catch { throw new Error(`${key} must be an explicit HTTPS origin.`); }
    if (url.protocol !== 'https:' || value !== url.origin || url.username || url.password
      || !url.hostname.includes('.') || url.hostname.endsWith('.localhost')
      || url.hostname.endsWith('.invalid') || /^\d+(\.\d+){3}$/.test(url.hostname)) {
      throw new Error(`${key} must be an HTTPS hostname origin, without a path, slash or credentials.`);
    }
    return value;
  });
  if (origins[0] === origins[1]) throw new Error('Backend and public origins must differ to prevent a proxy loop.');
  return origins;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    deploymentOrigins(process.env);
    if (!process.argv.includes('--check')) {
      const result = spawnSync('npm', ['run', 'build'], {
        cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'inherit', env: process.env,
      });
      if (result.error) throw result.error;
      process.exitCode = result.status ?? 1;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
