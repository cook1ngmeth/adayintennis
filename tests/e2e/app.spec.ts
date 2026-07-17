import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const strokePhases = {
  forehand: ["read", "split", "turn", "move", "space", "strike", "recover"],
  backhand: ["read", "split", "turn", "move", "space", "strike", "recover"],
  serve: ["set", "start", "toss", "coil", "drive", "strike", "recover"],
} as const;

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
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole("heading", { name: /Build the stroke/ })).toBeVisible();
  if (leftHanded) await page.getByText("Left", { exact: true }).click();
  await page.getByRole("button", { name: "Start my foundation" }).click();
  await expect(page).toHaveURL(/\/skills$/);
  await expect(page.getByRole("heading", { name: "Choose a stroke." })).toBeVisible();
}

test("root and onboarding land on Skill with only the two primary destinations", async ({ page }) => {
  await onboard(page);

  const navigation = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(navigation.getByRole("link", { name: "Skill", exact: true })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Progress", exact: true })).toBeVisible();
  await expect(navigation.getByRole("link")).toHaveCount(2);
  await expect(navigation).not.toContainText("Today");

  await expect(page.getByRole("link", { name: /Forehand/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Two-handed backhand/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Serve/ })).toBeVisible();

  await page.goto("/");
  await expect(page).toHaveURL(/\/skills$/);
  await expect(page.locator("body")).not.toContainText(/Jannik|Sinner|Roland\s*-?\s*Garros/i);
});

test("all three strokes expose canonical seven-phase links and preserve stage changes", async ({ page }) => {
  test.setTimeout(60_000);
  await onboard(page);

  for (const [strokeId, phases] of Object.entries(strokePhases)) {
    await page.goto(`/skills/${strokeId}`);
    await expect(page).toHaveURL(new RegExp(`/skills/${strokeId}/${phases[0]}\\?stage=shape$`));

    const stage = page.getByRole("combobox", { name: "Proficiency stage" });
    await stage.selectOption("contact");
    await expect(page).toHaveURL(new RegExp(`/skills/${strokeId}/${phases[0]}\\?stage=contact$`));

    for (const phaseId of phases) {
      const canonicalPath = `/skills/${strokeId}/${phaseId}?stage=contact`;
      const phaseLink = page.locator(`.phase-rail a[href="${canonicalPath}"]`);
      await expect(phaseLink).toBeVisible();
      await phaseLink.click();
      await expect(page).toHaveURL(new RegExp(`/skills/${strokeId}/${phaseId}\\?stage=contact$`));
      await expect(page.locator('.phase-rail a[aria-current="step"]')).toHaveAttribute("href", canonicalPath);
      await expect(page.locator(".media-frame img")).toHaveCount(2);
      await expect.poll(() => page.locator(".media-frame img").evaluateAll((images) => images.every((image) => {
        const frame = image as HTMLImageElement;
        return frame.complete && frame.naturalWidth === 1024 && frame.naturalHeight === 768;
      }))).toBe(true);
      await expect(page.locator(".media-frame__motion")).toHaveCount(1);
    }

    await page.reload();
    await expect(page).toHaveURL(new RegExp(`/skills/${strokeId}/${phases[6]}\\?stage=contact$`));
    await expect(page.getByRole("combobox", { name: "Proficiency stage" })).toHaveValue("contact");
  }
});

test("lesson shows two simultaneous frames with motion only on the second frame", async ({ page }) => {
  await onboard(page);
  await page.goto("/skills/forehand/turn?stage=shape");
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();

  const frames = page.locator(".media-sequence__list > li");
  await expect(frames).toHaveCount(2);
  await expect(frames.locator("img")).toHaveCount(2);
  await expect(frames.nth(0).locator(".media-frame__motion")).toHaveCount(0);
  await expect(frames.nth(1).locator(".media-frame__motion")).toBeVisible();
  await expect(frames.locator("figcaption")).toHaveCount(2);
  await expect(frames.nth(0).locator("figcaption")).not.toBeEmpty();
  await expect(frames.nth(1).locator("figcaption")).not.toBeEmpty();
});

test("lesson opens a complete stroke exercise library and preserves the selected stage", async ({ page }) => {
  await onboard(page);
  const libraryCases = [
    ["forehand", "read", "Forehand exercises"],
    ["backhand", "read", "Backhand exercises"],
    ["serve", "set", "Serve exercises"],
  ] as const;

  for (const [strokeId, phaseId, heading] of libraryCases) {
    await page.goto(`/skills/${strokeId}/${phaseId}?stage=contact`);
    const libraryLink = page.getByRole("link", { name: "View all 14 exercises" });
    await expect(libraryLink).toHaveAttribute("href", `/skills/${strokeId}/exercises?stage=contact`);
    await libraryLink.click();

    await expect(page).toHaveURL(new RegExp(`/skills/${strokeId}/exercises\\?stage=contact$`));
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(page.getByRole("region", { name: / exercises$/ })).toHaveCount(7);
    await expect(page.locator("details[data-exercise-key]")).toHaveCount(14);
  }

  await page.goto("/skills/forehand/turn?stage=contact");
  await page.getByRole("link", { name: "View all 14 exercises" }).click();
  await expect(page.getByRole("link", { name: "Go back" })).toHaveAttribute("href", "/skills/forehand/turn?stage=contact");

  await page.goto("/skills/forehand/exercises?stage=contact");
  const exerciseRows = page.locator("details[data-exercise-key]");
  await expect(exerciseRows.locator("summary")).toHaveCount(14);

  const courtRow = exerciseRows.filter({ hasText: "Court drill" }).first();
  const bodyRow = exerciseRows.filter({ hasText: "Body exercise" }).first();
  await expect(courtRow).toBeVisible();
  await expect(bodyRow).toBeVisible();
  await expect(courtRow).toHaveAttribute("data-exercise-key", "forehand:read:drill");
  await expect(bodyRow).toHaveAttribute("data-exercise-key", "forehand:read:physical");

  await courtRow.locator("summary").click();
  await expect(courtRow).toHaveAttribute("open", "");
  await expect(courtRow).toContainText("Easier");
  await expect(courtRow).toContainText("Harder");

  await bodyRow.locator("summary").click();
  await expect(bodyRow).toHaveAttribute("open", "");
  await expect(bodyRow).toContainText("Easier");
  await expect(bodyRow).toContainText(/Rest/);

  const readModule = page.getByRole("region", { name: "Read exercises" });
  const readLessonLink = readModule.getByRole("link", { name: "Read" });
  await expect(readLessonLink).toHaveAttribute("href", "/skills/forehand/read?stage=contact");
  await readLessonLink.click();
  await expect(page).toHaveURL(/\/skills\/forehand\/read\?stage=contact$/);
  await expect(page.getByRole("combobox", { name: "Proficiency stage" })).toHaveValue("contact");
});

test("practice setup previews six ordered steps and adapts to duration and readiness", async ({ page }) => {
  await onboard(page);
  await page.goto("/skills/forehand/turn?stage=shape");
  await page.getByRole("link", { name: /Start 40 min session/ }).click();

  await expect(page.getByRole("heading", { name: "Your session · 40 min" })).toBeVisible();
  const sessionPlan = page.getByRole("list", { name: "Session plan" });
  const planRows = sessionPlan.getByRole("listitem");
  await expect(planRows).toHaveCount(6);
  await expect(sessionPlan.locator("details > summary")).toHaveCount(6);

  const rowText = await planRows.allTextContents();
  expect(rowText).toEqual([
    expect.stringContaining("Prepare"),
    expect.stringContaining("Technique"),
    expect.stringContaining("Feet"),
    expect.stringContaining("Body"),
    expect.stringContaining("Pass"),
    expect.stringContaining("Reflect"),
  ]);

  await page.getByRole("button", { name: "20 min" }).click();
  await expect(page.getByRole("heading", { name: "Your session · 20 min" })).toBeVisible();
  await expect(planRows.nth(1)).toContainText("6 min");

  await planRows.nth(1).locator("summary").click();
  await expect(planRows.nth(1).locator("details")).toHaveAttribute("open", "");
  await page.getByRole("button", { name: /Reduced/ }).click();
  await expect(planRows.nth(1)).toContainText("Reduced day:");
  await expect(page.getByRole("heading", { name: "Your session · 20 min" })).toBeVisible();

  await page.getByRole("button", { name: "60 min" }).click();
  await expect(page.getByRole("heading", { name: "Your session · 60 min" })).toBeVisible();
  await expect(planRows.nth(1)).toContainText("20 min");
  await expect(planRows).toHaveCount(6);
});

test("one failed movement still preserves the other frame and its motion cue", async ({ page }) => {
  await onboard(page);
  await page.goto("/skills/forehand/turn?stage=shape");

  const frames = page.locator(".media-sequence__list > li");
  await frames.nth(0).locator("img").evaluate((image) => {
    (image as HTMLImageElement).src = "/media/missing-frame.webp?fallback-test=1";
  });
  await expect(frames.nth(0).getByRole("img", { name: "Frame 1 image unavailable" })).toBeVisible();
  await expect(frames.nth(1).locator("img")).toBeVisible();
  await expect(frames.nth(1).locator(".media-frame__motion")).toBeVisible();
  await expect(frames.locator(".media-frame__fallback")).toHaveCount(1);
});

test("left-handed lessons mirror directional imagery and retain vertical cue direction", async ({ page }) => {
  await onboard(page, true);
  await page.goto("/skills/forehand/turn?stage=shape");

  await expect(page.locator(".media-frame img.is-mirrored")).toHaveCount(2);
  await expect(page.locator(".media-frame__motion")).toHaveAttribute("data-mirrored", "true");

  await page.goto("/skills/forehand/split?stage=shape");
  await expect(page.locator(".media-frame img.is-mirrored")).toHaveCount(2);
  await expect(page.locator(".media-frame__motion")).toHaveAttribute("data-mirrored", "false");
  await expect(page.locator(".media-frame__motion")).toHaveAttribute("data-rotation", "90");
});

test("starts, closes, resumes, and completes a local evidence-gated session", async ({ page }) => {
  await onboard(page);
  await page.goto("/skills/forehand/turn?stage=shape");
  await page.getByRole("link", { name: /Start 40 min session/ }).click();
  await page.getByRole("button", { name: "20 min" }).click();
  await page.getByRole("button", { name: /Start 20 min session/ }).click();
  await expect(page.getByText("Step 1 of 6")).toBeVisible();

  await page.getByRole("button", { name: "Close session" }).click();
  await expect(page).toHaveURL(/\/skills$/);
  await expect(page.getByLabel("Session in progress")).toBeVisible();
  await page.getByRole("link", { name: /Resume/ }).click();

  const next = page.getByRole("button", { name: /Done.*Next/ });
  for (let step = 0; step < 5; step += 1) await next.click();

  await expect(page.getByText(/Today.*evidence/)).toBeVisible();
  const gates = page.locator('.gate-list input[type="checkbox"]');
  await expect(gates).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) await gates.nth(index).check();

  await page.getByRole("button", { name: "Finish session" }).click();
  await expect(page.getByRole("heading", { name: "Evidence recorded." })).toBeVisible();
  await page.getByRole("link", { name: /View progress/ }).click();

  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.locator(".metric-pair--surface > div").first().locator("strong")).toHaveText("1");
  await expect(page.locator('.history-row[href="/skills/forehand/turn?stage=shape"]')).toBeVisible();
  await expect(page.locator(".progress-stroke-row").first()).toContainText("1/7");
});

test("root, lesson and exercise-library deep links remain usable offline after initial load", async ({ page, context, browserName }) => {
  test.skip(browserName === "webkit", "Playwright WebKit does not expose reliable offline service-worker controls on Windows.");
  await onboard(page, true);
  await page.goto("/skills/forehand/turn?stage=shape");
  await expect(page.locator(".media-frame img")).toHaveCount(2);
  await expect.poll(() => page.locator(".media-frame img").evaluateAll((images) => images.every((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
  await page.goto("/skills/forehand/exercises?stage=shape");
  await expect(page.getByRole("heading", { name: "Forehand exercises" })).toBeVisible();
  await expect(page.locator("details[data-exercise-key]")).toHaveCount(14);

  await context.setOffline(true);
  try {
    await page.goto("/");
    await expect(page).toHaveURL(/\/skills$/);
    await page.goto("/skills/forehand/turn?stage=shape");
    await expect(page.getByRole("heading", { name: "Turn early" })).toBeVisible();
    await expect(page.locator(".media-frame img")).toHaveCount(2);
    await expect.poll(() => page.locator(".media-frame img").evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    await expect(page.locator(".media-frame img.is-mirrored")).toHaveCount(2);
    await expect(page.locator(".media-frame__motion")).toBeVisible();
    await page.goto("/skills/forehand/exercises?stage=shape");
    await expect(page.getByRole("heading", { name: "Forehand exercises" })).toBeVisible();
    await expect(page.getByRole("region", { name: / exercises$/ })).toHaveCount(7);
    await expect(page.locator("details[data-exercise-key]")).toHaveCount(14);
  } finally {
    await context.setOffline(false);
  }
});

test("mobile lesson has no serious accessibility violations or document overflow", async ({ page }) => {
  await onboard(page);
  await page.goto("/skills/forehand/turn?stage=shape");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical" || violation.impact === "serious")).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await expect(page.locator('.phase-rail a[aria-current="step"]')).toBeVisible();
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
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole("heading", { name: /Build the stroke/ })).toBeVisible();
  await page.getByRole("button", { name: "Start my foundation" }).click();
  await expect(page).toHaveURL(/\/skills$/);

  await page.goto("/settings/data");
  await page.getByRole("button", { name: "Replace" }).click();
  await page.locator('input[type="file"]').setInputFiles(backupPath!);
  await expect(page.getByRole("status")).toContainText("Backup restored");
  await page.reload();
  await expect(page.locator(".settings-summary strong").first()).toHaveText("left");
});
