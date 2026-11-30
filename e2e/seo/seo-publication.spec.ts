import { expect, test } from '@playwright/test';

const CANONICAL_ORIGIN = 'https://pedrosuarez.dev';
const LOCALES = ['en', 'es'] as const;

test.use({ javaScriptEnabled: false });

test('the production SEO resources agree and an image outage does not take down either home', async ({
  page,
  request,
}) => {
  const homes = new Map<string, string>();
  const imageUrls = new Set<string>();

  await test.step('Read the homes as a crawler on the local preview', async () => {
    for (const locale of LOCALES) {
      const response = await page.goto(`/${locale}`);
      expect(response?.status()).toBe(200);
      expect(response?.headers()['x-robots-tag']).toContain('noindex');

      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveAttribute('href', `${CANONICAL_ORIGIN}/${locale}`);
      const canonicalUrl = (await canonical.getAttribute('href'))!;
      homes.set(locale, canonicalUrl);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonicalUrl);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.title());
      const description = (await page.locator('meta[name="description"]').getAttribute('content'))!;
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);

      const image = page.locator('meta[property="og:image"]');
      await expect(image).toHaveAttribute('content', /^https:\/\/pedrosuarez\.dev\//);
      imageUrls.add((await image.getAttribute('content'))!);
    }

    for (const locale of LOCALES) {
      await page.goto(`/${locale}`);
      for (const [language, canonical] of [...homes, ['x-default', homes.get('en')!]]) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`)).toHaveAttribute(
          'href',
          canonical,
        );
      }
    }
  });

  await test.step('Follow the robots reference and reconcile the sitemap with the homes', async () => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    const sitemapLinks = [...(await robots.text()).matchAll(/^Sitemap:\s*(\S+)$/gm)].map((match) => match[1]);
    expect(sitemapLinks).toEqual([`${CANONICAL_ORIGIN}/sitemap.xml`]);

    const sitemap = await request.get(new URL(sitemapLinks[0]).pathname);
    expect(sitemap.status()).toBe(200);
    const locations = await page.evaluate((xml) => {
      const parsed = new DOMParser().parseFromString(xml, 'application/xml');
      const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
      if (parsed.documentElement.localName !== 'urlset' || parsed.documentElement.namespaceURI !== namespace) {
        return [];
      }
      return Array.from(parsed.getElementsByTagNameNS(namespace, 'loc'), (entry) => entry.textContent);
    }, await sitemap.text());
    expect(locations.sort()).toEqual([...homes.values()].sort());
  });

  await test.step('Check the published image, then simulate an outage for that resource only', async () => {
    expect(imageUrls.size).toBe(1);
    const image = new URL([...imageUrls][0]);
    const imagePath = image.pathname + image.search;
    const published = await request.get(imagePath);
    expect(published.status()).toBe(200);
    expect(published.headers()['content-type']).toBe('image/png');

    const localImageUrl = new URL(imagePath, page.url()).href;
    await page.route(localImageUrl, (route) => route.fulfill({
      status: 503,
      contentType: 'text/plain',
      body: 'Image temporarily unavailable',
    }));
    expect((await page.goto(localImageUrl))?.status()).toBe(503);

    for (const locale of LOCALES) {
      const response = await page.goto(`/${locale}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', image.href);
    }
  });
});
