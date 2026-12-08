import { expect, test, type Page } from '@playwright/test';

const LANGUAGE_ALTERNATES = {
  en: 'https://pedrosuarez.dev/en',
  es: 'https://pedrosuarez.dev/es',
  'x-default': 'https://pedrosuarez.dev/en',
};

// Use the local production server for every request, including canonical HTTPS cases.
const REQUEST_ORIGINS = [
  { name: 'canonical', headers: { Host: 'pedrosuarez.dev', 'X-Forwarded-Proto': 'https' } },
  { name: 'alternate', headers: { Host: 'preview.example.test', 'X-Forwarded-Proto': 'https' } },
] as const;

const LOCALIZED_HOMES = [
  {
    locale: 'en',
    title: 'Pedro Suárez Gallardo — Full-stack web developer',
    description:
      'Frontend development with React and TypeScript, backend with Node.js. Get in touch about web development roles or freelance projects.',
  },
  {
    locale: 'es',
    title: 'Pedro Suárez Gallardo — Desarrollador web full-stack',
    description:
      'Desarrollo frontend con React y TypeScript y backend con Node.js. Hablemos de puestos de desarrollo web o proyectos freelance.',
  },
] as const;

async function readSeoHead(page: Page, html: string) {
  // Parse the HTTP body in a detached document; site scripts never run.
  return page.evaluate((source) => {
    const { head } = new DOMParser().parseFromString(source, 'text/html');
    const attributes = (selector: string, attribute: string) =>
      Array.from(head.querySelectorAll(selector), (tag) => tag.getAttribute(attribute));

    return {
      titles: Array.from(head.querySelectorAll('title'), (title) => title.textContent),
      descriptions: attributes('meta[name="description"]', 'content'),
      canonicals: attributes('link[rel="canonical"]', 'href'),
      languageAlternates: Array.from(
        head.querySelectorAll('link[rel="alternate"][hreflang]'),
        (link) => [link.getAttribute('hreflang'), link.getAttribute('href')],
      ),
      ogTitles: attributes('meta[property="og:title"]', 'content'),
      ogDescriptions: attributes('meta[property="og:description"]', 'content'),
      ogUrls: attributes('meta[property="og:url"]', 'content'),
      ogImages: attributes('meta[property="og:image"]', 'content'),
      ogImageAlts: attributes('meta[property="og:image:alt"]', 'content'),
      ogImageTypes: attributes('meta[property="og:image:type"]', 'content'),
      ogImageWidths: attributes('meta[property="og:image:width"]', 'content'),
      ogImageHeights: attributes('meta[property="og:image:height"]', 'content'),
      robots: attributes('meta[name="robots"]', 'content'),
    };
  }, html);
}

test('both localized homes advertise the same descriptive Open Graph image', async ({ page, request }) => {
  const heads = await Promise.all(LOCALIZED_HOMES.map(async ({ locale }) => {
    const response = await request.get(`/${locale}`);
    expect(response.status()).toBe(200);
    return readSeoHead(page, await response.text());
  }));

  for (const head of heads) {
    expect(head.ogImages).toHaveLength(1);
    expect(head.ogImages[0]).toMatch(/^https:\/\/pedrosuarez\.dev\/opengraph-image(?:\?|$)/);
    expect(head.ogImageAlts).toEqual([expect.stringMatching(/Pedro Suárez Gallardo/iu)]);
    expect(head.ogImageAlts[0]).not.toBe('Pedro Suárez Gallardo');
    expect(head.ogImageTypes).toEqual(['image/png']);
    expect(head.ogImageWidths).toEqual(['1200']);
    expect(head.ogImageHeights).toEqual(['630']);
  }
  expect(heads[0].ogImages).toEqual(heads[1].ogImages);
});

for (const { locale, title, description } of LOCALIZED_HOMES) {
  test(`/${locale} includes localized SEO metadata in the initial head`, async ({
    page,
    request,
  }) => {
    const response = await request.get(`/${locale}`, {
      headers: { 'Accept-Language': locale === 'en' ? 'es' : 'en' },
    });
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toBe('noindex');
    expect(response.headers().link ?? '').not.toMatch(/\bhreflang\s*=/i);

    const head = await readSeoHead(page, await response.text());
    const canonical = LANGUAGE_ALTERNATES[locale];
    expect(head.titles).toEqual([title]);
    expect(head.descriptions).toEqual([description]);
    expect(head.canonicals).toEqual([canonical]);
    expect(head.languageAlternates).toHaveLength(3);
    expect(Object.fromEntries(head.languageAlternates)).toEqual(LANGUAGE_ALTERNATES);
    expect(head.ogTitles).toEqual([title]);
    expect(head.ogDescriptions).toEqual([description]);
    expect(head.ogUrls).toEqual([canonical]);
  });

  test(`/${locale} retains its canonical with a query and fragment`, async ({ page, request }) => {
    const response = await request.get(`/${locale}?utm_source=example#contact`);
    expect(response.status()).toBe(200);
    expect((await readSeoHead(page, await response.text())).canonicals).toEqual([
      LANGUAGE_ALTERNATES[locale],
    ]);
  });

  test(`/${locale}/unknown returns a 404 without home metadata`, async ({ page, request }) => {
    const response = await request.get(`/${locale}/unknown`, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers().link ?? '').not.toMatch(/\bhreflang\s*=/i);

    const head = await readSeoHead(page, await response.text());
    for (const home of LOCALIZED_HOMES) {
      expect(head.titles).not.toContain(home.title);
      expect(head.descriptions).not.toContain(home.description);
    }
    expect(head.canonicals).toEqual([]);
    expect(head.languageAlternates).toEqual([]);
    expect(head.ogTitles).toEqual([]);
    expect(head.ogDescriptions).toEqual([]);
    expect(head.ogUrls).toEqual([]);
    expect(head.ogImages).toEqual([]);
    expect(head.robots).toContain('noindex');
    expect(response.headers()['x-robots-tag']).toBe('noindex');
  });
}

for (const { name, headers } of REQUEST_ORIGINS) {
  for (const { locale } of LOCALIZED_HOMES) {
    test(`${name} /${locale} is served with the expected indexing policy`, async ({ request }) => {
      const response = await request.get(`/${locale}?source=seo`, { headers, maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(response.headers()['x-robots-tag']).toBe(name === 'canonical' ? undefined : 'noindex');
    });
  }

  for (const { scenario, language, cookie, locale } of [
    { scenario: 'cookie overrides the header', language: 'en', cookie: 'psg_locale=es', locale: 'es' },
    { scenario: 'negotiates Spanish', language: 'es', locale: 'es' },
    { scenario: 'defaults to English', language: 'fr', locale: 'en' },
  ]) {
    test(`${name} / remains non-indexable and ${scenario}`, async ({ request }) => {
      const response = await request.get('/', {
        headers: { ...headers, 'Accept-Language': language, ...(cookie && { Cookie: cookie }) },
        maxRedirects: 0,
      });
      expect(response.status()).toBe(307);
      expect(response.headers().location).toMatch(new RegExp(`/${locale}$`));
      expect(response.headers()['x-robots-tag']).toBe('noindex');
    });
  }

  for (const pathname of ['/en/unknown', '/fr', '/en/es']) {
    test(`${name} ${pathname} remains a non-indexable 404`, async ({ request }) => {
      const response = await request.get(pathname, { headers, maxRedirects: 0 });
      expect(response.status()).toBe(404);
      expect(response.headers()['x-robots-tag']).toBe('noindex');
    });
  }
}
