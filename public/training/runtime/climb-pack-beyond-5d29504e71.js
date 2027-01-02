(() => {
"use strict";
const { CURES, DOWN, FOLD, HARD, INK, LAST, LAV, LIME, OFF, ORG, PAD, RED, SCENES, SHOE, SIDE, SOLE, UP, UPON, V, WHYS, add, apart, arrow, cap, clamp01, cross, deg, dot, dropOf, ease, f1, flat, gap, hull2, len, lerp, line2, lv, mid, mul, norm, over, path2, ring, rod, shape, soreSvg, spin, sub, track, turn } = lessonPack.names;
{
  const STONE = { face: "#dfd8cb", lit: "#efeadf", side: "#bdb4a5", top: "#e9e3d6", line: "#7c7263", moss: "#a7c793" }, MEADOW = { top: "#bcdca4", edge: "#8a6f55", tuft: "#6f9f5c", bare: "#d8c9a6" }, PAD = { top: "#5b479c", side: "#3b2f6b", strap: "#ffd3e6" };
  const chance = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5; return x - Math.floor(x); };
  const facesSvg = (cam, faces, w = 2.4) => faces.map(([ps, col, more]) => { const n = cross(sub(ps[1], ps[0]), sub(ps[2], ps[0])); return dot(n, cam.C) > 1e-6 ? shape(ps.map(cam.p), col, w, more || "") : ""; }).join("");
  function boulder({ half = 150, back = [[150, 190], [230, 90], [262, 0]], moss = 5, bare = [-190, 6, 120] } = {}) {
    const at = (x, y, z) => V(x, y, z);
    const wall = (cam, { w }) => {
      const front = [...w.segs.map((g) => g.at), add(w.segs[w.segs.length - 1].at, mul(w.segs[w.segs.length - 1].U, w.segs[w.segs.length - 1].len))], line = [...front.map((p) => [p.x, p.y]), ...back]; let s = "";
      for (let i = front.length - 1; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]]; s += facesSvg(cam, [[[at(...a, -half), at(...a, half), at(...b, half), at(...b, -half)], i % 2 ? STONE.top : STONE.lit]]); }
      for (const sg of [-1, 1]) if (sg * cam.C.z > 1e-3) { const P = (x, y) => cam.p(at(x, y, sg * half)); s += shape(line.map((p) => P(...p)), STONE.side, 2.4);
        const wide = back[back.length - 1][0], high = Math.max(...line.map((p) => p[1])); s += [[0.3, 0.1, 0.42, 0.34, 0.36, 0.56], [0.58, 0.04, 0.5, 0.22, 0.62, 0.42], [0.16, 0.5, 0.3, 0.66, 0.28, 0.8]].map((q) => line2([P(q[0] * wide, q[1] * high), P(q[2] * wide, q[3] * high), P(q[4] * wide, q[5] * high)], STONE.line, 1.5, 'opacity=".55"')).join(""); }
      for (const g of w.segs) { const P = (u, v) => cam.p(add(add(g.at, mul(g.U, v)), mul(SIDE, u))), see = dot(g.N, cam.C); if (see < 1e-3) continue;
        s += `<path class="w-face" d="${path2([P(-half, 0), P(half, 0), P(half, g.len), P(-half, g.len)])}" fill="${STONE.face}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`; const k = clamp01(see * 2.4).toFixed(2);
        s += `<g opacity="${k}"><path d="${path2([P(-half, g.len * 0.62), P(-half * 0.2, g.len * 0.5), P(half * 0.5, g.len * 0.68), P(half, g.len * 0.58), P(half, g.len), P(-half, g.len)])}" fill="${STONE.lit}" opacity=".75"/>`;
        for (let i = 0; i < 4; i++) { let u = (chance(i, 1) * 1.7 - 0.85) * half, v = (0.08 + 0.3 * chance(i, 2)) * g.len; const ps = [[u, v]]; for (let j = 0; j < 4; j++) { u += (chance(i, 3 + j) - 0.5) * 46; v += (0.08 + 0.1 * chance(i, 8 + j)) * g.len; ps.push([Math.max(-half + 4, Math.min(half - 4, u)), Math.min(g.len - 4, v)]); } s += line2(ps.map((p) => P(...p)), STONE.line, 1.7, 'opacity=".6"'); }
        for (let i = 0; i < 26; i++) { const u = (chance(i, 21) * 1.9 - 0.95) * half, v = (0.04 + 0.92 * chance(i, 22)) * g.len, l = 4 + 9 * chance(i, 23); s += line2([P(u, v), P(Math.min(half - 2, u + l), v + 2.5 * (chance(i, 24) - 0.5))], STONE.line, 1.3, 'opacity=".45"'); }
        s += "</g>"; }
      return s;
    };
    const ground = (cam) => { const [x0, x1, z] = [-330, 330, 330], P = (x, y, q) => cam.p(at(x, y, q)); if (cam.C.y < -0.02) return ""; let s = "";
      if (cam.C.x < -1e-3) s += shape([P(x0, 0, -z), P(x0, 0, z), P(x0, -22, z), P(x0, -22, -z)], MEADOW.edge, 2.4); const q = cam.C.z < 0 ? -z : z; if (Math.abs(cam.C.z) > 1e-3) s += shape([P(x0, 0, q), P(x1, 0, q), P(x1, -22, q), P(x0, -22, q)], MEADOW.edge, 2.4);
      s += shape([P(x0, 0, -z), P(x0, 0, z), P(x1, 0, z), P(x1, 0, -z)], MEADOW.top, 2.4); if (cam.C.y < 0.04) return s;
      const [a, b, c] = bare, m = (a + b) / 2, r = (b - a) / 2; s += `<path d="${path2(ring(22, (q) => P(m + r * Math.cos(q) * (1 + 0.08 * Math.sin(3 * q)), 0, c * Math.sin(q) * (1 + 0.07 * Math.cos(4 * q)))))}" fill="${MEADOW.bare}"/>`;
      for (let i = 0; i < 34; i++) { const x = lerp(x0 + 14, x1 - 14, chance(i, 31)), q = lerp(-z + 14, z - 14, chance(i, 32)); if (((x - m) / r) ** 2 + (q / c) ** 2 < 1.15) continue; const [u, v] = P(x, 0, q); s += line2([[u - 3.4, v - 6], [u, v], [u + 0.4, v - 8.5]], MEADOW.tuft, 1.7); }
      return s; };
    return { half, wall, ground };
  }
  const PAD_HIGH = 9;
  function pad({ at, size = [92, 120], yaw = 0, y = 0, tip = 0, high = PAD_HIGH, fill = PAD.top, edge = PAD.side, ...when }) {
    const tr = (v) => (typeof v === "number" ? () => v : track(v, 1, false)), pos = Array.isArray(at[0]) ? [1, 2].map((i) => track(at.map((k) => [k[0], k[i]]), 1, false)) : at.map(tr), [Y, H, T] = [yaw, y, tip].map(tr);
    return { ...when, draw: (cam, run, { t }) => { const c = V(pos[0](t), H(t), pos[1](t)), a = Y(t) * deg, b = T(t) * deg, [l, w] = size.map((v) => v / 2), P = (i, j, k) => add(c, spin(add(spin(V(i * l, k * high, j * w), SIDE, b), V(0, Math.abs(Math.sin(b)) * l, 0)), UP, a));
      const q = (...ps) => ps.map((p) => P(...p)); return facesSvg(cam, [[q([-1, -1, 1], [-1, 1, 1], [1, 1, 1], [1, -1, 1]), fill], [q([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]), edge], [q([-1, -1, 0], [-1, 1, 0], [-1, 1, 1], [-1, -1, 1]), edge], [q([1, 1, 0], [1, -1, 0], [1, -1, 1], [1, 1, 1]), edge], [q([-1, 1, 0], [1, 1, 0], [1, 1, 1], [-1, 1, 1]), edge], [q([1, -1, 0], [-1, -1, 0], [-1, -1, 1], [1, -1, 1]), edge]], 2.2); } };
  }
  const stone = ({ at: [x, z], r = 20, high = 14, k = 1, ...when }) => ({ ...when, draw: (cam) => { const low = ring(9, (a) => V(x + r * Math.cos(a) * (0.85 + 0.3 * chance(a * 3, k)), 0, z + r * Math.sin(a) * (0.85 + 0.3 * chance(a * 5, k)))), up = low.map((p, i) => V(lerp(x, p.x, 0.62), high * (0.85 + 0.3 * chance(i, k + 4)), lerp(z, p.z, 0.62))); return shape(hull2([...low, ...up].map(cam.p)), STONE.side, 2.2) + (cam.C.y > 0.03 ? shape(hull2(up.map(cam.p)), STONE.lit, 1.3) : ""); } });
{
  const LEAN = 8, LC = Math.cos(LEAN * deg), LS = Math.sin(LEAN * deg);
  const onFront = (x, y, z) => [z, y * LC - x * LS, -x * LC - y * LS];
  const ROCK = [[LEAN, 172], [-90, 70], [-172, 35], [-90, 36], [-171, 33], [-90, 34], [-173, 35], [-90, 36], [-170, 34], [-90, 35], [-172, 34.6]], HALF = 85;
  const EDGES = ROCK.reduce((ps, [a, l]) => { const [x, y] = ps[ps.length - 1]; return [...ps, [x - l * Math.sin(a * deg), y + l * Math.cos(a * deg)]]; }, [[0, 0]]);
  const TOP = EDGES[1][1], TREADS = [3, 5, 7, 9].map((i) => [(EDGES[i][0] + EDGES[i + 1][0]) / 2, EDGES[i][1]]), END = EDGES[11][0];
  const HANGS = { rel: [8, -52, 4] }, STRAPS = { rel: [0, -16, 15] };

  function walks(keys, spans, foot) {
    const on = [1, 2, 3].map((i) => track(keys.map((k) => [k[0], k[i]]), 1, false)), at = (t) => on.map((f) => f(t));
    const under = (t, sg, y = 0, apart = 0) => { const [x, z, yaw] = at(t), a = yaw * deg, f = 8 - sg * apart, r = 9 * sg; const tip = x + f * Math.cos(a) + r * Math.sin(a); return foot([tip, z - f * Math.sin(a) + r * Math.cos(a), typeof y === "function" ? y(tip, z - f * Math.sin(a)) : y], yaw, sg); };
    const moves = spans.flatMap(([a, b, h, first = 0, y = 0, apart = 0]) => { const n = Math.max(2, Math.round((b - a) / h)), d = (b - a) / n; return [...Array(n)].map((_, i) => { const sg = (i + first) % 2 ? 1 : -1, t = a + i * d; return { t, dur: d * 1.12, limb: sg < 0 ? "LF" : "RF", to: i > n - 3 ? under(b, sg, y, apart) : under(t + 1.5 * d, sg, y), arc: 0, up: 8 }; }); });
    return { at, moves, start: { LF: under(0, -1), RF: under(0, 1) } };
  }
  const HIS = (floor, yaw, sg) => ({ floor, turn: 12 - sg * yaw }), MATES = (floor, yaw) => ({ floor, face: yaw });
  const steps = (list, foot) => list.map(([t, dur, limb, x, z, y, yaw]) => ({ t, dur, limb, to: foot([x, z, y], yaw, limb[0] === "L" ? -1 : 1), arc: 0, up: 9 }));
  function flight(t0, every, dur, way, on, places, foot, { late, behind = 0, ...lift }) {
    const a = way * deg, feet = { ...on }, moves = [], xs = [], ys = [];
    places.forEach(([limb, i, z, x], n) => { const y = i < 0 ? TOP : i > 3 ? 0 : TREADS[i][1], tip = (x ?? TREADS[i][0]) + 9 * Math.cos(a), t = t0 + n * every; feet[limb] = [tip, y]; moves.push({ t, dur, limb, to: foot([tip, z, y], way, limb === "LF" ? -1 : 1), ...lift });
      const ankles = Object.values(feet).map(([x, y]) => [x - 14 * Math.cos(a), y + 10]), mid = (ankles[0][0] + ankles[1][0]) / 2; xs.push([t + every + late, mid - behind * Math.cos(a)]); ys.push([t + every + late, Math.min(...ankles.map(([x, y]) => y + Math.sqrt(82 ** 2 - (x - mid) ** 2)))]); });
    return { moves, x: xs, y: ys };
  }
  const both = (t, dur, to) => ["LH", "RH"].map((limb) => ({ t, dur, limb, to, arc: 2 }));

  const FOLD = { long: 92, wide: 56, high: PAD_HIGH };
  const slab = (cam, c, ways, top, edge) => { const half = ways.map((v) => mul(v, 0.5)); return half.flatMap((v, i) => [1, -1].map((s) => [mul(v, s), i])).filter(([v]) => dot(v, cam.C) > 1e-6).map(([v, i]) => { const [p, q] = half.filter((_, j) => j !== i), m = add(c, v); return shape([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([e, f]) => cam.p(add(m, add(mul(p, e), mul(q, f))))), i === 2 ? top : edge, 2.2); }).join(""); };
  const PADS = { A: [PAD.top, PAD.side], B: ["#3f78b8", "#274f80"] };
  function padSvg(cam, { c, a, n, open }, [top, edge]) {
    const { long, wide, high } = FOLD, b = norm(cross(a, n)), w = b.z < 0 ? mul(b, -1) : b, f = open * Math.PI, hinge = add(c, add(mul(w, wide / 2), mul(n, high / 2)));
    const way = (x, y) => add(mul(w, x * Math.cos(f) + y * Math.sin(f)), mul(n, -x * Math.sin(f) + y * Math.cos(f))), lower = slab(cam, c, [mul(a, long), mul(w, wide), mul(n, high)], top, edge), m = add(hinge, way(-wide / 2, high / 2)), upper = slab(cam, m, [mul(a, long), way(wide, 0), way(0, high)], top, edge);
    return cam.d(m) > cam.d(c) ? lower + upper : upper + lower;
  }
  const lies = (x, z, open = 1, y = 0, tip = 0) => { const t = tip * deg, a = V(-Math.cos(t), Math.sin(t), 0), n = V(Math.sin(t), Math.cos(t), 0); return { c: add(V(x + (FOLD.long / 2) * (1 - Math.cos(t)), y + (FOLD.long / 2) * Math.sin(t), z - FOLD.wide / 2), mul(n, FOLD.high / 2)), a, n, open }; };
  const worn = (P) => ({ c: add(lv(P.pel, P.sc, 0.5), mul(P.chest, -11 - FOLD.high * 1.5)), a: P.T, n: P.chest, open: 0 });
  const midway = (p, q, by) => { const e = clamp01(by / 0.75), late = ease(clamp01((by - 0.55) / 0.45)), a = norm(lv(p.a, q.a, e)), n = flat(lv(p.n, q.n, e), a); return { c: add(lv(p.c, q.c, e), V(0, 10 * Math.sin(Math.PI * e), 0)), a, n, open: lerp(p.open, q.open, late) }; };

  const trip = (t0, t1, places) => {
    const cost = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) + 0.5 * Math.abs(p[2] - q[2]), at = (i) => places[Math.min(places.length - 1, Math.max(0, i))];
    const line = places.slice(1).flatMap((_, i) => [...Array(20)].map((_, k) => { const e = k / 20, [a, b, c, d] = [-1, 0, 1, 2].map((n) => at(i + n)); return b.map((v, n) => 0.5 * (2 * v + (c[n] - a[n]) * e + (2 * a[n] - 5 * v + 4 * c[n] - d[n]) * e * e + (3 * v - a[n] - 3 * c[n] + d[n]) * e ** 3)); })).concat([at(1e9)]);
    const far = [0]; line.slice(1).forEach((p, i) => far.push(far[i] + cost(p, line[i]))); const all = far[far.length - 1], n = Math.round((t1 - t0) / 0.1), r = 0.1;
    const gone = (u) => (u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - (1 - u) ** 2 / (2 * r) : u - r / 2) / (1 - r);
    return [...Array(n + 1)].map((_, i) => { const s = gone(i / n) * all, k = Math.min(far.length - 2, Math.max(0, far.findIndex((v) => v > s) - 1 < 0 ? (s >= all ? far.length - 2 : 0) : far.findIndex((v) => v > s) - 1)), e = (s - far[k]) / (far[k + 1] - far[k] || 1); return [lerp(t0, t1, i / n), ...line[k].map((v, m) => lerp(v, line[k + 1][m], e))]; });
  };
  const LONG = 24.5, CALM = 30, ROW = 14, LANE = 118, GRAB = 12.15, PUSH = [12.45, 13.35], UPWARD = 5.15, DOWNWARD = 7.2, RESTED = 19.74;
  const LIFT = { up: { arc: 11, up: 22, late: 0.09, behind: 4 }, down: { arc: -20, up: 14, late: -0.09 }, calm: { arc: -22, up: 13, late: -0.05 } };
  const UPON = flight(UPWARD, 0.225, 0.262, 180, { LF: [239, 0], RF: [239, 0] }, [["RF", 3, 40], ["LF", 2, 54], ["RF", 1, 38], ["LF", 0, 54], ["RF", -1, 37, 26], ["LF", -1, 55, 26]], MATES, LIFT.up);
  const DOWN_AGAIN = flight(DOWNWARD, 0.22, 0.25, 360, { LF: [34, TOP], RF: [34, TOP] }, [["RF", 0, 56], ["LF", 1, 40], ["RF", 2, 58], ["LF", 3, 42], ["RF", 4, 62, END + 13], ["LF", 4, 44, END + 15]], MATES, LIFT.down);
  const OFF_TOP = [flight(17.9, 0.4, 0.47, 0, { LF: [22, TOP], RF: [22, TOP] }, [["RF", 0, 46], ["LF", 1, 33], ["RF", 2, 53]], HIS, LIFT.calm), flight(RESTED, 0.33, 0.38, 0, { LF: [TREADS[1][0] + 9, TREADS[1][1]], RF: [TREADS[2][0] + 9, TREADS[2][1]] }, [["LF", 3, 42], ["RF", 4, 62, END + 16], ["LF", 4, 44, END + 17]], HIS, LIFT.calm)];
  const C = walks([[0, -208, ROW, 0], [1.7, -54, ROW, 0], ...trip(9.7, 11.15, [[-54, ROW, 0], [-55, -14, 62], [-55, -60, 66], [-54, -94, 0]]), ...trip(13.5, 14.7, [[-54, -94, 0], [-54, -66, -56], [-52, -16, -56], [-52, ROW, 0]]),
    [15, -46, 10, 0], [16.3, -44, 7, 0], [16.75, -42, 7, 0], [17.05, -34, 12, 0], [17.8, 20, 24, 0], ...OFF_TOP[0].x.map(([t, x], i) => [t, x, [32, 40, 43][i], 0]), [RESTED - 0.1, OFF_TOP[0].x[2][1], 43, 0], ...OFF_TOP[1].x.map(([t, x], i) => [t, x, [47, 51, 53][i], 0]),
    ...trip(20.73, 23.5, [[238, 53, 0], [236, 92, -95], [200, LANE, -165], [150, LANE, -180], [10, LANE, -174], [-26, 116, -132], [-46, 112, -90]]), [CALM, -46, 112, -90]],
    [[0, 1.7, 0.4], [9.7, 11.15, 0.24], [13.5, 14.7, 0.25, 1, (x, z) => (z > -44 ? PAD_HIGH : 0)], [20.73, 23.5, 0.22, 0]], HIS);
  const M = walks([[0, -314, 12, 0], [1.7, -172, 12, 0], ...trip(2.1, UPWARD, [[-172, 12, 0], [-158, 62, -55], [-110, 110, -40], [-46, LANE, 0], [70, LANE, 0], [204, LANE, 0], [244, 92, 90], [246, 55, 180]]), ...UPON.x.map(([t, x], i) => [t, x, [50, 48, 47, 46, 46, 46][i], i > 4 ? 188 : 180]), [DOWNWARD - 0.14, 28, 46, 360], ...DOWN_AGAIN.x.map(([t, x], i) => [t, x, [47, 48, 50, 51, 52, 53][i], 360]), ...trip(DOWNWARD + 1.36, GRAB - 0.05, [[238, 53, 360], [240, 92, 260], [204, LANE, 190], [80, LANE, 180], [-60, LANE, 180], [-190, LANE, 178], [-280, 92, 130], [-314, 44, 60], [-314, ROW, 0]]),
    [PUSH[0], -310, ROW, 0], [PUSH[1], -238, ROW, 0], [14, -240, ROW, 0], ...trip(14, 15.05, [[-240, ROW, 0], [-180, ROW, 4], [-97, -14, 0]]), [17, -97, -14, 0], [17.5, -128, -80, -12], ...trip(19.3, 20.15, [[-128, -80, -12], [-100, -40, -30], [-64, 2, 0]]), ...trip(21.15, 22.7, [[-64, 2, 0], [-72, 6, -50], [-104, 12, -115], [-160, 13, -172], [-231, 12, -180]]), [CALM, -231, 12, -180]],
    [[0, 1.7, 0.39], [2.1, UPWARD, 0.2], [DOWNWARD + 1.36, GRAB - 0.05, 0.2, 0], [PUSH[0], PUSH[1], 0.34, 1], [14, 15.05, 0.24, 1, PAD_HIGH, 15], [19.3, 20.15, 0.2, 1, PAD_HIGH], [21.15, 22.7, 0.22, 0, (x) => (x > -200 ? PAD_HIGH : 0)]], MATES);
  const COURSE = [...Array(Math.round(LONG * 10) + 1)].map((_, i) => i / 10), sampled = (f) => COURSE.map((t) => [t, f(t)]);
  const along = (at, high) => { const y = track(high, 1, false), on = (i) => (t) => onFront(at(t)[0], y(t), at(t)[1])[i]; return { u: sampled(on(0)), v: sampled(on(1)), out: sampled(on(2)), twist: sampled((t) => at(t)[2]), sho: sampled((t) => 0.38 * at(t)[2]) }; };
  const hand = (x, y, z) => ({ at: onFront(x, y, z), elbow: [0.5, 0.2, 0.6] }), ASIDE = [-54, 95, -94], his = (x, y, z) => ({ touch: "pel", off: [x - ASIDE[0], y - ASIDE[1], z - ASIDE[2]] });
  const FAR = { A: -119, B: -243 }, NEAR = { A: -66, B: -158 }, HELD = 46, EDGE_AT = FOLD.long * Math.cos(Math.asin((HELD - 5) / FOLD.long));
  const edge = (t, dur, x, y) => ["LH", "RH"].map((limb, i) => ({ t, dur, limb, to: his(x, y, ROW + (i ? 18 : -18)), arc: 0 }));
  function padsAt(S) {
    const { t } = S, off = PUSH[1] + 0.25; if (t < GRAB) return [lies(FAR.A, 10), lies(FAR.B, 10)]; if (t > off + 0.2) return [lies(NEAR.A, 10), lies(NEAR.B, 10)];
    const H = lv(S.mate.L.hand, S.mate.R.hand, 0.5), held = ease(clamp01((t - GRAB) / 0.1)) * (1 - ease(clamp01((t - off) / 0.1))), tip = held * Math.asin(clamp01((H.y - 5) / FOLD.long)) / deg, k = ease(clamp01((t - PUSH[0]) / (PUSH[1] - PUSH[0]))), b = lerp(FAR.B, NEAR.B, k);
    return [lies(Math.max(FAR.A, b + FOLD.long), 10), lies(b, 10, 1, 0, tip)];
  }
  const goes = (t, [a, b]) => clamp01((t - a) / (b - a)), DROPS = [2, 2.9], TAKES = { A: [23.4, 24.1], B: [22.8, 23.5] };
  const padNow = (S, k) => { const P = k === "A" ? S.P : S.mate, { t } = S, on = padsAt(S)[k === "A" ? 0 : 1]; return t < DROPS[1] ? midway(worn(P), on, goes(t, DROPS)) : t < TAKES[k][0] ? on : midway(on, worn(P), goes(t, TAKES[k])); };
  const carriedPad = (k) => { const draw = (cam, run, S) => padSvg(cam, padNow(S, k), PADS[k]); return [{ from: DROPS[0], draw }, { till: DROPS[0], front: 1, draw }]; };

  const BARK = "#9a7350";
  const root = { draw: (cam) => { const ps = [[-3, 30], [-24, 24], [-46, 30], [-72, 20], [-100, 26], [-136, 12], [-168, -6], [-196, -40], [-206, -84]].map(([x, z]) => cam.p(V(x, 2, z))); return line2(ps, INK, 9.5) + line2(ps, BARK, 5.5); } };
  const tree = { draw: (cam) => { const P = (y, w) => cam.p(add(V(-236, y, -236), mul(cam.R, w))); return [[-34, 330, 62], [40, 345, 58], [0, 400, 70]].map(([x, y, r]) => { const [a, b] = P(y, x); return `<circle cx="${f1(a)}" cy="${f1(b)}" r="${r}" fill="#9fc98a" stroke="${INK}" stroke-width="2.4"/>`; }).join("") + shape([P(0, -20), P(26, -11), P(330, -8), P(330, 8), P(26, 11), P(0, 20)], BARK, 2.4); } };
  const STONES = [stone({ at: [-44, 44], r: 19, high: 8 }), stone({ at: [-112, 42], r: 17, high: 7.5, k: 3 }), stone({ at: [-180, 42], r: 19, high: 8, k: 2 })];

  const crack = { draw: (cam, run, S) => { const at = (f) => [[71, 158], [66, 146], [70, 134], [65, 124], [68, 112], [63, 100], [67, 88], [62, 74]].map(([u, v], i) => cam.p(S.w.at(u + f * Math.sin((i / 7) * Math.PI), v, 0.2))); return shape([...at(-2.2), ...at(2.2).reverse()], INK, 1.4); } };

  const SCRUB = [20.1, 21.1], DABS = [[14, 7, 6], [-13, 9, 5], [4, 13, 6.5], [20, -3, 4], [-17, -4, 4.5], [0, -12, 5], [13, -10, 4]];
  const chalk = { from: 15.7, draw: (cam, run, S) => { const left = 1 - ease(goes(S.t, SCRUB)), there = ease(goes(S.t, [15.7, 16.2])); return left < 0.02 ? "" : `<g opacity="${(there * Math.min(1, left * 1.3)).toFixed(2)}">${[[12, 134], [-24, 126]].map(([u, v]) => DABS.map(([a, b, r]) => { const [x, y] = cam.p(S.w.at(u + a * 1.25, v + b, 0.3)); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 0.75)}" ry="${r}" fill="#fff"/>`; }).join("")).join("")}</g>`; } };
  const brush = { from: 20, till: 21.25, front: 1, draw: (cam, run, S) => { const H = S.mate.R.H, a = H.at || H.W, tip = add(a, V(9, 2, -3)), end = add(a, V(-9, -5, 5)), p = cam.p(tip), q = cam.p(end), n = norm(V(tip.x - end.x, tip.y - end.y, tip.z - end.z)), b = cam.p(add(tip, mul(n, 5)));
    return line2([q, p], INK, 6.5) + line2([q, p], "#c98b4e", 3.5) + line2([p, b], INK, 11) + line2([p, b], "#fff", 7.5); } };

  const signed = (ps, col, w = 1) => line2(ps, INK, 7.4 * w) + line2(ps, "#fff", 5 * w) + line2(ps, col, 3.4 * w);
  const shown = (t, a, b, into = 0.25) => ease(clamp01((t - a) / into)) * (1 - ease(clamp01((t - b) / 0.25))), faded = (k, svg) => (k < 0.02 ? "" : `<g opacity="${k.toFixed(2)}">${svg}</g>`);
  const WAY = [[6, 142], [70, 112], [134, 68], [192, 22]];
  function wayDown(cam, t, [a, b]) { const k = ease(clamp01((t - a) / 0.8)); if (t < a || t > b + 0.3 || Math.abs(cam.C.z) < 0.2) return ""; const all = [...Array(25)].map((_, i) => { const e = (i / 24) * (WAY.length - 1), j = Math.min(WAY.length - 2, Math.floor(e)); return cam.p(V(lerp(WAY[j][0], WAY[j + 1][0], e - j), lerp(WAY[j][1], WAY[j + 1][1], e - j), Math.sign(cam.C.z) * (HALF + 1))); }), ps = all.slice(0, Math.max(2, Math.round(25 * k))), [p, q] = ps.slice(-2), g = Math.atan2(q[1] - p[1], q[0] - p[0]), barb = [0.62, -0.62].map((w) => [q[0] - 15 * Math.cos(g + w), q[1] - 15 * Math.sin(g + w)]), head = [barb[0], q, barb[1]];
    return faded(shown(t, a, b), line2(ps, INK, 8) + line2(ps, "#fff", 5.4) + line2(ps, LIME, 3.6, 'stroke-dasharray="11 7"') + signed(head, LIME, 1.05)); }
  const TAPS = [8.22, 8.42, 8.62], HOLLOW = [9.07, 9.29];
  const knocks = (cam, t) => [...TAPS.map((a) => [a, 0]), ...HOLLOW.map((a) => [a, 1])].map(([a, hollow]) => { const e = (t - a) / (hollow ? 0.3 : 0.2); if (e < 0 || e > 1) return ""; const [x, y] = cam.p(hollow ? V(-22, 116, 66) : V(-27, 133, 12)); return faded(1 - e * e, [-2.5, -1.9, -1.3, -0.7].map((g) => (hollow ? "" : line2([14, 21].map((r) => [x + (r + 4 * e) * Math.cos(g), y + (r + 4 * e) * Math.sin(g)]), INK, 2.4))).join("") + (hollow ? [15, 22, 29].map((r) => line2([...Array(9)].map((_, i) => { const g = -2.5 + (i / 8) * 1.9; return [x + (r + 5 * e) * Math.cos(g), y + (r + 5 * e) * Math.sin(g)]; }), INK, 2)).join("") : "")); }).join("");
  const verdict = (cam, at, good) => { const [x, y] = cam.p(at); return good ? signed([[x - 8, y], [x - 2, y + 7], [x + 9, y - 8]], LIME) : signed([[x - 9, y - 9], [x + 9, y + 9]], RED, 1.1) + signed([[x + 9, y - 9], [x - 9, y + 9]], RED, 1.1); };

  const eyes = (list) => list.map(([t, x, y, z]) => [t, ...onFront(x, y, z)]), up = (x, y, z, turn, knee) => ({ floor: [x, z, y], turn, knee });
  const GUARD = { LH: { touch: "pel", off: [-31, 20, -14] }, RH: { touch: "pel", off: [-31, 20, 14] } };
  const scrubs = [...Array(7)].map((_, i) => ({ t: SCRUB[0] + 0.142 * i, dur: 0.142, limb: "RH", to: { rel: [i % 2 ? -14 : 1, i % 2 ? -14 : -21, 31] }, arc: 0 }));
  const taps = (list, near, off) => list.flatMap((t) => [{ t: t - 0.1, dur: 0.1, limb: "RH", to: hand(...near), arc: 0 }, { t, dur: 0.13, limb: "RH", to: hand(...off), arc: 0 }]);
  const plain = (holds) => Object.fromEntries(Object.entries(holds).map(([k, h]) => [k, h && { ...h, tone: "plain" }]));
  const GAP = { a: -50, b: -173, at: -111.5 }, OFF = 1.25, FALL = dropOf(OFF, 140, 97, 62), LAND = (v, ks) => [[OFF, v], ...ks.map(([t, w]) => [FALL.hit + t, w])];
  const rims = { from: FALL.hit - 0.05, front: 1, draw: (cam) => (cam.C.z < 0.2 ? "" : [["A", GAP.a], ["B", GAP.b]].map(([k, x]) => slab(cam, V(x, FOLD.high / 2, 52), [V(FOLD.long, 0, 0), V(0, 0, 28), V(0, FOLD.high, 0)], ...PADS[k])).join("")) };
  const warned = { from: 0, draw: (cam, run, S) => { const [l, r] = [GAP.b + 46, GAP.a - 46], q = [[l, -46], [r, -46], [r, 66], [l, 66]].map(([x, z]) => cam.p(V(x, 0.5, z))); return faded(shown(S.t, 0.15, 99), `<path d="${path2(q)}" fill="${RED}" opacity=".42"/><path d="${path2(q)}" fill="none" stroke="${RED}" stroke-width="2.6" stroke-dasharray="7 5"/>`); } };
  const still = (k, x) => ({ draw: (cam) => padSvg(cam, lies(x, 10), PADS[k]) });
  const gap = {
    dur: 5.4, mate: null, tall: [[0, 262], [1, 262], [2.4, 226], [5.4, 226]], eye: eyes([[0, -68, 108, 10], [1, -68, 108, 10], [2.2, -104, 66, 10], [5.4, -104, 66, 10]]), pace: [[0, 1], [OFF - 0.1, 1], [OFF + 0.06, 0.45], [FALL.hit + 0.35, 0.45], [FALL.hit + 0.7, 1], [5.4, 1]],
    start: { LH: "p", RH: "q", LF: "c", RF: "d" }, moves: [{ t: 0.25, dur: 0.45, limb: "LF", to: "e" }, { t: OFF - 0.28, dur: 0.24, limb: "RF", to: { rel: [7, -74, 4] }, arc: 5 }, { t: OFF - 0.14, dur: 0.24, limb: "LF", to: { rel: [7, -70, 6] }, arc: 5 }],
    keys: { u: 10, ...Object.fromEntries(["v", "out"].map((k, i) => [k, [[0, -46, 118], [0.3, -46, 120], [0.8, -47, 138], [OFF - 0.2, -48, 142], [OFF, -52, 140], [5.4, -52, 140]].map(([t, x, y]) => [t, onFront(x, y, 0)[1 + i]])])), twist: 0, sho: 0, lean: [[0, 4], [5.4, 4]], chin: 0.1, frog: 0.7 },
    mat: { from: OFF, touch: FALL.hit, keys: { y: [...FALL.keys, [FALL.hit + 0.42, 36], [FALL.hit + 0.62, 24], [5.4, 24]], x: LAND(-52, [[0, -104], [0.2, -118], [0.62, -160], [4, -161]]), side: 10, back: LAND(2, [[0, 10], [0.2, 2], [0.62, 14], [1.2, -7], [4, -9]]), chin: LAND(0, [[0, 16], [0.6, 24], [1.3, 20], [4, 22]]),
      fx: LAND(-24, [[0, GAP.at + 9], [4, GAP.at + 9]]), fy: LAND(62, [[-0.02, 13], [0.06, 4.5], [0.1, 4.5], [0.26, 11], [4, 11]]), lag: LAND(16, [[0, 0], [0.06, 9], [0.1, 9], [0.26, 2.5], [4, 2.5]]), lagx: LAND(0, [[0, 26], [4, 26]]), toe: LAND(-20, [[0, 0], [0.1, 0], [0.26, 20], [4, 20]]), toel: LAND(-20, [[0, 0], [4, 0]]), apart: 12, knee: LAND(0.3, [[0, 0.1], [0.3, 0.1], [4, 0.1]]), kneel: LAND(0.3, [[0, 0.3], [0.5, 1.6], [4, 1.6]]),
      hu: LAND(4, [[0, 14], [0.6, 16], [4, 10]]), hv: LAND(34, [[0, 2], [0.6, -4], [1.3, -16], [4, -16]]), hf: LAND(20, [[0, 30], [0.6, 28], [1.3, 34], [4, 34]]), prop: LAND(0, [[0.8, 0], [1.5, 1], [4, 1]]), px: -121, py: 42, pc: 11, pz: 9, fist: LAND(0, [[0.9, 0], [1.5, 0.6], [4, 0.6]]) } },
    props: [tree, root, STONES[0], crack, warned, still("B", GAP.b), still("A", GAP.a), rims], over: (cam, { t, P }) => faded(shown(t, FALL.hit + 0.16, 99, 0.12), soreSvg(cam, P.R.ankle)), beats: [{ t: 0, show: [] }],
  };

  const BLOCK = [[4, 205], [-90, 118], [-177, 204.8]], BLOCK_END = -205 * Math.sin(4 * deg) + 118 + 204.8 * Math.sin(3 * deg), HIGH_UP = 205 * Math.cos(4 * deg), onBlock = (x, y, z) => { const c = Math.cos(4 * deg), s = Math.sin(4 * deg); return [z, y * c - x * s, -x * c - y * s]; };
  const T_STUCK = 6.4, L = walks([[0, 40, 12, 0], [0.3, 40, 12, 0], ...trip(0.3, 1, [[40, 12, 0], [82, 12, 0]]), [1.9, 82, 12, 0], ...trip(1.9, 3.3, [[82, 12, 0], [74, 12, -70], [48, 12, -165], [6, 12, -180]]), [4.2, 6, 12, -180], ...trip(4.2, 5.2, [[6, 12, -180], [26, 12, -150], [44, 12, -90]]), [CALM, 44, 12, -90]], [[0.3, 1, 0.24, 1, HIGH_UP], [1.9, 3.3, 0.24, 1, HIGH_UP], [4.2, 5.2, 0.24, 1, HIGH_UP]], (f, yaw, sg) => HIS([f[0], f[1], HIGH_UP], yaw, sg));
  const stuckAt = [...Array(Math.round(T_STUCK * 10) + 1)].map((_, i) => i / 10), steep = (cam, t, from, x0, x1) => { const k = ease(clamp01((t - from) / 0.45)), side = 71 * Math.sign(cam.C.z); if (t < from || Math.abs(cam.C.z) < 0.2) return ""; const a = cam.p(V(x0, HIGH_UP - 14, side)), b = cam.p(V(x1, 12, side)), q = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; return line2([a, q], "#fff", 7, 'opacity=".85"') + line2([a, q], RED, 3.6, 'stroke-dasharray="9 7"') + (k > 0.3 ? arrow([q[0] - (b[0] - a[0]) * 0.08, q[1] - (b[1] - a[1]) * 0.08], q, RED, 6) : "") + faded(shown(t, from + 0.45, 99, 0.15), verdict(cam, V((x0 + x1) / 2, HIGH_UP * 0.52, side), false)); };
  const stuck = {
    dur: T_STUCK, wall: BLOCK, scenery: boulder({ half: 70, back: [[BLOCK_END, 0]], bare: [-230, 4, 110] }), tall: 436, eye: [0, ...onBlock(16, 184, 10).slice(1)], pace: null, holds: { k: null, k2: null },
    start: { LH: HANGS, RH: HANGS, ...L.start }, moves: [...L.moves, ...both(5.2, 0.5, { rel: [20, -18, 16] })],
    keys: { ...Object.fromEntries(["u", "v", "out"].map((k, i) => [k, stuckAt.map((t) => [t, onBlock(L.at(t)[0], HIGH_UP + 95, L.at(t)[1])[i]])])), twist: stuckAt.map((t) => [t, L.at(t)[2]]), sho: stuckAt.map((t) => [t, 0.38 * L.at(t)[2]]), frog: 0.3,
      lean: [[0, 3], [0.95, 3], [1.3, 24], [1.75, 24], [2.1, 2], [3.2, 2], [3.55, -22], [4.05, -22], [4.4, 2], [T_STUCK, 2]], chin: [[0, 0.1], [0.95, 0.1], [1.3, -0.5], [1.75, -0.5], [2.1, 0], [3.2, -0.1], [3.55, 0.5], [4.05, 0.5], [4.4, 0], [T_STUCK, 0]] },
    mate: { start: { LH: HANGS, RH: HANGS, ...Object.fromEntries([["LF", -1], ["RF", 1]].map(([l, sg]) => [l, MATES([-112, 26 + 9 * sg, 0], 0)])) }, moves: both(5.5, 0.5, { rel: [18, -20, 17] }), keys: { x: -120, z: 26, yaw: 0, v: 95, lean: 0, chin: 0.75 } },
    props: [tree, stone({ at: [-52, -52], r: 19, high: 12 })], over: (cam, { t }) => steep(cam, t, 1.25, 105, BLOCK_END + 2) + steep(cam, t, 3.5, -15, -1), beats: [{ t: 0, show: [] }],
  };
  Object.assign(SCENES, {
    outdoor: {
      wall: ROCK, face: 0, scenery: boulder({ half: HALF, back: [[END, 0]], bare: [-260, 6, 120] }), dur: LONG, cam: [-26, 11],
      pace: [[0, 1.4], [1.8, 1.4], [2.15, 1], [12, 1], [12.3, 1.2], [13.2, 1.2], [13.5, 1], [14.6, 1], [14.9, 1.25], [16, 1.25], [16.3, 1], [18.7, 1], [18.9, 1.25], [19.3, 1.25], [19.6, 1], [20.4, 1], [20.7, 1.3], [21.4, 1.3], [21.7, 1], [23.1, 1], [23.5, 1.5], [LONG, 1.5]],
      tall: [[0, 300], [2.4, 300], [4.2, 400], [7.8, 400], [8.35, 215], [9.62, 215], [10.9, 310], [13.7, 310], [15.5, 340], [16.9, 410], [19.7, 410], [20.5, 310], [22.4, 330], [LONG, 330]],
      eye: eyes([[0, -165, 100, 10], [2.3, -165, 100, 10], [4.2, 88, 160, 30], [7.78, 88, 160, 30], [8.35, -30, 116, 30], [9.62, -30, 116, 30], [10.9, -188, 92, 10], [12.7, -188, 92, 10], [13.9, -140, 92, 10], [15.2, -60, 118, 10], [16.9, 10, 165, 10], [18.2, 72, 160, 20], [19.7, 72, 160, 20], [20.7, -110, 98, 10], [22.4, -120, 98, 15], [LONG, -120, 98, 20]]),
      holds: plain({ j: { kind: "jug", u: 12, v: 134, size: 1.2 }, k: { kind: "edge", u: 60, v: 118, like: { w: 14, d: 12, deep: 7 } }, k2: { kind: "edge", u: 74, v: 116, like: { w: 12, d: 11, deep: 6 } }, l: { kind: "jug", u: -24, v: 126 }, p: { kind: "jug", u: -18, v: 164, size: 1.05 }, q: { kind: "jug", u: 36, v: 164, size: 1.05 }, c: { kind: "foot", u: -10, v: 44 }, d: { kind: "foot", u: 24, v: 72 }, e: { kind: "foot", u: -6, v: 104 } }),
      start: { LH: STRAPS, RH: STRAPS, ...C.start },
      moves: [...C.moves, ...both(2, 0.5, HANGS),
        { t: 7.82, dur: 0.3, limb: "RH", to: hand(-46, 134, 12), arc: 0 }, ...taps(TAPS, [-37, 131, 12], [-46, 134, 12]), { t: 8.76, dur: 0.2, limb: "RH", to: hand(-41, 117, 58), arc: 0 }, ...taps(HOLLOW, [-32, 115, 62], [-42, 113, 52]), { t: 9.68, dur: 0.35, limb: "RH", to: HANGS, arc: 2 },
        { t: 14.45, dur: 0.4, limb: "LH", to: "l" }, { t: 14.55, dur: 0.4, limb: "RH", to: "j" }, { t: 15, dur: 0.38, limb: "LF", to: "c" }, { t: 15.3, dur: 0.38, limb: "RF", to: "d" }, { t: 15.5, dur: 0.35, limb: "LH", to: "p" }, { t: 15.75, dur: 0.35, limb: "RH", to: "q" }, { t: 16.05, dur: 0.38, limb: "LF", to: "e" }, { t: 16.3, dur: 0.35, limb: "RH", to: { hold: "q", grip: "press" } }, { t: 16.35, dur: 0.35, limb: "LH", to: { hold: "p", grip: "press" } },
        { t: 16.45, dur: 0.33, limb: "RF", to: { at: [58, 146, 42], turn: 50, knee: [0.9, 0.6, 0.1] }, arc: 6 }, { t: 16.78, dur: 0.36, limb: "RF", to: up(22, TOP, 52, 34, [0.9, 0.5, -0.5]), arc: 4, up: 16 }, { t: 17.06, dur: 0.4, limb: "LH", to: { rel: [14, -30, 18] }, arc: 6 }, { t: 17.06, dur: 0.4, limb: "RH", to: { rel: [14, -28, 20] }, arc: 9 }, { t: 17.1, dur: 0.28, limb: "LF", to: { at: [-10, 158, 30], turn: 15 }, arc: 8 }, { t: 17.38, dur: 0.36, limb: "LF", to: up(22, TOP, 12, 12), arc: 4, up: 18 }, ...both(17.6, 0.4, HANGS),
        ...OFF_TOP[0].moves, ...OFF_TOP[1].moves, ...both(23.2, 0.35, STRAPS)],
      keys: { ...along(C.at, [[0, 95], [13.65, 95], [14, 104], [14.9, 104], [15.25, 108], [15.65, 116], [16, 124], [16.3, 148], [16.6, 183], [16.85, 188], [17.12, 191], [17.82, TOP + 92], [17.84, TOP + 92], ...OFF_TOP[0].y, [RESTED - 0.1, OFF_TOP[0].y[2][1]], ...OFF_TOP[1].y, [20.3, 95], [LONG, 95]]),
        lean: [[0, 6], [14.4, 6], [14.9, 2], [16, 4], [16.55, 44], [17.05, 54], [17.9, 10], [LONG, 5]], armL: null, armR: null, shrug: 2, frog: [[0, 0.3], [14.5, 0.3], [15.1, 0.7], [17.15, 0.7], [17.55, 0.3], [LONG, 0.3]], chin: [[0, 0.1], [2, 0.1], [2.8, 0.1], [7.6, 0.1], [8.2, 0.05], [LONG, 0.05]] },
      mate: { start: { LH: STRAPS, RH: STRAPS, ...M.start },
        moves: [...M.moves, ...both(2, 0.5, HANGS),
          ...UPON.moves,
          ...steps([[1.42, 0.22, "LF", 24, 54, TOP, 270], [1.62, 0.22, "RF", 34, 54, TOP, 360], [1.81, 0.2, "LF", 34, 36, TOP, 360]], MATES).map((m) => ({ ...m, t: m.t + UPWARD })),
          ...DOWN_AGAIN.moves,
          ...edge(GRAB - 0.3, 0.3, FAR.B - 44, 22), ...edge(GRAB, 0.26, FAR.B + 46 - EDGE_AT, HELD), ...edge(PUSH[0], PUSH[1] - PUSH[0], NEAR.B + 46 - EDGE_AT, HELD), ...edge(PUSH[1] + 0.02, 0.24, NEAR.B - 44, 20), ...both(PUSH[1] + 0.3, 0.35, HANGS),
          ...["LH", "RH"].map((limb) => ({ t: 14.7, dur: 0.35, limb, to: GUARD[limb], arc: 2 })), ...both(16.35, 0.4, HANGS),
          ...steps([[16.95, 0.3, "LF", -116, -72, 0, -12], [17.2, 0.3, "RF", -122, -62, 0, -12], [17.45, 0.25, "LF", -118, -88, 0, -12]], MATES), { t: 19.8, dur: 0.3, limb: "RH", to: { rel: [1, -21, 31] }, arc: 0 }, ...scrubs, { t: 21.12, dur: 0.35, limb: "RH", to: HANGS, arc: 2 },
          ...both(23.2, 0.35, STRAPS)],
        keys: { x: sampled((t) => M.at(t)[0]), z: sampled((t) => M.at(t)[1]), yaw: sampled((t) => M.at(t)[2]),
          v: [[0, 95], [UPWARD - 0.05, 93], [UPWARD, 93], ...UPON.y, [DOWNWARD - 0.16, TOP + 92], ...DOWN_AGAIN.y,
            [GRAB - 0.5, 92], [GRAB, 60], [GRAB + 0.32, 78], [PUSH[1], 78], [PUSH[1] + 0.25, 60], [PUSH[1] + 0.95, 93], [14.4, 95], [14.6, 98], [15, 88], [16.6, 88], [17, 98], [17.5, 95], [19.4, 95], [19.65, 103], [21.75, 103], [22.15, 95], [LONG, 95]],
          lean: [[0, 0], [UPWARD, 4], [UPWARD + 0.9, 8], [UPWARD + 1.3, 0], [GRAB - 1.1, 0], [GRAB, 58], [GRAB + 0.28, 54], [PUSH[1], 54], [PUSH[1] + 0.25, 60], [PUSH[1] + 1.15, 4], [14.4, 2], [14.65, 8], [16.5, 8], [17.1, 0], [19.9, 4], [LONG, 0]], chin: [[0, 0.1], [6, 0.1], [6.5, -0.4], [7.5, -0.2], [8, 0.1], [14.4, 0.1], [15, 0.25], [16.5, 0.5], [17.9, 0.5], [19.1, 0.1], [LONG, 0]] } },
      props: [tree, root, ...STONES, crack, ...carriedPad("B"), ...carriedPad("A"), chalk, brush],
      over: (cam, { t }) => wayDown(cam, t, [6.5, 8.2]) + wayDown(cam, t, [17.9, 19.8]) + knocks(cam, t) + faded(shown(t, 8.72, 9.7, 0.15), verdict(cam, V(-28, 158, 20), true)) + faded(shown(t, 9.34, 9.75, 0.1), verdict(cam, V(-22, 116, 68), false)),
      beats: [{ id: "who", t: 0, still: 1.98 }, { id: "down", t: 2, still: 7.62 }, { id: "rock", t: 7.72, still: 9.62 }, { id: "pads", t: 9.66, still: 13.48 }, { id: "low", t: 13.5, still: 19.43 }, { id: "leave", t: 19.45, still: 24.4 }].map((b) => ({ show: [], ...b })),
      mistakes: { gap, stuck },
    },
  });
  Object.assign(CURES, {
    outdoor: {
      gap: { beat: "pads", from: GRAB - 0.1, to: PUSH[1] + 0.38, size: 300, ring: "mate:hands" },
      stuck: { beat: "down", from: UPWARD - 0.2, to: DOWNWARD + 0.42, size: 400, ring: "mate:feet" },
    },
  });
  Object.assign(WHYS, {
    "top-outdoor": [
      { scene: "outdoor", from: 0.1, to: 1.95, rate: 0.9, signs: [{ arrow: { at: onFront(-112, 12, 42) }, to: "down", into: 1, long: 34, skip: 4, bad: 1, at: 0.7 }, { arrow: { at: onFront(-204, 6, -72) }, to: "down", into: 1, long: 34, skip: 4, bad: 1, at: 1.2 }] },
      { scene: "outdoor", mistake: "gap", from: 0.75, to: FALL.hit + 0.6, rate: 1.2, bad: 1, signs: [{ ring: "R.foot", at: FALL.hit + 0.08 }] },
      { scene: "outdoor", from: 3.9, to: DOWNWARD + 0.6, rate: 1.4, good: 1, signs: [{ way: "mate:pel", since: DOWNWARD - 0.15, at: DOWNWARD + 0.25 }] },
      { from: GRAB - 0.05, to: PUSH[1] + 0.4, good: 1, signs: [{ ring: "mate:hands", at: GRAB + 0.1 }] },
      { from: SCRUB[0] + 0.1, to: LONG - 0.15, rate: 1.25, good: 1 },
    ],
  });
}
{
  const LEAN = 15, [CL, SL] = [Math.cos(LEAN * deg), Math.sin(LEAN * deg)];
  const room = (t, x, y, z = 0) => [t, z, y * CL - x * SL, -x * CL - y * SL], keysOf = (hips) => ({ u: hips.map((h) => [h[0], h[1]]), v: hips.map((h) => [h[0], h[2]]), out: hips.map((h) => [h[0], h[3]]) });
  const STANDS = [-80, 95], FLAT = { LF: { floor: [-68, -12], turn: 6 }, RF: { floor: [-68, 12], turn: 6 } };
  const go = (t, dur, limb, to, arc = limb[1] === "H" ? 11 : 8) => ({ t, dur, limb, to, arc });
  const HOLDS = { h1: { kind: "jug", u: -20, v: 140 }, h2: { kind: "jug", u: 17, v: 148 }, h3: { kind: "jug", u: -16, v: 171 }, h4: { kind: "edge", u: 24, v: 200 }, h5: { kind: "edge", u: -12, v: 230 }, h6: { kind: "jug", u: 20, v: 250 }, h7: { kind: "jug", u: -5, v: 272, size: 1.35 },
    p: { kind: "foot", u: -22, v: 42 }, q: { kind: "foot", u: 20, v: 40 }, r: { kind: "foot", u: 19, v: 67 }, s: { kind: "foot", u: -20, v: 82 }, y: { kind: "foot", u: 24, v: 106 }, z: { kind: "foot", u: -16, v: 114 }, k: { kind: "foot", u: 46, v: 86 } };
  const NEW_FOOT = { hold: "k", turn: 58, knee: [1.1, 0.25, 0.3] };
  const AT = { h1: [0, 90, 32], h3: [0, 98, 31], h4: [5, 120, 28], h5: [0, 136, 28], h6: [0, 151, 28], h7: [0, 165, 28], long: [2, 163, 38] }, hips = (t, k, d = [0, 0, 0]) => [t, ...AT[k].map((v, i) => v + d[i])];
  const ON_IN = 1.03, pullOn = (t, [lh, rh, lf, rf]) => [go(t, 0.42, "LH", lh, 8), go(t + 0.07, 0.42, "RH", rh, 8), go(t + 0.34, 0.42, "RF", rf), go(t + 0.62, 0.42, "LF", lf)];
  function letGo(t0, [u, v, out]) {
    const y = v * CL - out * SL, x = -v * SL - out * CL, touch = Math.min(90, y - 7), d = dropOf(t0, y, touch, Math.max(54, Math.min(62, touch - 14))), e = (t) => clamp01((t - t0) / (d.still - t0)), high = y > 106, feet = high ? 0.1 : Math.max(0.46, d.hit - t0 + 0.02);
    return { hit: d.hit, low: d.still, hips: d.keys.map(([t, h]) => room(t, lerp(x, -86, e(t)), h, lerp(u, 0, e(t)))),
      moves: [...["LF", "RF"].map((l) => go(d.hit - feet + (high ? 0.04 : 0), feet, l, FLAT[l], high ? 0 : 10)), ...["LH", "RH"].map((l) => go(t0 - 0.14, 0.3, l, { rel: [18, -14, 24] }, 17))] };
  }
  const armsDown = (t, dur = 0.6) => ["LH", "RH"].map((l) => go(t, dur, l, DOWN));
  const upper = (t) => ({ end: t + 1.35, moves: [go(t, 0.34, "RF", "y"), go(t + 0.28, 0.4, "RH", "h6"), go(t + 0.66, 0.32, "LF", "z"), go(t + 0.95, 0.4, "LH", "h7")], hips: [hips(t, "h5"), hips(t + 0.68, "h6"), hips(t + 0.95, "h6"), hips(t + 1.35, "h7")], up: [[t + 0.28, 5], [t + 0.68, 6], [t + 0.95, 6], [t + 1.35, 7]] });
  const fromTop = (t) => { const d = letGo(t + 0.44, AT.long); return { ...d, hips: [hips(t, "h7"), hips(t + 0.42, "long"), ...d.hips], moves: [go(t, 0.38, "RF", { rel: [3, -72, 6] }, 10), go(t + 0.03, 0.38, "LF", { rel: [3, -72, 9] }, 10), ...d.moves] }; };

  const CARD = { w: 92, h: 164, at: [79, -18], x: 17, gap: 20.4, slot: 13.4 }, GOOD = ["#eee8ff", "#dff5cf"], HARD = ["#eee8ff", "#ffd6dd"], NO = "#ff5d78";
  const grown = (t, at, dur = 0.3) => ease(clamp01((t - at) / dur));
  function panel({ dots = {}, goes = [], cut = -9, clock = null, moon = null }) {
    return { draw: (cam, run, { t, w }) => {
      const [ex, ey] = cam.p(run.eye(t)), X = ex + CARD.at[0] - CARD.w / 2, Y = ey + CARD.at[1], c = grown(t, cut, 0.5), y = (n) => Y + 64.5 - (n - 1) * CARD.gap - (n > 5 ? 2 : n > 3 ? 1 : 0) * 5 * c + 3 * (1 - c);
      const is = (n) => (dots[n] || []).filter((k) => k[0] <= t).pop(), col = (n) => { const k = is(n); return k ? (k[1] > 0 ? LIME : NO) : "#fff"; }, rod = (x, a, b, fill, wide, more = "") => line2([[x, a], [x, b - 0.1]], fill, wide, more); let s = "";
      for (let n = 1; n < 8; n++) { const k = is(n), h = run.x.holds["h" + n]; if (k) s += `<path d="${path2(ring(24, (a) => cam.p(w.at(h.u + 17 * Math.cos(a), h.v + 17 * Math.sin(a), 0.4))))}" fill="${col(n)}" opacity="${(0.6 * grown(t, k[0])).toFixed(2)}"/>`; }
      s += `<rect x="${f1(X)}" y="${f1(Y - CARD.h / 2)}" width="${CARD.w}" height="${CARD.h}" rx="11" fill="#fffdf8" stroke="${INK}" stroke-width="2.4"/>`;
      for (const [a, b, [plain, fill]] of [[1, 3, GOOD], [4, 5, HARD], [6, 7, GOOD]]) { const top = y(b) - 10, low = y(a) + 10, p = (f, o) => `<path d="M${f1(X + 9)} ${f1(top)}h${CARD.w - 18}q4 0 4 4V${f1(low - 4)}q0 4 -4 4h-${CARD.w - 18}q-4 0 -4 -4V${f1(top + 4)}q0 -4 4 -4z" fill="${f}" opacity="${o.toFixed(2)}"/>`; s += p(plain, 1) + (c ? p(fill, c) : ""); }
      const x0 = X + CARD.x; s += line2([[x0, y(1)], [x0, y(7)]], INK, 1.7);
      for (let n = 1; n < 8; n++) { const k = is(n), v = y(n), r = 6.6 * (k ? 1 + 0.5 * Math.sin(Math.PI * clamp01((t - k[0]) / 0.45)) : 1); s += `<circle cx="${f1(x0)}" cy="${f1(v)}" r="${f1(r)}" fill="${col(n)}" stroke="${INK}" stroke-width="2"/>` + (!k ? "" : k[1] > 0 ? line2([[x0 - 3, v], [x0 - 0.8, v + 2.6], [x0 + 3.3, v - 2.8]], INK, 2) : [1, -1].map((g) => line2([[x0 - 2.5, v - 2.5 * g], [x0 + 2.5, v + 2.5 * g]], "#fff", 2.2)).join("")); }
      for (const g of goes) { const x = x0 + 20 + g.slot * CARD.slot, a = y(g.from), t0 = g.up[0][0], last = g.up[g.up.length - 1][0];
        if (g.plan != null && t >= g.plan) s += `<g opacity="${grown(t, g.plan).toFixed(2)}">${rod(x, a, y(7), INK, 9.6, 'opacity=".5"')}${rod(x, a, y(7), "#fffdf8", 6.8)}</g>`;
        if (t < t0 || t >= (g.till ?? 1e9)) continue; const n = track(g.up, 1, false)(t), i = Math.min(6, Math.floor(n)), top = lerp(y(i), y(i + 1), n - i); s += rod(x, a, top, INK, 9.8) + rod(x, a, top, g.off ? ORG : LAV, 6);
        if (clock && g.timed) clock.ticks.forEach((at, j) => { if (t >= at - 0.15) s += `<g opacity="${grown(t, at - 0.15).toFixed(2)}">${rod(x, y(g.from + j) - (j ? 2 : 0), y(g.from + j + 1) + 2, LIME, 6)}</g>`; });
        if (g.off && t >= last) s += [[INK, 5.2], [RED, 3]].map(([q, l]) => [1, -1].map((d) => line2([[x - 4, top - 4 * d], [x + 4, top + 4 * d]], q, l)).join("")).join(""); }
      if (clock && t >= clock.from && t < clock.till) { const r = 16, [cx, cy] = clock.at ? [x0 + clock.at[0], y(clock.at[1])] : [x0 + 31, y(1.62)], k = grown(t, clock.from) * (1 - grown(t, clock.till - 0.3)), to = clock.ticks.reduce((n, at) => n + grown(t, at - 0.15, 0.3), 0) / 6, at = (e, l = r) => [cx + l * Math.sin(2 * Math.PI * e), cy - l * Math.cos(2 * Math.PI * e)], e = at(to, r - 1);
        s += `<g opacity="${k.toFixed(2)}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}" fill="#fff" stroke="${clock.bad ? RED : INK}" stroke-width="2.6"/>` + (to > 0.01 ? `<path d="M${f1(cx)} ${f1(cy)}V${f1(cy - r + 1)}A${r - 1} ${r - 1} 0 ${to > 0.5 ? 1 : 0} 1 ${f1(e[0])} ${f1(e[1])}z" fill="${LIME}"/>` : "") + [0, 1, 2, 3, 4, 5].map((i) => line2([at(i / 6, r - 1.6), at(i / 6, r - (to > 0.01 && i / 6 <= to + 0.01 ? r : 5))], INK, 1.5)).join("") + line2([[cx, cy], at(to, r - 3.6)], INK, 2.8) + "</g>"; }
      if (moon != null && t >= moon) { const [cx, cy] = [x0 + 33, y(1.62)]; s += `<path transform="translate(${f1(cx)} ${f1(cy)}) scale(${f1(1.9 * grown(t, moon, 0.4))})" d="M1 -7.4a7.6 7.6 0 1 0 6.4 11.6a6.6 6.6 0 0 1 -6.4 -11.6z" fill="#ffe08a" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`; }
      return s; } };
  }

  const U1 = upper(4.25), D1 = fromTop(5.85), G1 = D1.low + 0.06, M1 = G1 + ON_IN + 0.05, U2 = upper(M1 + 1.5), D2 = fromTop(U2.end + 0.15), G2 = D2.low + 0.06, M2 = G2 + ON_IN, U3 = upper(M2 + 0.35), D3 = fromTop(U3.end + 0.25), SIT = D3.low + 0.02, TICK1 = SIT + 1.15, UP2 = SIT + 3.15, G3 = UP2 - 0.02, M3 = G3 + ON_IN + 0.05, M4 = M3 + 1.6, M5 = M4 + 1;
  const LAST = letGo(M5 + 0.9, [8, 112, 52]), TURN = LAST.low + 0.68, END = TURN + 1.1;
  function attempt(t, top, tired, last) {
    const sag = (d = [0, 0, 0]) => [d[0], d[1] - 5 * tired, d[2] + 7 * tired], moves = [go(t, 0.34, "RF", "q"), go(t + 0.18, 0.36, "LF", "p")], way = [room(t, -66, 96), hips(t + 0.5, "h1", sag())], up = [[t + 0.25, 1], [t + 0.5, 2]]; let s = t + 0.5;
    for (const [n, hand, hold, foot, on] of [[3, "LH", "h3", "RF", "r"], [4, "RH", "h4", "LF", "s"]]) if (top >= n) { moves.push(go(s, 0.34, hand, hold), go(s + 0.22, 0.5, foot, on)); way.push(hips(s + 0.38, hold, sag())); up.push([s, n - 1], [s + 0.34, n]); s += 0.62; }
    const { u, v } = HOLDS["h" + (top + 1)], hand = top === 3 ? "RH" : "LH", from = top < 3 ? "h1" : "h" + top; moves.push(go(s, 0.34, hand, { at: top < 3 ? [u, v - 11, 15] : [u, v - 19 - 6 * tired, 9] })); way.push(...(top < 3 ? [] : [hips(s, from, sag())]), hips(s + 0.32, from, sag([0, 7, 2])), hips(s + 0.58, from, sag([2, 0, 16]))); up.push([s, top], [s + 0.32, top + 0.68]);
    const [, ...at] = way[way.length - 1], d = letGo(s + 0.62, at), next = d.low + 0.44; moves.push(...d.moves, ...(last ? armsDown(d.low + 0.15) : [go(d.low + 0.06, 0.38, "LH", "h1", 8), go(d.low + 0.1, 0.38, "RH", "h2", 8)]));
    return { moves, hips: [...way, ...d.hips], up, on: [t + 0.3, s + 0.5, tired], next };
  }
  function goesOf(tops) {
    const all = []; let t = 0.05; tops.forEach((top, i) => { all.push(attempt(t, top, i / (tops.length - 1), i === tops.length - 1)); t = all[i].next; }); const end = t + 0.3, last = all[all.length - 1];
    return { end, on: all.map((a) => a.on), goes: all.map((a, slot) => ({ slot, from: 1, up: a.up, off: 1 })),
      run: { start: { LH: "h1", RH: "h2", ...FLAT }, moves: all.flatMap((a) => a.moves), keys: { ...keysOf([...all.flatMap((a) => a.hips), room(end - 0.1, -78, 92), room(end, -78, 92)]), twist: 0, shoe: 1, chin: [[0, 0.3], [last.on[1], 0.3], [end - 0.5, -0.1], [end, -0.5]] } } };
  }
  const KNOWN = { 1: [[-1, 1]], 2: [[-1, 1]], 3: [[-1, 1]], 4: [[-1, -1]], 5: [[-1, -1]], 6: [[-1, 1]], 7: [[-1, 1]] };
  const FULL = goesOf([3, 3, 3]), SOON = goesOf([4, 3, 2]), PLAIN_RUN = { mat: null, marks: [], pace: 1.15, beats: [{ t: 0, show: [] }] };
  const tight = (cam, { t, P }, on) => on.filter(([a, b, k]) => k && t > a && t < b).map(([a, , k]) => soreSvg(cam, lv(P.R.elbow, P.R.hand, 0.4), (0.5 + 0.4 * k) * grown(t, a))).join("");
  const SHOE_OFF = { from: SIT + 1, till: UP2 - 0.75, draw: (cam) => { const at = (x, y) => cam.p(V(-84 + x, y, 47 + 0.3 * x)); return cap(at(-5, 3), at(11, 2.6), 5, SOLE) + cap(at(-4, 5), at(10, 4), 6, SHOE) + cap(at(-3, 6), at(-2.4, 9.5), 7, SHOE); } };
  const from1 = (hold, from, till, x) => ({ hold, from, till, kind: "start", at: [x, 0] });
  const sat = (list) => list.map(([t, v]) => [t < 0 ? UP2 + t : SIT + t, v]);
  Object.assign(SCENES, {
    project: {
      wall: LEAN, dur: END, cam: [-46, 7], tall: 292, wide: 262, eye: [49, 142, 10], panels: [], holds: HOLDS, lapse: [U2.end + 0.1, G2 + 0.9],
      pace: [[0, 1], [U2.end, 1], [U2.end + 0.25, 1.4], [D2.hit - 0.2, 1.4], [D2.hit - 0.08, 1], [D2.low, 1], [D2.low + 0.1, 1.5], [G2 + 0.15, 1.5], [G2 + 0.4, 1.15], [U3.end, 1], [END, 1]],
      start: { LH: "h1", RH: "h2", LF: "p", RF: "q" },
      moves: [go(0.25, 0.4, "LH", "h3"), go(0.6, 0.34, "RF", "r"), go(1, 0.36, "RH", "h4"), go(1.55, 0.36, "RH", "h2", 7), go(2.1, 0.4, "RH", "h4"), go(2.45, 0.34, "LF", "s"), go(2.8, 0.36, "LH", "h5"), go(3.35, 0.36, "LH", "h3", 7), go(3.85, 0.4, "LH", "h5"), ...U1.moves, ...D1.moves,
        ...pullOn(G1, ["h3", "h2", "p", "r"]), go(M1, 0.42, "RH", "h4"), go(M1 + 0.38, 0.34, "LF", "s"), go(M1 + 0.75, 0.42, "LH", "h5"), ...U2.moves, ...D2.moves,
        ...pullOn(G2, ["h3", "h4", "s", "r"]), go(M2, 0.38, "LH", "h5"), ...U3.moves, ...D3.moves,
        ...pullOn(G3, ["h3", "h2", "p", "r"]), go(M3, 0.38, "RH", "h4"), go(M3 + 0.58, 0.38, "RH", "h2", 7), go(M3 + 1.05, 0.48, "RF", NEW_FOOT), go(M4, 0.42, "RH", "h4"), go(M5, 0.4, "LH", { at: [-9, 210, 9] }), go(M5 + 0.3, 0.32, "RF", { rel: [10, -69, 0] }, 6), ...LAST.moves, ...armsDown(LAST.low + 0.2),
        go(TURN, 0.4, "RF", { floor: [-76, 20], turn: 62 }, 0), go(TURN + 0.35, 0.4, "LF", { floor: [-66, 0], turn: -52 }, 0)],
      keys: { ...keysOf([hips(0, "h1"), hips(0.2, "h1"), hips(0.65, "h3"), hips(0.95, "h3", [-3, 2, 0]), hips(1.38, "h4", [0, -4, 2]), hips(1.85, "h3", [3, 2, 8]), hips(2.08, "h3", [0, 0, 2]), hips(2.5, "h4"), hips(2.78, "h4", [2, 4, 0]), hips(3.18, "h5", [0, -3, 2]), hips(3.65, "h4", [0, 3, 8]), hips(3.84, "h4", [0, 4, 2]), ...U1.hips, ...D1.hips,
          room(G1 + 0.45, -70, 94), hips(G1 + ON_IN, "h3", [0, -2, 2]), hips(M1, "h3"), hips(M1 + 0.44, "h4"), hips(M1 + 0.75, "h4", [2, 4, 0]), hips(M1 + 1.18, "h5"), ...U2.hips, ...D2.hips,
          room(G2 + 0.45, -68, 95), hips(G2 + ON_IN, "h4", [0, -4, 0]), ...U3.hips, ...D3.hips,
          room(SIT, -86, 62), room(UP2 - 0.3, ...STANDS), room(UP2, ...STANDS), room(G3 + 0.45, -70, 96), hips(G3 + ON_IN, "h3", [0, -2, 2]), hips(M3, "h3"), hips(M3 + 0.4, "h4", [-3, -7, 4]), hips(M3 + 0.85, "h3", [2, 0, 12]), hips(M3 + 1.05, "h3", [-6, 2, 3]), hips(M4 - 0.05, "h3", [-2, 5, 2]), hips(M4 + 0.45, "h4", [9, -4, -2]), hips(M5, "h4", [9, -4, -2]), hips(M5 + 0.36, "h4", [7, -3, 4]), hips(M5 + 0.68, "h4", [2, -10, 26]), hips(M5 + 0.88, "h4", [3, -8, 24]), ...LAST.hips, room(LAST.low + 0.12, -86, 63), room(TURN, -76, 95), room(TURN + 0.75, -74, 95, 7), room(END, -74, 95, 7)]),
        armL: null, armR: null, shrug: 4, twist: [[0, 0], [TURN, 0], [TURN + 0.75, -56], [END, -56]], chin: [[0, 0.3], [D1.hit - 0.4, 0.3], [D1.hit, -0.1], [G1 + 0.3, 0.3], [D2.hit - 0.4, 0.3], [D2.hit, -0.1], [G2 + 0.3, 0.4], [D3.hit - 0.4, 0.3], [D3.hit, -0.1], [G3, 0.3], [M3 + 0.85, 0.2], [M3 + 1.1, -0.4], [M3 + 1.4, -0.4], [M4, 0.3], [M5 + 0.6, 0.1], [LAST.low, -0.1], [TURN + 0.4, -0.2], [END, -0.2]], shoe: [[0, 1], ...sat([[0.9, 1], [1.05, 0], [-0.75, 0], [-0.6, 1]]), [END, 1]], shoeL: [[0, 1], ...sat([[1.05, 1], [1.2, 0], [-0.9, 0], [-0.75, 1]]), [END, 1]] },
      mat: { from: SIT, touch: SIT, till: UP2, over: 0.25, keys: { x: sat([[0, -86], [0.25, -86], [0.7, -112], [-0.78, -112], [-0.48, -92], [-0.2, -80], [0 - 1e-6, -80]]), y: sat([[0, 62], [0.25, 60], [0.45, 38], [0.7, 12], [-0.78, 12], [-0.5, 36], [-0.2, 94], [-1e-6, 95]]),
        back: sat([[0, 0], [0.25, -12], [0.45, -26], [0.72, -26], [1, -26], [1.35, 22], [-0.98, 22], [-0.74, -8], [-0.5, -22], [-0.2, 0], [-1e-6, 0]]), chin: sat([[0, 6], [0.7, 30], [1, 30], [1.4, -6], [-0.98, -6], [-0.7, 16], [-1e-6, 6]]), fx: sat([[0, -68], [0.3, -68], [0.7, -60], [-0.85, -60], [-0.6, -68], [-1e-6, -68]]), fy: 4, toe: 0, apart: 12, knee: sat([[0, 0.5], [0.3, 1], [0.7, 4.6], [1, 4.6], [1.4, 0.6], [-1e-6, 0.4]]),
        prop: sat([[0, 0], [0.45, 0], [0.72, 1], [1, 1], [1.12, 0.4], [1.38, 1], [-0.95, 1], [-0.7, 0], [-1e-6, 0]]), px: sat([[0, -68], [1, -68], [1.38, -141], [-1e-6, -141]]), py: sat([[0, 18], [1, 18], [1.2, 30], [1.38, 4], [-1e-6, 4]]), pz: sat([[0, 12], [1, 12], [1.2, 40], [1.4, 32], [-1e-6, 32]]), pc: sat([[0, 4], [1, 4], [1.2, 0], [-1e-6, 0]]), hu: sat([[0, 14], [0.4, 9], [1, 9], [-1, 30], [-0.45, 24], [-1e-6, 9]]), hv: sat([[0, -12], [0.5, -20], [-0.8, -20], [-1e-6, -46]]), hf: sat([[0, 26], [0.5, 30], [-0.8, 30], [-1e-6, 8]]) } },
      props: [SHOE_OFF, panel({ cut: 5.1, dots: { 1: [[-1, 1]], 2: [[-1, 1]], 3: [[0.65, 1]], 4: [[1.45, -1], [M4 + 0.45, 1]], 5: [[3.25, -1]], 6: [[4.95, 1]], 7: [[5.6, 1]] }, clock: { from: SIT + 0.6, till: UP2 - 0.3, ticks: [0, 0.42, 0.84].map((e) => TICK1 + e) }, moon: TURN,
        goes: [{ slot: 0, from: 3, up: [[M1, 3], [M1 + 0.42, 4], [M1 + 0.75, 4], [M1 + 1.17, 5]], till: U2.up[0][0] - 0.2 }, { slot: 0, from: 5, plan: U2.up[0][0] - 0.28, up: U2.up }, { slot: 1, from: 4, plan: U2.up[0][0] - 0.28, timed: 1, up: [[M2, 4], [M2 + 0.38, 5], ...U3.up] }, { slot: 2, from: 3, plan: U2.up[0][0] - 0.28, up: [[99, 3]] }, { slot: 3, from: 1, plan: U2.up[0][0] - 0.28, up: [[99, 1]] }] })],
      marks: [from1("h3", G1 + 0.2, U2.up[0][0] - 0.28, -50), from1("h5", U2.up[0][0] - 0.28, U2.end + 0.2, -46), from1("h4", G2 + 0.2, U3.end + 0.35, 32), { hold: "r", from: M3 + 0.58, till: M5 + 0.2, kind: "old" }, { hold: "k", from: M3 + 1, till: M5 + 0.2, side: "R", kind: "new", at: [9, -18] }],
      beats: [{ id: "split", t: 0, still: 5.75 }, { id: "crux", t: D1.low, still: M1 + 1.35 }, { id: "link", t: M1 + 1.45, still: U3.end + 0.2 }, { id: "rest", t: D3.low, still: TICK1 + 1 }, { id: "change", t: UP2 - 0.1, still: M4 + 0.8 }, { id: "stop", t: M5 - 0.05, still: END - 0.3 }].map((b) => ({ ...b, show: ["marks"] })),
      mistakes: {
        start: { ...PLAIN_RUN, dur: FULL.end, lapse: [0.05, FULL.end], ...FULL.run, props: [panel({ dots: KNOWN, goes: FULL.goes })], over: (cam, S) => tight(cam, S, FULL.on) },
        again: { ...PLAIN_RUN, dur: SOON.end, lapse: null, ...SOON.run, props: [panel({ dots: KNOWN, goes: SOON.goes, clock: { from: -1, till: 99, ticks: [], bad: 1, at: [31, 6.45] } })], over: (cam, S) => tight(cam, S, SOON.on) },
      },
    },
  });
  Object.assign(CURES, {
    project: {
      start: { beat: "crux", from: D1.low, to: M1 + 1.35, ring: [[0, "hold:h3"], [M1 - 0.05, "hold:h4"], [M1 + 0.7, "hold:h5"]] },
      again: { beat: "rest", from: D3.low, to: TICK1 + 1, ring: [[0, "pel"], [SIT + 0.6, "R.foot"]] },
    },
  });
  Object.assign(WHYS, {
    "top-project": [
      { scene: "project", from: 3.2, to: 5.75, rate: 1.1, signs: [{ ring: ["hold:h4", "hold:h5"], bad: 1, at: 5 }] },
      { scene: "project", mistake: "start", from: FULL.on[2][0] - 0.75, to: FULL.on[2][1] - 0.05, bad: 1, signs: [{ ring: "R.fore", at: FULL.on[2][1] - 0.7 }] },
      { scene: "project", from: D1.low, to: M1 + 1.3, rate: 1.1, good: 1, signs: [{ ring: "hold:h4", at: M1 + 0.1 }, { ring: "hold:h5", at: M1 + 0.8 }] },
      { from: SIT + 0.3, to: TICK1 + 1, good: 1, signs: [{ arrow: { at: [139.6, 91, 0] }, to: "up", into: 1, long: 30, skip: 3, at: TICK1 - 0.3 }] },
      { scene: "project", from: U2.up[0][0] - 0.28, to: U3.end + 0.05, rate: 1.5, good: 1, show: ["marks"] },
    ],
  });
}
{
  const LEANS = 7;
  const hipsOf = (list) => { const c = Math.cos(LEANS * deg), s = Math.sin(LEANS * deg); return { u: list.map(([t, , , z]) => [t, z]), v: list.map(([t, x, y]) => [t, y * c - x * s]), out: list.map(([t, x, y]) => [t, -x * c - y * s]) }; };
  const feetAt = (x, z, yaw, y = 0, ahead = 17, wide = 11) => { const a = yaw * deg, at = (f, r) => ({ floor: [x + f * Math.cos(a) + r * Math.sin(a), z - f * Math.sin(a) + r * Math.cos(a), y] }); return { LF: at(7 + ahead, -wide), RF: at(7 - ahead, wide) }; };
  const walk = (list) => list.map(([t, limb, to, dur = 0.5, up = 11]) => ({ t, dur, limb, to, arc: 0, up }));
  const both = (t, dur, to, late = 0.06) => ["LH", "RH"].map((limb, i) => ({ t: t + late * i, dur, limb, to: to[limb] || to, arc: 4 }));
  const PLACE = [stone({ at: [-36, -108], r: 24, high: 22 }), pad({ at: [-83, 17], size: [134, 114] }), stone({ at: [-46, 112], r: 25, high: 20, k: 3 })];
  const HANG = { rel: [9, -48, 5] };
  const BEHIND = { LH: { touch: "pel", off: [-33, 11, -14] }, RH: { touch: "pel", off: [-33, 11, 14] } }, LAID = { LH: { touch: "pel", off: [-19, 3, -8] }, RH: { touch: "sc", off: [-15, -20, 6] } }, OPEN = { LH: { touch: "pel", off: [-30, 18, -13] }, RH: { touch: "pel", off: [-30, 24, 12] } }, WAIST = { LH: { touch: "pel", off: [-19, 16, -10] }, RH: { touch: "pel", off: [-20, 20, 9] } };
  const OFF = 11.1, DOWN_AT = dropOf(OFF, 146, 93, 64), HIT = DOWN_AT.hit, after = (ks) => ks.map(([t, v]) => [HIT + t, v]), RISEN = HIT + 1.7;
  const sight = (cam, S) => { const e = cam.p(S.mate.head), p = cam.p(add(S.P.pel, V(-8, 2, 0))), l = Math.hypot(e[0] - p[0], e[1] - p[1]), at = (d) => [p[0] + ((e[0] - p[0]) / l) * d, p[1] + ((e[1] - p[1]) / l) * d], eye = (c, w) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6" fill="none" stroke="${c}" stroke-width="${w}"/>`; return line2([at(8), at(l - 11)], "#fff", 5, 'opacity=".9"') + line2([at(8), at(l - 11)], INK, 2.2, 'stroke-dasharray="5 4.5"') + eye(INK, 5) + eye(LIME, 2.8); };
  const AGREED = { at: "m", say: "spotUpTo" };
  Object.assign(SCENES, {
    spot: {
      wall: [[LEANS, 330]], scenery: boulder({ half: 190, back: [[70, 350], [190, 250], [240, 0]] }), dur: 19, cam: [-26, 8], lens: { whose: "mate", eye: [-114, 32], span: 32 }, handSay: { from: 5, R: "spotSpoon" },
      tall: [[0, 304], [2.5, 304], [3.4, 282], [5.4, 282], [6.4, 216], [7.4, 216], [8.4, 276], [13.4, 276], [16, 326], [19, 326]], eye: [[0, 0, 136, 100], [2.5, 0, 136, 100], [3.4, 0, 122, 100], [5.4, 0, 122, 96], [6.4, 0, 118, 88], [7.4, 0, 118, 88], [8.4, -12, 128, 92], [11, -18, 128, 92], [HIT, -18, 116, 96], [13.4, -18, 118, 92], [16, -24, 152, 96], [19, -24, 152, 96]],
      pace: [[0, 1], [OFF - 0.25, 1], [OFF, 0.235], [DOWN_AT.still, 0.235], [DOWN_AT.still + 0.3, 1], [13.5, 1.1], [13.9, 1.65], [16.3, 1.65], [16.8, 1], [19, 1]],
      holds: { a: { kind: "jug", u: 2, v: 202 }, b: { kind: "jug", u: 36, v: 200 }, c: { kind: "foot", u: 4, v: 68 }, d: { kind: "foot", u: 38, v: 64 }, e: { kind: "jug", u: -34, v: 217 }, g: { kind: "jug", u: 2, v: 220 }, f: { kind: "foot", u: -34, v: 90 }, h: { kind: "foot", u: 2, v: 86 },
        m: { kind: "jug", u: 12, v: 264 }, n: { kind: "jug", u: -24, v: 268 }, k: { kind: "foot", u: -30, v: 122 }, l: { kind: "foot", u: 8, v: 118 } },
      props: [...PLACE, { kind: "line", from: 4.6, till: 5.5 }],
      notes: [{ ...AGREED, from: 0.9, till: 2.5, to: [-34, 24] }, { ...AGREED, from: 16.6, till: 19, to: [-58, 6] }],
      start: { LH: HANG, RH: HANG, LF: { floor: [-46, 8, PAD_HIGH] }, RF: { floor: [-63, 30, PAD_HIGH] } },
      moves: [{ t: 0.4, dur: 0.7, limb: "RH", to: { rel: [4, 44, 22] } }, { t: 2.5, dur: 0.7, limb: "RH", to: "b" }, { t: 2.8, dur: 0.7, limb: "LH", to: "a" }, { t: 3.5, dur: 0.6, limb: "LF", to: "c" }, { t: 4.1, dur: 0.6, limb: "RF", to: "d" },
        { t: 7.5, dur: 0.7, limb: "LH", to: "e", arc: 12 }, { t: 8.2, dur: 0.6, limb: "LF", to: "f", arc: 10 }, { t: 8.9, dur: 0.7, limb: "RH", to: "g", arc: 12 }, { t: 9.6, dur: 0.6, limb: "RF", to: "h", arc: 10 },
        { t: OFF - 0.35, dur: 0.3, limb: "RF", to: { rel: [8, -72, 2] }, arc: 4 }, { t: OFF - 0.2, dur: 0.3, limb: "LF", to: { rel: [8, -72, 2] }, arc: 4 }, ...both(OFF + 0.01, 0.3, HANG), { t: 11.9, dur: 0.2, limb: "LF", to: { floor: [-46, -7, PAD_HIGH] } }, { t: 11.9, dur: 0.2, limb: "RF", to: { floor: [-62, 15, PAD_HIGH] } },
        { t: 13.5, dur: 0.6, limb: "RH", to: "g" }, { t: 13.7, dur: 0.6, limb: "LH", to: "e" }, { t: 13.85, dur: 1.1, limb: "LF", to: "f" }, { t: 14.75, dur: 0.7, limb: "RF", to: "h" }, { t: 15.5, dur: 0.6, limb: "RH", to: "m" }, { t: 16, dur: 0.6, limb: "LH", to: "n" }, { t: 16.5, dur: 0.6, limb: "LF", to: "k" }, { t: 17.1, dur: 0.6, limb: "RF", to: "l" }],
      keys: { ...hipsOf([[0, -62, 103, 21], [2.3, -62, 103, 21], [3.4, -58, 106, 20], [4.7, -53, 122, 20], [7.3, -53, 122, 20], [8.2, -53, 128, 4], [9, -53, 136, -6], [9.7, -52, 143, -16], [OFF - 0.3, -52, 147, -16], [OFF, -54, 146, -16], [OFF + 0.1, -56, 103, 3], [13.4, -56, 103, 3], [14.2, -52, 104, -6], [14.8, -50, 110, -12], [15.5, -53, 138, -12], [16.5, -53, 156, -10], [17.8, -56, 184, -8], [19, -56, 185, -8]]), armL: null, armR: null, shrug: 4, twist: [[0, 24], [2, 24], [2.8, 0], [19, 0]], chin: [[0, 0.4], [2, 0.4], [3, 0.3], [19, 0.35]] },
      mat: { from: OFF, touch: HIT, till: RISEN, keys: { y: [...DOWN_AT.keys, ...after([[0.5, 72], [1.1, 98], [1.6, 103]])], x: [[OFF, -54], [OFF + 0.16, -70], ...after([[0, -72], [0.18, -72], [0.5, -67], [1.6, -56]])], side: [[OFF, -16], [OFF + 0.16, -24], ...after([[0, -12], [0.18, -6], [1.6, 4]])], back: [[OFF, 6], [OFF + 0.16, 31], ...after([[0, 4], [0.18, -18], [0.5, -20], [1.3, 0]])],
        fx: [[OFF, -14], [OFF + 0.16, -34], ...after([[0, -54], [1.6, -54]])], fy: [[OFF, 78], ...after([[0, 13], [1.6, 13]])], toe: 0, apart: 11, hu: [[OFF, 4], ...after([[0, 2], [0.6, 4], [1.6, 9]])], hv: [[OFF, 40], ...after([[0, -12], [0.6, -20], [1.6, -48]])], hf: [[OFF, 20], ...after([[0, 24], [0.6, 24], [1.6, 5]])], chin: [[OFF, 0], ...after([[0, 24], [0.6, 20], [1.6, 6]])] } },
      mate: { start: { LH: HANG, RH: HANG, ...feetAt(-150, -60, -31) },
        moves: [{ t: 1, dur: 0.6, limb: "RH", to: { rel: [3, -32, 36] } }, { t: 2, dur: 0.6, limb: "RH", to: HANG }, ...both(5.7, 0.8, BEHIND), ...both(OFF + 0.01, 0.12, LAID, 0.03), ...both(OFF + 0.24, 0.1, OPEN, 0.01), ...both(HIT + 0.45, 0.4, WAIST, 0.02), ...both(13, 0.6, BEHIND), ...both(16.2, 0.6, HANG),
          ...walk([[2.5, "RF", { floor: [-140, -28, PAD_HIGH] }], [3.1, "LF", feetAt(-111, -14, -26, PAD_HIGH).LF], [3.7, "RF", feetAt(-111, -14, -26, PAD_HIGH).RF], [7.9, "LF", { floor: [-84, -30, PAD_HIGH], face: -26 }], [8.4, "RF", { floor: [-124, -27, PAD_HIGH], face: -26 }], [9, "LF", feetAt(-114, -53, -26).LF], [9.5, "RF", feetAt(-114, -53, -26).RF],
            [16.6, "RF", { floor: [-166, -62] }, 0.5, 6], [17.1, "LF", feetAt(-180, -76, -24).LF, 0.55, 6], [17.7, "RF", feetAt(-180, -76, -24).RF, 0.5, 6]])],
        keys: { x: [[0, -150], [2.4, -150], [4.2, -111], [10.3, -111], [OFF - 0.3, -117], [OFF + 0.18, -118], [HIT, -128], [12.1, -126], [13.5, -117], [14.6, -111], [16.5, -111], [18.2, -180], [19, -180]], z: [[0, -60], [2.4, -60], [4.2, -14], [7.8, -14], [10, -53], [16.5, -53], [18.2, -76], [19, -76]], yaw: [[0, -31], [3, -28], [19, -26]], v: [[0, 95], [2.4, 95], [3.4, 102], [4.8, 93], [7.9, 93], [9.4, 88], [OFF, 85], [HIT, 82], [DOWN_AT.still, 77], [12.4, 82], [13.2, 89], [16.4, 89], [18.2, 95], [19, 95]], lean: [[0, 0], [3, 4], [5, 8], [OFF, 8], [HIT, 12], [DOWN_AT.still, 18], [12.4, 18], [13, 10], [17, 4], [19, 0]], chin: [[0, 0.3], [0.9, 0.3], [1.5, -0.3], [2.2, 0], [5, 0.15], [7, 0.1], [10, 0.3], [OFF, 0.25], [DOWN_AT.still, 0], [13, 0], [15, 0.3], [19, 0.45]] } },
      beats: [{ id: "agree", t: 0, still: 1.8 }, { id: "stand", t: 2.5, still: 5.3 }, { id: "hands", t: 5.6, still: 7.1, hands: "both" }, { id: "eyes", t: 7.4, still: 10.3 }, { id: "steer", t: OFF - 0.4, still: OFF + 0.24 }, { id: "back", t: 13.4, still: 18.6 }].map((b) => ({ ...b, show: [] })),
      over: (cam, S) => (S.mate && S.beat?.id === "eyes" ? sight(cam, S) : ""),
      mistakes: {
        under: (() => { const t0 = 1.7, d = dropOf(t0, 226, 164, 78), T = t0 + 0.7; return { dur: T, tall: 336, eye: [[0, 0, 164, 84], [t0, 0, 164, 84], [T, 0, 136, 92]], notes: [], over: null, pace: [[0, 1], [t0 - 0.2, 1], [t0 + 0.05, 0.16], [T, 0.16]],
          holds: { m: { kind: "jug", u: 24, v: 306 }, n: { kind: "jug", u: -12, v: 302 }, k: { kind: "foot", u: -12, v: 160 }, l: { kind: "foot", u: 24, v: 156 } },
          props: [...PLACE, { kind: "line", from: 0.7, till: t0 }],
          start: { LH: "n", RH: "m", LF: "k", RF: "l" }, moves: [{ t: t0 - 0.35, dur: 0.3, limb: "RF", to: { rel: [8, -72, 2] }, arc: 4 }, { t: t0 - 0.2, dur: 0.3, limb: "LF", to: { rel: [8, -72, 2] }, arc: 4 }],
          keys: { ...hipsOf([[0, -60, 224, 6], [t0 - 0.3, -60, 226, 6], [t0, -62, 226, 6]]), twist: 0, chin: 0.3 },
          mat: { from: t0, touch: d.hit, keys: { y: d.keys, x: [[t0, -62], [d.hit, -72], [T, -94]], side: [[t0, 6], [T, 6]], back: [[t0, 4], [d.hit, 26], [T, 52]], fx: [[t0, -20], [d.hit, -34], [T, -26]], fy: [[t0, 150], [d.hit, 96], [T, 54]], toe: [[t0, 0], [T, 20]], apart: 12, hu: [[t0, 4], [T, 16]], hv: [[t0, 40], [T, 10]], hf: [[t0, 20], [T, 26]], chin: [[t0, 0], [T, 30]] } },
          mate: { start: feetAt(-122, 2, 0, PAD_HIGH), moves: [...walk([[0.1, "RF", feetAt(-80, 2, 0, PAD_HIGH).RF, 0.5, 6], [0.5, "LF", feetAt(-80, 2, 0, PAD_HIGH).LF, 0.5, 6]]), ...both(0.9, 0.6, { rel: [10, 14, 24] })],
            keys: { x: [[0, -122], [1, -80], [d.hit, -84], [T, -122]], z: 2, yaw: 0, v: [[0, 102], [1, 100], [d.hit, 98], [T, 42]], lean: [[0, 0], [d.hit, -4], [T, -52]], chin: [[0, 0.5], [0.8, 0.9], [d.hit, 0.8], [T, 0.2]] } }, beats: [{ t: 0, show: [] }] }; })(),
        catch: (() => { const t0 = 1.6, d = dropOf(t0, 122, 24, 20), T = d.hit + 1.2; return { dur: T, holds: { h: null }, tall: 276, eye: [[0, 0, 124, 96], [t0, 0, 124, 96], [d.hit, 0, 92, 100], [T, 0, 92, 100]], notes: [], pace: [[0, 1], [t0 - 0.2, 1], [t0 + 0.02, 0.18], [d.hit + 0.05, 0.18], [d.hit + 0.4, 0.8], [T, 1]],
          props: PLACE,
          over: (cam, S) => (S.t > t0 + 0.1 && S.t < t0 + 0.3 ? ["L", "R"].map((k) => soreSvg(cam, S.mate[k].H.at, 0.62)).join("") : ""),
          start: { LH: "a", RH: "b", LF: "c", RF: "d" }, moves: [{ t: t0 - 0.35, dur: 0.3, limb: "RF", to: { rel: [8, -72, 2] }, arc: 4 }, { t: t0 - 0.2, dur: 0.3, limb: "LF", to: { rel: [8, -72, 2] }, arc: 4 }],
          keys: { ...hipsOf([[0, -53, 122, 20], [t0 - 0.3, -53, 123, 20], [t0, -55, 122, 20]]), twist: 0, chin: 0.3 },
          mat: { from: t0, touch: d.hit, keys: { y: [...d.keys, [T, 20]], x: [[t0, -55], [d.hit, -66], [T, -66]], side: [[t0, 20], [d.hit, 28], [T, 28]], back: [[t0, 4], [t0 + 0.2, 26], [d.hit, 80], [d.hit + 0.1, 86], [T, 86]], fx: [[t0, -14], [t0 + 0.2, -21], [d.hit, -14], [d.hit + 0.3, -18], [T, -18]], fy: [[t0, 58], [d.hit, 52], [d.hit + 0.3, 13], [T, 13]], toe: [[t0, 0], [d.hit, 30], [d.hit + 0.3, 0], [T, 0]], apart: 12, hu: [[t0, 4], [d.hit, 12], [d.hit + 0.4, 2], [T, 2]], hv: [[t0, 40], [d.hit, 6], [d.hit + 0.4, -26], [T, -26]], hf: [[t0, 20], [d.hit, 28], [d.hit + 0.4, 17], [T, 17]], chin: [[t0, 0], [d.hit, 20], [T, 4]] } },
          mate: { start: { ...feetAt(-138, -16, -24, PAD_HIGH, 8), ...Object.fromEntries(both(0, 0, 0).map(({ limb }, i) => [limb, { touch: "sc", off: [-36, 2, i ? 9 : -9] }])) },
            moves: [...both(t0 + 0.08, 0.16, { LH: { touch: "sc", off: [-19, -14, -9] }, RH: { touch: "sc", off: [-19, -14, 9] } }, 0), ...both(t0 + 0.17, 0.3, { rel: [10, -14, 20] }, 0), ...walk([[t0 + 0.3, "RF", feetAt(-168, -28, -24, 0, 8).RF, 0.5, 8]])],
            keys: { armL: [[0, 1], [t0, 1], [t0 + 0.1, 0.6], [T, 0.6]], armR: [[0, 1], [t0, 1], [t0 + 0.1, 0.6], [T, 0.6]], x: [[0, -138], [t0, -138], [d.hit, -152], [T, -152]], z: [[0, -16], [t0, -16], [d.hit, -26], [T, -26]], yaw: -24, v: [[0, 103], [t0, 103], [d.hit, 92], [T, 92]], lean: [[0, 4], [t0, 4], [d.hit, 0], [T, 12]], chin: [[0, 0.1], [d.hit, 0], [T, -0.4]] } }, beats: [{ t: 0, show: [] }] }; })(),
      },
    },
  });
  for (const k of "abcdefghklmn") SCENES.spot.holds[k].tone = "plain";
  for (const m of Object.values(SCENES.spot.mistakes)) for (const h of Object.values(m.holds || {})) if (h) h.tone = "plain";
  Object.assign(CURES, {
    spot: {
      under: { beat: "stand", from: 3.4, to: 5.5, ring: "mate:feet" },
      catch: { beat: "steer", from: 10.4, to: HIT + 0.06, ring: "mate:hands" },
    },
  });
  Object.assign(WHYS, {
    "ground-spot": [
      { scene: "spot", from: 0.4, to: 2.2, signs: [{ arrow: { at: [112, 22, 40] }, to: "down", into: 1, long: 34, skip: 4, bad: 1, at: 0.8 }, { arrow: { at: [-108, 22, 30] }, to: "down", into: 1, long: 34, skip: 4, bad: 1, at: 1.2 }] },
      { scene: "spot", mistake: "under", from: 1.1, to: 2.34, rate: 1.9, bad: 1, signs: [{ arrow: "pel", to: "down", long: 34, skip: 18, at: 1.75 }] },
      { scene: "spot", from: 5, to: 7.1, good: 1, signs: [{ ring: "mate:hands", at: 6.5 }] },
      { from: 10.7, to: HIT - 0.06, rate: 1.1, good: 1, signs: [{ arrow: "mate:hands", to: "in", long: 40, skip: 12, at: OFF + 0.13 }] },
      { to: HIT + 0.9, rate: 1.2, good: 1, signs: [{ ring: "feet", at: HIT }] },
    ],
  });
}
}
})();
lessonPack("beyond", {"spotUpTo":["到这儿，|保护的人就退开","from here on|the spotter steps back","ab hier|zurücktreten"],"spotSpoon":["手指并拢，拇指贴着食指","Fingers together, thumb along","Finger zu, Daumen angelegt"]});
