// A timestamp is injected only into the deliberately built static preview.
// Normal development and production continue to use the backend.
export const snapshotCapturedAt = import.meta.env.VITE_STATIC_SNAPSHOT || '';
export const staticSnapshot = Boolean(snapshotCapturedAt);
export const contributorUpdateEvent = 'communit:contributors-changed';

export function publicDataUrl(name: 'events' | 'opportunities' | 'public-sources') {
  return staticSnapshot ? `/snapshot/${name}.json` : `/api/${name}`;
}
