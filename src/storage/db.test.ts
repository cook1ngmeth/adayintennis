import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAllData, completeSession, createSession, db, exportData, importData, progressId, recordRecovery, saveProfile } from "./db";
import type { GateEvidence, PracticeSession, Profile } from "../types";

const passed: GateEvidence[] = ["technique", "footwork", "body", "safety"].map((gateId) => ({ gateId, passed: true }));

function makeSession(id: string): PracticeSession {
  const now = new Date().toISOString();
  return {
    id,
    status: "active",
    strokeId: "forehand",
    phaseId: "turn",
    stageId: "shape",
    duration: 20,
    readiness: "good",
    startedAt: now,
    updatedAt: now,
    currentStep: 0,
    discomfortBefore: 0,
    notes: "",
    gateEvidence: passed.map((gate) => ({ ...gate, passed: false })),
  };
}

function makeProfile(): Profile {
  const now = new Date().toISOString();
  return {
    id: "primary",
    name: "",
    handedness: "left",
    preferredDuration: 40,
    access: "court",
    considerations: [],
    onboardingComplete: true,
    createdAt: now,
    updatedAt: now,
  };
}

describe("progress transactions", () => {
  beforeEach(async () => {
    vi.useRealTimers();
    await db.delete();
    await db.open();
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterAll(async () => {
    vi.useRealTimers();
    await db.delete();
  });

  it("requires two successful days and baseline recovery for consistency", async () => {
    vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));
    const first = makeSession("first");
    await createSession(first, []);
    const ready = await completeSession(first, passed, 5, 1, "clean");
    expect(ready.status).toBe("ready");

    vi.setSystemTime(new Date("2026-01-02T10:00:00Z"));
    const second = makeSession("second");
    await createSession(second, []);
    const repeated = await completeSession(second, passed, 5, 1, "repeatable");
    expect(repeated.status).toBe("ready");

    await recordRecovery(second.id, "baseline");
    expect((await db.progress.get(progressId("forehand", "turn", "shape")))?.status).toBe("consistent");
  });

  it("round-trips an export through replace import", async () => {
    vi.setSystemTime(new Date("2026-01-03T10:00:00Z"));
    await saveProfile(makeProfile());
    const session = makeSession("portable");
    await createSession(session, []);
    const backup = await exportData();

    await clearAllData();
    expect(await db.profiles.count()).toBe(0);
    await importData(backup, "replace");
    const restored = await exportData();

    expect(restored.profile).toEqual(backup.profile);
    expect(restored.sessions).toEqual(backup.sessions);
    expect(restored.progress).toEqual(backup.progress);
    expect(restored.items).toEqual(backup.items);
  });

  it("rejects a corrupt backup before changing stored data", async () => {
    await saveProfile(makeProfile());
    const before = await exportData();
    await expect(importData({ ...before, profile: { ...before.profile, handedness: "up" } }, "replace")).rejects.toThrow();
    expect((await db.profiles.get("primary"))?.handedness).toBe("left");
  });
});
