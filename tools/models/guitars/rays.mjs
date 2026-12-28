/** Which way is open: a tree of boxes over triangles, asked whether a ray meets any of them. */

export function thicket(triangles) {
  const n = triangles.length / 9;
  const order = Uint32Array.from({ length: n }, (_, i) => i);
  const mid = new Float32Array(n * 3);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++)
      mid[i * 3 + k] =
        (triangles[i * 9 + k] + triangles[i * 9 + 3 + k] + triangles[i * 9 + 6 + k]) / 3;
  const boxes = [],
    links = [];
  const grow = (from, to) => {
    const id = links.length / 2;
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = from; i < to; i++)
      for (let v = 0; v < 9; v++) {
        const x = triangles[order[i] * 9 + v],
          k = v % 3;
        if (x < box[k]) box[k] = x;
        if (x > box[k + 3]) box[k + 3] = x;
      }
    boxes.push(...box);
    links.push(from, to);
    if (to - from <= 4) return id;
    const size = [0, 1, 2].map((k) => box[k + 3] - box[k]);
    const axis = size.indexOf(Math.max(...size));
    order.subarray(from, to).sort((a, b) => mid[a * 3 + axis] - mid[b * 3 + axis]);
    const half = (from + to) >> 1;
    grow(from, half);
    const right = grow(half, to);
    links[id * 2] = -right;
    links[id * 2 + 1] = -1;
    return id;
  };
  grow(0, n);

  /** Whether anything lies within `reach` of `o` along the unit vector `d` */
  return function meets(o, d, reach) {
    const stack = [0];
    while (stack.length) {
      const id = stack.pop();
      let near = 0,
        far = reach;
      for (let k = 0; k < 3 && near <= far; k++) {
        const inv = 1 / d[k];
        const a = (boxes[id * 6 + k] - o[k]) * inv,
          b = (boxes[id * 6 + 3 + k] - o[k]) * inv;
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      }
      if (near > far) continue;
      if (links[id * 2 + 1] < 0) {
        stack.push(id + 1, -links[id * 2]);
        continue;
      }
      for (let i = links[id * 2]; i < links[id * 2 + 1]; i++)
        if (hits(triangles, order[i] * 9, o, d, reach)) return true;
    }
    return false;
  };
}

function hits(t, i, o, d, reach) {
  const ax = t[i],
    ay = t[i + 1],
    az = t[i + 2];
  const ux = t[i + 3] - ax,
    uy = t[i + 4] - ay,
    uz = t[i + 5] - az;
  const vx = t[i + 6] - ax,
    vy = t[i + 7] - ay,
    vz = t[i + 8] - az;
  const px = d[1] * vz - d[2] * vy,
    py = d[2] * vx - d[0] * vz,
    pz = d[0] * vy - d[1] * vx;
  const det = ux * px + uy * py + uz * pz;
  if (Math.abs(det) < 1e-12) return false;
  const sx = o[0] - ax,
    sy = o[1] - ay,
    sz = o[2] - az;
  const u = (sx * px + sy * py + sz * pz) / det;
  if (u < 0 || u > 1) return false;
  const qx = sy * uz - sz * uy,
    qy = sz * ux - sx * uz,
    qz = sx * uy - sy * ux;
  const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
  if (v < 0 || u + v > 1) return false;
  const far = (vx * qx + vy * qy + vz * qz) / det;
  return far > 0 && far < reach;
}

/** Directions over the half sphere, thicker toward its pole as light from the sky counts */
const DOME = Array.from({ length: 72 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 72),
    a = i * 2.399963;
  return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)];
});

/** How much of the sky a point sees within `reach`, 0 to 1 */
export function openness(meets, p, n, reach) {
  const side = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]];
  const l = Math.hypot(...side);
  const u = side.map((v) => v / l);
  const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const from = p.map((v, k) => v + n[k] * 0.0015);
  let open = 0;
  for (const [a, b, c] of DOME)
    if (
      !meets(
        from,
        [0, 1, 2].map((k) => a * u[k] + b * w[k] + c * n[k]),
        reach,
      )
    )
      open++;
  return open / DOME.length;
}
