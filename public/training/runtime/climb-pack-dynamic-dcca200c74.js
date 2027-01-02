(() => {
"use strict";
const { CURES, DOWN, G, INK, PALM, RED, SCENES, UP, V, WALL, WHYS, add, arrow, clamp01, deg, dot, ease, f1, gap, gazeSvg, lerp, line2, mitt, norm, over, past, ring, shape, soreSvg, turn } = lessonPack.names;
{
{
  const KICK = 120, SLOPE = 12, onLean = (y) => KICK + (y - KICK) / Math.cos(SLOPE * deg);
  const BLOCK = [{ z: -82, y: 24, half: 30, deep: 60 }, { z: -4, y: 44, half: 34, deep: 60 }];
  const MIDDLE = { u: 72, y: 264 }, FAR = { u: 140, y: 280 };
  const blocksSvg = (cam) => BLOCK.map(({ z, y, half, deep }) => {
    const P = (x, h, q) => V(-x, h, q), foot = 13, a = [P(0, y, z - half), P(0, y, z + half), P(deep, y, z + half), P(deep, y, z - half)], b = [P(0, 0, z - half - foot), P(0, 0, z + half + foot), P(deep + foot, 0, z + half + foot), P(deep + foot, 0, z - half - foot)], LIGHT = norm(V(-0.3, 0.9, -0.3));
    const faces = [[a[3], a[2], b[2], b[3], V(-y, foot, 0)], [a[0], a[3], b[3], b[0], V(0, foot, -y)], [a[1], a[2], b[2], b[1], V(0, foot, y)], [...a, UP]];
    return faces.filter((f) => dot(f[4], cam.C) > 0).map((f) => { const l = dot(norm(f[4]), LIGHT); return shape(f.slice(0, 4).map(cam.p), WALL.vol[l > 0.8 ? 0 : l > 0.5 ? 1 : l > 0.2 ? 2 : 3], 2.4); }).join(""); }).join("");

  const curveOf = (spots) => spots.slice(1).flatMap(([t1, x1, v1], i) => { const [t0, x0, v0] = spots[i], h = t1 - t0, n = Math.max(1, Math.round(h * 50)); return [...Array(n)].map((_, k) => { const e = k / n, e2 = e * e, e3 = e2 * e; return [t0 + h * e, (2 * e3 - 3 * e2 + 1) * x0 + (e3 - 2 * e2 + e) * h * v0 + (3 * e2 - 2 * e3) * x1 + (e3 - e2) * h * v1]; }); }).concat([spots[spots.length - 1].slice(0, 2)]);
  const heightsOf = (spots) => curveOf(spots.map(([t, y, how], i) => { const fly = (a, b) => (b[1] - a[1]) / (b[0] - a[0]), b = spots[i + 1], a = spots[i - 1]; return [t, y, how === "air" ? fly(spots[i], b) + (G * (b[0] - t)) / 2 : a && a[2] === "air" ? fly(a, spots[i]) - (G * (t - a[0])) / 2 : how || 0]; }));

  const RUN = 7.5, [T1, T2, T3, T4, T5, T6, T7, T8, T9, T10] = [0.45, 0.224, 0.17, 0.209, 0.17, 0.27, 0.14, 0.24, 0.08, 0.36].reduce((a, d) => [...a, (a.length ? a[a.length - 1] : RUN) + d], []);
  const FAST = 206, END = 13.8;
  function pendulum(t0, till, pin, at, speed, shorter) {
    const r0 = Math.hypot(at[0] - pin[0], at[1] - pin[1]), HZ = 400, h = 1 / HZ, out = { u: [], v: [], side: [], late: [] }; let a = Math.atan2(at[0] - pin[0], pin[1] - at[1]), s = (speed[0] * Math.cos(a) + speed[1] * Math.sin(a)) / r0, k = a, ks = s;
    for (let i = 0; i <= (till - t0) * HZ; i++) { const t = i * h, r = r0 - shorter * ease(clamp01((t - 0.9) / 1.3)), tight = 0.5 + 1.9 * ease(clamp01((t - 0.5) / 1.2));
      if (i % 16 === 0) { out.u.push([t0 + t, pin[0] + r * Math.sin(a)]); out.v.push([t0 + t, pin[1] - r * Math.cos(a)]); out.side.push([t0 + t, -a / deg]); out.late.push([t0 + t, k - a]); }
      s += h * (-(G / (r * 1.05)) * Math.sin(a) - tight * s); a += h * s; ks += h * (-60 * (k - a) - 9 * (ks - 0.5 * s)); k += h * ks; }
    return out;
  }
  const LATCH = [114, 174], HANG = pendulum(T9, END, [FAR.u, FAR.y - 3], LATCH, [190, -78], 8);

  const LEFT = (x, z, y = 0) => ({ floor: [-x, z, y], turn: -80 }), RIGHT = (x, z, y = 0) => ({ floor: [-x, z, y], turn: 80 }), TOES = ({ floor: [x, z, y], turn }, drop = -42) => ({ at: [z + 1.5, y, -x], turn, drop });
  const landed = (from, at, { LF, RF }) => Object.entries({ LF, RF }).flatMap(([limb, to]) => [go(from, at, limb, TOES(to, 0)), go(at, at + 0.02, limb, to)]);
  const READY = { LF: LEFT(54, -190), RF: RIGHT(70, -208) }, MAT_R = RIGHT(62, -153), BACK_R = RIGHT(66, -138), ONE = LEFT(44, -75, BLOCK[0].y), TWO = RIGHT(45.5, 3, BLOCK[1].y);
  const FORE = { rel: [3, -18, 27] }, AFT = { rel: [12, -34, -18] }, SET = { rel: [7, -30, 16] };
  const go = (from, till, limb, to, more) => ({ t: from, dur: till - from, limb, to, arc: 0, ...more }), both = (from, till, limb, to) => ["L", "R"].map((k) => go(from, till, k + limb, to));
  const pace1 = (from, till, limb, was, to, past = -8, low = -58) => { const e = (k) => lerp(from, till, k), [x, z, y] = to.floor; return [go(from - 0.14, from, limb, TOES(was, -30)), go(from, e(0.46), limb, { rel: [3, low, past] }), ...(y ? [go(e(0.46), e(0.82), limb, { at: [z - 7, y + 9, -x], turn: to.turn, drop: -14 }), go(e(0.82), till, limb, to)] : [go(e(0.46), till, limb, to)])]; };
  const WALK = [go(0.5, 1.1, "RF", MAT_R, { up: 7 }), ...pace1(1.25, 1.95, "LF", READY.LF, ONE, 4, -66), ...pace1(2.1, 2.85, "RF", MAT_R, TWO, 4, -66), go(2.95, 3.4, "LH", { rel: [1, 32, 38] }), go(3.5, 3.95, "RH", { rel: [3, 22, 46] }),
    ...both(4.5, 5, "H", SET), ...pace1(4.75, 5.5, "RF", TWO, BACK_R), ...pace1(5.65, 6.25, "LF", ONE, READY.LF), go(6.4, 6.9, "RF", READY.RF, { up: 7 })];
  const RUNNING = [go(RUN + 0.1, T1, "RF", MAT_R, { up: 8 }), go(T1 - 0.16, T1 - 0.04, "LF", TOES(READY.LF)), go(T1 - 0.04, T1 + 0.12, "LF", { rel: [3, -65, -14] }), go(T1 + 0.12, T3, "LF", ONE), go(T2 - 0.1, T2, "RF", TOES(MAT_R)), go(T2, T2 + 0.2, "RF", { rel: [3, -56, -28] }), go(T2 + 0.2, T4 + 0.02, "RF", { rel: [3, -64, 20] }),
    go(T4 - 0.1, T4, "LF", TOES(ONE)), go(T4, T5, "LF", { rel: [3, -60, -28] }), go(RUN + 0.05, T1, "LH", FORE), go(RUN + 0.05, T1, "RH", AFT), go(T1 + 0.05, T3, "LH", AFT), go(T1 + 0.05, T3, "RH", FORE)];
  const FLYING = [go(T4 + 0.02, T5, "RF", TWO), go(T3 + 0.05, T5, "LH", FORE), go(T3 + 0.05, T5, "RH", AFT), go(T5, T6 - 0.03, "LF", { rel: [3, -46, 30] }), go(T6 - 0.12, T6, "RF", TOES(TWO, -50)), go(T6, T7 + 0.1, "RF", { rel: [3, -74, -24] }), go(T5 + 0.02, T5 + 0.14, "LH", { rel: [5, 10, 43] }), go(T5 + 0.14, T6 + 0.02, "LH", { rel: [2, 45, 25] }), go(T5 + 0.03, T6, "RH", { rel: [6, 24, 36] }),
    go(T6 + 0.02, T7, "LH", "m"), go(T7, T8, "RH", { rel: [6, 36, 22] }), go(T8, T9, "RH", { hold: "z", du: PALM }), go(T8, T10, "LH", { hold: "z", du: -PALM }, { arc: 12 }), go(T6 + 0.06, T8, "LF", { rel: [3, -79, 6] }), go(T8, T9 + 0.1, "LF", { rel: [3, -80, 0] }), go(T7 + 0.1, T9 + 0.1, "RF", { rel: [3, -78, -8] })];
  const SIDES = [[RUN, -204, 0], [T1, -176, 124], [T2, -139, FAST], [T3, -104, FAST], [T4, -61, FAST], [T5, -26, FAST]], HEIGHTS = [[RUN, 92, 0], [T1, 86, 0], [T2, 93, "air"], [T3, 106], [T4, 118, "air"], [T5, 125]];
  const ON_ONE = V(-44, BLOCK[0].y + 1, -80), ON_TWO = V(-47, BLOCK[1].y + 1, -2);
  const sight = (list) => (cam, S) => { const now = list.find(([a, z]) => S.t >= a && S.t < z); return now ? `<g opacity="${clamp01(Math.min(S.t - now[0], now[1] - S.t) / 0.06 + 0.2).toFixed(2)}">${gazeSvg(cam, S, typeof now[2] === "string" ? S.holds[now[2]].c : now[2])}</g>` : ""; };
  const ORDER = [[1.95, [-66, 12, -82]], [2.85, [-66, 24, -4]], [3.4, "m", [-25, 4]], [3.95, "z", [30, 2]]], orderSvg = (cam, run, { t, holds }) => ORDER.map(([from, at, [r, u] = [0, 0]], i) => { const k = ease(clamp01((t - from + 0.1) / 0.25)) * (1 - ease(clamp01((t - 5.2) / 0.4))); if (k < 0.01) return ""; const [x, y] = cam.p(typeof at === "string" ? add(holds[at].c, V(0, u, r)) : V(...at));
    return `<g opacity="${k.toFixed(2)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(9.5 * (1.5 - 0.5 * k))}" fill="#fff" stroke="${INK}" stroke-width="2.4"/><text x="${f1(x)}" y="${f1(y + 5)}" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">${i + 1}</text></g>`; }).join("");
  const TRAIL = HANG.late.filter(([t, k], i, all) => t > T9 + 0.15 && all[i + 1] && (k - all[i - 1][1]) * (all[i + 1][1] - k) <= 0 && Math.abs(k) > 0.004).concat([[END - 0.5, 0]]), DANGLE = TRAIL.flatMap(([t, k], i) => { const from = i ? TRAIL[i - 1][0] : T9 + 0.1, d = 78 * k; return t - from < 0.1 ? [] : [go(from, t, "LF", { rel: [3 - d, -80, 3] }), go(from, t, "RF", { rel: [3 + d, -79, 0] })]; });
  const AT = (t) => t - RUN + 0.6, sooner = (list) => list.map((m) => ({ ...m, t: AT(m.t) })), early = (spots) => spots.map(([t, ...more]) => [AT(t), ...more]), [S3, S4, S5] = [T3, T4, T5].map(AT);
  const LANDS = S5 + 0.235, DEEP_AT = LANDS + 0.21, MAT_2 = { LF: LEFT(86, 6), RF: RIGHT(110, 38) };
  const SINK = 3.05, GO = 3.5, TOP = 23, UP_V = Math.sqrt(2 * G * TOP), LAND_2 = GO + UP_V / G + Math.sqrt((2 * (139 + TOP - 83)) / G), LOW_2 = LAND_2 + 0.19, SIDE_V = 150, NEAR = GO + UP_V / G + 0.06, MAT_3 = { LF: { floor: [-42, 116, 0], turn: -40 }, RF: { floor: [-54, 146, 0], turn: 55 } };
  const shortOf = (cam, a, b) => { const [p, q] = [a, b].map(cam.p), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (-(q[1] - p[1]) / l) * 7, y = ((q[0] - p[0]) / l) * 7; return [[INK, 7.4], ["#fff", 5], [RED, 3.2]].map(([c, w]) => [[p, q], [[p[0] - x, p[1] - y], [p[0] + x, p[1] + y]], [[q[0] - x, q[1] - y], [q[0] + x, q[1] + y]]].map((s) => line2(s, c, w)).join("")).join(""); };
  Object.assign(SCENES, {
    runjump: {
      wall: [[0, KICK], [SLOPE, 340]], face: 0, dur: END, cam: [-58, 7], tall: 306, wide: 262, eye: [[0, -110, 146, 30], [1, -110, 146, 30], [3.1, 26, 150, 30], [4.6, 26, 150, 30], [6.6, -110, 146, 30], [T1, -108, 146, 30], [T3, -62, 146, 30], [T5, 14, 148, 30], [T6, 46, 154, 30], [T9, 98, 166, 30], [T10 + 0.3, 122, 168, 30], [END, 122, 168, 30]], panels: [],
      holds: { m: { kind: "jug", u: MIDDLE.u, v: onLean(MIDDLE.y), size: 1.25 }, z: { kind: "jug", u: FAR.u, v: onLean(FAR.y), size: 1.5 } },
      start: { LH: SET, RH: SET, ...READY }, moves: [...WALK, ...RUNNING, ...FLYING, ...DANGLE],
      pace: [[0, 1], [T5 - 0.02, 1], [T5 + 0.08, 0.35], [T9 + 0.1, 0.35], [T9 + 0.5, 0.8], [T9 + 1, 1], [END, 1]],
      props: [{ draw: blocksSvg }, { draw: orderSvg }], over: sight([[0.3, 1.95, ON_ONE], [1.95, 2.85, ON_TWO], [2.95, 3.5, "m"], [3.5, 4.5, "z"], [RUN - 0.2, T3, ON_ONE], [T3, T5 + 0.02, ON_TWO], [T5 + 0.02, T6 + 0.02, "z"]]),
      keys: {
        u: [[0, -204], [0.4, -204], [1.1, -178], [1.3, -172], [1.95, -130], [2.1, -116], [2.4, -88], [2.85, -58], [3.1, -46], [4.5, -46], [4.9, -74], [5.25, -102], [5.5, -117], [5.75, -126], [6.05, -152], [6.25, -166], [6.9, -200], [7.1, -204], ...curveOf([...SIDES, [T6, 27, 190], [T7, 53.6, 190], [T8, 99, 190], [T9, LATCH[0], 190]]).slice(0, -1), ...HANG.u],
        v: [[0, 92], [0.4, 92], [1.1, 88], [1.95, 88], [2.1, 93], [2.4, 108], [2.85, 107], [3.1, 107], [4.5, 107], [4.9, 104], [5.25, 87], [5.5, 85], [5.75, 88], [6.05, 84], [6.25, 86], [6.9, 91], [7.1, 92], ...heightsOf([...HEIGHTS, [T6, 141, "air"], [T7, 165.4], [T8, 177, "air"], [T9, LATCH[1]]]).slice(0, -1), ...HANG.v],
        out: [[0, 62], [1.95, 58], [2.85, 47.5], [4.6, 47.5], [6, 62], [RUN, 62], [T2, 58], [T3, 44], [T4, 44], [T5, 49], [T6, 45], [T7 + 0.07, 40], [T9 + 0.1, 47], [END, 47]], twist: [[0, -70], [T5, -70], [T6, -52], [T7 + 0.1, -42], [T9, -14], [T10, 0], [END, 0]], sho: [[0, -22], [T5, -22], [T6, -4], [T7 + 0.1, 8], [T9, 2], [T10, 0], [END, 0]],
        side: [[0, 2], [RUN, 4], [T1, 10], [T5, 9], [T6 - 0.05, 1], [T7, 4], [T9 - 0.02, 13], ...HANG.side], lean: 0, armL: null, armR: null, nod: [[0, 0], [0.4, 0.5], [2.85, 0.6], [3.2, -0.15], [4.5, -0.15], [5, 0.3], [6.6, 0.4], [RUN, 0.55], [T5 + 0.03, 0.65], [T5 + 0.1, -0.2], [T7, -0.2], [T9, 0], [END, 0]], chin: 0, shrug: 5, stiff: 14,
      },
      beats: [{ id: "walk", t: 0, still: 4.3 }, { id: "run", t: RUN - 0.3, still: T3 + 0.075 }, { id: "push", t: T5 - 0.04, still: T5 + 0.085 }, { id: "first", t: T6 + 0.02, still: T7 + 0.065, show: ["path", "mass"] }, { id: "second", t: T8, still: T9 + 0.17, show: ["path", "mass"] }, { id: "hold", t: T10 + 0.05, still: END - 0.3 }].map((b) => ({ show: [], ...b })), trail: [T5 + 0.09, T9 + 0.12],
      mistakes: {
        eyes: { dur: 5.6, props: [{ draw: blocksSvg }], eye: [[0, -110, 146, 30], [AT(T1), -108, 146, 30], [S5, 10, 142, 30], [LANDS, 30, 138, 30], [5.6, 34, 138, 30]], pace: [[0, 1], [S4 - 0.05, 1], [S4 + 0.1, 0.4], [LANDS, 0.35], [DEEP_AT + 0.1, 0.9], [5.6, 1]],
          over: (cam, S) => sight([[0.1, S3 - 0.1, ON_ONE], [S3 - 0.1, S5 + 0.06, "z"]])(cam, S) + (S.t > S5 - 0.01 && S.t < LANDS ? soreSvg(cam, S.P.R.toe, 0.9) : ""),
          moves: [...sooner(RUNNING), go(S4 + 0.02, S5, "RF", { at: [4, 41, 66], turn: 80, drop: 10 }), go(S5, LANDS - 0.1, "RF", { at: [16, 20, 82], turn: 80, drop: 16 }), go(S5, S5 + 0.1, "LF", { rel: [5, -62, -8] }), ...landed(LANDS - 0.1, LANDS, MAT_2), go(S4, S5, "LH", { rel: [6, 20, 36] }), go(S4, S5, "RH", { rel: [6, 34, 30] }), go(S5 + 0.04, LANDS, "LH", { rel: [18, 2, 34] }), go(S5 + 0.04, LANDS, "RH", { rel: [26, 4, 22] }), ...both(LANDS, DEEP_AT, "H", { rel: [12, -20, 36] }), ...both(3, 3.9, "H", SET)],
          keys: { u: [...curveOf([...early(SIDES), [LANDS, 15, 130], [DEEP_AT + 0.05, 29, 0]]), [3.2, 27], [5.6, 25]], v: [...heightsOf([...early(HEIGHTS), [LANDS, 88], [DEEP_AT, 60, 0]].map((q) => (q[0] === S5 ? [S5, 125, "air"] : q))), [DEEP_AT + 0.25, 60], [3.5, 90], [5.6, 91]],
            out: [[0, 62], [AT(T2), 58], [S3, 46], [S4, 54], [S5, 68], [LANDS, 97], [DEEP_AT, 102], [3.5, 100], [5.6, 100]], twist: [[0, -70], [LANDS, -70], [3, -66], [4, -50], [5.6, -50]], sho: [[0, -22], [3, -22], [4, 0], [5.6, 0]], side: [[0, 4], [AT(T1), 10], [S4, 6], [S5, 2], [LANDS, 6], [DEEP_AT, 26], [3.5, 3], [5.6, 2]], nod: [[0, 0.5], [S3 - 0.12, 0.55], [S3 + 0.02, -0.25], [S5 + 0.05, -0.25], [LANDS, 0.5], [3, 0.4], [4, 0.2], [5.6, 0.2]] },
          beats: [{ t: 0, show: [] }] },
        stop: { dur: 5.8, props: [{ draw: blocksSvg }], eye: [[0, -110, 146, 30], [AT(T1), -108, 146, 30], [S5 + 0.3, 22, 146, 30], [GO, 40, 150, 30], [LAND_2, 84, 146, 30], [5.8, 88, 146, 30]], pace: [[0, 1], [GO - 0.2, 1], [GO, 0.4], [NEAR, 0.3], [NEAR + 0.2, 0.7], [LAND_2, 0.8], [LOW_2 + 0.1, 1], [5.8, 1]],
          over: (cam, S) => sight([[0.1, S3, ON_ONE], [S3, S5 + 0.1, ON_TWO], [S5 + 0.45, GO, "z"]])(cam, S) + (Math.abs(S.t - NEAR) < 0.07 ? shortOf(cam, mitt(S.P.R.H), add(S.holds.z.c, V(-8, -5, -11))) : ""),
          moves: [...sooner(RUNNING), go(S4 + 0.02, S5, "RF", TWO), go(AT(T3) + 0.05, S5, "LH", FORE), go(AT(T3) + 0.05, S5, "RH", AFT), go(S5, S5 + 0.38, "LF", LEFT(30, -20, BLOCK[1].y)), ...both(S5 + 0.05, S5 + 0.5, "H", SET), ...both(SINK, SINK + 0.28, "H", { rel: [11, -36, -14] }), go(GO - 0.14, GO, "LF", TOES(LEFT(30, -20, BLOCK[1].y))), go(GO - 0.14, GO, "RF", TOES(TWO)), go(GO - 0.16, GO - 0.04, "RH", { rel: [6, 8, 42] }), go(GO - 0.16, GO + 0.06, "LH", { rel: [14, -22, 30] }), go(GO - 0.04, NEAR - 0.04, "RH", { rel: [9, 52, 8] }),
            go(GO, LAND_2 - 0.2, "LF", { rel: [4, -76, 8] }), go(GO, LAND_2 - 0.2, "RF", { rel: [4, -78, 4] }), ...landed(LAND_2 - 0.2, LAND_2, MAT_3), go(NEAR + 0.08, LAND_2, "RH", { rel: [16, 0, 32] }), ...both(LAND_2, LOW_2, "H", { rel: [12, -20, 34] }), ...both(LOW_2 + 0.3, LOW_2 + 1.1, "H", DOWN)],
          keys: { u: [...curveOf([...early(SIDES), [S5 + 0.3, 0, 0]]), [S5 + 0.6, -10], ...curveOf([[SINK, -10, 0], [GO - 0.25, -6, 20], [GO, 18, SIDE_V], [LAND_2, 18 + SIDE_V * (LAND_2 - GO), SIDE_V], [LOW_2 + 0.08, 18 + SIDE_V * (LAND_2 - GO) + 16, 0]]), [5.8, 130]],
            v: [...heightsOf([...early(HEIGHTS), [S5 + 0.12, 122, 0], [S5 + 0.5, 134, 0]]), ...heightsOf([[SINK, 134, 0], [GO - 0.25, 112, 0], [GO, 139, "air"], [LAND_2, 83], [LOW_2, 54, 0]]), [LOW_2 + 0.25, 54], [LOW_2 + 1, 91], [5.8, 92]],
            out: [[0, 62], [AT(T2), 58], [S3, 44], [S4, 44], [S5, 47], [S5 + 0.5, 42], [GO, 42], [LAND_2, 52], [5.8, 54]], twist: [[0, -70], [S5, -70], [S5 + 0.6, -50], [GO, -42], [NEAR, -24], [LAND_2, -30], [5.8, -24]], sho: [[0, -22], [S5, -22], [S5 + 0.6, -8], [GO, 0], [NEAR, 10], [LAND_2, 0], [5.8, 0]], side: [[0, 4], [AT(T1), 10], [S5, 8], [S5 + 0.3, 0], [SINK, 0], [GO - 0.25, 12], [GO, 8], [NEAR, 20], [LAND_2, 4], [LOW_2, 18], [LOW_2 + 1, 0], [5.8, 0]], nod: [[0, 0.55], [S5 + 0.1, 0.6], [S5 + 0.5, -0.2], [NEAR, -0.15], [LAND_2, 0.4], [LOW_2 + 0.4, 0.3], [LOW_2 + 1, -0.15], [5.8, -0.2]] },
          beats: [{ t: 0, show: [] }] },
      },
    },
  });
  Object.assign(CURES, {
    runjump: {
      eyes: { beat: "push", from: T2, to: T5 + 0.13, ring: [[0, "R.foot"], [T5 + 0.05, ["R.foot", "head"]]] },
      stop: { beat: "run", from: RUN, to: T6 + 0.01, ring: "feet" },
    },
  });
  Object.assign(WHYS, {
    "top-coordination": [
      { scene: "runjump", make: { props: [{ draw: blocksSvg }], tall: 330, eye: [26, 158, 30] }, from: 2.3, to: 4, signs: [{ gap: ["R.hand", "hold:z"], at: 3.7 }, { ring: "hold:z" }] },
      { scene: "runjump", mistake: "stop", from: S4, to: NEAR, bad: 1, signs: [{ ring: "feet", at: S5 + 0.4 }, { gap: ["R.hand", "hold:z"], at: NEAR - 0.05 }] },
      { scene: "runjump", from: RUN + 0.1, to: T5 + 0.02, rate: 0.8, good: 1, signs: [{ arrow: { by: "head", off: [13, -6, 0] }, to: { at: [10, BLOCK[1].y, 44] }, skip: 2, short: 4, at: T3 }, { ring: "R.foot", at: T5 - 0.1 }] },
      { to: T6 - 0.02, good: 1, signs: [{ ring: "R.foot" }, { arrow: "head", to: "hold:z", short: 20, at: T5 + 0.09 }] },
      { to: T9 + 0.17, good: 1, signs: [{ ring: "L.hand", at: T7 + 0.02 }, { ring: "R.hand", at: T9 }] },
    ],
  });
}
}
})();
lessonPack("dynamic", {});
