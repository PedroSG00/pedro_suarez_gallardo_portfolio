import { expect, test, type Locator } from '@playwright/test';
import { STACK_TECHNOLOGIES } from '@/content/stack';
import { THEMES } from '../about/about-helpers';
import { STACK_LOCALES, stackControls } from '../stack/stack.helpers';

const PROFILES = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
] as const;

async function expectVisualOrder(first: Locator, second: Locator) {
  const [before, after] = await Promise.all([first.boundingBox(), second.boundingBox()]);
  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  expect(before!.y).toBeLessThan(after!.y);
}

for (const { name, ...profile } of PROFILES) {
  test.describe(`perception and semantics: ${name}`, () => {
    test.use({ ...profile, reducedMotion: 'reduce' });

    for (const locale of STACK_LOCALES) {
      for (const theme of THEMES) {
        test(`/${locale}, ${theme}: equivalent content, relationships and reading order`, async ({ page }) => {
          await page.emulateMedia({ colorScheme: theme });
          await page.goto(`/${locale}`);
          const { copy, canvas, detail, eject, frame, listToggle, messages, stack, technology } =
            stackControls(page, locale);
          await expect(page.getByRole('banner').getByRole('button', { name: copy.shared.theme.toggle }))
            .toHaveAttribute('aria-pressed', String(theme === 'dark'));

          await test.step('1.3.1 / 1.3.2: landmarks and headings follow the visual reading sequence', async () => {
            const main = page.getByRole('main');
            await expect(main).toHaveCount(1);
            await expect(page.getByRole('contentinfo')).toHaveCount(1);
            const names = [copy.hero.name, copy.about.intro, copy.shared.nav.experience, copy.shared.nav.stack, copy.contact.intro];
            const headings = main.getByRole('heading', { level: 1 }).or(main.getByRole('heading', { level: 2 }));
            await expect(headings).toHaveCount(names.length);
            for (const [index, sectionName] of names.entries()) {
              const heading = headings.nth(index);
              await expect(heading).toHaveAccessibleName(sectionName);
              await expect(main.getByRole('region', { name: sectionName, exact: true })
                .getByRole('heading', { name: sectionName, level: index === 0 ? 1 : 2 })).toBeVisible();
              if (index > 0) await expectVisualOrder(headings.nth(index - 1), heading);
            }

            const work = main.getByRole('region', { name: copy.shared.nav.experience, exact: true });
            await expect(work.getByRole('heading', { name: copy.experience.title, level: 3 })).toBeVisible();
            const items = Object.values(copy.experience.items);
            const entryHeadings = page.getByRole('heading', { level: 4 });
            const rows = work.getByRole('listitem').filter({ has: entryHeadings });
            await expect(rows).toHaveCount(items.length);
            for (const [index, item] of items.entries()) {
              await expect(rows.nth(index).getByRole('heading', { name: item.title, level: 4 })).toBeVisible();
              await expect(rows.nth(index).getByText(item.result)).toBeVisible();
            }
          });

          await test.step('1.1.1: meaningful images have alternatives and decorative graphics are omitted', async () => {
            const about = page.getByRole('region', { name: copy.about.intro, exact: true });
            const portrait = about.getByRole('img', { name: copy.about.portraitAlt });
            await expect(portrait).toBeVisible();
            await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth))
              .toBeGreaterThan(0);
            const firstParagraph = about.getByText(copy.about.paragraphs.problem, { exact: true });
            await expect(portrait.or(firstParagraph).first()).toHaveAccessibleName(copy.about.portraitAlt);
            if (profile.isMobile) await expectVisualOrder(portrait, firstParagraph);

            const home = page.getByRole('banner').getByRole('link', { name: copy.hero.name, exact: true });
            await expect(home).toBeVisible();
            await expect(page.getByRole('main').getByRole('img')).toHaveCount(1);
            await expect(page.getByRole('contentinfo').getByRole('img')).toHaveCount(0);
          });

          await test.step('1.1.1 / 1.3.1 / 1.4.5: the canvas has an equivalent, named list of live text', async () => {
            await frame.scrollIntoViewIfNeeded();
            await expect(canvas).toBeVisible();
            await expect(canvas).toHaveAttribute('aria-hidden', 'true');
            const cardCount = messages.cad.modules.replace('{count}', String(STACK_TECHNOLOGIES.length));
            await expect(frame.getByText(cardCount, { exact: true })).toBeVisible();
            await listToggle.click();
            for (const category of Object.values(messages.categories)) {
              await expect(stack.getByRole('heading', { level: 3, name: category, exact: true })).toBeVisible();
              await expect(stack.getByRole('list', { name: category, exact: true })).toBeVisible();
            }
            await expect(stack.getByRole('listitem')).toHaveCount(STACK_TECHNOLOGIES.length);
            for (const { id } of STACK_TECHNOLOGIES) {
              await expect(technology(id)).toHaveText(messages.technologies[id].name);
            }
            await expect(stack.getByRole('img')).toHaveCount(0);
          });

          await test.step('1.3.2 / 1.3.3 / 1.4.1: selection and detail make sense without drawing, drag or color', async () => {
            const react = messages.technologies.react;
            const select = technology('react');
            await expect(detail.getByText(messages.detail.empty, { exact: true })).toBeVisible();
            await select.click();
            await expect(select).toHaveAttribute('aria-pressed', 'true');
            await expect(frame.getByText(messages.cad.slot.replace('{name}', react.name), { exact: true })).toBeVisible();
            const heading = detail.getByRole('heading', { level: 3, name: react.name, exact: true });
            const description = detail.getByRole('paragraph').filter({ hasText: react.description });
            await expect(heading.or(description).first()).toHaveAccessibleName(react.name);
            await expect(description).toBeVisible();
            await expectVisualOrder(heading, description);
            await expect(eject).toHaveText(messages.detail.eject);
            await eject.click();
            await expect(frame.getByText(messages.cad.slot.replace('{name}', messages.cad.empty), { exact: true })).toBeVisible();
          });
        });
      }
    }
  });
}
