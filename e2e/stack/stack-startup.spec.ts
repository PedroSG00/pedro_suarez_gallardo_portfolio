import { expect, test } from '@playwright/test';
import { stackControls } from './stack.helpers';

test('makes the Stack controls keyboard-ready before creating the offscreen WebGL scene', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof getContext>) {
      if (args[0] === 'webgl2') document.documentElement.dataset.webglStarted = 'true';
      return Reflect.apply(getContext, this, args);
    } as typeof getContext;
  });
  await page.goto('/en');

  const { canvas, filters, messages, view, listToggle, technology, detail } = stackControls(page, 'en');
  const root = page.locator('html');
  const all = filters.getByRole('radio', { name: messages.filters.all, exact: true });
  await expect(all).toBeEnabled();
  await expect(view).toBeEnabled();
  await expect(canvas).toHaveAttribute('data-stack-scene-ready', 'false');
  await expect(root).not.toHaveAttribute('data-webgl-started', 'true');

  await all.focus();
  await page.keyboard.press('Tab');
  await expect(view).toBeFocused();
  await page.keyboard.press('Space');
  await expect(view).toBeChecked();
  await expect(canvas).toHaveAttribute('data-stack-scene-ready', 'true', { timeout: 10_000 });
  await expect(canvas).toHaveAttribute('data-stack-scene-mode', '3d');
  await expect(view).toBeFocused();
  await expect(root).toHaveAttribute('data-webgl-started', 'true');

  await page.keyboard.press('Tab');
  await expect(listToggle).toBeFocused();
  await page.keyboard.press('Space');
  await technology('react').press('Enter');
  await expect(detail).toContainText(messages.technologies.react.description);
});
