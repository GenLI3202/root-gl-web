(() => {
"use strict";
const { BOARD, BOX_FACES, CURES, FALLS, FISTS, FLY, FOOT, G, HELD, INK, KNEES_UP, LIME, SCENES, SEAT, SIGN_RED, SIT, SNOW, SUN, TOUCH, V, WHYS, add, box, clamp01, deg, dot, ease, f1, flat, gap, headOf, lerp, line2, lv, makeRun, mul, norm, over, partWay, path2, placeOf, ride, ringSvg, signSvg, sliceOf, slope, solid, standSvg, strokes, sub, tail, textHash, tilted, track, turn, wait, wedge, wide } = lessonPack.names;
{
const heightAt = (way, a) => { const i = way.findIndex(([x]) => x > a); return i < 1 ? null : lerp(way[i - 1][1], way[i][1], (a - way[i - 1][0]) / (way[i][0] - way[i - 1][0] || 1)); };
const bank = (way, wide, lines = []) => ({ way, wide, lines }), funBox = (o) => ({ c: 0, ...o });
function park(...pieces) {
  const banks = pieces.filter((p) => p.way), boxes = pieces.filter((p) => !p.way), on = (p, a, c, m = 0) => a >= p.from - m && a <= p.to + m && Math.abs(c - p.c) <= p.half + m;
  return {
    at: (a, c) => Math.max(0, ...banks.map((p) => (c < p.wide[0] || c > p.wide[1] ? 0 : heightAt(p.way, a) ?? 0)), ...boxes.map((p) => (on(p, a, c) ? p.high : 0))),
    hard: (a, c) => boxes.some((p) => on(p, a, c, 4)),
    under: (cam, run, eye) => banks.map((p) => bankSvg(cam, run, eye, p)).join(""),
    parts: (cam, run, eye, shade) => boxes.flatMap((p) => boxPart(cam, run, eye, p, shade)),
  };
}
const riseTo = (land, a, c) => (land.at(a - 0.5, c) - land.at(a - 30.5, c)) / 30;
function runOver(o) { let out = ridden(o, 0.5); for (let i = 0; i < 4; i++) out = ridden(o, out.to - out.from || 0.5); return out; }
function ridden({ slope: alpha, land, v0, lip, pop = 60, drag = 0.05, lag = 32, until = 6, start = [0, 0] }, airTime) {
  const sl = slope(alpha), dt = 1 / 240, v = [], c = start[1]; let a = start[0], now = v0, air = null, out = null;
  const rise = (x) => (land.at(x + 12, c) - land.at(x - 12, c)) / 24;
  for (let n = 0; n * dt < until; n++) {
    const t = n * dt, r = lip != null && !out && a > lip - 13 ? riseTo(land, lip, c) : rise(a), k = Math.hypot(1, r), tilt = (alpha - Math.atan(r) / deg) * deg, keep = n % 12 === 0;
    if (!air) {
      if (keep) v.push([t, now / k]);
      if (lip != null && !out && a >= lip) { const L = tilted(sl, a, c, land.at(lip - 0.5, c), r); air = { p: L.at(a, c), w: add(mul(L.A, now), mul(L.N, pop)) }; out = { from: t, lip: { a: lip, rise: r }, a }; continue; }
      now = Math.max(0, now + G * (Math.sin(tilt) - drag * Math.cos(tilt)) * dt); a += (now / k) * dt; continue;
    }
    air.w = add(air.w, V(0, -G * dt, 0)); air.p = add(air.p, mul(air.w, dt)); const was = a; a = dot(air.p, sl.A) - (lag * (t - out.from)) / airTime; if (keep) v.push([t, (a - was) / dt]);
    if (sl.high(air.p) <= land.at(a, c)) { const L = tilted(sl, a, c, 0, rise(a)); now = dot(air.w, L.A); Object.assign(out, { to: t, lands: a, drop: -dot(air.w, L.N) }); air = null; }
  }
  return { v, ...out };
}

const AT = { ramp: 760, lip: 990, knuckle: 1240, sweet: 1330, out: 1620 }, PARK_HILL = 10;
const KICKER = bank([[AT.ramp, 0], [800, 1.5], [840, 6], [880, 14], [920, 25], [960, 38.5], [AT.lip, 49.5], [1100, 61], [1215, 73], [AT.knuckle, 74.5], [1265, 72], [1300, 64.5], [1500, 16], [1560, 5], [AT.out, 0]], [-150, 150], [AT.lip - 2, AT.knuckle]);
const JUMP_LAND = park(KICKER), FLY = runOver({ slope: PARK_HILL, land: JUMP_LAND, v0: 540, lip: AT.lip, pop: 60, until: 6 });
const BOX_AT = { ramp: 480, from: 640, to: 1060, high: 22, half: 24 }, BOX_HILL = 8;
const BOX_LAND = park(bank([[BOX_AT.ramp, 0], [520, 1.5], [560, 7], [600, 15], [BOX_AT.from, BOX_AT.high]], [-70, 70]), funBox({ from: BOX_AT.from, to: BOX_AT.to, high: BOX_AT.high, half: BOX_AT.half }));
const TIN = "#8f88b8";
function bankSvg(cam, run, eye, p) {
  const sl = run.sl, [a1, a2, c1, c2] = sliceOf(run, eye, 2), lo = Math.max(c1, p.wide[0]), hi = Math.min(c2, p.wide[1]); if (lo >= hi) return "";
  const h0 = (a) => heightAt(p.way, a), pts = p.way.filter(([a]) => a > a1 && a < a2); if (h0(a1) != null) pts.unshift([a1, h0(a1)]); if (h0(a2) != null) pts.push([a2, h0(a2)]); if (pts.length < 2) return "";
  const S = (a, c, h) => cam.p(sl.at(a, c, h)), tone = (k) => { const mix = (x, y) => Math.round(lerp(x, y, clamp01(k))); return `rgb(${mix(190, 250)},${mix(216, 253)},${mix(246, 255)})`; };
  const faces = pts.slice(1).map(([a, h], i) => { const [b, g] = pts[i], n = norm(add(mul(sl.N, a - b), mul(sl.A, g - h))), m = sl.at((a + b) / 2, (lo + hi) / 2, (g + h) / 2); return { b, g, a, h, n, d: cam.d(m), lit: 1 + 2.1 * (dot(n, mul(SUN, -1)) - dot(sl.N, mul(SUN, -1))) }; }).filter((f) => dot(f.n, cam.C) > 1e-3).sort((x, y) => x.d - y.d);
  let s = faces.map((f) => { const q = path2([S(f.b, lo, f.g), S(f.a, lo, f.h), S(f.a, hi, f.h), S(f.b, hi, f.g)]), col = tone(f.lit); return `<path d="${q}" fill="${col}" stroke="${col}" stroke-width="1"/>`; }).join("");
  let g = ""; for (let c = Math.ceil((lo + 4) / 30) * 30; c < hi; c += 30) g += path2(pts.map(([a, h]) => S(a, c, h)), false);
  s += `<path class="h-line" d="${g}" stroke="${SNOW.line}" stroke-width="1" opacity="${(0.4 * clamp01(dot(sl.N, cam.C) * 3.2)).toFixed(2)}" fill="none"/>`;
  for (const a of p.lines || []) { const h = h0(a); if (a > a1 && a < a2 && h != null) s += line2([S(a, lo + 3, h + 0.4), S(a, hi - 3, h + 0.4)], "#3f7fd8", 3.2, 'opacity=".7"'); }
  for (const c of [lo, hi]) { const wall = [...pts.map(([a, h]) => S(a, c, h)), ...[...pts].reverse().map(([a]) => S(a, c, 0))], faces = (c === hi ? 1 : -1) * cam.C.z > 1e-3; s += faces ? `<path d="${path2(wall)}" fill="${SNOW.side}" stroke="${SNOW.deep}" stroke-width="1.6" stroke-linejoin="round"/>` : line2(pts.map(([a, h]) => S(a, c, h)), SNOW.deep, 1.6); }
  return s;
}
function boxPart(cam, run, eye, p, shade) {
  const sl = run.sl, [a1, a2, c1, c2] = sliceOf(run, eye, 3);
  if (p.from >= a2 || p.to <= a1) return [];
    const [u, v] = [Math.max(a1, p.from), Math.min(a2, p.to)], c = p.c || 0, [l, r] = [Math.max(c1, c - p.half), Math.min(c2, c + p.half)], pts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => sl.at(i & 4 ? v : u, i & 1 ? r : l, i & 2 ? p.high : 0)), body = solid(pts, BOX_FACES, TIN, 1), T = (a, z) => cam.p(sl.at(a, z, p.high));
    return [{ ...body, side: true, draw() {
      const top = path2([T(u, l), T(v, l), T(v, r), T(u, r)]), id = `bx${textHash(top)}`;
      let s = BOX_FACES.map((f, i) => (dot(body.planes[i].n, cam.C) <= 1e-6 ? "" : `<path d="${path2(f.map((j) => cam.p(pts[j])))}" fill="${Math.abs(body.planes[i].n.z) > 0.5 ? TIN : "#a9a3cc"}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`)).join("");
      if (dot(sl.N, cam.C) > 0) { s += `<path d="${top}" fill="${p.fill || "#e4dcff"}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><clipPath id="${id}"><path d="${top}"/></clipPath><g clip-path="url(#${id})">${shade(sl.at(0, 0, p.high), sl.N)}</g>`; for (const z of [l + 1.6, r - 1.6]) s += line2([T(u, z), T(v, z)], "#c9ccd8", 2.4); }
      return s;
    } }];
}
{
const RIDE_IN = { slope: PARK_HILL, land: JUMP_LAND, lip: AT.lip, until: 5, start: [150, 0] }, AIR = runOver({ ...RIDE_IN, v0: 560, pop: 80 });
const UP = AIR.from, DOWN = AIR.to, FLIGHT = DOWN - UP, in01 = (k) => lerp(UP, DOWN, k), OVER = in01(0.5);
const gone = (v, t, go = 0) => { const f = track(v, 9, false), g = track(go, 9, false), n = 240, dt = t / n; let [a, c] = RIDE_IN.start; for (let i = 0; i < n; i++) { const u = (i + 0.5) * dt; a += f(u) * Math.cos(g(u) * deg) * dt; c += f(u) * Math.sin(g(u) * deg) * dt; } return [a, c]; };
const SKEW = UP - 0.4, SKID = (() => { const s = runOver({ ...RIDE_IN, start: gone(AIR.v, SKEW), v0: track(AIR.v, 9, false)(SKEW) * 1.02, drag: 0.16, pop: 96, until: 3 }), go = [[0, 0], [SKEW, 0], [s.from + SKEW, -9], [9, -9]], g = track(go, 9, false); return { from: s.from + SKEW, to: s.to + SKEW, lip: s.lip, lands: s.lands, go, v: [...AIR.v.filter(([t]) => t < SKEW), ...s.v.map(([t, v]) => [t + SKEW, v / Math.cos(g(t + SKEW) * deg)])] }; })();
const TRIP = SKID.to + 0.04, STOPS = [...SKID.v.filter(([t]) => t < TRIP - 0.02), [TRIP, 460], [TRIP + 0.1, 200], [TRIP + 0.45, 60], [TRIP + 0.8, 0]];
const PITCHED = FALLS.front(TRIP).map((k) => { const [a] = gone(STOPS, k.t, SKID.go), h = (x) => JUMP_LAND.at(x, 0), more = ([p, q, y]) => [p, q, y + Math.max(0, h(a + p) - h(a) - p * riseTo(JUMP_LAND, a + 15, 0))]; return { ...k, ...Object.fromEntries(["pel", "sc", "head", "hF", "hR"].map((n) => [n, more(k[n])])) }; });
const HALF = {
  w: [[0, 0.5], [DOWN, 0.5], [DOWN + 0.3, 0.4], [DOWN + 2.4, 0.43]],
  knee: [[0, 52], [UP - 0.8, 52], [UP - 0.36, 94], [UP, 44], [in01(0.5), 108], [DOWN, 46], [DOWN + 0.28, 98], [DOWN + 0.95, 56]],
  lean: [[0, 13], [UP - 0.5, 21], [UP - 0.3, 21], [UP, 10], [in01(0.5), 24], [DOWN, 13], [DOWN + 0.26, 26], [DOWN + 0.95, 14]],
  psi: [[0, 0], [UP, 0], [in01(0.17), -24], [in01(0.5), -92], [in01(0.82), -154], [DOWN, -175], [DOWN + 0.14, -180], [DOWN + 2.4, -180]],
  phi: [[0, -4], [UP, -4], [in01(0.4), 0]], th: [[0, 0], [UP, 0], [OVER, -1], [DOWN, 0]],
  sh: [[0, 6], [UP - 0.12, 6], [UP, 22], [in01(0.18), 48], [in01(0.5), 30], [DOWN, -3], [DOWN + 0.28, -10], [DOWN + 2.4, -10]], hips: [[0, 4], [UP - 0.1, 4], [UP, 8], [in01(0.25), 22], [in01(0.5), 14], [DOWN, -3], [DOWN + 2.4, -5]],
  look: [[0, 0], [UP - 0.14, 0], [UP, -10], [in01(0.4), -14], [DOWN, 0], [DOWN + 2.4, 0]], down: [[0, 4], [UP - 0.5, 10], [UP - 0.05, 16], [UP + 0.1, 30], [DOWN, 30], [DOWN + 0.5, 6]],
};
const QUIET = [[33, 17, 27], [33, 17, 27]], FLUNG = [[38, -12, 16], [16, 31, 20]];
const armsOf = (stops) => (t) => { const i = Math.max(0, stops.findIndex(([s], n) => n === stops.length - 1 || t < stops[n + 1][0])), [a, from] = stops[i], [b, to] = stops[Math.min(i + 1, stops.length - 1)], k = b > a ? ease(clamp01((t - a) / (b - a))) : 0, [front, rear] = [0, 1].map((n) => { const [out, fwd, down] = from[n].map((v, j) => lerp(v, to[n][j], k)); return { out, fwd, down }; }); return { front, rear }; };
const during = (t, from, to, soft = 0.1) => clamp01((t - from) / soft) * clamp01((to - t) / soft), dim = (g, svg) => (g > 0 ? `<g opacity="${g.toFixed(2)}">${svg()}</g>` : "");
const halfBow = (S, gap) => [...Array(25)].map((_, i) => { const p = add(S.sl.at(S.o.a, S.o.c, 0), mul(S.sl.dir(lerp(S.o.psi - gap, -180, i / 24)), 84)), a = dot(p, S.hill.A); return S.hill.at(a, p.z, S.off ? JUMP_LAND.at(a, 0) + 1 : S.hill.high(p) + 1); });
const toGo = (S) => ({ floor: true, draw: (cam) => dim(during(S.t, UP - 0.08, DOWN - 0.12, 0.08), () => { const ps = halfBow(S, 10).map(cam.p); return strokes(ps, LIME, 1, headOf(ps, 1)); }) });
const leftOver = (cam, S, g) => dim(g, () => { const ps = halfBow(S, 14).map(cam.p); return line2(ps, "#fff", 6) + line2(ps, SIGN_RED, 3.6, 'stroke-dasharray="8 7"') + line2(headOf(ps, 1), SIGN_RED, 3.6); });
const edgeLine = (cam, S, q, g) => dim(g, () => { const ps = [-BOARD.eff, BOARD.eff].map((s) => cam.p(S.b.at(s, q * (BOARD.waist + 1), 0))); return line2(ps, "#fff", 8) + line2(ps, SIGN_RED, 5); });
const chestOut = (cam, S, t) => dim(during(t, UP - 0.75, UP + 0.02), () => { const from = add(lv(S.P.sc, S.P.pel, 0.3), mul(S.P.chest, 14)), ps = [from, add(from, mul(S.P.chest, 66))].map(cam.p); return strokes(ps, LIME, 1.3, headOf(ps, 1.3)); });
const OFF_AT = gone(SKID.v, SKID.from, SKID.go)[1];
const crooked = (cam, S, t) => dim(during(t, SKID.from, lerp(SKID.from, SKID.to, 0.62)), () => { const on = (a, k) => cam.p(S.hill.at(a, OFF_AT + k * (a - AT.lip), JUMP_LAND.at(a, 0) + 1)), way = (k, to) => [...Array(13)].map((_, i) => on(lerp(AT.lip, to, i / 12), k)), g = clamp01((t - SKID.from) / 0.2), red = partWay(way(-0.16, SKID.lands), Math.max(0.1, g)); return line2(way(0, SKID.lands), INK, 2.2, 'stroke-dasharray="7 6"') + strokes(red, SIGN_RED, 1, headOf(red, 1)); });
const overUphill = (cam, S, t) => dim(during(t, DOWN - 0.1, DOWN + 0.3), () => { const top = lv(S.P.sc, S.P.pel, 0.5), [f, wide] = placeOf(S, "L.foot"), ps = [top, add(f, mul(norm(sub(top, f)), wide + 4))].map(cam.p); return strokes(ps, SIGN_RED, 1, headOf(ps, 1)) + ringSvg(cam, S, ["L.foot"], 1, SIGN_RED); });
const runsOut = (cam, S, t) => dim(during(t, DOWN + 0.2, DOWN + 0.75), () => { const from = S.b.at(-BOARD.half - 8, 0, 2), g = clamp01((t - DOWN - 0.2) / 0.2), ps = [from, add(from, mul(S.sl.A, 22 + 46 * g))].map(cam.p); return strokes(ps, SIGN_RED, 1, headOf(ps, 1)); });
const spotOn = (S) => S.hill.at(AT.sweet, 0, JUMP_LAND.at(AT.sweet, 0) + 1);
const eyesOn = (S) => [{ floor: true, draw: (cam) => dim(during(S.t, UP - 0.5, DOWN + 0.05), () => strokes([...Array(33)].map((_, i) => cam.p(add(spotOn(S), mul(S.hill.dir(i * 11.25), 24)))), LIME, 0.8)) },
  { top: true, draw: (cam) => dim(during(S.t, UP - 0.02, DOWN - 0.02), () => { const ps = [cam.p(add(S.P.head, mul(S.P.gaze, 13))), cam.p(spotOn(S))]; return line2(ps, "#fff", 4.4, 'opacity=".85"') + line2(ps, INK, 2, 'stroke-dasharray="2 6"'); }) }];
const wideAt = (off, down) => ({ start: RIDE_IN.start, tall: track([[0, 640], [off - 0.6, 600], [off - 0.05, 440], [down, 430], [down + 0.9, 300]], 9, false), ahead: track([[0, 180], [off - 0.6, 180], [off - 0.05, 64], [down, 50], [down + 0.8, 0]], 9, false) });
const SAT_UPHILL = (t0) => {
  const HELD = { eF: [-0.5, 0.4, -1], eR: [-0.5, -0.5, -0.9], kF: [0.45, 0.12, 1], kR: [0.45, -0.42, 1], gz: [0.75, -0.6, -0.2] };
  const at = (t, pel, sc, head, [p, q, h], board) => ({ t: t0 + t, pel, sc, head, hF: [p, q + 16, h], hR: [p, q - 14, h], ...HELD, board });
  const SAT = [[-48, 30, 12], [-55, 40, 62], [-47, 42, 80], [-32, 32, 70], { phi: -18, th: 0 }];
  return [at(0.24, [-22, 40, 52], [-22, 62, 97], [-15, 66, 114], [2, 44, 92], { phi: -8, th: 9 }), at(0.48, [-48, 40, 14], [-60, 55, 60], [-53, 57, 79], [-37, 43, 69], { phi: -14, th: 3, h: 1 }),
    at(0.92, [-48, 31, 12], [-60, 42, 61], [-53, 44, 80], [-37, 34, 69], { phi: -18, th: 0 }), at(1.5, ...SAT), at(2.1, ...SAT)];
};
Object.assign(SCENES, {
  air_half: {
    slope: PARK_HILL, land: JUMP_LAND, upright: 0.4, dur: DOWN + 2, loop: false, cam: [18, 26], thumb: in01(0.42), still: [250, "rider"], corner: null, named: false, ...wideAt(UP, DOWN), patch: { up: 640, down: 700, left: 320, right: 320 },
    spots: { jump_lip: [AT.lip, -70, 50], jump_landing: [1350, -70, 52], lip: [AT.lip, 0, 50], landing: [AT.sweet, 0, 57] }, names: [["jump_lip", 0, UP - 0.1], ["jump_landing", 0, UP]],
    flights: [{ from: UP, to: DOWN, lip: AIR.lip }], spins: [[UP, DOWN + 0.14]], pace: [[0, 1], [UP - 0.45, 1], [UP - 0.15, 0.32], [DOWN + 0.1, 0.32], [DOWN + 0.4, 1]],
    keys: { go: 0, v: AIR.v, ...HALF }, arms: armsOf([[0, QUIET], [UP - 0.1, QUIET], [in01(0.25), FLUNG], [in01(0.55), FLUNG], [DOWN + 0.1, QUIET]]),
    props: (S) => [toGo(S), ...eyesOn(S)], marks: chestOut,
    beats: [{ t: 0, id: "line", still: UP - 0.42 }, { t: UP - 0.34, id: "lip", still: UP }, { t: UP + 0.03, id: "tuck", still: in01(0.42) }, { t: in01(0.5), id: "eyes", still: in01(0.74) }, { t: DOWN - 0.1, id: "land", still: DOWN + 0.26 }],
    mistakes: {
      early: { dur: TRIP + 2.5, upright: 0.7, ...wideAt(SKID.from, SKID.to), flights: [{ from: SKID.from, to: SKID.to, lip: SKID.lip }], spins: [[SKEW, TRIP]], pace: [[0, 1], [SKEW - 0.2, 1], [SKEW + 0.02, 0.36], [TRIP + 0.3, 0.3], [TRIP + 0.6, 0.7]], props: () => [],
        marks: (cam, S, t) => edgeLine(cam, S, -1, during(t, SKEW + 0.12, SKID.from + 0.02)) + crooked(cam, S, t) + leftOver(cam, S, during(t, lerp(SKID.from, SKID.to, 0.6), TRIP + 0.04)) + edgeLine(cam, S, 1, during(t, SKID.to - 0.05, TRIP + 0.4)),
        arms: armsOf([[0, QUIET], [SKEW - 0.05, QUIET], [SKEW + 0.25, FLUNG], [SKID.from + 0.2, FLUNG], [SKID.to, [[26, 24, 30], [26, 24, 30]]]]),
        keys: { go: SKID.go, v: STOPS, psi: [[0, 0], [SKEW, 0], [SKID.from, -42], [lerp(SKID.from, SKID.to, 0.5), -72], [SKID.to, -88], [9, -92]], phi: [[0, -4], [SKEW, -4], [SKEW + 0.14, -13], [SKID.from - 0.04, -14], [SKID.from + 0.1, -9], [SKID.to - 0.08, 0], [SKID.to, 4], [TRIP, 8]], th: 0,
          w: 0.5, knee: [[0, 52], [SKEW - 0.3, 56], [SKEW, 88], [SKID.from, 46], [lerp(SKID.from, SKID.to, 0.45), 84], [SKID.to, 46], [TRIP, 54]], sh: [[0, 6], [SKEW - 0.08, 6], [SKEW + 0.14, 48], [SKID.from, 40], [SKID.to, 10], [9, 6]], hips: [[0, 4], [SKEW, 6], [SKID.from, 18], [SKID.to, 5]], look: [[0, 0], [SKEW, -12], [SKID.from, -24], [SKID.to, -30]], down: [[0, 4], [SKID.from, 24], [SKID.to, 36]], lean: [[0, 13], [SKEW, 20], [SKID.from, 12], [SKID.to, 14]] },
        hand: [{ from: TRIP, hold: true, keys: PITCHED }], alert: [{ t: TRIP, at: ["foot"] }] },
      back: { dur: DOWN + 2.6, tall: track([[0, 640], [UP - 0.6, 600], [UP - 0.05, 440], [DOWN + 0.3, 400], [DOWN + 1.1, 330]], 9, false), ahead: track([[0, 180], [UP - 0.6, 180], [UP - 0.05, 64], [DOWN, 50], [DOWN + 1, 34]], 9, false), marks: (cam, S, t) => chestOut(cam, S, t) + overUphill(cam, S, t) + runsOut(cam, S, t), pace: [[0, 1], [UP - 0.45, 1], [UP - 0.15, 0.36], [in01(0.5), 0.36], [DOWN, 0.28], [DOWN + 0.5, 0.3], [DOWN + 0.9, 0.8]], keys: { ...HALF, w: [[0, 0.5], [UP, 0.5], [in01(0.6), 0.6], [DOWN, 0.9], [9, 0.96]], side: [[0, 0], [in01(0.3), 0], [DOWN, 30], [DOWN + 0.1, 36]], v: [...AIR.v.filter(([t]) => t < DOWN), [DOWN + 0.2, 640], [DOWN + 0.8, 320], [DOWN + 1.5, 60], [DOWN + 1.9, 0]], knee: [[0, 52], [UP - 0.8, 52], [UP - 0.36, 94], [UP, 44], [in01(0.5), 104], [DOWN, 48], [DOWN + 0.12, 66]] },
        hand: [{ from: DOWN + 0.1, hold: true, keys: SAT_UPHILL(DOWN + 0.1) }], alert: [{ t: DOWN + 0.58, at: ["pel"] }] },
    },
  },
});
Object.assign(CURES, {
  air_half: {
    early: { beat: "lip", from: 0.84, to: 1.5, ring: "shoulders" },
    back: { beat: "land", from: 1.64, to: 2.26, ring: [[0, "pel"], [1.9, "R.foot"]] },
  },
});
Object.assign(WHYS, {
  "air-half": [
    { scene: "air_half", mistake: "early", from: 0.7, to: 1.3, bad: 1 },
    { to: 2.3, rate: 1.4, bad: 1 },
    { scene: "air_half", from: 0.6, to: 1.24, good: 1 },
    { to: 1.62, good: 1, signs: [{ ring: "shoulders", at: 1.36 }] },
    { to: 2.24, rate: 1.2, good: 1, signs: [{ ring: "feet", at: 1.92 }] },
  ],
});
}
{
const V0 = 300, FROM = 120, T_ON = (BOX_AT.from - FROM) / V0, T_OFF = (BOX_AT.to - FROM) / V0, LEAVE = T_OFF + 55 / V0, SNOW_AGAIN = LEAVE + 0.19;
const ALONG = { out: 42, fwd: 8, down: 25 };   /* the hands over the nose and the tail */
const ON_BENCH = (t0) => {
  const at = (t, board, pel, sc, head, hand) => ({ t: t0 + t, board, pel: [pel[0], 0, pel[1]], sc: [sc[0], 0, sc[1]], head: [head[0], 0, head[1]], hF: [hand[0], 11, hand[1]], hR: [hand[0], -11, hand[1]], ...FISTS, ...KNEES_UP, gz: [0.94, 0.15, -0.3] });
  return [at(0.26, { phi: -25, p: 11 }, [-18, 46], [-16, 95], [-5, 111], [8, 88]), at(0.5, { phi: -27, p: 18 }, [-31, 13], [-35, 64], [-25, 80], [-7, 69]), at(0.85, { phi: -23, p: 18 }, [-32, 12], [-43, 61], [-36, 79], [-13, 66]), at(1.4, { phi: -20, p: 18 }, [-32, 12], [-36, 63], [-27, 80], [-8, 66])];
};
const pointing = (cam, S, s, g) => (g > 0 ? signSvg(cam, S, null, s, clamp01(g), 1, true) : "");
const onEdge = (from, slips) => (cam, S, t) => { const w = S.edge && t > from && t < slips + 0.9 ? wedge(cam, S, 1) : null; return (w ? `<path d="${path2([w.O, ...w.arc])}" fill="${SIGN_RED}" fill-opacity=".45" stroke="${SIGN_RED}" stroke-width="2.4" stroke-linejoin="round"/>` : "") + pointing(cam, S, { arrow: "board", to: "toes", long: 38, skip: 20 }, (t - slips + 0.25) / 0.2); };
const SLIP = T_ON + 0.72, SIDE = T_ON + 0.7;   /* where the heel edge lets go, and where the board's middle is over the side of the box */
Object.assign(SCENES, {
  box_straight: {
    slope: BOX_HILL, land: BOX_LAND, upright: 0.5, start: [FROM, 0], dur: 4.9, loop: false, cam: [34, 22], thumb: T_ON + 0.8, still: [230, "rider"], corner: null, tall: track([[0, 390], [T_ON - 0.5, 390], [T_ON + 0.2, 320], [T_OFF, 320], [T_OFF + 0.8, 280]], 4.9, false), wide: 240, ahead: track([[0, 60], [T_ON - 0.4, 60], [T_ON + 0.3, 50], [T_OFF - 0.3, 45], [T_OFF + 0.5, 0]], 4.9, false), patch: { up: 460, down: 620, left: 300, right: 300 },
    flights: [{ from: LEAVE, to: SNOW_AGAIN, lip: { a: BOX_AT.to, rise: 0 } }], pace: [[0, 1], [T_ON - 0.3, 1], [T_ON, 0.6], [T_OFF + 0.5, 0.6], [T_OFF + 0.9, 1]],
    spots: { box_end: [BOX_AT.to, 0, BOX_AT.high] }, names: [["box_end", 0, T_OFF - 0.2]],
    keys: { psi: 0, go: 0, phi: 0, v: V0, look: 0, down: 5, sh: 8, hips: 4, w: 0.5, lean: [[0, 13], [T_ON, 16], [T_OFF, 15], [SNOW_AGAIN, 13], [SNOW_AGAIN + 0.3, 24], [4.6, 13]], knee: [[0, 52], [T_ON - 0.3, 56], [T_ON + 0.2, 66], [T_OFF, 62], [SNOW_AGAIN, 46], [SNOW_AGAIN + 0.3, 90], [SNOW_AGAIN + 1, 54]] }, arms: ALONG,
    beats: [{ t: 0, id: "line", still: 1.3 }, { t: T_ON - 0.2, id: "flat", still: T_ON + 0.4 }, { t: T_ON + 0.55, id: "end", still: T_ON + 0.95 }, { t: T_OFF - 0.1, id: "off", still: SNOW_AGAIN + 0.28 }],
    mistakes: {
      brake: { dur: 4.4, tall: 280, flights: [], sway: [[0, 0], [T_ON - 0.4, 0], [T_ON + 0.5, 12]], rise: [[0, 0], [T_ON - 0.4, 0], [T_ON + 0.5, 5]], ahead: 20, marks: onEdge(T_ON + 0.2, SLIP), names: [], pace: [[0, 1], [T_ON - 0.1, 1], [T_ON + 0.15, 0.45], [SLIP + 0.5, 0.45], [SLIP + 0.9, 1]],
        keys: { phi: [[0, 0], [T_ON + 0.15, 0], [T_ON + 0.4, -17], [SLIP, -20]], go: [[0, 0], [T_ON + 0.38, 0], [SLIP - 0.06, 14], [SLIP + 0.15, 0]], v: [[0, V0], [SLIP, V0], [SLIP + 0.35, 150], [SLIP + 1, 0]], lean: [[0, 13], [T_ON + 0.1, 14], [T_ON + 0.4, -4]], knee: [[0, 52], [T_ON + 0.1, 58], [T_ON + 0.4, 40]], down: [[0, 5], [T_ON + 0.2, 5], [T_ON + 0.5, 20]] },
        arms: (t) => { const k = ease(clamp01((t - T_ON - 0.15) / 0.3)); return { out: lerp(42, 40, k), fwd: lerp(8, 24, k), down: lerp(25, 2, k) }; },
        hand: [{ from: SLIP, hold: true, keys: ON_BENCH(SLIP) }], alert: [{ t: SLIP + 0.48, at: ["pel"] }] },
      feet: { dur: 5, tall: 290, flights: [{ from: SIDE, to: SIDE + 0.22 }], ahead: 20, marks: (cam, S, t) => (t < SIDE + 0.5 ? pointing(cam, S, { arrow: "head", to: "L.foot", skip: 15, short: 10 }, (t - T_ON + 0.35) / 0.2) : ""), names: [], pace: [[0, 1], [T_ON - 0.1, 1], [T_ON + 0.15, 0.5], [SIDE + 0.5, 0.5], [SIDE + 0.9, 1]],
        keys: { down: [[0, 5], [T_ON - 0.7, 5], [T_ON - 0.3, 64], [SIDE + 0.5, 60], [SIDE + 1.1, 8]], chin: [[0, 0], [T_ON - 0.7, 0], [T_ON - 0.3, 40], [SIDE + 0.5, 36], [SIDE + 1.1, 0]], lean: [[0, 13], [T_ON - 0.7, 14], [T_ON - 0.2, 44], [SIDE + 0.4, 42], [SIDE + 1.2, 15]], sh: [[0, 8], [T_ON - 0.3, 6], [T_ON + 0.3, -16], [SIDE + 0.3, -16], [SIDE + 1.1, 8]], hips: [[0, 4], [T_ON + 0.3, -7], [SIDE + 0.3, -7], [SIDE + 1.1, 4]],
          knee: [[0, 52], [T_ON, 58], [SIDE, 60], [SIDE + 0.22, 48], [SIDE + 0.46, 88], [SIDE + 1.1, 54]], psi: [[0, 0], [T_ON + 0.05, 0], [T_ON + 0.5, 12], [SIDE, 12], [SIDE + 0.2, 7], [SIDE + 0.9, 0]], go: [[0, 0], [T_ON + 0.2, 0], [T_ON + 0.73, 22], [SIDE + 0.2, 27], [SIDE + 0.9, 0]], phi: [[0, 0], [SIDE - 0.14, 0], [SIDE, 9], [SIDE + 0.09, 0]], th: [[0, 0], [SIDE - 0.08, 0], [SIDE + 0.08, -8], [SIDE + 0.15, -6], [SIDE + 0.22, 0]] }, alert: [{ t: SIDE + 0.2, at: ["L.ankle"] }] },
    },
  },
});
Object.assign(CURES, {
  box_straight: {
    brake: { beat: "flat", from: 1.3, to: 2.5, ring: "feet" },
    feet: { beat: "end", from: 1.95, to: 2.85, sign: { arrow: "head", to: "box_end", skip: 20, short: 8 } },
  },
});
Object.assign(WHYS, {
  box: [
    { scene: "box_straight", mistake: "brake", from: 1.25, to: 2.3 },
    { to: 3.3, rate: 0.9, bad: 1, signs: [{ ring: "pel", at: 2.95 }] },
    { scene: "box_straight", from: 1.2, to: 2.3, good: 1, signs: [{ ring: "feet", at: 1.8 }] },
    { to: 2.85, good: 1, signs: [{ arrow: "head", to: "box_end", skip: 20, short: 8 }] },
    { from: 2.95, to: 3.8, rate: 0.9, good: 1, signs: [{ ring: "knees", at: 3.35 }] },
  ],
});
}
{
const V0 = 240, FROM = 200, T_ON = (BOX_AT.from - FROM) / V0, T_OFF = (BOX_AT.to - FROM) / V0, LEAVE = T_OFF + 55 / V0, SNOW_AGAIN = LEAVE + 0.19, SIDE_END = SNOW_AGAIN + 1.4;
const IN = [T_ON + 0.55, T_ON + 0.92], OUT = [T_ON + 1.25, T_ON + 1.58], ACROSS = -85;
const noseBy = track([[0, 0], [IN[0], 0], [IN[1], ACROSS], [OUT[0], ACROSS], [OUT[1], 0]], SIDE_END, false);
const opened = (t, till = OUT[1] + 0.1) => ease(clamp01((t - T_ON + 0.75) / 0.5)) * (1 - ease(clamp01((t - till) / 0.6)));
const chestBy = (psi, till) => (t) => lerp(12, 45 + 0.85 * psi(t), opened(t, till)), hipsBy = (psi, till) => (t) => lerp(6, 20 + 0.42 * psi(t), opened(t, till));
const handsOf = (till) => (t) => { const k = opened(t, till), to = (a, b) => lerp(a, b, k); return { out: 34, fwd: 14, down: 25, front: { out: to(34, 24), fwd: to(14, 34), down: to(25, 13) }, rear: { out: to(34, 38), fwd: to(14, 6), down: to(25, 20) } }; };
const sign = (cam, S, s, g, bad = false) => (g > 0 ? signSvg(cam, S, null, s, clamp01(g), 1, bad) : "");
const round = (cam, S, t) => { const [from, to, goal] = t < OUT[0] - 0.12 ? [IN[0] - 0.4, IN[1], ACROSS] : [OUT[0] - 0.12, OUT[1], 0], left = goal - S.o.psi; return t > from && t < to && Math.abs(left) > 14 ? sign(cam, S, { turn: "nose", about: "board", by: -left }, (t - from) / 0.2) : ""; };
const ROCK = (t0) => {
  const at = (t, board, pel, sc, head, hand) => ({ t: t0 + t, board, pel: [pel[0], 0, pel[1]], sc: [sc[0], 0, sc[1]], head: [head[0], 0, head[1]], hF: [hand[0], 11, hand[1]], hR: [hand[0], -11, hand[1]], ...FISTS, ...KNEES_UP, gz: [0.94, 0.1, -0.3] });
  return [at(0.26, { phi: -26 }, [-33, 46], [-44, 94], [-37, 112], [-16, 90]), at(0.5, { phi: -31 }, [-50, 13], [-61, 63], [-53, 80], [-32, 71]), at(0.88, { phi: -37, h: 8 }, [-54, 13], [-85, 53], [-86, 72], [-58, 68]), at(1.4, { phi: -30, h: 2 }, [-52, 12], [-68, 61], [-61, 79], [-40, 67]), at(2, { phi: -25, h: 0 }, [-50, 12], [-55, 63], [-46, 80], [-27, 67])];
};
const bitten = (cam, S, open) => { if (!S.edge) return ""; const on = (s) => cam.p(S.b.at(s, S.edge * BOARD.waist, 0)), w = open && wedge(cam, S, 1), l = [on(-BOARD.eff), on(BOARD.eff)]; return line2(l, "#fff", 7) + line2(l, SIGN_RED, 4) + (w ? `<path d="${path2([w.O, ...w.arc])}" fill="${SIGN_RED}" fill-opacity=".45" stroke="${SIGN_RED}" stroke-width="2.4" stroke-linejoin="round"/>` : ""); };
const crosswise = (cam, S) => { const l = [-BOARD.half, BOARD.half].map((s) => cam.p(S.b.at(s, BOARD.tip + 6, 0))); return line2(l, "#fff", 7) + line2(l, SIGN_RED, 4); };
const SHY = T_ON + 0.78, GONE = SHY + 0.3, CAUGHT = T_OFF + 0.25;   /* leaning up the hill, and the board away; or still across, down on the toe edge */
const stuck = track([[0, 0], [IN[0], 0], [IN[1], ACROSS], [SIDE_END, ACROSS]], SIDE_END, false), early = track([[0, 0], [T_ON + 0.35, 0], [T_ON + 0.7, ACROSS], [9, ACROSS]], 9, false);
Object.assign(SCENES, {
  box_side: {
    slope: BOX_HILL, land: BOX_LAND, upright: 0.3, start: [FROM, 0], dur: SIDE_END, loop: false, cam: [47, 24], thumb: (IN[1] + OUT[0]) / 2, still: [230, "rider"], corner: null, tall: track([[0, 360], [T_ON - 0.5, 360], [T_ON + 0.2, 310], [T_OFF, 310], [T_OFF + 0.8, 280]], SIDE_END, false), wide: 240, ahead: track([[0, 60], [T_ON, 60], [T_OFF - 0.3, 40], [T_OFF + 0.5, 0]], SIDE_END, false), patch: { up: 600, down: 620, left: 300, right: 300 },
    flights: [{ from: LEAVE, to: SNOW_AGAIN, lip: { a: BOX_AT.to, rise: 0 } }], pace: [[0, 1], [T_ON, 1], [IN[0] - 0.1, 0.4], [OUT[1] + 0.05, 0.4], [T_OFF, 0.6], [SNOW_AGAIN + 0.4, 0.6], [SNOW_AGAIN + 0.8, 1]],
    spots: { box_end: [BOX_AT.to, 0, BOX_AT.high] }, names: [["box_end", 0, OUT[0]]], marks: round,
    keys: { psi: noseBy, go: 0, phi: 0, v: V0, look: 0, down: 5, sh: chestBy(noseBy), hips: hipsBy(noseBy), w: 0.5, offT: [[0, 0], [IN[0], 0], [IN[1], 4], [OUT[0], 4], [OUT[1], 0]], lean: [[0, 13], [T_ON, 16], [IN[1], 17], [OUT[0], 17], [SNOW_AGAIN, 13], [SNOW_AGAIN + 0.3, 24], [SNOW_AGAIN + 1, 13]], knee: [[0, 52], [T_ON - 0.3, 56], [IN[0], 62], [IN[1], 76], [OUT[0], 76], [OUT[1], 64], [SNOW_AGAIN, 46], [SNOW_AGAIN + 0.3, 90], [SNOW_AGAIN + 1, 54]] }, arms: handsOf(),
    beats: [{ t: 0, id: "on", still: T_ON + 0.35 }, { t: IN[0] - 0.15, id: "turn", still: IN[0] + 0.24 }, { t: IN[1] - 0.02, id: "stand", still: (IN[1] + OUT[0]) / 2 }, { t: OUT[0] - 0.05, id: "back", still: OUT[0] + 0.2 }, { t: OUT[1] + 0.02, id: "land", still: SNOW_AGAIN + 0.28 }],
    mistakes: {
      hill: { dur: GONE + 2.8, tall: 290, flights: [], ahead: 10, names: [], pace: [[0, 1], [T_ON, 1], [T_ON + 0.35, 0.45], [GONE + 0.6, 0.45], [GONE + 1, 1]], marks: (cam, S, t) => (t > SHY && t < GONE + 0.55 ? bitten(cam, S, 1) : "") + sign(cam, S, { arrow: "pel", to: "uphill", long: 40, skip: 22 }, t < GONE + 0.1 ? (t - SHY) / 0.14 : 0, true) + sign(cam, S, { arrow: "board", to: "toes", long: 44, skip: 22 }, t < GONE + 1.2 ? (t - GONE + 0.1) / 0.2 : 0, true),
        keys: { psi: early, sh: chestBy(early, 9), hips: hipsBy(early, 9), offT: [[0, 0], [SHY + 0.1, 0], [GONE, -9]], phi: [[0, 0], [SHY - 0.06, 0], [SHY + 0.16, -17], [GONE, -20]], v: [[0, V0], [GONE - 0.1, V0], [GONE + 0.12, 280], [GONE + 0.5, 110], [GONE + 0.9, 0]], lean: [[0, 13], [T_ON + 0.5, 14], [SHY + 0.14, -24], [GONE, -32]], knee: [[0, 52], [T_ON + 0.6, 60], [SHY + 0.14, 42], [GONE, 38]] },
        hand: [{ from: GONE, hold: true, keys: ROCK(GONE) }], alert: [{ t: GONE + 0.55, at: ["pel"] }] },
      across: { dur: CAUGHT + 2.6, tall: 300, sway: [[0, 0], [T_OFF - 0.1, 0], [CAUGHT + 0.6, -25]], flights: [{ from: T_OFF + 0.06, to: CAUGHT, lip: { a: BOX_AT.to, rise: 0 } }], ahead: 20, pace: [[0, 1], [T_ON, 1], [IN[0], 0.55], [CAUGHT + 0.5, 0.45], [CAUGHT + 0.9, 1]], marks: (cam, S, t) => (t > T_OFF - 0.25 && t < CAUGHT - 0.03 ? crosswise(cam, S) : t < CAUGHT + 0.32 ? bitten(cam, S) : ""),
        keys: { psi: stuck, sh: chestBy(stuck, 9), hips: hipsBy(stuck, 9), offT: [[0, 0], [IN[0], 0], [IN[1], 4], [T_OFF, 4], [CAUGHT, 0]], phi: [[0, 0], [T_OFF + 0.08, 0], [CAUGHT, 7]], v: [[0, V0], [CAUGHT, V0], [CAUGHT + 0.12, 130], [CAUGHT + 0.5, 30], [CAUGHT + 0.8, 0]], knee: [[0, 52], [T_ON - 0.3, 56], [IN[0], 62], [IN[1], 72], [T_OFF, 66], [CAUGHT, 46]] },
        hand: [{ from: CAUGHT + 0.03, hold: true, keys: FALLS.front(CAUGHT + 0.03) }], alert: [{ t: CAUGHT, at: ["foot"] }] },
    },
  },
});
Object.assign(CURES, {
  box_side: {
    hill: { beat: "stand", from: 2.3, to: 2.94, ring: "knees", sign: { arrow: "L.hand", to: "box_end", skip: 10, short: 8 } },
    across: { beat: "back", from: 2.85, to: 3.75, ring: "nose", make: { sway: 0 } },
  },
});
Object.assign(WHYS, {
  "box-side": [
    { scene: "box_side", mistake: "hill", from: 2, to: 2.9 },
    { to: 3.7, bad: 1, signs: [{ ring: "pel", at: 3.42 }] },
    { scene: "box_side", from: 2, to: 2.74, rate: 0.8, good: 1, signs: [{ arrow: "L.hand", to: "box_end", skip: 10, short: 8, at: 2.5 }] },
    { to: 2.95, rate: 0.5, good: 1, signs: [{ ring: "feet" }] },
    { to: 4.3, rate: 1.1, good: 1, signs: [{ ring: "knees", at: 4 }] },
  ],
});
}
{
const AIR = { slope: PARK_HILL, land: JUMP_LAND, lip: AT.lip, pop: 95, until: 5, start: [150, 0] }, HIGH = runOver({ ...AIR, v0: 576 });
const UP = HIGH.from, DOWN = HIGH.to, TOUCH = UP + 0.29, LET_GO = UP + 0.43;
const upTo = (k0, k1) => (t) => ease(clamp01((t - k0) / (k1 - k0)));
const REACH = { hand: "R", at: [-4, 1] };
const outThere = (t) => { const k = upTo(UP + 0.08, TOUCH)(t) * (1 - upTo(LET_GO, DOWN)(t)), m = upTo(UP, UP + 0.14)(t) * (1 - upTo(LET_GO + 0.13, DOWN + 0.06)(t)); return { front: { out: 33 + 16 * k, fwd: 17 - 6 * k, down: 27 - 32 * k }, rear: { out: 33 - 30 * m, fwd: 17 + 33 * m, down: 27 + 5 * m } }; };
const SLIDE = [...HIGH.v.filter(([t]) => t < DOWN), [DOWN + 0.2, 560], [DOWN + 0.8, 300], [DOWN + 1.5, 60], [DOWN + 1.9, 0]];
const gap = (cam, S, t) => { const g = upTo(TOUCH - 0.12, TOUCH)(t) * (t < DOWN - 0.06 ? 1 : 0); if (g <= 0) return ""; const h = S.P.R.hand, e = S.b.at(REACH.at[0], BOARD.waist, 2), u = norm(sub(e, h)), A = cam.p(add(h, mul(u, 6))), B = cam.p(e), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, x = (-(B[1] - A[1]) / l) * 8, y = ((B[0] - A[0]) / l) * 8, bar = ([a, b]) => [[a - x, b - y], [a + x, b + y]];
  return `<g opacity="${g.toFixed(2)}">${strokes([A, B], SIGN_RED, 1)}${strokes(bar(A), SIGN_RED, 1)}${strokes(bar(B), SIGN_RED, 1)}</g>`; };
const stuck = (cam, S, t) => (t > LET_GO + 0.04 && t < DOWN + 0.24 ? ringSvg(cam, S, t < DOWN - 0.02 ? ["R.hand"] : ["L.knee", "R.knee"], 1, SIGN_RED) : "");
const SQUAT = (t0) => {
  const HELD = { eF: [-0.25, 0.25, -0.9], eR: [-0.25, -0.25, -0.9], kF: [0.45, 0.5, 1], kR: [0.45, -0.5, 1], gz: [0.75, 0.6, -0.2] }, at = (t, pel, sc, head, [p, h], phi) => ({ t: t0 + t, pel, sc, head, hF: [p, sc[1] + 6, h], hR: [p, sc[1] - 6, h], ...HELD, board: { phi } });
  const SAT = [[-48, -8, 12], [-60, -12, 62], [-52, -13, 80], [-23, 79], -18];
  return [{ ...at(0.1, [-35, -10, 25], [-13, -9, 65], [-3, -11, 82], [0, 0], -5), hF: [-6, 32, 68], hR: [38, -8, 40], eF: [-0.3, 1, 0.2], eR: [0.3, -1, 0] }, at(0.3, [-48, -8, 13], [-51, -11, 63], [-40, -12, 79], [-10, 77], -14),
    at(0.6, [-48, -8, 12], [-66, -13, 61], [-59, -14, 79], [-29, 79], -18), at(1.2, ...SAT), at(1.9, ...SAT)];
};
Object.assign(SCENES, {
  indy: {
    slope: PARK_HILL, land: JUMP_LAND, upright: 0.4, dur: DOWN + 1.8, loop: false, cam: [14, 18], thumb: TOUCH + 0.04, still: [220, "rider"], corner: null, named: false, start: AIR.start, patch: { up: 640, down: 700, left: 320, right: 320 },
    tall: track([[0, 560], [UP - 0.5, 520], [UP, 380], [DOWN, 400], [DOWN + 0.9, 300]], 9, false), ahead: track([[0, 140], [UP - 0.5, 130], [UP, 40], [DOWN, 40], [DOWN + 0.8, 0]], 9, false), spots: { landing: [HIGH.lands, 0, 40] },
    flights: [{ from: UP, to: DOWN, lip: HIGH.lip }], pace: [[0, 1], [UP - 0.45, 1], [UP - 0.15, 0.32], [UP + 0.2, 0.26], [DOWN + 0.1, 0.32], [DOWN + 0.4, 1]], grab: REACH, arms: outThere,
    keys: { psi: 0, go: 0, phi: 0, v: HIGH.v, look: 0, down: [[0, 4], [UP - 0.5, 10], [UP - 0.05, 16], [UP + 0.14, 24], [DOWN, 28], [DOWN + 0.5, 6]], sh: [[0, 12], [UP, 12], [TOUCH - 0.05, 45], [LET_GO + 0.03, 45], [DOWN, 12]], side: [[0, 0], [UP, 0], [TOUCH - 0.02, 11], [LET_GO, 11], [DOWN, 0]], hips: 6, th: 0, w: 0.5, chin: [[0, 0], [UP + 0.05, 0], [TOUCH, -30], [LET_GO, -36], [DOWN, 0]], grab: [[0, 0], [UP + 0.14, 0], [TOUCH, 1], [LET_GO, 1], [LET_GO + 0.14, 0]],
      lean: [[0, 13], [UP - 0.5, 22], [UP - 0.3, 22], [UP, 10], [TOUCH - 0.05, 53], [LET_GO + 0.03, 53], [DOWN, 14], [DOWN + 0.25, 26], [DOWN + 0.9, 13]], knee: [[0, 52], [UP - 0.8, 52], [UP - 0.36, 96], [UP, 44], [TOUCH - 0.03, 126], [LET_GO, 128], [DOWN, 46], [DOWN + 0.28, 102], [DOWN + 0.9, 54]] },
    beats: [{ t: 0, id: "pop", still: UP }, { t: UP + 0.06, id: "tuck", still: UP + 0.2 }, { t: UP + 0.2, id: "touch", still: TOUCH + 0.02 }, { t: TOUCH + 0.06, id: "look", still: LET_GO }, { t: LET_GO + 0.05, id: "land", still: DOWN + 0.25 }],
    mistakes: {
      pick: { dur: DOWN + 2.3, marks: gap, sway: [[0, 0], [DOWN - 0.35, 0], [DOWN + 1, 40]], arms: (t) => { const k = upTo(UP + 0.08, TOUCH - 0.04)(t); return { front: { out: 33, fwd: 17 + 10 * k, down: 27 - 20 * k }, rear: { out: 33 - 42 * k, fwd: 17 + 42 * k, down: 27 + 1 * k } }; },
        keys: { v: SLIDE, grab: 0, chin: 0, side: 0, sh: [[0, 12], [UP, 10], [UP + 0.12, 0]], hips: [[0, 6], [UP, 5], [UP + 0.12, 0]], knee: [[0, 52], [UP - 0.8, 52], [UP - 0.36, 96], [UP, 44], [TOUCH, 56], [DOWN, 48], [DOWN + 0.1, 66]], lean: [[0, 13], [UP - 0.5, 22], [UP, 12], [TOUCH - 0.04, 78], [DOWN, 80]], down: [[0, 4], [UP, 16], [TOUCH, 70], [DOWN, 70]], phi: [[0, 0], [UP, 0], [DOWN, 16]], offT: [[0, 0], [DOWN - 0.1, 0], [DOWN + 0.1, 16]] },
        hand: [{ from: DOWN + 0.05, hold: true, keys: FALLS.front(DOWN + 0.05) }], alert: [{ t: DOWN + 0.02, at: ["foot"] }] },
      hold: { dur: DOWN + 2.2, marks: stuck, keys: { v: SLIDE, grab: [[0, 0], [UP + 0.14, 0], [TOUCH, 1], [9, 1]], chin: [[0, 0], [UP + 0.05, 0], [TOUCH, -30]], side: [[0, 0], [UP, 0], [TOUCH - 0.02, 11], [DOWN, 14]], sh: [[0, 12], [UP, 12], [TOUCH - 0.05, 45], [DOWN, 50]], lean: [[0, 13], [UP - 0.5, 22], [UP - 0.3, 22], [UP, 10], [TOUCH - 0.05, 53]], knee: [[0, 52], [UP - 0.8, 52], [UP - 0.36, 96], [UP, 44], [TOUCH - 0.03, 126]] },
        hand: [{ from: DOWN + 0.01, hold: true, keys: SQUAT(DOWN + 0.01) }], alert: [{ t: DOWN + 0.24, at: ["pel"] }] },
    },
  },
});
Object.assign(CURES, {
  indy: {
    pick: { beat: "touch", from: 1.28, to: 1.66, ring: [[0, "knees"], [1.57, "R.hand"]], make: { sway: 0 } },
    hold: { beat: "land", from: 1.62, to: 2.2, ring: [[0, "R.hand"], [1.86, "knees"]] },
  },
});
Object.assign(WHYS, {
  grab: [
    { scene: "indy", mistake: "pick", from: 1, to: 1.78, rate: 1.7, bad: 1 },
    { to: 2.66, rate: 1.4, bad: 1 },
    { scene: "indy", from: 1.1, to: 1.5, rate: 1.1, good: 1, signs: [{ arrow: "knees", to: "up", long: 30, skip: 16, at: 1.4 }] },
    { to: 1.68, rate: 0.6, good: 1, near: ["R.hand", 190], signs: [{ ring: "R.hand", at: 1.56 }] },
    { to: 2.24, rate: 1.3, good: 1, signs: [{ ring: "feet", at: 1.96 }] },
  ],
});
}
{
const PARK = 12, SPOT = { ramp: 850, lip: 1110, knuckle: 1310, out: 1640 }, GATE = -60, FOOT = 800;
const LINE_UP = park(bank([[SPOT.ramp, 0], ...[1, 2, 3, 4, 5, 6, 7].map((i) => [SPOT.ramp + (260 * i) / 7, 72 * (i / 7) ** 1.7]), [1280, 110], [SPOT.knuckle, 113], [1335, 107], [1420, 73], [1505, 39.5], [1590, 6], [SPOT.out, 0]], [-150, 150], [SPOT.lip - 2, SPOT.knuckle]));
const RIDE_IN = 630, LEAP = runOver({ slope: PARK, land: LINE_UP, v0: RIDE_IN, lip: SPOT.lip, pop: 60, until: 2, start: [FOOT, 0] }), leapV = track(LEAP.v, 9, false), AIR = [LEAP.from, LEAP.to];
function runIn(t0, a, v0 = 0) { const foot = t0 + (2 * (FOOT - a)) / (v0 + RIDE_IN); return [foot, (t) => (t < t0 ? v0 : t < foot ? lerp(v0, RIDE_IN, (t - t0) / (foot - t0)) : leapV(t - foot))]; }
const runOut = (v, down, end, run = 0.35) => (t) => { const k = clamp01((t - down - run) / (end - down - run)); return t < down ? v(t) : v(Math.min(t, down + run)) * (1 - k) ** 1.35; };
const hop = (foot) => ({ from: foot + AIR[0], to: foot + AIR[1], lip: LEAP.lip });
const overIt = (f) => { const u = f + AIR[0], d = f + AIR[1], top = lerp(u, d, 0.46); return { knee: [[u - 0.9, 58], [u - 0.32, 88], [u, 44], [top, 100], [d, 46], [d + 0.28, 96], [d + 0.9, 58]], lean: [[u - 0.9, 15], [u - 0.35, 21], [u, 11], [top, 24], [d, 14], [d + 0.28, 26], [d + 0.9, 15]] }; };
const WAITS = { out: 9, fwd: 12, down: 40 }, FREE = { out: 33, fwd: 17, down: 27 }, mixed = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, lerp(a[n], b[n], k)]));
const IN_LINE = { psi: -90, go: 0, v: 0, phi: -13, knee: 30, lean: 8, sh: 4, hips: 2, look: 0, down: 8 };
const CALL = 2.5, GO = 3.5, [AT_FOOT, TURN_V] = runIn(GO, GATE), LIFT = AT_FOOT + AIR[0], TOUCH = AT_FOOT + AIR[1], DONE = TOUCH + 2;
const aside = runOut(leapV, AIR[1], 2.7, 0.05);
const LEADER = { start: [FOOT, 0], tone: "green", flights: [hop(0)], keys: { ...overIt(0), psi: [[0, 0], [AIR[1] + 0.05, 0], [1.75, -72], [2.3, -86], [GO + 0.2, -86], [GO + 1.2, -58]], go: [[0, 0], [AIR[1] + 0.05, 0], [1.8, -70], [2.4, -80], [GO, -80], [GO + 1.2, -50]], phi: [[0, 0], [AIR[1] + 0.02, 0], [1.5, -19], [2.3, -15], [GO + 1.2, -8]], v: (t) => aside(t) + 300 * clamp01((t - GO - 0.1) / 1.2), look: [[0, 0], [1.4, 0], [2.1, -60]], sh: 12, hips: 6 } };
const QUEUE = [{ start: [GATE - 62, 130], tone: "blue", arms: WAITS, keys: { ...IN_LINE, look: 4 } }, { start: [GATE - 124, 262], tone: "red", arms: WAITS, keys: { ...IN_LINE, knee: 24, look: -14 } }];
const upArm = (t) => { const k = clamp01((t - CALL) / 0.3) * (1 - clamp01((t - GO - 0.15) / 0.45)), ride = clamp01((t - GO) / 0.9); const rest = mixed(WAITS, FREE, ride), s = k * k * (3 - 2 * k); return { front: mixed(rest, { out: 7, fwd: 3, down: -51 }, s), rear: rest }; };
const SAT = 3.7, DOWN_AT = AIR[1], SPEEDS = 2.74, [, NEXT_V] = runIn(SPEEDS, 330, 460);   /* SPEEDS: when the next one lets it run */
const NEXT = { start: [330 - 460 * SPEEDS, 0], tone: "blue", keys: { psi: 0, go: 0, phi: 0, v: NEXT_V, knee: 98, lean: 30, look: 0, down: 6, sh: 12, hips: 6 } };
let nextRun = null; const eyesAt = (t) => { const P = (nextRun ||= makeRun({ beats: [], slope: PARK, land: LINE_UP, dur: SAT, loop: false, cam: [0, 0], ...NEXT })).at(t).P; return add(P.head, mul(P.gaze, 9)); };
const REST_THERE = { ...SIT, board: { phi: -32 }, sc: [-54, 0, 61], head: [-44, 0, 77], hF: [-27, 35, 42], hR: [-27, -35, 42] };
const SEATED = (t0) => { const [a, b] = FALLS.back(t0), out = { eF: [-0.6, 0.9, -0.3], eR: [-0.6, -0.9, -0.3] }; return [{ ...a, hF: [-2, 34, 82], hR: [-2, -34, 82], ...out }, { ...b, hF: [-20, 38, 58], hR: [-20, -38, 58], ...out }, { t: t0 + 1.15, ...REST_THERE }, { t: t0 + 1.8, ...REST_THERE }]; };
const warn = (cam, v, k = 1) => { const [x, y] = cam.p(v), r = 27 * k; return `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * 0.98)} ${f1(y + r * 0.72)}L${f1(x - r * 0.98)} ${f1(y + r * 0.72)}Z" fill="#fff" stroke="${INK}" stroke-width="${f1(13 * k)}" stroke-linejoin="round"/><path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * 0.98)} ${f1(y + r * 0.72)}L${f1(x - r * 0.98)} ${f1(y + r * 0.72)}Z" fill="#fff" stroke="${SIGN_RED}" stroke-width="${f1(8 * k)}" stroke-linejoin="round"/>` + line2([[x, y - r * 0.42], [x, y + r * 0.16]], INK, 6 * k) + line2([[x, y + r * 0.44], [x, y + r * 0.45]], INK, 6.5 * k); };
const grow = (t, at, by = 0.25) => clamp01((t - at) / by);
const noEye = (cam, v, k) => { const [x, y] = cam.p(v), r = 30 * k, w = 19 * k, h = 15 * k; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" stroke="${INK}" stroke-width="${f1(10 * k)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" stroke="${SIGN_RED}" stroke-width="${f1(6 * k)}"/><path d="M${f1(x - w)} ${f1(y)}Q${f1(x)} ${f1(y - 1.5 * h)} ${f1(x + w)} ${f1(y)}Q${f1(x)} ${f1(y + 1.5 * h)} ${f1(x - w)} ${f1(y)}Z" fill="#fff" stroke="${INK}" stroke-width="${f1(3.4 * k)}" stroke-linejoin="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(6 * k)}" fill="${INK}"/>` + line2([[x - r * 0.68, y + r * 0.68], [x + r * 0.68, y - r * 0.68]], SIGN_RED, 6 * k); };
function hidden(cam, S, t) {
  const from = 2.9, k = grow(t, from, 0.3); if (!k) return "";
  const sl = S.hill, eye = eyesAt(t), a0 = dot(eye, sl.A), h0 = sl.high(eye), aside = (S.P.head.z - eye.z) / (dot(S.P.head, sl.A) - a0), edge = [SPOT.knuckle, 113], fall = (edge[1] - h0) / (edge[0] - a0), end = 1690, far = [end, edge[1] + fall * (end - edge[0])], at = (a, h) => sl.at(a, eye.z + aside * (a - a0), h), P = ([a, h]) => cam.p(at(a, h));
  const ground = [[end, 0], [SPOT.out, 0], [1590, 6], [1505, 39.5], [1420, 73], [1335, 107]], sign = grow(t, from + 0.35, 0.15);
  return `<path d="${path2([edge, far, ...ground].map(P))}" fill="${SIGN_RED}" opacity="${(0.24 * k).toFixed(2)}"/>` + line2([cam.p(eye), P(edge)], "#fff", 7.5) + line2([cam.p(eye), P(edge)], SIGN_RED, 4.5, 'stroke-dasharray="14 8"') + line2([P(edge), P(far)], SIGN_RED, 3.4, `stroke-dasharray="6 9" opacity="${k.toFixed(2)}"`)
    + (sign ? noEye(cam, at(1165, 232), lerp(0.6, 1.05, sign)) + warn(cam, sl.at(1590, -44, 190), 1.15 * lerp(0.6, 1, sign)) : "");
}
const SOON = 2.02, [, SOON_V] = runIn(0, 110, 240);
const STAYS = { start: [1400, 0], tone: "green", keys: { psi: [[0, -30], [0.5, -74], [0.9, -84]], go: 0, phi: -14, v: [[0, 170], [0.9, 0]], knee: [[0, 74], [1, 36]], lean: [[0, 14], [1, 20]], look: [[0, 0], [1, -40]], down: 30, sh: 6, hips: 3 }, arms: { out: 16, fwd: 20, down: 34 } };
function ahead(cam, S, t) {
  const from = SOON - 0.72, k = grow(t, from, 0.4); if (!k) return "";
  const sl = S.hill, at = [1455, 0], a = dot(S.b.c, sl.A), h = sl.high(S.b.c), fly = [...Array(13)].map((_, i) => { const u = i / 12; return cam.p(sl.at(lerp(a + 30, at[0] - 26, u), 0, lerp(h + 30, 92, u) + 4 * 62 * u * (1 - u))); }), cut = partWay(fly, Math.max(0.1, k)), c = cam.p(sl.at(at[0], 0, 136));
  return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="62" ry="108" fill="none" stroke="#fff" stroke-width="9" opacity="${k.toFixed(2)}"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="62" ry="108" fill="none" stroke="${SIGN_RED}" stroke-width="5" opacity="${k.toFixed(2)}"/>` + line2(cut, "#fff", 9) + line2(cut, SIGN_RED, 5, 'stroke-dasharray="14 9"') + (k > 0.9 ? line2(headOf(cut, 1.6), SIGN_RED, 5) + warn(cam, sl.at(at[0] - 120, 0, 330), 1.15) : "");
}
const over = overIt(AT_FOOT);
Object.assign(SCENES, {
  park_look: {
    slope: PARK, land: LINE_UP, upright: 0.5, dur: 4.4, loop: false, cam: [16, 34], eye: -66, tall: 530, ahead: track([[0, 70], [2, 30], [4.4, -110]], 4.4, false), thumb: 1.7, still: [420, "eye"], corner: null, named: false, patch: { up: 560, down: 620, left: 330, right: 420 }, start: [920, -265],
    spots: { rules_lip: [SPOT.lip, 30, 72], rules_table: [1210, 30, 92], rules_landing: [1450, 30, 61] }, names: [["rules_lip", 0.2, 9], ["rules_table", 1.2, 9], ["rules_landing", 2.3, 9]],
    keys: { psi: -26, go: 0, phi: -7, v: 168, knee: 54, lean: 13, sh: 14, hips: 8, look: [[0, 50], [1.2, 66], [2.6, 76], [4.4, 104]], down: 14 },
    beats: [{ t: 0, id: "look", still: 2.6 }], mistakes: {},
  },
  park_rules: {
    slope: PARK, land: LINE_UP, upright: 0.5, dur: DONE, loop: false, cam: [-78, 27], thumb: CALL + 0.6, still: [720, "eye"], corner: null, named: false, patch: { up: 1050, down: 1500, left: 700, right: 620 }, start: [GATE, 0], spins: [[GO - 0.1, GO + 1.6]],
    sway: [[0, 0], [GO + 0.4, 0], [AT_FOOT - 0.1, 40], [DONE, 40]], rise: [[0, 0], [GO, 0], [AT_FOOT - 0.2, -4], [DONE, -4]], ahead: track([[0, 850], [GO - 0.2, 850], [GO + 1.5, 150], [AT_FOOT, 130], [TOUCH, 30], [DONE - 0.7, -150], [DONE, -150]], DONE, false), tall: track([[0, 740], [GO, 740], [AT_FOOT, 560], [TOUCH, 520], [DONE - 0.6, 560], [DONE, 560]], DONE, false),
    spots: { rules_call: [GATE, 0, 168] }, names: [["rules_call", CALL + 0.15, GO + 0.35, 1]], mates: [LEADER, ...QUEUE], flights: [hop(AT_FOOT)], arms: upArm,
    keys: { ...IN_LINE, v: runOut(TURN_V, TOUCH, TOUCH + 1.55, 0.05), psi: [[0, -90], [GO - 0.05, -90], [GO + 1.05, 0], [TOUCH + 0.08, 0], [TOUCH + 0.75, 70], [TOUCH + 1.3, 88], [DONE, 90]], go: [[0, 0], [TOUCH + 0.08, 0], [TOUCH + 0.8, 66], [TOUCH + 1.4, 78], [DONE, 78]], phi: [[0, -13], [GO - 0.05, -13], [GO + 1.05, 0], [TOUCH + 0.04, 0], [TOUCH + 0.5, 19], [DONE, 14]],
      knee: [[0, 30], [GO, 34], [GO + 1, 58], ...over.knee, [DONE, 40]], lean: [[0, 8], [GO + 1, 15], ...over.lean, [DONE, 8]], sh: [[0, 4], [GO, 4], [GO + 1, 12]], hips: [[0, 2], [GO + 1, 6]], look: [[0, 0], [TOUCH + 0.2, 0], [TOUCH + 1.2, 70], [DONE - 0.5, 130], [DONE, 150]], down: [[0, 8], [TOUCH, 10], [DONE, 2]] },
    beats: [{ t: 0, id: "wait", still: 0.95 }, { t: CALL - 0.1, id: "call", still: CALL + 0.7 }, { t: GO - 0.05, id: "go", still: lerp(LIFT, TOUCH, 0.45) }, { t: TOUCH - 0.1, id: "clear", still: DONE - 0.2 }],
    mistakes: {
      sit: {
        dur: SAT, cam: [54, 15], sway: 0, rise: 0, start: [FOOT, 0], spins: [], tall: track([[0, 560], [1.4, 560], [2.5, 700], [SAT, 700]], SAT, false), ahead: track([[0, 40], [DOWN_AT, 0], [1.5, 0], [2.6, -345], [SAT, -345]], SAT, false), names: [], mates: [NEXT], flights: [hop(0)], marks: hidden, pace: [[0, 1], [3.05, 1], [3.35, 0.4], [SAT, 0.22]], arms: FREE,
        keys: { ...overIt(0), psi: 0, go: 0, phi: 0, v: (t) => (t < DOWN_AT ? leapV(t) : 420 * (1 - clamp01((t - DOWN_AT) / 0.66)) ** 1.6), side: [[0, 0], [AIR[0], 0], [DOWN_AT, -16]], sh: 12, hips: 6, look: 0, down: 6 }, hand: [{ from: DOWN_AT + 0.04, hold: true, keys: SEATED(DOWN_AT + 0.04) }],
      },
      blind: {
        dur: SOON, start: [110, 0], spins: [[0, 1.2]], names: [], mates: [STAYS, ...QUEUE], flights: [], marks: ahead, pace: [[0, 1], [1.2, 1], [1.6, 0.45], [SOON, 0.25]], arms: FREE, sway: [[0, 0], [0.1, 0], [1.4, 24], [SOON, 24]], rise: [[0, 0], [1.4, -3], [SOON, -3]], ahead: track([[0, 660], [0.1, 660], [0.9, 420], [1.4, 325], [SOON, 190]], SOON, false), tall: track([[0, 660], [0.9, 720], [1.4, 700], [SOON, 640]], SOON, false),
        keys: { psi: [[0, -56], [0.6, -15], [1.15, 0]], go: 0, phi: [[0, -9], [1.15, 0]], v: SOON_V, knee: [[0, 52], [1, 62], [SOON, 84]], lean: [[0, 16], [SOON, 24]], sh: 12, hips: 6, look: 0, down: 42 },
      },
    },
  },
});
const CROSSED = [0.75, 1, 9].map((t, i) => ({ t, pel: [18, 0, 93], sc: [25, 0, 144], head: [19, 0, 162], hF: i ? [53, -11, 184] : [60, 17, 168], hR: i ? [39, 11, 185] : [56, -17, 168], eF: [0.3, 1, -0.2], eR: [0, -1, -0.2] }));
const LIES = { start: [1575, 0], tone: "green", keys: { psi: 0, phi: -24 }, hand: [{ from: 0, fresh: true, hold: true, keys: [0, 9].map((t) => ({ t, ...SIT, board: { phi: -32 }, sc: [-54, 0, 61], head: [-44, 0, 77], hF: [-27, 35, 42], hR: [-27, -35, 42] })) }] };
const STOPS = { start: [40, -64], tone: "blue", keys: { psi: [[0, -4], [0.9, -14], [1.9, -82]], go: 0, phi: [[0, -4], [0.9, -8], [1.5, -22], [2.3, -14]], v: [[0, 430], [0.8, 420], [1.9, 60], [2.1, 0]], knee: [[0, 58], [1.5, 76], [2.5, 36]], lean: [[0, 15], [1.5, 20], [2.5, 9]], look: [[0, 0], [2.6, 0]], sh: [[0, 12], [2, 4]], hips: [[0, 6], [2, 2]] }, arms: { out: 24, fwd: 17, down: 30 } };
Object.assign(CURES, {
  park_rules: {
    sit: { ring: [[0, []]], sign: { ring: "head", wide: 2.3 }, make: { dur: 3, loop: false, beats: [{ t: 0 }], cam: [-68, 26], sway: 0, rise: 0, tall: 660, ahead: 300, start: [780, 0], pace: null, spins: [], flights: [], hand: [{ from: 0.45, hold: true, keys: CROSSED }], names: [], marks: null, mates: [STOPS, LIES], keys: { psi: 90, go: 0, v: 0, phi: 13, knee: 30, lean: 9, side: 0, sh: 2, hips: 2, look: 180, down: 2 } } },
    blind: { beat: "call", from: 0.5, to: 3.1, ring: [[0, "head"], [2.75, "L.hand"]], make: { sway: 0, rise: 0, tall: 740 } },
  },
});
Object.assign(WHYS, {
  "park-rules": [
    { scene: "park_rules", mistake: "blind", from: 0, to: 1.25 },
    { to: 2.02, bad: 1 },
    { scene: "park_rules", mistake: "sit", from: 2.9, to: 3.7, bad: 1 },
    { scene: "park_look", from: 0.6, to: 3.8, rate: 1.5, good: 1 },
    { scene: "park_rules", from: 2.2, to: 3.9, good: 1, signs: [{ ring: "L.hand", at: 2.85 }] },
  ],
});
}
{
const NEAR = { slope: PARK_HILL, land: JUMP_LAND, lip: AT.lip, pop: 60, until: 5, start: [150, 0] }, JUMP = runOver({ ...NEAR, v0: 572 }), SLOW = runOver({ ...NEAR, v0: 300, pop: 50, until: 6 });
const UP = JUMP.from, DOWN = JUMP.to, TOP = lerp(UP, DOWN, 0.46), OFF = SLOW.from, ON = SLOW.to;
const SEAT = (t0) => {
  const HELD = { eF: [-0.5, 0.5, -0.9], eR: [-0.5, -0.4, -1], kF: [0.45, 0.42, 1], kR: [0.45, -0.12, 1], gz: [0.75, 0.6, -0.2] };
  const at = (t, pel, sc, head, [p, q, h], board) => ({ t: t0 + t, pel, sc, head, hF: [p, q + 14, h], hR: [p, q - 16, h], ...HELD, board });
  const SAT = [[-48, -30, 12], [-55, -40, 62], [-47, -42, 80], [-32, -32, 70], { phi: -18, th: 0 }];
  return [at(0.22, [-22, -38, 52], [-22, -65, 96], [-16, -71, 113], [2, -46, 92], { phi: -8, th: 12 }), at(0.46, [-48, -38, 14], [-60, -55, 60], [-53, -58, 79], [-37, -44, 69], { phi: -14, th: 3, h: 1 }),
    at(0.9, [-48, -30, 12], [-60, -42, 61], [-53, -44, 80], [-37, -34, 69], { phi: -18, th: 0 }), at(1.5, ...SAT), at(2.1, ...SAT)];
};
const JUMPED = { w: 0.5, lean: [[0, 13], [UP - 0.5, 22], [UP - 0.3, 22], [UP, 10], [TOP, 26], [DOWN, 14], [DOWN + 0.25, 26], [DOWN + 0.9, 13]], knee: [[0, 52], [UP - 0.8, 52], [UP - 0.36, 94], [UP, 44], [TOP, 110], [DOWN, 46], [DOWN + 0.28, 98], [DOWN + 0.9, 54]] };
const shy = (cam, S, t) => (t > UP - 0.16 && t < DOWN - 0.04 ? standSvg(cam, S, 1, true, clamp01((t - UP + 0.16) / 0.12)) : "") + (t >= DOWN - 0.04 && t < DOWN + 0.34 ? ringSvg(cam, S, ["tail"], 1, SIGN_RED) : "");
const SHORT = [0, 1, 2, 3, 4, 5, 6].map((i) => lerp(SLOW.lands, AT.sweet, i / 6));
const short = (cam, S, t) => { const g = clamp01((t - ON) / 0.16); if (g <= 0) return ""; const on = (a, c) => cam.p(S.hill.at(a, c, JUMP_LAND.at(a, c) + 1)), way = partWay(SHORT.map((a) => on(a, 64)), g), end = (a) => [on(a, 46), on(a, 82)]; return strokes(end(SHORT[0]), SIGN_RED, 1) + strokes(way, SIGN_RED, 1, headOf(way, 1)) + (g === 1 ? strokes(end(AT.sweet), SIGN_RED, 1) : ""); };
const wideAt = (off, down) => ({ start: NEAR.start, tall: track([[0, 660], [off - 0.6, 620], [off - 0.05, 440], [down, 440], [down + 0.9, 300]], 9, false), ahead: track([[0, 180], [off - 0.6, 180], [off - 0.05, 64], [down, 50], [down + 0.8, 0]], 9, false) });
Object.assign(SCENES, {
  small_jump: {
    slope: PARK_HILL, land: JUMP_LAND, upright: 0.4, dur: DOWN + 2, loop: false, cam: [14, 18], thumb: TOP, still: [250, "rider"], corner: null, named: false, ...wideAt(UP, DOWN), patch: { up: 640, down: 700, left: 320, right: 320 },
    spots: { jump_lip: [AT.lip, -70, 50], jump_table: [1115, -70, 63], jump_landing: [1350, -70, 52], lip: [AT.lip, 0, 50], landing: [AT.sweet, 0, 57] }, names: [["jump_lip", 0, UP - 0.1], ["jump_table", 0, UP], ["jump_landing", 0, DOWN - 0.1]],
    flights: [{ from: UP, to: DOWN, lip: JUMP.lip }], pace: [[0, 1], [UP - 0.45, 1], [UP - 0.15, 0.32], [DOWN + 0.1, 0.32], [DOWN + 0.4, 1]],
    keys: { psi: 0, go: 0, phi: 0, v: JUMP.v, look: 0, down: [[0, 4], [UP - 0.5, 10], [UP - 0.05, 16], [UP + 0.1, 30], [DOWN, 30], [DOWN + 0.5, 6]], sh: 12, hips: 6, th: [[0, 0], [UP, 0], [TOP, -1], [DOWN, 0]], ...JUMPED },
    beats: [{ t: 0, id: "line", still: UP - 0.62 }, { t: UP - 0.55, id: "press", still: UP - 0.34 }, { t: UP - 0.22, id: "pop", still: UP }, { t: UP + 0.08, id: "tuck", still: TOP }, { t: DOWN - 0.14, id: "land", still: DOWN + 0.25 }],
    mistakes: {
      back: { dur: DOWN + 2.3, marks: shy, keys: { ...JUMPED, v: [...JUMP.v.filter(([t]) => t < DOWN), [DOWN + 0.2, 560], [DOWN + 0.8, 300], [DOWN + 1.5, 60], [DOWN + 1.9, 0]], w: [[0, 0.5], [UP - 0.55, 0.5], [UP - 0.1, 0.22], [DOWN, 0.1]], side: [[0, 0], [UP - 0.6, 0], [UP - 0.2, -28], [UP, -33], [DOWN, -42]],
          lean: [[0, 13], [UP - 0.5, 15], [UP, 6], [DOWN, 8]], knee: [[0, 52], [UP - 0.6, 52], [UP - 0.3, 62], [UP, 42], [TOP, 74], [DOWN, 48], [DOWN + 0.1, 64]], th: [[0, 0], [UP, 0], [TOP, 18], [DOWN, 22], [DOWN + 0.1, 17]] },
        hand: [{ from: DOWN + 0.06, hold: true, keys: SEAT(DOWN + 0.06) }], alert: [{ t: DOWN + 0.46, at: ["pel"] }] },
      slow: { dur: ON + 1.04, begin: 0.7, marks: short, ...wideAt(OFF, ON), flights: [{ from: OFF, to: ON, lip: SLOW.lip }], pace: [[0, 1], [OFF - 0.45, 1], [OFF - 0.15, 0.36], [ON + 0.4, 0.3], [ON + 0.8, 1]], names: [["jump_lip", 0, OFF - 0.1], ["jump_table", 0, OFF], ["jump_landing", 0, ON + 0.2]],
        arms: (t) => { const k = Math.sin(Math.PI * clamp01((t - ON) / 0.9)) ** 2; return { out: 33 - 8 * k, fwd: 17 + 12 * k, down: 27 + 16 * k }; },
        keys: { v: SLOW.v, th: 0, down: [[0, 4], [OFF - 0.5, 10], [OFF - 0.05, 16], [OFF + 0.1, 24], [ON + 1, 8]], lean: [[0, 13], [OFF - 0.5, 22], [OFF, 10], [OFF + 0.2, 16], [ON, 9], [ON + 0.08, 14], [ON + 0.32, 42], [ON + 1.1, 16]], knee: [[0, 52], [OFF - 0.8, 52], [OFF - 0.36, 94], [OFF, 44], [OFF + 0.2, 78], [ON, 42], [ON + 0.07, 48], [ON + 0.34, 118], [ON + 0.8, 72], [ON + 1.3, 56]] },
        alert: [{ t: ON + 0.05, at: ["L.knee", "R.knee"] }] },
    },
  },
});
Object.assign(CURES, {
  small_jump: {
    back: { beat: "pop", from: 0.86, to: 1.42, ring: [[0, "chest"], [1.18, "knees"]] },
    slow: { beat: "land", from: 1.06, to: 1.88, ring: "landing" },
  },
});
Object.assign(WHYS, {
  "small-jump": [
    { scene: "small_jump", mistake: "back", from: 0.3, to: 1.3, bad: 1 },
    { to: 2.34, rate: 1.5, bad: 1 },
    { scene: "small_jump", from: 0.1, to: 1.02, good: 1, signs: [{ arrow: "head", to: "lip", skip: 16, at: 0.45 }] },
    { to: 1.6, rate: 1.2, good: 1, signs: [{ arrow: "head", to: "landing", skip: 16, at: 1.36 }] },
    { to: 2.2, rate: 1.2, good: 1, signs: [{ ring: "knees", at: 1.84 }] },
  ],
});
}
}
})();
lessonPack("park", {"box_end":["箱子尽头","End of the box","Ende der Box"],"rules_lip":["起跳沿","Lip","Kante"],"rules_table":["平台","Table","Table"],"rules_landing":["落地坡","Landing","Landung"],"rules_call":["我下了！","Dropping!","Drop in!"],"jump_lip":["起跳沿","Lip","Kante"],"jump_table":["平台","Table","Table"],"jump_landing":["落地坡","Landing","Landung"]});
