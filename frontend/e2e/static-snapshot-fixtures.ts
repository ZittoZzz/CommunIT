import {test as base, expect} from '@playwright/test';
import {readFileSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';

export {expect};
export const test = base.extend({
  page: async ({page, baseURL}, use) => {
    const posters = process.env.COMMUNIT_SNAPSHOT_POSTERS;
    const denied: string[] = [];
    if (posters) {
      const origin = new URL(baseURL!).origin;
      const events = JSON.parse(readFileSync(resolve(process.env.COMMUNIT_SNAPSHOT_DIRECTORY!, 'events.json'), 'utf8')).events;
      const images = new Map<string, Buffer>();
      for (const event of events) {
        const file = resolve(posters, `${event.id}.webp`);
        if (event.image_url && existsSync(file)) images.set(new URL(event.image_url).href, readFileSync(file));
      }
      await page.route('**/*', async route => {
        const request = route.request(), url = new URL(request.url());
        if (request.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
        const image = request.method() === 'GET' && images.get(url.href);
        if (image) return route.fulfill({body: image, contentType: 'image/webp', headers: {'access-control-allow-origin': '*'}});
        denied.push(`${request.method()} ${url.href}`);
        return route.abort();
      });
    }
    await use(page);
    expect(denied).toEqual([]);
  },
});
