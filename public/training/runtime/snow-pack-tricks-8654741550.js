(() => {
"use strict";
const { BOARD, CURES, FALLS, HELD, INK, LEG, LIME, SCENES, SIGN_RED, SNOW, V, WHYS, add, alertSvg, clamp01, deg, dot, ease, every, facing, flat, gap, headOf, lerp, line2, lv, mul, partWay, ride, rod, signSvg, slope, strokes, sweep, tail, track, wide } = lessonPack.names;
{
const MILD = { slope: 4, cam: [6, 15], patch: { up: 300, down: 330, left: 240, right: 300 }, named: true, wide: 216 };
const STRAIGHT = { psi: 0, go: 0, phi: 0, look: 0, down: 3, lean: 13, sh: 12, hips: 6 };
const SIT_BACK = (t0, far = 24) => {
  const HELD = { eF: [-0.5, 0.5, -0.9], eR: [-0.5, -0.9, -0.5], kF: [0.45, 0.42, 1], kR: [0.45, -0.12, 1] }, at = (t, pel, sc, head, hands, more) => { const q = -far; return { t: t0 + t, pel: [pel[0], q, pel[1]], sc: [sc[0], q - 6, sc[1]], head: [head[0], q - 8, head[1]], hF: [hands[0], q + 6, hands[1]], hR: [hands[0], q - 24, hands[1]], gz: [0.9, 0.35, -0.2], ...HELD, ...more }; };
  return [at(0.34, [-31, 42], [-20, 92], [-10, 109], [3, 86], { board: { phi: -12, th: 7 } }), at(0.6, [-50, 14], [-54, 65], [-45, 82], [-32, 73], { board: { phi: -16, th: 2 } }),
    at(1.1, [-50, 12], [-66, 60], [-62, 79], [-46, 70], { board: { phi: -18, th: 0 } }), at(1.7, [-50, 12], [-56, 63], [-48, 81], [-35, 71], { board: { phi: -18, th: 0 } }), at(2.4, [-50, 12], [-56, 63], [-48, 81], [-35, 71], { board: { phi: -18, th: 0 } })];
};
const straightAs = (cam, b) => { const on = (s, h) => cam.p(b.at(s, BOARD.tip + 5, h)), rule = [[on(-66, -7), on(66, -7)], ...[-66, 66].map((s) => [on(s, -13), on(s, -1)])]; return line2(rule[0], "#fff", 7) + rule.map((l) => line2(l, SIGN_RED, 3.6)).join(""); };
{
const PRESSED = 1.7, ROUND = [3.2, 4.9], LET_GO = 5.05, SET_DOWN = 5.75, gone = (t) => ease(clamp01((t - ROUND[0]) / (ROUND[1] - ROUND[0])));
const TURNED = { psi: (t) => -180 * gone(t), phi: (t) => -5 * Math.sin(Math.PI * gone(t)) };
const PRESS_ON = {
  w: [[0, 0.5], [0.85, 0.5], [PRESSED, 1.1], [LET_GO, 1.1], [SET_DOWN, 0.5], [6.3, 0.38], [7.4, 0.4]], th: [[0, 0], [0.9, 0], [PRESSED, -13], [LET_GO, -13], [SET_DOWN, 0], [7.4, 0]], flex: 1,
  knee: [[0, 56], [0.85, 56], [PRESSED, 78], [LET_GO, 78], [SET_DOWN, 62], [6.1, 70], [7, 56]], lean: [[0, 13], [0.9, 13], [PRESSED, 10], [LET_GO, 10], [SET_DOWN, 13]],
};
const handsBy = (way, [from, there, until, back]) => (t) => { const k = ease(clamp01((t - from) / (there - from))) * (1 - ease(clamp01((t - until) / (back - until)))), to = (a, b) => lerp(a, b, k); return { out: 36, fwd: 15, down: 22, front: { out: to(36, way[0]), fwd: to(15, way[1]), down: to(20, way[2]) } }; };
const during = (t, from, to) => clamp01((t - from) / 0.15) * clamp01((to - t) / 0.15), dim = (g, svg) => (g > 0 ? `<g opacity="${g.toFixed(2)}">${svg()}</g>` : "");
const LEG = BOARD.foot + BOARD.half - 4, pin = (S) => S.sl.at(S.o.a + Math.cos(S.o.psi * deg) * BOARD.foot, S.o.c + Math.sin(S.o.psi * deg) * BOARD.foot, 1);
const circle = (S, from, to) => [...Array(33)].map((_, i) => add(pin(S), mul(S.sl.dir(lerp(from, to, i / 32)), LEG)));
const compass = (from, until, left = false) => (S) => [{ floor: true, draw: (cam) => dim(during(S.t, from, until), () => {
  const now = 180 + S.o.psi, rest = now > 24 ? circle(S, now - 8, 12).map(cam.p) : null, done = now < 172 ? circle(S, 180, now).map(cam.p) : null;
  return (done ? line2(done, SNOW.deep, 2.6, 'stroke-dasharray="1 6"') : "") + (rest ? (left ? line2(rest, "#fff", 6) + line2(rest, SIGN_RED, 3.6, 'stroke-dasharray="8 7"') + line2(headOf(rest, 1), SIGN_RED, 3.6) : strokes(rest, LIME, 1, headOf(rest, 1))) : ""); }) }];
const facing = (cam, S, t) => { const g = during(t, 3.7, 4.45); return g > 0 ? signSvg(cam, S, null, { arrow: "chest", to: "fall", long: 42, skip: 17 }, g, 1, false) : ""; };
const swung = (cam, S, t) => dim(during(t, 1.75, 2.75), () => { const ps = partWay([...Array(25)].map((_, i) => add(lv(S.P.sc, S.P.pel, 0.18), mul(S.sl.dir(lerp(165, -35, i / 24)), 46))).map(cam.p), clamp01((t - 1.75) / 0.35)); return strokes(ps, SIGN_RED, 1, headOf(ps, 1)); });
const edgeLine = (cam, S, q, g) => dim(g, () => { const ps = [-BOARD.eff, BOARD.eff].map((s) => cam.p(S.b.at(s, q * (BOARD.waist + 1), 0))); return line2(ps, "#fff", 8) + line2(ps, SIGN_RED, 5); });
const tailDown = (cam, S, g) => dim(g, () => { const top = S.b.at(4 - BOARD.half, 0, 8), ps = [add(top, V(0, 46, 0)), add(top, V(0, 8, 0))].map(cam.p); return strokes(ps, SIGN_RED, 1, headOf(ps, 1)); });
const TRIP = 2.84, FLOP = 2.95;
Object.assign(SCENES, {
  butter: {
    ...MILD, dur: 7.4, loop: false, byWeight: 1, cam: [28, 23], tall: 262, wide: 250, thumb: 3.9, spins: [[ROUND[0], ROUND[1]]], pace: [[0, 1], [2.9, 1], [3.2, 0.5], [4.9, 0.5], [5.2, 1]],
    arms: handsBy([33, -20, 18], [2.8, 3.3, 4.2, 5]), props: compass(2.5, ROUND[1] + 0.1), marks: facing,
    keys: { ...STRAIGHT, v: 230, ...PRESS_ON, ...TURNED, look: [[0, 0], [2.75, 0], [3.25, -46], [4.05, -52], [4.9, -6], [5.2, 0], [7.4, 0]], sh: [[0, 12], [2.85, 12], [3.4, 42], [4, 36], [4.8, 0], [5.3, -12], [7.4, -12]], hips: [[0, 6], [3, 4], [3.5, 20], [4.1, 16], [4.9, -4], [7.4, -6]] },
    beats: [{ t: 0, id: "press", still: 2.3 }, { t: 2.75, id: "lead", still: 3.4 }, { t: 3.5, id: "sweep", still: 4.05 }, { t: 4.85, id: "down", still: 6.4 }],
    mistakes: {
      whip: { dur: 5.6, wide: 280, spins: [[1.9, TRIP]], props: () => [], pace: [[0, 1], [1.3, 1], [1.7, 0.45], [2.4, 0.35], [3, 0.35], [3.3, 0.7]], marks: (cam, S, t) => swung(cam, S, t) + dim(during(t, 1.8, 2.45), () => straightAs(cam, S.b)) + edgeLine(cam, S, 1, during(t, 2.5, 3.25)),
        arms: (t) => { const back = ease(clamp01((t - 0.9) / 0.5)), round = ease(clamp01((t - 1.7) / 0.35)), to = (a, b, c) => lerp(lerp(a, b, back), c, round); return { front: { out: to(36, 10, 42), fwd: to(15, 40, -26), down: to(20, 10, 0) }, rear: { out: to(36, 42, 6), fwd: to(15, -22, 42), down: to(20, 4, 8) } }; },
        keys: { w: 0.5, th: 0, flex: 0, knee: [[0, 56], [1.4, 64], [1.9, 46], [5.6, 50]], psi: [[0, 0], [1.9, 0], [2.25, -44], [2.6, -88], [5.6, -92]], phi: [[0, 0], [1.9, 0], [2.2, -5], [2.48, 0], [TRIP - 0.1, 3], [TRIP, 7]], v: [[0, 230], [TRIP - 0.1, 225], [TRIP + 0.06, 160], [3.35, 45], [3.75, 0]],
          sh: [[0, 12], [0.9, 12], [1.4, -28], [1.68, -28], [2.05, 60], [2.6, 40], [5.6, 30]], hips: [[0, 6], [1.4, -6], [2.1, 12], [2.6, 8]], look: [[0, 0], [1.7, 0], [2.1, -45], [2.7, -20]] },
        hand: [{ from: TRIP, hold: true, keys: FALLS.front(TRIP) }], alert: [{ t: TRIP, at: ["foot"] }] },
      deflate: { dur: 6, spins: [[1.95, 3.1]], pace: [[0, 1], [1.7, 1], [2, 0.5], [3.2, 0.5], [3.6, 1]], props: (S) => [...compass(1.5, FLOP - 0.1)(S), ...compass(FLOP, 99, true)(S)], marks: (cam, S, t) => tailDown(cam, S, during(t, FLOP - 0.1, 99)) + (t >= FLOP && t < FLOP + 1.4 ? alertSvg(cam.p(S.b.at(-66, 0, 4)), clamp01((t - FLOP) / 0.14)) : ""),
        arms: handsBy([33, -20, 18], [1.6, 2.1, 2.6, 3.2]),
        keys: { w: [[0, 0.5], [0.6, 0.5], [1.3, 1.1], [2.5, 1.1], [FLOP, 0.5]], th: [[0, 0], [0.65, 0], [1.3, -13], [2.5, -13], [FLOP, 0]], flex: 1, knee: [[0, 56], [0.6, 56], [1.3, 78], [2.45, 78], [FLOP, 48], [6, 52]], lean: [[0, 13], [1.3, 10], [6, 12]],
          psi: [[0, 0], [1.95, 0], [2.3, -38], [2.8, -74], [3.1, -78], [6, -76]], phi: [[0, 0], [1.95, 0], [2.3, -4], [2.8, -6], [3.2, -12], [6, -14]], v: [[0, 230], [2.5, 225], [3.1, 150], [3.9, 25], [4.3, 0]],
          look: [[0, 0], [1.6, 0], [2.05, -45], [2.6, -50], [3.2, -20], [6, -10]], sh: [[0, 12], [1.65, 12], [2.15, 42], [2.6, 34], [3.2, 10], [6, 8]], hips: [[0, 6], [1.8, 4], [2.3, 18], [3.1, 4]] },
        alert: [{ t: FLOP, at: [] }] },
    },
  },
});
Object.assign(CURES, {
  butter: {
    whip: { beat: "press", from: 1.1, to: 3.3, ring: [[0, "L.foot"], [2.85, "L.hand"]] },
    deflate: { beat: "sweep", from: 3.3, to: 4.75, ring: [[0, "L.foot"], [4.2, ["L.foot", "tail"]]] },
  },
});
Object.assign(WHYS, {
  butter: [
    { scene: "butter", mistake: "whip", from: 0.9, to: 2.2 },
    { to: 3.3, rate: 1.2, bad: 1 },
    { scene: "butter", from: 0.7, to: 2.3, good: 1, signs: [{ ring: "L.foot", at: 1.3 }, { arrow: "tail", to: "up", long: 30, at: 1.8 }] },
    { scene: "butter", from: 3, to: 4.85, rate: 1.5, good: 1, signs: [{ ring: "L.foot" }, { ring: "tail", at: 3.4 }] },
    { to: 6.2, rate: 1.2, good: 1, signs: [{ arrow: "tail", to: "down", into: 1, long: 30, skip: 12, at: 4.95 }, { ring: "R.foot", at: 5.7 }] },
  ],
});
}
{
const POP = 2.3, DOWN = 2.76, OVER = 2.53;
const HOP = {
  w: [[0, 0.5], [1, 0.5], [1.8, 0.1], [2.1, 0.02], [POP, 0.16], [2.5, 0.44], [DOWN, 0.5], [3.3, 0.4], [5, 0.42]],
  knee: [[0, 52], [1, 52], [1.8, 94], [2.06, 97], [POP, 46], [2.5, 102], [2.6, 96], [DOWN, 46], [3.04, 98], [3.7, 62], [4.6, 54]],
  th: [[0, 0], [1.9, 0], [2.12, 10], [POP, 24], [2.4, 14], [2.52, 1], [DOWN, 0], [5, 0]], flex: [[0, 1], [POP, 1], [POP + 0.05, 0.2], [2.5, 0], [5, 0]],
  lean: [[0, 13], [1.8, 22], [2.06, 22], [POP, 10], [2.5, 22], [DOWN, 13], [3.04, 26], [3.8, 14]],
  psi: [[0, 0], [POP, 0], [POP + 0.1, -24], [OVER, -92], [DOWN - 0.1, -152], [DOWN, -174], [DOWN + 0.14, -180], [5, -180]], phi: 0,
  look: [[0, 0], [1.3, 0], [1.9, 4], [POP, -14], [2.5, -18], [DOWN, 0], [5, 0]], down: [[0, 3], [1.8, 6], [POP, 14], [2.5, 20], [DOWN, 18], [3.3, 3]],
  sh: [[0, 12], [1.3, 12], [1.85, -6], [2.08, -6], [POP, 32], [POP + 0.1, 50], [OVER, 32], [DOWN, -4], [3, -12], [5, -12]], hips: [[0, 6], [1.3, 6], [1.9, 2], [2.1, 2], [POP, 12], [2.44, 22], [OVER, 14], [DOWN, -3], [3, -6], [5, -6]],
};
const WOUND = [[16, 32, 24], [40, -6, 20]], FLUNG = [[38, -14, 14], [14, 32, 18]], REST_HANDS = [[34, 16, 26], [34, 16, 26]];
const armsOf = (stops) => (t) => { const i = Math.max(0, stops.findIndex(([s], n) => n === stops.length - 1 || t < stops[n + 1][0])), [a, from] = stops[i], [b, to] = stops[Math.min(i + 1, stops.length - 1)], k = b > a ? ease(clamp01((t - a) / (b - a))) : 0, [f, r] = [0, 1].map((n) => { const [out, fwd, down] = from[n].map((v, j) => lerp(v, to[n][j], k)); return { out, fwd, down }; }); return { front: f, rear: r }; };
const during = (t, from, to) => clamp01((t - from) / 0.1) * clamp01((to - t) / 0.1), dim = (g, svg) => (g > 0 ? `<g opacity="${g.toFixed(2)}">${svg()}</g>` : "");
const halfBow = (S, gap) => [...Array(25)].map((_, i) => add(S.sl.at(S.o.a, S.o.c, 1), mul(S.sl.dir(lerp(S.o.psi - gap, -180, i / 24)), 84)));
const toGo = (from, until) => (S) => ({ floor: true, draw: (cam) => dim(during(S.t, from, until), () => { const ps = halfBow(S, 10).map(cam.p); return strokes(ps, LIME, 1, headOf(ps, 1)); }) });
const leftOver = (cam, S, g) => dim(g, () => { const ps = halfBow(S, 14).map(cam.p); return line2(ps, "#fff", 6) + line2(ps, SIGN_RED, 3.6, 'stroke-dasharray="8 7"') + line2(headOf(ps, 1), SIGN_RED, 3.6); });
const landing = (run, h = 1) => run.sl.at(...run.where(DOWN), h);
const spotAhead = (S, run) => [{ floor: true, draw: (cam) => dim(during(S.t, 1.9, DOWN + 0.1), () => { const c = landing(run), ps = [...Array(33)].map((_, i) => cam.p(add(c, mul(run.sl.dir(i * 11.25), 24)))); return strokes(ps, LIME, 0.8); }) },
  { top: true, draw: (cam) => dim(during(S.t, POP - 0.12, DOWN - 0.02), () => { const ps = [cam.p(add(S.P.head, mul(S.P.gaze, 13))), cam.p(landing(run))]; return line2(ps, "#fff", 4.4, 'opacity=".85"') + line2(ps, INK, 2, 'stroke-dasharray="2 6"'); }) }];
const edgeLine = (cam, S, q, g) => dim(g, () => { const ps = [-BOARD.eff, BOARD.eff].map((s) => cam.p(S.b.at(s, q * (BOARD.waist + 1), 0))); return line2(ps, "#fff", 8) + line2(ps, SIGN_RED, 5); });
const LOW = 2.42, TRIP = DOWN + 0.05;
Object.assign(SCENES, {
  hop_half: {
    ...MILD, hide: ["line"], dur: 5, loop: false, cam: [20, 22], thumb: OVER, still: [262, "rider"], byWeight: 1, tall: 288, wide: 236, flights: [{ from: POP, to: DOWN }], spins: [[POP, DOWN + 0.14]], pace: [[0, 1], [1.7, 1], [2, 0.34], [2.25, 0.26], [2.9, 0.26], [3.2, 1]],
    ahead: track([[0, 0], [1.6, 0], [2.25, 20], [2.5, 20], [3, 0], [5, 0]], 5, false),
    keys: { ...STRAIGHT, v: 360, ...HOP }, arms: armsOf([[0, REST_HANDS], [1.3, REST_HANDS], [1.85, WOUND], [2.08, WOUND], [2.38, FLUNG], [2.56, FLUNG], [3, REST_HANDS]]),
    props: (S, run) => [toGo(0.9, DOWN - 0.1)(S), ...spotAhead(S, run)],
    beats: [{ t: 0, id: "wind", still: 1.95 }, { t: 2.02, id: "pop", still: 2.3 }, { t: 2.3, id: "lead", still: 2.43 }, { t: 2.44, id: "tuck", still: 2.56 }, { t: 2.66, id: "land", still: 3.02 }],
    mistakes: {
      early: { dur: 4.8, ahead: 0, flights: [{ from: POP, to: LOW }], spins: [[1.7, 3]], pace: [[0, 1], [1.5, 1], [1.75, 0.34], [2.7, 0.34], [3.1, 1]], props: () => [], marks: (cam, S, t) => edgeLine(cam, S, -1, during(t, 1.82, 2.3)) + leftOver(cam, S, during(t, 2.75, 9)),
        arms: armsOf([[0, REST_HANDS], [1.45, REST_HANDS], [1.9, FLUNG], [2.6, FLUNG], [3.2, REST_HANDS]]),
        keys: { v: [[0, 360], [1.8, 360], [2.3, 240], [2.7, 150], [3.3, 20], [3.7, 0]], w: 0.5, th: 0, flex: 0, psi: [[0, 0], [1.7, 0], [2, -34], [POP, -66], [LOW, -76], [2.8, -79], [4.8, -78]], phi: [[0, 0], [1.7, 0], [1.95, -14], [POP - 0.04, -18], [POP, -6], [LOW, -6], [2.6, -14], [4.8, -16]],
          knee: [[0, 52], [1, 52], [1.7, 84], [2, 84], [POP, 48], [LOW - 0.04, 50], [LOW, 46], [2.66, 74], [3.6, 54]], sh: [[0, 12], [1.45, 12], [1.9, 52], [2.4, 44], [3, 24], [4.8, 20]], hips: [[0, 6], [1.5, 6], [2, 18], [3, 10]], look: [[0, 0], [1.9, -24], [2.6, -20], [3.4, 0]], lean: [[0, 13], [1.7, 20], [POP, 12], [3, 16]] } },
      half: { dur: 5.2, wide: 270, ahead: 0, upright: 1, spins: [[POP, TRIP]], props: () => [], pace: [[0, 1], [1.7, 1], [2, 0.34], [2.25, 0.26], [3, 0.26], [3.3, 0.7]], marks: (cam, S, t) => leftOver(cam, S, during(t, 2.52, TRIP + 0.02)) + edgeLine(cam, S, 1, during(t, DOWN - 0.06, 3.2)),
        arms: armsOf([[0, REST_HANDS], [2.2, REST_HANDS], [2.5, [[24, 26, 30], [26, 24, 30]]], [5, REST_HANDS]]),
        keys: { ...HOP, psi: [[0, 0], [POP, 0], [POP + 0.12, -30], [2.55, -72], [DOWN, -90], [5.2, -92]], phi: [[0, 0], [DOWN - 0.08, 0], [DOWN, 4], [TRIP, 8]], v: [[0, 360], [TRIP, 350], [TRIP + 0.08, 240], [TRIP + 0.5, 60], [TRIP + 0.9, 0]], sh: [[0, 12], [POP, 10], [5, 6]], hips: 4, look: [[0, 0], [2.1, 0], [2.5, -50], [5, -60]], down: [[0, 3], [2, 14], [POP, 44], [2.5, 62]], chin: [[0, 0], [2.1, 4], [2.45, 30]],
          w: [[0, 0.5], [1, 0.5], [1.8, 0.1], [2.1, 0.02], [POP, 0.16], [2.5, 0.44], [DOWN, 0.5]] },
        hand: [{ from: TRIP, hold: true, keys: FALLS.front(TRIP) }], alert: [{ t: TRIP, at: ["foot"] }] },
    },
  },
});
Object.assign(CURES, {
  hop_half: {
    early: { beat: "pop", from: 1.6, to: 2.44, ring: [[0, "R.foot"], [2.3, "shoulders"]] },
    half: { beat: "tuck", from: 2.1, to: 2.9, ring: [[0, "head"], [2.7, "feet"]] },
  },
});
Object.assign(WHYS, {
  "hop-half": [
    { scene: "hop_half", mistake: "early", from: 1.3, to: 2.24 },
    { to: 3, rate: 1.2, bad: 1, signs: [{ ring: "feet", at: 2.5 }] },
    { scene: "hop_half", from: 1.5, to: 2.3, good: 1, signs: [{ ring: "R.foot" }] },
    { to: 2.6, good: 1, signs: [{ ring: "shoulders" }] },
    { to: 3.06, rate: 1.1, good: 1, signs: [{ ring: "knees", at: 2.76 }] },
  ],
});
}
{
const POP = 2.3, DOWN = 2.72, OVER = 2.5;
const cane = (S, run) => { const loops = Math.round((dot(run.eye(S.t), run.sl.A) - run.where(OVER)[0]) / (run.where(run.T)[0] || 1)), a = run.where(OVER)[0] + loops * run.where(run.T)[0], at = (c) => run.sl.at(a, c, 1.6); return [{ ...rod(at(-52), at(52), 3.4, "#e2b457"), side: true }]; };
const OLLIE = {
  w: [[0, 0.5], [1, 0.5], [1.8, 0.1], [2.1, 0.02], [POP, 0.16], [2.5, 0.44], [DOWN, 0.5], [3.6, 0.5]],
  knee: [[0, 52], [1, 52], [1.8, 96], [2.06, 98], [POP, 46], [2.48, 98], [2.58, 92], [DOWN, 44], [3, 96], [3.7, 56], [4.6, 52]],
  th: [[0, 0], [1.9, 0], [2.12, 10], [POP, 25], [2.4, 18], [2.54, 2], [DOWN, 0], [4, 0]], flex: [[0, 1], [POP, 1], [POP + 0.05, 0.2], [2.5, 0], [4.4, 0], [4.6, 1]],
  lean: [[0, 13], [1.8, 22], [2.06, 22], [POP, 10], [2.5, 20], [DOWN, 12], [3, 24], [3.8, 13]],
};
Object.assign(SCENES, {
  ollie: {
    ...MILD, dur: 5, loop: true, thumb: OVER, byWeight: 1, tall: 262, flights: [{ from: POP, to: DOWN }], pace: [[0, 1], [1.7, 1], [2, 0.34], [2.9, 0.34], [3.2, 1]],
    keys: { ...STRAIGHT, v: 430, ...OLLIE }, arms: { out: 34, fwd: 16, down: 24 }, props: cane,
    beats: [{ t: 0, id: "low", still: 1.85 }, { t: 1.95, id: "lift", still: 2.2 }, { t: 2.2, id: "push", still: 2.34 }, { t: 2.36, id: "level", still: 2.52 }, { t: 2.6, id: "land", still: 3 }],
    mistakes: {
      hop: { dur: 4, loop: false, flights: [{ from: POP, to: 2.48 }], props: () => [], marks: (cam, S, t) => (t > 2.1 && t < 3 ? straightAs(cam, S.b) : ""), arms: (t) => { const k = Math.sin(Math.PI * clamp01((t - 1.9) / 0.9)) ** 2; return { out: 34 + 4 * k, fwd: 16, down: 24 - 62 * k }; }, keys: { w: 0.5, th: 0, flex: 0, knee: [[0, 40], [1.2, 40], [2, 62], [POP, 40], [2.39, 44], [2.48, 40], [2.8, 62], [3.6, 44]], lean: [[0, 10], [2, 14], [POP, 6], [3, 14]] } },
      behind: { dur: 5, loop: false, wide: 300, flights: [{ from: POP, to: 2.72 }], keys: { ...OLLIE, w: [[0, 0.5], [1, 0.5], [1.8, 0.1], [5, 0.06]], th: [[0, 0], [1.9, 0], [2.12, 10], [POP, 25], [2.45, 22], [2.72, 15], [3, 12]], side: [[0, 0], [1.9, 0], [POP, -24], [2.72, -34]], v: [[0, 430], [2.7, 430], [3, 300], [3.5, 120], [4.2, 0]], lean: [[0, 13], [1.8, 20], [POP, 8]], knee: [[0, 52], [1, 52], [1.8, 96], [2.06, 98], [POP, 46], [2.48, 80], [2.72, 46], [2.9, 70]] },
        hand: [{ from: 2.8, hold: true, keys: SIT_BACK(2.8) }], alert: [{ t: 3.42, at: ["pel"] }] },
      stiff: { dur: 4.4, loop: false, flights: [{ from: POP, to: DOWN }, { from: 2.86, to: 3.02 }], keys: { ...OLLIE, knee: [[0, 52], [1, 52], [1.8, 96], [2.06, 98], [POP, 46], [2.46, 84], [DOWN, 38], [2.79, 42], [2.86, 38], [3.02, 38], [3.3, 46], [4.4, 46]], lean: [[0, 13], [1.8, 22], [2.06, 22], [POP, 10], [2.5, 14], [DOWN, 8], [2.86, 14], [3.3, 40], [3.9, 22]] }, alert: [{ t: 2.74, at: ["L.knee", "R.knee"] }] },
    },
  },
});
Object.assign(CURES, {
  ollie: {
    hop: { beat: "push", from: 1.5, to: 2.32, ring: [[0, "R.foot"], [2.12, "tail"]] },
    behind: { beat: "level", from: 2.16, to: 2.66, ring: [[0, "chest"], [2.42, "feet"]] },
    stiff: { beat: "land", from: 2.5, to: 3.05, ring: "knees" },
  },
});
Object.assign(WHYS, {
  ollie: [
    { scene: "ollie", mistake: "hop", from: 0.9, to: 2.24, signs: [{ ring: "hands", at: 2.1 }] },
    { to: 2.9, rate: 1.4, bad: 1, signs: [{ ring: "feet" }] },
    { scene: "ollie", from: 1.4, to: 2.18, good: 1, signs: [{ ring: "R.foot" }, { ring: "tail", at: 2 }] },
    { to: 2.44, good: 1, signs: [{ arrow: "pel", to: "up", long: 34, skip: 24, at: 2.28 }] },
    { to: 3.1, rate: 1.2, good: 1, signs: [{ ring: "knees" }] },
  ],
});
}
{
const ON_TAIL = 2.2, OFF_TAIL = 4.6, ON_NOSE = 7, OFF_NOSE = 9.4, PRESS_END = 11.2;
const thrice = (flat, tail, nose, slow = 0.75) => [[0, flat], [ON_TAIL - slow, flat], [ON_TAIL, tail], [OFF_TAIL, tail], [OFF_TAIL + slow, flat], [ON_NOSE - slow, flat], [ON_NOSE, nose], [OFF_NOSE, nose], [OFF_NOSE + slow, flat]];
const HAUL = (t) => Math.max(0, ...[1.1, 3.7].map((a) => { const u = t - a; return u < 0 || u > 0.66 ? 0 : u < 0.24 ? ease(u / 0.24) : u < 0.48 ? 1 : 1 - ((u - 0.48) / 0.18) ** 2; }));
const plank = (cam, S, t) => { const u = ((t % 5.2) + 5.2) % 5.2, end = [1.1, 3.7].map((a) => u - a - 0.66).find((d) => d >= 0 && d < 0.5); return (HAUL(u) > 0.5 ? straightAs(cam, S.b) : "") + (end != null ? alertSvg(cam.p(S.b.at(66, 0, 4)), clamp01(end / 0.14)) : ""); };
Object.assign(SCENES, {
  press: {
    ...MILD, dur: PRESS_END, loop: true, thumb: 3.4, byWeight: 1, corner: null,
    keys: { ...STRAIGHT, v: 210, w: thrice(0.5, -0.1, 1.1), th: thrice(0, 14, -14), flex: thrice(0, 1, 1, 0.95), knee: thrice(56, 78, 78), lean: thrice(13, 10, 10), sh: thrice(12, 16, 12), hips: thrice(6, 12, 4) },
    arms: { out: 36, fwd: 15, down: 20 },
    beats: [{ t: 0, id: "flat", still: 0.8 }, { t: 1.3, id: "slide", still: 2.3 }, { t: 2.6, id: "stay", still: 3.8 }, { t: 4.6, id: "back", still: 5.5 }, { t: 6.2, id: "nose", still: 8 }],
    mistakes: {
      lean: { dur: 5.2, loop: false, wide: 268, keys: { v: [[0, 210], [1.9, 215], [2.6, 150], [3.3, 30], [3.8, 0]], w: [[0, 0.5], [1, 0.5], [1.9, 0.2], [5, 0.2]], th: [[0, 0], [1.2, 0], [2, 9], [5, 9]], flex: 0, knee: [[0, 56], [1, 54], [1.9, 40]], side: [[0, 0], [1, 0], [1.9, -40], [5, -44]], lean: [[0, 13], [1.9, 6]], offN: [[0, 0], [1.2, 0], [2, -10]], sh: 12, hips: 6 },
        hand: [{ from: 1.95, hold: true, keys: SIT_BACK(1.95) }], alert: [{ t: 2.55, at: ["pel"] }] },
      haul: { dur: 5.2, loop: true, pace: [[0, 1], [1, 1], [1.1, 0.5], [1.75, 0.5], [1.9, 1], [3.6, 1], [3.7, 0.5], [4.35, 0.5], [4.5, 1]], marks: plank,
        arms: (t) => { const k = HAUL(t); return { front: { out: 30 - 14 * k, fwd: 15 + 16 * k, down: 20 - 34 * k }, rear: { out: 36 + 6 * k, fwd: 15, down: 20 - 20 * k } }; },
        keys: { w: every((t) => 0.5 - 0.16 * HAUL(t), 5.2), th: every((t) => 19 * HAUL(t), 5.2, 0.05), flex: 0, knee: every((t) => 24 + 58 * HAUL(t), 5.2), side: every((t) => -17 * HAUL(t), 5.2), lean: every((t) => 8 + 10 * HAUL(t), 5.2), sh: 12, hips: 6 } },
    },
  },
});
Object.assign(CURES, {
  press: {
    lean: { beat: "slide", from: 1.2, to: 2.6, ring: [[0, "pel"], [2.2, "R.foot"]] },
    haul: { beat: "stay", from: 1.4, to: 3.6, ring: [[0, "pel"], [2.5, "tail"]] },
  },
});
Object.assign(WHYS, {
  press: [
    { scene: "press", mistake: "lean", from: 0.3, to: 1.8, signs: [{ arrow: "chest", to: ["uphill", "up"], long: 34, skip: 22, at: 1.2 }] },
    { to: 3, bad: 1, signs: [{ ring: "pel" }] },
    { scene: "press", from: 1.2, to: 2.5, good: 1, signs: [{ arrow: "pel", to: "R.foot", skip: 20, short: 16, at: 1.8 }] },
    { to: 4.2, good: 1, signs: [{ ring: "tail" }, { arrow: "nose", to: "up", long: 30, at: 3 }] },
  ],
});
}
{
const TURN = [1.9, 3.1], turned = (t) => ease(clamp01((t - TURN[0]) / (TURN[1] - TURN[0])));
const roundBy = (side, edge = 8) => ({ psi: (t) => side * 180 * turned(t), phi: (t) => side * edge * Math.sin(Math.PI * turned(t)) });
const RISE_AND_SINK = { knee: [[0, 56], [0.8, 60], [1.2, 64], [1.85, 40], [2.5, 42], [3.1, 54], [3.6, 68], [4.4, 58], [6, 56]], w: [[0, 0.5], [2.7, 0.5], [3.4, 0.38], [6, 0.4]], v: [[0, 300], [1.9, 310], [2.5, 262], [3.1, 240], [4, 256], [6, 280]] };
const HALF_TURN = { ...MILD, dur: 6, loop: false, byWeight: 1, tall: 262, wide: 220, spins: [[1.9, 3.2]], pace: [[0, 1], [1.3, 1], [1.7, 0.4], [3.1, 0.4], [3.6, 1]] };
const handsBy = (way) => (t) => { const k = ease(clamp01((t - 1.55) / 0.5)) * (1 - ease(clamp01((t - 2.6) / 0.8))), to = (a, b) => lerp(a, b, k); return { out: 34, fwd: 16, down: 28, front: { out: to(36, way[0]), fwd: to(14, way[1]), down: to(26, way[2]) } }; };
const during = (t, from, to) => clamp01((t - from) / 0.15) * clamp01((to - t) / 0.15);
const bow = (sl, c, r, from, to) => [...Array(25)].map((_, i) => add(c, mul(sl.dir(lerp(from, to, i / 24)), r)));
const wayRound = (side, from, until, left = false) => (S) => {
  const g = during(S.t, from, until), rest = side * 180 - S.o.psi, gap = side * (left ? 16 : side < 0 ? 10 : 42); if (g <= 0 || Math.abs(rest) < 40) return [];
  return [{ floor: true, draw: (cam) => { const ps = bow(S.sl, S.sl.at(S.o.a, S.o.c, 1), 84, S.o.psi + gap, side * 180).map(cam.p), head = headOf(ps, 1); return `<g opacity="${g.toFixed(2)}">${left ? line2(ps, "#fff", 6) + line2(ps, SIGN_RED, 3.6, 'stroke-dasharray="8 7"') + line2(head, SIGN_RED, 3.6) : strokes(ps, LIME, 1, head)}</g>`; } }];
};
const facing = (cam, S, t) => { const g = during(t, 2.25, 2.85); return g > 0 ? signSvg(cam, S, null, { arrow: "chest", to: "fall", long: 42, skip: 17 }, g, 1, false) : ""; };
const swung = (cam, S, t) => { const g = during(t, 1.5, 2.7); if (g <= 0) return ""; const ps = partWay(bow(S.sl, lv(S.P.sc, S.P.pel, 0.18), 38, 165, -25).map(cam.p), clamp01((t - 1.5) / 0.4)); return `<g opacity="${g.toFixed(2)}">${strokes(ps, SIGN_RED, 1, headOf(ps, 1))}</g>`; };
const caughtOn = (q, from, until) => (cam, S, t) => { const g = during(t, from, until); if (g <= 0) return ""; const ps = [cam.p(S.b.at(-BOARD.eff, q * (BOARD.waist + 1), 0)), cam.p(S.b.at(BOARD.eff, q * (BOARD.waist + 1), 0))]; return `<g opacity="${g.toFixed(2)}">${line2(ps, "#fff", 8) + line2(ps, SIGN_RED, 5)}</g>`; };
const CATCH = 2.74;
Object.assign(SCENES, {
  slide_half: {
    ...HALF_TURN, cam: [22, 28], thumb: 2.5, arms: handsBy([33, -20, 22]), props: wayRound(-1, 1.2, 2.9), marks: facing,
    keys: { ...STRAIGHT, ...RISE_AND_SINK, ...roundBy(-1), look: [[0, 0], [1.5, 0], [1.95, -48], [2.5, -52], [3.2, -6], [3.5, 0], [6, 0]], sh: [[0, 12], [1.55, 12], [2.1, 46], [2.5, 38], [3.1, -2], [3.5, -12], [6, -12]], hips: [[0, 6], [1.7, 6], [2.2, 22], [2.6, 16], [3.2, -4], [6, -6]] },
    beats: [{ t: 0, id: "light", still: 1.8 }, { t: 1.55, id: "lead", still: 2.15 }, { t: 2.2, id: "scrape", still: 2.5 }, { t: 3, id: "ride", still: 4.4 }],
    mistakes: {
      towel: { dur: 5.4, marks: swung, props: wayRound(-1, 2.9, 9, true), arms: (t) => { const k = ease(clamp01((t - 1.4) / 0.45)) * (1 - 0.3 * ease(clamp01((t - 3.2) / 0.8))); return { front: { out: lerp(36, 40, k), fwd: lerp(14, -20, k), down: lerp(26, 6, k) }, rear: { out: lerp(34, 8, k), fwd: lerp(16, 38, k), down: lerp(28, 12, k) } }; },
        keys: { psi: [[0, 0], [1.95, 0], [2.4, -40], [3, -80], [3.5, -78], [5.4, -76]], phi: [[0, 0], [1.9, 0], [2.4, -6], [3, -9], [3.8, -14], [5.4, -16]], v: [[0, 300], [1.9, 300], [2.6, 240], [3.4, 120], [4.2, 20], [4.6, 0]], sh: [[0, 12], [1.45, 12], [1.9, 66], [3, 62], [3.8, 46], [5.4, 42]], hips: [[0, 6], [1.9, 0], [3, -4]], knee: [[0, 50], [1.8, 44], [5.4, 52]], w: 0.5 } },
      step: { dur: 5.4, wide: 260, arms: handsBy([32, 6, 24]), props: () => [], marks: caughtOn(1, 2.36, 3.15), pace: [[0, 1], [1.3, 1], [1.7, 0.4], [2.3, 0.3], [2.9, 0.3], [3.2, 0.7]],
        keys: { psi: [[0, 0], [1.9, 0], [2.2, -46], [2.5, -88], [5.4, -92]], phi: [[0, 0], [1.9, 0], [2.15, -6], [2.36, 0], [CATCH - 0.1, 3], [CATCH, 7]], v: [[0, 300], [CATCH - 0.1, 285], [CATCH + 0.06, 200], [3.25, 50], [3.65, 0]], w: 0.5 }, hand: [{ from: CATCH, hold: true, keys: FALLS.front(CATCH) }], alert: [{ t: CATCH, at: ["foot"] }] },
    },
  },
  slide_half_back: {
    ...HALF_TURN, cam: [-10, 30], thumb: 2.5, arms: handsBy([14, 34, 22]), props: wayRound(1, 1.2, 2.9), marks: facing,
    keys: { ...STRAIGHT, ...RISE_AND_SINK, ...roundBy(1), look: [[0, 0], [1.4, 0], [2, 128], [2.5, 180], [3.7, 212], [4.5, 352], [6, 360]], sh: [[0, 12], [1.55, 12], [2.1, -36], [2.5, -34], [3.1, -8], [3.7, -2], [4.4, -12], [6, -12]], hips: [[0, 6], [1.7, 6], [2.2, -18], [2.6, -16], [3.2, -4], [6, -6]] },
    beats: [{ t: 0, id: "light", still: 1.8 }, { t: 1.55, id: "lead", still: 2.15 }, { t: 2.2, id: "scrape", still: 2.5 }, { t: 3, id: "ride", still: 5.2 }],
  },
});
Object.assign(CURES, {
  slide_half: {
    towel: { beat: "lead", from: 1.5, to: 3.1, ring: [[0, "L.hand"], [2.3, "pel"]] },
    step: { beat: "scrape", from: 1.8, to: 2.9, ring: "heeledge" },
  },
});
Object.assign(WHYS, {
  "slide-half": [
    { scene: "slide_half", mistake: "towel", from: 1.35, to: 2.1 },
    { to: 3.05, bad: 1, signs: [{ ring: "pel" }] },
    { scene: "slide_half", from: 1.45, to: 2.08, good: 1, signs: [{ ring: "head" }, { ring: "L.hand", at: 1.8 }] },
    { to: 2.75, good: 1, signs: [{ ring: "heeledge" }] },
    { to: 3.9, good: 1, signs: [{ ring: "R.foot", at: 3.2 }] },
  ],
});
}
}
})();
lessonPack("tricks", {});
