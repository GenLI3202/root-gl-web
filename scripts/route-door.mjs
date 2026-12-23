/**
 * Takes the stills of the snow school's front door that stand in for the hill until it can be
 * drawn (SnowStand.astro): one for wide windows and one for upright phones, by day and by night.
 * The page shows them as high as the window and cuts the sides, which is what the eye itself does,
 * so the hill can take their place without a jump. Run again after changing the hut or its front:
 *
 *   npm run dev -- --port 4381 &
 *   node scripts/route-door.mjs http://localhost:4381
 */
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const site = process.argv[2] ?? "http://localhost:4321";
/* the narrow one is just inside what the stage calls tall (stage.ts) */
const SHOTS = { wide: [2300, 1000], tall: [1020, 1300] };

const browser = await chromium.launch({
  args: process.env.ON_SPARK
    ? ["--enable-gpu", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=gl-egl"]
    : process.platform === "darwin"
      ? ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=metal"]
      : [],
});
for (const [name, [width, height]] of Object.entries(SHOTS)) {
  for (const night of [false, true]) {
    const page = await browser.newPage({
      viewport: { width, height },
      colorScheme: night ? "dark" : "light",
    });
    await page.goto(`${site}/training/snow/`, { timeout: 90_000 });
    await page.waitForSelector("html.is-up", { state: "attached", timeout: 60_000 });
    await page.addStyleTag({
      content: "body *:not(.school, .stand, [data-scene]) { visibility: hidden !important } [data-scene] { visibility: visible !important }",
    });
    await page.waitForTimeout(800);
    const png = (await page.screenshot({ type: "png" })).toString("base64");
    const webp = await page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.width, image.height];
      canvas.getContext("2d")?.drawImage(image, 0, 0);
      return canvas.toDataURL("image/webp", 0.7).split(",")[1];
    }, png);
    const file = `public/models/route-snow-door-${name}${night ? "-night" : ""}.webp`;
    const bytes = Buffer.from(webp, "base64");
    writeFileSync(new URL(`../${file}`, import.meta.url), bytes);
    console.log(`${file} ${(bytes.length / 1024).toFixed(0)} KB`);
    await page.close();
  }
}
await browser.close();
