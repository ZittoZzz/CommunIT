export type EventPalette = readonly [string, string, string];

// Muted blue, sage and terracotta from the existing painted fallback.
export const FALLBACK_EVENT_PALETTE: EventPalette = Object.freeze(['#263349', '#3d4934', '#5b3c30']);

type RGB = readonly [number, number, number];
type ColorBucket = {red: number; green: number; blue: number; weight: number};
const cache = new Map<string, EventPalette>();
const cacheLimit = 24;
const sampleEdge = 40;
const maxLuminance = 1.05 / 7 - 0.05;

function luminance(color: RGB): number {
  const linear = color.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function scale(color: RGB, amount: number): RGB {
  return color.map(channel => Math.floor(channel * amount)) as unknown as RGB;
}

function darken(color: RGB): RGB {
  if (luminance(color) <= maxLuminance) return color;
  let low = 0, high = 1;
  for (let step = 0; step < 16; step++) {
    const middle = (low + high) / 2;
    if (luminance(scale(color, middle)) <= maxLuminance) low = middle;
    else high = middle;
  }
  return scale(color, low);
}

const hex = (color: RGB) => '#' + color.map(channel => channel.toString(16).padStart(2, '0')).join('');
const distance = (first: RGB, second: RGB) => Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);

// Kept pure so contrast, transparency and monochrome behavior can be verified
// without depending on a particular CDN or browser canvas implementation.
export function eventPaletteFromPixels(pixels: ArrayLike<number>): EventPalette | null {
  const buckets = new Map<number, ColorBucket>();
  for (let offset = 0; offset + 3 < pixels.length; offset += 4) {
    const alpha = pixels[offset + 3];
    const values = [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
    if (!Number.isFinite(alpha) || alpha < 128 || values.some(value => !Number.isFinite(value))) continue;
    const [red, green, blue] = values.map(value => Math.max(0, Math.min(255, Math.round(value))));
    const key = (red >> 4) * 256 + (green >> 4) * 16 + (blue >> 4);
    const weight = Math.min(255, alpha) / 255;
    const bucket = buckets.get(key) || {red: 0, green: 0, blue: 0, weight: 0};
    bucket.red += red * weight;
    bucket.green += green * weight;
    bucket.blue += blue * weight;
    bucket.weight += weight;
    buckets.set(key, bucket);
  }
  if (!buckets.size) return null;
  const colors = [...buckets.values()].map(bucket => ({
    rgb: [Math.round(bucket.red / bucket.weight), Math.round(bucket.green / bucket.weight), Math.round(bucket.blue / bucket.weight)] as RGB,
    weight: bucket.weight,
  })).sort((first, second) => second.weight - first.weight);
  // Printed white text and nearly black borders should not overwhelm the art.
  // If the poster itself is monochrome, retain its real neutral color instead.
  const colored = colors.filter(({rgb}) => {
    const minimum = Math.min(...rgb), maximum = Math.max(...rgb);
    return maximum >= 32 && !(minimum > 224 && maximum - minimum < 32);
  });
  const candidates = colored.length ? colored : colors;
  const selected: RGB[] = [candidates[0].rgb];
  const totalWeight = candidates.reduce((sum, color) => sum + color.weight, 0);
  while (selected.length < 3) {
    let next: RGB | null = null, best = 0;
    for (const candidate of candidates) {
      if (candidate.weight < Math.max(1, totalWeight * 0.004)) continue;
      const separation = Math.min(...selected.map(color => distance(color, candidate.rgb)));
      if (separation < 48) continue;
      const score = candidate.weight ** 0.7 * separation;
      if (score > best) {best = score; next = candidate.rgb;}
    }
    if (!next) break;
    selected.push(next);
  }
  const stops = selected.map(darken);
  if (stops.length === 1) stops.push(scale(stops[0], 0.78), scale(stops[0], 0.6));
  else if (stops.length === 2) stops.push(darken([
    Math.floor((stops[0][0] + stops[1][0]) / 2),
    Math.floor((stops[0][1] + stops[1][1]) / 2),
    Math.floor((stops[0][2] + stops[1][2]) / 2),
  ]));
  return Object.freeze([hex(stops[0]), hex(stops[1]), hex(stops[2])]);
}

function paletteSource(url: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const parsed = new URL(url, window.location.href);
    return ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : null;
  } catch {return null;}
}

// A render-time lookup must not mutate LRU order or start image/canvas work.
export function cachedEventPalette(url: string): EventPalette | null {
  const source = paletteSource(url);
  return source ? cache.get(source) || null : null;
}

export function loadEventPalette(url: string, signal: AbortSignal): Promise<EventPalette | null> {
  if (signal.aborted || typeof Image === 'undefined' || typeof document === 'undefined') return Promise.resolve(null);
  const source = paletteSource(url);
  if (!source) return Promise.resolve(null);
  const cached = cache.get(source);
  if (cached) {
    cache.delete(source);
    cache.set(source, cached);
    return Promise.resolve(cached);
  }
  return new Promise(resolve => {
    const image = new Image();
    let settled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const finish = (palette: EventPalette | null) => {
      if (settled) return;
      settled = true;
      if (timeout !== undefined) clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
      image.onload = null;
      image.onerror = null;
      image.removeAttribute('src');
      const result = signal.aborted ? null : palette;
      if (result) {
        cache.delete(source);
        cache.set(source, result);
        while (cache.size > cacheLimit) cache.delete(cache.keys().next().value!);
      }
      resolve(result);
    };
    const cancel = () => finish(null);
    image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    image.decoding = 'async';
    image.onload = () => {
      const canvas = document.createElement('canvas');
      try {
        if (!image.naturalWidth || !image.naturalHeight) return finish(null);
        const ratio = Math.min(1, sampleEdge / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
        const context = canvas.getContext('2d', {willReadFrequently: true});
        if (!context) return finish(null);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        finish(eventPaletteFromPixels(context.getImageData(0, 0, canvas.width, canvas.height).data));
      } catch {finish(null);}
      finally {canvas.width = 0; canvas.height = 0;}
    };
    image.onerror = cancel;
    signal.addEventListener('abort', cancel, {once: true});
    if (signal.aborted) return cancel();
    timeout = setTimeout(cancel, 5000);
    image.src = source;
  });
}
