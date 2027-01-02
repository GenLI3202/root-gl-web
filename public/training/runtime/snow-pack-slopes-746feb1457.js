(() => {
"use strict";
const { BESIDE, BOARD, CURES, D, G, KNEES_UP, RIM, SCENES, SEAT, SNOW, SUN, TRAIL_HZ, V, WHYS, add, along, boardAt, boardPart, clamp01, cross, deg, dot, every, f1, flat, gap, halfWidth, hash, inside, legFor, lerp, lerp2, line2, lv, makeRun, mid, mul, norm, over, own, patchOf, path2, reach, ride, shadowPath, sliceOf, slope, spin, sub, tail, track, turn, turns, wide } = lessonPack.names;
{
  const inRow = (parts) => { const out = {}; let t0 = 0; for (const [d, ch] of parts) { for (const [k, v] of Object.entries(ch)) for (const [u, x] of v) { const list = (out[k] ||= []), t = +(t0 + u * d).toFixed(4); if (!list.length || t > list[list.length - 1][0] + 1e-6) list.push([t, x]); } t0 += d; } return out; };
  const SIDES = ["psi", "go", "phi", "look"], other = (ch) => Object.fromEntries(Object.entries(ch).map(([k, v]) => [k, SIDES.includes(k) ? v.map(([u, x]) => [u, -x]) : v]));
  const change = ({ A = [76, 76], g = [29, 29], G = 34, v = [250, 250], top = 315, e = [31, 31] }) => { const E = Math.max(...e) * 1.06; return {
    psi: [[0, -A[0]], [0.16, -0.9 * A[0]], [0.34, -0.52 * A[0]], [0.5, 0], [0.68, 0.56 * A[1]], [0.84, 0.9 * A[1]], [1, A[1]]],
    go: [[0, -g[0]], [0.14, -G], [0.34, -0.78 * G], [0.5, -0.38 * G], [0.68, 0.05 * G], [0.84, 0.5 * G], [1, g[1]]],
    v: [[0, v[0]], [0.3, 0.5 * (v[0] + top)], [0.55, top], [0.78, 0.55 * top + 0.45 * v[1]], [1, v[1]]],
    phi: [[0, -e[0]], [0.14, -0.82 * e[0]], [0.28, -0.34 * e[0]], [0.42, 0], [0.5, 2], [0.6, 0.34 * E], [0.74, 0.86 * E], [0.86, E], [1, e[1]]], w: [[0, 0.5], [0.28, 0.57], [0.45, 0.55], [0.62, 0.45], [0.8, 0.46], [1, 0.5]] }; };
  const rightWaySvg = (cam, run, t, at, [from, to], across) => { const eye = run.eye(t), p = patchOf(run), a0 = dot(eye, run.sl.A), seen = (a) => a > a0 - p.up + 12 && a < a0 + p.down - 12, on = (a, c) => cam.p(run.sl.at(a, c, 0.4)), way = [];
    for (let s = from; s < to; s += 0.05) { const { a, c } = at(s); if (a > a0 + p.down) break; if (seen(a)) way.push(on(a, c)); }
    const boards = across.map(at).filter(({ a }) => seen(a - 40) && seen(a + 40)).map(({ a, c, psi }) => { const { f0, t0 } = boardAt(run.sl, { a, c, psi, phi: 0 }), rim = (u, v) => { const q = add(mul(f0, u), mul(t0, v)); return on(a + dot(q, run.sl.A), c + q.z); }; return path2([...RIM.map((u) => rim(u, halfWidth(u))), ...[...RIM].reverse().map((u) => rim(u, -halfWidth(u)))]); });
    return (boards.length ? `<path d="${boards.join("")}" fill="#1f8a55" fill-opacity=".16" stroke="#1f8a55" stroke-width="2.4" stroke-dasharray="7 5" stroke-linejoin="round"/>` : "") + (way.length > 1 ? line2(way, "#fff", 9, 'opacity=".75"') + line2(way, "#1f8a55", 4.4, 'stroke-dasharray="1 9"') : ""); };
{
  const STEEP = 25, DROP = { ...BESIDE, cam: [0, 26], pan: 0.33, behind: 46, prints: 30, patch: { up: 400, down: 520, left: 420, right: 420 }, sides: [-235, null], slope: STEEP };
  const HEEL = { knee: 84, lean: 24, sh: -4, hips: 0 }, TOE = { knee: 60, lean: 2, sh: 46, hips: 20 };
  const stay = (d, side, v, look) => [d, { ...(side < 0 ? (x) => x : other)({ psi: [[0, -90], [1, -90]], go: [[0, 0], [1, 0]], phi: [[0, -42], [1, -42]] }), v: [[0, v], [1, v]], w: [[0, 0.5], [1, 0.5]], look, ...Object.fromEntries(Object.entries(side < 0 ? HEEL : TOE).map(([k, x]) => [k, [[0, x], [1, x]]])) }];
  const DOWN = { knee: [[0, 84], [0.25, 106], [0.38, 86], [0.5, 54], [0.64, 46], [0.84, 52], [1, 60]], lean: [[0, 24], [0.3, 22], [0.6, 4], [0.8, -4], [1, 2]], sh: [[0, -4], [0.5, 22], [1, 46]], hips: [[0, 0], [0.5, 14], [1, 20]], look: [[0, -10], [0.5, 24], [1, 40]], offT: [[0, 0], [0.38, 0], [0.52, -4], [0.7, 0], [1, 0]] };
  const BACK = { knee: [[0, 60], [0.14, 70], [0.32, 98], [0.44, 98], [0.64, 84], [0.82, 76], [1, 84]], lean: [[0, 2], [0.14, 12], [0.3, 27], [0.45, 24], [1, 24]], sh: [[0, 46], [0.5, 22], [1, -4]], hips: [[0, 20], [0.5, 12], [1, 0]], look: [[0, -40], [0.5, -4], [1, 10]], offT: [[0, 0], [0.14, 0], [0.34, -8], [0.5, -3], [0.64, 0], [1, 0]] };
  const turnOn = (o) => { const [a, b] = o.e; return { ...change(o), phi: [[0, -a], [0.14, -0.82 * a], [0.28, -0.34 * a], [0.42, 0], [0.5, 2.5], [0.57, 0.42 * b], [0.68, 0.82 * b], [0.82, 1.05 * b], [1, b]] }; };
  const toe = (d, o) => [d, { ...turnOn(o), ...DOWN }], heel = (d, o) => [d, other({ ...turnOn(o), ...BACK })];
  const ROUND = { ...turnOn({ A: [90, 90], g: [0, 0], v: [0, 0], top: 235, e: [42, 42] }), ...DOWN, go: [[0, 0], [0.1, -36], [0.28, -44], [0.42, -25], [0.55, -9], [0.7, 15], [0.83, 42], [0.93, 50], [1, 40]] };
  const SMALL = { A: [86, 86], g: [30, 30], G: 38, v: [190, 190], top: 310, e: [43, 43] };
  const ABOVE_AND_BELOW = (([d, ch]) => [d, { ...ch, sh: [[0, -4], [0.12, -4], [0.3, 40], [0.5, 40], [0.72, 0], [1, -4]], hips: [[0, 0], [0.12, 0], [0.3, 16], [0.5, 16], [0.72, 2], [1, 0]] }])(stay(2.6, -1, 0, [[0, -16], [0.12, -16], [0.3, -138], [0.5, -138], [0.72, -4], [1, -10]]));
  const planSvg = (cam, run, t, [from, to]) => { const n = run.loop ? Math.floor(t / run.T) * run.T : 0, u = t - n, k = clamp01((to - u) / 0.4), on = (s, a = 0, c = 0) => { const w = run.where(n + s); return cam.p(run.sl.at(w[0] + a, w[1] + c, 0.4)); }; if (!k) return "";
    const way = [...Array(41)].map((_, i) => lerp(from, to, i / 40)).filter((s) => s >= u - 0.05).map((s) => on(s)), ring = [...Array(25)].map((_, i) => on(to, 34 * Math.cos(i * 15 * deg), 86 * Math.sin(i * 15 * deg)));
    return `<g opacity="${k.toFixed(2)}">` + (way.length > 1 ? line2(way, "#fff", 6, 'opacity=".7"') + line2(way, "#7a35e8", 3, 'stroke-dasharray="1 8"') : "") + line2(ring, "#7a35e8", 2.6, 'stroke-dasharray="7 6" opacity=".8"') + "</g>"; };
  let good = null; const goodSvg = (cam, run, t) => { good ||= makeRun(SCENES.black_in); const at = (s) => { const [a, c] = good.where(s + 2.6); return { a, c, psi: good.values(s + 2.6).psi }; }; return rightWaySvg(cam, run, t, at, [0, 40], [0, 1, 2].flatMap((n) => [3.4, 6.2, 7.7, 10.3].map((s) => s + n * good.T))); };
  Object.assign(SCENES, { black_in: {
    ...DROP, dur: 13.1, loop: true, thumb: 5.1, sway: [[0, 7], [2.3, 7], [3.8, 0], [11.6, 0], [13, 7]], rise: [[0, -12], [2.3, -12], [3.8, 0], [11.6, 0], [13, -12]], tall: track([[0, 350], [2.4, 350], [3.8, 280], [11.7, 280], [13, 350]], 13.1, true), wide: 250,
    keys: { ...inRow([ABOVE_AND_BELOW, [3.4, ROUND], stay(0.8, 1, 0, [[0, 40], [1, 40]]),
      heel(2, { ...SMALL, A: [90, 86], g: [0, 30], v: [0, 190], top: 270 }), toe(1.5, { ...SMALL, G: 44 }), heel(2.2, { ...SMALL, A: [86, 90], g: [30, 0], G: 31, v: [190, 0], top: 275 }), stay(0.6, -1, 0, [[0, -10], [1, -10]])]), square: 1, down: 8 },
    props: (S, run) => [{ key: "plan", floor: true, draw: (cam) => planSvg(cam, run, S.t, [2.6, 6]) }],
    beats: [{ t: 0, id: "look", still: 2.2 }, { t: 2.6, id: "first", still: 4.1 }, { t: 5, id: "stop", still: 6.4 }, { t: 6.8, id: "small", still: 9.6 }],
    mistakes: {
      rush: { dur: 6, loop: false, props: (S, run) => [{ key: "good", floor: true, draw: (cam) => goodSvg(cam, run, S.t) }], beats: [{ t: 0 }], cam: [0, 46], sway: 0, rise: 0, tall: 420, wide: 440, patch: { up: 520, down: 540, left: 420, right: 440 }, keys: { psi: [[0, -90], [0.5, -84], [1.1, -40], [1.6, 0], [2.2, 38], [2.5, 34], [3, 0], [3.5, -27], [3.8, -23], [4.3, 0], [4.8, 10], [5.3, 4], [6, 1]], go: [[0, 0], [0.5, -40], [1.1, -32], [1.6, -14], [2.2, 14], [2.5, 21], [3, 8], [3.5, -9], [3.8, -12], [4.4, -5], [5, 1], [5.5, 1], [6, 0]],
        v: [[0, 20], [0.8, 110], [1.6, 270], [3, 480], [4.5, 760], [6, 1040]], phi: [[0, -40], [0.5, -33], [1, -10], [1.4, 0], [1.65, 3], [2.2, 20], [2.5, 16], [2.9, 0], [3.1, -3], [3.5, -13], [3.8, -9], [4.2, 0], [4.8, 5], [5.3, 2], [6, 1]],
        knee: [[0, 88], [0.8, 96], [1.8, 56], [3, 44], [4.4, 34], [6, 28]], lean: [[0, 24], [0.8, 22], [1.8, 8], [6, 8]], w: [[0, 0.5], [1.2, 0.54], [2.6, 0.4], [6, 0.26]], side: [[0, 0], [2, 0], [3.4, -14], [6, -26]], sh: [[0, -4], [1.6, 22], [6, 18]], hips: [[0, 0], [1.6, 14], [6, 8]], look: [[0, -10], [1.6, 10], [6, 0]] },
        arms: (t) => { const k = clamp01((t - 1.8) / 2.5); return { out: lerp(33, 46, k), fwd: 15, down: lerp(27, -4, k) }; } },
    },
  } });
  const SLIDE = 5.2, over = (d, ch) => [d, Object.fromEntries(Object.entries(ch).map(([k, v]) => [k, v.map(([t, x]) => [t / d, x])]))];
  const steady = (names, d) => Object.fromEntries(Object.entries(names).map(([k, x]) => [k, [[0, x], [d, x]]]));
  const SEAT = 46, PROPPED = { ...KNEES_UP, eF: [-0.3, 0.9, -0.5], eR: [-0.3, -0.9, -0.5] };
  const SLID = (t0) => [
    { t: t0 + 0.45, board: { phi: -34 }, pel: [-34, 0, 38], sc: [-40, 0, 88], head: [-36, 0, 107], hF: [-10, 36, 76], hR: [-10, -36, 76], ...PROPPED, gz: [0.95, 0.1, -0.35] },
    { t: t0 + 0.8, ...along({ board: { phi: -40, h: 3 }, pel: [-50, 0, 12], sc: [-69, 0, 59], head: [-68, 0, 78], hF: [-42, 30, 46], hR: [-46, -32, 44] }, 18), ...PROPPED, gz: [0.95, 0.1, -0.3] },
    { t: t0 + 1.5, ...along({ board: { phi: -46, h: 12 }, pel: [-54, 0, 12], sc: [-91, 0, 47], head: [-96, 0, 66], hF: [-64, 24, 44], hR: [-66, -26, 42] }, SEAT), ...PROPPED, gz: [0.9, 0.1, 0.1] },
    { t: t0 + 3.5, ...along({ board: { phi: -42, h: 10 }, pel: [-54, 0, 12], sc: [-88, 0, 50], head: [-91, 0, 69], hF: [-60, 24, 44], hR: [-62, -26, 42] }, SEAT), ...PROPPED, gz: [0.95, 0.1, -0.1] },
    { t: t0 + 4.3, board: { phi: -24, h: 0, p: 0 }, pel: [-54, 0, 12], sc: [-83, 0, 54], head: [-84, 0, 73], hF: [-52, 24, 46], hR: [-54, -26, 44], ...PROPPED, gz: [0.95, 0.1, -0.25] },
    { t: t0 + 5.7, board: { phi: -44, h: 0, p: 0 }, pel: [-52, 0, 12], sc: [-77, 0, 57], head: [-76, 0, 76], hF: [-46, 26, 50], hR: [-48, -28, 48], ...PROPPED, gz: [0.95, 0.1, -0.3] },
    { t: t0 + 6.4, board: { phi: -46 }, pel: [-51, 0, 12], sc: [-75, 0, 57], head: [-74, 0, 76], hF: [-42, 30, 56], hR: [-44, -32, 54], ...PROPPED, gz: [0.95, 0.1, -0.3] },
    { t: t0 + 7.1, board: { phi: -44 }, pel: [-41, 0, 34], sc: [-44, 0, 85], head: [-36, 0, 103], hF: [-4, 40, 76], hR: [-8, -40, 74], eF: [-0.4, 1, -0.4], eR: [-0.4, -1, -0.4], ...KNEES_UP, gz: [0.95, 0.1, -0.3] },
    { t: t0 + 8, ride: 1 },
  ];
  const BARE = (k, phi = -12) => ({ p: k, h: -1.5, phi, spin: 0.01 }), FLAIL = { ...KNEES_UP, eF: [-0.4, 1, 0.1], eR: [-0.4, -1, 0.1] };
  const LOST = [
    { t: 0, board: BARE(0), pel: [-31, 0, 76], sc: [-36, 3, 127], head: [-31, 5, 145], hF: [-2, 44, 96], hR: [-4, -40, 94], eF: [-0.4, 1, -0.4], eR: [-0.4, -1, -0.4], kF: [1, 0.2, 0.3], kR: [1, -0.2, 0.3], gz: [0.9, 0.3, -0.5] },
    { t: 0.9, board: BARE(0), pel: [-32, 0, 72], sc: [-30, 2, 123], head: [-22, 3, 140], hF: [4, 42, 90], hR: [4, -42, 88], gz: [0.9, 0.1, -0.5] },
    { t: 1.2, board: BARE(26, -18), pel: [-26, 0, 54], sc: [-40, 0, 103], head: [-38, 0, 122], hF: [-16, 54, 110], hR: [-16, -54, 110], ...FLAIL, gz: [0.95, 0, -0.3] },
    { t: 1.5, board: BARE(54, -26), pel: [-2, 0, 13], sc: [-28, 0, 57], head: [-30, 0, 76], hF: [-14, 58, 62], hR: [-14, -58, 62], ...FLAIL, gz: [0.95, 0, -0.1] },
    { t: 2.1, board: BARE(66, -30), pel: [0, 0, 12], sc: [-42, 0, 41], head: [-46, 0, 60], hF: [-34, 52, 7], hR: [-34, -52, 7], eF: [-0.6, 0.8, 0.5], eR: [-0.6, -0.8, 0.5], kF: [0.3, 0.2, 1], kR: [0.3, -0.2, 1], gz: [0.95, 0, 0] },
    { t: 5, board: BARE(66, -28), pel: [0, 0, 12], sc: [-42, 0, 42], head: [-45, 0, 61], hF: [-32, 50, 7], hR: [-32, -50, 7], gz: [0.95, 0, 0] },
  ];
  const leftBehind = (S, run) => { const { sl } = run, n = mul(sl.N, -1), f = V(0, 0, -1), t = cross(f, n), c = sl.at(-84, -34, 4); return [{ ...boardPart({ f, t, n, c, at: (s, q, h = 0) => add(add(c, mul(f, s)), add(mul(t, q), mul(n, h))) }), key: "loose" }]; };
  Object.assign(SCENES, { black_out: {
    ...DROP, cam: [7, 15], corner: null, dur: SLIDE + 8.8, loop: false, thumb: 1.2, tall: 280, wide: 260, sides: [-360, null],
    keys: { ...inRow([
      over(2, { psi: [[0, -90], [2, -90]], go: [[0, 0], [2, 0]], v: [[0, 20], [0.5, 60], [1.4, 75], [2, 50]], phi: [[0, -42], [0.6, -36], [1.4, -36], [2, -41]], w: [[0, 0.5], [2, 0.5]], ...steady(HEEL, 2), knee: [[0, 96], [2, 96]], look: [[0, -10], [1.4, -14], [2, -50]] }),
      over(3.2, { psi: [[0, -90], [0.5, -84], [1.2, -76], [2, -77], [2.7, -88], [3.2, -90]], go: [[0, 0], [0.4, -36], [1, -62], [2, -62], [2.7, -40], [3.2, 0]], v: [[0, 50], [1, 145], [1.9, 150], [2.6, 50], [2.9, 0], [3.2, 0]], phi: [[0, -41], [0.6, -34], [1.4, -32], [2, -34], [2.6, -45], [3.2, -42]],
        w: [[0, 0.5], [0.7, 0.6], [1.7, 0.6], [2.6, 0.5], [3.2, 0.5]], knee: [[0, 96], [1.2, 84], [2, 86], [2.7, 100], [3.2, 92]], lean: [[0, 24], [3.2, 24]], sh: [[0, -4], [0.8, 10], [1.8, 10], [3, -4]], hips: [[0, 0], [0.8, 6], [1.8, 6], [3, 0]], look: [[0, -50], [0.5, -70], [1.9, -70], [3, -20]] }),
      over(8.8, { psi: [[0, -90], [0.9, -90], [2, -12], [2.3, -10], [3.7, -90], [8.8, -90]], go: [[0, 0], [8.8, 0]], v: [[0, 0], [0.35, 40], [0.8, 130], [2, 235], [3.5, 262], [3.9, 312], [4.25, 290], [4.6, 205], [5.1, 105], [5.6, 38], [6, 0], [8.8, 0]], phi: [[0, -42], [0.3, -38], [8.8, -42]], w: [[0, 0.5], [8.8, 0.5]], ...steady(HEEL, 8.8), look: [[0, -16], [8.8, -10]] })]),
      square: 1, down: 10 },
    hand: [{ from: SLIDE + 0.3, keys: SLID(SLIDE + 0.3) }],
    beats: [{ t: 0, id: "slip", still: 1.1 }, { t: 2, id: "leaf", still: 3.6 }, { t: SLIDE, id: "slide", still: SLIDE + 4.6 }],
    mistakes: {
      off: { dur: 5, loop: false, beats: [{ t: 0 }], without: () => ["board"], props: leftBehind, keys: { ...steady({ psi: -90, go: 0, phi: -12, w: 0.5, look: 0, ...HEEL }, 5), v: [[0, 0], [1.1, 0], [1.5, 60], [2.5, 220], [5, 480]] },
        hand: [{ from: 0.9, fresh: true, hold: true, keys: LOST.slice(1) }, { from: 0, fresh: true, keys: LOST.slice(0, 2) }] },
    },
  } });
  Object.assign(CURES, {
    black_in: { rush: { beat: "stop", from: 3.9, to: 6.1, ring: [[0, "nose"], [5.5, "feet"]], make: { patch: SCENES.black_in.mistakes.rush.patch } } },
    black_out: { off: { beat: "slip", from: 0.1, to: 1.9, ring: "feet" } },
  });
  const STILL = { pan: 0, sway: 0, rise: 0 }, FROM_ABOVE = { ...STILL, cam: [270, 48], tall: 330, wide: 330 };
  Object.assign(WHYS, { black: [
    { scene: "black_in", make: { ...STILL, cam: [30, 12], tall: 390, wide: 390, sides: [-200, null], props: () => [] }, from: 0.5, to: 2.2, signs: [{ arrow: "board", to: "fall", long: 90, skip: 24, at: 1.5 }] },
    { scene: "black_in", make: { ...SCENES.black_in.mistakes.rush, ...FROM_ABOVE }, from: 0.9, to: 3.3, rate: 1.2, bad: 1, signs: [{ way: "board", since: 0.9 }] },
    { scene: "black_in", make: FROM_ABOVE, from: 3.2, to: 6, rate: 1.3, good: 1, signs: [{ way: "board", since: 3.2 }] },
    { scene: "black_out", mistake: "off", from: 0.5, to: 2.2, bad: 1, signs: [{ ring: "feet", at: 0.9 }] },
    { scene: "black_out", from: 2, to: 4, good: 1, signs: [{ ring: "feet" }] },
  ] });
}
{
  function MOGULS({ tops, every: [p, q], long = 410, across = 360, high = 40, sharp = 5.5, lee = 0.1 }) {
    const det = p[0] * q[1] - p[1] * q[0], near = new Map(), WELL = 60, hump = (da, dc) => { const x = (da / (long / 2)) * (1 + lee * Math.tanh(da / 50)), y = dc / (across / 2); return 1 - (x * x + y * y) ** 1.1; };
    function around(i, j) {
      const key = i * 8192 + j; if (near.has(key)) return near.get(key); if (near.size > 6000) near.clear();
      const a = (i + 0.5) * WELL, c = (j + 0.5) * WELL, out = []; for (const [ta, tc] of tops) { const m = ((a - ta) * q[1] - (c - tc) * q[0]) / det, n = ((c - tc) * p[0] - (a - ta) * p[1]) / det;
        for (let u = Math.round(m) - 1; u <= Math.round(m) + 1; u++) for (let v = Math.round(n) - 1; v <= Math.round(n) + 1; v++) { const x = ta + u * p[0] + v * q[0], z = tc + u * p[1] + v * q[1]; if (Math.abs(a - x) < long * 0.62 + WELL / 2 && Math.abs(c - z) < across * 0.62 + WELL / 2) out.push([x, z]); } }
      near.set(key, out); return out;
    }
    const at = (a, c) => { let s = 1; for (const [x, z] of around(Math.floor(a / WELL), Math.floor(c / WELL))) s += Math.exp(sharp * hump(a - x, c - z)); return (high * Math.log(s)) / sharp; };
    return { at, high };
  }

  const REACH = [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => k * BOARD.eff), FEET = BOARD.foot;
  function carried(at, a, c, psi) {
    const f = [Math.cos(psi * deg), Math.sin(psi * deg)], H = (s, w) => at(a + s * f[0] - w * f[1], c + s * f[1] + w * f[0]), line = REACH.map((s) => [s, (H(s, 11) + H(s, -11)) / 2]);
    const over = []; for (const p of line) { while (over.length > 1) { const [u, v] = over.slice(-2); if ((v[1] - u[1]) * (p[0] - u[0]) > (p[1] - u[1]) * (v[0] - u[0])) break; over.pop(); } over.push(p); }
    const on = (s) => { const i = Math.max(1, over.findIndex((p) => p[0] >= s)), [u, v] = [over[i - 1], over[i]]; return lerp(u[1], v[1], (s - u[0]) / (v[0] - u[0])); };
    const rise = (on(FEET) - on(-FEET)) / (2 * FEET), tilt = [-FEET, 0, FEET].reduce((n, s) => n + (H(s, 11) - H(s, -11)) / 66, 0);
    return { rise, tilt, high: Math.max(...REACH.flatMap((s) => [-BOARD.waist, BOARD.waist].map((w) => H(s, w) - rise * s - tilt * w - GIVES * (s / BOARD.eff) ** 2 * clamp01((on(0) - line[5][1]) / 14)))) };
  }
  const GIVES = 5, HANGS = 6;
  const bendTo = (at) => (t, b, sl) => {
    const gap = (s) => Math.min(...[-1, 1].map((q) => { const v = b.at(s, q * BOARD.waist); return sl.high(v) - at(dot(v, sl.A), v.z); })) + 1, by = [-1, 1].map((g) => { const open = gap(g * BOARD.eff); return -Math.max(-GIVES - 2, Math.min(HANGS * clamp01((19 - open) / 5), open)); });
    return { ...b, at: (s, q, h = 0) => add(b.at(s, q, h), mul(b.n, by[s < 0 ? 0 : 1] * (Math.max(0, Math.abs(s) - 18) / (BOARD.eff - 18)) ** 2)) };
  };
  const lieOn = (at, seen = new Map()) => (sl, a, c, psi) => {
    const key = `${a} ${c} ${psi}`, was = seen.get(key); if (was) return was; if (seen.size > 400) seen.clear();
    const { rise, tilt, high } = carried(at, a, c, psi), x = Math.cos(psi * deg), y = Math.sin(psi * deg), ga = rise * x - tilt * y, gc = rise * y + tilt * x;
    const N = norm(sub(sl.N, add(mul(sl.A, ga), mul(sl.Z, gc)))), A = flat(sl.A, N), Z = cross(A, N), o = sl.at(a, c, high);
    const own = { alpha: -Math.asin(A.y) / deg, A, Z, N, at: (u, w, h = 0) => add(o, add(add(mul(A, u - a), mul(Z, w - c)), mul(N, h))), dir: (w) => add(mul(A, Math.cos(w * deg)), mul(Z, Math.sin(w * deg))), high: (v) => sl.high(v) - at(dot(v, sl.A), v.z) };
    seen.set(key, own); return own;
  };

  const TENTHS = [], tenth = (n) => (TENTHS[n] ||= String(n / 10).replace(/^0\./, "."));
  function shortWay(ps, close = true) {
    let d = "", x = 0, y = 0, n = 0;
    for (const [p, q] of ps) { const u = Math.round(p * 10), v = Math.round(q * 10), a = u - x, b = v - y; if (n && !a && !b) continue; d += (n ? (n === 1 ? "l" : a < 0 ? "" : " ") : "M") + (a < 0 ? "-" + tenth(-a) : tenth(a)) + (b < 0 ? "-" + tenth(-b) : " " + tenth(b)); x = u; y = v; n++; }
    return d + (close ? "z" : "");
  }

  const NET = 24, SHADE = [[0.965, "#e4f0fe", 0.8], [0.83, "#cbe1fa", 1.8]], BROW = "#9dbfe8";
  function bumpsSvg({ at, high }, cache, { cam, run, eye, S, t, L, line }) {
    const sl = run.sl, [a1, a2, c1, c2] = sliceOf(run, eye), C = [dot(cam.C, sl.A), dot(cam.C, sl.N), cam.C.z], across = Math.abs(C[2]) >= Math.abs(C[0]), toEye = (across ? C[2] : C[0]) >= 0 ? 1 : -1, lit0 = -dot(SUN, sl.N);
    const node = (i, j) => { const k = i * 16384 + j; let n = cache.get(k); if (!n) { if (cache.size > 9000) cache.clear(); const a = i * NET, c = j * NET, ga = (at(a + 4, c) - at(a - 4, c)) / 8, gc = (at(a, c + 4) - at(a, c - 4)) / 8, l = Math.hypot(ga, gc, 1); cache.set(k, (n = [at(a, c), (ga * dot(SUN, sl.A) + gc * SUN.z + lit0) / l / lit0 - 0.16 * (1 - at(a, c) / high) ** 2, ga / l, gc / l, 1 / l])); } return n; };
    const spread = (from, to) => { const out = [from]; for (let i = Math.floor(from / NET) + 1; i * NET < to; i++) if (i * NET > from + 0.5 && i * NET < to - 0.5) out.push(i * NET); out.push(to); return out; };
    const even = (a, c) => { const x = a / NET, y = c / NET, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, n = node(i, j); if (u < 1e-6 && v < 1e-6) return n; const p = u < 1e-6 ? n : node(i + 1, j), q = v < 1e-6 ? n : node(i, j + 1), r = u < 1e-6 ? q : v < 1e-6 ? p : node(i + 1, j + 1); return n.map((z, k) => lerp(lerp(z, p[k], u), lerp(q[k], r[k], u), v)); };
    const rows = spread(...(across ? [c1, c2] : [a1, a2])), cols = spread(...(across ? [a1, a2] : [c1, c2])); if (toEye < 0) rows.reverse();
    const net = rows.map((r) => cols.map((k) => { const [a, c] = across ? [k, r] : [r, k], n = even(a, c); return { p: cam.p(sl.at(a, c, n[0])), light: n[1], face: C[1] * n[4] - C[0] * n[2] - C[2] * n[3] }; }));
    const rowOf = (a, c) => { const x = across ? c : a; let i = 0; while (i < rows.length - 2 && toEye * (x - rows[i + 1]) > 0) i++; return i; };
    const cut = (p, q, x, y) => lerp2(p, q, x / (x - y));
    function strip(i, of) {
      const P = net[i], Q = net[i + 1]; let d = "", up = [], low = []; const end = () => { if (up.length + low.length > 2) d += shortWay([...up, ...low.reverse()]); up = []; low = []; };
      for (let j = 0; j < P.length; j++) {
        const u = of(P[j]), v = of(Q[j]), a = u > 0, b = v > 0; if (a || b) { up.push(a ? P[j].p : cut(P[j].p, Q[j].p, u, v)); low.push(b ? Q[j].p : cut(Q[j].p, P[j].p, v, u)); }
        if (j + 1 === P.length) break; const u2 = of(P[j + 1]), v2 = of(Q[j + 1]), a2 = u2 > 0, b2 = v2 > 0;
        if (a !== a2) up.push(cut(P[j].p, P[j + 1].p, u, u2)); if (b !== b2) low.push(cut(Q[j].p, Q[j + 1].p, v, v2)); if (!a2 && !b2) end();
      }
      end(); return d;
    }
    function brow(i) { const P = net[i], Q = net[i + 1]; let d = ""; for (let j = 0; j + 1 < P.length; j++) { const four = [P[j], P[j + 1], Q[j + 1], Q[j]], x = four.flatMap((n, k) => { const m = four[(k + 1) % 4]; return n.face > 0 !== m.face > 0 ? [cut(n.p, m.p, n.face, m.face)] : []; }); if (x.length === 2) d += shortWay(x, false); } return d; }
    const last = rows.length - 2, turned = net.map((r) => r.some((n) => n.face <= 0)), groups = []; for (let i = 0; i <= last; i++) { const alone = turned[i] || turned[i + 1], g = groups[groups.length - 1]; if (!alone && g && !g.alone) g.to = i; else groups.push({ from: i, to: i, alone, on: {} }); }
    const LAYERS = { tuft: 'stroke="#86b3e6" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".8"', dots: `stroke="${SNOW.deep}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".65"`, band0: 'fill="#d3e4f8"', "band-1": 'fill="#bdd7ff"', band1: 'fill="#ffd8c0"',
      "thread-1": `stroke="${SNOW.heel}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"`, thread1: `stroke="${SNOW.toe}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"`, head: `stroke="${SNOW.deep}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".75"` };
    const groupAt = (i) => groups.find((g) => i <= g.to), put = (layer, places, d) => { const i = Math.max(...places.map(([a, c]) => rowOf(a + 14 * toEye, c + 14 * toEye))), g = groupAt(i); g.on[layer] = (g.on[layer] || "") + d; }, lay = (a, c, h = 0.4) => cam.p(sl.at(a, c, at(a, c) + h)), inside = (a, c, m = 2) => a > a1 + m && a < a2 - m && c > c1 + m && c < c2 - m;
    for (let i = Math.floor(a1 / 74); i <= a2 / 74; i++) for (let j = Math.floor(c1 / 82); j <= c2 / 82; j++) { const k = i * 131 + j * 17, a = (i + hash(k)) * 74, c = (j + hash(k + 5)) * 82, r = 3 + 5 * hash(k + 9); if (!inside(a, c, 9) || hash(k + 3) < 0.4) continue; const u = lay(a, c - r), m = lay(a - r * 0.5, c, 1.5), v = lay(a, c + r); put("tuft", [[a, c]], `M${f1(u[0])} ${f1(u[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(v[0])} ${f1(v[1])}`); }
    if (L.line && line) { const a0 = dot(eye, sl.A), c0 = eye.z + (run.x.lineAt || 0); for (let a = a0 - 150; a <= a0 + 100; a += 8) { const [x, y] = lay(a, c0); put("dots", [[a, c0]], `M${f1(x)} ${f1(y)}h.1`); } put("head", [[a0 + 104, c0]], path2([lay(a0 + 90, c0 - 9), lay(a0 + 104, c0), lay(a0 + 90, c0 + 9)], false)); }
    if (L.trail) { const now = Math.floor((t / run.T) * run.nTr + 1e-6), first = Math.max(run.loop ? -1e9 : 0, now - 7 * TRAIL_HZ), spot = (p, k) => { const v = lv(p.tail, p.nose, k); return [dot(v, sl.A), v.z]; }, STEPS = [0, 0.33, 0.67, 1], mid = (ps) => [(ps[1][0] + ps[2][0]) / 2, (ps[1][1] + ps[2][1]) / 2];
      for (let i = first; i < now; i++) { const p = run.print(i), q = run.print(i + 1); if (p.off || q.off) continue; const ps = STEPS.map((k) => spot(p, k)), qs = STEPS.map((k) => spot(q, k)); for (let k = 0; k < 3; k++) { const four = [ps[k], ps[k + 1], qs[k + 1], qs[k]]; if (four.every((x) => inside(...x))) put("band" + q.g, four, shortWay(four.map((x) => lay(...x, 0)))); }
        const m = mid(ps), n = mid(qs); if (q.g && p.g === q.g && inside(...m) && inside(...n)) put("thread" + q.g, [m, n], shortWay([lay(...m, 0), lay(...n, 0)], false)); } }
    const edge = (ps) => `<path d="${shortWay(ps.map((n) => n.p), false)}" fill="none" stroke="${SNOW.deep}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`, hair = (col, w) => `fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"`, paintOf = (g, i) => {
      const own = net.slice(g.from, g.to + 2), under = net.slice(g.from, g.to + 3), ends = [0, cols.length - 1].map((j) => own.map((r) => r[j])), sides = [0, cols.length - 1].map((j) => under.slice(1, -1).map((r) => r[j])), all = (of) => { let d = ""; for (let r = g.from; r <= g.to; r++) d += strip(r, of); return d; };
      return `<path d="${shortWay([...under[0], ...sides[1], ...[...under[under.length - 1]].reverse(), ...sides[0].reverse()].map((n) => n.p))}" fill="#fff"/>` + SHADE.map(([k, fill, w]) => { const d = all((n) => k - n.light); return d && `<path d="${d}" ${hair(fill, w)}/>`; }).join("") + (g.alone ? ((d) => d && `<path d="${d}" stroke="${BROW}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`)(brow(g.from)) : "")
        + (i ? "" : edge(net[0])) + ends.map(edge).join("") + Object.keys(LAYERS).filter((k) => g.on[k]).map((k) => `<path d="${g.on[k]}" ${LAYERS[k]}/>`).join("");
    };
    const deep = V(0, -patchOf(run).deep, 0), wall = (ps, fill) => `<path d="${shortWay([...ps.map(([a, c]) => lay(a, c, 0)), ...[...ps].reverse().map(([a, c]) => cam.p(add(sl.at(a, c), deep)))])}" fill="${fill}" stroke="${SNOW.deep}" stroke-width="2" stroke-linejoin="round"/>`, as = across ? cols : rows, cs = across ? rows : cols;
    const walls = (cam.C.x > 1e-3 ? wall(cs.map((c) => [a2, c]), SNOW.side) : cam.C.x < -1e-3 ? wall(cs.map((c) => [a1, c]), SNOW.side) : "") + (cam.C.z > 1e-3 ? wall(as.map((a) => [a, c2]), SNOW.side2) : cam.C.z < -1e-3 ? wall(as.map((a) => [a, c1]), SNOW.side2) : "");
    const onSnow = (v) => { let h = sl.high(v); for (let i = 0; i < 4; i++) { const p = sub(v, mul(SUN, h / dot(sl.N, SUN))); h = sl.high(v) - at(dot(p, sl.A), p.z); } return h; }, shadow = shadowPath(cam, { N: sl.N, high: onSnow }, S.P, S.b);
    const under = groupAt(Math.max(...[-1, 1].flatMap((s) => [-1, 1].map((w) => { const v = S.b.at(s * BOARD.eff, w * BOARD.waist); return rowOf(dot(v, sl.A), v.z); })))), n = groups.indexOf(under), painted = groups.map(paintOf), rest = painted.slice(n + 1).join("");
    const hidden = (v) => { for (let s = 14; s < 420; s += 14) { const p = add(v, mul(cam.C, s)), h = sl.high(p); if (h > high) return false; if (h < at(dot(p, sl.A), p.z) - 1) return true; } return false; }, veiled = rest && [S.b.at(-62, 0, 2), S.b.at(62, 0, 2), S.P.L.ankle, S.P.R.ankle].some(hidden);
    return [painted.slice(0, n + 1).join("") + (rest ? "" : walls) + shadow, (rider) => (rest && rest + walls + (veiled ? `<g opacity=".42">${rider}</g>` : "")) + (line ? line.slice(line.indexOf("<text")) : "")];
  }
  const bumpy = (field) => { const cache = new Map(); return { at: field.at, lie: lieOn(field.at), whole: (o) => bumpsSvg(field, cache, o) }; };

  const HZ_LEGS = 24, FOLD = [6, 126], FOLLOWS = 0.1, kneeFor = (long) => Math.acos(Math.min(1, Math.max(-1, (long * long - D.thigh ** 2 - D.shank ** 2) / (2 * D.thigh * D.shank)))) / deg;
  function levelHead(scene, level) {
    let run = null; const seen = new Map(), [most, least] = FOLD.map(legFor);
    const solve = (i) => { run ||= makeRun({ ...scene, mistakes: {}, keys: { ...scene.keys, knee: 60 } }); if (scene.loop) i = ((i % (scene.dur * HZ_LEGS)) + scene.dur * HZ_LEGS) % (scene.dur * HZ_LEGS); if (seen.has(i)) return seen.get(i);
      const S = run.at(i / HZ_LEGS); let knee = 60, P = S.P; const aim = level(i / HZ_LEGS) + FOLLOWS * (run.sl.high(S.b.c) - 30); for (let n = 0; n < 5; n++) { const miss = aim - run.sl.high(P.head); if (Math.abs(miss) < 0.15) break; knee = kneeFor(Math.max(least, Math.min(most, legFor(knee) + miss / dot(P.push, run.sl.N)))); P = ride(S.sl, S.b, P.push, { ...S.o, knee }); } seen.set(i, knee); return knee; };
    return (t) => { const x = Math.max(0, scene.loop ? t : Math.min(t, scene.dur)) * HZ_LEGS, i = Math.floor(x + 1e-9); return lerp(solve(i), solve(i + 1), x - i); };
  }

  function thrown(scene, spring) {
    let list = null; const HZ_FLY = 60;
    const fly = () => { const run = makeRun({ ...scene, mistakes: {}, loop: false, keys: { ...scene.keys, lift: 0 } }), N = Math.round(scene.dur * HZ_FLY), g = G * run.sl.N.y, ground = [...Array(N + 2)].map((_, i) => run.sl.high(run.boardOnly(Math.min(scene.dur, i / HZ_FLY)).b.c)), out = [0]; let y = ground[0], up = 0, off = false, push = 0;
      for (let i = 1; i <= N; i++) { const rise = (ground[i] - ground[i - 1]) * HZ_FLY, next = (ground[i + 1] - ground[i]) * HZ_FLY; push = Math.max(push * 0.96, rise); if (!off && rise > 50 && next < rise - 3) { off = true; up = push * spring; push = 0; } if (off) { y += up / HZ_FLY; up -= g / HZ_FLY; if (y <= ground[i]) off = false; } if (!off) y = ground[i]; out.push(y - ground[i]); } return out; };
    return (t) => { list ||= fly(); const x = Math.max(0, Math.min(t, scene.dur - 1e-6)) * HZ_FLY, i = Math.floor(x); return lerp(list[i], list[i + 1] ?? list[i], x - i); };
  }

  const HEADS = new WeakMap(), SHOWS = [1.5, 1.5];
  function headWay(run, t, high = null, fade = 1) {
    const key = high == null ? "own" : "flat"; if (!HEADS.has(run)) HEADS.set(run, { own: new Map(), flat: new Map() }); const seen = HEADS.get(run)[key], step = high == null ? 0.05 : 0.1, head = (i) => { if (!seen.has(i)) { if (seen.size > 400) seen.clear(); seen.set(i, add(run.at(i * step).P.head, mul(run.sl.N, 15))); } return seen.get(i); };
    const flatAt = (i) => { let m = V(0, 0, 0); for (let k = -3; k <= 3; k++) m = add(m, mul(head(i + k), 1 / 7)); return add(m, mul(run.sl.N, high - run.sl.high(m))); }, at = high == null ? head : flatAt;
    return { key: "ceiling", top: true, draw: (cam) => { if (fade <= 0) return ""; const ps = [], from = run.loop ? t - SHOWS[0] : Math.max(0, t - SHOWS[0]), to = run.loop ? t + SHOWS[1] : Math.min(run.T, t + (high == null ? 0 : SHOWS[1])); for (let i = Math.ceil(from / step); i * step <= to; i++) ps.push(cam.p(at(i))); return ps.length < 2 ? "" : `<g opacity="${(0.9 * fade).toFixed(2)}">${line2(ps, "#fff", 4.6)}${line2(ps, high == null ? "#e02b4c" : "#7a35e8", 2.1, high == null ? "" : 'stroke-dasharray="9 5"')}</g>`; } };
  }

  const TICK = 0.2;
  function runaway(run, t, land) {
    return { key: "runaway", top: true, draw: (cam) => { const on = (s, side = 0, back = 0) => { const [a, c] = run.where(s), [x, y] = run.vel(s), l = Math.hypot(x, y) || 1, u = a + (-back * x - side * y) / l, w = c + (-back * y + side * x) / l; return cam.p(run.sl.at(u, w, land.at(u, w) + 1)); }, end = t - 0.2, ps = []; for (let s = 0; s < end; s += 0.05) ps.push(on(s)); if (ps.length < 2) return "";
      const marks = []; for (let s = TICK; s < end; s += TICK) marks.push([on(s, 11, 13), on(s), on(s, -11, 13)]); return [["#fff", 5.4], ["#e02b4c", 2.8]].map(([col, w]) => line2(ps, col, w) + marks.map((m) => line2(m, col, w)).join("")).join(""); } };
  }

  const LOOP = 8.4, HEAD = 153;
  const WAY = {
    psi: [[0, -73], [1.6, -70], [2.9, -72], [3.75, -64], [4.15, -40], [4.55, 0], [5.1, 38], [5.8, 56], [6.3, 42], [6.72, 0], [7.25, -40], [7.9, -66]],
    go: [[0, -58], [1.6, -60], [3.2, -61], [3.9, -54], [4.4, -38], [4.85, -12], [5.4, 18], [5.95, 42], [6.35, 37], [6.9, 10], [7.5, -24], [8.05, -50]],
    v: [[0, 205], [3.3, 205], [4.5, 180], [5.15, 262], [5.5, 262], [6.05, 200], [6.7, 180], [7.35, 262], [7.65, 262], [8.1, 210]],
    phi: [[0, -15], [1.5, -14], [3.3, -14], [3.8, -8], [4.15, 0], [4.55, 2.5], [4.85, 10], [5.3, 16], [5.8, 15], [6.1, 7], [6.4, 0], [6.72, -2.5], [7.05, -10], [7.45, -16], [8.0, -16]],
  };
  const TOPS = [[48,-79],[234,-397],[455,-805],[883,-588],[721,-110],[394,29],[60,286],[588,-413],[1124,-237],[1097,63],[804,267]], EVERY = [[1235.89,-780.7],[0,1200]];
  const FIELD = bumpy(MOGULS({ tops: TOPS, every: EVERY }));
  const CEILING = HEAD + 18, ceilingThere = (u) => Math.max(1 - clamp01((u - 3.5) / 0.5), clamp01((u - 7.8) / 0.5));
  const BUMPS_SCENE = {
    ...BESIDE, slope: 14, dur: LOOP, loop: true, thumb: 2.2, land: FIELD, tall: 330, pan: 0.42, arms: { out: 34, fwd: 14, down: 24, rear: { out: 38, fwd: 8, down: 24 } }, stood: bendTo(FIELD.at),
    keys: { ...WAY, w: [[0, 0.5], [4.3, 0.53], [5.05, 0.41], [5.8, 0.48], [6.6, 0.53], [7.3, 0.46], [8, 0.5]], lean: [[0, 20], [1.3, 17], [2.25, 22], [3.3, 15], [4.3, 32], [4.9, 33], [5.65, 13], [6.25, 30], [6.7, 33], [7.1, 30], [7.7, 18]], look: [[0, -50], [3.4, -44], [4.3, -6], [5.4, 34], [6.2, 20], [7, -24], [8, -50]], sh: [[0, 14], [3.6, 14], [4.6, 10], [6, 16], [7, 24], [8, 16]], hips: [[0, 10], [3.6, 10], [4.6, -6], [5.5, 0], [6.2, 8]], down: 8, give: 0 },
    props: (S, run) => [headWay(run, S.t, CEILING, ceilingThere(S.u))],
    beats: [{ t: 0, id: "cross", still: 1.2 }, { t: 1.3, id: "fold", still: 2.2, spot: "knees" }, { t: 2.35, id: "reach", still: 3.35, spot: null }, { t: 3.6, id: "turn", still: 4.9 }],
    mistakes: {
      stiff: { dur: 4.2, loop: false, beats: [{ t: 0 }], still: 1.45, tall: 360, upright: 0.1, props: (S, run) => [headWay(run, S.t, HEAD + 44), headWay(run, S.t)], keys: {
        psi: [[0, -72], [1.1, -72], [1.5, -64], [2, -68], [2.6, -60], [3.2, -48], [3.7, -58], [4.2, -64]], go: [[0, -58], [4.2, -56]], v: [[0, 215], [0.8, 310], [1.6, 340], [4.2, 340]], phi: [[0, -14], [0.5, -10], [1.2, -8], [1.5, -3], [2, -9], [2.7, -8], [3, -3], [3.6, -8], [4.2, -8]],
        knee: [[0, 18], [0.9, 9], [4.2, 9]], lean: [[0, 8], [1.2, 5], [1.6, -4], [2.1, 24], [2.8, 4], [3.1, -6], [3.6, 28], [4.2, 14]], square: 1, side: 0,
        look: [[0, -50], [1.2, -58], [4.2, -56]], down: [[0, 10], [1.4, 30], [4.2, 36]], sh: 14, hips: 8, w: 0.5 },
        arms: (t) => ({ out: 34, fwd: 14, down: 24 - 44 * Math.max(0, Math.exp(-(((t - 1.65) / 0.28) ** 2)), Math.exp(-(((t - 3.1) / 0.3) ** 2))) }) },
      gully: { dur: 3.8, loop: false, beats: [{ t: 0 }], start: [634, 475], patch: { ...BESIDE.patch, up: 440 }, tall: track([[0, 340], [1, 350], [2.6, 450], [3.8, 460]], 3.8, false), rise: [[0, 0], [0.8, 2], [2.2, 16], [3.8, 20]], props: (S, run) => [runaway(run, S.t, FIELD)], keys: {
        go: [[0, -11], [0.5, -11], [1, -4], [1.5, 10], [2, 16], [2.5, 15], [3, 17], [3.4, 11], [3.8, 5]], psi: [[0, -15], [0.5, -14], [1, -6], [1.5, 12], [2, 19], [2.5, 17], [3, 19], [3.4, 12], [3.8, 5]], v: [[0, 190], [1, 240], [2.2, 330], [3.8, 450]], phi: [[0, -6], [0.6, -4], [1, 3], [1.5, 8], [2.2, 6], [3, 4], [3.4, -3], [3.8, -5]],
        w: [[0, 0.44], [1.1, 0.24], [3.8, 0.2]], side: [[0, 0], [1.2, -26], [3.8, -34]], th: [[0, 0], [1.3, 7], [3.8, 11]], knee: [[0, 66], [1.3, 44], [3.8, 38]], lean: [[0, 16], [1.5, 10], [3.8, 8]], look: [[0, -8], [1.5, 0], [3.8, 10]], sh: 10, hips: 8, down: 10 } },
    },
  };
  BUMPS_SCENE.keys.knee = levelHead(BUMPS_SCENE, track([[0, HEAD], [3.4, HEAD], [4.5, HEAD + 4], [5.3, HEAD - 5], [5.65, HEAD - 4], [6.1, HEAD], [6.8, HEAD + 4], [7.7, HEAD - 4]], LOOP, true));
  BUMPS_SCENE.mistakes.stiff.keys.lift = thrown({ ...BUMPS_SCENE, ...BUMPS_SCENE.mistakes.stiff, keys: { ...BUMPS_SCENE.keys, ...BUMPS_SCENE.mistakes.stiff.keys } }, 3);
  Object.assign(SCENES, { bumps: BUMPS_SCENE });
  Object.assign(CURES, {
    bumps: {
      stiff: { beat: "fold", from: 1.3, to: 2.4, ring: "knees", make: { beats: [{ t: 0 }] } },
      gully: { beat: "turn", from: 3.5, to: 5.4, ring: [[0, "knees"], [4.5, "nose"]], make: { beats: [{ t: 0 }], tall: 380, rise: 12 } },
    },
  });
  Object.assign(WHYS, {
    bumps: [
      { scene: "bumps", mistake: "stiff", from: 0.3, to: 1.5, bad: 1, signs: [{ arrow: "head", to: "up", long: 32, skip: 18, at: 1.15 }] },
      { scene: "bumps", mistake: "gully", from: 1, to: 2.8, bad: 1, signs: [{ ring: "nose", at: 1.4 }] },
      { scene: "bumps", from: 1.35, to: 3.4, good: 1, near: [["chest", "feet"], 250], signs: [{ ring: [[0, "knees"], [2.5, "feet"]] }] },
      { from: 3.8, to: 5.5, rate: 1.1, good: 1, signs: [{ way: "nose", since: 3.8 }] },
    ],
  });
}
{
  const TO_TOES = { knee: [[0, 72], [0.25, 99], [0.38, 84], [0.54, 54], [0.7, 50], [0.84, 54], [1, 64]], lean: [[0, 18], [0.34, 17], [0.6, 2], [0.8, -6], [1, 4]], sh: [[0, -12], [0.5, 20], [1, 52]], hips: [[0, -3], [0.5, 12], [1, 24]], look: [[0, -14], [0.5, 14], [1, 24]] };
  const TO_HEELS = { knee: [[0, 64], [0.28, 98], [0.44, 98], [0.68, 76], [0.84, 68], [1, 72]], lean: [[0, 5], [0.34, 15], [0.6, 18], [1, 18]], sh: [[0, 52], [0.5, 20], [1, -12]], hips: [[0, 24], [0.5, 12], [1, -3]], look: [[0, -24], [0.5, 10], [1, 14]] };
  const toToes = (d, o = {}) => [d, { ...change(o), ...TO_TOES }], toHeels = (d, o = {}) => [d, other({ ...change(o), ...TO_HEELS })];
  const slipping = (d, v) => [d, { psi: [[0, -88], [1, -88]], go: [[0, 0], [1, 0]], v, phi: [[0, -25], [0.5, -22], [1, -25]], w: [[0, 0.5], [1, 0.5]] }];
  const heelSlip = (d, v) => { const [, ch] = slipping(d, v); return [d, { ...ch, knee: [[0, 72], [1, 72]], lean: [[0, 18], [1, 18]], sh: [[0, -12], [1, -12]], hips: [[0, -3], [1, -3]], look: [[0, -14], [1, -14]] }]; };
  const toeSlip = (d, v) => { const [, ch] = slipping(d, v); return [d, { ...other(ch), knee: [[0, 62], [1, 62]], lean: [[0, 5], [1, 5]], sh: [[0, 52], [1, 52]], hips: [[0, 24], [1, 24]], look: [[0, 24], [1, 24]] }]; };
  const SINGLE = { A: [88, 88], g: [0, 0], G: 35, v: [90, 90], top: 225, e: [25, 25] };
  const LANE = 160, laneSvg = (cam, run, t) => { const eye = run.eye(t), p = patchOf(run), a0 = dot(eye, run.sl.A), [da, dc] = run.where(run.T), on = (a, c) => cam.p(run.sl.at(a, c + (a * dc) / da, 0.5)), a1 = a0 - p.up + 4, a2 = a0 + p.down - 4; let d = "";
    for (const g of [-1, 1]) for (let a = Math.ceil(a1 / 40) * 40; a + 22 < a2; a += 40) { const u = on(a, run.x.lane + g * LANE), v = on(a + 22, run.x.lane + g * LANE); d += `M${f1(u[0])} ${f1(u[1])}L${f1(v[0])} ${f1(v[1])}`; }
    return `<path d="${d}" stroke="#3d7fd6" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>`; };
  let round = null; const roundSvg = (cam, run, t) => { round ||= makeRun({ slope: 14, dur: 2.5, loop: true, keys: inRow([toToes(1.25), toHeels(1.25)]) });
    const k = run.loop ? run.where(run.T)[0] / round.where(round.T)[0] : 1, at = (s) => { const [a, c] = round.where(s); return { a: a * k, c: c + (run.x.roundAt || 0), psi: round.values(s).psi }; };
    return rightWaySvg(cam, run, t, at, [-2.5, 45], run.x.across ? [...Array(38)].map((_, i) => (i - 1) * 1.25) : []); };
  const FROM_HIGH = { cam: [0, 48], tall: 410, wide: 440, patch: { up: 500, down: 500, left: 320, right: 380 },
    props: (S, run) => [{ key: "lane", floor: true, draw: (cam) => laneSvg(cam, run, S.t) + roundSvg(cam, run, S.t) }] };
  const SHORT_KEYS = inRow([
    heelSlip(1.2, [[0, 80], [1, 90]]), toToes(1.9, { ...SINGLE, G: 38 }), toeSlip(1, [[0, 90], [1, 90]]), toHeels(1.9, { ...SINGLE, G: 34 }), heelSlip(0.4, [[0, 90], [1, 100]]), toToes(1.6, { ...SINGLE, g: [0, 5], v: [100, 150], top: 260, A: [88, 82] }),
    toHeels(1.4, { A: [82, 78], g: [5, 26], G: 33, v: [150, 215], top: 285, e: [25, 29] }), toToes(1.25, { A: [78, 76], g: [26, 29], G: 36, v: [215, 245], top: 310, e: [29, 31] }), toHeels(1.25, { G: 32.5 }), toToes(1.25, { g: [29, 25], G: 36 }), toHeels(1.7, { A: [76, 88], g: [25, 0], G: 24, v: [250, 80], top: 290, e: [31, 25] })]);
  Object.assign(SCENES, { short_turns: {
    ...BESIDE, cam: [0, 27], pan: 0.34, slope: 14, dur: 14.85, loop: true, thumb: 10.55, prints: 30, tall: 270, wide: 280, lane: -20,
    keys: { ...SHORT_KEYS, square: 1, down: 6 },
    props: (S, run) => [{ key: "lane", floor: true, draw: (cam) => laneSvg(cam, run, S.t) }],
    beats: [{ t: 0, id: "slip", still: 0.7 }, { t: 1.2, id: "one", still: 2.5 }, { t: 2.8, id: "across", still: 3.6 }, { t: 6, id: "short", still: 11 }],
    mistakes: {
      swing: { dur: 3.6, loop: true, beats: [{ t: 0 }], ...FROM_HIGH, cam: [-8, 44], lane: -98, roundAt: -70, keys: {
        psi: [[0, -58], [0.75, -56], [1.02, -34], [1.2, 30], [1.4, 62], [1.8, 58], [2.55, 56], [2.82, 34], [3, -30], [3.2, -62]], go: [[0, -38], [0.8, -42], [1.1, -30], [1.42, 6], [1.68, 30], [1.9, 38], [2.6, 42], [2.9, 30], [3.22, -6], [3.46, -30]],
        v: [[0, 200], [0.9, 285], [1.4, 190], [1.8, 200], [2.7, 285], [3.2, 190]], phi: [[0, -17], [0.75, -12], [1.02, -3], [1.13, 0], [1.25, 8], [1.45, 24], [1.8, 17], [2.55, 12], [2.82, 3], [2.93, 0], [3.05, -8], [3.25, -24]],
        sh: [[0, -40], [0.3, -50], [0.8, 82], [1.3, 76], [1.8, 50], [2.1, 62], [2.6, -66], [3.1, -58]], hips: [[0, -12], [0.3, -14], [0.9, 42], [1.8, 24], [2.1, 24], [2.7, -32], [3.2, -24]], knee: [[0, 36], [1.1, 44], [1.8, 30], [2.9, 44]], lean: [[0, 14], [1.1, 6], [1.8, 5], [2.9, 12]], w: 0.5, side: [[0, 0], [0.9, 12], [1.4, -6], [2.7, 12], [3.2, -6]],
        look: [[0, -40], [0.8, 20], [1.8, 50], [2.6, -20], [3.2, -46]] }, arms: { out: 40, fwd: 12, down: 8 } },
      open: { dur: 6, loop: false, beats: [{ t: 0 }], ...FROM_HIGH, across: 1, keys: { ...inRow([1, 0.8, 0.66, 0.56, 0.5, 0.46].map((k, n, all) => { const z = all[n + 1] || k; return [1, (n % 2 ? other : (x) => x)({ psi: [[0, -32 * k], [0.25, -24 * k], [0.5, 0], [0.75, 24 * z], [1, 32 * z]], go: [[0, -15 * k], [0.25, -18 * k], [0.5, -7 * k], [0.75, 7 * z], [1, 15 * z]], phi: [[0, -14 * k], [0.25, -6 * k], [0.42, 0], [0.5, 2], [0.75, 11 * z], [1, 14 * z]] })]; })), v: [[0, 240], [3, 470], [6, 760]],
        knee: [[0, 66], [2, 46], [6, 32]], w: [[0, 0.5], [2, 0.38], [6, 0.28]], side: [[0, 0], [2, -12], [6, -24]], lean: 10, sh: 20, hips: 10, look: 0 }, arms: (t) => ({ out: 30 + 2.5 * t, fwd: 14, down: 24 - 4 * t }) },
    },
  } });
  Object.assign(CURES, { short_turns: {
    swing: { beat: "one", from: 1.1, to: 2.75, ring: [[0, "L.knee"], [2.4, "feet"]], make: { patch: FROM_HIGH.patch, tall: 310, wide: 310 } },
    open: { beat: "across", from: 2, to: 3.6, ring: "nose", make: { patch: FROM_HIGH.patch } },
  } });
  const DOWN_THE_LANE = { cam: [90, 36], pan: 0, tall: 460, wide: 460, eye: 130, patch: { up: 560, down: 420, left: 460, right: 460 } };
  Object.assign(WHYS, { "short-turns": [
    { scene: "round", make: { lane: -80, ...DOWN_THE_LANE, props: SCENES.short_turns.props }, from: 5, to: 7.5, signs: [{ way: "board", since: 5 }] },
    { scene: "short_turns", make: { ...SCENES.short_turns.mistakes.swing, ...DOWN_THE_LANE, tall: 520, wide: 520, eye: 215, props: SCENES.short_turns.props }, from: 0.3, to: 3.5, rate: 1.5, bad: 1, signs: [{ ring: "shoulders" }, { way: "board", since: 0.3 }] },
    { scene: "short_turns", from: 1, to: 3.4, good: 1, signs: [{ ring: "L.knee", at: 1.3 }] },
    { scene: "short_turns", make: { cam: [90, 36], pan: 0, tall: 330, eye: 100 }, from: 8.6, to: 11.6, good: 1, signs: [{ way: "head", since: 8.6 }] },
  ] });
}
}
})();
lessonPack("slopes", {});
