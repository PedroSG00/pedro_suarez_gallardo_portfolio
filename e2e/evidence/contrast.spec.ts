import { expect, test, type Locator } from '@playwright/test';
import { requiredContrast } from '@/test/theme-contrast';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { getContrastRatio, readTextPaint, THEMES } from '../about/about-helpers';
import { stackControls } from '../stack/stack.helpers';

const PROFILES = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
] as const;
const NON_TEXT_MINIMUM = 3;

function recordRatio(ratio: number, minimum: number, state: string) {
  test.info().annotations.push({
    type: 'Contrast ratio',
    description: `${state}: ${ratio.toFixed(3)}:1 (minimum ${minimum}:1)`,
  });
  expect.soft(ratio, state).toBeGreaterThanOrEqual(minimum);
}

async function checkText(target: Locator, state: string) {
  const paint = await target.evaluate(readTextPaint);
  const size = Number.parseFloat(await target.evaluate((node) => getComputedStyle(node).fontSize));
  const minimum = requiredContrast(size, Number(paint.fontWeight));
  const ratio = Math.min(
    getContrastRatio(paint.ink, paint.paper),
    getContrastRatio(paint.inkOnGrid, paint.gridPaper),
  );
  recordRatio(ratio, minimum, `${state}: text`);
}

async function checkIndicator(target: Locator, kind: 'border' | 'icon' | 'focus', state: string) {
  const indicator = await target.evaluate((node, kind) => {
    const style = getComputedStyle(node);
    if (kind === 'icon') {
      const visibleShape = Array.from(node.querySelectorAll('svg :is(path, circle)'))
        .find((shape) => getComputedStyle(shape).display !== 'none');
      const stroke = visibleShape ? getComputedStyle(visibleShape).stroke : 'none';
      return { drawn: stroke !== 'none', color: stroke };
    }

    return kind === 'focus'
      ? {
          drawn: node.matches(':focus-visible, :has(:focus-visible)') && style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
          color: style.outlineColor,
        }
      : { drawn: style.borderTopStyle !== 'none' && parseFloat(style.borderTopWidth) > 0, color: style.borderTopColor };
  }, kind);
  expect.soft(indicator.drawn, `${state}: ${kind} is visible`).toBe(true);
  if (!indicator.drawn) return;

  // Focus outlines are offset from the control; the adjacent paint is outside
  // its background. Icon strokes are painted on the control itself.
  const surface = kind === 'icon' ? target : target.locator('..');
  const { paper, gridPaper } = await surface.evaluate(readTextPaint);
  const ratio = Math.min(
    getContrastRatio(indicator.color, paper),
    getContrastRatio(indicator.color, gridPaper),
  );
  recordRatio(ratio, NON_TEXT_MINIMUM, `${state}: ${kind}`);
}

for (const { name, ...profile } of PROFILES) {
  test.describe(`contrast evidence: ${name}`, () => {
    test.use({ ...profile, reducedMotion: 'reduce' });

    for (const [locale, copy] of [['en', en], ['es', es]] as const) {
      for (const theme of THEMES) {
        test(`/${locale}, ${theme}: rendered controls, focus and text meet AA`, async ({ page }) => {
          await page.emulateMedia({ colorScheme: theme });
          await page.goto(`/${locale}`);
          const header = page.getByRole('banner');
          const skip = page.getByRole('link', { name: copy.shared.skipToContent });
          const themeToggle = header.getByRole('button', { name: copy.shared.theme.toggle });
          const language = header.getByRole('button', {
            name: locale === 'en' ? copy.shared.langSwitch.es : copy.shared.langSwitch.en,
          });
          await expect(themeToggle).toHaveAttribute('aria-pressed', String(theme === 'dark'));

          await page.keyboard.press('Tab');
          await expect(skip).toBeFocused();
          await checkText(skip, 'focused skip link');
          await checkIndicator(skip, 'focus', 'focused skip link');

          await checkText(language, 'language toggle at rest');
          await checkIndicator(language, 'border', 'language toggle at rest');
          await checkIndicator(themeToggle, 'icon', 'theme toggle at rest');
          if (theme === 'light') await checkIndicator(themeToggle, 'border', 'light theme toggle at rest');

          for (const control of [themeToggle, language]) {
            await control.focus();
            await checkIndicator(control, 'focus', (await control.getAttribute('aria-label'))!);
          }

          if (profile.hasTouch) {
            const menu = header.getByRole('button', { name: copy.shared.menu.open });
            await checkIndicator(menu, 'border', 'closed mobile menu');
            await checkIndicator(menu, 'icon', 'closed mobile menu');
            await menu.focus();
            await checkIndicator(menu, 'focus', 'closed mobile menu');
            await page.keyboard.press('Enter');
            await checkIndicator(header.getByRole('button', { name: copy.shared.menu.close }), 'icon', 'open mobile menu');
            const panel = header.getByRole('navigation', { name: copy.shared.nav.label });
            for (const link of await panel.getByRole('link').all()) {
              await checkText(link, 'open mobile menu link');
            }
            await page.keyboard.press('Enter');
          } else {
            await language.hover();
            await checkText(language, 'hovered language toggle');
            await themeToggle.hover();
            await checkIndicator(themeToggle, 'icon', 'hovered theme toggle');
            await page.mouse.move(0, 0);
          }

          const { canvas, filters, messages, listToggle, frame } = stackControls(page, locale);
          await frame.scrollIntoViewIfNeeded();
          await expect(canvas).toHaveAttribute('data-stack-scene-ready', 'true');
          const all = filters.getByRole('radio', { name: messages.filters.all, exact: true });
          const frontend = filters.getByRole('radio', { name: messages.categories.frontend, exact: true });
          await all.focus();
          await checkIndicator(all.locator('..'), 'focus', 'focused Stack filter');
          await page.keyboard.press('ArrowRight');
          await expect(frontend).toBeChecked();
          const activeFilter = filters.getByRole('status');
          await expect(activeFilter).toHaveText(messages.categories.frontend);
          await checkText(activeFilter, 'active Stack filter readout');
          await checkIndicator(frontend.locator('..'), 'icon', 'selected Stack filter');
          await checkIndicator(all.locator('..'), 'border', 'unselected Stack filter');

          await listToggle.focus();
          await checkIndicator(listToggle, 'focus', 'focused Stack list toggle');
          await page.keyboard.press('Enter');
          await expect(listToggle).toHaveAttribute('aria-expanded', 'true');
          await checkIndicator(listToggle, 'icon', 'expanded Stack list toggle');

          const contact = page.getByRole('region', { name: copy.contact.intro, exact: true });
          const email = contact.getByRole('link', { name: new RegExp(`^${copy.contact.email}`) });
          await email.scrollIntoViewIfNeeded();
          await email.focus();
          await checkIndicator(email, 'focus', 'focused contact email');
          await checkText(email.getByText(copy.contact.email, { exact: true }), 'focused contact email label');
          await checkText(email.getByText(/^[^\s@]+@[^\s@]+\.[^\s@]+$/), 'focused contact email address');

          const footer = page.getByRole('contentinfo');
          await checkText(footer.getByText(copy.footer.copyright), 'attenuated footer copyright');
          for (const link of await footer.getByRole('link').all()) {
            await link.focus();
            await checkIndicator(link, 'focus', `focused footer link: ${await link.innerText()}`);
          }
        });
      }
    }
  });
}
