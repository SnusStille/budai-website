import {worldAtNdc} from "./projection";
import {PLAYGROUND_PLANE_Z} from "./brain";
const SIGNAL_SEGMENTS = 24;
export const SIGNAL_VERTICES = SIGNAL_SEGMENTS * 2;
type Rect = { left: number; top: number; width: number; height: number };
/** One information signal reaches the REAL toolbar. No rectangle, cage, portal,
 * duplicate interface or independent camera. The endpoint is unprojected through
 * the very same MVP that draws the remaining biological connections.
 */
export function writePlaygroundSignal(out: Float32Array, m: ArrayLike<number>, canvas: Rect, panel: Rect, progress: number) {
  const end = worldAtNdc(
    m,
    2 * (panel.left + panel.width * 0.5 - canvas.left) / Math.max(1, canvas.width) - 1,
    1 - 2 * (panel.top - canvas.top) / Math.max(1, canvas.height),
    PLAYGROUND_PLANE_Z
  );
  const write = (vertex: number, t: number) => {
    const s = 1 - t;
    const start = s ** 3;
    const first = 3 * s * s * t;
    const second = 3 * s * t * t;
    const target = t ** 3;
    out.set([
      0.08 * start + (second + target) * end[0],
      0.04 * start + 0.06 * first + second * (end[1] + 0.18) + target * end[1],
      -9.7 * start - 12 * first - 18 * second + end[2] * target,
      t, 0.4, 0.4, -3,
    ], vertex * 7);
  };
  for (let i = 0; i < SIGNAL_SEGMENTS; i++) {
    write(i * 2, i / SIGNAL_SEGMENTS);
    write(i * 2 + 1, (i + 1) / SIGNAL_SEGMENTS);
  }
  write(SIGNAL_VERTICES, progress);
  return end;
}
