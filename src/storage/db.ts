import Dexie, { type EntityTable } from "dexie";
import { z } from "zod";
import { CONTENT_VERSION } from "../content/curriculum";
import type {
  AppMeta,
  ExportEnvelope,
  GateEvidence,
  PhaseProgress,
  PracticeItem,
  PracticeSession,
  Profile,
  RecoveryStatus,
} from "../types";

class TrainingDatabase extends Dexie {
  profiles!: EntityTable<Profile, "id">;
  progress!: EntityTable<PhaseProgress, "id">;
  sessions!: EntityTable<PracticeSession, "id">;
  items!: EntityTable<PracticeItem, "id">;
  meta!: EntityTable<AppMeta, "key">;

  constructor() {
    super("tennis-foundation");
    this.version(1).stores({
      profiles: "id, updatedAt",
      progress: "id, strokeId, phaseId, stageId, status, updatedAt",
      sessions: "id, status, strokeId, phaseId, stageId, startedAt, completedAt, updatedAt",
      items: "id, sessionId, kind, order",
      meta: "key, updatedAt",
    });
  }
}

export const db = new TrainingDatabase();

export const progressId = (strokeId: string, phaseId: string, stageId: string) => `${strokeId}:${phaseId}:${stageId}`;

export async function saveProfile(profile: Profile): Promise<void> {
  await db.profiles.put({ ...profile, updatedAt: new Date().toISOString() });
}

export async function createSession(session: PracticeSession, items: PracticeItem[]): Promise<void> {
  await db.transaction("rw", db.sessions, db.items, async () => {
    await db.sessions.add(session);
    await db.items.bulkAdd(items);
  });
}

export async function updateSession(sessionId: string, patch: Partial<PracticeSession>): Promise<void> {
  await db.sessions.update(sessionId, { ...patch, updatedAt: new Date().toISOString() });
}

export async function updatePracticeItem(itemId: string, patch: Partial<PracticeItem>): Promise<void> {
  await db.items.update(itemId, patch);
}

const distinctDays = (days: string[]) => [...new Set(days.map((day) => day.slice(0, 10)))];

export async function completeSession(
  session: PracticeSession,
  gateEvidence: GateEvidence[],
  effortRpe: number,
  discomfortAfter: number,
  notes: string,
): Promise<PhaseProgress> {
  const now = new Date().toISOString();
  const id = progressId(session.strokeId, session.phaseId, session.stageId);
  let result!: PhaseProgress;

  await db.transaction("rw", db.sessions, db.progress, db.items, async () => {
    const existing = await db.progress.get(id);
    const allRequiredPass = gateEvidence.length >= 4 && gateEvidence.every((gate) => gate.passed);
    const safe = discomfortAfter <= 3 && gateEvidence.find((gate) => gate.gateId === "safety")?.passed === true;
    const successfulDays = distinctDays([
      ...(existing?.successfulDays ?? []),
      ...(allRequiredPass && safe ? [now] : []),
    ]);

    const nextStatus = !allRequiredPass || !safe
      ? existing?.status === "ready" || existing?.status === "consistent" ? existing.status : "practicing"
      : existing?.status === "consistent" ? "consistent" : "ready";

    result = {
      id,
      strokeId: session.strokeId,
      phaseId: session.phaseId,
      stageId: session.stageId,
      status: nextStatus,
      exposures: (existing?.exposures ?? 0) + 1,
      successfulDays,
      gateEvidence,
      confidence: existing?.confidence ?? 3,
      lastSessionId: session.id,
      updatedAt: now,
      contentVersion: CONTENT_VERSION,
    };

    await db.progress.put(result);
    await db.sessions.update(session.id, {
      status: "completed",
      completedAt: now,
      updatedAt: now,
      currentStep: Math.max(session.currentStep, 0),
      effortRpe,
      discomfortAfter,
      notes,
      gateEvidence,
      load: session.duration * effortRpe,
    });

    const sessionItems = await db.items.where("sessionId").equals(session.id).toArray();
    await Promise.all(sessionItems.map((item) => db.items.update(item.id, { completed: true })));
  });

  return result;
}

export async function recordRecovery(sessionId: string, recovery: RecoveryStatus): Promise<void> {
  const now = new Date().toISOString();
  await db.transaction("rw", db.sessions, db.progress, async () => {
    const session = await db.sessions.get(sessionId);
    if (!session) return;
    await db.sessions.update(sessionId, { recovery, recoveryRecordedAt: now, updatedAt: now });

    if (recovery !== "baseline") return;
    const id = progressId(session.strokeId, session.phaseId, session.stageId);
    const current = await db.progress.get(id);
    if (!current || current.successfulDays.length < 2) return;
    await db.progress.update(id, { status: "consistent", updatedAt: now });
  });
}

export async function exportData(): Promise<ExportEnvelope> {
  const [profile, progress, sessions, items] = await Promise.all([
    db.profiles.get("primary"),
    db.progress.toArray(),
    db.sessions.toArray(),
    db.items.toArray(),
  ]);
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    profile: profile ?? null,
    progress,
    sessions,
    items,
  };
}

const strokeSchema = z.enum(["forehand", "backhand", "serve"]);
const phaseSchema = z.enum(["read", "split", "turn", "move", "space", "strike", "recover", "set", "start", "toss", "coil", "drive"]);
const stageSchema = z.enum(["shape", "contact", "movement", "integration"]);
const gateEvidenceSchema = z.object({ gateId: z.string().min(1), passed: z.boolean() });
const profileSchema = z.object({
  id: z.literal("primary"),
  name: z.string(),
  handedness: z.enum(["right", "left"]),
  preferredDuration: z.union([z.literal(20), z.literal(40), z.literal(60)]),
  access: z.enum(["court", "wall", "home"]),
  considerations: z.array(z.string()),
  onboardingComplete: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
const progressSchema = z.object({
  id: z.string(), strokeId: strokeSchema, phaseId: phaseSchema, stageId: stageSchema,
  status: z.enum(["not_started", "practicing", "ready", "consistent"]),
  exposures: z.number().int().nonnegative(), successfulDays: z.array(z.string()),
  gateEvidence: z.array(gateEvidenceSchema), confidence: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  lastSessionId: z.string().optional(), updatedAt: z.string(), contentVersion: z.number().int().positive(),
});
const sessionSchema = z.object({
  id: z.string(), status: z.enum(["active", "completed", "abandoned"]), strokeId: strokeSchema, phaseId: phaseSchema, stageId: stageSchema,
  duration: z.union([z.literal(20), z.literal(40), z.literal(60)]), readiness: z.enum(["good", "reduced", "stop"]),
  startedAt: z.string(), updatedAt: z.string(), completedAt: z.string().optional(), currentStep: z.number().int().nonnegative(),
  effortRpe: z.number().min(1).max(10).optional(), discomfortBefore: z.number().min(0).max(10), discomfortAfter: z.number().min(0).max(10).optional(),
  recovery: z.enum(["baseline", "stiff", "worse"]).optional(), recoveryRecordedAt: z.string().optional(), notes: z.string(),
  gateEvidence: z.array(gateEvidenceSchema), load: z.number().nonnegative().optional(),
});
const itemSchema = z.object({
  id: z.string(), sessionId: z.string(), kind: z.enum(["warmup", "technique", "footwork", "physical", "benchmark", "log"]),
  order: z.number().int().nonnegative(), title: z.string(), instruction: z.string(), dose: z.string(), completed: z.boolean(), result: z.string().optional(),
});

const envelopeSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  profile: profileSchema.nullable(),
  progress: z.array(progressSchema),
  sessions: z.array(sessionSchema),
  items: z.array(itemSchema),
});

export async function importData(raw: unknown, mode: "merge" | "replace"): Promise<void> {
  const parsed = envelopeSchema.parse(raw) as ExportEnvelope;
  await db.transaction("rw", db.profiles, db.progress, db.sessions, db.items, async () => {
    if (mode === "replace") {
      await Promise.all([db.profiles.clear(), db.progress.clear(), db.sessions.clear(), db.items.clear()]);
    }
    if (parsed.profile) await db.profiles.put(parsed.profile);
    if (parsed.progress.length) await db.progress.bulkPut(parsed.progress);
    if (parsed.sessions.length) await db.sessions.bulkPut(parsed.sessions);
    if (parsed.items.length) await db.items.bulkPut(parsed.items);
  });
}

export async function clearAllData(): Promise<void> {
  await db.transaction("rw", db.profiles, db.progress, db.sessions, db.items, db.meta, async () => {
    await Promise.all([db.profiles.clear(), db.progress.clear(), db.sessions.clear(), db.items.clear(), db.meta.clear()]);
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  return navigator.storage.persist();
}
