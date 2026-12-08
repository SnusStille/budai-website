import { lerp, smooth } from "./timeline";

type Point = [number, number, number];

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
      lerp(-0.74, -7.5, depth),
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

  // Two illuminated paths are embedded in the rim, so the eye can follow a
  // continuous route even when the nearest cross section passes the camera.
  const steps = mobile ? 48 : 72;
  for (const side of [0, Math.PI]) {
    const fiber = (depth: number, inset: number) => at(depth, side + depth * 2.4, inset);
    for (let step = 0; step < steps; step++) {
      const start = step / steps, end = (step + 1) / steps;
      fibers.push([...fiber(start, 0.94), ...fiber(end, 0.94)]);
      edges.push([...fiber(start, 1.02), ...fiber(end, 1.02)]);
      if (step % 4 === 0) edges.push([...fiber(start, 0.94), ...fiber(start, 1.02)]);
    }
  }
  return { points, edges, fibers };
}
