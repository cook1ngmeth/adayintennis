import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function reset(page: Page) {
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
}

async function onboard(page: Page, leftHanded = false) {
  await reset(page);
  await expect(page.getByRole("heading", { name: /Build the stroke/ })).toBeVisible();
  if (leftHanded) await page.getByText("Left", { exact: true }).click();
  await page.getByRole("button", { name: "Start my foundation" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
}

test("onboarding exposes all three independent stroke paths", async ({ page }) => {
  await onboard(page);
  await page.getByRole("link", { name: "Skills" }).click();
  await expect(page.getByRole("link", { name: /Forehand/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Two-handed backhand/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Serve/ })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/Jannik|Sinner|Roland\s*-?\s*Garros/i);
});

test("starts, resumes, and completes a local evidence-gated session", async ({ page }) => {
  await onboard(page);
  await page.getByRole("link", { name: /Start 40 min session/ }).click();
  await page.getByRole("button", { name: "20 min" }).click();
  await page.getByRole("button", { name: /Start 20 min session/ }).click();
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
  await page.getByRole("button", { name: "Close session" }).click();
  await expect(page.getByText("Session in progress")).toBeVisible();
  await page.getByRole("link", { name: "Resume session" }).click();

  for (let step = 0; step < 5; step += 1) await page.getByRole("button", { name: /Done · Next/ }).click();
  await expect(page.getByText("Today’s evidence")).toBeVisible();
  for (const label of ["Shoulders turn", "Outside foot pivots", "Rotation is comfortable", "No sharp pain"]) {
    await page.getByText(new RegExp(label, "i")).click();
  }
  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Evidence recorded." })).toBeVisible();
  await page.getByRole("link", { name: /View progress/ }).click();
  await expect(page.getByText("1", { exact: true }).first()).toBeVisible();
});

test("lesson remains usable offline after initial load", async ({ page, context, browserName }) => {
  test.skip(browserName === "webkit", "Playwright WebKit does not expose Chromium's reliable offline service-worker controls on Windows.");
  await onboard(page, true);
  await page.goto("/skills/forehand/turn?stage=shape");
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
  await expect(page.getByText("Frame 1 of 2")).toBeVisible();
  await expect(page.locator(".media-frame img")).toHaveClass(/is-mirrored/);
  await context.setOffline(false);
});

test("mobile lesson has no critical accessibility violations or horizontal overflow", async ({ page }) => {
  await onboard(page);
  await page.goto("/skills/forehand/turn?stage=shape");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical" || violation.impact === "serious")).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test("exports, clears, and restores the local profile", async ({ page }) => {
  await onboard(page, true);
  await page.goto("/settings/data");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export backup" }).click();
  const download = await downloadPromise;
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Clear local data" }).click();
  await expect(page.getByRole("heading", { name: /Build the stroke/ })).toBeVisible();
  await page.getByRole("button", { name: "Start my foundation" }).click();

  await page.goto("/settings/data");
  await page.getByRole("button", { name: "Replace" }).click();
  await page.locator('input[type="file"]').setInputFiles(backupPath!);
  await expect(page.getByRole("status")).toContainText("Backup restored");
  await page.reload();
  await expect(page.getByText("left", { exact: true })).toBeVisible();
});
