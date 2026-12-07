import {test, expect} from '@playwright/test';
import {eventPaletteFromPixels, FALLBACK_EVENT_PALETTE} from '../src/event-palette';

const rgb = (color: string) => [1, 3, 5].map(offset => parseInt(color.slice(offset, offset + 2), 16));
const contrastWithWhite = (color: string) => {
  const channels = rgb(color).map(channel => channel / 255).map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 1.05 / (0.05 + channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722);
};

test('every sampled and fallback stop maintains seven-to-one white contrast', () => {
  for (const color of FALLBACK_EVENT_PALETTE) expect(contrastWithWhite(color)).toBeGreaterThanOrEqual(7);
  for (const red of [0, 64, 128, 192, 255]) for (const green of [0, 64, 128, 192, 255]) for (const blue of [0, 64, 128, 192, 255]) {
    const palette = eventPaletteFromPixels([red, green, blue, 255])!;
    expect(palette).toHaveLength(3);
    for (const color of palette) expect(contrastWithWhite(color)).toBeGreaterThanOrEqual(7);
  }
});

test('poster colors survive dominant white lettering and black backgrounds', () => {
  const pixels = [
    ...Array.from({length: 700}, () => [0, 0, 0, 255]),
    ...Array.from({length: 400}, () => [255, 255, 255, 255]),
    ...Array.from({length: 100}, () => [220, 45, 35, 255]),
    ...Array.from({length: 60}, () => [30, 180, 55, 255]),
    ...Array.from({length: 40}, () => [30, 70, 230, 255]),
  ].flat();
  const colors = eventPaletteFromPixels(pixels)!.map(rgb);
  expect(colors.some(([r, g, b]) => r > g * 1.5 && r > b * 1.5)).toBe(true);
  expect(colors.some(([r, g, b]) => g > r * 1.5 && g > b * 1.5)).toBe(true);
  expect(colors.some(([r, g, b]) => b > r * 1.5 && b > g * 1.5)).toBe(true);
});

test('transparent pixels do not invent colors and monochrome posters stay neutral', () => {
  expect(eventPaletteFromPixels([255, 0, 0, 0])).toBeNull();
  expect(eventPaletteFromPixels([255, 0, 0, 0, 30, 70, 230, 255])).toEqual(eventPaletteFromPixels([30, 70, 230, 255]));
  const white = eventPaletteFromPixels([255, 255, 255, 255])!;
  expect(new Set(white).size).toBe(3);
  for (const color of white) expect(new Set(rgb(color)).size).toBe(1);
  expect(eventPaletteFromPixels([0, 0, 0, 255])).toEqual(['#000000', '#000000', '#000000']);
});
