import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });

test("captures the selected Turn early lesson state", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chromium", "One normalized Chromium capture is the visual source of truth.");
  const consoleErrors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  await page.goto("/");
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase("tennis-foundation");
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
      request.onblocked = () => resolve();
    });
  });
  await page.reload();
  await page.getByRole("button", { name: "Start my foundation" }).click();
  await page.goto("/skills/forehand/turn?stage=shape");
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await mkdir("output/playwright", { recursive: true });
  await page.screenshot({
    path: "output/playwright/implementation-turn-early.png",
    fullPage: false,
    scale: "css",
  });
  expect(consoleErrors).toEqual([]);
});

test("lesson layout remains contained across target viewports", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Start my foundation" })).toBeVisible();
  await page.getByRole("button", { name: "Start my foundation" }).click();

  for (const [width, height] of [[320, 700], [390, 844], [768, 1024], [1024, 768], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/skills/forehand/turn?stage=shape");
    await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow, `${width}x${height} should not overflow`).toBe(false);
    await page.screenshot({
      path: `output/playwright/${testInfo.project.name}-${width}x${height}.png`,
      fullPage: false,
      scale: "css",
    });
  }

  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => { document.body.style.zoom = "2"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
