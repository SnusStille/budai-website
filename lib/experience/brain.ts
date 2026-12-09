import { clamp, lerp, smooth } from "./timeline";
import { BRAIN_STAGE_BOUNDARIES } from "./brain-story";
import { RELAY_ENTRY_Z, RELAY_EXIT_Z } from "./relay-volume";

export type BrainMotion = { kind: "intro" | "hero" | "journey"; progress: number; entry?: number };
export const BRAIN_STORY_ORIGIN = -6.25;
export const PLAYGROUND_PLANE_Z = -22;
export const HERO_POSE = { x: 0, y: 0.25, z: BRAIN_STORY_ORIGIN + 4.6, yaw: 0.10, tilt: 0.10, roll: 0 } as const;

export function brainStageWeight(progress: number, stage: number) {
  const start = BRAIN_STAGE_BOUNDARIES[stage];
  const end = BRAIN_STAGE_BOUNDARIES[stage + 1];
  const fade = 0.022;
  return smooth((progress - start + fade) / (fade * 2)) * (1 - smooth((progress - end + fade) / (fade * 2)));
}

// Shot composition in brain-local coordinates. The z keyframes are monotonic,
// so the camera never brakes to a stop or backs up between story beats.
const SHOTS = [
  { at: 0, x: 0, y: 0.25, z: 4.6, yaw: 0.10, tilt: 0.10, roll: 0 },
  { at: 0.15, x: -0.36, y: 0.23, z: 4.1, yaw: 0.13, tilt: 0.10, roll: -0.04 },
  { at: 0.28, x: -0.37, y: 0.17, z: 3.60, yaw: -0.145, tilt: 0.10, roll: 0.065 },
  { at: 0.40, x: -0.21, y: 0.39, z: 2.58, yaw: -0.08, tilt: 0.138, roll: 0.03 },
  { at: 0.52, x: 0.10, y: 0.14, z: 1.06, yaw: 0.13, tilt: 0.12, roll: -0.065 },
  { at: 0.66, x: 0.14, y: -0.02, z: -0.47, yaw: -0.10, tilt: -0.03, roll: -0.07 },
  { at: 0.84, x: -0.04, y: 0.04, z: -1.60, yaw: 0.05, tilt: 0, roll: 0.025 },
  { at: 1, x: 0, y: 0.03, z: -2.80, yaw: 0, tilt: 0, roll: 0 },
];

type Axis = keyof Omit<(typeof SHOTS)[number], "at">;

function tangent(index: number, axis: Axis) {
  if (index === 0 || index === SHOTS.length - 1) return 0;
  const a = SHOTS[index - 1], b = SHOTS[index], c = SHOTS[index + 1];
  const incoming = (b[axis] - a[axis]) / (b.at - a.at);
  const outgoing = (c[axis] - b[axis]) / (c.at - b.at);
  return incoming * outgoing > 0 ? 2 * incoming * outgoing / (incoming + outgoing) : 0;
}

function shotAt(progress: number) {
  let index = 0;
  while (index < SHOTS.length - 2 && progress > SHOTS[index + 1].at) index++;
  const a = SHOTS[index], b = SHOTS[index + 1];
  const span = b.at - a.at;
  const t = (progress - a.at) / span;
  const blend = t * t * (3 - 2 * t);
  const sample = (axis: Axis) =>
    lerp(a[axis], b[axis], blend)
    + span * t * (1 - t) * ((1 - t) * tangent(index, axis) - t * tangent(index + 1, axis));
  return {
    x: sample("x"), y: sample("y"), z: BRAIN_STORY_ORIGIN + sample("z"),
    yaw: sample("yaw"), tilt: sample("tilt"), roll: sample("roll"),
  };
}

/**
 * Absolute, C1-continuous camera poses across intro → hero → journey.
 * At intro(1), hero(0), and journey(0), world pose is HERO_POSE (z = -1.65)
 * and brain offset is BRAIN_STORY_ORIGIN (-6.25), giving local distance +4.6.
 */
export function brainCameraAt({ kind, progress }: BrainMotion) {
  const p = clamp(progress);
  if (kind === "hero") {
    return HERO_POSE;
  }
  if (kind === "intro") {
    const travel = smooth(clamp((p - 0.06) / 0.84));
    const settle = smooth(p);
    return {
      x: 0.08 * Math.sin(p * Math.PI),
      y: lerp(0.22, HERO_POSE.y, settle),
      z: lerp(4.9, HERO_POSE.z, travel),
      yaw: lerp(-0.14, HERO_POSE.yaw, settle),
      tilt: lerp(0.14, HERO_POSE.tilt, settle),
      roll: 0,
    };
  }
  return shotAt(p);
}

/**
 * Continuous visual state across intro → hero → journey:
 * As the camera dives into the brain during `journey`, `neural` ramps from 0 → 1
 * (materializing the 3D digital intelligence architecture) while `cortex` gently
 * recedes so the organic brain transforms seamlessly into digital intelligence.
 */
export function brainVisualAt(motion: BrainMotion) {
  if (motion.kind === "intro") {
    const p = clamp(motion.progress);
    const travel = smooth(clamp((p - 0.06) / 0.84));
    const dip = 1.35 * Math.sin(p * Math.PI);
    // Stage 1 & 2 (0..0.38): quiet atmospheric depth with subtle structural glow while BudAI constructs.
    // Stage 3 & 4 (0.38..1.0): neural environment emerges around the focal core and resolves into the hero brain.
    const cortexEmergence = lerp(0.14, 1, smooth(clamp((p - 0.28) / 0.62)));
    return {
      offset: lerp(0, BRAIN_STORY_ORIGIN, travel) + dip,
      neural: 0.46 * Math.sin(p * Math.PI),
      cortex: cortexEmergence,
    };
  }
  if (motion.kind === "hero") {
    return { offset: BRAIN_STORY_ORIGIN, neural: 0, cortex: 1 };
  }
  return {
    offset: BRAIN_STORY_ORIGIN,
    neural: smooth((motion.progress - 0.43) / 0.24),
    cortex: 1 - smooth((motion.progress - 0.43) / 0.23) * 0.96,
  };
}

export function brainJourneyProgress(y: number, top: number, height: number, viewport: number) {
  return clamp((y - top) / Math.max(1, height - viewport));
}

/** Stable target: lens changes, never framebuffers on every scroll tick. */
export function brainFovAt(motion: BrainMotion | undefined, height: number, mobile: boolean) {
  if (!mobile) return 0.87;
  // Open wide, then reach the same lens before handing off to native scroll.
  return motion?.kind === "intro" ? lerp(1.35, 1.28, smooth(motion.progress)) : 1.28;
}

export function playgroundArrivalAt(progress: number) {
  return smooth((progress - 0.68) / 0.32);
}

/** Distance travelled through the relay volume when its signal reaches the console. */
export function relayFrontAt(progress: number) {
  return lerp(-RELAY_ENTRY_Z, -RELAY_EXIT_Z, smooth((progress - 0.48) / 0.20));
}

/** The real console's perspective comes from the SAME camera distance, not a timer. */
export function playgroundProjectionAt(progress: number) {
  const camera = brainCameraAt({ kind: "journey", progress, entry: 1 });
  const distance = camera.z - PLAYGROUND_PLANE_Z;
  const finalDistance = brainCameraAt({ kind: "journey", progress: 1 }).z - PLAYGROUND_PLANE_Z;
  return { depth: Math.max(0, (distance / finalDistance - 1) * 1400), tilt: (1 - playgroundArrivalAt(progress)) * 1.8 };
}
