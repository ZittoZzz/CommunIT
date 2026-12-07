import {useEffect, useState} from 'react';
import {publicDataUrl} from './public-data';

export type PublicSource = {name: string; context: string; url: string; destination: string};
export type PublicSourceCatalogue = {communities: PublicSource[]; platforms: PublicSource[]};

function publicSource(value: unknown): PublicSource {
  if (!value || typeof value !== 'object') throw new Error('Invalid source');
  const row = value as Record<string, unknown>;
  for (const key of ['name', 'context', 'url', 'destination']) {
    if (typeof row[key] !== 'string' || !row[key].trim()) throw new Error('Invalid source');
  }
  const url = new URL(row.url as string);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid source URL');
  return {name: row.name as string, context: row.context as string, url: row.url as string, destination: row.destination as string};
}

function parseCatalogue(value: unknown): PublicSourceCatalogue {
  if (!value || typeof value !== 'object') throw new Error('Invalid catalogue');
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.communities) || !Array.isArray(data.platforms)) throw new Error('Invalid catalogue');
  return {communities: data.communities.map(publicSource), platforms: data.platforms.map(publicSource)};
}

/** Read the public projection when its surface opens; never load runtime configuration. */
export function usePublicSources(active: boolean) {
  const [data, setData] = useState<PublicSourceCatalogue | null>(null);
  const [loading, setLoading] = useState(active);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    void (async () => {
      try {
        const response = await fetch(publicDataUrl('public-sources'), {signal: controller.signal, cache: 'no-store'});
        if (!response.ok) throw new Error('Source list unavailable');
        const catalogue = parseCatalogue(await response.json());
        if (!controller.signal.aborted) setData(catalogue);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [active, attempt]);

  return {data, loading, error, refresh: () => setAttempt(value => value + 1)};
}
