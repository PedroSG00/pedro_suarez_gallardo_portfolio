import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

const localizedHomes = [
  { locale: "en", browserLanguage: "es" },
  { locale: "es", browserLanguage: "en" },
] as const;

for (const { locale, browserLanguage } of localizedHomes) {
  test(`/${locale} serves the localized home without JavaScript`, async ({ page }) => {
    await page.setExtraHTTPHeaders({ "Accept-Language": browserLanguage });

    const response = await page.goto(`/${locale}`);

    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1, name: /Pedro/i }),
    ).toBeVisible();
  });
}
