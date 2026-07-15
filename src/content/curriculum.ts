import { z } from "zod";
import type {
  GateCategory,
  MediaSequence,
  MotionCue,
  PhaseId,
  PhaseLesson,
  StageId,
  StageVariant,
  StrokeCurriculum,
  StrokeId,
} from "../types";

export const CONTENT_VERSION = 1;

export const stages: Array<{ id: StageId; label: string; serveLabel: string; description: string }> = [
  { id: "shape", label: "Shape", serveLabel: "Motion", description: "Build a balanced, repeatable movement." },
  { id: "contact", label: "Contact", serveLabel: "Contact", description: "Organize the body around a clean strike." },
  { id: "movement", label: "Movement", serveLabel: "Distance & placement", description: "Keep the stroke while the feet solve the ball." },
  { id: "integration", label: "Point play", serveLabel: "Serve +1", description: "Use the skill inside a complete point." },
];

const keyframes: Record<StrokeId, string[]> = {
  forehand: ["ready", "read", "split", "turn", "move", "space", "strike", "recover"],
  backhand: ["ready", "read", "split", "turn", "move", "space", "strike", "recover"],
  serve: ["ready", "set", "start", "toss", "coil", "drive", "strike", "recover"],
};

const motionCues: Record<StrokeId, Record<string, MotionCue>> = {
  forehand: {
    read: { icon: "directional", anchor: "top-right", rotation: 0, mirrorWithHandedness: true, label: "Follow the incoming ball toward the forehand side" },
    split: { icon: "directional", anchor: "center-right", rotation: 90, mirrorWithHandedness: false, label: "Lower into a balanced split-step landing" },
    turn: { icon: "rotation", anchor: "center-right", rotation: 0, mirrorWithHandedness: true, label: "Rotate the shoulders and racket together" },
    move: { icon: "directional", anchor: "bottom-right", rotation: 0, mirrorWithHandedness: true, label: "Move laterally toward the forehand contact area" },
    space: { icon: "separation", anchor: "center-right", rotation: 0, mirrorWithHandedness: false, label: "Create horizontal space between the body and racket" },
    strike: { icon: "directional", anchor: "center-right", rotation: -45, mirrorWithHandedness: true, label: "Swing forward and upward through contact" },
    recover: { icon: "directional", anchor: "bottom-right", rotation: 180, mirrorWithHandedness: true, label: "Push laterally back toward recovery position" },
  },
  backhand: {
    read: { icon: "directional", anchor: "top-left", rotation: 180, mirrorWithHandedness: true, label: "Follow the incoming ball toward the backhand side" },
    split: { icon: "directional", anchor: "center-left", rotation: 90, mirrorWithHandedness: false, label: "Lower into a balanced split-step landing" },
    turn: { icon: "rotation", anchor: "center-left", rotation: 0, mirrorWithHandedness: true, label: "Rotate both shoulders while the hands stay connected" },
    move: { icon: "directional", anchor: "bottom-left", rotation: 180, mirrorWithHandedness: true, label: "Move laterally toward the backhand contact area" },
    space: { icon: "separation", anchor: "center-left", rotation: 0, mirrorWithHandedness: false, label: "Create horizontal space for both arms" },
    strike: { icon: "directional", anchor: "center-left", rotation: -135, mirrorWithHandedness: true, label: "Drive the racket forward and upward through contact" },
    recover: { icon: "directional", anchor: "bottom-left", rotation: 0, mirrorWithHandedness: true, label: "Push laterally back toward recovery position" },
  },
  serve: {
    set: { icon: "separation", anchor: "bottom-right", rotation: 0, mirrorWithHandedness: false, label: "Set the feet into a stable platform" },
    start: { icon: "directional", anchor: "center-right", rotation: -45, mirrorWithHandedness: true, label: "Begin both arms together in a calm upward path" },
    toss: { icon: "directional", anchor: "center-right", rotation: -90, mirrorWithHandedness: false, label: "Lift the tossing arm and ball upward" },
    coil: { icon: "rotation", anchor: "center-right", rotation: 0, mirrorWithHandedness: true, label: "Coil the shoulders around a tall spine" },
    drive: { icon: "directional", anchor: "center-right", rotation: -90, mirrorWithHandedness: false, label: "Drive upward from the legs through the racket" },
    strike: { icon: "directional", anchor: "top-right", rotation: -60, mirrorWithHandedness: true, label: "Reach upward and slightly forward through contact" },
    recover: { icon: "directional", anchor: "bottom-right", rotation: 90, mirrorWithHandedness: false, label: "Land downward into a balanced recovery" },
  },
};

const mediaFor = (
  strokeId: StrokeId,
  index: number,
  phaseId: PhaseId,
  beforeCaption: string,
  afterCaption: string,
): MediaSequence => ({
  id: `${strokeId}-${phaseId}`,
  mirrorSafe: true,
  frames: [
    {
      id: `${strokeId}-${phaseId}-before`,
      src: `/media/${strokeId}/${String(index).padStart(2, "0")}-${keyframes[strokeId][index]}.webp`,
      width: 1024,
      height: 768,
      caption: beforeCaption,
      alt: beforeCaption,
    },
    {
      id: `${strokeId}-${phaseId}-after`,
      src: `/media/${strokeId}/${String(index + 1).padStart(2, "0")}-${keyframes[strokeId][index + 1]}.webp`,
      width: 1024,
      height: 768,
      caption: afterCaption,
      alt: afterCaption,
    },
  ],
  motion: motionCues[strokeId][phaseId],
});

const stageVariants = (shape: string, contact: string, movement: string, integration: string): Record<StageId, StageVariant> => ({
  shape: { focus: shape, benchmark: "Complete five slow repetitions with the same finish and no loss of balance.", target: "5 controlled repetitions" },
  contact: { focus: contact, benchmark: "Meet the phase gate on at least 7 of 10 comfortable feeds or attempts.", target: "7 of 10 organized contacts" },
  movement: { focus: movement, benchmark: "Solve a central and a moderately wide ball, then recover with normal posture.", target: "2 positions, balanced recovery" },
  integration: { focus: integration, benchmark: "Keep the cue during a short scored game without technique collapsing under pressure.", target: "1 conditioned game" },
});

const gateSet = (technique: string, footwork: string, body: string) => [
  { id: "technique", category: "technique" as GateCategory, label: technique, required: true },
  { id: "footwork", category: "footwork" as GateCategory, label: footwork, required: true },
  { id: "body", category: "body" as GateCategory, label: body, required: true },
  { id: "safety", category: "safety" as GateCategory, label: "No sharp pain, altered movement, or worsening symptoms", required: true },
];

const groundPhysical = (title: string, purpose: string, dosage: string, regression: string, progression: string) => ({
  title,
  purpose,
  dosage,
  rest: "30–45 seconds between sets",
  effortCeiling: "Finish with 2–3 clean repetitions in reserve",
  regression,
  progression,
  stopConditions: "Stop for sharp joint pain, swelling, limping, numbness, or movement that becomes less controlled.",
});

const forehand: StrokeCurriculum = {
  id: "forehand",
  label: "Forehand",
  shortLabel: "Forehand",
  description: "Create time with your eyes and feet, then swing from a balanced base.",
  phases: [
    {
      id: "read",
      label: "Read",
      cue: "Track the bounce",
      intent: "Recognize direction, depth, speed, and height early enough that the feet can solve the ball.",
      do: ["Watch the opponent's racket through contact.", "Say “bounce” as the ball lands and “hit” at contact.", "Choose short, neutral, deep, or wide before starting the swing."],
      feel: ["Eyes quiet while the body stays available.", "A decision before a rush."],
      feet: ["Stay in an athletic ready position until the opponent commits.", "Let the first push follow the ball read, not a guess."],
      body: ["Head remains relatively still.", "Soft knees and hips keep either direction available."],
      commonErrors: [{ error: "Watching the opponent instead of the ball after contact", correction: "Track the ball to the bounce with a spoken cue." }, { error: "Guessing and leaning early", correction: "Keep weight centered until direction is clear." }],
      drill: { title: "Bounce–hit call", setup: "Partner hand-feeds forehands with varied depth.", dose: "2 × 8 feeds", regression: "Use slow self-drops.", progression: "Mix short and deep feeds without warning." },
      physical: groundPhysical("Quiet-head balance", "Keep vision stable while the body prepares to move.", "2 × 20 seconds single-leg balance each side", "Use fingertip support on a fence.", "Add slow head turns without losing balance."),
      gates: gateSet("Tracks the ball through the bounce", "First movement follows the read", "Maintains a quiet head and balanced posture"),
      stageVariants: stageVariants("Name direction and bounce before swinging.", "Keep visual tracking through clean contact.", "Read short/deep before choosing step size.", "Recognize the ball early during cooperative points."),
      media: mediaFor("forehand", 0, "read", "Balanced ready position before the opponent strikes.", "Eyes identify the forehand ball while the racket stays organized."),
    },
    {
      id: "split",
      label: "Split",
      cue: "Land on contact",
      intent: "Reload the legs as the opponent strikes so the first step can go in either direction.",
      do: ["Begin a small hop just before opponent contact.", "Land as the ball leaves the strings.", "Keep the landing quiet, wide, and springy."],
      feel: ["A small rebound, never a high jump.", "Heels light without forcing them upward."],
      feet: ["Feet land slightly wider than shoulders.", "Push from the foot opposite the direction of travel."],
      body: ["Knees track with toes.", "Chest stays tall enough to see the ball."],
      commonErrors: [{ error: "Splitting after the ball is already travelling", correction: "Time the hop to the opponent's forward swing." }, { error: "Jumping too high", correction: "Make the landing almost silent." }],
      drill: { title: "Release split", setup: "Partner points or releases a ball left or right.", dose: "2 × 6 reactions", regression: "Step into ready position without hopping.", progression: "Add one explosive first step." },
      physical: groundPhysical("Low pogo", "Build ankle stiffness for repeated split steps.", "2 × 10 gentle contacts", "Use two-foot calf raises.", "Add forward–back line hops."),
      gates: gateSet("Split is timed to contact", "First step leaves immediately after landing", "Landing stays quiet and pain-free"),
      stageVariants: stageVariants("Find the timing without a ball.", "Split before every feed.", "Connect split to the correct first step.", "Keep the split during live rally scoring."),
      media: mediaFor("forehand", 1, "split", "The ball has been read and the body stays available.", "A small, wide split landing reloads both legs."),
    },
    {
      id: "turn",
      label: "Turn",
      cue: "Turn early",
      intent: "Prepare the shoulders before the bounce so movement creates spacing instead of a rushed backswing.",
      do: ["Turn shoulders and hips as one unit.", "Keep the non-dominant hand on the throat briefly.", "Use a compact racket preparation while moving."],
      feel: ["Front shoulder points toward the incoming ball.", "The arms stay connected to the torso."],
      feet: ["Turn immediately after the split.", "Let the outside foot pivot so the hips can rotate without twisting the knee."],
      body: ["Thoracic rotation supplies the turn.", "Avoid forcing rotation through the lower back."],
      commonErrors: [{ error: "Running first and preparing at the bounce", correction: "Show the side of the shirt before the ball lands." }, { error: "Pulling the racket back with the arm", correction: "Move the chest and both hands together." }],
      drill: { title: "Turn before bounce", setup: "Partner hand-feeds from the service line.", dose: "3 × 6 feeds", regression: "Shadow turn on a spoken cue.", progression: "Alternate forehand and backhand feeds." },
      physical: groundPhysical("Open-book rotation", "Create comfortable upper-back rotation without lumbar strain.", "2 × 6 slow repetitions each side", "Shorten the range.", "Perform half-kneeling with controlled breathing."),
      gates: gateSet("Shoulders turn before the bounce", "Outside foot pivots without knee collapse", "Rotation is comfortable through upper back"),
      stageVariants: stageVariants("Connect both hands to the unit turn.", "Arrive prepared before a self-drop lands.", "Turn while covering two to three metres.", "Keep early preparation under a four-ball point constraint."),
      media: mediaFor("forehand", 2, "turn", "The split landing leaves both directions available.", "Shoulders and racket prepare together before the bounce."),
    },
    {
      id: "move",
      label: "Move",
      cue: "Go fast, arrive slow",
      intent: "Cover distance with decisive steps, then reduce speed before contact.",
      do: ["Use crossover steps for distance.", "Shorten the final two to four steps.", "Keep the racket prepared while travelling."],
      feel: ["Fast to the area, calm at the ball.", "The last step organizes rather than rescues."],
      feet: ["Drop-step before a deep or wide ball.", "Use shuffle only for short adjustment and recovery distances."],
      body: ["Hips remain low enough to brake smoothly.", "Torso avoids leaning outside the base."],
      commonErrors: [{ error: "Shuffling across a long distance", correction: "Turn the hips and crossover." }, { error: "One large final lunge", correction: "Arrive earlier and add three small adjustment steps." }],
      drill: { title: "Cone arrive", setup: "Start centrally, split, move to a contact cone, and shadow swing.", dose: "2 × 5 each direction", regression: "Walk the pattern.", progression: "React to a random left/right cue." },
      physical: groundPhysical("Acceleration and stick", "Build first-step speed and controlled braking.", "4 × 3 m accelerations with a balanced stop", "Use two walking steps and stop.", "Add a shadow swing after the stop."),
      gates: gateSet("Racket remains prepared while moving", "Large steps become small adjustment steps", "Stops with knee tracking and stable trunk"),
      stageVariants: stageVariants("Rehearse big-to-small steps.", "Arrive before a comfortable feed bounces twice.", "Solve central and wide feeds with the same cue.", "Move and recover during a crosscourt game."),
      media: mediaFor("forehand", 3, "move", "The unit turn prepares the forehand early.", "Crossover movement covers distance while posture stays organized."),
    },
    {
      id: "space",
      label: "Space",
      cue: "Make room",
      intent: "Place the ball beside and in front of the body so the arm can swing freely.",
      do: ["Use adjustment steps around the expected bounce.", "Keep the hitting elbow away from the ribs.", "Select neutral stance with time and semi-open stance under pace."],
      feel: ["The arm has room to extend.", "Balance is established before acceleration."],
      feet: ["For a right-hander, load the right leg in semi-open stance.", "Step forward with the opposite leg when the ball is short and comfortable."],
      body: ["Outside hip accepts load without the knee collapsing inward.", "Pelvis stays level enough for a clean swing path."],
      commonErrors: [{ error: "Running directly into the ball", correction: "Circle outside the bounce and preserve arm space." }, { error: "Reaching and falling sideways", correction: "Use one more adjustment step before loading." }],
      drill: { title: "Contact window", setup: "Mark a safe contact area with a cone and receive slow feeds.", dose: "3 × 6 feeds", regression: "Self-drop beside the front hip.", progression: "Alternate neutral and semi-open stance." },
      physical: groundPhysical("Split-squat hold", "Build one-leg control for spacing and loading.", "2 × 20 seconds each side", "Reduce depth or use support.", "Add five controlled pulses."),
      gates: gateSet("Contact is beside and in front", "Uses adjustment steps instead of a final lunge", "Outside hip and knee stay controlled"),
      stageVariants: stageVariants("Find the contact window from a self-drop.", "Make 7 of 10 feeds without crowding.", "Choose stance based on time and width.", "Preserve spacing when the feed pattern is unknown."),
      media: mediaFor("forehand", 4, "space", "Movement gets the body near the bounce.", "Small adjustment steps create a free contact window."),
    },
    {
      id: "strike",
      label: "Strike",
      cue: "Swing through",
      intent: "Send the racket forward and moderately upward through a clean contact at controllable speed.",
      do: ["Let the racket fall below contact height.", "Accelerate forward and upward at 60–70% effort.", "Finish around the opposite shoulder while staying balanced."],
      feel: ["Loose grip before contact, firmer only around impact.", "Extension toward the target before the wrap."],
      feet: ["Push from the loaded leg without jumping unnecessarily.", "Keep the base until contact is complete."],
      body: ["Legs and trunk begin the acceleration.", "Head remains quiet as the chest rotates."],
      commonErrors: [{ error: "Brushing only upward", correction: "Send the strings forward through the target window." }, { error: "Swinging with the arm alone", correction: "Begin from the ground and turn the torso." }],
      drill: { title: "Three-quarter crosscourt", setup: "Cooperative feed to a large crosscourt target.", dose: "3 × 10 balls", regression: "Use a green ball from the service line.", progression: "Alternate height while keeping depth." },
      physical: groundPhysical("Pallof press", "Control trunk rotation while force transfers to the racket.", "2 × 8 each side", "Use a lighter band.", "Add a slow step away from the anchor."),
      gates: gateSet("Contact is clean at moderate speed", "Base stays stable through contact", "Trunk transfers force without back discomfort"),
      stageVariants: stageVariants("Shadow a low-to-forward swing path.", "Direct 7 of 10 feeds crosscourt.", "Keep the swing while moving to a moderate ball.", "Use the forehand inside a serve/return plus-one pattern."),
      media: mediaFor("forehand", 5, "strike", "Spacing and leg load organize the contact window.", "The racket travels forward and upward through contact."),
    },
    {
      id: "recover",
      label: "Recover",
      cue: "Reset before the reply",
      intent: "Complete the stroke by regaining posture, court position, and the next split step.",
      do: ["Recover from the outside leg after a wide ball.", "Crossover for distance, then shuffle for the final correction.", "Face the opponent and split again."],
      feel: ["The finish flows into the first recovery step.", "Ready before admiring the shot."],
      feet: ["Push back toward the court from the outside leg.", "Recover according to opponent position, not automatically to the centre mark."],
      body: ["Regain upright athletic posture.", "Avoid twisting the knee while changing direction."],
      commonErrors: [{ error: "Stopping after contact", correction: "Make recovery part of every repetition." }, { error: "Crossing feet during the final small correction", correction: "Crossover first, then finish with shuffle steps." }],
      drill: { title: "Hit–recover–split", setup: "Feed one wide forehand, then catch the next ball at the recovery point.", dose: "2 × 6 each side", regression: "Shadow the sequence.", progression: "Feed a live second ball." },
      physical: groundPhysical("Lateral push and stick", "Build outside-leg force for returning to court.", "2 × 5 controlled pushes each side", "Use a shallow side step.", "Add a low lateral bound."),
      gates: gateSet("Finishes in a position that permits recovery", "Uses crossover then adjustment steps", "Outside leg pushes without pain or collapse"),
      stageVariants: stageVariants("Attach one recovery step to every shadow swing.", "Return to ready after every feed.", "Recover from central and wide contacts.", "Split before the opponent's next contact in live points."),
      media: mediaFor("forehand", 6, "recover", "The forehand strike finishes from a stable base.", "The outside leg starts recovery as the racket completes its path."),
    },
  ],
};

const backhand: StrokeCurriculum = {
  id: "backhand",
  label: "Two-handed backhand",
  shortLabel: "Backhand",
  description: "Move both hands and the torso as one system, then let the top hand drive through contact.",
  phases: [
    {
      id: "read", label: "Read", cue: "Read with both hands", intent: "Recognize the backhand early while both hands keep the racket stable and ready.",
      do: ["Track opponent contact and ball flight.", "Keep both hands connected during recognition.", "Call the bounce before the ball reaches the hitting zone."],
      feel: ["The racket stays quiet in front.", "Eyes decide before the shoulders turn."],
      feet: ["Stay centered until direction is known.", "First push follows the read."],
      body: ["Head stays level.", "Soft hips and knees leave both sides available."],
      commonErrors: [{ error: "Changing grip after the bounce", correction: "Use the non-dominant hand to organize the grip while reading." }, { error: "Backing away upright", correction: "Stay athletic and move around the bounce." }],
      drill: { title: "Backhand call", setup: "Partner alternates forehand and backhand feeds.", dose: "2 × 10 calls", regression: "Point to the side without swinging.", progression: "Add short/deep recognition." },
      physical: groundPhysical("Quiet-head balance", "Stabilize vision before two-handed movement.", "2 × 20 seconds each side", "Use light support.", "Add slow racket reaches."),
      gates: gateSet("Recognizes the backhand before bounce", "Moves only after direction is clear", "Maintains stable head and posture"),
      stageVariants: stageVariants("Name the side before turning.", "Track through 7 of 10 clean contacts.", "Read width and depth before choosing steps.", "Keep the read during mixed live feeds."),
      media: mediaFor("backhand", 0, "read", "Both hands support a balanced ready position.", "The eyes identify a backhand while the racket remains in front."),
    },
    {
      id: "split", label: "Split", cue: "Land ready", intent: "Time a quiet split so the first backhand step can begin without delay.",
      do: ["Begin the hop before opponent contact.", "Land as the ball leaves the strings.", "Keep both hands relaxed on the racket."],
      feel: ["Small spring under both feet.", "Upper body calm above active legs."],
      feet: ["Land slightly wider than shoulders.", "Push with the foot opposite the backhand direction."],
      body: ["Knees follow toes.", "Chest stays high enough to track the ball."],
      commonErrors: [{ error: "Landing narrow", correction: "Let the feet separate slightly in the air." }, { error: "Hands dropping during the split", correction: "Keep the racket head in the visual field." }],
      drill: { title: "Split to backhand", setup: "Partner releases a ball toward the backhand side.", dose: "2 × 6", regression: "Use a step-out instead of a hop.", progression: "Add crossover and recovery." },
      physical: groundPhysical("Calf raise", "Build ankle capacity for repeated split steps.", "2 × 12 controlled repetitions", "Use both legs.", "Use alternating single-leg raises."),
      gates: gateSet("Split matches opponent contact", "First push is immediate and directional", "Landing is quiet and comfortable"),
      stageVariants: stageVariants("Rehearse timing without a ball.", "Split before every controlled feed.", "Connect split, first step, and turn.", "Preserve timing under short scoring."),
      media: mediaFor("backhand", 1, "split", "The backhand direction is recognized early.", "A quiet split reloads the legs while both hands stay ready."),
    },
    {
      id: "turn", label: "Turn", cue: "Show your shoulder", intent: "Turn both shoulders with the hands connected so preparation finishes before the bounce.",
      do: ["Move the front shoulder under the chin.", "Keep both hands connected to the torso.", "Prepare compactly while moving."],
      feel: ["The upper back turns as one piece.", "Top hand is ready to drive."],
      feet: ["Pivot the outside foot after the split.", "Keep space for a neutral step when time allows."],
      body: ["Turn through hips and thoracic spine.", "Do not pull the racket back independently with the arms."],
      commonErrors: [{ error: "Waiting front-on", correction: "Show the back of the front shoulder before the bounce." }, { error: "Bottom arm yanking the racket", correction: "Let the chest carry both hands into position." }],
      drill: { title: "Shoulder-under-chin", setup: "Shadow then receive slow hand feeds.", dose: "3 × 6", regression: "Pause at the prepared position.", progression: "Alternate directions without warning." },
      physical: groundPhysical("Quadruped rotation", "Build upper-back rotation while the trunk stays controlled.", "2 × 6 each side", "Reduce range.", "Add a brief end-range pause."),
      gates: gateSet("Both hands and shoulders turn together", "Outside foot pivots safely", "Turn is felt in upper back, not forced through lumbar spine"),
      stageVariants: stageVariants("Connect hands to the unit turn.", "Prepare before a self-drop bounces.", "Turn while covering a moderate distance.", "Keep early preparation through mixed rallies."),
      media: mediaFor("backhand", 2, "turn", "The split leaves the body springy and square.", "Both shoulders turn while the hands remain connected."),
    },
    {
      id: "move", label: "Move", cue: "Move behind it", intent: "Travel behind the bounce so contact can happen in front rather than beside the body.",
      do: ["Use crossover steps for distance.", "Move with the racket already prepared.", "Shorten the final steps before loading."],
      feel: ["Body arrives behind the ball line.", "Feet become quieter near contact."],
      feet: ["Drop-step for deep balls.", "Establish the outside left leg on a wide backhand for a right-hander."],
      body: ["Hips absorb braking.", "Torso stays organized instead of reaching."],
      commonErrors: [{ error: "Running beside the bounce", correction: "Aim the sternum behind the future contact line." }, { error: "Crossing on the final step", correction: "Finish with small adjustment steps." }],
      drill: { title: "Behind-the-ball cone", setup: "Move around a cone placed behind the contact point.", dose: "2 × 5 each side", regression: "Walk and shadow.", progression: "React to central or wide feed." },
      physical: groundPhysical("Step-down control", "Build braking strength for arrival.", "2 × 6 each side", "Use a lower step or sit-to-stand.", "Add a slow knee drive after standing."),
      gates: gateSet("Arrives behind the contact line", "Large travel steps become small setup steps", "Brakes with stable knee and hip"),
      stageVariants: stageVariants("Walk the movement pathway.", "Arrive before a comfortable feed.", "Solve deep and wide feeds.", "Move and recover through a backhand crosscourt game."),
      media: mediaFor("backhand", 3, "move", "The two-handed unit turn is complete early.", "Crossover steps move the body behind the expected contact."),
    },
    {
      id: "space", label: "Space", cue: "Keep room", intent: "Create enough distance for both arms to extend while the ball remains in front.",
      do: ["Use the last steps to refine lateral distance.", "Keep elbows comfortably away from the torso.", "Step with the front right foot when time allows."],
      feel: ["Top arm can extend through contact.", "Front shoulder stays calm rather than lifting."],
      feet: ["Prefer neutral stance for comfortable balls.", "Use semi-open stance only when pace or width removes time."],
      body: ["Pelvis remains stable under the turn.", "Avoid crowding that forces the spine upright."],
      commonErrors: [{ error: "Standing too close to the bounce", correction: "Add an outside adjustment step before stepping in." }, { error: "Contact beside the body", correction: "Place the front foot early enough to meet the ball ahead." }],
      drill: { title: "Two-hand contact window", setup: "Feed to a marked strike zone in front of the lead hip.", dose: "3 × 6", regression: "Top-hand-only self-drop.", progression: "Alternate neutral and semi-open stance." },
      physical: groundPhysical("Lateral lunge", "Build adductor and hip control for backhand spacing.", "2 × 6 shallow repetitions each side", "Use a supported weight shift.", "Add a slow return push."),
      gates: gateSet("Both arms have room at contact", "Final steps create rather than lose spacing", "Pelvis and knee remain controlled"),
      stageVariants: stageVariants("Find space with a self-drop.", "Make 7 of 10 feeds without crowding.", "Choose stance based on time.", "Preserve spacing during unknown feeds."),
      media: mediaFor("backhand", 4, "space", "Movement places the body behind the ball line.", "Small steps set the ball in front with room for both arms."),
    },
    {
      id: "strike", label: "Strike", cue: "Drive together", intent: "Use legs, trunk, and the top hand to send the racket through the contact zone.",
      do: ["Let the racket fall below the ball.", "Drive forward with the non-dominant top hand.", "Extend through contact before wrapping around."],
      feel: ["Both arms move as a connected unit.", "Top hand supplies acceleration; bottom hand guides."],
      feet: ["Push from the loaded leg into a stable base.", "Avoid lifting out of the stance before contact."],
      body: ["Hips and trunk rotate smoothly.", "Head remains quiet while the front shoulder stays down."],
      commonErrors: [{ error: "Pulling with the bottom arm", correction: "Hit a few top-hand forehands to learn the driving hand." }, { error: "Straightening upward at contact", correction: "Keep the eye line level through the strike." }],
      drill: { title: "Top-hand then two", setup: "Hit one top-hand-only ball, then two normal backhands.", dose: "3 rounds of 6", regression: "Use service-box feeds.", progression: "Direct crosscourt and deep middle." },
      physical: groundPhysical("Half-kneeling cable press", "Coordinate trunk control with two-handed force.", "2 × 8 each side", "Use a light band.", "Add a small controlled rotation."),
      gates: gateSet("Top hand drives through clean contact", "Base stays stable until contact", "Trunk rotates without back discomfort"),
      stageVariants: stageVariants("Connect top-hand drive to the finish.", "Direct 7 of 10 feeds crosscourt.", "Keep the strike on a moderately wide feed.", "Use the backhand in return plus-one patterns."),
      media: mediaFor("backhand", 5, "strike", "Balanced spacing prepares a contact in front.", "Both hands drive the racket forward and upward through the ball."),
    },
    {
      id: "recover", label: "Recover", cue: "Reset together", intent: "Finish balanced, return the racket to both hands, and arrive ready for the next ball.",
      do: ["Regain both hands on the ready position quickly.", "Push from the outside leg after a wide backhand.", "Crossover for distance, shuffle for the last correction, then split."],
      feel: ["The finish flows directly into recovery.", "Racket returns to the center before the next bounce."],
      feet: ["Recover based on the ball you sent and opponent position.", "Turn the hips for longer distances."],
      body: ["Restore upright athletic posture.", "Keep knee and toes aligned during the push-off."],
      commonErrors: [{ error: "Remaining turned after the finish", correction: "Return the chest and racket toward the opponent while recovering." }, { error: "Shuffling a long distance", correction: "Use an early crossover step." }],
      drill: { title: "Backhand plus recovery", setup: "Feed wide, then place the next catch target at recovery position.", dose: "2 × 6", regression: "Shadow only.", progression: "Play a live second ball." },
      physical: groundPhysical("Lateral push", "Build outside-leg return force.", "2 × 5 each side", "Use a short side step.", "Add a low bound with a controlled stick."),
      gates: gateSet("Racket and posture reset promptly", "Recovery uses efficient crossover and shuffle", "Push-off is controlled and pain-free"),
      stageVariants: stageVariants("Add one recovery step to every shadow swing.", "Return to ready after each feed.", "Recover from central and wide contacts.", "Split again before the next live ball."),
      media: mediaFor("backhand", 6, "recover", "The two-handed strike finishes from a stable base.", "Both hands return the racket to ready as the feet recover."),
    },
  ],
};

const serve: StrokeCurriculum = {
  id: "serve",
  label: "Serve",
  shortLabel: "Serve",
  description: "Build a simple continental-grip motion that reaches upward without forcing the shoulder or lower back.",
  phases: [
    {
      id: "set", label: "Set", cue: "Build the base", intent: "Start from a repeatable platform stance, continental grip, clear target, and relaxed posture.",
      do: ["Hold a continental grip like a hammer.", "Keep the feet separated in a platform stance.", "Choose one generous target before starting."],
      feel: ["Hands relaxed in front.", "Weight balanced between both feet."],
      feet: ["Front foot angles toward the opposite net post.", "Back foot stays roughly parallel to the baseline."],
      body: ["Spine remains tall and neutral.", "Shoulders and jaw stay relaxed."],
      commonErrors: [{ error: "Forehand grip", correction: "Place the index knuckle and heel pad on the continental bevel." }, { error: "Feet moving before the motion is stable", correction: "Keep a fixed platform base." }],
      drill: { title: "Grip and target set", setup: "Set up behind the baseline without hitting.", dose: "2 × 8 setups", regression: "Practise the grip close to the net.", progression: "Add a smooth shadow start." },
      physical: groundPhysical("Overhead reach", "Check comfortable shoulder elevation without arching the back.", "2 × 6 wall reaches", "Reach only to a pain-free height.", "Add a light serratus wall slide."),
      gates: gateSet("Continental grip and platform stance are repeatable", "Feet remain stable through setup", "Overhead reach is comfortable without back arch"),
      stageVariants: stageVariants("Repeat grip, stance, and target.", "Return to the same base before each serve.", "Adjust court position without changing the base.", "Use the same ritual under score pressure."),
      media: mediaFor("serve", 0, "set", "A relaxed pre-serve posture behind the baseline.", "Platform stance, continental grip, and target create a repeatable base."),
    },
    {
      id: "start", label: "Start", cue: "Start together", intent: "Begin the tossing arm, racket arm, and weight shift in one calm rhythm.",
      do: ["Let both hands move away from the body together.", "Shift weight smoothly rather than rocking abruptly.", "Keep the tempo slower than the eventual strike."],
      feel: ["One motion, not separate parts.", "Loose hands and an unhurried beginning."],
      feet: ["Pressure moves gently toward the back foot, then forward.", "Feet stay planted in platform stance."],
      body: ["Chest begins to turn away from the court.", "No forced knee bend or lumbar arch."],
      commonErrors: [{ error: "Toss arm races ahead", correction: "Move both hands together for the first foot of travel." }, { error: "Abrupt rocking", correction: "Count a slow one-two rhythm." }],
      drill: { title: "Together start", setup: "Shadow only from the platform stance.", dose: "3 × 6", regression: "Stop when hands reach waist height.", progression: "Continue into a catchable toss." },
      physical: groundPhysical("Weight-shift split stance", "Build controlled pressure transfer without losing posture.", "2 × 8 slow shifts", "Use a shorter stance.", "Add a light overhead reach."),
      gates: gateSet("Both arms begin in one rhythm", "Weight shifts without foot movement", "Posture stays tall and relaxed"),
      stageVariants: stageVariants("Build a repeatable count.", "Start smoothly before every toss.", "Preserve rhythm from different baseline positions.", "Use the routine before serve plus-one points."),
      media: mediaFor("serve", 1, "start", "The serve begins from a stable, relaxed base.", "Both arms and the weight shift begin together."),
    },
    {
      id: "toss", label: "Toss", cue: "Lift the toss", intent: "Place the ball consistently at a height and position that allows full reach without rushing.",
      do: ["Lift with a mostly straight tossing arm.", "Release from the fingertips rather than flicking the wrist.", "Place the ball slightly in front and a little to the hitting-arm side."],
      feel: ["The ball is placed, not thrown.", "Head looks up while the body remains calm."],
      feet: ["Platform base remains still during toss practice.", "Weight begins moving toward the court only after the toss is placed."],
      body: ["Toss shoulder rises naturally.", "Avoid leaning or chasing a poor toss."],
      commonErrors: [{ error: "Toss behind the head", correction: "Release slightly earlier and in front of the baseline." }, { error: "Wristy toss", correction: "Hold the ball in fingertips and lift from the shoulder." }],
      drill: { title: "Toss and catch", setup: "Toss from the service stance and catch at full reach without swinging.", dose: "3 × 8", regression: "Toss while seated or against a fence guide.", progression: "Let accurate tosses bounce just inside the baseline." },
      physical: groundPhysical("Toss-arm wall slide", "Build overhead range with rib control.", "2 × 8 slow slides", "Shorten the range.", "Add a small lift-off at the top."),
      gates: gateSet("Toss can be caught at full reach", "Base remains stable during release", "Shoulder rises without pinching or back extension"),
      stageVariants: stageVariants("Place eight catchable tosses.", "Pair a stable toss with continental-grip contact.", "Place the toss while aiming to two service targets.", "Keep toss quality under a second-serve score."),
      media: mediaFor("serve", 2, "toss", "The arms begin together from a stable platform.", "The tossing arm lifts smoothly and places the ball in front."),
    },
    {
      id: "coil", label: "Coil", cue: "Coil, don't arch", intent: "Create shoulder turn and tilt while preserving a comfortable spine and relaxed racket arm.",
      do: ["Turn the chest partially away from court.", "Let the tossing shoulder rise above the hitting shoulder.", "Allow a modest knee bend while the racket prepares."],
      feel: ["Upper body winds around a tall spine.", "Racket arm stays loose enough for the drop to emerge later."],
      feet: ["Pressure remains through both feet.", "Knees track with toes instead of collapsing inward."],
      body: ["Use thoracic rotation and shoulder tilt.", "Do not manufacture range by compressing the lower back."],
      commonErrors: [{ error: "Exaggerated back arch", correction: "Keep ribs stacked over pelvis and reduce toss height if needed." }, { error: "Forcing the racket down the back", correction: "Let the elbow bend naturally and keep the shoulder relaxed." }],
      drill: { title: "Trophy pause", setup: "Move slowly to a comfortable trophy position and pause.", dose: "2 × 6", regression: "No racket; use an overhead throwing pose.", progression: "Flow through without a pause." },
      physical: groundPhysical("Half-kneeling thoracic turn", "Separate upper-back rotation from lower-back extension.", "2 × 6 each side", "Reduce rotation.", "Add a light band pull-apart."),
      gates: gateSet("Shoulder turn and tilt appear without forcing", "Knees remain aligned in the platform base", "Lower back stays comfortable and ribs controlled"),
      stageVariants: stageVariants("Find a comfortable trophy shape.", "Reach the coil after a repeatable toss.", "Keep coil quality while serving to two locations.", "Preserve the coil on first and second serves."),
      media: mediaFor("serve", 3, "coil", "The toss rises in front while the body stays organized.", "Shoulder turn and tilt create a coil around a tall spine."),
    },
    {
      id: "drive", label: "Drive", cue: "Reach up", intent: "Sequence legs, trunk, elbow, and racket upward instead of trying to hit down from the shoulder.",
      do: ["Extend the legs from a modest bend.", "Let the trunk uncoil before the hand accelerates.", "Send the elbow and racket upward toward the ball."],
      feel: ["Ground force travels upward.", "Arm remains loose until acceleration."],
      feet: ["Drive mainly upward and slightly forward.", "Do not chase the court with an excessive jump."],
      body: ["Racket drop emerges from sequencing.", "Shoulder blade rotates upward around the ribcage."],
      commonErrors: [{ error: "Arm swings alone", correction: "Rehearse an overhead throw beginning from the legs." }, { error: "Jamming the racket into a deep drop", correction: "Focus on elbow-up rhythm, not drop depth." }],
      drill: { title: "Throw then serve", setup: "Make three overhead ball throws, then three half-speed serves.", dose: "3 rounds", regression: "Throw from the service line.", progression: "Serve from three-quarter distance." },
      physical: groundPhysical("Serratus wall slide", "Support safe upward shoulder-blade rotation.", "2 × 8", "Use a shorter range.", "Add a light resistance band around wrists."),
      gates: gateSet("Drive begins from legs and trunk", "Body moves upward without uncontrolled footwork", "Shoulder remains loose and pain-free"),
      stageVariants: stageVariants("Sequence a shadow drive.", "Reach up through 7 of 10 gentle contacts.", "Keep the drive while changing target.", "Use the same upward action on first and second serves."),
      media: mediaFor("serve", 4, "drive", "The coil stores force without excessive back arch.", "Legs and trunk initiate an upward racket drive."),
    },
    {
      id: "strike", label: "Strike", cue: "Up and through", intent: "Meet the ball at full comfortable reach and let the forearm rotate naturally through contact.",
      do: ["Reach upward rather than pulling the ball down.", "Contact slightly in front at full comfortable extension.", "Keep the wrist transmitting speed rather than snapping deliberately."],
      feel: ["Tall contact and a loose throwing arm.", "Acceleration continues through the ball."],
      feet: ["For a right-hander, prepare to land mainly on the left foot.", "Stay balanced enough for the next ball."],
      body: ["Head remains up through contact.", "Forearm rotation happens naturally during and after impact."],
      commonErrors: [{ error: "Trying to hit down", correction: "Aim the racket up through a high window." }, { error: "Forced wrist snap", correction: "Keep a throwing rhythm and relaxed grip." }],
      drill: { title: "Service-line reach", setup: "Serve gently from the service line with continental grip.", dose: "3 × 8", regression: "Tap from close to the net.", progression: "Move to three-quarter distance." },
      physical: groundPhysical("Band external rotation", "Build cuff endurance for repeated overhead contact.", "2 × 12 each side", "Use a lighter band.", "Add a controlled overhead reach after each set."),
      gates: gateSet("Contact occurs at full comfortable reach", "Landing begins under control", "Shoulder, elbow, and back remain comfortable"),
      stageVariants: stageVariants("Find contact with gentle taps.", "Make a moderate set with stable toss and reach.", "Direct serves to broad targets.", "Combine reliable contact with a planned first groundstroke."),
      media: mediaFor("serve", 5, "strike", "The upward drive brings the racket toward full reach.", "Contact happens high, slightly in front, with natural arm rotation."),
    },
    {
      id: "recover", label: "Recover", cue: "Land balanced", intent: "Let the follow-through decelerate safely, land under control, and prepare for the return.",
      do: ["Allow the racket to finish across the body.", "Land mainly on the lead foot inside or near the baseline.", "Regain athletic posture and split for the return."],
      feel: ["Forward momentum is controlled rather than stopped abruptly.", "Eyes return to the opponent quickly."],
      feet: ["Lead-foot landing is quiet and stable.", "Use a small recovery step rather than falling sideways."],
      body: ["Trunk flexes and rotates naturally after contact.", "Shoulder decelerates without forcing the finish."],
      commonErrors: [{ error: "Falling into court without balance", correction: "Reduce effort and finish on a stable lead foot." }, { error: "Looking down immediately", correction: "Keep the head up, then find the opponent." }],
      drill: { title: "Serve, land, split", setup: "Serve at 50–60%, hold the landing, then make one split step.", dose: "3 × 6", regression: "Shadow without a ball.", progression: "Add a coach-fed plus-one ball." },
      physical: groundPhysical("Lead-leg step-down", "Build landing and deceleration control.", "2 × 6 each side", "Use a low step or supported split squat.", "Add a small forward hop and stick."),
      gates: gateSet("Follow-through decelerates naturally", "Lead-foot landing is quiet and balanced", "No shoulder or back aggravation during or next morning"),
      stageVariants: stageVariants("Finish every shadow serve in balance.", "Hold the landing after 20 smooth serves.", "Recover for a return-ready split.", "Play serve plus-one without admiring the serve."),
      media: mediaFor("serve", 6, "recover", "The strike reaches high and slightly in front.", "The lead foot accepts a quiet landing as the racket decelerates."),
    },
  ],
};

export const curriculum: StrokeCurriculum[] = [forehand, backhand, serve];

const gateSchema = z.object({ id: z.string(), category: z.enum(["technique", "footwork", "body", "safety"]), label: z.string(), required: z.boolean() });
const frameSchema = z.object({ id: z.string(), src: z.string().startsWith("/media/"), width: z.number().positive(), height: z.number().positive(), caption: z.string().min(1), alt: z.string().min(1) });
const motionSchema = z.object({
  icon: z.enum(["directional", "rotation", "separation"]),
  anchor: z.enum(["top-left", "top-right", "center-left", "center-right", "bottom-left", "bottom-right"]),
  rotation: z.number().finite().min(-360).max(360),
  mirrorWithHandedness: z.boolean(),
  label: z.string().min(1),
});
const lessonSchema = z.object({
  id: z.string(), label: z.string(), cue: z.string(), intent: z.string(),
  do: z.array(z.string()).min(1), feel: z.array(z.string()).min(1), feet: z.array(z.string()).min(1), body: z.array(z.string()).min(1),
  commonErrors: z.array(z.object({ error: z.string(), correction: z.string() })).min(1),
  drill: z.object({ title: z.string(), setup: z.string(), dose: z.string(), regression: z.string(), progression: z.string() }),
  physical: z.object({ title: z.string(), purpose: z.string(), dosage: z.string(), rest: z.string(), effortCeiling: z.string(), regression: z.string(), progression: z.string(), stopConditions: z.string() }),
  gates: z.array(gateSchema).length(4),
  stageVariants: z.record(z.enum(["shape", "contact", "movement", "integration"]), z.object({ focus: z.string(), benchmark: z.string(), target: z.string() })),
  media: z.object({ id: z.string(), mirrorSafe: z.boolean(), frames: z.tuple([frameSchema, frameSchema]), motion: motionSchema }),
});

const curriculumSchema = z.array(z.object({ id: z.enum(["forehand", "backhand", "serve"]), label: z.string(), shortLabel: z.string(), description: z.string(), phases: z.array(lessonSchema).length(7) })).length(3);

curriculumSchema.parse(curriculum);

export function getStroke(strokeId: StrokeId): StrokeCurriculum {
  const stroke = curriculum.find((item) => item.id === strokeId);
  if (!stroke) throw new Error(`Unknown stroke: ${strokeId}`);
  return stroke;
}

export function getPhase(strokeId: StrokeId, phaseId: string): PhaseLesson {
  const phase = getStroke(strokeId).phases.find((item) => item.id === phaseId);
  if (!phase) throw new Error(`Unknown phase: ${strokeId}/${phaseId}`);
  return phase;
}

export function stageLabel(strokeId: StrokeId, stageId: StageId): string {
  const stage = stages.find((item) => item.id === stageId)!;
  return strokeId === "serve" ? stage.serveLabel : stage.label;
}
