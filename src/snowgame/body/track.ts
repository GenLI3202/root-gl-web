/**
 * A value over time from its keys [[t, v], …]: a smooth curve through them that never swings past
 * one. In a loop of `T` seconds the last stretch runs into the first key.
 */
export type Keys = readonly (readonly [number, number])[];

export function track(keys: number | Keys, T: number, loop: boolean): (t: number) => number {
  if (typeof keys === "number") return () => keys;
  const n = keys.length;
  if (n === 1) return () => keys[0][1];
  const k: Keys = loop
    ? [
        [keys[n - 1][0] - T, keys[n - 1][1]],
        ...keys,
        [keys[0][0] + T, keys[0][1]],
        [keys[1][0] + T, keys[1][1]],
      ]
    : keys;
  const d = k.slice(1).map((q, i) => (q[1] - k[i][1]) / (q[0] - k[i][0] || 1e-6));
  const m = k.map((_, i) => {
    const a = d[i - 1];
    const b = d[i];
    return a === undefined || b === undefined || a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (time) => {
    const t = loop ? ((time % T) + T) % T : time;
    if (t <= k[0][0]) return k[0][1];
    let i = 0;
    while (i < k.length - 2 && t >= k[i + 1][0]) i++;
    if (t >= k[i + 1][0]) return k[i + 1][1];
    const h = k[i + 1][0] - k[i][0];
    const u = (t - k[i][0]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * k[i][1] +
      (u3 - 2 * u2 + u) * h * m[i] +
      (3 * u2 - 2 * u3) * k[i + 1][1] +
      (u3 - u2) * h * m[i + 1]
    );
  };
}
