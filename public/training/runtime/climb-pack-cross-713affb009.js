(() => {
"use strict";
const { CURES, SCENES, WHYS, cross, f1, over, ring, turn } = lessonPack.names;
{
  const ROOMY = { knee: [0.9, 0.45, 0.5] }, WIDE = { knee: [1, 0.45, -0.2] }, ACROSS = { turn: -66, knee: [-1, 0.45, -0.1] };
  const stepPast = (t, u, hold) => [{ t, dur: 0.8, limb: "RF", to: { at: [u, 24, 20], turn: 0, drop: 0, knee: [-0.05, 0.3, -1], say: "crossStep" }, arc: 4 }, { t: t + 0.8, dur: 1.25, limb: "RF", to: { hold, ...ACROSS }, arc: 2, up: 11 }];
  const TUG = (t) => [0, 1, 2, 3].map((i) => [[0, 0], [t + 0.08 * (3 - i), 0], [t + 0.35 + 0.08 * (3 - i), 0.9], [t + 0.62, 0.9], [t + 0.85, 0], [20, 0]]);
  Object.assign(SCENES, {
    cross: {
      wall: 8, dur: 19.6, cam: [-106, 18], tall: 244, eye: [[0, 0, 132, 24], [5, -8, 132, 24], [8, -14, 132, 24], [12.4, -60, 132, 24], [13.4, -62, 132, 24], [16.5, -84, 132, 24], [19.6, -86, 132, 24]], panels: [[-240, 250]],
      lens: { at: [[0, [-15, 200]], [13, [-15, 200]], [14, [-97, 185]], [19.6, [-97, 185]]], eye: [-90, 12], span: [[0, 58], [13, 58], [14, 66], [19.6, 66]] },
      holds: { r: { kind: "jug", u: 34, v: 204 }, a: { kind: "edge", like: { w: 11, d: 5, deep: 3.4 }, u: 2, v: 208 }, b: { kind: "jug", u: -34, v: 219 }, c: { kind: "jug", u: -78, v: 211 }, d: { kind: "jug", u: -116, v: 174 },
        f0: { kind: "foot", u: 34, v: 32 }, f1: { kind: "foot", u: 2, v: 30 }, f2: { kind: "foot", u: -28, v: 33 }, f3: { kind: "foot", u: -66, v: 31 }, f4: { kind: "foot", u: -96, v: 33 } },
      start: { LH: { hold: "a", grip: "open" }, RH: "r", LF: { hold: "f1", ...ROOMY }, RF: { hold: "f0", ...WIDE } },
      moves: [...stepPast(2.4, 21, "f2"),
        { t: 6.6, dur: 1.5, limb: "RH", to: "b", arc: 24 },
        { t: 9.3, dur: 1.6, limb: "LH", to: "c", arc: 3 },
        { t: 11, dur: 1.1, limb: "LF", to: { hold: "f3", ...ROOMY }, arc: 20 }, { t: 12.3, dur: 0.55, limb: "RF", to: { hold: "f2", turn: -8, knee: [-0.05, 0.3, -1] }, arc: 0.6 }, { t: 12.85, dur: 0.5, limb: "RF", to: { hold: "f2", turn: 30, ...WIDE }, arc: 0.6 },
        ...stepPast(13.5, -47, "f4"),
        { t: 16.3, dur: 1.6, limb: "RH", to: "d", arc: 4 }],
      keys: { u: [[0, 17], [2.3, 9], [4, -2], [6.2, -11], [8.2, -12], [9.3, -18], [11.1, -40], [12.1, -62], [13.3, -61], [15.1, -71], [17.8, -87], [19.6, -87]], v: [[0, 104], [4, 107], [6.3, 106], [8.2, 115], [9.4, 114], [11.1, 114], [12.1, 119], [13, 119], [13.8, 107], [15.4, 108], [17.8, 104], [19.6, 104]],
        out: [[0, 28], [2.2, 34], [3.2, 44], [4.2, 34], [6.1, 17], [9.4, 18], [11, 28], [12.3, 38], [13.1, 40], [13.6, 36], [14.3, 42], [15.3, 34], [16.2, 29], [17.3, 29], [18, 17], [19.6, 17]],
        twist: [[0, 0], [2.2, 0], [3.9, 42], [6, 58], [9.6, 58], [11.2, 42], [12.9, 0], [13.3, 0], [15, 42], [17.2, 46], [18, 58], [19.6, 58]], sho: [[0, 0], [6, 0], [6.6, -4], [7.8, -13], [9.5, -13], [11, 0], [19.6, 0]], armL: null, armR: null, shrug: 5, frog: 0.6, chin: 0.2, nod: 0 },
      notes: [{ at: "R.hip", from: 5.7, till: 6.5, say: "crossHip", to: [34, -6] }],
      beats: [{ id: "see", t: 0, still: 1.6, hands: "L", gaze: "b", show: ["gaze"] }, { id: "foot", t: 2.2, still: 4.5, foot: "R" }, { id: "hip", t: 4.6, still: 6.1 }, { id: "over", t: 6.4, still: 8.7, hands: "both" }, { id: "out", t: 9.1, still: 13.4 }, { id: "under", t: 13.5, still: 18.4, hands: "both" }].map((b) => ({ show: ["mass"], ...b })),
      mistakes: {
        square: { dur: 5.4, notes: [{ at: "R.hand", from: 1.9, till: 3, say: "crossShort", to: [44, 22], bad: 1 }], start: { LF: "f1" }, axis: ["LH", "LF"], hinge: { from: 2.8, drag: 0.4 },
          moves: [{ t: 0.8, dur: 1.2, limb: "RH", to: { at: [-10, 217, 11] }, arc: 20 }, { t: 2.8, dur: 0.6, limb: "RF", to: { rel: [8, -72, -4] }, arc: 4 }, { t: 3, dur: 0.9, limb: "RH", to: { rel: [36, -24, 12] }, arc: 10 }],
          keys: { u: [[0, 17], [0.8, 15], [2.2, 13], [5.4, 14]], v: [[0, 104], [0.8, 106], [2.2, 116], [5.4, 114]], out: [[0, 28], [2.2, 30], [5.4, 30]], twist: 0, sho: 0 }, beats: [{ t: 0, show: ["mass"] }, { t: 2.3, show: ["axis", "mass"] }] },
        stuck: { dur: 6.4, notes: [{ at: "L.foot", from: 2.4, say: "crossFeet", to: [-20, 30], bad: 1 }],
          moves: [{ t: 0.8, dur: 1.4, limb: "RH", to: "b", arc: 24 }, { t: 2.8, dur: 0.6, limb: "LH", to: { hold: "a", grip: "open", slip: 7 } }, { t: 3.45, dur: 0.35, limb: "LH", to: { hold: "a", grip: "open", slip: 0.01 } }, { t: 4.3, dur: 0.6, limb: "RH", to: { hold: "b", slip: 8 } }, { t: 4.95, dur: 0.35, limb: "RH", to: { hold: "b", slip: 0.01 } }],
          peel: { L: TUG(2.8), R: TUG(4.3) },
          keys: { u: [[0, 17], [0.8, 7], [2.3, -3], [2.8, -3], [3.4, 6], [3.9, -3], [4.3, -3], [4.9, -11], [5.5, -3], [6.4, -3]], v: [[0, 104], [2.3, 114], [2.8, 114], [3.4, 111], [3.9, 114], [4.3, 114], [4.9, 110], [5.5, 113], [6.4, 113]], out: [[0, 28], [2.3, 28], [2.8, 28], [3.4, 39], [3.9, 29], [4.3, 29], [4.9, 37], [5.5, 30], [6.4, 30]], twist: [[0, 0], [0.8, 0], [2.3, 20], [6.4, 20]], sho: [[0, 0], [0.8, 0], [2.3, -12], [6.4, -12]] }, beats: [{ t: 0, show: ["mass"] }, { t: 2.2, hands: "both", show: ["mass"] }] },
        twist: { dur: 5.2, notes: [{ at: "head", from: 3.6, say: "crossBlind", to: [-34, 16], bad: 1 }], start: { RF: { hold: "f2", ...ACROSS } },
          moves: [{ t: 0.9, dur: 1.5, limb: "RH", to: { at: [-19, 204, 13] }, arc: 24 }],
          keys: { u: [[0, -4], [5.6, -10]], v: [[0, 109], [5.6, 110]], out: [[0, 32], [2.6, 24], [5.6, 24]], twist: [[0, 42], [0.5, 42], [2.2, 66], [3.6, 114], [5.6, 114]], sho: [[0, 0], [0.5, 0], [2, -8], [3.6, 46], [5.6, 46]], nod: 0.3 }, beats: [{ t: 0, show: ["mass"] }] },
      },
    },
  });
  Object.assign(CURES, {
    cross: {
      square: { beat: "over", from: 4.6, to: 8.5, rate: 1.1, ring: [[0, "R.hip"], [6.6, "R.hand"]] },
      stuck: { beat: "foot", from: 2.2, to: 4.6, ring: "R.foot" },
      twist: { beat: "hip", from: 4.4, to: 6.2, ring: "R.hip" },
    },
  });
  Object.assign(WHYS, {
    "holds-cross": [
      { scene: "cross", from: 0.2, to: 1.8, signs: [{ ring: "hold:b" }, { ring: "R.hand", at: 1 }] },
      { scene: "cross", mistake: "square", from: 0.8, to: 4, rate: 1.1, bad: 1, signs: [{ ring: "hold:b", at: 1.9 }, { turn: "R.hip", about: "L.foot", axis: "hinge", by: -62, start: 62, wide: 1.5, at: 3 }] },
      { scene: "cross", from: 2.4, to: 6.1, rate: 1.3, good: 1, signs: [{ ring: "R.hip", at: 5.2 }] },
      { scene: "cross", from: 6.5, to: 8.3, good: 1, hands: "both", signs: [{ way: "R.hand", since: 6.6 }] },
      { scene: "cross", from: 9.2, to: 11.2, good: 1, signs: [{ way: "L.hand", since: 9.3 }] },
    ],
  });
}
})();
lessonPack("cross", {"crossStep":["从左腿前面过去","past the left leg","am linken Bein vorbei"],"crossHip":["右胯碰到墙","right hip touches the wall","rechte Hüfte an der Wand"],"crossShort":["差一截","a hand short","eine Hand zu kurz"],"crossBlind":["看不见点","cannot see the hold","sieht den Griff nicht"],"crossFeet":["脚还在原地","feet still back here","Füße noch am alten Platz"]});
