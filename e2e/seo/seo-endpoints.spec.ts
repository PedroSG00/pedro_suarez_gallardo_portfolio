import { expect, test } from "@playwright/test";

test("the Open Graph resource advertised in the home is a decodable 1200 × 630 PNG", async ({
  page,
  request,
}) => {
  const home = await request.get("/en");
  expect(home.status()).toBe(200);
  const imageUrl = await page.evaluate((html) => {
    const { head } = new DOMParser().parseFromString(html, "text/html");
    return head.querySelector('meta[property="og:image"]')?.getAttribute("content");
  }, await home.text());
  expect(imageUrl).toBeTruthy();

  // Fetch the advertised path from the local production server, not the live origin.
  const { pathname, search } = new URL(imageUrl!);
  const image = await request.get(pathname + search, { maxRedirects: 0 });
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toMatch(/^image\/png\b/i);

  const body = await image.body();
  expect(body.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  const dimensions = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, body.toString("base64"));
  expect(dimensions).toEqual([1200, 630]);
});

test("robots.txt permits crawling without hiding noindex and advertises the canonical sitemap", async ({
  request,
}) => {
  const response = await request.get("/robots.txt", { maxRedirects: 0 });

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^text\/plain\b/i);

  const directives = (await response.text())
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  expect(directives).toEqual([
    "User-Agent: *",
    "Allow: /",
    "Sitemap: https://pedrosuarez.dev/sitemap.xml",
  ]);
});

test("the sitemap lists only the canonical localized homepages", async ({ page, request }) => {
  const response = await request.get("/sitemap.xml", { maxRedirects: 0 });

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^(application|text)\/xml\b/i);

  const sitemap = await page.evaluate((xml) => {
    const document = new DOMParser().parseFromString(xml, "application/xml");
    const root = document.documentElement;

    return {
      parseErrors: document.getElementsByTagName("parsererror").length,
      root: root.localName,
      namespace: root.namespaceURI,
      entries: Array.from(root.children, (entry) => ({
        name: entry.localName,
        locations: Array.from(entry.getElementsByTagNameNS(root.namespaceURI, "loc"), (loc) => loc.textContent),
      })),
    };
  }, await response.text());

  expect(sitemap.parseErrors).toBe(0);
  expect(sitemap.root).toBe("urlset");
  expect(sitemap.namespace).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
  expect(sitemap.entries).toHaveLength(2);
  expect(sitemap.entries).toEqual(expect.arrayContaining([
    { name: "url", locations: ["https://pedrosuarez.dev/en"] },
    { name: "url", locations: ["https://pedrosuarez.dev/es"] },
  ]));
});
