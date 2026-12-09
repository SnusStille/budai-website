import { lerp, smooth } from "./timeline";

type Point = [number, number, number];

export const RELAY_ENTRY_Z = -0.74;
export const RELAY_EXIT_Z = -7.5;

/** Elliptical sections of the same volume, narrowing towards the Playground. */
export function relayVolume(mobile: boolean) {
  const points: number[] = [];
  const edges: number[][] = [];
  const fibers: number[][] = [];
  const at = (depth: number, angle: number, scale = 1): Point => {
    const twist = angle + depth * 0.9;
    const taper = lerp(1, 0.18, smooth(depth));
    return [
      Math.cos(twist) * 1.48 * taper * scale + 0.18 * Math.sin(depth * Math.PI * 2),
      Math.sin(twist) * 0.97 * taper * scale + 0.13 * Math.sin(depth * Math.PI),
      lerp(RELAY_ENTRY_Z, RELAY_EXIT_Z, depth),
    ];
  };
  const ringCount = mobile ? 10 : 14;
  const angleStep = Math.PI / 12;

  for (let ring = 0; ring < ringCount; ring++) {
    const depth = ring / ringCount;
    for (let sector = 0; sector < 24; sector++) {
      const angle = sector * angleStep;
      const node = at(depth, angle);
      if (sector % 2 === 0) points.push(...node);
      // Break each rim into arcs, with fine ticks inset into the volume.
      if (sector % 6 !== 5) edges.push([...node, ...at(depth, angle + angleStep)]);
      if (sector % 3 === 0) edges.push([...node, ...at(depth, angle, 0.88)]);
      if (sector % 4 === 0) {
        const nextDepth = (ring + 1) / ringCount;
        const elbow = at(lerp(depth, nextDepth, 0.55), angle + angleStep * 0.35, 0.95);
        edges.push([...node, ...elbow], [...elbow, ...at(nextDepth, angle)]);
        points.push(...elbow);
      }
    }
  }

  // Lead the brightest fibers off the rim and into the exit along the optical axis.
  const fiberAt = (depth: number, angle: number, inset: number) => {
    const collapse = smooth((depth - 0.62) / 0.38);
    const [x, y, z] = at(depth, angle, inset);
    return [lerp(x, 0, collapse), lerp(y, 0.04, collapse), z];
  };
  const steps = mobile ? 48 : 72;
  for (const side of [0, Math.PI]) {
    const fiber = (depth: number, inset: number) => fiberAt(depth, side + depth * 2.4, inset);
    for (let step = 0; step < steps; step++) {
      const start = step / steps, end = (step + 1) / steps;
      fibers.push([...fiber(start, 0.94), ...fiber(end, 0.94)]);
      edges.push([...fiber(start, 1.02), ...fiber(end, 1.02)]);
      if (step % 4 === 0) edges.push([...fiber(start, 0.94), ...fiber(start, 1.02)]);
    }
  }
  // Three braced apertures give the camera foreground and midground landmarks.
  for (const depth of [0.17, 0.43, 0.72]) {
    for (let sector = 0; sector < 24; sector++) {
      const angle = sector * angleStep;
      const next = angle + angleStep;
      if (sector % 6 === 5) continue;
      const a = at(depth - 0.014, angle, 1.07);
      const b = at(depth + 0.026, next, 0.87);
      edges.push([...a, ...at(depth - 0.014, next, 1.07)], [...at(depth + 0.026, angle, 0.87), ...b]);
      if (sector % 3 === 0) {
        edges.push([...a, ...b]);
        points.push(...a, ...b);
      }
    }
  }
  return { points, edges, fibers };
}
