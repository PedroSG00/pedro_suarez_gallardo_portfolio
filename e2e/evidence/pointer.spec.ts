import { expect, test, type Locator, type Page } from '@playwright/test';
import { canvasCoordinates, readStackCardBounds, SLOT } from '../stack/stack-geometry.helpers';
import { openStackScene, STACK_LOCALES } from '../stack/stack.helpers';

const MIN_TARGET = 24;
const TARGETS = 'a[href], button, summary, input[type="radio"]';
const LABELS = {
  en: { menu: 'Open menu', close: 'Close menu', theme: 'Toggle theme', language: 'EN: Switch to Spanish', hero: 'See what I deliver', nav: 'Contact' },
  es: { menu: 'Abrir menú', close: 'Cerrar menú', theme: 'Cambiar tema', language: 'ES: Cambiar a inglés', hero: 'Ver lo que entrego', nav: 'Contacto' },
};

function activate(control: Locator, touch: boolean) {
  return touch ? control.tap() : control.click();
}

async function targetGeometry(page: Page) {
  return page.locator(TARGETS).evaluateAll((elements) => elements.flatMap((element) => {
    if (element.matches(':disabled') || element.closest('[inert], [aria-hidden="true"]')) return [];
    const area = element instanceof HTMLInputElement ? element.labels?.[0] ?? element : element;
    if (!area.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
    const { left, right, top, bottom, width, height } = area.getBoundingClientRect();
    // The skip link is visually hidden until keyboard focus and is checked separately.
    if (element.getAttribute('href') === '#main' && (right <= 0 || bottom <= 0)) return [];
    if (right <= 0 || left >= innerWidth || width === 0 || height === 0) return [];
    return [{
      label: (element.getAttribute('aria-label') ?? area.textContent?.trim()) || element.getAttribute('href') || element.tagName,
      left, right, top, bottom, width, height,
      x: (left + right) / 2, y: (top + bottom) / 2,
    }];
  }));
}

async function expectTargetSizes(page: Page, state: string) {
  const targets = await targetGeometry(page);
  expect(targets.length, state).toBeGreaterThan(10);
  const undersized = (target: (typeof targets)[number]) =>
    target.width < MIN_TARGET || target.height < MIN_TARGET;
  const violations = targets.flatMap((target) => {
    if (!undersized(target)) return [];
    const neighbors = targets.filter((other) => {
      if (target === other) return false;
      const dx = Math.max(other.left - target.x, 0, target.x - other.right);
      const dy = Math.max(other.top - target.y, 0, target.y - other.bottom);
      return Math.hypot(dx, dy) < MIN_TARGET / 2
        || (undersized(other) && Math.hypot(target.x - other.x, target.y - other.y) < MIN_TARGET);
    });
    return neighbors.map((other) => `${target.label} (${target.width}×${target.height}) conflicts with ${other.label}`);
  });
  expect.soft(violations, `${state}: 24×24 CSS px or a nonintersecting 24 px spacing circle`).toEqual([]);
  return targets;
}

async function expectVisibleLabelsInNames(page: Page) {
  const targets = page.locator(TARGETS);
  const labels = await targets.evaluateAll((elements) => elements.flatMap((element, index) => {
    if (element.closest('[inert], [aria-hidden="true"]')) return [];
    const area = element instanceof HTMLInputElement ? element.labels?.[0] ?? element : element;
    if (!(area instanceof HTMLElement)
      || !area.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
    const rect = area.getBoundingClientRect();
    if (rect.left >= innerWidth || rect.right <= 0 || !rect.width || !rect.height) return [];
    const text = area.innerText.trim().replace(/\s+/g, ' ');
    return text ? [{ index, text }] : [];
  }));
  expect(labels.length).toBeGreaterThan(10);
  for (const { index, text } of labels) {
    const pattern = text.split(' ').map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
    await expect.soft(targets.nth(index), `Visible label "${text}"`).toHaveAccessibleName(new RegExp(pattern, 'i'), { timeout: 500 });
  }
}

async function center(control: Locator) {
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  if (!box) throw new Error(`Missing pointer target: ${control}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function abortMouseActivation(page: Page, control: Locator) {
  // Observe the real, trusted click sequence without dispatching a synthetic click.
  const clicks = await control.evaluateHandle((element) => {
    const state = { count: 0 };
    element.addEventListener('click', () => { state.count++; }, { once: true });
    return state;
  });
  const point = await center(control);
  expect(await control.evaluate((element, { x, y }) => (
    element.contains(document.elementFromPoint(x, y))
  ), point), `${control}: press starts on the target`).toBe(true);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  const onDown = await clicks.evaluate(({ count }) => count);
  await page.mouse.move(-1, -1, { steps: 4 });
  await page.mouse.up();
  expect([onDown, await clicks.evaluate(({ count }) => count)], `${control}: press and release outside`).toEqual([0, 0]);
  await clicks.dispose();
}

for (const mobile of [false, true]) {
  for (const locale of STACK_LOCALES) {
    const labels = LABELS[locale];
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`${mobile ? 'mobile' : 'desktop'} / ${locale} / ${theme}`, () => {
        test.use({
          viewport: mobile ? { width: 412, height: 839 } : { width: 1440, height: 900 },
          isMobile: mobile, hasTouch: mobile, colorScheme: theme, reducedMotion: 'reduce',
        });

        test('keeps target bounds or the WCAG spacing exception in each pointer state', async ({ page }) => {
          const scene = await openStackScene(page, locale, '');
          const themeToggle = page.getByRole('button', { name: labels.theme, exact: true });
          await expect(themeToggle).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          await page.evaluate(() => document.fonts.ready);
          await expectTargetSizes(page, '2D scene');
          await page.keyboard.press('Tab');
          const skip = page.getByRole('link', { name: /skip to content|saltar al contenido/i });
          await expect(skip).toBeFocused();
          const skipBounds = await skip.boundingBox();
          expect(skipBounds?.width).toBeGreaterThanOrEqual(MIN_TARGET);
          expect(skipBounds?.height).toBeGreaterThanOrEqual(MIN_TARGET);

          if (mobile) {
            await activate(page.getByRole('button', { name: labels.menu }), mobile);
            await expect(page.getByRole('link', { name: labels.nav, exact: true })).toBeVisible();
            await expectTargetSizes(page, 'open mobile menu');
            await activate(page.getByRole('button', { name: labels.close }), mobile);
          }

          await activate(scene.view, mobile);
          await expect(scene.canvas).toHaveAttribute('data-stack-projection', '1');
          await expectTargetSizes(page, '3D scene and camera controls');
          const zoomOut = scene.stack.getByRole('button', { name: scene.messages.cad.zoom.out, exact: true });
          for (let zoom = 100; zoom > 50; zoom -= 5) await activate(zoomOut, mobile);
          await expect(scene.canvas).toHaveAttribute('data-stack-camera-zoom', '50');
          await expect(zoomOut).toBeDisabled();
          const projected = await readStackCardBounds(scene.canvas);
          const canvas = (await scene.canvas.boundingBox())!;
          const technologyIds = Object.keys(scene.messages.technologies) as (keyof typeof scene.messages.technologies)[];
          expect(Object.keys(projected).sort()).toEqual([...technologyIds].sort());
          const small = technologyIds.filter((id) => {
            const { left, right, top, bottom } = projected[id];
            return (right - left) * canvas.width < MIN_TARGET || (bottom - top) * canvas.height < MIN_TARGET;
          });
          test.info().annotations.push({ type: '24 px canvas equivalents', description: small.join(', ') || 'No undersized projected bounds at 50% zoom' });
          await activate(scene.listToggle, mobile);
          await expect(scene.listToggle).toHaveAttribute('aria-expanded', 'true');
          // Movable camera angles can also partly crop cards, so verify an equivalent
          // HTML target for every technology, not just small bounds at the default pose.
          for (const id of technologyIds) {
            await expect(scene.technology(id)).toBeVisible();
            await expect(scene.technology(id)).toBeEnabled();
          }
          const equivalents = await expectTargetSizes(page, 'equivalent HTML controls for all canvas selections');
          expect(equivalents.map(({ label }) => label)).toEqual(expect.arrayContaining(technologyIds.map((id) =>
            scene.messages.detail.select.replace('{name}', scene.messages.technologies[id].name),
          )));
          await activate(scene.technology('react'), mobile);
          await expect(scene.eject).toBeVisible();
          await expectTargetSizes(page, 'alternative technology list and eject');
        });

        test('uses one tap or click for navigation, theme and Stack gesture alternatives', async ({ page }) => {
          const scene = await openStackScene(page, locale, '');
          const themeToggle = page.getByRole('button', { name: labels.theme, exact: true });
          await expect(themeToggle).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          await activate(themeToggle, mobile);
          await expect(themeToggle).toHaveAttribute('aria-pressed', String(theme !== 'dark'));
          if (mobile) {
            await activate(page.getByRole('button', { name: labels.menu }), mobile);
            await activate(page.getByRole('link', { name: labels.nav, exact: true }), mobile);
            await expect(page).toHaveURL(/#contact$/);
            await expect(page.getByRole('button', { name: labels.menu })).toBeVisible();
          }
          await activate(page.getByRole('link', { name: labels.hero }), mobile);
          await expect(page).toHaveURL(/#work$/);
          await activate(scene.filters.getByRole('radio', { name: scene.messages.categories.frontend, exact: true }), mobile);
          await expect(scene.filters.getByRole('radio', { name: scene.messages.categories.frontend, exact: true })).toBeChecked();
          await activate(scene.view, mobile);
          await expect(scene.canvas).toHaveAttribute('data-stack-projection', '1');
          const { rotation, zoom } = scene.messages.cad;
          const cameraSteps = [
            [rotation.left, 'data-stack-camera-yaw', '-5'],
            [rotation.right, 'data-stack-camera-yaw', '0'],
            [rotation.up, 'data-stack-camera-pitch', '5'],
            [rotation.down, 'data-stack-camera-pitch', '0'],
            [zoom.in, 'data-stack-camera-zoom', '105'],
            [zoom.out, 'data-stack-camera-zoom', '100'],
          ] as const;
          for (const [name, attribute, value] of cameraSteps) {
            await activate(scene.stack.getByRole('button', { name, exact: true }), mobile);
            await expect(scene.canvas).toHaveAttribute(attribute, value);
          }
          await activate(scene.listToggle, mobile);
          const react = scene.technology('react');
          await activate(react, mobile);
          await expect(react).toHaveAttribute('aria-pressed', 'true');
          await expect(scene.detail).toContainText(scene.messages.technologies.react.description);
          await activate(scene.eject, mobile);
          await expect(react).toHaveAttribute('aria-pressed', 'false');
          await activate(page.getByRole('button', { name: labels.language, exact: true }), mobile);
          await expect(page).toHaveURL(new RegExp(`/${locale === 'en' ? 'es' : 'en'}(?:#work)?$`));
        });

        test('includes visible control labels in their computed accessible names', async ({ page }) => {
          const scene = await openStackScene(page, locale, '');
          await expect(page.getByRole('button', { name: labels.theme, exact: true })).toBeVisible();
          if (mobile) await activate(page.getByRole('button', { name: labels.menu }), mobile);
          await expectVisibleLabelsInNames(page);
          await activate(scene.view, mobile);
          await expect(scene.canvas).toHaveAttribute('data-stack-projection', '1');
          await expectVisibleLabelsInNames(page);
          await activate(scene.listToggle, mobile);
          await activate(scene.technology('react'), mobile);
          await expect(scene.eject).toBeVisible();
          await expectVisibleLabelsInNames(page);
        });

        test('does not activate on press or on release outside the target', async ({ page }) => {
          const scene = await openStackScene(page, locale, '');
          const themeToggle = page.getByRole('button', { name: labels.theme, exact: true });
          await expect(themeToggle).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          await abortMouseActivation(page, themeToggle);
          await expect(themeToggle).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          const hero = page.getByRole('link', { name: labels.hero });
          await abortMouseActivation(page, hero);
          await expect(page).not.toHaveURL(/#work$/);
          await abortMouseActivation(page, scene.view);
          await expect(scene.view).not.toBeChecked();
          await activate(scene.listToggle, mobile);
          const react = scene.technology('react');
          await abortMouseActivation(page, react);
          await expect(react).toHaveAttribute('aria-pressed', 'false');

          if (mobile) {
            const point = await center(react);
            const session = await page.context().newCDPSession(page);
            try {
              await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
              await expect(react).toHaveAttribute('aria-pressed', 'false');
              await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
              await expect(react).toHaveAttribute('aria-pressed', 'false');
            } finally {
              await session.detach();
            }
          }
          await activate(react, mobile);
          await expect(react).toHaveAttribute('aria-pressed', 'true');
          await abortMouseActivation(page, scene.eject);
          await expect(react).toHaveAttribute('aria-pressed', 'true');
          await activate(scene.eject, mobile);
          await expect(react).toHaveAttribute('aria-pressed', 'false');
        });

        test('does not receive a canvas card when a drag is cancelled', async ({ page }) => {
          const { canvas, detail, messages } = await openStackScene(page, locale);
          const at = await canvasCoordinates(canvas);
          const initial = await readStackCardBounds(canvas);
          const start = at(initial.react);
          const slot = at(SLOT);
          if (mobile) {
            const session = await page.context().newCDPSession(page);
            try {
              await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
              await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [slot] });
              await expect(canvas).toHaveAttribute('data-stack-drop-active', 'true');
              await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
              await expect.poll(() => readStackCardBounds(canvas)).toEqual(initial);
              await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
              await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [slot] });
              await expect(canvas).toHaveAttribute('data-stack-drop-active', 'true');
              await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at({ x: 0.4, y: 0.3 })] });
              await expect(canvas).toHaveAttribute('data-stack-drop-active', 'false');
              await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            } finally {
              await session.detach();
            }
          } else {
            await page.mouse.move(start.x, start.y);
            await page.mouse.down();
            await expect(detail).toContainText(messages.detail.emptyWithDrag);
            await page.mouse.move(slot.x, slot.y, { steps: 4 });
            await expect(canvas).toHaveAttribute('data-stack-drop-active', 'true');
            await page.mouse.move(-1, -1, { steps: 4 });
            await page.mouse.up();
          }
          await expect.poll(() => readStackCardBounds(canvas), {
            message: 'Releasing outside the slot restores the original composition',
          }).toEqual(initial);
          await expect(canvas).toHaveAttribute('data-stack-drop-active', 'false');
          await expect(detail).toContainText(messages.detail.emptyWithDrag);
        });
      });
    }
  }
}
