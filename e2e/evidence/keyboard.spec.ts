import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

const LABELS = {
  en: {
    skip: 'Skip to content',
    sections: ['About', 'Work', 'Stack', 'Contact'],
    theme: 'Toggle theme',
    language: 'EN: Switch to Spanish',
    menu: 'Open menu',
    closeMenu: 'Close menu',
    hero: ['See what I deliver', "Let's talk"],
    all: 'All',
    filters: ['Frontend', 'Data visualization', 'Backend & APIs', 'Databases', 'Testing & CI/CD', 'AI & Tools'],
    mode: '3D view',
    list: 'Technology list',
    camera: ['Zoom in', 'Zoom out', 'Rotate left', 'Rotate right', 'Tilt up', 'Tilt down'],
    detail: 'Technology detail',
    eject: 'Eject',
    select: 'Select',
    contact: [/^Email .+@/, 'LinkedIn', 'GitHub', 'CV'],
    footer: ['Email', 'LinkedIn opens in a new tab', 'GitHub opens in a new tab', 'CV opens in a new tab'],
  },
  es: {
    skip: 'Saltar al contenido',
    sections: ['Sobre mí', 'Trabajo', 'Stack', 'Contacto'],
    theme: 'Cambiar tema',
    language: 'ES: Cambiar a inglés',
    menu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    hero: ['Ver lo que entrego', 'Hablemos'],
    all: 'Todas',
    filters: ['Frontend', 'Visualización de datos', 'Backend y APIs', 'Bases de datos', 'Testing y CI/CD', 'IA y herramientas'],
    mode: 'Vista 3D',
    list: 'Lista de tecnologías',
    camera: ['Acercar', 'Alejar', 'Girar a la izquierda', 'Girar a la derecha', 'Inclinar arriba', 'Inclinar abajo'],
    detail: 'Detalle de tecnología',
    eject: 'Expulsar',
    select: 'Seleccionar',
    contact: [/^Correo .+@/, 'LinkedIn', 'GitHub', 'Currículum'],
    footer: ['Correo', 'LinkedIn se abre en una pestaña nueva', 'GitHub se abre en una pestaña nueva', 'Currículum se abre en una pestaña nueva'],
  },
};

const TECHNOLOGIES = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'HTML', 'CSS', 'Chart.js', 'Recharts',
  'Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'C#', 'Python', 'MySQL', 'MongoDB',
  'Jest', 'Vitest', 'Playwright', 'GitHub Actions', 'GitHub Copilot', 'Claude Code',
  'OpenCode', 'Git', 'GitHub',
];

type Labels = (typeof LABELS)[keyof typeof LABELS];

function controls(page: Page, labels: Labels) {
  const banner = page.getByRole('banner');
  const main = page.getByRole('main');
  const nav = banner.getByRole('navigation');
  const footer = page.getByRole('contentinfo');
  const detail = main.getByRole('region', { name: labels.detail, exact: true });
  return {
    skip: page.getByRole('link', { name: labels.skip, exact: true }),
    home: banner.getByRole('link', { name: 'Pedro Suárez Gallardo', exact: true }),
    sections: labels.sections.map((name) => nav.getByRole('link', { name, exact: true })),
    theme: banner.getByRole('button', { name: labels.theme, exact: true }),
    language: banner.getByRole('button', { name: labels.language, exact: true }),
    menu: banner.getByRole('button', { name: labels.menu, exact: true }),
    closeMenu: banner.getByRole('button', { name: labels.closeMenu, exact: true }),
    hero: labels.hero.map((name) => main.getByRole('link', { name, exact: true })),
    all: main.getByRole('radio', { name: labels.all, exact: true }),
    filters: labels.filters.map((name) => main.getByRole('radio', { name, exact: true })),
    mode: main.getByRole('switch', { name: labels.mode, exact: true }),
    list: main.getByRole('button', { name: labels.list, exact: true }),
    camera: labels.camera.map((name) => main.getByRole('button', { name, exact: true })),
    detail,
    eject: detail.getByRole('button', { name: labels.eject, exact: true }),
    cards: TECHNOLOGIES.map((name) => main.getByRole('button', { name: `${labels.select} ${name}`, exact: true })),
    contact: labels.contact.map((name) => main.getByRole('link', { name, exact: true })),
    footer: labels.footer.map((name) => footer.getByRole('link', { name, exact: true })),
  };
}

async function expectVisibleFocus(control: Locator) {
  await expect(control).toBeFocused();
  await expect.poll(() => control.evaluate((element) => {
    const indicator = element instanceof HTMLInputElement && element.labels?.length
      ? element.labels[0]
      : element;
    const style = getComputedStyle(indicator);
    const bounds = indicator.getBoundingClientRect();
    const hit = document.elementFromPoint(
      (bounds.left + bounds.right) / 2,
      (bounds.top + bounds.bottom) / 2,
    );
    if (!indicator.contains(hit)) return 'offscreen, clipped or covered';
    for (let layer: Element | null = indicator; layer; layer = layer.parentElement) {
      if (Number(getComputedStyle(layer).opacity) < 0.9) return 'faded';
    }
    if (
      !element.matches(':focus-visible') || ['none', 'hidden'].includes(style.outlineStyle)
      || parseFloat(style.outlineWidth) === 0 || style.outlineColor === 'rgba(0, 0, 0, 0)'
    ) return 'no visible outline';
    return 'visible';
  }), { message: `Visible keyboard focus on ${control}` }).toBe('visible');
}

async function traverse(page: Page, order: Locator[], key = 'Tab') {
  for (const control of order) {
    await page.keyboard.press(key);
    await expectVisibleFocus(control);
  }
}

async function expectStaticPaint(heading: Locator) {
  for (const fraction of [0.9, 0.5, 0.1]) {
    const paint = await heading.evaluate(async (element, position) => {
      scrollBy({ top: element.getBoundingClientRect().top - innerHeight * position });
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      for (let layer: Element | null = element; layer; layer = layer.parentElement) {
        const style = getComputedStyle(layer);
        if (style.opacity !== '1' || style.transform !== 'none' || style.translate !== 'none'
          || style.clipPath !== 'none' || style.visibility !== 'visible') {
          return `${layer.tagName}: opacity=${style.opacity}, transform=${style.transform}, `
            + `translate=${style.translate}, clip=${style.clipPath}, visibility=${style.visibility}`;
        }
      }
      return 'fully painted';
    }, fraction);
    expect(paint, `${await heading.innerText()} at ${fraction} of the viewport`).toBe('fully painted');
  }
}

for (const profile of ['desktop', 'mobile'] as const) {
  const mobile = profile === 'mobile';
  for (const locale of ['en', 'es'] as const) {
    const labels = LABELS[locale];
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`${profile} / ${locale} / ${theme}`, () => {
        test.use({
          viewport: mobile ? { width: 412, height: 839 } : { width: 1440, height: 900 },
          isMobile: mobile,
          hasTouch: mobile,
          colorScheme: theme,
          reducedMotion: 'reduce',
        });

        test('removes decorative motion without suppressing visible state changes (RF-1, RF-5)', async ({ page }) => {
          await page.addInitScript(() => {
            for (const type of ['animationstart', 'transitionrun'] as const) {
              document.addEventListener(type, (event) => {
                const effect = event instanceof AnimationEvent ? event.animationName : (event as TransitionEvent).propertyName;
                document.documentElement.dataset.observedMotion = `${type}: ${effect}`;
              }, true);
            }
          });
          await page.goto(`/${locale}`);
          const c = controls(page, labels);
          const root = page.locator('html');
          await expect(root).toHaveCSS('scroll-behavior', 'auto');
          await expect(c.theme).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          const main = page.getByRole('main');
          const work = main.getByRole('region', { name: labels.sections[1], exact: true });
          const contact = main.getByRole('region', { name: labels.sections[3], exact: true });
          const results = work.getByRole('heading', { level: 4 });
          await expect(main.getByRole('heading', { level: 2 })).toHaveCount(4);
          // Stack also has visually hidden category headings for its accessible list.
          const paintedHeadings = main.getByRole('heading', { level: 1 })
            .or(main.getByRole('heading', { level: 2 }))
            .or(work.getByRole('heading', { level: 3 }))
            .or(contact.getByRole('heading', { level: 3 }))
            .or(results);
          for (const heading of await paintedHeadings.all()) {
            await expectStaticPaint(heading);
          }

          if (!mobile) {
            const row = work.getByRole('listitem')
              .filter({ has: page.getByRole('heading', { level: 4 }) }).first();
            const rowBackground = await row.evaluate((element) => getComputedStyle(element).backgroundColor);
            await row.hover();
            await expect(row).not.toHaveCSS('background-color', rowBackground);
            await page.mouse.move(0, 0);
            await expect(row).toHaveCSS('background-color', rowBackground);
          }

          await page.evaluate(() => scrollTo(0, 0));
          if (mobile) {
            await c.menu.press('Space');
            await expect(c.sections[0]).toBeVisible();
            await expectVisibleFocus(c.closeMenu);
            await c.closeMenu.press('Enter');
            await expect(c.sections[0]).toBeHidden();
          }
          const body = page.locator('body');
          const originalBackground = await body.evaluate((element) => getComputedStyle(element).backgroundColor);
          await c.theme.press('Space');
          await expect(c.theme).toHaveAttribute('aria-pressed', String(theme !== 'dark'));
          await expect(body).not.toHaveCSS('background-color', originalBackground);

          await c.hero[0].press('Enter');
          await expect(page).toHaveURL(/#work$/);
          await expect(main.getByRole('heading', { name: labels.sections[1], exact: true })).toBeInViewport();
          await c.mode.press('Space');
          await expect(c.mode).toBeChecked();
          await expect(c.camera[0]).toBeVisible();
          await c.list.press('Enter');
          await expect(c.list).toHaveAttribute('aria-expanded', 'true');
          await c.cards[0].press('Space');
          await expect(c.cards[0]).toHaveAttribute('aria-pressed', 'true');
          await expect(c.detail.getByText('JavaScript', { exact: true })).toBeVisible();
          await c.eject.press('Enter');
          await expect(c.eject).toBeHidden();
          await expect(c.cards[0]).toHaveAttribute('aria-pressed', 'false');
          await expectVisibleFocus(c.detail);

          await page.evaluate(() => scrollTo(0, 0));
          await c.language.press('Enter');
          const nextLocale = locale === 'en' ? 'es' : 'en';
          await expect(root).toHaveAttribute('lang', new RegExp(`^${nextLocale}(?:-|$)`));
          await expect(main.getByRole('heading', { name: LABELS[nextLocale].sections[1], exact: true })).toBeVisible();
          await expect(body).not.toHaveCSS('background-color', originalBackground);
          const activeEffects = await page.evaluate(() => document.getAnimations().map((effect) => effect.playState));
          expect(activeEffects).toEqual([]);
          expect(await root.getAttribute('data-observed-motion')).toBeNull();
        });

        test('follows the complete tab order forward and backward without a trap', async ({ page }) => {
          await page.goto(`/${locale}`);
          const c = controls(page, labels);
          await expect(c.theme).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          const start = [c.skip, c.home, ...(mobile ? [] : c.sections), c.theme, c.language];
          await traverse(page, [...start, ...(mobile ? [c.menu] : [])]);
          if (mobile) {
            await page.keyboard.press('Space');
            await expectVisibleFocus(c.closeMenu);
            await traverse(page, c.sections);
            await traverse(page, [c.sections[2], c.sections[1], c.sections[0], c.closeMenu], 'Shift+Tab');
            await page.keyboard.press('Enter');
            await expectVisibleFocus(c.menu);
          }
          const content = [...c.hero, c.all, c.mode, c.list, ...c.cards, ...c.contact, ...c.footer];
          await traverse(page, content);
          await page.keyboard.press('Tab');
          await expect(c.footer[3]).not.toBeFocused();
          await traverse(page, [[...content].reverse(), mobile ? [c.menu] : [], [...start].reverse()].flat(), 'Shift+Tab');
        });

        test('activates skip, filters and technology controls while keeping keyboard focus visible', async ({ page }) => {
          await page.goto(`/${locale}`);
          const c = controls(page, labels);
          await expect(c.theme).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          await traverse(page, [c.skip]);
          await page.keyboard.press('Enter');
          await expect(page.getByRole('main')).toBeFocused();
          await traverse(page, [c.hero[0]]);
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(/#work$/);
          await expect(page.getByRole('main').getByRole('heading', {
            name: labels.sections[1],
            exact: true,
          })).toBeFocused();
          await traverse(page, [c.all]);
          for (const filter of c.filters) {
            await page.keyboard.press('ArrowRight');
            await expectVisibleFocus(filter);
            await expect(filter).toBeChecked();
          }
          await page.keyboard.press('ArrowRight');
          await expectVisibleFocus(c.all);
          await expect(c.all).toBeChecked();
          await traverse(page, [c.mode]);
          await page.keyboard.press('Space');
          await expect(c.mode).toBeChecked();
          await expectVisibleFocus(c.mode);
          await traverse(page, [c.list]);
          await traverse(page, c.camera);
          await traverse(page, [...c.camera.slice(0, -1).reverse(), c.list], 'Shift+Tab');
          await page.keyboard.press('Enter');
          await expect(c.list).toHaveAttribute('aria-expanded', 'true');
          await traverse(page, [c.cards[0]]);
          await page.keyboard.press('Space');
          await expect(c.cards[0]).toHaveAttribute('aria-pressed', 'true');
          await expectVisibleFocus(c.cards[0]);
          await traverse(page, [c.eject], 'Shift+Tab');
          await page.keyboard.press('Enter');
          await expect(c.eject).toHaveCount(0);
          await expect(c.cards[0]).toHaveAttribute('aria-pressed', 'false');
          await expectVisibleFocus(c.detail);
          await traverse(page, [c.list], 'Shift+Tab');
          await page.keyboard.press('Space');
          await expect(c.list).toHaveAttribute('aria-expanded', 'false');
          await expectVisibleFocus(c.list);
        });

        test('activates theme, language and mobile navigation by keyboard', async ({ page }) => {
          await page.goto(`/${locale}`);
          const c = controls(page, labels);
          await expect(c.theme).toHaveAttribute('aria-pressed', String(theme === 'dark'));
          await traverse(page, [c.skip, c.home, ...(mobile ? [] : c.sections), c.theme]);
          await page.keyboard.press('Space');
          await expect(c.theme).toHaveAttribute('aria-pressed', String(theme !== 'dark'));
          await expectVisibleFocus(c.theme);
          await traverse(page, [c.language]);
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(new RegExp(`/${locale === 'en' ? 'es' : 'en'}/?$`));

          if (mobile) {
            await page.goto(`/${locale}`);
            await traverse(page, [c.skip, c.home, c.theme, c.language, c.menu]);
            await page.keyboard.press('Enter');
            await traverse(page, c.sections);
            await page.keyboard.press('Enter');
            await expect(page).toHaveURL(/#contact$/);
            await expect(c.menu).toBeVisible();
          }
        });

        test('reveals focused controls with scroll motion enabled', async ({ page }) => {
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          await page.goto(`/${locale}`);
          const c = controls(page, labels);
          const start = [c.skip, c.home, ...(mobile ? [] : c.sections), c.theme, c.language, ...(mobile ? [c.menu] : [])];
          await traverse(page, [...start, ...c.hero, c.all, c.mode, c.list, c.cards[0]]);
          await traverse(page, [c.list, c.mode, c.all, ...[...c.hero].reverse()], 'Shift+Tab');
        });

        if (mobile) {
          test('keeps technology selection below the sticky inspector at 320 CSS pixels', async ({ page }) => {
            await page.setViewportSize({ width: 320, height: 568 });
            await page.goto(`/${locale}`);
            const c = controls(page, labels);
            await traverse(page, [c.skip]);
            await page.keyboard.press('Enter');
            await expect(page.getByRole('main')).toBeFocused();
            await traverse(page, [c.hero[0]]);
            await page.keyboard.press('Enter');
            await expect(page).toHaveURL(/#work$/);
            await expect(page.getByRole('main').getByRole('heading', {
              name: labels.sections[1],
              exact: true,
            })).toBeFocused();
            await traverse(page, [c.all, c.mode]);
            await page.keyboard.press('Space');
            await expect(c.mode).toBeChecked();
            await traverse(page, [c.list]);
            await page.keyboard.press('Enter');
            await expect(c.list).toHaveAttribute('aria-expanded', 'true');
            await traverse(page, [c.cards[0]]);
            await page.keyboard.press('Space');
            await expect(c.cards[0]).toHaveAttribute('aria-pressed', 'true');
            await expectVisibleFocus(c.cards[0]);
          });
        }
      });
    }
  }
}
