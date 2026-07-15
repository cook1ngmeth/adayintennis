import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });

async function onboard(page: Page) {
  await page.goto("/");
  await page.waitForURL(/\/(onboarding|skills)$/);
  const start = page.getByRole("button", { name: "Start my foundation" });
  if (new URL(page.url()).pathname === "/onboarding") {
    await expect(start).toBeVisible();
    await start.click();
  }
  await expect(page).toHaveURL(/\/skills$/);
}

async function openTurnLesson(page: Page) {
  await page.goto("/skills/forehand/turn?stage=shape");
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
  await expect(page.locator(".media-frame img")).toHaveCount(2);
  await expect.poll(() => page.locator(".media-frame img").evaluateAll((images) => images.every((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
}

test("captures the selected compact Turn early lesson at 390x844", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chromium", "One normalized Chromium capture is the visual source of truth.");
  const consoleErrors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });

  await onboard(page);
  await openTurnLesson(page);
  await mkdir("output/playwright", { recursive: true });
  await page.screenshot({
    path: "output/playwright/implementation-turn-early.png",
    fullPage: false,
    scale: "css",
  });

  expect(consoleErrors).toEqual([]);
});

test("lesson remains contained at target widths, landscape, and 200 percent zoom", async ({ page }, testInfo) => {
  await onboard(page);
  await mkdir("output/playwright", { recursive: true });

  for (const [width, height] of [[320, 700], [390, 844], [768, 1024], [1024, 768], [844, 390]] as const) {
    await page.setViewportSize({ width, height });
    await openTurnLesson(page);
    const documentOverflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(documentOverflows, `${width}x${height} should not overflow the document`).toBe(false);
    await expect(page.locator('.phase-rail a[aria-current="step"]')).toBeVisible();
    await page.screenshot({
      path: `output/playwright/${testInfo.project.name}-${width}x${height}.png`,
      fullPage: false,
      scale: "css",
    });
  }

  await page.setViewportSize({ width: 1024, height: 768 });
  await openTurnLesson(page);
  await page.evaluate(() => { document.body.style.zoom = "2"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), "200% zoom should not overflow the document").toBe(false);
});
