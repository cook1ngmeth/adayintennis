import {
  Activity,
  ArrowLeft,
  BookOpenCheck,
  CalendarClock,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  Download,
  Layers3,
  ListChecks,
  PersonStanding,
  Play,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Component,
  type ChangeEvent,
  type ErrorInfo,
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useRegisterSW } from "virtual:pwa-register/react";
import { MediaSequence } from "./components/MediaSequence";
import { ExerciseModule, practiceKindIcons, SessionPlanPreview } from "./components/LearningExerciseList";
import { curriculum, getPhase, getStroke, stageLabel, stages } from "./content/curriculum";
import { buildSessionSteps, stepsToItems } from "./session";
import {
  clearAllData,
  completeSession,
  createSession,
  db,
  exportData,
  importData,
  recordRecovery,
  requestPersistentStorage,
  saveProfile,
  updatePracticeItem,
  updateSession,
} from "./storage/db";
import type {
  GateEvidence,
  GateStatus,
  Handedness,
  PhaseId,
  PhaseProgress,
  PracticeItem,
  PracticeSession,
  Profile,
  Readiness,
  RecoveryStatus,
  SessionDuration,
  StageId,
  StrokeId,
} from "./types";

const isStrokeId = (value: string | undefined): value is StrokeId => ["forehand", "backhand", "serve"].includes(value ?? "");
const isStageId = (value: string | null): value is StageId => ["shape", "contact", "movement", "integration"].includes(value ?? "");

const shortDate = (value: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));

function useProfile() {
  return useLiveQuery(async () => ({ loaded: true, profile: await db.profiles.get("primary") }), [], { loaded: false, profile: undefined });
}

function useProgress() {
  return useLiveQuery(() => db.progress.toArray(), [], []);
}

function statusFor(progress: PhaseProgress[], strokeId: StrokeId, phaseId: PhaseId, stageId: StageId): GateStatus {
  return progress.find((item) => item.strokeId === strokeId && item.phaseId === phaseId && item.stageId === stageId)?.status ?? "not_started";
}

function currentStageForStroke(progress: PhaseProgress[], strokeId: StrokeId): StageId {
  return stages.find((stage) => getStroke(strokeId).phases.some((phase) => statusFor(progress, strokeId, phase.id, stage.id) !== "consistent"))?.id ?? "integration";
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Application error", error, info); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="error-page">
        <WifiOff aria-hidden="true" />
        <p className="eyebrow">Storage unavailable</p>
        <h1>Your lessons are still here.</h1>
        <p>Personal progress could not be opened on this device. You can still read every cue below, or reload to try storage again.</p>
        <button className="primary-button" onClick={() => window.location.reload()}><RotateCcw aria-hidden="true" /> Reload</button>
        <section className="readonly-curriculum">
          {curriculum.map((stroke) => (
            <details key={stroke.id}>
              <summary>{stroke.label}<ChevronRight aria-hidden="true" /></summary>
              {stroke.phases.map((phase) => <div key={phase.id}><strong>{phase.cue}</strong><span>{phase.intent}</span></div>)}
            </details>
          ))}
        </section>
      </main>
    );
  }
}

function GuardedRoutes() {
  const state = useProfile();
  const location = useLocation();
  if (!state.loaded) return <LoadingScreen />;
  if (!state.profile?.onboardingComplete && location.pathname !== "/onboarding") return <Navigate to="/onboarding" replace />;
  if (state.profile?.onboardingComplete && location.pathname === "/onboarding") return <Navigate to="/skills" replace />;

  return (
    <Routes>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route element={<AppShell profile={state.profile ?? null} />}>
        <Route index element={<Navigate to="/skills" replace />} />
        <Route path="skills" element={<Skills />} />
        <Route path="skills/:strokeId" element={<StrokeRedirect />} />
        <Route path="skills/:strokeId/exercises" element={<ExerciseLibrary />} />
        <Route path="skills/:strokeId/:phaseId" element={<PhaseDetail profile={state.profile!} />} />
        <Route path="practice/new" element={<PracticeSetup profile={state.profile!} />} />
        <Route path="progress" element={<Progress />} />
        <Route path="settings/data" element={<DataSettings />} />
      </Route>
      <Route path="practice/:sessionId" element={<SessionRunner profile={state.profile!} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <GuardedRoutes />
        <UpdateNotice />
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

function LoadingScreen() {
  return <main className="loading-screen"><span className="loading-mark" aria-hidden="true" /><p>Preparing your foundation…</p></main>;
}

function AppShell({ profile }: { profile: Profile | null }) {
  const location = useLocation();
  const hideGlobalHeader = /^\/skills\/[^/]+\/[^/]+/.test(location.pathname)
    || location.pathname.startsWith("/practice/new")
    || location.pathname.startsWith("/settings/");
  const hideBottomNav = location.pathname.startsWith("/practice/") || location.pathname.startsWith("/settings/");
  return (
    <div className="app-shell">
      <div className="app-canvas">
        {!hideGlobalHeader && <header className="app-header">
          <Link to="/skills" className="wordmark" aria-label="Tennis Foundation skills">TF<span>.</span></Link>
          <div className="header-actions">
            {profile && <span className="handedness-label">{profile.handedness === "left" ? "Left" : "Right"}-handed</span>}
            <Link to="/settings/data" className="icon-button" aria-label="Data and app settings"><Settings2 aria-hidden="true" /></Link>
          </div>
        </header>}
        <main className="page-content" id="main-content"><Outlet /></main>
        <div className="route-slot" data-path={location.pathname} />
        {!hideBottomNav && <BottomNav />}
      </div>
    </div>
  );
}

function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <NavLink to="/skills"><BookOpenCheck aria-hidden="true" /><span>Skill</span></NavLink>
      <NavLink to="/progress"><ChartNoAxesColumnIncreasing aria-hidden="true" /><span>Progress</span></NavLink>
    </nav>
  );
}

function Onboarding() {
  const navigate = useNavigate();
  const [handedness, setHandedness] = useState<Handedness>("right");
  const [duration, setDuration] = useState<SessionDuration>(40);
  const [access, setAccess] = useState<Profile["access"]>("court");
  const [considerations, setConsiderations] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleConsideration = (value: string) => setConsiderations((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const now = new Date().toISOString();
    await saveProfile({
      id: "primary",
      name: "",
      handedness,
      preferredDuration: duration,
      access,
      considerations,
      onboardingComplete: true,
      createdAt: now,
      updatedAt: now,
    });
    navigate("/skills", { replace: true });
  };

  return (
    <main className="onboarding-page">
      <div className="onboarding-inner">
        <p className="eyebrow">Tennis Foundation</p>
        <h1>Build the stroke.<br />Build the body.</h1>
        <p className="lede">A beginner-first path for clean technique, capable movement, and load you can actually absorb.</p>

        <form onSubmit={submit} className="onboarding-form">
          <fieldset>
            <legend>Which hand holds the racket?</legend>
            <div className="segmented-control">
              {(["right", "left"] as Handedness[]).map((value) => (
                <label key={value} className={handedness === value ? "is-selected" : ""}>
                  <input type="radio" name="handedness" value={value} checked={handedness === value} onChange={() => setHandedness(value)} />
                  {value === "right" ? "Right" : "Left"}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Your usual session</legend>
            <div className="segmented-control segmented-control--three">
              {([20, 40, 60] as SessionDuration[]).map((value) => (
                <label key={value} className={duration === value ? "is-selected" : ""}>
                  <input type="radio" name="duration" value={value} checked={duration === value} onChange={() => setDuration(value)} />
                  {value} min
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Where will you practise most?</legend>
            <div className="choice-stack">
              {([
                ["court", "Court + partner or basket"],
                ["wall", "Wall or rebound surface"],
                ["home", "Home + shadow practice"],
              ] as Array<[Profile["access"], string]>).map(([value, label]) => (
                <label key={value} className={access === value ? "choice-row is-selected" : "choice-row"}>
                  <input type="radio" name="access" checked={access === value} onChange={() => setAccess(value)} />
                  <span>{label}</span><Check aria-hidden="true" />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Anything to respect? <span>Optional</span></legend>
            <div className="chip-list">
              {["Knee", "Lower back", "Shoulder", "Elbow"].map((value) => (
                <label key={value} className={considerations.includes(value) ? "chip is-selected" : "chip"}>
                  <input type="checkbox" checked={considerations.includes(value)} onChange={() => toggleConsideration(value)} />{value}
                </label>
              ))}
            </div>
            <p className="field-note">This only helps the app choose gentler options. It is not a medical assessment.</p>
          </fieldset>

          <button type="submit" className="primary-button primary-button--large" disabled={saving}>
            {saving ? "Saving…" : "Start my foundation"}<ChevronRight aria-hidden="true" />
          </button>
        </form>
      </div>
    </main>
  );
}

function RecoveryCard({ session }: { session: PracticeSession }) {
  const [saving, setSaving] = useState(false);
  const phase = getPhase(session.strokeId, session.phaseId);
  const choose = async (recovery: RecoveryStatus) => {
    setSaving(true);
    await recordRecovery(session.id, recovery);
    setSaving(false);
  };
  return (
    <section className="recovery-card">
      <div className="recovery-card__heading"><ShieldCheck aria-hidden="true" /><div><strong>Next-day check</strong><span>{phase.cue} · {shortDate(session.completedAt ?? session.startedAt)}</span></div></div>
      <p>Compared with your normal baseline, how does your body feel?</p>
      <div className="recovery-actions">
        <button disabled={saving} onClick={() => choose("baseline")}>At baseline</button>
        <button disabled={saving} onClick={() => choose("stiff")}>Stiff</button>
        <button disabled={saving} onClick={() => choose("worse")}>Worse</button>
      </div>
    </section>
  );
}

function ScreenHeader({ backTo, label, action }: { backTo?: string; label: string; action?: ReactNode }) {
  return (
    <div className="screen-header">
      {backTo ? <Link to={backTo} className="icon-button" aria-label="Go back"><ArrowLeft aria-hidden="true" /></Link> : <span />}
      <span>{label}</span>
      {action ?? <span />}
    </div>
  );
}

function Skills() {
  const progress = useProgress();
  const activeSession = useLiveQuery(() => db.sessions.where("status").equals("active").first());
  return (
    <div className="screen skills-screen">
      <p className="eyebrow">Skills</p>
      <h1 className="screen-title">Choose a stroke.</h1>

      {activeSession && (
        <section className="resume-banner" aria-label="Session in progress">
          <div className="resume-banner__copy">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>Session in progress</strong>
              <span>{getStroke(activeSession.strokeId).shortLabel} · {getPhase(activeSession.strokeId, activeSession.phaseId).cue}</span>
            </div>
          </div>
          <Link className="resume-banner__action" to={`/practice/${activeSession.id}`}>
            <Play aria-hidden="true" /> Resume
          </Link>
        </section>
      )}

      <div className="stroke-list">
        {curriculum.map((stroke, index) => {
          const currentStage = currentStageForStroke(progress, stroke.id);
          const strokeProgress = progress.filter((item) => item.strokeId === stroke.id && item.stageId === currentStage);
          const skillCount = strokeProgress.filter((item) => item.status === "ready" || item.status === "consistent").length;
          const bodyCount = strokeProgress.filter((item) => item.gateEvidence.some((gate) => gate.gateId === "body" && gate.passed)).length;
          const next = stroke.phases.find((phase) => statusFor(progress, stroke.id, phase.id, currentStage) !== "consistent") ?? stroke.phases[0];
          return (
            <Link className="stroke-row" to={`/skills/${stroke.id}`} key={stroke.id}>
              <div className="stroke-row__index">0{index + 1}</div>
              <div className="stroke-row__main">
                <span className="eyebrow">{stageLabel(stroke.id, currentStage)}</span>
                <h2>{stroke.label}</h2>
                <p>{next.cue}</p>
                <div className="dual-progress" aria-label={`${skillCount} of 7 skill phases and ${bodyCount} of 7 body phases ready`}>
                  <span><i style={{ width: `${(skillCount / 7) * 100}%` }} /></span>
                  <span><i style={{ width: `${(bodyCount / 7) * 100}%` }} /></span>
                </div>
                <div className="dual-progress__labels"><span>Skill {skillCount}/7</span><span>Body {bodyCount}/7</span></div>
              </div>
              <ChevronRight aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function StrokeRedirect() {
  const { strokeId: param } = useParams();
  const progress = useLiveQuery(() => db.progress.toArray());
  if (!isStrokeId(param)) return <NotFound />;
  if (!progress) return <LoadingScreen />;
  const stroke = getStroke(param);
  const stageId = currentStageForStroke(progress, stroke.id);
  const current = stroke.phases.find((phase) => statusFor(progress, stroke.id, phase.id, stageId) !== "consistent") ?? stroke.phases[0];
  return <Navigate to={`/skills/${stroke.id}/${current.id}?stage=${stageId}`} replace />;
}

function StageSelector({ strokeId, stageId, onChange }: { strokeId: StrokeId; stageId: StageId; onChange: (stageId: StageId) => void }) {
  return (
    <label className="compact-stage-select">
      <span className="sr-only">Proficiency stage</span>
      <Layers3 aria-hidden="true" />
      <select
        aria-label="Proficiency stage"
        value={stageId}
        onChange={(event) => onChange(event.target.value as StageId)}
      >
        {stages.map((stage) => (
          <option value={stage.id} key={stage.id}>
            {strokeId === "serve" ? stage.serveLabel : stage.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" />
    </label>
  );
}

function PhaseDetail({ profile }: { profile: Profile }) {
  const { strokeId: strokeParam, phaseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const progress = useLiveQuery(() => db.progress.toArray());
  if (!isStrokeId(strokeParam)) return <NotFound />;
  const stroke = getStroke(strokeParam);
  const phase = stroke.phases.find((item) => item.id === phaseId);
  if (!phase) return <NotFound />;
  const requestedStage = searchParams.get("stage");
  if (!isStageId(requestedStage) && !progress) return <LoadingScreen />;
  const stageId = isStageId(requestedStage)
    ? requestedStage
    : currentStageForStroke(progress ?? [], stroke.id);
  const index = stroke.phases.findIndex((item) => item.id === phase.id);
  const techniqueGate = phase.gates.find((gate) => gate.category === "technique")?.label ?? phase.do[0];
  const bodyGate = phase.gates.find((gate) => gate.category === "body")?.label ?? phase.physical.title;

  return (
    <div className="screen phase-detail phase-detail--compact">
      <ScreenHeader
        backTo="/skills"
        label="Skill"
        action={<Link to="/settings/data" className="icon-button" aria-label="Data and app settings"><Settings2 aria-hidden="true" /></Link>}
      />

      <section className="cue-hero cue-hero--lesson compact-lesson-hero">
        <div className="lesson-meta-row">
          <p className="cue-meta">{stroke.shortLabel.toUpperCase()} · PHASE {index + 1} OF 7</p>
          <StageSelector strokeId={stroke.id} stageId={stageId} onChange={(nextStage) => setSearchParams({ stage: nextStage })} />
        </div>
        <h1>{phase.cue}</h1>
      </section>

      <PhaseRail strokeId={stroke.id} activeIndex={index} stageId={stageId} />
      <MediaSequence sequence={phase.media} handedness={profile.handedness} />

      <section className="lesson-summary-rows" aria-label="Lesson essentials">
        <div className="lesson-summary-row">
          <span className="round-icon"><Target aria-hidden="true" /></span>
          <div><strong>Technique</strong><span>{techniqueGate}</span></div>
        </div>
        <div className="lesson-summary-row">
          <span className="round-icon"><PersonStanding aria-hidden="true" /></span>
          <div><strong>Body</strong><span>{bodyGate}</span></div>
        </div>
      </section>

      <Link className="primary-button primary-button--large lesson-session-cta" to={`/practice/new?stroke=${stroke.id}&phase=${phase.id}&stage=${stageId}`}>
        <CalendarClock aria-hidden="true" /> Start {profile.preferredDuration} min session
      </Link>

      <Link
        className="lesson-exercise-link"
        to={`/skills/${stroke.id}/exercises?stage=${stageId}`}
        state={{ from: `/skills/${stroke.id}/${phase.id}?stage=${stageId}` }}
      >
        <span className="round-icon"><ListChecks aria-hidden="true" /></span>
        <span><strong>Exercise library</strong><small>View all 14 exercises</small></span>
        <ChevronRight aria-hidden="true" />
      </Link>

      <details className="lesson-all-details">
        <summary>See all {stroke.shortLabel.toLowerCase()} details <ChevronRight aria-hidden="true" /></summary>
        <div className="lesson-all-details__content">
          <section className="lesson-movement-captions">
            <h2>Movement</h2>
            <ol>{phase.media.frames.map((frame) => <li key={frame.id}>{frame.caption}</li>)}</ol>
          </section>
          <section>
            <h2>Intent</h2>
            <p>{phase.intent}</p>
            <ul>{phase.do.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h2>Feel</h2>
            <ul>{phase.feel.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h2>Feet</h2>
            <ul>{phase.feet.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h2>Body · {phase.physical.title}</h2>
            <ul>{phase.body.map((item) => <li key={item}>{item}</li>)}</ul>
            <p>{phase.physical.purpose}</p>
            <dl>
              <div><dt>Dose</dt><dd>{phase.physical.dosage}</dd></div>
              <div><dt>Rest</dt><dd>{phase.physical.rest}</dd></div>
              <div><dt>Effort</dt><dd>{phase.physical.effortCeiling}</dd></div>
              <div><dt>Easier</dt><dd>{phase.physical.regression}</dd></div>
              <div><dt>Harder</dt><dd>{phase.physical.progression}</dd></div>
            </dl>
          </section>
          <section>
            <h2>Drill · {phase.drill.title}</h2>
            <p>{phase.drill.setup}</p>
            <dl>
              <div><dt>Dose</dt><dd>{phase.drill.dose}</dd></div>
              <div><dt>Easier</dt><dd>{phase.drill.regression}</dd></div>
              <div><dt>Harder</dt><dd>{phase.drill.progression}</dd></div>
            </dl>
          </section>
          <section>
            <h2>Pass</h2>
            <p>{phase.stageVariants[stageId].target}</p>
            <p>{phase.stageVariants[stageId].benchmark}</p>
            <ul>{phase.gates.map((gate) => <li key={gate.id}>{gate.label}</li>)}</ul>
          </section>
          <section>
            <h2>Common fixes</h2>
            <ul>{phase.commonErrors.map((item) => <li key={item.error}><strong>{item.error}</strong> — {item.correction}</li>)}</ul>
          </section>
          <div className="stop-note"><CircleAlert aria-hidden="true" /><span>{phase.physical.stopConditions}</span></div>
        </div>
      </details>
    </div>
  );
}

function ExerciseLibrary() {
  const { strokeId: strokeParam } = useParams();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const progress = useProgress();
  if (!isStrokeId(strokeParam)) return <NotFound />;

  const stroke = getStroke(strokeParam);
  const requestedStage = searchParams.get("stage");
  const stageId = isStageId(requestedStage)
    ? requestedStage
    : currentStageForStroke(progress, stroke.id);
  const requestedBackTo = typeof location.state === "object" && location.state && "from" in location.state
    ? (location.state as { from?: unknown }).from
    : undefined;
  const backTo = typeof requestedBackTo === "string" && requestedBackTo.startsWith(`/skills/${stroke.id}/`)
    ? requestedBackTo
    : `/skills/${stroke.id}/${stroke.phases[0].id}?stage=${stageId}`;

  return (
    <div className="screen exercise-library-screen">
      <ScreenHeader
        backTo={backTo}
        label="Exercises"
        action={<Link to="/settings/data" className="icon-button" aria-label="Data and app settings"><Settings2 aria-hidden="true" /></Link>}
      />

      <section className="exercise-library-hero">
        <div className="lesson-meta-row">
          <p className="cue-meta">{stroke.shortLabel.toUpperCase()} · 7 PHASES</p>
          <StageSelector strokeId={stroke.id} stageId={stageId} onChange={(nextStage) => setSearchParams({ stage: nextStage })} />
        </div>
        <p className="eyebrow">Exercise library</p>
        <h1>{stroke.shortLabel} exercises</h1>
        <p>Seven court drills and seven body exercises, organized in learning order.</p>
      </section>

      <div className="learning-exercise-library">
        {stroke.phases.map((phase, phaseIndex) => (
          <ExerciseModule
            key={phase.id}
            strokeId={stroke.id}
            phase={phase}
            phaseIndex={phaseIndex}
            stageId={stageId}
          />
        ))}
      </div>
    </div>
  );
}

function PhaseRail({ strokeId, activeIndex, stageId }: { strokeId: StrokeId; activeIndex: number; stageId: StageId }) {
  const stroke = getStroke(strokeId);
  const railRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const current = rail?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!rail || !current) return;
    const centeredLeft = current.offsetLeft - ((rail.clientWidth - current.offsetWidth) / 2);
    rail.scrollTo({ left: Math.max(0, centeredLeft), behavior: "auto" });
  }, [activeIndex, stageId, strokeId]);

  return (
    <ol className="phase-rail" aria-label={`Phase ${activeIndex + 1} of 7`} ref={railRef}>
      {stroke.phases.map((phase, index) => (
        <li className={index === activeIndex ? "is-active" : ""} key={phase.id}>
          <Link
            to={`/skills/${stroke.id}/${phase.id}?stage=${stageId}`}
            aria-current={index === activeIndex ? "step" : undefined}
          >
            <span>{index + 1}</span><small>{phase.label}</small>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function PracticeSetup({ profile }: { profile: Profile }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialStroke = isStrokeId(searchParams.get("stroke") ?? undefined) ? searchParams.get("stroke") as StrokeId : "forehand";
  const [strokeId, setStrokeId] = useState<StrokeId>(initialStroke);
  const stroke = getStroke(strokeId);
  const requestedPhase = searchParams.get("phase");
  const [phaseId, setPhaseId] = useState<PhaseId>(stroke.phases.some((phase) => phase.id === requestedPhase) ? requestedPhase as PhaseId : stroke.phases[0].id);
  const [stageId, setStageId] = useState<StageId>(isStageId(searchParams.get("stage")) ? searchParams.get("stage") as StageId : "shape");
  const [duration, setDuration] = useState<SessionDuration>(profile.preferredDuration);
  const [readiness, setReadiness] = useState<Readiness>("good");
  const [discomfort, setDiscomfort] = useState(0);
  const [starting, setStarting] = useState(false);
  const phase = getPhase(strokeId, phaseId);
  const sessionPreviewSteps = useMemo(
    () => buildSessionSteps(phase, duration, stageId, readiness === "stop" ? "reduced" : readiness),
    [duration, phase, readiness, stageId],
  );

  const changeStroke = (next: StrokeId) => {
    setStrokeId(next);
    setPhaseId(getStroke(next).phases[0].id);
  };

  const start = async () => {
    if (readiness === "stop") return;
    setStarting(true);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const session: PracticeSession = {
      id,
      status: "active",
      strokeId,
      phaseId,
      stageId,
      duration,
      readiness,
      startedAt: now,
      updatedAt: now,
      currentStep: 0,
      discomfortBefore: discomfort,
      notes: "",
      gateEvidence: phase.gates.map((gate) => ({ gateId: gate.id, passed: false })),
    };
    const steps = buildSessionSteps(phase, duration, stageId, readiness);
    await createSession(session, stepsToItems(id, steps));
    navigate(`/practice/${id}`);
  };

  return (
    <div className="screen practice-setup">
      <ScreenHeader backTo={`/skills/${strokeId}/${phaseId}?stage=${stageId}`} label="Prepare session" />
      <section className="cue-hero cue-hero--compact">
        <p className="cue-meta">Readiness first</p>
        <h1>What can you absorb today?</h1>
        <p>The plan adapts before you begin. A reduced day still counts as useful practice.</p>
      </section>

      <section className="setup-section">
        <h2>Stroke</h2>
        <div className="segmented-control segmented-control--three">
          {curriculum.map((item) => <button type="button" className={strokeId === item.id ? "is-selected" : ""} key={item.id} onClick={() => changeStroke(item.id)}>{item.shortLabel}</button>)}
        </div>
        <label className="select-label">Phase
          <select value={phaseId} onChange={(event) => setPhaseId(event.target.value as PhaseId)}>
            {stroke.phases.map((item) => <option key={item.id} value={item.id}>{item.label} — {item.cue}</option>)}
          </select>
        </label>
        <label className="select-label">Stage
          <select value={stageId} onChange={(event) => setStageId(event.target.value as StageId)}>
            {stages.map((stage) => <option key={stage.id} value={stage.id}>{strokeId === "serve" ? stage.serveLabel : stage.label}</option>)}
          </select>
        </label>
      </section>

      <section className="setup-section">
        <h2>Available time</h2>
        <div className="segmented-control segmented-control--three">
          {([20, 40, 60] as SessionDuration[]).map((value) => <button type="button" className={duration === value ? "is-selected" : ""} key={value} onClick={() => setDuration(value)}>{value} min</button>)}
        </div>
      </section>

      <section className="setup-section">
        <h2>Body state</h2>
        <div className="readiness-grid">
          {([
            ["good", "Ready", "Normal energy and movement"],
            ["reduced", "Reduced", "Stiff, tired, or not fully recovered"],
            ["stop", "Stop", "Sharp pain, swelling, limp, or radiating symptoms"],
          ] as Array<[Readiness, string, string]>).map(([value, label, detail]) => (
            <button type="button" key={value} onClick={() => setReadiness(value)} className={readiness === value ? `readiness-card is-selected readiness-card--${value}` : `readiness-card readiness-card--${value}`}>
              <span>{label}</span><small>{detail}</small><Check aria-hidden="true" />
            </button>
          ))}
        </div>
        <label className="range-label"><span>Current discomfort <strong>{discomfort}/10</strong></span><input type="range" min="0" max="10" value={discomfort} onChange={(event) => setDiscomfort(Number(event.target.value))} /></label>
      </section>

      {readiness === "stop" ? (
        <div className="safety-message"><CircleAlert aria-hidden="true" /><div><strong>Skip training today.</strong><p>Do not train through sharp joint pain, swelling, altered movement, numbness, or radiating symptoms. Seek qualified care when symptoms are concerning or persistent.</p></div></div>
      ) : readiness === "reduced" ? (
        <div className="adaptation-message"><ShieldCheck aria-hidden="true" /><span>Volume and difficulty will be reduced. Every step includes an easier option.</span></div>
      ) : null}

      {readiness !== "stop" && <SessionPlanPreview steps={sessionPreviewSteps} duration={duration} />}

      <button type="button" className="primary-button primary-button--large" disabled={starting || readiness === "stop"} onClick={start}>
        <CalendarClock aria-hidden="true" /> {starting ? "Starting…" : `Start ${duration} min session`}
      </button>
    </div>
  );
}

function SessionRunner({ profile }: { profile: Profile }) {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const sessionState = useLiveQuery(async () => ({ loaded: true, session: sessionId ? await db.sessions.get(sessionId) : undefined }), [sessionId], { loaded: false, session: undefined });
  const items = (useLiveQuery(() => sessionId ? db.items.where("sessionId").equals(sessionId).sortBy("order") : Promise.resolve([] as PracticeItem[]), [sessionId]) ?? []) as PracticeItem[];
  const [elapsed, setElapsed] = useState(0);
  const [effort, setEffort] = useState(5);
  const [discomfortAfter, setDiscomfortAfter] = useState(0);
  const [notes, setNotes] = useState("");
  const [gateEvidence, setGateEvidence] = useState<GateEvidence[]>([]);
  const [finishing, setFinishing] = useState(false);

  const session = sessionState.session;
  const phase = session ? getPhase(session.strokeId, session.phaseId) : null;
  const steps = useMemo(() => session && phase ? buildSessionSteps(phase, session.duration, session.stageId, session.readiness) : [], [session, phase]);

  useEffect(() => {
    if (!session) return;
    setNotes(session.notes);
    setDiscomfortAfter(session.discomfortAfter ?? session.discomfortBefore);
    setEffort(session.effortRpe ?? 5);
    setGateEvidence(session.gateEvidence.length ? session.gateEvidence : phase?.gates.map((gate) => ({ gateId: gate.id, passed: false })) ?? []);
  }, [session?.id]);

  useEffect(() => {
    if (!session || session.status !== "active") return;
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [session?.id, session?.status, session?.startedAt]);

  useEffect(() => {
    if (!session) return;
    const save = () => void updateSession(session.id, { notes });
    const timer = window.setTimeout(save, 350);
    const visibility = () => { if (document.visibilityState === "hidden") save(); };
    document.addEventListener("visibilitychange", visibility);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", visibility); };
  }, [notes, session?.id]);

  if (!sessionState.loaded) return <LoadingScreen />;
  if (!session || !phase) return <NotFound />;
  if (session.status === "completed") return <SessionComplete session={session} />;

  const index = Math.min(session.currentStep, steps.length - 1);
  const step = steps[index];
  const StepIcon = practiceKindIcons[step.kind];
  const isLog = step.kind === "log";
  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");

  const move = async (next: number) => {
    if (items[index]) await updatePracticeItem(items[index].id, { completed: next > index });
    await updateSession(session.id, { currentStep: next, notes });
  };

  const toggleGate = (gateId: string) => {
    setGateEvidence((current) => current.map((gate) => gate.gateId === gateId ? { ...gate, passed: !gate.passed } : gate));
  };

  const finish = async () => {
    setFinishing(true);
    await completeSession(session, gateEvidence, effort, discomfortAfter, notes);
    await requestPersistentStorage().catch(() => false);
    setFinishing(false);
  };

  return (
    <main className="session-runner">
      <header className="session-header">
        <button className="icon-button" onClick={() => navigate("/skills")} aria-label="Close session"><X aria-hidden="true" /></button>
        <div><span>Step {index + 1} of {steps.length}</span><strong>{mins}:{secs}</strong></div>
        <span className="session-stroke">{getStroke(session.strokeId).shortLabel}</span>
      </header>
      <div className="session-progress"><span style={{ width: `${((index + 1) / steps.length) * 100}%` }} /></div>

      <section className="session-step">
        <span className="session-step__icon"><StepIcon aria-hidden="true" /></span>
        <p className="eyebrow">{step.eyebrow}</p>
        <h1>{step.title}</h1>
        <p className="session-step__instruction">{step.instruction}</p>
        <div className="dose-pill"><Clock3 aria-hidden="true" /> {step.dose}</div>

        {!isLog ? (
          <div className="session-detail">
            <p>{step.detail}</p>
            <details><summary>Why this matters <ChevronRight aria-hidden="true" /></summary><p>{phase.intent}</p></details>
            <details><summary>Easier option <ChevronRight aria-hidden="true" /></summary><p>{step.kind === "physical" ? phase.physical.regression : phase.drill.regression}</p></details>
            <div className="stop-note"><CircleAlert aria-hidden="true" /><span>{phase.physical.stopConditions}</span></div>
          </div>
        ) : (
          <div className="session-log-form">
            <label className="range-label"><span>Session effort <strong>{effort}/10</strong></span><input type="range" min="1" max="10" value={effort} onChange={(event) => setEffort(Number(event.target.value))} /></label>
            <label className="range-label"><span>Discomfort now <strong>{discomfortAfter}/10</strong></span><input type="range" min="0" max="10" value={discomfortAfter} onChange={(event) => setDiscomfortAfter(Number(event.target.value))} /></label>
            {discomfortAfter > 3 && <div className="safety-message safety-message--compact"><CircleAlert aria-hidden="true" /><div><strong>Do not progress the load.</strong><p>Use recovery and a gentler next session. Seek qualified care if symptoms are sharp, worsening, or persistent.</p></div></div>}
            <fieldset className="gate-list"><legend>Today’s evidence</legend>
              {phase.gates.map((gate) => {
                const checked = gateEvidence.find((item) => item.gateId === gate.id)?.passed ?? false;
                return <label key={gate.id} className={checked ? "gate-row is-passed" : "gate-row"}><input type="checkbox" checked={checked} onChange={() => toggleGate(gate.id)} /><span><small>{gate.category}</small>{gate.label}</span><Check aria-hidden="true" /></label>;
              })}
            </fieldset>
            <label className="notes-label">Notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="What felt clean? What broke down?" /></label>
          </div>
        )}
      </section>

      <footer className="session-footer">
        {index > 0 && <button className="secondary-button" onClick={() => move(index - 1)}>Back</button>}
        {isLog ? (
          <button className="primary-button" onClick={finish} disabled={finishing}><Check aria-hidden="true" /> {finishing ? "Saving…" : "Finish session"}</button>
        ) : (
          <button className="primary-button" onClick={() => move(index + 1)}><Check aria-hidden="true" /> Done · Next</button>
        )}
      </footer>
    </main>
  );
}

function SessionComplete({ session }: { session: PracticeSession }) {
  const phase = getPhase(session.strokeId, session.phaseId);
  const passed = session.gateEvidence.length >= 4 && session.gateEvidence.every((gate) => gate.passed) && (session.discomfortAfter ?? 10) <= 3;
  return (
    <main className="completion-page">
      <div className="completion-mark"><Check aria-hidden="true" /></div>
      <p className="eyebrow">Session complete</p>
      <h1>{passed ? "Evidence recorded." : "Practice recorded."}</h1>
      <p>{passed ? `${phase.cue} is ready. Repeat it on another day with baseline recovery to make it consistent.` : "The work still counts. Your recommendation stays here until every required gate is repeatable and safe."}</p>
      <div className="metric-pair">
        <div><span>Training load</span><strong>{session.load ?? (session.duration * (session.effortRpe ?? 0))}</strong><small>minutes × RPE</small></div>
        <div><span>Discomfort</span><strong>{session.discomfortAfter ?? 0}/10</strong><small>after session</small></div>
      </div>
      <div className="completion-actions">
        <Link className="primary-button primary-button--large" to="/progress">View progress <ChevronRight aria-hidden="true" /></Link>
        <Link className="text-button" to="/skills">Back to Skill</Link>
      </div>
    </main>
  );
}

function Progress() {
  const progress = useProgress();
  const sessions = useLiveQuery(() => db.sessions.where("status").equals("completed").reverse().sortBy("completedAt"), [], []);
  const totalLoad = sessions.reduce((sum, session) => sum + (session.load ?? 0), 0);
  const recent = [...sessions].sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? "")).slice(0, 8);
  const today = new Date().toISOString().slice(0, 10);
  const pendingRecovery = [...sessions]
    .filter((session) => !session.recovery && session.completedAt?.slice(0, 10) !== today)
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""))[0];
  const week = useMemo(() => Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - offset));
    const key = date.toISOString().slice(0, 10);
    const load = sessions.filter((session) => session.completedAt?.slice(0, 10) === key).reduce((sum, session) => sum + (session.load ?? 0), 0);
    return { key, label: new Intl.DateTimeFormat("en", { weekday: "narrow" }).format(date), load };
  }), [sessions]);
  const maxLoad = Math.max(1, ...week.map((day) => day.load));

  return (
    <div className="screen progress-screen">
      <h1 className="screen-title">Progress</h1>
      <p className="progress-legend"><strong>Ready</strong> one pass <span aria-hidden="true">·</span> <strong>Consistent</strong> repeat + baseline recovery</p>

      {pendingRecovery && <RecoveryCard session={pendingRecovery} />}

      <section className="metric-pair metric-pair--surface">
        <div><span>Sessions</span><strong>{sessions.length}</strong><small>completed</small></div>
        <div><span>Total load</span><strong>{totalLoad}</strong><small>minutes × RPE</small></div>
      </section>

      <section className="progress-section">
        <div className="section-heading"><h2>Stroke progress</h2><span>Skill / body</span></div>
        <div className="progress-strokes">
          {curriculum.map((stroke) => {
            const currentStage = currentStageForStroke(progress, stroke.id);
            const records = progress.filter((item) => item.strokeId === stroke.id && item.stageId === currentStage);
            const skill = records.filter((item) => item.status === "ready" || item.status === "consistent").length;
            const body = records.filter((item) => item.gateEvidence.some((gate) => gate.gateId === "body" && gate.passed)).length;
            const next = stroke.phases.find((phase) => statusFor(progress, stroke.id, phase.id, currentStage) !== "consistent") ?? stroke.phases[0];
            return (
              <Link to={`/skills/${stroke.id}`} className="progress-stroke-row" key={stroke.id}>
                <div><strong>{stroke.shortLabel}</strong><span>{stageLabel(stroke.id, currentStage)} · {next.cue}</span></div>
                <div className="progress-lines">
                  <span><i style={{ width: `${(skill / 7) * 100}%` }} /></span>
                  <span><i style={{ width: `${(body / 7) * 100}%` }} /></span>
                </div>
                <small>{skill}/7 · {body}/7</small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="progress-section">
        <div className="section-heading"><h2>Seven-day load</h2><span>Do not spike all variables</span></div>
        <div className="load-chart" aria-label="Training load for the last seven days">
          {week.map((day) => <div key={day.key}><span className="load-bar" style={{ height: `${Math.max(day.load ? 10 : 2, (day.load / maxLoad) * 100)}%` }}><small className="sr-only">{day.load} load units</small></span><label>{day.label}</label></div>)}
        </div>
        <p className="field-note">Increase session frequency, duration, or intensity one at a time.</p>
      </section>

      <section className="progress-section">
        <div className="section-heading"><h2>Recent sessions</h2><span>{recent.length ? "Newest first" : "No sessions yet"}</span></div>
        {recent.length ? <div className="history-list">{recent.map((session) => (
          <Link to={`/skills/${session.strokeId}/${session.phaseId}?stage=${session.stageId}`} key={session.id} className="history-row">
            <span className="history-date">{shortDate(session.completedAt ?? session.startedAt)}</span>
            <div><strong>{getPhase(session.strokeId, session.phaseId).cue}</strong><span>{getStroke(session.strokeId).shortLabel} · {session.duration} min · RPE {session.effortRpe}</span></div>
            <ChevronRight aria-hidden="true" />
          </Link>
        ))}</div> : <div className="empty-state"><Activity aria-hidden="true" /><p>Your first completed session will appear here.</p><Link to="/skills">Choose a stroke</Link></div>}
      </section>
    </div>
  );
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function DataSettings() {
  const navigate = useNavigate();
  const profile = useLiveQuery(() => db.profiles.get("primary"));
  const [mode, setMode] = useState<"merge" | "replace">("merge");
  const [message, setMessage] = useState("");
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches ?? false;

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(false));
    const handler = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPromptEvent); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const download = async () => {
    const data = await exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tennis-foundation-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Backup exported.");
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      await importData(raw, mode);
      setMessage(`Backup ${mode === "merge" ? "merged" : "restored"}.`);
    } catch {
      setMessage("That backup could not be validated. No data was changed.");
    } finally {
      event.target.value = "";
    }
  };

  const clear = async () => {
    if (!window.confirm("Clear all profile, progress, and session data on this device? Export a backup first if you may need it.")) return;
    await clearAllData();
    navigate("/onboarding", { replace: true });
  };

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="screen settings-screen">
      <ScreenHeader backTo="/skills" label="Data & app" />
      <section className="cue-hero cue-hero--compact">
        <p className="cue-meta">Local-first</p>
        <h1>Your work stays on this device.</h1>
        <p>No account, cloud sync, analytics, or external training service.</p>
      </section>

      <section className="settings-section">
        <div className="section-heading"><h2>Install</h2><span>{standalone ? "Installed" : "Optional"}</span></div>
        <p>Install for a full-screen experience and reliable offline access after the first load.</p>
        {standalone ? <div className="settings-status"><Check aria-hidden="true" /> Running as an installed app</div> : installPrompt ? <button className="secondary-button" onClick={install}><Download aria-hidden="true" /> Install app</button> : <div className="install-help"><strong>On iPhone or iPad</strong><span>Open Share, then choose “Add to Home Screen.”</span><strong>On Android</strong><span>Open the browser menu, then choose “Install app.”</span></div>}
        <div className="settings-status"><ShieldCheck aria-hidden="true" /> Persistent storage: {persisted === null ? "Checking…" : persisted ? "granted" : "requested after your first session"}</div>
      </section>

      <section className="settings-section">
        <div className="section-heading"><h2>Training defaults</h2><span>Saved locally</span></div>
        <div className="settings-summary"><span>Handedness</span><strong>{profile?.handedness ?? "—"}</strong><span>Session</span><strong>{profile?.preferredDuration ?? "—"} min</strong><span>Access</span><strong>{profile?.access ?? "—"}</strong></div>
      </section>

      <section className="settings-section">
        <div className="section-heading"><h2>Backup and restore</h2><span>JSON</span></div>
        <p>Browser data can be lost if site storage is cleared. Keep a portable backup.</p>
        <button className="secondary-button" onClick={download}><Download aria-hidden="true" /> Export backup</button>
        <div className="segmented-control">
          <button type="button" className={mode === "merge" ? "is-selected" : ""} onClick={() => setMode("merge")}>Merge</button>
          <button type="button" className={mode === "replace" ? "is-selected" : ""} onClick={() => setMode("replace")}>Replace</button>
        </div>
        <label className="file-button"><Upload aria-hidden="true" /> Import backup<input type="file" accept="application/json,.json" onChange={upload} /></label>
        {message && <p className="settings-message" role="status">{message}</p>}
      </section>

      <section className="settings-section settings-section--danger">
        <div className="section-heading"><h2>Reset</h2><span>This device</span></div>
        <button className="danger-button" onClick={clear}><Trash2 aria-hidden="true" /> Clear local data</button>
      </section>
    </div>
  );
}

function UpdateNotice() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });
  const activeSession = useLiveQuery(() => db.sessions.where("status").equals("active").first());
  const visible = needRefresh || offlineReady;
  if (!visible) return null;
  return (
    <aside className="update-notice" role="status">
      <div>{offlineReady ? <WifiOff aria-hidden="true" /> : <Sparkles aria-hidden="true" />}<span>{offlineReady ? "Ready offline." : activeSession ? "Update ready after this session." : "A fresh version is ready."}</span></div>
      {needRefresh && !activeSession && <button onClick={() => updateServiceWorker(true)}>Update</button>}
      <button className="icon-button" aria-label="Dismiss notice" onClick={() => { setNeedRefresh(false); setOfflineReady(false); }}><X aria-hidden="true" /></button>
    </aside>
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">Out of bounds</p>
      <h1>That page is not on this court.</h1>
      <Link className="primary-button" to="/skills">Return to Skill</Link>
    </main>
  );
}
