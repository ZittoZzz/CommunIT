import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {cachedEventPalette, loadEventPalette, type EventPalette} from './event-palette';

type RGB = [number, number, number];
const quietMaterial = '(forced-colors: active), (prefers-reduced-transparency: reduce)';
const painting = '/brand/event-placeholder-painting.webp';
const rgb = (hex: string): RGB => [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16)) as RGB;
const hex = (value: RGB) => '#' + value.map(channel => channel.toString(16).padStart(2, '0')).join('');
const mixWhite = (value: RGB, white: number): RGB => value.map(channel => Math.round(channel * (1 - white) + 255 * white)) as RGB;
function luminance(value: RGB): number {
  const linear = value.map(channel => channel / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

/** Keep even the strongest tint readable before the white glass layers lighten it. */
export function listingPaletteStyle(palette: EventPalette): CSSProperties {
  const color = rgb(palette[0]);
  let white = .67;
  const foreground = Math.max(luminance(rgb('#354250')), luminance(color));
  while ((luminance(mixWhite(color, white)) + .05) / (foreground + .05) < 4.65 && white < 1) white = Math.min(1, white + .01);
  return {
    '--poster-ink': palette[0],
    '--poster-wash': hex(mixWhite(color, white)),
    '--poster-light': hex(mixWhite(color, Math.max(.86, white))),
  } as CSSProperties;
}

/** Sample only cards close to view; share the existing bounded image palette cache. */
export function useListingPalette(imageUrl: string | null | undefined, enabled: boolean) {
  const ref = useRef<HTMLElement>(null);
  const source = imageUrl || painting;
  const [sample, setSample] = useState<{source: string; colors: EventPalette} | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    const quiet = matchMedia(quietMaterial);
    let observer: IntersectionObserver | undefined;
    let request: AbortController | undefined;
    const update = () => {
      observer?.disconnect();
      request?.abort();
      if (quiet.matches) return;
      const cached = cachedEventPalette(source);
      if (cached) {setSample({source, colors: cached}); return;}
      const start = () => {
        observer?.disconnect();
        const controller = new AbortController();
        request = controller;
        void loadEventPalette(source, controller.signal).then(colors => {
          if (colors && !controller.signal.aborted) setSample({source, colors});
        });
      };
      if (typeof IntersectionObserver === 'undefined') start();
      else {
        observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) start();
        }, {rootMargin: '160px'});
        observer.observe(element);
      }
    };
    update();
    quiet.addEventListener('change', update);
    return () => {observer?.disconnect(); request?.abort(); quiet.removeEventListener('change', update);};
  }, [source, enabled]);
  const colors = enabled && sample?.source === source ? sample.colors : null;
  return {ref, style: colors ? listingPaletteStyle(colors) : undefined, sampled: colors ? '' : undefined};
}
