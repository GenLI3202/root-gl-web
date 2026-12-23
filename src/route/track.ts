/**
 * The way the eye goes: poses set at places along the page, and a smooth path through them that
 * never swings past one. Two poses with the same value hold it in between, so the eye can be led
 * straight through a doorway.
 */
export interface Pose {
  x: number;
  y: number;
  z: number;
  /** degrees; 0 looks along −z, positive turns left */
  yaw: number;
  /** degrees; negative looks down */
  pitch: number;
  /** the picture's upright angle, degrees */
  fov: number;
}

/** `at` counts screens of scrolling from the top of the page */
export interface Key {
  at: number;
  pose: Pose;
}

const PARTS = ["x", "y", "z", "yaw", "pitch", "fov"] as const;

/** A curve through the points that rises only where they rise and falls only where they fall */
export function curve(ts: readonly number[], vs: readonly number[]): (t: number) => number {
  const n = ts.length;
  const step = ts.slice(1).map((t, i) => t - ts[i]);
  const rise = step.map((h, i) => (vs[i + 1] - vs[i]) / h);
  const slope = ts.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const [a, b] = [rise[i - 1], rise[i]];
    if (a * b <= 0) return 0;
    const [w, v] = [2 * step[i] + step[i - 1], step[i] + 2 * step[i - 1]];
    return (w + v) / (w / a + v / b);
  });
  return (t) => {
    if (t <= ts[0]) return vs[0];
    if (t >= ts[n - 1]) return vs[n - 1];
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (ts[mid] <= t) lo = mid;
      else hi = mid;
    }
    const h = step[lo];
    const u = (t - ts[lo]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * vs[lo] +
      (u3 - 2 * u2 + u) * h * slope[lo] +
      (3 * u2 - 2 * u3) * vs[lo + 1] +
      (u3 - u2) * h * slope[lo + 1]
    );
  };
}

export function track(keys: readonly Key[]): (at: number) => Pose {
  const ts = keys.map((k) => k.at);
  const curves = PARTS.map((part) => curve(ts, keys.map((k) => k.pose[part])));
  return (at) => {
    const [x, y, z, yaw, pitch, fov] = curves.map((c) => c(at));
    return { x, y, z, yaw, pitch, fov };
  };
}

/** the pose that stands at `eye` and looks at `to` */
export function lookAt(eye: readonly [number, number, number], to: readonly [number, number, number], fov: number): Pose {
  const [dx, dy, dz] = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]];
  const deg = 180 / Math.PI;
  return {
    x: eye[0],
    y: eye[1],
    z: eye[2],
    yaw: Math.atan2(-dx, -dz) * deg,
    pitch: Math.atan2(dy, Math.hypot(dx, dz)) * deg,
    fov,
  };
}
