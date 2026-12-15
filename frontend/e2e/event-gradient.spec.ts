import {test, expect, type Page, type Route} from './beta-fixtures';
import type {Competition} from '../src/App';

const painting = '/brand/event-placeholder-painting.webp';
const firstPoster = 'https://artwork.example.test/first.svg';
const secondPoster = 'https://artwork.example.test/second.svg';
const firstColors = ['#ec3438', '#247deb', '#2bc779'];
const secondColors = ['#edc52d', '#b14bdc', '#24bdd8'];
const poster = (colors: string[]) => `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">${colors.map((color, index) => `<rect x="${index * 100}" width="100" height="200" fill="${color}"/>`).join('')}</svg>`;
const base = {
  id: 'gradient-first', name: 'Building tools with our community', organizer: 'Community builders',
  region: 'NCR', geography: 'PH', format: 'online', topics: ['software_development'],
  status: 'scheduled', section: 'upcoming', start: {value: '2035-12-14', precision: 'date'},
  notices: [], announcements: [], announcement_url: 'https://example.org/event',
  description: 'Read the complete workshop details here. Bring a useful idea to explore together.',
  image_url: firstPoster,
} as Competition;
const second = {...base, id: 'gradient-second', name: 'Another community workshop', image_url: secondPoster};

async function setup(page: Page, events: Competition[] = [base, second]) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.route('https://artwork.example.test/**', route => servePoster(route));
}

function servePoster(route: Route) {
  return route.fulfill({
    contentType: 'image/svg+xml',
    headers: {'access-control-allow-origin': '*', 'cache-control': 'no-store'},
    body: poster(route.request().url() === secondPoster ? secondColors : firstColors),
  });
}

const tones = (page: Page) => page.locator('.event-color-backdrop').evaluate(element => {
  const style = getComputedStyle(element);
  return ['--event-tone-one', '--event-tone-two', '--event-tone-three'].map(name => style.getPropertyValue(name).trim());
});

function whiteContrast(channels: number[]) {
  const linear = channels.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722 + .05);
}

async function renderedPixel(page: Page, x: number, y: number): Promise<number[]> {
  const screenshot = await page.screenshot({animations: 'disabled'});
  return page.evaluate(async ({data, x, y}) => {
    const image = new Image();
    image.src = data;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    return Array.from(context.getImageData(Math.round(x), Math.round(y), 1, 1).data).slice(0, 3);
  }, {data: `data:image/png;base64,${screenshot.toString('base64')}`, x, y});
}

test('a real three-color poster produces three distinct dark, readable gradient tones', async ({page}) => {
  await setup(page);
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/?event=gradient-first');
  const backdrop = page.locator('.event-color-backdrop');
  await expect(backdrop).toHaveAttribute('data-sampled', '');
  await expect(page.locator('.warm-board')).toHaveAttribute('data-event-colors', '');
  const colors = await tones(page);
  expect(new Set(colors).size).toBe(3);
  for (const color of colors) {
    expect(color).toMatch(/^#[\da-f]{6}$/i);
    const channels = [1, 3, 5].map(offset => Number.parseInt(color.slice(offset, offset + 2), 16));
    expect(whiteContrast(channels)).toBeGreaterThanOrEqual(7);
  }
  const original = page.locator('.event-reading-poster .artwork img');
  await expect(original).toHaveAttribute('src', firstPoster);
  await expect(original).toHaveCSS('object-fit', 'contain');
  await expect.poll(() => original.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(300);
  await expect(backdrop.locator('img')).toBeHidden();
  const navbar = page.locator('.warm-masthead');
  const expectReadableNavbar = async () => {
    await expect(navbar).toHaveCSS('background-color', 'rgba(250, 249, 246, 0.96)');
    await expect(navbar).toHaveCSS('backdrop-filter', 'blur(18px)');
    await expect(navbar.getByRole('link', {name: 'Events', exact: true})).toHaveCSS('color', 'rgb(23, 24, 28)');
    await expect(navbar.locator('.warm-brand img')).toHaveCSS('filter', 'none');
  };
  await page.evaluate(() => window.scrollTo(0, 0));
  await expectReadableNavbar();
  await expect(backdrop).toHaveCSS('position', 'fixed');
  const fixedRect = await backdrop.boundingBox();
  const fixedPixel = await renderedPixel(page, 4, 450);
  await page.locator('.event-reading-content').evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + scrollY - 120));
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expectReadableNavbar();
  expect(await backdrop.boundingBox()).toEqual(fixedRect);
  expect(await renderedPixel(page, 4, 450)).toEqual(fixedPixel);
  const paper = await page.locator('.warm-board').evaluate(board => {
    const paper = board.querySelector('.event-reading-paper')!;
    const backing = getComputedStyle(paper);
    const footer = board.querySelector('.warm-footer')!;
    return {radius: backing.borderRadius, end: paper.getBoundingClientRect().bottom, footerTop: footer.getBoundingClientRect().top};
  });
  expect(paper.radius).toBe('18px');
  // Layout bounds round outward to whole CSS pixels.
  expect(paper.footerTop - paper.end).toBeGreaterThanOrEqual(32);
  expect(paper.footerTop - paper.end).toBeLessThan(33);
  await expect(page.locator('.warm-footer')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('.warm-footer')).toHaveCSS('backdrop-filter', 'blur(18px)');
});

test('reopening an event commits its cached colors without a fallback-color frame', async ({page}) => {
  await setup(page, [base]);
  await page.goto('/#events');
  const card = page.getByRole('link', {name: base.name, exact: true});
  await card.click();
  await expect(page.locator('.event-color-backdrop')).toHaveAttribute('data-sampled', '');
  const original = await tones(page);
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(card).toBeFocused();
  const reopened = await card.evaluate(button => {
    (button as HTMLButtonElement).click();
    const backdrop = document.querySelector('.event-color-backdrop')!;
    const style = getComputedStyle(backdrop);
    return {
      sampled: backdrop.hasAttribute('data-sampled'),
      colors: ['--event-tone-one', '--event-tone-two', '--event-tone-three'].map(name => style.getPropertyValue(name).trim()),
      focus: document.activeElement?.id,
    };
  });
  expect(reopened).toEqual({sampled: true, colors: original, focus: 'paper-title'});
});

test('switching events discards a delayed palette and Back removes the reading gradient', async ({page}) => {
  const initial = {...base, id: 'gradient-initial', name: 'Where the next plans start', image_url: 'https://artwork.example.test/initial.svg'};
  await setup(page, [initial, base, second]);
  let releaseFirst!: () => void;
  const firstGate = new Promise<void>(resolve => {releaseFirst = resolve;});
  let markRequested!: () => void;
  const requested = new Promise<void>(resolve => {markRequested = resolve;});
  let markSettled!: () => void;
  const settled = new Promise<void>(resolve => {markSettled = resolve;});
  await page.route(firstPoster, async route => {
    // Chromium omits Sec-Fetch-Mode on routed requests; only the anonymous-CORS
    // sampler sends Origin to this external fixture host.
    if (!route.request().headers().origin) return servePoster(route);
    markRequested();
    await firstGate;
    // A correct AbortController may have cancelled this request during the switch.
    await servePoster(route).catch(() => {});
    markSettled();
  });
  try {
    await page.goto('/#events');
    const original = page.getByRole('link', {name: initial.name, exact: true});
    await original.click();
    await expect(page.locator('.event-color-backdrop')).toHaveAttribute('data-sampled', '');
    await page.locator('.event-reading-related a').filter({hasText: base.name}).click();
    await expect(page.locator('#paper-title')).toHaveText(base.name);
    await requested;
    await expect(page.locator('.event-color-backdrop>img')).toHaveAttribute('src', firstPoster);
    await expect(page.locator('.event-color-backdrop')).not.toHaveAttribute('data-sampled', '');
    await page.locator('.event-reading-related a').filter({hasText: second.name}).click();
    await expect(page.locator('#paper-title')).toHaveText(second.name);
    await expect(page.locator('.event-color-backdrop>img')).toHaveAttribute('src', secondPoster);
    await expect(page.locator('.event-color-backdrop')).toHaveAttribute('data-sampled', '');
    const current = await tones(page);
    releaseFirst();
    await settled;
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    expect(await tones(page)).toEqual(current);
    for (const previous of [base, initial]) {
      await page.getByRole('button', {name: 'Back', exact: true}).click();
      await expect(page.locator('#paper-title')).toHaveText(previous.name);
      await expect(page.locator('.event-color-backdrop>img')).toHaveAttribute('src', previous.image_url);
    }
    await page.getByRole('button', {name: 'Back', exact: true}).click();
    await expect(original).toBeFocused();
    await expect(page.locator('.event-color-backdrop')).toHaveCount(0);
    await expect(page.locator('.event-reading-paper')).toHaveCount(0);
    await expect(page.locator('.warm-board')).not.toHaveAttribute('data-event-colors', '');
  } finally {releaseFirst();}
});

test('missing, unsafe and broken posters use the existing painting for reading colors', async ({page}) => {
  const fallbackEvents = [
    {...base, id: 'missing', image_url: null},
    {...base, id: 'unsafe', image_url: 'javascript:window.unsafeArtworkLoaded=true'},
    {...base, id: 'broken', image_url: 'https://artwork.example.test/broken.svg'},
  ];
  await setup(page, fallbackEvents);
  await page.route('https://artwork.example.test/broken.svg', route => route.abort());
  for (const event of fallbackEvents) {
    await page.goto(`/?event=${event.id}`);
    const backdrop = page.locator('.event-color-backdrop');
    await expect(backdrop.locator('img')).toHaveAttribute('src', painting);
    await expect(backdrop).toHaveAttribute('data-sampled', '');
    await expect(page.locator('.event-reading-poster .event-image-placeholder img')).toHaveAttribute('src', painting);
    expect(await page.evaluate(() => Reflect.get(window, 'unsafeArtworkLoaded'))).toBeUndefined();
  }
});

test('a blocked CORS sampler leaves the original poster available as the blurred color field', async ({page}) => {
  await setup(page, [base]);
  let markSample!: () => void;
  const sampleAttempt = new Promise<void>(resolve => {markSample = resolve;});
  await page.route(firstPoster, async route => {
    if (route.request().headers().origin) {
      // Route fulfillment can bypass browser CORS checks; fail only the sampler.
      await route.abort('failed');
      markSample();
    } else await servePoster(route);
  });
  await page.goto('/?event=gradient-first');
  await sampleAttempt;
  const backdrop = page.locator('.event-color-backdrop');
  const image = backdrop.locator('img');
  await expect.poll(() => image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBe(300);
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('src', firstPoster);
  await expect(backdrop).not.toHaveAttribute('data-sampled', '');
  await expect(image).toHaveCSS('filter', /blur\(/);
  await expect(page.locator('.event-reading-poster .artwork img')).toHaveAttribute('src', firstPoster);
});

test('forced colors hides the color field and restores Canvas and visible system focus', async ({page}) => {
  await setup(page);
  await page.goto('/?event=gradient-first');
  await expect(page.locator('.event-color-backdrop')).toHaveAttribute('data-sampled', '');
  await page.emulateMedia({forcedColors: 'active'});
  await expect(page.locator('.event-color-backdrop')).toBeHidden();
  const expected = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.cssText = 'background:Canvas;color:CanvasText;position:absolute;visibility:hidden';
    document.body.append(probe);
    const styles = getComputedStyle(probe);
    const colors = {background: styles.backgroundColor, text: styles.color};
    probe.remove();
    return colors;
  });
  await expect(page.locator('.warm-board')).toHaveCSS('background-color', expected.background);
  await expect(page.locator('#paper-title')).toHaveCSS('color', expected.text);
  const back = page.getByRole('button', {name: 'Back', exact: true});
  await back.focus();
  await expect(back).toBeFocused();
  await expect(back).toHaveCSS('outline-style', 'solid');
});

test('a long heading retains dark colors and prose has continuous paper after mobile resize', async ({page}) => {
  const longTitle = 'Build useful community tools while sharing practical ideas and learning with people across the Philippines. '.repeat(4).trim();
  await setup(page, [{...base, name: longTitle}]);
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/?event=gradient-first');
  await expect(page.locator('.event-color-backdrop')).toHaveAttribute('data-sampled', '');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({width, height: 900});
    await expect.poll(() => page.evaluate(() => {
      const board = document.querySelector('.warm-board')!.getBoundingClientRect();
      const heading = document.querySelector('.event-reading-heading')!.getBoundingClientRect();
      const content = document.querySelector('.event-reading-content')!.getBoundingClientRect();
      const styles = getComputedStyle(document.querySelector('.event-color-backdrop')!);
      const readingTop = document.querySelector('.event-reading-paper')!.getBoundingClientRect().top - board.top;
      return Number.parseFloat(styles.getPropertyValue('--event-color-hold')) >= heading.bottom - board.top
        && Number.parseFloat(styles.getPropertyValue('--event-color-end')) >= innerHeight
        && Number.parseFloat(styles.getPropertyValue('--event-color-end')) > heading.bottom - board.top
        && readingTop < content.top - board.top;
    })).toBe(true);
    const darkY = await page.evaluate(() => {
      const heading = document.querySelector('.event-reading-heading')!;
      window.scrollTo(0, Math.max(0, heading.getBoundingClientRect().bottom + scrollY - innerHeight / 2));
      return heading.getBoundingClientRect().bottom + 1;
    });
    expect(whiteContrast(await renderedPixel(page, 4, darkY))).toBeGreaterThanOrEqual(7);
    const paperPoint = await page.evaluate(() => {
      const content = document.querySelector('.event-reading-content')!;
      window.scrollTo(0, Math.max(0, content.getBoundingClientRect().top + scrollY - 120));
      const rect = content.getBoundingClientRect();
      const paper = document.querySelector('.event-reading-paper')!.getBoundingClientRect();
      // Sample the card's inner padding; its edge now aligns with the poster.
      return {x: paper.left + 8, y: rect.top + 4};
    });
    const paper = await renderedPixel(page, paperPoint.x, paperPoint.y);
    for (const [index, expected] of [250, 249, 246].entries()) expect(Math.abs(paper[index] - expected)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
