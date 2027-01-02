(() => {
"use strict";
const { CURES, DEEP, DOWN, FEET, FREE, G, HANDS, INK, LIME, RED, SCENES, UP, WHYS, add, apart, arrow, bent, clamp01, deg, dropOf, ease, gap, line2, lv, mid, mul, over, ring, soreSvg, turn } = lessonPack.names;
{
{
  const ROUND_SIDE = (u, v) => ({ kind: "sloper", u, v, open: u < 0 ? 180 : 0, size: 1.4, like: { grip: 49 } }), HEEL_SIDE = (u, v) => ({ kind: "jug", u, v, open: 0, size: 1.05 });
  const HUG = (hold) => ({ hold, elbow: [0, -0.5, 1] });
  const PRESS_LEFT = { at: [-18, 38], rub: 1, knee: [0.25, 1, 0.75] }, HEEL_ON = (hold) => ({ hold, hook: "heel", knee: hold === "h" ? [0.1, 3, 0.9] : [0.2, 2, 0.9] }), MAT_L = { floor: [7, -25], turn: 8 }, MAT_R = { floor: [7, 25], turn: 8 };
  const downSvg = (cam, S, from, till) => { const k = ease(clamp01((S.t - from) / 0.7)); return S.t < from || S.t > till ? "" : ["L", "R"].map((side) => { const p = S.P[side].hand; return arrow(cam.p(add(p, mul(UP, -5))), cam.p(add(p, mul(UP, -14 - 30 * k))), RED, 6.5); }).join(""); };
  Object.assign(SCENES, {
    squeeze: {
      wall: { corner: 276, wide: 70 }, dur: 16, cam: [-84, 22], tall: 222, eye: [[0, 0, 92, 10], [2.8, 0, 92, 10], [5.8, 0, 102, 10], [16, 0, 106, 10]],
      holds: { a: ROUND_SIDE(-35, 158), b: ROUND_SIDE(35, 136), n: ROUND_SIDE(35, 170), h: HEEL_SIDE(38, 60), i: HEEL_SIDE(25, 89) },
      start: { LH: FREE, RH: FREE, LF: MAT_L, RF: MAT_R },
      moves: [{ t: 0.4, dur: 0.9, limb: "LH", to: HUG("a"), arc: 8 }, { t: 0.9, dur: 0.9, limb: "RH", to: HUG("b"), arc: 8 }, { t: 2.9, dur: 0.8, limb: "LF", to: PRESS_LEFT, arc: 8 }, { t: 4.1, dur: 1, limb: "RF", to: HEEL_ON("h"), arc: 14 },
        { t: 9.05, dur: 0.5, limb: "RH", to: HUG("n"), arc: 7 }, { t: 12.3, dur: 1, limb: "RF", to: HEEL_ON("i"), arc: 12 }],
      keys: { u: [[0, 0], [2.3, 0], [2.9, 7], [3.6, 5], [4.2, -9], [5.1, -9], [5.8, -4], [7.4, 0], [8.7, 0], [9.6, 2], [10.6, 0], [12.2, -11], [13.3, -11], [14.4, -6], [16, -6]],
        v: [[0, 93], [2.3, 89], [3.9, 88], [5.8, 91], [7.4, 96], [8.9, 99], [10.6, 100], [12.2, 98], [13.3, 100], [14.4, 105], [16, 105]], out: [[0, 34], [1.6, 32], [2.3, 36], [2.9, 32], [4.1, 28], [5.1, 27], [5.8, 21], [6, 21], [7.4, 14], [7.9, 14], [8.7, 29], [9.6, 29], [10.6, 14], [11.4, 15], [12.2, 28], [13.3, 28], [14.4, 15], [16, 15]],
        side: [[0, 0], [2.9, 2], [4.2, -6], [5.1, -6], [5.8, -2], [7.4, 0], [10.6, 0], [12.2, -7], [13.3, -7], [14.4, -2], [16, -2]], lean: [[0, 0], [2.3, -2], [4, 0], [16, 0]], armL: null, armR: null, shrug: 3, pull: [[0, 0], [6, 0], [7.2, 2.6], [7.7, 2.6], [8.15, 0.5], [8.65, 2.2], [9.6, 2], [10.4, 2.6], [11, 2.6], [12, 1.4], [13.3, 1], [14.2, 2.8], [16, 2.8]], chin: 0.1 },
      beats: [{ id: "hug", t: 0, still: 2.3 }, { id: "legs", t: 2.7, still: 5.7, foot: "R" }, { id: "squeeze", t: 6, still: 7.7 }, { id: "hand", t: 8.2, still: 9.25 }, { id: "again", t: 9.5, still: 10.9 }, { id: "foot", t: 11.7, still: 14.8 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        pull: { dur: 5.6, eye: [[0, 0, 102, 10], [1.8, 0, 102, 10], [3.4, 0, 92, 10], [5.6, 0, 92, 10]], over: (cam, S) => downSvg(cam, S, 0.7, 2.75), start: { LH: HUG("a"), RH: HUG("b"), LF: PRESS_LEFT, RF: HEEL_ON("h") },
          moves: [{ t: 1.9, dur: 0.85, limb: "LH", to: { at: [-36, 128, 9], elbow: [0, -0.5, 1] }, arc: 1 }, { t: 1.9, dur: 0.85, limb: "RH", to: { at: [36, 106, 9], elbow: [0, -0.5, 1] }, arc: 1 }, { t: 2.75, dur: 0.45, limb: "LH", to: { rel: [18, 4, 30] }, arc: 4 }, { t: 2.75, dur: 0.45, limb: "RH", to: { rel: [18, 0, 30] }, arc: 4 },
            { t: 2.65, dur: 0.6, limb: "RF", to: { floor: [-46, 18] }, arc: 8 }, { t: 2.7, dur: 0.4, limb: "LF", to: { floor: [-50, -18] }, arc: 8 }, { t: 4, dur: 0.9, limb: "LH", to: DOWN }, { t: 4, dur: 0.9, limb: "RH", to: DOWN }],
          keys: { u: 0, v: [[0, 96], [0.7, 96], [1.7, 102], [2.7, 84], [3.15, 72], [3.45, 62], [4.5, 84], [5.6, 90]], out: [[0, 17], [1.7, 17], [2.7, 32], [3.2, 54], [3.6, 64], [4.5, 62], [5.6, 60]], side: 0, lean: [[0, 0], [2.4, -2], [3.45, 14], [4.5, 4], [5.6, 0]], pull: 1, chin: [[0, 0.1], [1.7, 0.3], [2.6, 0.1], [3.4, 0.3], [5.6, 0]] }, beats: [{ t: 0, show: ["mass"] }] },
        arms: { dur: 6.2, eye: [[0, 0, 100, 10], [2.4, 0, 100, 10], [4, -14, 90, 10], [6.2, -14, 90, 10]], start: { LH: HUG("a"), RH: HUG("b"), LF: { rel: [5, -66, -20] }, RF: { rel: [7, -72, 8] } },
          moves: [{ t: 0.2, dur: 0.75, limb: "LF", to: { rel: [5, -72, 10] } }, { t: 0.2, dur: 0.75, limb: "RF", to: { rel: [7, -64, -22] } }, { t: 1.05, dur: 0.75, limb: "LF", to: { rel: [5, -66, -20] } }, { t: 1.05, dur: 0.75, limb: "RF", to: { rel: [7, -69, 6] } },
            { t: 2.1, dur: 0.45, limb: "RH", to: { at: [44, 160, 22] }, arc: 8 }, { t: 2.55, dur: 0.7, limb: "RH", to: { rel: [34, 2, 8] }, arc: 8 }, { t: 3.6, dur: 0.4, limb: "LH", to: { rel: [20, -4, 24] }, arc: 8 }, { t: 3.7, dur: 0.4, limb: "LF", to: { floor: [-50, -60] }, arc: 6 }, { t: 3.7, dur: 0.44, limb: "RF", to: { floor: [-66, -30] }, arc: 16 }, { t: 4.7, dur: 0.9, limb: "LH", to: DOWN }, { t: 4.7, dur: 0.9, limb: "RH", to: DOWN }],
          keys: { u: [[0, 0], [2.1, 0], [2.6, -4], [3.3, -30], [3.6, -34], [4.15, -44], [6.2, -44]], v: [[0, 104], [0.7, 103], [1.4, 104], [2.1, 103], [2.7, 102], [3.6, 99], [4.14, 75], [4.45, 64], [5.4, 84], [6.2, 90]], out: [[0, 17], [2.1, 17], [2.6, 24], [3.3, 48], [3.6, 50], [4.2, 62], [6.2, 60]], twist: [[0, 0], [2.1, 0], [3.3, -76], [3.65, -80], [4.3, -48], [6.2, -24]], side: 0, lean: [[0, 0], [3.7, 0], [4.45, 13], [5.4, 3], [6.2, 0]], pull: 0, chin: [[0, 0.1], [2, 0.3], [3.3, 0], [6.2, 0]] }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },
  });
  Object.assign(CURES, {
    squeeze: {
      pull: { beat: "squeeze", from: 5.9, to: 7.7, ring: "hands" },
      arms: { beat: "legs", from: 4, to: 9.8, rate: 1.4, ring: [[0, "R.foot"], [8.9, "R.hand"]] },
    },
  });
  Object.assign(WHYS, {
    "steep-compression": [
      { scene: "squeeze", from: 0, to: 1.1, signs: [{ ring: ["hold:a", "hold:b"], at: 0.15 }] },
      { scene: "squeeze", mistake: "pull", from: 0.7, to: 2.72, bad: 1, signs: [{ arrow: "L.hand", to: "down", long: 34, skip: 9, at: 0.9 }, { arrow: "R.hand", to: "down", long: 34, skip: 9, at: 0.9 }] },
      { scene: "squeeze", from: 0.8, to: 2.3, good: 1, signs: [{ arrow: "L.hand", to: "right", long: 26, skip: 11, at: 1.45 }, { arrow: "R.hand", to: "left", long: 26, skip: 11, at: 1.85 }] },
      { from: 2.9, to: 5.7, rate: 1.3, good: 1, signs: [{ arrow: "L.foot", to: "right", long: 24, skip: 12, at: 3.75 }, { arrow: "R.foot", to: "left", long: 24, skip: 12, at: 5.15 }] },
      { from: 8.2, to: 9.8, good: 1, signs: [{ ring: "R.hand", at: 9 }] },
    ],
  });
}
{
  const BESIDE_F = { at: [18, 130, 27], turn: 8, drop: -34, knee: [0.62, 1.06, -0.37] }, ON_F = { hold: "f", turn: 14, drop: 16, knee: [0.15, 1.1, -0.68] }, WEDGED = { hold: "f", turn: 14, bar: "k" }, KNEE_OUT = { hold: "f", turn: 36, drop: 12, knee: [1.1, 0.25, 0.35] };
  const CAP_ON = { hold: "f", turn: 14, drop: -8, knee: [0.1, 1.2, -0.3] };
  const DANGLE = { rel: [11, -38, -32] };
  const span2 = (cam, a, b, k = 1) => { const [p, q] = [a, b].map(cam.p), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (-(q[1] - p[1]) / l) * 8 * k, y = ((q[0] - p[0]) / l) * 8 * k; return [[INK, 7.4], ["#fff", 5], [LIME, 3.4]].map(([c, w]) => [[p, q], [[p[0] - x, p[1] - y], [p[0] + x, p[1] + y]], [[q[0] - x, q[1] - y], [q[0] + x, q[1] + y]]].map((s) => line2(s, c, w * k)).join("")).join(""); };
  Object.assign(SCENES, {
    kneebar: {
      wall: 32, dur: 20.4, cam: [-20, 3], tall: [[0, 236], [3.4, 236], [4.8, 140], [8.5, 140], [9.5, 236], [20.4, 236]], eye: [[0, 4, 170, 36], [3.4, 4, 170, 36], [4.8, 14, 172, 28], [8.5, 14, 172, 28], [9.5, 4, 170, 36], [20.4, 4, 170, 36]], read: "hands",
      holds: { a: { kind: "jug", u: -14, v: 250 }, b: { kind: "jug", u: 34, v: 256 }, c: { kind: "foot", u: -24, v: 80 }, d: { kind: "foot", u: 20, v: 82 }, e: { kind: "foot", u: -34, v: 120 }, f: { kind: "foot", u: 16, v: 132, size: 1.3 }, k: { kind: "sloper", u: 16, v: 213, size: 1.5 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 0.4, dur: 1.1, limb: "RF", to: BESIDE_F, arc: 10 }, { t: 3.3, dur: 0.8, limb: "RF", to: KNEE_OUT, arc: 3 }, { t: 4.8, dur: 1.1, limb: "RF", to: ON_F, stays: 1 }, { t: 6.5, dur: 1.2, limb: "RF", to: WEDGED },
        { t: 12, dur: 0.9, limb: "RH", to: DANGLE, arc: 14 }, { t: 15.7, dur: 0.8, limb: "RH", to: "b", arc: 12 }, { t: 16.8, dur: 0.8, limb: "LF", to: "e", arc: 8 }, { t: 17.9, dur: 0.9, limb: "RF", to: ON_F }, { t: 18.9, dur: 0.9, limb: "RF", to: KNEE_OUT, stays: 1 }],
      keys: { u: [[0, 2], [1.4, 5], [3.2, 4], [4, -2], [6.4, 3], [8, 6], [16.6, 9], [17, 15], [17.8, 13], [18.6, 3], [19.6, -2], [20.4, -2]], side: [[0, 0], [1.4, -6], [3.2, -8], [4, -13], [7, -11], [8.4, -5], [18, -5], [18.9, -11], [20.4, -13]],
        v: [[0, 140], [1.6, 148], [3.3, 148], [4, 150], [4.8, 149], [5.8, 149.5], [6.9, 149.5], [7.9, 176], [9.4, 178], [11.1, 155], [15.6, 155], [16.8, 163], [17.8, 162], [18.7, 150], [20.4, 149]], out: [[0, 40], [1.6, 58], [3.3, 57], [4, 46], [4.8, 44], [6, 41], [7, 41], [7.9, 48], [9.4, 50], [11.1, 31], [15.6, 31], [16.8, 38], [17.8, 38], [18.7, 42], [20.4, 46]],
        lean: [[0, 0], [1.4, 2], [3.3, -4], [4.2, -8], [4.8, -10], [6, -14], [9.4, -6], [11.1, -28], [15.6, -28], [16.8, -13], [20.4, -9]], armL: null, armR: null, shrug: [[0, 3], [9.4, 2], [11.1, 5], [15.6, 5], [16.8, 3], [20.4, 3]], squeeze: [[0, 0], [7.4, 0.05], [8.3, 0.6], [17, 0.6], [17.9, 0.1], [20.4, 0]], shake: [[0, 0], [13, 0], [13.4, 1], [14.8, 1], [15.2, 0], [20.4, 0]],
        chin: [[0, 0.2], [1, 0], [3.2, -0.2], [4.4, -0.5], [11.2, -0.5], [12.4, 0.2], [14, 0.4], [15.6, 0.3], [16.8, -0.4], [19.4, -0.4], [20.4, 0.1]], nod: [[0, 0.2], [11.2, 0.25], [12.4, 0], [16, 0], [16.8, -0.2], [18, 0.2], [20.4, 0]] },
      over: (cam, S) => (S.t > 1.5 && S.t < 3.2 ? `<g opacity="${(ease(clamp01((S.t - 1.5) / 0.4)) * ease(clamp01((3.2 - S.t) / 0.3))).toFixed(2)}">${span2(cam, S.holds.f.foot, S.holds.k.under)}${span2(cam, add(S.P.R.toe, mul(S.holds.f.U, -4)), add(S.P.R.knee, mul(S.holds.f.U, 8)))}</g>` : ""),
      beats: [{ id: "find", t: 0, still: 2.4, gaze: "k", show: ["gaze"] }, { id: "slide", t: 3.1, still: 6.1, show: ["force"] }, { id: "press", t: 6.4, still: 8.5, show: ["force"] }, { id: "test", t: 8.8, still: 11.5, show: ["mass"] }, { id: "rest", t: 11.8, still: 14, show: ["force"] }, { id: "out", t: 15.5, still: 20, show: ["force"] }],
      mistakes: {
        soft: { dur: 6, over: null, tall: 250, eye: [4, 160, 44], start: { RF: ON_F }, moves: [{ t: 0.7, dur: 0.7, limb: "RH", to: DANGLE, arc: 14 }, { t: 1.45, dur: 0.5, limb: "RF", to: { rel: [7, -60, 12] }, arc: 12 }, { t: 1.75, dur: 0.5, limb: "LF", to: { rel: [5, -66, 4] }, arc: 8 }],
          keys: { u: [[0, 3], [1.3, 5], [2.2, -4], [3, -18], [3.9, -10], [4.8, -16], [6, -14]], side: [[0, -10], [1.4, -8], [2.4, 0], [6, 0]], v: [[0, 149.5], [1.3, 148], [2.2, 176], [3, 146], [3.9, 164], [4.8, 152], [6, 156]], out: [[0, 41], [1.3, 46], [2.2, 92], [3, 48], [3.9, 76], [4.8, 60], [6, 66]], lean: [[0, -14], [1.3, -15], [2.2, 6], [3, 18], [6, 20]], twist: [[0, 0], [1.4, 0], [2.4, -34], [3.4, -14], [4.4, -26], [6, -22]], squeeze: 0, shake: 0, chin: [[0, -0.3], [1.4, -0.3], [2.2, 0.3], [6, 0.2]], nod: 0 }, beats: [{ t: 0, show: ["force", "mass"] }, { t: 1.55, show: ["mass"] }] },
        bone: { dur: 5.6, over: null, still: 2.6, tall: [[0, 168], [2.7, 168], [3.6, 236], [5.6, 236]], eye: [[0, 12, 176, 30], [2.7, 12, 176, 30], [3.6, 4, 170, 36], [5.6, 4, 170, 36]], holds: { k: { kind: "sloper", u: 16, v: 208, size: 1.5 } }, start: { RF: CAP_ON }, moves: [{ t: 2.95, dur: 0.55, limb: "RF", to: { rel: [9, -64, 2] }, arc: 10 }],
          keys: { u: 8, side: -8, v: [[0, 155], [1.2, 160], [1.6, 161], [2, 158], [2.4, 161], [2.9, 160], [3.5, 146], [4.2, 150], [5.6, 149]], out: [[0, 50], [1.2, 50], [1.6, 49], [2, 52], [2.4, 49], [2.9, 50], [3.5, 66], [4.2, 56], [5.6, 58]], lean: [[0, -20], [2.9, -18], [3.6, -14], [5.6, -6]], squeeze: 0, shake: 0, chin: [[0, -0.5], [2.9, -0.4], [3.6, 0], [5.6, -0.2]], nod: 0.2 }, beats: [{ t: 0, show: ["force"] }, { t: 1.4, show: ["force", "knee"] }] },
      },
    },
  });
  Object.assign(CURES, {
    kneebar: {
      soft: { beat: "press", from: 6.6, to: 13.2, rate: 1.4, make: { tall: SCENES.kneebar.tall }, ring: [[0, "R.foot"], [7.8, "R.knee"], [9.4, "hands"], [12, "R.hand"]] },
      bone: { ring: "R.knee", make: { dur: 5.2, tall: 140, eye: [14, 172, 28], over: null, start: { RF: CAP_ON }, moves: [{ t: 0.4, dur: 0.9, limb: "RF", to: KNEE_OUT, stays: 1 }, { t: 1.8, dur: 1, limb: "RF", to: ON_F, stays: 1 }, { t: 3.1, dur: 1.1, limb: "RF", to: WEDGED }],
        keys: { u: [[0, 6], [1.3, -2], [1.8, -2], [3, 3], [4.4, 6], [5.2, 6]], side: [[0, -9], [1.3, -13], [3, -11], [5.2, -6]], v: [[0, 160], [1.3, 149], [3.4, 149.5], [4.5, 174], [5.2, 174]], out: [[0, 48], [1.3, 45], [2.9, 41], [3.5, 41], [4.5, 47], [5.2, 47]], lean: [[0, -18], [1.3, -10], [2.9, -14], [5.2, -8]], squeeze: [[0, 0], [4, 0.05], [4.8, 0.6], [5.2, 0.6]], shake: 0, shrug: 3, chin: -0.5, nod: 0.2 }, beats: [{ t: 0, show: ["force"] }] } },
    },
  });
  Object.assign(WHYS, {
    "steep-kneebar": [
      { scene: "kneebar", make: { dur: 1.9, moves: [], keys: { v: [[0, 160], [1.5, 140], [1.9, 140]], out: [[0, 32], [1.5, 40], [1.9, 40]], u: 2, lean: 0, shake: 0, squeeze: 0, shrug: [[0, 6], [1.5, 3], [1.9, 3]], chin: 0.2, nod: 0.2 } }, signs: [{ ring: "forearms", at: 0.7 }] },
      { scene: "kneebar", from: 0.3, to: 2.4, signs: [{ ring: ["hold:f", "hold:k"], at: 0.4 }, { gap: ["hold:f", "hold:k"], at: 1.3 }] },
      { scene: "kneebar", mistake: "soft", from: 0.5, to: 2.5, bad: 1, signs: [{ ring: "R.foot" }] },
      { scene: "kneebar", from: 6.4, to: 8.5, good: 1, signs: [{ ring: "R.foot", at: 6.9 }, { ring: "R.knee", at: 8 }] },
      { from: 9.2, to: 13.8, rate: 1.7, good: 1, signs: [{ arrow: "pel", to: "down", long: 34, skip: 16, at: 9.6 }, { ring: "R.hand", at: 13 }] },
    ],
  });
}
{
  const ROOF = 228, BACK = (d) => ROOF + d, SLIT = { cut: 44, grip: 32 }, DEEP = { cut: 85, grip: 45 }, OUTWARD = [1.2, 0.3, 0.5];
  const LAID = (hold) => ({ hold, claw: 1, say: "footClaw", turn: 30, drop: -24, knee: OUTWARD }), HOOKED = (hold) => ({ hold, claw: 1, say: "footClaw", turn: 24, drop: 32, knee: OUTWARD });
  const LET_GO = 17.6, SOFT = dropOf(LET_GO, 112, 105, 64), DOWN_ON = (a, ks) => [[LET_GO, a], ...ks.map(([t, v]) => [SOFT.hit + t, v])];
  function swingOf(t0, till, mid, apart, x, fast) {
    const R = 104, HANDS_AT = 216, drag = (t) => 0.8 + 2.6 * clamp01((t - t0 - 2.2) / 1.2), HZ = 400, h = 1 / HZ, w = (x) => Math.sqrt(x * x + 100) - 10 + apart / 2, deep = (x) => Math.sqrt(R * R - w(x) ** 2), slope = (x) => (deep(x - 0.01) - deep(x + 0.01)) / 0.02, v = [], out = [], lean = [];
    for (let i = 0, s = fast; i <= (till - t0) * HZ; i++) {
      if (i % 40 === 0) { const t = t0 + i * h, taut = (-x / Math.sqrt(x * x + 100)) * (apart / 2); v.push([t, HANDS_AT - deep(x)]); out.push([t, mid + x]); lean.push([t, -Math.atan((taut - x) / deep(x)) / deg]); }
      const k = slope(x), bend = (slope(x + 0.01) - slope(x - 0.01)) / 0.02; s += h * (-(0.9 * G * k + k * bend * s * s) / (1 + k * k) - drag(t0 + i * h) * s); x += h * s;
    }
    return { v, out, lean };
  }
  const THROWN = swingOf(2.05, 7, 177, 46, -58, 40), before = (ks, name) => [...ks, ...THROWN[name]];
  const LOOSE = { tall: [[0, 212], [1.6, 212], [2.6, 276], [7, 276]], eye: [[0, 0, BACK(112), 66], [1.6, 0, BACK(114), 66], [2.6, 0, BACK(132), 112], [7, 0, BACK(132), 112]] };
  Object.assign(SCENES, {
    roof: {
      wall: [[0, ROOF], [90, 244]], face: 1, dur: 20, cam: [-162, -1], tall: [[0, 196], [14.2, 196], [16.2, 284], [20, 284]], eye: [[0, 0, BACK(98), 62], [14.2, 0, BACK(104), 62], [16.2, 0, BACK(122), 116], [20, 0, BACK(122), 116]], read: "hands",
      holds: { a: { kind: "jug", u: -20, v: BACK(130), like: SLIT }, b: { kind: "jug", u: 22, v: BACK(154), like: SLIT }, n: { kind: "jug", u: -18, v: BACK(180), like: SLIT },
        c: { kind: "jug", u: -20, v: BACK(34), size: 0.9 }, d: { kind: "jug", u: 20, v: BACK(28), size: 0.9 }, e: { kind: "jug", u: -22, v: BACK(78), size: 0.9 }, f: { kind: "jug", u: 21, v: BACK(70), size: 0.9 } },
      start: { LH: "a", RH: "b", LF: LAID("c"), RF: LAID("d") },
      moves: [{ t: 2.6, dur: 0.6, limb: "LF", to: HOOKED("c"), arc: 0 }, { t: 3.2, dur: 0.6, limb: "RF", to: HOOKED("d"), arc: 0 }, { t: 8.1, dur: 0.9, limb: "LH", to: "n", arc: 14 }, { t: 10.6, dur: 0.9, limb: "LF", to: HOOKED("e"), arc: 9 }, { t: 12.2, dur: 0.9, limb: "RF", to: HOOKED("f"), arc: 9 },
        { t: 15, dur: 1.1, limb: "RF", to: { rel: [4, -70, 14] }, arc: 14 }, { t: 15.25, dur: 1.1, limb: "LF", to: { rel: [4, -70, 16] }, arc: 14 }, { t: 16.45, dur: 0.85, limb: "RF", to: { rel: [4, -84, 3] } }, { t: 16.5, dur: 0.85, limb: "LF", to: { rel: [4, -84, 5] } }],
      keys: { u: 0, v: [[0, BACK(86)], [0.2, BACK(86)], [1.4, BACK(80)], [2.7, BACK(80)], [4.3, BACK(74)], [5, BACK(74)], [6.6, BACK(72)], [7.9, BACK(78)], [9.1, BACK(94)], [10.4, BACK(95)], [13.2, BACK(106)], [13.9, BACK(106)], [14.8, BACK(114)], [16.5, BACK(166)], [20, BACK(168)]], out: [[0, 46], [0.2, 46], [1.4, 62], [2.7, 62], [4.3, 50], [5, 50], [6.6, 21], [13.9, 21], [14.8, 34], [16.5, 112], [17.5, 118], [20, 118]],
        lean: [[0, 0], [5, 0], [6.6, -38], [13.9, -38], [14.8, -10], [16.5, 84], [17.3, 86], [20, 86]], ...Object.fromEntries(["armL", "armR"].map((k) => [k, [[0, 0.72], [0.2, 0.72], [1.4, 1], [13.8, 1], [14.6, 0.82], [16.1, 0.82], [17.2, 1], [20, 1]]])), shrug: 3, chin: [[0, 0], [0.3, 0], [1.4, 0.45], [2.4, 0.3], [20, 0.3]] },
      mat: { from: LET_GO, touch: SOFT.hit, over: 0.24, keys: { y: [...SOFT.keys, [SOFT.still + 0.15, 64], [SOFT.still + 1, 92], [20, 94]], x: DOWN_ON(-160, [[0, -160], [0.6, -176], [0.8, -176], [1.6, -162], [1.9, -160]]), back: DOWN_ON(3, [[0, 0], [0.55, -30], [0.8, -30], [1.6, 0]]), chin: DOWN_ON(0, [[0.5, -6], [1.6, 4]]),
        fx: -148, fy: DOWN_ON(13, [[0, 4], [1, 4]]), toe: DOWN_ON(-52, [[0, -40], [0.16, 0], [1, 0]]), apart: 15, knee: 0.3, hu: DOWN_ON(0, [[0.3, 12], [0.9, 12], [1.7, 9]]), hv: DOWN_ON(40, [[0.35, -10], [0.9, -10], [1.7, -50]]), hf: DOWN_ON(20, [[0.3, 30], [0.9, 30], [1.7, 3]]) } },
      over: (cam, { t, C }) => { const k = ease(clamp01((t - 3.5) / 0.5)) * (1 - ease(clamp01((t - 4.8) / 0.3))); return k < 0.1 ? "" : C.at.map((c) => { const way = mul(c.hold.U, c.hand ? -1 : 1), a = add(c.p, add(mul(c.hold.N, 9), mul(way, 7))); return arrow(cam.p(a), cam.p(add(a, mul(way, 30 * k))), c.hand ? HANDS : FEET, 6); }).join(""); },
      beats: [{ id: "hang", t: 0, still: 1.9, gaze: "n", show: ["force", "gaze"] }, { id: "claw", t: 2.4, still: 4.5, foot: "L", show: ["mass"] }, { id: "lift", t: 5, still: 7 }, { id: "hand", t: 7.7, still: 9.8 }, { id: "feet", t: 10.3, still: 13.5 }, { id: "off", t: 13.9, still: 18.5, show: ["mass"] }].map((b) => ({ show: ["force", "mass"], ...b })),
      mistakes: {
        lunge: { dur: 7, face: 0, mat: null, over: null, gaze: "g", ...LOOSE, holds: { a: { kind: "jug", u: -20, v: BACK(130), like: DEEP }, b: { kind: "jug", u: 22, v: BACK(154), like: DEEP }, n: null, e: null, f: null, g: { kind: "jug", u: -16, v: BACK(200), size: 1.45, like: DEEP } },
          moves: [{ t: 1.3, dur: 0.42, limb: "LH", to: "g", arc: 10 }, { t: 1.66, dur: 0.34, limb: "RF", to: { rel: [5, -78, 12] }, arc: 3 }, { t: 1.86, dur: 0.34, limb: "LF", to: { rel: [5, -80, 10] }, arc: 3 }, ...["RF", "LF"].flatMap((limb, i) => [[2.3, 0.6, 12], [3, 0.5, -20], [3.7, 0.7, 10], [4.6, 0.6, -6], [5.4, 0.7, 3]].map(([t, dur, f]) => ({ t: t + 0.05 * i, dur, limb, to: { rel: [5, -83 + 0.1 * Math.abs(f), f + 3 * i] } })))],
          keys: { u: 0, v: before([[0, 166], [0.8, 166], [1.15, 158], [1.5, 176], [1.7, 181]], "v"), out: before([[0, 80], [0.8, 80], [1.15, 76], [1.5, 104], [1.7, 117]], "out"), lean: before([[0, -86], [1.15, -86], [1.7, -82]], "lean"), armL: null, armR: null, shrug: [[0, 3], [1.3, 3], [1.9, 7], [7, 7]], chin: 0 },
          beats: [{ t: 0, show: ["force", "gaze"] }, { t: 1.15, show: ["gaze"] }, { t: 1.75, show: ["mass"] }, { t: 2.8, show: ["force", "mass"] }] },
        bent: { dur: 6.5, mat: null, tall: 196, eye: [0, BACK(98), 62], over: (cam, { t, P }) => (t < 3 ? "" : soreSvg(cam, lv(P.L.elbow, P.L.hand, 0.4), 0.85)),
          start: { LF: HOOKED("c"), RF: HOOKED("d") }, moves: [{ t: 1.5, dur: 0.9, limb: "LH", to: "n", arc: 12 }], keys: { v: [[0, BACK(84)], [1.4, BACK(88)], [2.6, BACK(98)], [6.5, BACK(104)]], out: [[0, 20], [2.6, 20], [3.6, 24], [4.4, 33], [5.4, 46], [6.2, 54], [6.5, 54]], lean: [[0, -30], [6.5, -30]], armL: [[0, 0.46], [2.6, 0.56], [6.5, 0.9]], armR: [[0, 0.5], [2.6, 0.46], [6.5, 0.8]], shrug: [[0, 7], [6.5, 9]], chin: 0.2 }, beats: [{ t: 0, show: ["force"] }, { t: 3, show: [] }] },
      },
    },
  });
  Object.assign(CURES, {
    roof: {
      lunge: { beat: "lift", from: 5, to: 9.7, rate: 1.1, size: 196, ring: [[0, "pel"], [7.9, "feet"]] },
      bent: { ring: [[0, "elbows"], [2.9, "pel"]], make: { dur: 4.4, mat: null, tall: 196, eye: [0, BACK(98), 62], start: { LF: HOOKED("c"), RF: HOOKED("d") }, moves: [], keys: { v: [[0, BACK(82)], [0.6, BACK(82)], [2.8, BACK(73)], [4.4, BACK(73)]], out: [[0, 20], [4.4, 21]], lean: [[0, -28], [0.6, -28], [2.8, -38], [4.4, -38]], armL: [[0, 0.46], [0.6, 0.46], [2.8, 1], [4.4, 1]], armR: [[0, 0.5], [0.6, 0.5], [2.8, 1], [4.4, 1]], shrug: [[0, 7], [2.8, 3], [4.4, 3]], chin: 0.3 }, beats: [{ t: 0, show: ["force"] }] } },
    },
  });
  Object.assign(WHYS, {
    "steep-roof": [
      { scene: "roof", mistake: "lunge", from: 0, to: 1.15, signs: [{ ring: "feet" }] },
      { to: 1.74, rate: 0.5, bad: 1, signs: [{ ring: "hold:g" }] },
      { to: 3, rate: 0.7, bad: 1, signs: [{ way: "pel", since: 1.75 }, { ring: "hands", at: 2.6 }] },
      { scene: "roof", from: 4.5, to: 6.9, rate: 1.1, good: 1, signs: [{ arrow: "pel", to: "up", into: 1, long: 34, skip: 15, at: 5.1 }, { arrow: "feet", to: "hands", skip: 15, short: 46, at: 6.2 }] },
      { to: 9.5, rate: 1.3, good: 1, signs: [{ ring: "L.hand", at: 9 }, { ring: "feet", at: 8.1 }] },
    ],
  });
}
}
})();
lessonPack("steep", {"footClaw":["脚尖往头那边拉","Toes hook and pull","Zehen ziehen heran"]});
