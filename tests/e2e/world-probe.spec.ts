/**
 * What draws WebGL here is asked in a worker, and the answer can be long in coming: a browser just
 * started, a phone just woken. Until it is there the still picture stands, and nothing changes.
 */
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

test.describe.configure({ mode: Number(process.env.PW_WORKERS) >= 8 ? "parallel" : "serial", timeout: 90_000 });
// As on a first visit: nothing has been chosen yet
test.use({ storageState: { cookies: [], origins: [] } });

/** The worker starts at once and says after `ms` what draws here, or never */
async function answerAfter(page: Page, ms: number | null, answer = { webgl2: true, renderer: "A card" }): Promise<void> {
  await page.addInitScript(
    ([wait, found]) => {
      window.Worker = class {
        onmessage: ((event: { data: unknown }) => void) | null = null;
        constructor() {
          setTimeout(() => this.onmessage?.({ data: "started" }), 0);
          if (wait !== null) setTimeout(() => this.onmessage?.({ data: found }), wait);
        }
        terminate(): void {
          this.onmessage = null;
        }
      } as unknown as typeof Worker;
    },
    [ms, answer] as const
  );
}

const world = (page: Page) => page.locator("[data-world]");
const plain = (page: Page) => page.locator(".home-flat");
/** A tap on open sky */
const tapSky = async (page: Page): Promise<void> => {
  const { width, height } = page.viewportSize() ?? { width: 1280, height: 720 };
  await page.mouse.click(width * 0.3, height * 0.1);
};

test("an answer that takes six seconds still opens the valley", { tag: "@iphone" }, async ({ page }) => {
  await answerAfter(page, 6000);
  await page.goto("/");
  await page.waitForTimeout(5000);
  await expect(plain(page)).toBeHidden();
  await expect(page.locator("[data-world-poster]")).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-world][data-live]")).toHaveCount(1, { timeout: 40_000 });
  await expect(plain(page)).toBeHidden();
});

test("without an answer the still picture stays, with its places and the way to the plain page", { tag: "@iphone" }, async ({ page }) => {
  await answerAfter(page, null);
  await page.goto("/zh/");
  await expect(world(page)).toHaveAttribute("data-tier", "still", { timeout: 40_000 });
  await expect(plain(page)).toBeHidden();
  await expect(page.locator("[data-world-poster]")).toHaveCSS("opacity", "1");
  for (const place of await page.locator(".world-markers a[data-station]").all()) await expect(place).toBeVisible();
  // `click` finds out whether anything lies over them
  await page.locator('.world-markers a[data-station="notes"]').click();
  await expect(page.locator('[data-paper="notes"]')).toHaveClass(/is-open/);
  await page.locator('[data-paper="notes"] [data-world-close]').first().click();
  await page.locator('[data-view-to="flat"]').click();
  await expect(plain(page)).toBeVisible();
});

const NONE = { webgl2: true, renderer: "Google SwiftShader" };

test("a late no turns to the plain page", async ({ page }) => {
  await answerAfter(page, 3000, NONE);
  await page.goto("/");
  await expect(plain(page)).toBeVisible();
});

test("a late no does not change the page under somebody who has begun", async ({ page }) => {
  await answerAfter(page, 3000, NONE);
  await page.goto("/");
  await expect(world(page)).toHaveAttribute("data-js", "");
  await tapSky(page);
  await expect(world(page)).toHaveAttribute("data-tier", "still");
  await expect(plain(page)).toBeHidden();
  await expect(page.locator('.world-markers a[data-station="notes"]')).toBeVisible();
});

test("a late no leaves an open sheet open", async ({ page }) => {
  await answerAfter(page, 3000, NONE);
  await page.goto("/#notes");
  await expect(page.locator('[data-paper="notes"]')).toHaveClass(/is-open/);
  await expect(world(page)).toHaveAttribute("data-tier", "still");
  await expect(page.locator('[data-paper="notes"]')).toBeVisible();
  await expect(plain(page)).toBeHidden();
});
