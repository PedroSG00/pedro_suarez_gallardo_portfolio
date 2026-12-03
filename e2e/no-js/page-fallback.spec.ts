import { expect, firefox, test, type Browser, type Locator, type Page } from "@playwright/test";

const COPY = {
  en: {
    sections: ["About", "Work", "Stack", "Contact"],
    statement: "I build the parts that are hard to get right.",
    contact: "Let's build something solid.",
    selectTypeScript: "Select TypeScript",
    typescriptDescription: "TypeScript extends JavaScript with a static type system.",
  },
  es: {
    sections: ["Sobre mí", "Trabajo", "Stack", "Contacto"],
    statement: "Me encargo de las partes que cuesta hacer bien.",
    contact: "Construyamos algo sólido.",
    selectTypeScript: "Seleccionar TypeScript",
    typescriptDescription: "TypeScript amplía JavaScript con un sistema de tipos estáticos.",
  },
} as const;

const PROFILES = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
};

const VARIANTS = (["en", "es"] as const).flatMap((locale) =>
  (["light", "dark"] as const).flatMap((colorScheme) =>
    Object.entries(PROFILES).map(([profile, viewport]) => ({
      locale, colorScheme, viewport, label: `${locale}/${colorScheme}/${profile}`,
    })),
  ),
);

async function expectReadable(locator: Locator) {
  await expect(locator).toBeVisible();
  await locator.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(locator).toBeInViewport();
  await expect.poll(() =>
    locator.evaluate((element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true })),
  ).toBe(true);
}

async function expectReadingCopy(region: Locator, paragraphCount: number) {
  const paragraphs = region.getByRole("paragraph");
  await expect(paragraphs).toHaveCount(paragraphCount);
  for (const paragraph of await paragraphs.all()) {
    await expect(paragraph).not.toHaveText("");
    await expectReadable(paragraph);
  }
}

async function activeAnimations(page: Page) {
  return page.evaluate(() => document.getAnimations()
    .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
    .filter((animation) => animation.pending || animation.playState === "running")
    .map((animation) => animation.animationName),
  );
}

async function expectFallbackPage(
  page: Page, locale: keyof typeof COPY, scripting: boolean, scrollMotion: boolean, reducedMotion: boolean,
) {
  const response = await page.goto(`/${locale}`);
  expect(response?.ok()).toBe(true);
  expect(await page.evaluate(() => ({
    scripting: matchMedia("(scripting: enabled)").matches,
    viewTimeline: CSS.supports("animation-timeline: view()"),
    scrollTimeline: CSS.supports("animation-timeline: scroll()"),
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  }))).toEqual({ scripting, viewTimeline: scrollMotion, scrollTimeline: scrollMotion, reducedMotion });
  const animationsOnLoad = await activeAnimations(page);

  const main = page.getByRole("main");
  const copy = COPY[locale];
  const title = main.getByRole("heading", { name: "Pedro Suárez Gallardo", level: 1 });
  const headings = main.getByRole("heading", { level: 2 });
  await expect(headings).toHaveCount(copy.sections.length);
  for (const [index, name] of copy.sections.entries()) {
    await expect(headings.nth(index)).toHaveAccessibleName(name);
  }

  await expectReadable(page.getByRole("banner").getByRole("link", { name: "Pedro Suárez Gallardo" }));
  await expectReadable(title);
  await expectReadingCopy(main.getByRole("region", { name: "Pedro Suárez Gallardo" }), 4);

  const about = main.getByRole("region", { name: copy.sections[0], exact: true });
  await expectReadable(headings.nth(0));
  await expectReadable(about.getByRole("group", { name: copy.statement }));
  await expectReadable(about.getByRole("img", { name: /Pedro Suárez Gallardo/ }));
  await expectReadingCopy(about, 4);

  const work = main.getByRole("region", { name: copy.sections[1], exact: true });
  await expectReadable(headings.nth(1));
  const examples = work.getByRole("heading", { level: 4 });
  await expect(examples).toHaveCount(5);
  for (const example of await examples.all()) {
    await expectReadable(example);
  }
  await expectReadingCopy(work, 5);

  const stack = main.getByRole("region", { name: "Stack", exact: true });
  await expectReadable(headings.nth(2));
  const groups = stack.getByRole("list");
  await expect(groups).toHaveCount(6);
  for (const group of await groups.all()) {
    await expectReadable(group);
    for (const technology of await group.getByRole("listitem").all()) {
      await expect(technology).not.toHaveText("");
      await expectReadable(technology);
      if (!scripting) {
        await expectReadingCopy(technology, 1);
      }
    }
  }
  await expect(stack.getByRole("listitem")).toHaveCount(25);

  const contact = main.getByRole("region", { name: copy.sections[3], exact: true });
  await expectReadable(headings.nth(3));
  await expectReadable(contact.getByRole("heading", { name: copy.contact }));
  await expectReadingCopy(contact, 1);
  for (const region of [contact, page.getByRole("contentinfo")]) {
    const links = region.getByRole("link");
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) {
      await expectReadable(link);
      await expect(link).toHaveAttribute("href", /^(mailto:|https:\/\/|\/.+\.pdf$)/);
    }
  }

  expect(animationsOnLoad).toEqual([]);
  await expect.poll(() => activeAnimations(page)).toEqual([]);
  if (scripting) {
    await stack.getByRole("button", { name: copy.selectTypeScript }).click();
    await expectReadable(stack.getByText(copy.typescriptDescription, { exact: false }));
    await expect.poll(() => activeAnimations(page)).toEqual([]);
  }
  await expectReadable(title);
  await expect.poll(() => activeAnimations(page)).toEqual([]);
}

test.describe("home without JavaScript (scroll timelines available)", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "no-preference" });
  for (const { locale, colorScheme, viewport, label } of VARIANTS) {
    test.describe(label, () => {
      test.use({ colorScheme, viewport });
      test("keeps the complete reading path visible and static", async ({ page }) => {
        await expectFallbackPage(page, locale, false, true, false);
      });
    });
  }
});

test.describe("home without scroll timelines (Firefox capability disabled)", () => {
  test.skip(process.env.TEST_SCROLL_FALLBACK_FIREFOX !== "1", "Opt-in: requires Playwright Firefox");
  let browser: Browser;

  test.beforeAll(async () => {
    browser = await firefox.launch({
      firefoxUserPrefs: { "layout.css.scroll-driven-animations.enabled": false },
    });
  });
  test.afterAll(async () => {
    await browser?.close();
  });

  for (const { locale, colorScheme, viewport, label } of VARIANTS) {
    for (const [javaScriptEnabled, reducedMotion] of [[true, "no-preference"], [false, "reduce"]] as const) {
      test(`${label} · ${javaScriptEnabled ? "JavaScript enabled" : "no JavaScript and reduced motion"}`, async ({ baseURL }) => {
        const page = await browser.newPage({ baseURL, colorScheme, viewport, javaScriptEnabled, reducedMotion });
        try {
          await expectFallbackPage(page, locale, javaScriptEnabled, false, reducedMotion === "reduce");
        } finally {
          await page.close();
        }
      });
    }
  }
});
