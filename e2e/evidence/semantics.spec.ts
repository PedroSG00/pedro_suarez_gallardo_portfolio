import { expect, test } from "@playwright/test";
import enMessages from "../../messages/en.json";
import esMessages from "../../messages/es.json";

const profiles = [
  { name: "mobile", viewport: { width: 390, height: 844 }, hasTouch: true },
  { name: "desktop", viewport: { width: 1440, height: 900 }, hasTouch: false },
] as const;

const labels = {
  en: {
    sections: ["About", "Work", "Stack", "Contact"],
    navigation: "Main",
    menu: "Open menu",
    skip: "Skip to content",
    email: /^Email\b/,
    resume: /^Résumé|^CV/i,
    language: "EN: Switch to Spanish",
    targetLocale: "es",
    theme: "Toggle theme",
    selection: "Select React",
    detail: "Technology detail",
    description: /React is a JavaScript library/,
    allCategories: "All",
  },
  es: {
    sections: ["Sobre mí", "Trabajo", "Stack", "Contacto"],
    navigation: "Principal",
    menu: "Abrir menú",
    skip: "Saltar al contenido",
    email: /^Correo\b/,
    resume: /^Currículum/,
    language: "ES: Cambiar a inglés",
    targetLocale: "en",
    theme: "Cambiar tema",
    selection: "Seleccionar React",
    detail: "Detalle de tecnología",
    description: /React es una biblioteca de JavaScript/,
    allCategories: "Todas",
  },
} as const;

for (const { name, viewport, hasTouch } of profiles) {
  for (const locale of ["en", "es"] as const) {
    const text = labels[locale];
    for (const theme of ["light", "dark"] as const) {
      test.describe(`${name} / ${locale} / ${theme}`, () => {
        test.use({ viewport, hasTouch, colorScheme: theme, reducedMotion: "reduce" });

        test("exposes the document language, landmarks and section headings", async ({ page }) => {
          await page.goto(`/${locale}`);
          await expect(page).toHaveTitle((locale === "en" ? enMessages : esMessages).seo.title);
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.getByRole("banner")).toHaveCount(1);
          const main = page.getByRole("main");
          await expect(main).toHaveCount(1);
          await expect(page.getByRole("contentinfo")).toHaveCount(1);
          await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Pedro Suárez Gallardo");
          const headings = main.getByRole("heading", { level: 2 });
          await expect(headings).toHaveCount(text.sections.length);
          for (const [index, section] of text.sections.entries()) {
            await expect(headings.nth(index)).toHaveAccessibleName(section);
            await expect(main.getByRole("region", { name: section, exact: true })).toHaveCount(1);
          }
        });

        test("exposes consistent navigation and identifies the contact destinations", async ({ page }) => {
          await page.goto(`/${locale}`);
          const banner = page.getByRole("banner");
          const nav = banner.getByRole("navigation", { name: text.navigation });
          await expect(page.getByRole("link", { name: text.skip })).toHaveAttribute("href", "#main");
          await expect(banner.getByRole("link", { name: "Pedro Suárez Gallardo" })).toHaveAttribute("href", `/${locale}`);

          if (hasTouch && !(await nav.isVisible())) {
            const menu = banner.getByRole("button", { name: text.menu });
            await expect(menu).toBeVisible();
            await menu.press("Enter");
          }

          await expect(nav).toBeVisible();
          const links = nav.getByRole("link");
          const destinations = ["about", "work", "stack", "contact"];
          await expect(links).toHaveCount(destinations.length);
          for (const [index, target] of destinations.entries()) {
            await expect(links.nth(index)).toHaveAccessibleName(text.sections[index]);
            await expect(links.nth(index)).toHaveAttribute("href", `#${target}`);
            await expect(page.getByRole("region", { name: text.sections[index], exact: true })).toHaveAttribute("id", target);
          }

          const contact = page.getByRole("region", { name: text.sections[3], exact: true });
          const footer = page.getByRole("contentinfo");
          for (const [label, href] of [
            [text.email, /^mailto:.+@/],
            [/^LinkedIn\b/, /^https:\/\/(?:www\.)?linkedin\.com\/in\//],
            [/^GitHub\b/, /^https:\/\/github\.com\/[^/]+$/],
            [text.resume, new RegExp(`^/${locale.toUpperCase()}_.*\\.pdf$`)],
          ] as const) {
            const primary = contact.getByRole("link", { name: label });
            await expect(primary).toHaveAttribute("href", href);
            await expect(footer.getByRole("link", { name: label })).toHaveAttribute("href", (await primary.getAttribute("href")) ?? "");
          }
        });

        test("names the destination language without mixing languages in the accessible name", async ({ page }) => {
          await page.goto(`/${locale}`);
          const currentLanguage = new RegExp(`^${locale.toUpperCase()}:`);
          const control = page.getByRole("banner").getByRole("button", { name: currentLanguage });
          await expect.soft(control).toHaveAccessibleName(text.language);
          await control.press("Enter");
          await expect(page.locator("html")).toHaveAttribute("lang", text.targetLocale);
        });

        test("exposes control values and reports updates without moving focus to the message", async ({ page }) => {
          await page.goto(`/${locale}`);
          const themeToggle = page.getByRole("button", { name: text.theme });
          await expect(themeToggle).toHaveAttribute("aria-pressed", String(theme === "dark"));
          await themeToggle.press("Enter");
          await expect(themeToggle).toHaveAttribute("aria-pressed", String(theme !== "dark"));
          await themeToggle.press("Enter");
          await expect(themeToggle).toHaveAttribute("aria-pressed", String(theme === "dark"));

          const stack = page.getByRole("region", { name: "Stack", exact: true });
          const initialFilter = stack.getByRole("radio", { name: text.allCategories, exact: true });
          const nextFilter = stack.getByRole("radio", { name: "Frontend", exact: true });
          const status = stack.getByRole("status");
          await expect(initialFilter).toBeChecked();
          await expect(status).toHaveText(text.allCategories, { ignoreCase: true });
          await nextFilter.press("Space");
          await expect(nextFilter).toBeChecked();
          await expect(status).toHaveText("Frontend", { ignoreCase: true });
          await expect(nextFilter).toBeFocused();

          const selectTechnology = stack.getByRole("button", { name: text.selection, exact: true });
          const detail = stack.getByRole("region", { name: text.detail, exact: true });
          await expect(detail).toHaveAttribute("aria-live", "polite");
          await expect(selectTechnology).toHaveAttribute("aria-pressed", "false");
          await selectTechnology.press("Enter");
          await expect(selectTechnology).toHaveAttribute("aria-pressed", "true");
          await expect(detail).toContainText(text.description);
          await expect(selectTechnology).toBeFocused();

          for (const role of ["link", "button", "radio"] as const) {
            for (const control of await page.getByRole(role).all()) {
              await expect(control).toHaveAccessibleName(/\S/);
            }
          }
        });
      });
    }
  }
}
