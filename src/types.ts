export type StrokeId = "forehand" | "backhand" | "serve";

export type StageId = "shape" | "contact" | "movement" | "integration";

export type GroundPhaseId =
  | "read"
  | "split"
  | "turn"
  | "move"
  | "space"
  | "strike"
  | "recover";

export type ServePhaseId =
  | "set"
  | "start"
  | "toss"
  | "coil"
  | "drive"
  | "strike"
  | "recover";

export type PhaseId = GroundPhaseId | ServePhaseId;
export type GateStatus = "not_started" | "practicing" | "ready" | "consistent";
export type GateCategory = "technique" | "footwork" | "body" | "safety";
export type PracticeKind = "warmup" | "technique" | "footwork" | "physical" | "benchmark" | "log";
export type Handedness = "right" | "left";
export type SessionDuration = 20 | 40 | 60;
export type Readiness = "good" | "reduced" | "stop";
export type RecoveryStatus = "baseline" | "stiff" | "worse";

export interface GateDefinition {
  id: string;
  category: GateCategory;
  label: string;
  required: boolean;
}

export interface PhysicalBlock {
  title: string;
  purpose: string;
  dosage: string;
  rest: string;
  effortCeiling: string;
  regression: string;
  progression: string;
  stopConditions: string;
}

export interface DrillDefinition {
  title: string;
  setup: string;
  dose: string;
  regression: string;
  progression: string;
}

export interface MediaFrame {
  id: string;
  src: string;
  width: number;
  height: number;
  caption: string;
  alt: string;
}

export type MotionCueIcon = "directional" | "rotation" | "separation";

export type MotionCueAnchor =
  | "top-left"
  | "top-right"
  | "center-left"
  | "center-right"
  | "bottom-left"
  | "bottom-right";

export interface MotionCue {
  icon: MotionCueIcon;
  anchor: MotionCueAnchor;
  rotation: number;
  mirrorWithHandedness: boolean;
  label: string;
}

export interface MediaSequence {
  id: string;
  mirrorSafe: boolean;
  frames: [MediaFrame, MediaFrame];
  motion: MotionCue;
}

export interface StageVariant {
  focus: string;
  benchmark: string;
  target: string;
}

export interface PhaseLesson {
  id: PhaseId;
  label: string;
  cue: string;
  intent: string;
  do: string[];
  feel: string[];
  feet: string[];
  body: string[];
  commonErrors: Array<{ error: string; correction: string }>;
  drill: DrillDefinition;
  physical: PhysicalBlock;
  gates: GateDefinition[];
  stageVariants: Record<StageId, StageVariant>;
  media: MediaSequence;
}

export interface StrokeCurriculum {
  id: StrokeId;
  label: string;
  shortLabel: string;
  description: string;
  phases: PhaseLesson[];
}

export interface Profile {
  id: "primary";
  name: string;
  handedness: Handedness;
  preferredDuration: SessionDuration;
  access: "court" | "wall" | "home";
  considerations: string[];
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GateEvidence {
  gateId: string;
  passed: boolean;
}

export interface PhaseProgress {
  id: string;
  strokeId: StrokeId;
  phaseId: PhaseId;
  stageId: StageId;
  status: GateStatus;
  exposures: number;
  successfulDays: string[];
  gateEvidence: GateEvidence[];
  confidence: 1 | 2 | 3 | 4 | 5;
  lastSessionId?: string;
  updatedAt: string;
  contentVersion: number;
}

export interface PracticeItem {
  id: string;
  sessionId: string;
  kind: PracticeKind;
  order: number;
  title: string;
  instruction: string;
  dose: string;
  completed: boolean;
  result?: string;
}

export interface PracticeSession {
  id: string;
  status: "active" | "completed" | "abandoned";
  strokeId: StrokeId;
  phaseId: PhaseId;
  stageId: StageId;
  duration: SessionDuration;
  readiness: Readiness;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  currentStep: number;
  effortRpe?: number;
  discomfortBefore: number;
  discomfortAfter?: number;
  recovery?: RecoveryStatus;
  recoveryRecordedAt?: string;
  notes: string;
  gateEvidence: GateEvidence[];
  load?: number;
}

export interface AppMeta {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface ExportEnvelope {
  schemaVersion: 1;
  exportedAt: string;
  profile: Profile | null;
  progress: PhaseProgress[];
  sessions: PracticeSession[];
  items: PracticeItem[];
}

export interface SessionStep {
  kind: PracticeKind;
  title: string;
  eyebrow: string;
  instruction: string;
  detail: string;
  dose: string;
}
