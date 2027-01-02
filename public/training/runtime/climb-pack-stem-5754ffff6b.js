(() => {
"use strict";
const { CURES, DOWN, PALM, RED, RUB, SCENES, WHYS, arrow, over, ring, turn } = lessonPack.names;
{
  {
    const KNEE = [-0.92, 0.3, -0.15], RUB = (u, v, drop = 25, knee = KNEE) => ({ at: [u, v], rub: 1, turn: 0, drop, knee }), TOE = (hold) => ({ hold, turn: 0, knee: KNEE });
    const PALM = (u, v) => ({ at: [u, v], rub: 1, turn: 150, elbow: [0.3, 0.9, 1] });
    const IDLE = (u, v, off = 1) => ({ at: [u, v, off], turn: 0, drop: 30, knee: KNEE });
    const SHOW = ["force", "print"];
    Object.assign(SCENES, {
      stem: {
        wall: { corner: 76 }, dur: 19, cam: [-80, 10], tall: 280, eye: [0, 129, 40],
        holds: { a: { kind: "jug", u: -36, v: 243 }, b: { kind: "jug", u: 36, v: 240 }, c: { kind: "foot", u: -70, v: 50 }, d: { kind: "foot", u: 70, v: 78 } },
        start: { LH: "a", RH: "b", LF: TOE("c"), RF: IDLE(44, 44, 12) },
        moves: [{ t: 0.5, dur: 1, limb: "RF", to: RUB(70, 54), arc: 8 }, { t: 3.4, dur: 1.2, limb: "RH", to: DOWN, arc: 26 }, { t: 4.6, dur: 1.2, limb: "LH", to: DOWN, arc: 26 },
          { t: 7.5, dur: 0.9, limb: "RH", to: PALM(56, 137), arc: 6 }, { t: 8.8, dur: 0.8, limb: "RF", to: RUB(70, 55, 0), arc: 2.5 }, { t: 9.6, dur: 0.9, limb: "RF", to: RUB(70, 67), arc: 8 }, { t: 12, dur: 0.9, limb: "RF", to: TOE("d"), arc: 8 },
          { t: 12.7, dur: 0.9, limb: "LH", to: PALM(-56, 146), arc: 6 }, { t: 13.1, dur: 0.8, limb: "RH", to: PALM(74, 154), arc: 6 }, { t: 14, dur: 1.1, limb: "LF", to: RUB(-70, 84), arc: 10 }, { t: 15.3, dur: 0.9, limb: "RH", to: DOWN, arc: 8 }, { t: 15.6, dur: 0.9, limb: "LH", to: DOWN, arc: 8 }],
        keys: { u: [[0, -8], [0.5, -9], [2, 0], [7.2, 0], [8.5, -18], [10.3, -18], [11.1, -3], [11.4, -3], [12, -18], [12.9, -15], [14, 20], [15, 20], [16.3, 0], [19, 0]],
          v: [[0, 128], [0.5, 128], [2.3, 139], [12.7, 139], [13.8, 142], [14.8, 150], [15.5, 152], [17, 168], [19, 168]], out: [[0, 46], [0.5, 46], [2.3, 61], [7.2, 61], [8.5, 54], [10.3, 54], [11.1, 60], [11.4, 60], [12, 54], [13, 55], [14, 56], [15, 56], [16.5, 61], [19, 61]], armL: null, armR: null, frog: 0.3, lean: [[0, 4], [0.5, 4], [2.3, 12], [12.8, 12], [14, 16], [15, 16], [16.5, 12], [19, 12]], shake: [[0, 0], [5.8, 0], [6.1, 1], [6.9, 1], [7.2, 0], [19, 0]] },
        beats: [{ id: "press", t: 0, still: 2.9 }, { id: "free", t: 3.2, still: 6.4 }, { id: "palm", t: 7.2, still: 9.3 }, { id: "foot", t: 9.6, still: 11.3 }, { id: "other", t: 12.7, still: 17.8 }].map((b) => ({ ...b, show: SHOW })),
        mistakes: {
          hands: { dur: 6.6, still: 4.3, notes: [{ at: "R.foot", from: 2, till: 4.5, say: "stemIdle", to: [16, -26], bad: 1 }], moves: [{ t: 0.5, dur: 1, limb: "RF", to: IDLE(50, 62), arc: 6 }, { t: 1.1, dur: 0.8, limb: "LF", to: IDLE(-50, 66), arc: 6 }, { t: 2.9, dur: 0.9, limb: "RF", to: IDLE(46, 46), arc: 3 }, { t: 3.3, dur: 0.9, limb: "LF", to: IDLE(-46, 50), arc: 3 }, { t: 4.6, dur: 0.6, limb: "RH", to: { rel: [14, -34, 12] }, arc: 12 }, { t: 4.7, dur: 0.7, limb: "RF", to: IDLE(40, 38, 12), arc: 2 }, { t: 4.8, dur: 0.7, limb: "LF", to: IDLE(-50, 33, 12), arc: 2 }],
            keys: { u: [[0, -6], [0.5, -6], [2, 0], [4.6, 0], [5.5, -14], [6.6, -13]], v: [[0, 118], [0.8, 118], [2.2, 148], [3, 148], [4.4, 130], [4.7, 128], [5.4, 116], [6.6, 117]], out: [[0, 38], [4.6, 37], [6.6, 37]], lean: 2, shake: 0 }, beats: [{ t: 0, show: SHOW }] },
          low: { dur: 5, smudge: 1, notes: [{ at: "R.foot", from: 1, till: 2, say: "stemNear", to: [30, 6], bad: 1 }], start: { LF: RUB(-28, 46, 25, null), RF: { rel: [4, -66, 10] } }, moves: [{ t: 0.4, dur: 0.9, limb: "RF", to: RUB(28, 46, 25, null), arc: 8 }, { t: 1.9, dur: 1, limb: "RH", to: { rel: [10, -40, 10] }, arc: 34 }, { t: 2.1, dur: 0.6, limb: "RF", to: { floor: [-47, 20], turn: 45 }, arc: 0 }, { t: 2.14, dur: 0.6, limb: "LF", to: { floor: [-47, -20], turn: 45 }, arc: 0 }, { t: 2.2, dur: 0.8, limb: "LH", to: { rel: [16, -30, 16] }, arc: 14 }, { t: 3.6, dur: 0.8, limb: "RH", to: DOWN }, { t: 3.6, dur: 0.8, limb: "LH", to: DOWN }],
            keys: { u: 0, v: [[0, 118], [2.1, 118], [2.4, 106], [2.7, 91], [3.1, 86], [4, 91], [5, 91.5]], out: [[0, 40], [2.1, 41], [2.8, 58], [3.1, 62], [5, 55]], lean: [[0, 4], [2.1, 4], [2.9, 16], [4, 6], [5, 5]], shake: 0 }, beats: [{ t: 0, show: ["print"] }],
            over: (cam, S) => (S.t < 2.16 ? "" : [["L", -46], ["R", 46]].map(([k, u]) => { const low = Math.min(40, Math.max(9, S.P[k].toe.y)); return low > 36 ? "" : arrow(cam.p(S.w.at(u, 48, 0)), cam.p(S.w.at(u, low, 0)), RED, 4.6); }).join("")) },
          split: { dur: 6.6, notes: [{ at: "R.foot", from: 2.5, say: "stemStuck", to: [-34, -30], bad: 1 }], tall: 312, holds: { e: { kind: "foot", u: -113, v: 76 } }, start: { LH: PALM(-52, 124), RH: PALM(52, 124), RF: RUB(62, 54) }, moves: [{ t: 0.4, dur: 0.9, limb: "RF", to: RUB(108, 80), arc: 8 }, { t: 1.3, dur: 0.9, limb: "LF", to: TOE("e"), arc: 8 }, { t: 0.9, dur: 0.7, limb: "RH", to: PALM(88, 166), arc: 6 }, { t: 1.9, dur: 0.7, limb: "LH", to: PALM(-88, 166), arc: 6 }, { t: 3.1, dur: 0.5, limb: "RF", to: RUB(106, 85, 0), arc: 6 }, { t: 3.6, dur: 0.4, limb: "RF", to: RUB(108, 76), arc: 4 }, { t: 4.7, dur: 0.5, limb: "RF", to: RUB(106, 81, 0), arc: 6 }, { t: 5.2, dur: 0.4, limb: "RF", to: RUB(109, 72), arc: 4 }],
            keys: { u: [[0, -6], [1.2, -6], [2.4, 0], [3.1, -4], [3.6, 5], [4.1, 1], [4.7, -3], [5.2, 6], [5.8, 2], [6.6, 2]], v: [[0, 128], [1.2, 140], [2.4, 158], [3.1, 158], [3.8, 150], [4.7, 152], [5.4, 144], [6.6, 145]], out: [[0, 50], [2.4, 87], [6.6, 87]], lean: 10, shake: 0 }, beats: [{ t: 0, show: SHOW }] },
        },
      },
    });
  }
  {
    const KNEE = [-0.92, 0.3, -0.15], TOE = (hold) => ({ hold, turn: 0, knee: KNEE }), RUB = (u, v, knee = KNEE) => ({ at: [u, v], rub: 1, turn: 0, drop: 25, knee }), PALM = (u, v) => ({ at: [u, v], rub: 1, turn: 150, elbow: [0.3, 0.9, 1] });
    Object.assign(CURES, {
      stem: {
        hands: { beat: "press", from: 0.5, to: 3, ring: [[0, "feet"], [2.1, "hands"]] },
        low: { ring: "feet", make: { dur: 5.2, smudge: 0, notes: [], over: null, start: { LF: RUB(-28, 46, null), RF: RUB(28, 46, null) }, moves: [{ t: 0.4, dur: 0.9, limb: "LF", to: { hold: "c", turn: 0 }, arc: 8 }, { t: 1.5, dur: 0.9, limb: "RF", to: RUB(70, 54, null), arc: 8 }, { t: 3.3, dur: 1.2, limb: "RH", to: DOWN, arc: 26 }],
          keys: { u: [[0, 0], [0.4, 0], [1.4, -4], [2.6, 0], [5.2, 0]], v: [[0, 118], [1.5, 120], [2.8, 134], [5.2, 134]], out: [[0, 40], [1.5, 42], [2.8, 58], [5.2, 58]], lean: [[0, 4], [1.5, 4], [2.8, 12], [5.2, 12]], shake: 0 }, beats: [{ t: 0, show: ["print"] }, { t: 2.45, show: ["force", "print"] }] } },
        split: { ring: [[0, "R.foot"], [1.9, "feet"]], make: { dur: 5, tall: 312, notes: [], holds: { e: { kind: "foot", u: -113, v: 76 } }, start: { LH: PALM(-88, 166), RH: PALM(88, 166), LF: TOE("e"), RF: RUB(108, 78) }, moves: [{ t: 0.5, dur: 0.9, limb: "RF", to: TOE("d"), arc: 6 }, { t: 1.5, dur: 0.7, limb: "RH", to: PALM(64, 138), arc: 6 }, { t: 2.1, dur: 0.9, limb: "LF", to: RUB(-70, 74), arc: 8 }, { t: 3.1, dur: 0.8, limb: "LH", to: PALM(-62, 138), arc: 6 }],
          keys: { u: [[0, 0], [0.5, -4], [1.4, 0], [2.1, 10], [3, 8], [3.8, 0], [5, 0]], v: [[0, 158], [0.5, 158], [3.2, 150], [5, 150]], out: [[0, 87], [0.5, 85], [3, 62], [5, 62]], lean: 10, shake: 0 }, beats: [{ t: 0, show: ["force", "print"] }] } },
      },
    });
  }
  Object.assign(WHYS, {
    "balance-stem": [
      { scene: "stem", mistake: "hands", from: 0, to: 0.9, signs: [{ ring: ["hold:a", "hold:b"] }] },
      { to: 4.9, rate: 1.5, bad: 1, signs: [{ ring: "hands", at: 2 }] },
      { scene: "stem", from: 0.8, to: 2.8, good: 1, show: ["force"], signs: [{ ring: "feet", at: 1.7 }] },
      { from: 3.3, to: 4.6, good: 1, show: ["force"], signs: [{ ring: "R.hand", at: 4.3 }] },
      { from: 8.6, to: 12.9, rate: 1.6, good: 1, show: ["force"], signs: [{ ring: "R.hand" }, { way: "R.foot", since: 9.6 }] },
    ],
  });
}
})();
lessonPack("stem", {"stemIdle":["脚只是搭着","feet only dangling","Füße hängen nur"],"stemNear":["太低，又太近","too low, too close","zu tief, zu eng"],"stemStuck":["叉得太开，|哪只都抬不起来","too wide:|neither foot lifts","zu weit:|kein Fuß geht hoch"]});
