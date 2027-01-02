(() => {
"use strict";
const { BESIDE, BOARD, CURES, EDGE, FALLS, G, HZ, LIME, SCENES, SIGN_RED, SNOW, V, WHYS, add, clamp01, cross, deg, dot, ease, f1, halfWidth, hash, len, line2, lv, makeRun, mid, mul, norm, over, path2, reach, ride, slope, strokes, sub, sweep, tail, track, wide } = lessonPack.names;
{
const SIDECUT = 850, bendOfWay = (phi, side) => (Math.sign(phi) * ease(clamp01(Math.abs(phi) / 26))) / (side * Math.cos(phi * deg));
function carved(phi, v, T, { from = null, side = SIDECUT, loop = from == null } = {}) {
  const tip = track(phi, T, loop), fast = track(v, T, loop), HZ = 120, psi = [0]; for (let i = 0; i < T * HZ - 1e-6; i++) { const t = (i + 0.5) / HZ; psi.push(psi[i] + (fast(t) * bendOfWay(tip(t), side)) / HZ / deg); }
  const off = from ?? -(Math.max(...psi) + Math.min(...psi)) / 2, keys = []; for (let i = 0; i < psi.length; i += 12) if (!loop || i < psi.length - 6) keys.push([i / HZ, psi[i] + off]); return { phi, v, psi: keys, go: keys };
}
const twoSided = (half, keys) => [...keys, ...keys.map(([t, v]) => [t + half, -v])], twice = (half, keys) => [...keys, ...keys.map(([t, v]) => [t + half, v])];
const over = (T, loop, all) => { const ks = Object.fromEntries(Object.entries(all).map(([n, keys]) => [n, track(keys, T, loop)])); return (t) => Object.fromEntries(Object.entries(ks).map(([n, k]) => [n, k(t)])); };

const bow = (a, by, b, k) => lv(lv(a, by, k), lv(by, b, k), k);
function toSnow(k, { out = 12, on = 10, low = 4.6, slide = 8 }, hand, { sl, b, sh, T, ep }) {
  if (k <= 0) return null; const away = mul(b.t0, Math.sign(dot(sub(sh, b.c), b.t0)) || 1), goal = add(sub(sh, mul(sl.N, sl.high(sh) - low)), add(mul(away, out), mul(b.f0, on)));
  const to = bow(hand, add(lv(hand, goal, 0.5), add(mul(away, 10), mul(sl.N, 6))), goal, k), d = sub(to, sh);
  return { hand: to, slide: mul(norm(d), slide * k * clamp01((len(d) - 40) / 20)), ep: lv(ep, add(mul(sl.N, 0.9), add(mul(away, 0.1), mul(b.f0, 0.5))), k) };
}
const HUG = { "-1": [4, 23, 15.6], 1: [4, 11, 21.5] };
function toChest(k, sg, hand, { sc, T, front, shLat, ep }) {
  if (k <= 0) return null; const [over, down, fwd] = HUG[sg], goal = add(sc, add(mul(shLat, -sg * over), add(mul(front, fwd), mul(T, -down))));
  return { hand: bow(hand, add(goal, mul(front, 16)), goal, k), ep: lv(ep, add(mul(shLat, sg * 0.62), add(mul(T, -0.75), mul(front, 0.2))), k) };
}

const STOOP = (t0) => [
  { t: t0, board: { phi: 31 }, pel: [15, -4, 92], sc: [57, 2, 63], head: [75, 4, 57], hF: [73, 14, 12], hR: [34, -44, 62], eF: [-0.3, 1, 0.2], eR: [-0.6, -0.4, 0.8], kF: [1, 0.1, 0.2], kR: [1, -0.1, 0.2], gz: [0.72, 0.2, -0.66] },
  { t: t0 + 0.3, board: { phi: 15 }, pel: [30, -4, 86], sc: [69, 2, 52], head: [87, 4, 45], hF: [88, 15, 5], hR: [54, -42, 60], gz: [0.72, 0.2, -0.66] },
  { t: t0 + 0.64, board: { phi: 62, h: 2 }, pel: [74, 0, 34], sc: [121, 0, 31], head: [138, 0, 41], hF: [144, 15, 6], hR: [140, -24, 20], eF: [0, 1, -0.4], eR: [0, -1, 0.2], kF: [0, 0.1, -1], kR: [0, -0.1, -1], gz: [0.96, 0, 0.1] },
  ...FALLS.front(t0 - 0.35).slice(3)];

const BRUSH_HZ = 24;
function brushAt(run, i, k) {
  const n = Math.round(run.T * BRUSH_HZ), all = (run.brushes ||= {}), j = run.loop ? ((i % n) + n) % n : Math.min(n, Math.max(0, i)), t = j / BRUSH_HZ, S = (all[j] ||= run.at(t)), h = S.P[k].hand;
  if (run.sl.high(h) > 6.5) return null; const [a0, c0] = run.where(t), [a, c] = run.where(run.loop ? i / BRUSH_HZ : t); return add(sub(h, mul(run.sl.N, run.sl.high(h) - 0.4)), add(mul(run.sl.A, a - a0), mul(run.sl.Z, c - c0)));
}
function brushed(S, run, k = "L", secs = 1.1) {
  const out = [], now = S.t * BRUSH_HZ, sl = run.sl; let was = null;
  for (let i = Math.max(run.loop ? -1e9 : 0, Math.ceil(now - secs * BRUSH_HZ)); i <= now; i++) { const p = brushAt(run, i, k); if (p && was) { const a = was, op = 0.75 * clamp01((i - now) / (secs * BRUSH_HZ) + 1) + 0.15; out.push({ z: -1, caps: [[a, p, 0.5]], draw: (cam) => line2([a, p].map(cam.p), "#7fa9d8", 3.2, `opacity="${op.toFixed(2)}"`) }); } was = p; }
  out.push(...flakes(run, S.t, 30, 0.42, (tb, n) => { const p = brushAt(run, Math.round(tb * BRUSH_HZ), k); if (!p) return null; const [a, c] = run.vel(run.loop ? tb : Math.min(run.T, tb)); return [p, add(add(mul(sl.A, a * 0.45), mul(sl.Z, c * 0.45)), add(mul(sl.N, 50 + 60 * hash(n)), mul(sl.Z, 70 * (hash(n + 7) - 0.5))))]; }));
  return out;
}
function flakes(run, t, rate, life, from) {
  const out = []; for (let n = Math.ceil((t - life) * rate); n <= t * rate; n++) { const tb = n / rate; if (tb < 0 && !run.loop) continue; const f = from(tb, n); if (!f) continue; const age = t - tb, p = add(add(f[0], mul(f[1], age)), V(0, -0.5 * G * age * age, 0)); if (run.sl.high(p) < 0) continue;
    const r = (1.3 + 2 * hash(n + 4)) * (1 - 0.35 * (age / life)); out.push({ z: 0.2, caps: [[p, p, r]], draw: (cam) => { const q = cam.p(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="#fff" stroke="#7fb0e8" stroke-width="1"/>`; } }); }
  return out;
}
function farLine(S, run, secs, wide) {
  const now = Math.floor((S.t / run.T) * run.nTr), out = [];
  for (let i = Math.max(run.loop ? -1e9 : 0, now - Math.round((secs * run.nTr) / run.T)); i < now; i++) { const p = run.print(i), q = run.print(i + 1), g = p.g === q.g ? q.g : 0; out.push({ z: -2, caps: [[p.mid, q.mid, 1]], draw: (cam) => line2([p.mid, q.mid].map(cam.p), g ? EDGE(g) : SNOW.line, wide) }); }
  return out;
}
const fromAbove = (sides, more) => ({ cam: [0, 58], pan: 0, sway: 0, rise: 0, tall: 1640, wide: 1640, steady: 0.9, ahead: -560, sides, patch: { up: 1500, down: 1100, left: 1000, right: 1000 }, marks: null, ...more,
  props: (S, run) => farLine(S, run, 5, 17) });
{
const HALF = 3, LINK_TIP = [[0, -34], [0.36, 0], [0.8, 20], [1.4, 40], [1.9, 52], [2.25, 51], [2.65, 43]];
const LINKED = carved(twoSided(HALF, LINK_TIP), twice(HALF, [[0, 600], [1, 650], [1.95, 590], [2.5, 578]]), 2 * HALF);
const REAR = over(2 * HALF, true, { out: [[0, 33], [4.2, 33], [4.8, 4], [5.4, -4], [5.8, 16]], fwd: [[0, 17], [4.2, 17], [4.8, 32], [5.45, 38], [5.8, 26]], down: [[0, 27], [4.3, 27], [4.8, 22], [5.45, 8], [5.8, 20]], wide: [[0, 0], [4.3, 0], [4.9, 1], [5.55, 1], [5.95, 0]] });
const upEdge = (cam, S, base) => { const on = clamp01(((S.o.grab || 0) - 0.25) / 0.5), q = S.o.grabs?.at[1]; if (on < 0.05 || !q || dot(S.b.n, cam.C) < 0 !== base) return ""; const ps = [-16, 16].map((s) => cam.p(S.b.at(s, q * (halfWidth(s) + (base ? 0 : 1.6)), 1.2)));
  return `<g opacity="${on.toFixed(2)}">${line2(ps, "#fff", 7)}${line2(ps, EDGE(q), 4.6)}</g>`; };
const onEdge = (cam, S) => { const on = clamp01(((S.o.grab || 0) - 0.82) / 0.16), g = S.o.grabs; if (!on || !g) return ""; const [x, y] = cam.p(S.P[g.hand].hand), c = `cx="${f1(x)}" cy="${f1(y)}" r="11.5" fill="none"`; return `<g opacity="${on.toFixed(2)}"><circle ${c} stroke="#fff" stroke-width="6"/><circle ${c} stroke="${EDGE(g.at[1])}" stroke-width="3.4"/></g>`; };
const UP = { marks: (cam, S) => upEdge(cam, S, true) + onEdge(cam, S), props: (S) => { const q = S.o.grabs?.at[1]; return q ? [{ z: 0.5, caps: [[-16, 16].map((s) => S.b.at(s, q * (halfWidth(s) + 1.6), 1.2)).concat(1)], draw: (cam) => upEdge(cam, S, false) }] : []; } };
Object.assign(SCENES, {
  carve_link: { ...BESIDE, pan: 0.37, cam: [0, 20], rise: [[0.3, 7], [1.5, 0], [3.3, 7], [4.5, 0]], slope: 9, dur: 2 * HALF, loop: true, thumb: 4.95, wide: 244, steady: 0.14, prints: 20,
    keys: { ...LINKED, w: [[0, 0.5], [0.5, 0.55], [1.9, 0.52], [2.3, 0.52], [2.8, 0.5], [3.5, 0.55], [4.8, 0.5]],
      knee: [[0, 70], [0.36, 42], [0.9, 60], [1.45, 84], [1.9, 120], [2.25, 120], [2.75, 82], [3, 68], [3.36, 42], [3.9, 62], [4.5, 92], [4.95, 138], [5.2, 138], [5.75, 92]],
      lean: [[0, 14], [0.36, 10], [0.9, 8], [1.35, 10], [1.9, 16], [2.25, 16], [2.75, 14], [3, 8], [3.36, 10], [4, 14], [4.5, 16], [4.95, 16], [5.2, 16], [5.7, 18]],
      side: [[0, 0], [1.3, 0], [1.9, 46], [2.25, 46], [2.8, 4], [3, 0]], square: 1,
      grab: [[0, 0], [1.3, 0], [1.9, 1], [2.25, 1], [2.8, 0], [4.3, 0], [5.02, 1], [5.2, 1], [5.72, 0]],
      look: [[0, -50], [0.8, -10], [1.9, 50], [2.8, 72], [3.5, 30], [4, 0], [4.9, -50], [5.8, -72]], sh: [[0, 14], [1.3, 14], [1.9, 32], [2.25, 32], [2.8, 16], [4.4, 18], [4.95, 56], [5.2, 56], [5.75, 16]], hips: [[0, 10], [1.3, 10], [1.9, 22], [2.25, 22], [2.8, 10], [4.4, 10], [4.95, -16], [5.2, -16], [5.75, 10]], down: 4 },
    grab: (t) => (t % (2 * HALF) < HALF ? { hand: "L", at: [14, -1], slide: 18 } : { hand: "R", at: [-6, 1], slide: 12 }), arms: (t) => { const r = REAR(t); return { rear: r, put: (sg, hand, at) => (sg > 0 && r.wide ? { ep: lv(at.ep, add(at.shLat, mul(at.T, 0.9)), r.wide) } : null) }; }, ...UP,
    beats: [{ t: 0, id: "cross", still: 0.4 }, { t: 0.55, id: "lean", still: 1 }, { t: 1.35, id: "reach", still: 2.1 }, { t: 2.35, id: "finish", still: 2.9 }, { t: 3.5, id: "heel", still: 5.1 }],
    mistakes: {
      swing: { dur: 5.4, loop: false, pan: 0.16, sway: 0, grab: null, marks: null, props: null, arms: null, beats: [{ t: 0 }],
        keys: { psi: [[0, -40], [0.8, -47], [1.2, -44], [1.75, 34], [2.3, 58], [2.9, 52], [3.3, 44], [3.85, -36], [4.4, -60], [5.4, -54]], go: [[0, -40], [0.8, -47], [1.3, -43], [2, -12], [2.8, 20], [3.4, 24], [4.1, 6], [4.9, -20], [5.4, -24]],
          phi: [[0, -36], [0.6, -28], [1.15, 0], [1.6, 9], [2.2, 20], [2.9, 18], [3.25, 0], [3.7, -9], [4.3, -20], [5.4, -18]], v: [[0, 560], [1.2, 600], [2.4, 660], [3.6, 760], [5.4, 900]],
          knee: [[0, 74], [1.1, 40], [1.8, 46], [2.6, 54], [3.2, 36], [4, 48], [5.4, 56]], lean: [[0, 14], [1.2, 12], [2.2, 8], [3.3, 12], [4.3, 18], [5.4, 18]], side: 0, w: [[0, 0.5], [1.2, 0.56], [2, 0.6], [3.2, 0.56], [4, 0.6], [5.4, 0.55]],
          sh: [[0, 10], [0.7, -34], [1.1, -30], [1.6, 74], [2.5, 66], [3.05, 70], [3.6, -58], [4.5, -52], [5.4, -20]], hips: [[0, 6], [0.9, -8], [1.7, 34], [2.8, 26], [3.7, -24], [5.4, -10]], grab: 0, look: [[0, -30], [1.5, 30], [2.6, 50], [3.6, -20], [4.6, -50]] } },
      dive: { dur: 3.8, loop: false, rise: 0, wide: 262, grab: null, marks: null, props: null, arms: null, beats: [{ t: 0 }],
        keys: { psi: [[0, -64], [0.4, -74], [0.9, -56], [1.4, -28], [1.8, 0], [2.1, 18], [2.6, 32], [3.8, 34]], go: [[0, -64], [0.4, -74], [0.9, -56], [1.4, -28], [1.8, -17], [2.1, -14], [2.6, -10], [3.8, -8]], v: [[0, 600], [1, 680], [1.9, 620], [2.4, 400], [2.9, 120], [3.4, 0], [3.8, 0]],
          phi: [[0, -34], [0.36, 0], [0.8, 20], [1.25, 36]], knee: [[0, 70], [0.36, 42], [1.3, 42]], lean: [[0, 14], [0.36, 10], [0.9, 14], [1.3, 30]], side: 0, w: 0.5, grab: 0, look: [[0, -50], [0.8, -10], [1.6, 50]], down: [[0, 4], [1.3, 20]], sh: [[0, 14], [1.3, 6]], hips: 8 },
        hand: [{ from: 1.2, hold: true, keys: STOOP(1.55) }], alert: [{ t: 2, at: ["L.hand"] }] },
    } },
});
Object.assign(CURES, {
  carve_link: {
    swing: { beat: "cross", from: 0, to: 1.5, ring: [[0, "pel"], [0.9, "knees"]] },
    dive: { beat: "reach", from: 0.9, to: 2.1, ring: "knees" },
  },
});
Object.assign(WHYS, {
  "carve-link": [
    { scene: "carve", from: 1.4, to: 3.3, signs: [{ ring: "tail" }] },
    { scene: "carve_link", mistake: "swing", from: 0.7, to: 2.6, bad: 1, signs: [{ ring: "shoulders" }, { way: "tail", since: 1.3, at: 1.9 }] },
    { scene: "carve_link", from: 0.1, to: 1.1, rate: 0.7, good: 1, signs: [{ arrow: "pel", to: "toes", long: 44, skip: 20 }] },
    { from: 4.3, to: 5.15, rate: 0.5, good: 1, near: [["R.hand", "knees"], 130] },
    { scene: "carve_link", make: fromAbove([-1010, 480]), from: 2.6, to: 6, rate: 1.2, good: 1 },
  ],
});
}
{
const LOW = 2.05, LOW_TIP = [[0, -44], [0.18, -25], [0.34, -7], [0.43, 0], [0.52, 7], [0.76, 30], [1.06, 60], [1.24, 70], [1.42, 62], [1.7, 50]];
const DEEP_WAY = carved(twoSided(LOW, LOW_TIP), twice(LOW, [[0, 780], [0.7, 870], [1.25, 895], [1.85, 800]]), 2 * LOW, { side: 960 });
const BRUSH = over(2 * LOW, true, { front: [[0, 0], [0.63, 0], [1.04, 1], [1.46, 1], [1.81, 0], [2.63, 0], [3.13, 1], [3.54, 1], [3.95, 0]] });
const pastIt = (cam, S) => { const on = clamp01((S.t - 0.5) / 0.3) * clamp01((1.75 - S.t) / 0.25); if (!on) return ""; const o = S.b.at(0, BOARD.waist), u = norm(S.by === "ride" ? S.P.push : V(0, 1, 0)), w = norm(sub(lv(S.P.mass, S.P.sc, 0.4), o)), far = 124;
  const arc = [...Array(9)].map((_, i) => cam.p(add(o, mul(norm(lv(u, w, i / 8)), far * 0.72)))), a = cam.p(o), line = (v) => [a, cam.p(add(o, mul(v, far)))];
  return `<g opacity="${on.toFixed(2)}"><path d="${path2([a, ...arc])}" fill="${SIGN_RED}" fill-opacity=".22"/>${strokes(line(u), LIME, 1)}${strokes(line(w), SIGN_RED, 1)}</g>`; };
Object.assign(SCENES, {
  carve_low: { ...BESIDE, cam: [0, 12], pan: 0, steady: 0.07, prints: 30, sway: [[0.45, 20], [0.95, 14.5], [1.5, 1], [2.1, -15], [2.45, -18], [3.5, 17]], rise: [[0.3, 3], [0.7, 0], [1.05, -6], [1.4, -4], [2.1, -4], [2.35, 0], [3.6, 1]], slope: 13, dur: 2 * LOW, loop: true, thumb: 1.3, wide: 270, tall: 250, eye: 58,
    keys: { ...DEEP_WAY, w: 0.5, knee: [[0, 86], [0.42, 100], [0.73, 78], [1.04, 54], [1.42, 52], [1.75, 60], [2.1, 62], [2.3, 69], [2.52, 96], [2.79, 86], [3.18, 72], [3.54, 72], [3.85, 80]],
      lean: [[0, 20], [0.42, 24], [0.73, 14], [1.04, 16], [1.42, 16], [1.75, 20], [2.11, 28], [2.46, 34], [2.79, 22], [3.18, 14], [3.59, 14], [3.9, 18]], square: 1,
      look: [[0, -50], [0.52, -20], [1.24, 50], [1.75, 70], [2.34, 50], [2.79, 10], [3.29, -40], [3.9, -70]], sh: [[0, 20], [0.73, 8], [1.04, -16], [1.42, -16], [1.8, 10], [2.57, 24], [3.13, 46], [3.54, 46], [3.95, 24]], hips: [[0, 8], [1.24, 6], [2.34, 12], [3.29, 20], [3.95, 10]], down: 3 },
    arms: (t) => ({ put: (sg, hand, at) => (sg < 0 ? toSnow(BRUSH(t).front, { out: 8, on: -12 }, hand, at) : null) }), props: (S, run) => brushed(S, run),
    beats: [{ t: 0, id: "low", still: 0.36 }, { t: 0.5, id: "hip", still: 0.8 }, { t: 0.92, id: "sweep", still: 1.15 }, { t: 1.4, id: "up", still: 1.8 }],
    mistakes: {
      grab: { dur: 3.7, loop: false, sway: 38, rise: 2, arms: null, props: null, beats: [{ t: 0 }],
        keys: { psi: [[0, -66], [0.43, -75], [0.9, -56], [1.15, -38], [1.5, -14], [1.8, 2], [2.3, 14], [3.7, 16]], go: [[0, -66], [0.43, -75], [0.9, -56], [1.15, -38], [1.5, -29], [1.8, -26], [2.3, -23], [3.7, -21]], v: [[0, 790], [0.7, 850], [1.5, 800], [2.1, 480], [2.7, 120], [3.2, 0], [3.7, 0]],
          phi: [[0, -44], [0.18, -25], [0.34, -7], [0.43, 0], [0.54, 7], [0.82, 30], [1.05, 40]], knee: [[0, 86], [0.43, 90], [1.05, 46]], lean: [[0, 18], [0.43, 20], [1.05, 30]], side: 0, look: [[0, -50], [0.5, -20], [1.2, 50]], sh: 8, hips: 8, down: [[0, 4], [1, 20]] },
        hand: [{ from: 0.95, hold: true, keys: STOOP(1.3) }], alert: [{ t: 1.72, at: ["L.hand"] }] },
      slow: { dur: 3.4, loop: false, sway: [[0, 20], [0.7, 20], [1.6, 8]], rise: 7, arms: null, props: null, marks: pastIt, beats: [{ t: 0 }],
        keys: { psi: [[0, -72], [0.4, -76], [0.9, -68], [1.4, -58], [3.4, -56]], go: [[0, -72], [0.4, -76], [0.9, -68], [1.4, -62], [3.4, -60]], v: [[0, 300], [1, 300], [1.5, 190], [2, 50], [2.4, 0], [3.4, 0]],
          phi: [[0, -18], [0.4, 0], [0.75, 26], [1.1, 50]], knee: [[0, 84], [0.4, 82], [1.1, 48]], lean: [[0, 18], [0.4, 18], [1.1, 34]], offT: [[0, 0], [0.45, 0], [1.1, 52]], look: [[0, -50], [1.1, 10]], sh: 8, hips: 6, down: 8 },
        hand: [{ from: 1.05, hold: true, keys: [{ t: 1.35, board: { phi: 66 }, pel: [64, 0, 43], sc: [109, 0, 68], head: [126, 0, 77], hF: [128, 18, 42], hR: [126, -18, 44], eF: [0, 1, -0.2], eR: [0, -1, -0.2], kF: [0.5, 0.1, -1], kR: [0.5, -0.1, -1], gz: [0.9, 0.2, -0.3] }, ...FALLS.front(0.76).slice(2)] }], alert: [{ t: 1.6, at: ["L.hand"] }] },
    } },
});
Object.assign(CURES, {
  carve_low: {
    grab: { beat: "hip", from: 0.4, to: 1.25, ring: [[0, "pel"], [1.1, "L.hand"]] },
    slow: { scene: "carve_link", beat: "lean", from: 0.3, to: 1.5, ring: "pel" },
  },
});
Object.assign(WHYS, {
  "carve-low": [
    { scene: "carve", from: 5, to: 6.8 },
    { scene: "carve_low", mistake: "grab", from: 0.5, to: 1.9, rate: 0.7, bad: 1, signs: [{ ring: "L.hand", at: 1.2 }] },
    { scene: "carve_low", from: 0.4, to: 1.05, rate: 0.4, good: 1, signs: [{ ring: "pel" }] },
    { from: 0.95, to: 1.45, rate: 0.28, good: 1, near: [["L.hand", "L.elbow"], 120], signs: [{ ring: "L.hand" }] },
    { from: 1.45, to: 2.55, rate: 0.6, good: 1, signs: [{ way: "pel", since: 1.5 }] },
  ],
});
}
{
const SIZES = [[2, 41], [2, -41], [1.5, 54], [1.3, -51], [1.3, 51], [1.5, -54]], STARTS = SIZES.map((_, i) => SIZES.slice(0, i).reduce((t, [d]) => t + d, 0)), ALL = 9.6;
const perTurn = (f) => SIZES.flatMap(([d, p], i) => f(d, p, STARTS[i], d < 2).map(([t, v]) => [+(STARTS[i] + t * d).toFixed(3), v]));
const SHORT = carved(perTurn((d, p) => [[0, 0], [0.09, 0.19 * p], [0.28, 0.78 * p], [0.48, p], [0.72, 0.84 * p], [0.91, 0.19 * p]]), perTurn((d) => (d < 2 ? [[0, 585], [0.5, 600]] : [[0, 590], [0.5, 615]])), ALL);
const quiet = (base, share) => SHORT.psi.filter((_, i) => i % 2 === 0).map(([t, v]) => [t, base + share * v]);
const HUGGED = { put: (sg, hand, at) => toChest(1, sg, hand, at) };
const LATE = carved([[0, 0], [0.4, 25], [0.8, 36.6], [1.2, 25.6], [1.6, 0], [2.05, -13], [2.5, -19], [2.95, -13], [3.4, 0], [3.88, 8.7], [4.35, 12.8], [4.82, 8.9], [5.3, 0], [5.67, -6.7], [6.05, -9.8], [6.42, -7], [6.8, 0]], [[0, 585], [1.6, 650], [3.4, 770], [5.3, 920], [6.8, 1020]], 6.8, { from: -31 });
const AWAY = track([[0, 258], [1.5, 268], [4.1, 1150], [6.8, 1360]], 6.8, false);
const SAME = { way: null, at(i) { this.way ||= makeRun({ slope: 9, dur: 2.6, loop: true, cam: [0, 20], beats: [], keys: carved(twoSided(1.3, [[0, 0], [0.12, 10], [0.37, 40], [0.63, 51], [0.92, 43], [1.18, 10]]), 590, 2.6) }).where; return this.way(i / 20); } };
const stillShort = (S, run) => { const [a] = run.where(S.t), on = clamp01((S.t - 2.1) / 0.8), wide = AWAY(S.t) * 0.009, out = []; if (!on) return out;
  for (let i = 0; i < 400; i += 5) { const ps = [0, 1, 2, 3].map((k) => SAME.at(i + k)); if (ps[0][0] > a + 330) break; if (ps[0][0] < a - 1500) continue; const on3 = ps.map(([x, c]) => run.sl.at(x, c, 0.5)); out.push({ z: -3, caps: [[on3[0], on3[3], 1]], draw: (cam) => { const q = on3.map(cam.p); return `<g opacity="${on.toFixed(2)}">${line2(q, SNOW.deep, wide * 1.9)}${line2(q, LIME, wide)}</g>`; } }); } return out; };
const THROWN = over(4.8, false, { f: [[0, 20], [0.5, 30], [0.95, -34], [1.7, -20], [2.05, 52], [2.9, 40], [3.25, -34], [4.1, -18], [4.45, 50], [4.8, 50]], r: [[0, 14], [0.5, -24], [0.95, 56], [1.7, 42], [2.05, -32], [2.9, -18], [3.25, 54], [4.1, 40], [4.45, -30], [4.8, -28]] });
Object.assign(SCENES, {
  carve_short: { ...BESIDE, cam: [0, 20], slope: 9, dur: ALL, loop: true, thumb: 6, wide: 220, steady: 0.16, prints: 20,
    keys: { ...SHORT, w: 0.57, square: 1,
      knee: perTurn((d, p, _, short) => (short ? [[0, p > 0 ? 96 : 86], [0.1, p > 0 ? 88 : 94], [0.24, 74], [0.5, p > 0 ? 44 : 56], [0.8, p > 0 ? 64 : 76]] : [[0, p > 0 ? 76 : 66], [0.3, 62], [0.55, p > 0 ? 62 : 74]])),
      lean: perTurn((d, p) => [[0, p > 0 ? 20 : 31], [0.5, p > 0 ? 8 : 17], [0.8, p > 0 ? 20 : 19]]), look: quiet(0, 0.45), sh: quiet(18, 0.55), hips: quiet(12, 0.3), down: 4 },
    arms: HUGGED,
    beats: [{ t: 0, id: "big", still: 1 }, { t: 3.7, id: "under", still: 4 }, { t: 4.25, id: "out", still: 4.75 }, { t: 5.3, id: "beat", still: 7.5 }],
    mistakes: {
      arms: { dur: 4.8, loop: false, pan: 0.16, beats: [{ t: 0 }], arms: (t) => { const { f, r } = THROWN(t); return { front: { out: 40, fwd: f, down: 12 }, rear: { out: 40, fwd: r, down: 12 } }; },
        keys: { psi: [[0, -32], [0.5, -34], [1.05, 42], [1.6, 50], [2, 36], [2.3, -38], [2.8, -50], [3.2, -36], [3.5, 38], [4, 50], [4.4, 36], [4.8, -30]], go: [[0, -32], [0.6, -30], [1.3, 2], [1.9, 14], [2.6, -2], [3.1, -13], [3.8, 2], [4.3, 12], [4.8, 4]],
          phi: [[0, -30], [0.35, -16], [0.6, 0], [0.95, 9], [1.4, 21], [1.8, 15], [2.05, 0], [2.3, -9], [2.7, -21], [3, -15], [3.25, 0], [3.5, 9], [3.9, 21], [4.25, 14], [4.5, 0], [4.8, -12]], v: [[0, 580], [1.5, 620], [3, 720], [4.8, 860]], w: 0.5,
          knee: [[0, 70], [0.6, 46], [1.4, 54], [2, 40], [2.7, 58], [3.2, 40], [3.9, 54], [4.8, 44]], lean: [[0, 16], [0.6, 12], [1.4, 7], [2, 11], [2.7, 17], [3.2, 12], [3.9, 7], [4.8, 14]], look: [[0, -20], [1, 30], [2.3, -30], [3.5, 30], [4.8, -30]],
          sh: [[0, 0], [0.5, -44], [0.95, 76], [1.7, 60], [2.05, -56], [2.9, -44], [3.25, 74], [4.1, 58], [4.45, -54], [4.8, -50]], hips: [[0, 4], [0.5, -12], [1, 34], [1.7, 24], [2.15, -24], [2.9, -14], [3.35, 32], [4.1, 24], [4.6, -20]] } },
      late: { dur: 6.8, loop: false, beats: [{ t: 0 }], tall: AWAY, rise: [[0, 0], [1.5, 0], [4.2, 34], [6.8, 36]], pan: 0.12, steady: 0.3, ahead: (t) => -0.3 * (AWAY(t) - 258), patch: { up: 1100, down: 1060, left: 620, right: 620 }, props: (S, run) => [...stillShort(S, run), ...(S.t > 1.5 ? farLine(S, run, 5, AWAY(S.t) * 0.011 * clamp01((S.t - 1.5) / 0.7)) : [])], keys: { ...LATE, w: 0.5, knee: [[0, 78], [0.3, 30], [0.8, 84], [1.2, 78], [1.6, 16], [2, 16], [2.5, 88], [3, 76], [3.4, 14], [3.85, 14], [4.35, 78], [4.9, 66], [5.3, 14], [5.8, 16], [6.3, 62], [6.8, 50]], lean: [[0, 14], [0.9, 10], [1.7, 8], [2.5, 18], [3.5, 8], [4.35, 9], [5.4, 8], [6.4, 14]], look: 0, sh: 18, hips: 12 } },
    } },
});
Object.assign(CURES, {
  carve_short: {
    arms: { beat: "under", from: 3.9, to: 6.1, ring: [[0, "hands"], [5.2, "knees"]] },
    late: { beat: "under", from: 4.7, to: 6.9, ring: "knees", size: 258, make: { rise: 0, ahead: 0, patch: BESIDE.patch, steady: 0.16 } },
  },
});
Object.assign(WHYS, {
  "carve-size": [
    { scene: "carve_link", make: fromAbove([-1010, 480]), from: 2.6, to: 6, rate: 1.4 },
    { scene: "carve_short", mistake: "arms", from: 0.4, to: 2.6, bad: 1, signs: [{ ring: "hands" }, { way: "tail", since: 0.9, at: 1.6 }] },
    { scene: "carve_short", make: { cam: [-72, 16], pan: 0 }, from: 5.3, to: 7.2, rate: 0.8, good: 1, signs: [{ ring: "feet" }] },
    { scene: "carve_short", make: fromAbove([-745, 745]), from: 5.4, to: 9.2, rate: 1.3, good: 1 },
  ],
});
}
}
})();
lessonPack("carve", {});
