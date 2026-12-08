import { expect, test } from '@playwright/test';
import { readEffectiveOpacity } from './stack.helpers';

for (const locale of ['en', 'es'] as const) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${locale} · ${colorScheme}`, () => {
      test.use({ colorScheme, viewport: { width: 1440, height: 900 } });

      for (const reducedMotion of ['no-preference', 'reduce'] as const) {
        test(`Stack heading stays readable at rest (${reducedMotion})`, async ({ page }) => {
          await page.emulateMedia({ reducedMotion });
          await page.goto(`/${locale}`);
          const heading = page.getByRole('heading', { name: /^stack$/i });
          await expect(heading).toBeVisible();
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          expect(await page.evaluate(() => CSS.supports('animation-timeline: view()'))).toBe(true);

          for (const position of [0.92, 0.5, 0.08]) {
            await heading.evaluate((element, viewportPosition) => {
              const { top, height } = element.getBoundingClientRect();
              window.scrollTo({
                top: window.scrollY + top + height / 2 - window.innerHeight * viewportPosition,
                behavior: 'instant',
              });
            }, position);
            const opacity = () => readEffectiveOpacity(heading);
            if (reducedMotion === 'reduce' || position === 0.5) {
              await expect.poll(opacity).toBe(1);
            } else {
              await expect.poll(opacity).toBeLessThan(1);
            }
          }
        });
      }
    });
  }
}
