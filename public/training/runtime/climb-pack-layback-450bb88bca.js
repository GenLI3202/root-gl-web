(() => {
"use strict";
const { CURES, DOWN, FEET, HANDS, RED, SAT, SCENES, V, WHYS, add, arrow, bent, clamp01, deg, dot, lerp, lv, mul, over, ring, soreSvg, turn } = lessonPack.names;
{
  {
    const WALLS = { corner: 90, turn: -38.5 }, A = (WALLS.corner / 2 - WALLS.turn) * deg, MID = 183;
    const right = (z, n) => z * Math.sin(A) - n * Math.cos(A), out = (z, n) => z * Math.cos(A) + n * Math.sin(A);
    const hips = (ks) => ({ u: ks.map(([t, z, , n]) => [t, right(z, n)]), v: ks.map(([t, , v]) => [t, v]), out: ks.map(([t, z, , n]) => [t, out(z, n)]) });
    const MAT = (z, n, turn) => ({ floor: [-out(z, n), right(z, n)], turn });
    const ON = (v) => ({ hold: "r", rise: v - MID }), TOE = (v, more) => ({ at: [-5.6, v], rub: 1, turn: 10, drop: 20, ...more });
    const HUNG = { LH: ON(150), RH: ON(124), LF: TOE(62), RF: TOE(34) }, SAT = { armL: 1, armR: 1, side: -6, lean: 0, sho: 16, twist: 83.5 };
    const SHOW = ["force", "print"], PAIR = ["print"], Z = V(-Math.cos(A), 0, Math.sin(A));
    const pair = (cam, S, layers, over = 18) => layers?.force === 0 ? "" : [true, false].map((hand) => {
      const f = -S.C.at.reduce((n, c) => n + (!!c.hand === hand ? dot(c.F, Z) : 0), 0), far = 60 * f; if (Math.abs(far) < 4) return "";
      const { L, R } = S.P, p = hand ? V(S.holds.r.c.x, (L.hand.y + R.hand.y) / 2 + over, S.holds.r.c.z) : lv(L.toe, R.toe, 0.5), skip = Math.sign(f) * (hand ? 10 : 8);
      return arrow(cam.p(add(p, mul(Z, skip))), cam.p(add(p, mul(Z, skip + far))), hand ? HANDS : FEET, 7); }).join("");
    Object.assign(SCENES, {
      layback: {
        wall: WALLS, dur: 20, cam: [-82, 5], tall: 226, eye: [[0, 30, 92, 30], [9, 30, 92, 30], [15, 30, 112, 30], [16, 30, 118, 30], [18.8, 26, 164, 30], [20, 26, 164, 30]], read: "hands",
        holds: { r: { kind: "rail", u: 18, v: MID, open: 180, grip: "tips", like: { w: 150, deep: 10, d: 8 } }, f: { kind: "foot", u: -34, v: 92, size: 1.3 } },
        start: { LH: DOWN, RH: DOWN, LF: MAT(33, 32, 40), RF: MAT(37, 15, -30) },
        moves: [{ t: 0.3, dur: 1, limb: "LH", to: ON(150), arc: 14 }, { t: 0.9, dur: 1, limb: "RH", to: ON(124), arc: 8 },
          { t: 5, dur: 1, limb: "LF", to: TOE(62), arc: 8 }, { t: 6.4, dur: 1, limb: "RF", to: TOE(34), arc: 6 },
          ...[0, 1].flatMap((i) => { const t = 8.6 + 3.4 * i, v = 12 * (i + 1); return [{ t, dur: 0.7, limb: "LH", to: ON(150 + v), arc: 5, close: 1 }, { t: t + 0.8, dur: 0.7, limb: "RH", to: ON(124 + v), arc: 5, close: 1 }, { t: t + 1.6, dur: 0.7, limb: "LF", to: TOE(62 + v), arc: 8 }, { t: t + 2.3, dur: 0.7, limb: "RF", to: TOE(34 + v), arc: 6 }]; }),
          { t: 15.4, dur: 0.7, limb: "LF", to: { hold: "f", turn: 60 }, arc: 4 }, { t: 16.3, dur: 0.7, limb: "LH", to: ON(202), arc: 5, close: 1 }, { t: 17.1, dur: 0.9, limb: "RH", to: DOWN, arc: 8, swing: 19 }, { t: 17.63, dur: 1, limb: "RF", to: { at: [36, 94], rub: 1, turn: 30, drop: 20 }, arc: 23 }],
        keys: { ...hips([[0, 46, 92, 24], [0.5, 46, 92, 24], [2, 56, 90, 24], [2.6, 57, 90, 24], [4.2, 90, 76, 22], [5.1, 89, 74, 21], [6.2, 84, 67, 18], [7.5, 82, 62, 16.5], [8.6, 82, 62.5, 16.5], [10, 82, 70, 16.5], [11.6, 82, 74, 16.5], [12, 82, 74.5, 16.5], [13.4, 82, 82, 16.5], [15, 82, 87, 16.5], [15.5, 79, 88, 17], [16.4, 74, 90.5, 40], [17.8, 46, 146, 42], [18.9, 20, 183, 32], [20, 20, 184, 32]]),
          armL: [[0, 1], [15.5, 1], [16.4, 0.9], [17.8, 0.73], [18.9, 0.8], [20, 0.8]], armR: [[0, 1], [20, 1]], side: [[0, 0], [2.6, 0], [4.2, -4], [7.4, -6], [15.5, -6], [16.4, -9], [17.8, 3], [18.9, -4], [20, -4]], lean: [[0, 0], [15.5, 0], [18.9, -3], [20, -3]], sho: [[0, 0], [5, 0], [7.4, 10], [15.5, 10], [16.4, 5], [17.8, -8], [18.9, -20], [20, -20]], twist: [[0, 48.5], [2.6, 58.5], [5, 68.5], [7.4, 83.5], [15.5, 83.5], [16.4, 92], [17.8, 86], [18.9, 28.5], [20, 28.5]] },
        beats: [{ id: "grab", t: 0, still: 2.3, hands: "L" }, { id: "lean", t: 2.6, still: 4.5 }, { id: "push", t: 4.8, still: 8.1 }, { id: "walk", t: 8.4, still: 11.8 }, { id: "stand", t: 15.2, still: 19.6 }].map((b) => ({ ...b, show: ["push", "walk"].includes(b.id) ? PAIR : SHOW })),
        over: (cam, S, L) => (["push", "walk"].includes(S.beat?.id) ? pair(cam, S, L) : ""),
        mistakes: {
          bent: { dur: 6.6, still: 4.5, eye: [30, 92, 30], holds: { f: null }, start: { ...HUNG, LF: TOE(66), RF: TOE(38) }, moves: [{ t: 0.93, dur: 0.6, limb: "LF", to: TOE(93), arc: 12 }, { t: 1.93, dur: 0.6, limb: "RF", to: TOE(64.5), arc: 4 }, { t: 4.9, dur: 0.5, limb: "LH", to: { rel: [18, -26, 18] }, arc: 12 }, { t: 5, dur: 0.5, limb: "RH", to: { rel: [12, -26, 21] }, arc: 8 }, { t: 5.09, dur: 0.46, limb: "RF", to: MAT(50, 36, -30), arc: 22 }, { t: 5.12, dur: 0.28, limb: "LF", to: { ...TOE(20), at: [-30, 20] }, arc: 2 }, { t: 5.4, dur: 0.3, limb: "LF", to: MAT(44, 48, 30), arc: 4 }],
            keys: { ...SAT, ...hips([[0, 79, 62, 16.5], [0.4, 79, 62, 16.5], [1.53, 74, 77.5, 22], [3, 52, 72.5, 18], [3.4, 53.5, 71, 18], [3.7, 52.5, 73, 18], [4, 53.5, 71, 18], [4.3, 52.5, 73, 18], [4.9, 53, 71, 19], [5.4, 58, 71.5, 42], [5.75, 60, 69.5, 46], [6.6, 54, 84, 46]]), armL: [[0, 1], [0.4, 1], [2, 0.7], [6.6, 0.7]], armR: [[0, 1], [0.4, 1], [2, 0.7], [6.6, 0.7]], side: [[0, -6], [0.4, -6], [3, 15], [4.9, 15], [5.6, 0], [6.6, 0]], lean: [[0, 0], [3, 6], [4.9, 6], [5.5, 16], [6.6, 4]], sho: [[0, 16], [3, 0], [6.6, 0]], twist: [[0, 83.5], [0.4, 83.5], [1.53, 58], [3, 58.5], [6.6, 58.5]] }, beats: [{ t: 0, show: PAIR }],
            over: (cam, S, L) => pair(cam, S, L, 27) + (S.t < 3.1 ? "" : `<g opacity="${clamp01((S.t - 3.1) / 0.5).toFixed(2)}">${["L", "R"].map((k) => soreSvg(cam, lv(S.P[k].elbow, S.P[k].hand, 0.4))).join("")}</g>`) },
          low: { dur: 5, smudge: 1, eye: [30, 92, 30], holds: { f: null }, start: { ...HUNG, LF: TOE(38), RF: TOE(13) }, moves: [{ t: 0.6, dur: 0.8, limb: "LH", to: ON(174), arc: 5, close: 1 }, { t: 2.4, dur: 0.35, limb: "LF", to: MAT(16.5, 26, 70), arc: 8 }, { t: 2.45, dur: 0.3, limb: "RF", to: MAT(11, 11, -70), arc: 8 }],
            keys: { ...SAT, side: 2, sho: 36, ...hips([[0, 84, 50, 16.5], [0.5, 84, 52, 16.5], [2, 80, 73, 16.5], [2.4, 79, 73, 16.5], [2.8, 64, 56, 18], [3.2, 58, 50, 19], [3.8, 60, 54, 19], [5, 60, 54, 19]]) }, beats: [{ t: 0, show: PAIR }],
            over: (cam, S, L) => pair(cam, S, L) + (S.t < 2.44 ? "" : arrow(cam.p(S.w.at(-16, 38, 1)), cam.p(S.w.at(-16, Math.max(7, S.P.L.toe.y), 1)), RED, 5)) },
          ball: { dur: 6, eye: [[0, 30, 92, 30], [3.2, 26, 100, 30], [6, 26, 100, 30]], holds: { f: null }, start: HUNG, moves: [{ t: 0.4, dur: 0.7, limb: "LF", to: TOE(97), arc: 8 }, { t: 1.4, dur: 0.7, limb: "RF", to: TOE(76), arc: 6 }, { t: 2.4, dur: 0.7, limb: "LF", to: TOE(107), arc: 8 }],
            keys: { ...SAT, ...hips([[0, 82, 62.5, 16.5], [0.4, 82, 62.5, 16.5], [1.7, 80, 72, 18], [3.2, 74, 89, 24], [3.6, 77, 86, 24], [4, 72, 93, 24], [4.5, 77, 86, 24], [4.9, 72, 92, 24], [5.4, 76, 87, 24], [6, 76, 87, 24]]), side: [[0, -6], [3.2, -12], [6, -12]], lean: [[0, 0], [3.2, -8], [6, -8]], sho: [[0, 16], [3.2, 0], [6, 0]] }, beats: [{ t: 0, show: PAIR }], over: (cam, S, L) => pair(cam, S, lerp(18, 2, clamp01((S.t - 1.6) / 1.4))) },
        },
      },
    });
  }
  {
    const A = 83.5 * deg, hips = (ks) => ({ u: ks.map(([t, z, , n]) => [t, z * Math.sin(A) - n * Math.cos(A)]), v: ks.map(([t, , v]) => [t, v]), out: ks.map(([t, z, , n]) => [t, z * Math.cos(A) + n * Math.sin(A)]) });
    const ON = (v) => ({ hold: "r", rise: v - 183 }), TOE = (v) => ({ at: [-5.6, v], rub: 1, turn: 10, drop: 20 }), HANDS = { LH: ON(150), RH: ON(124) }, SIT = { armL: 1, armR: 1, side: -6, lean: 0, sho: 16, twist: 83.5 }, beats = [{ t: 0, show: ["print"] }];
    Object.assign(CURES, {
      layback: {
        bent: { ring: [[0, "elbows"], [1.6, "pel"]], make: { dur: 3.8, holds: { f: null }, over: null, start: { ...HANDS, LF: TOE(66), RF: TOE(38) }, moves: [], keys: { ...SIT, ...hips([[0, 66, 60, 17], [0.5, 66, 60, 17], [2.4, 82, 64, 16.5], [3.8, 82, 64, 16.5]]), armL: [[0, 0.8], [0.5, 0.8], [2, 1], [3.8, 1]], armR: [[0, 0.8], [0.5, 0.8], [2, 1], [3.8, 1]], twist: [[0, 58], [0.5, 58], [2.4, 83.5], [3.8, 83.5]] }, beats } },
        low: { ring: [[0, "feet"], [2.5, "pel"]], make: { dur: 4, smudge: 0, holds: { f: null }, over: null, start: { ...HANDS, LF: TOE(38), RF: TOE(13) }, moves: [{ t: 0.4, dur: 0.8, limb: "LF", to: TOE(62), arc: 8 }, { t: 1.4, dur: 0.8, limb: "RF", to: TOE(34), arc: 6 }], keys: { ...SIT, ...hips([[0, 82, 54, 16.5], [0.4, 82, 54, 16.5], [2.2, 77, 66, 17], [3.2, 82.5, 62, 16.5], [4, 82.5, 62, 16.5]]) }, beats } },
        ball: { ring: "feet", make: { dur: 4.4, eye: [[0, 26, 100, 30], [2.4, 30, 94, 30], [4.4, 30, 94, 30]], holds: { f: null }, start: { ...HANDS, LF: TOE(107), RF: TOE(76) }, moves: [{ t: 0.4, dur: 0.7, limb: "LF", to: TOE(97), arc: 8 }, { t: 1.3, dur: 0.8, limb: "RF", to: TOE(40), arc: 6 }, { t: 2.3, dur: 0.7, limb: "LF", to: TOE(68), arc: 8 }], keys: { ...SIT, ...hips([[0, 76, 87, 24], [0.4, 76, 87, 24], [1.8, 80, 76, 19], [3.1, 82, 66, 16.5], [4.4, 82, 66, 16.5]]), side: [[0, -12], [2.8, -6], [4.4, -6]], lean: [[0, -8], [2.8, 0], [4.4, 0]], sho: [[0, 0], [2.8, 16], [4.4, 16]] }, beats } },
      },
    });
  }
  Object.assign(WHYS, {
    "balance-layback": [
      { scene: "layback", make: { dur: 2.6, holds: { f: null }, moves: SCENES.layback.moves.slice(0, 2) }, from: 0.2, to: 2.1, signs: [{ arrow: { at: [7, 116, 3] }, to: "up", long: 78, skip: 0, at: 0.9 }] },
      { scene: "layback", mistake: "bent", from: 0.2, to: 4.3, rate: 1.5, bad: 1, signs: [{ ring: [[0, "elbows"], [3.2, "forearms"]], at: 1.3 }] },
      { scene: "layback", from: 2.5, to: 4.5, good: 1, signs: [{ ring: "elbows" }, { arrow: "pel", to: "right", long: 28, skip: 12, at: 3.4 }] },
      { from: 6.3, to: 8.1, good: 1, signs: [{ arrow: { by: "L.hand", off: [0, 7, 0] }, to: "right", long: 48, at: 7 }, { arrow: "feet", to: "left", long: 48, at: 7.5 }] },
      { from: 8.5, to: 11.7, rate: 1.3, good: 1, signs: [{ ring: [[8.5, "L.hand"], [9.35, "R.hand"], [10.15, "feet"]] }] },
    ],
  });
}
})();
lessonPack("layback", {});
