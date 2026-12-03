import { expect, test, type Page } from "@playwright/test";

const TEXT_SPACING = `
  :where(body, body *) {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p { margin-block-end: 2em !important; }
`;

async function doubleTextSize(page: Page) {
  await page.evaluate(() => {
    // Measure before changing anything, so nested and responsive font sizes
    // are each doubled once rather than compounded or left viewport-dependent.
    const sizes = [document.body, ...document.body.querySelectorAll("*")]
      .filter((element): element is HTMLElement => element instanceof HTMLElement)
      .map(element => [element, Number.parseFloat(getComputedStyle(element).fontSize)] as const);
    for (const [element, size] of sizes) {
      element.style.setProperty("font-size", `${size * 2}px`, "important");
    }
  });
}

async function expectReadablePresentation(page: Page) {
  const issues = await page.evaluate(() => {
    const root = document.documentElement;
    const issues: string[] = [];
    if (root.scrollWidth > root.clientWidth + 1) {
      issues.push(`Page scrolls horizontally: ${root.scrollWidth} > ${root.clientWidth}`);
    }

    const fragments: { rect: DOMRect; element: HTMLElement; label: string }[] = [];
    const canvas = document.createElement("canvas").getContext("2d");
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const label = node.textContent?.trim();
      const element = node.parentElement;
      if (!label || !(element instanceof HTMLElement) ||
          !element.closest("header, main, footer") ||
          element.closest("script, style, [hidden]") ||
          !element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
        continue;
      }
      if (label === "█" && element.closest('[aria-hidden="true"]')) continue;

      const containers: { element: HTMLElement; style: CSSStyleDeclaration }[] = [];
      for (let ancestor: HTMLElement | null = element; ancestor && ancestor !== root;
        ancestor = ancestor.parentElement) {
        containers.push({ element: ancestor, style: getComputedStyle(ancestor) });
      }
      if (containers.some(({ element, style }) =>
        element.offsetWidth <= 1 && element.offsetHeight <= 1 &&
        (style.clip !== "auto" || style.clipPath !== "none" || style.overflow === "hidden"),
      )) continue;

      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()];
      const font = containers[0].style;
      if (canvas) canvas.font = `${font.fontStyle} ${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      const metrics = canvas?.measureText(label);
      for (const rect of rects) {
        if (rect.width < 1 || rect.height < 1) continue;
        if (rect.left < -1 || rect.right > root.clientWidth + 1) {
          issues.push(`Text outside the viewport: ${label}`);
        }
        // Tight leading can overlap line boxes without overlapping glyphs.
        // For wrapped text, the tallest glyph in the node is a conservative
        // bound for each of its fragments.
        let visibleRect = rect;
        if (metrics) {
          const fontHeight = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
          if (Math.abs(rect.height - fontHeight) <= 1) {
            const baseline = rect.top + metrics.fontBoundingBoxAscent;
            visibleRect = new DOMRect(rect.left, baseline - metrics.actualBoundingBoxAscent,
              rect.width, metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent);
          }
        }
        for (const { element: ancestor, style } of containers) {
          if (style.display === "inline") continue;
          const bounds = ancestor.getBoundingClientRect();
          const left = bounds.left + ancestor.clientLeft;
          const top = bounds.top + ancestor.clientTop;
          if ((["hidden", "clip"].includes(style.overflowX) &&
              (rect.left < left - 1 || rect.right > left + ancestor.clientWidth + 1)) ||
              (["hidden", "clip"].includes(style.overflowY) &&
              (visibleRect.top < top - 1 || visibleRect.bottom > top + ancestor.clientHeight + 1))) {
            issues.push(`Text clipped by ${ancestor.tagName}${ancestor.id ? `#${ancestor.id}` : ""}: ${label}`);
            break;
          }
        }
        for (const other of fragments) {
          if (element === other.element ||
              element.closest("header, main, footer") !== other.element.closest("header, main, footer")) {
            continue;
          }
          const width = Math.min(rect.right, other.rect.right) - Math.max(rect.left, other.rect.left);
          const height = Math.min(visibleRect.bottom, other.rect.bottom) - Math.max(visibleRect.top, other.rect.top);
          if (width > 3 && height > Math.min(visibleRect.height, other.rect.height) / 4) {
            issues.push(`Overlapping text: ${label} / ${other.label}`);
          }
        }
        fragments.push({ rect: visibleRect, element, label });
      }
    }
    if (!fragments.length) issues.push("No visible text was audited");
    return [...new Set(issues)];
  });
  expect(issues).toEqual([]);
}

for (const profile of ["desktop", "mobile"] as const) {
  for (const locale of ["en", "es"] as const) {
    for (const colorScheme of ["light", "dark"] as const) {
      test.describe(`${profile}/${locale}/${colorScheme} presentation`, () => {
        test.use({
          colorScheme,
          reducedMotion: "reduce",
          viewport: profile === "desktop" ? { width: 1440, height: 900 } : { width: 390, height: 844 },
          isMobile: profile === "mobile",
          hasTouch: profile === "mobile",
        });

        test.beforeEach(async ({ page }) => {
          await page.goto(`/${locale}`);
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.getByRole("main")).toBeVisible();
          const isDarkBackground = await page.locator("body").evaluate(body => {
            const canvas = document.createElement("canvas").getContext("2d")!;
            canvas.fillStyle = getComputedStyle(body).backgroundColor;
            canvas.fillRect(0, 0, 1, 1);
            const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
            return (r + g + b) / 3 < 128;
          });
          expect(isDarkBackground).toBe(colorScheme === "dark");
        });

        test("keeps content readable at 200% text size", async ({ page }) => {
          await doubleTextSize(page);
          await expectReadablePresentation(page);
        });

        test("reflows at 320 CSS pixels without horizontal page scroll", async ({ page }) => {
          await page.setViewportSize({ width: 320, height: 844 });
          expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(320);
          await expectReadablePresentation(page);
        });

        test("keeps the page readable and navigable in the other orientation", async ({ page }) => {
          const viewport = page.viewportSize()!;
          await page.setViewportSize({ width: viewport.height, height: viewport.width });
          await expectReadablePresentation(page);
          const skip = page.getByRole("link", { name: locale === "en" ? "Skip to content" : "Saltar al contenido" });
          await page.keyboard.press("Tab");
          await expect(skip).toBeFocused();
          await page.keyboard.press("Enter");
          await expect(page.getByRole("main")).toBeFocused();
        });

        test("keeps content readable with WCAG text spacing", async ({ page }) => {
          await page.addStyleTag({ content: TEXT_SPACING });
          await expectReadablePresentation(page);
        });

        test("exposes any authored tooltip on focus and keeps it available on hover", async ({ page }, testInfo) => {
          // Native title tooltips are user-agent controlled and are not audited here.
          const tooltips = page.getByRole("tooltip", { includeHidden: true });
          const tooltipIds = await tooltips.evaluateAll(nodes => nodes.map(node => node.id));
          if (!tooltipIds.length) {
            testInfo.annotations.push({ type: "scope", description: "No authored semantic tooltips." });
          }
          const triggers = page.getByRole("link").or(page.getByRole("button"))
            .or(page.getByRole("switch")).and(page.locator("[aria-describedby]"));
          const testedIds = new Set<string>();
          for (const trigger of await triggers.all()) {
            if (!await trigger.isVisible()) continue;
            const ids = (await trigger.getAttribute("aria-describedby"))?.split(/\s+/) ?? [];
            for (const id of ids.filter(id => tooltipIds.includes(id))) {
              const selector = await page.evaluate(id => `#${CSS.escape(id)}`, id);
              const tooltip = tooltips.and(page.locator(selector));
              testedIds.add(id);
              await trigger.focus();
              await expect(tooltip).toBeVisible();
              await page.keyboard.press("Escape");
              await expect(tooltip).toBeHidden();
              await trigger.blur();
              if (profile === "desktop") {
                await trigger.hover();
                await expect(tooltip).toBeVisible();
                await tooltip.hover();
                await expect(tooltip).toBeVisible();
                await page.keyboard.press("Escape");
                await expect(tooltip).toBeHidden();
              }
            }
          }
          expect([...testedIds].sort()).toEqual([...new Set(tooltipIds)].sort());
        });
      });
    }
  }
}
