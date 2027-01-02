(() => {
"use strict";
const { CURES, INK, LIME, SCENES, WHYS, arrow, clamp01, ease, line2, over, ring, turn } = lessonPack.names;
{
  const SIDE_BY = 6.8, NEAR_BY = [3.4, 2.6];
  const PEEL_AT = 15.1, PEEL_EACH = 0.55, OFF_ONE = [0, 1, 2, 3].map((i) => [[0, 0], [PEEL_AT + PEEL_EACH * i, 0], [PEEL_AT + PEEL_EACH * i + 0.26, 1], [17.9, 1], [18.3, 0], [20, 0]]), ON_ONE = [0, 1, 2, 3].map((i) => [[0, 0], [14, 0], [14.4, 1], [PEEL_AT + PEEL_EACH * i + 0.24, 1], [PEEL_AT + PEEL_EACH * i + 0.5, 0], [20, 0]]);
  const freeHalf = (from, till) => (cam, S) => {
    const g = Math.min(ease(clamp01((S.t - from) / 0.35)), ease(clamp01((till - S.t) / 0.3))); if (g <= 0) return "";
    const h = S.holds.m, ps = [...Array(25)].map((_, i) => { const a = (i / 24) * 2 * Math.PI; return cam.p(h.at(-7.6 / h.big + 7.4 * Math.cos(a), 1 + 8.6 * Math.sin(a), h.k.deep)); });
    return `<g opacity="${g.toFixed(2)}">${line2(ps, INK, 5.4)}${line2(ps, LIME, 3, 'stroke-dasharray="7 4.5"')}</g>`;
  };
  Object.assign(SCENES, {
    match: {
      wall: 6, dur: 20, cam: [-72, 5], tall: 240, eye: [[0, -2, 138, 24], [3.4, 4, 138, 24], [6.6, 24, 138, 24], [9.8, 30, 138, 24], [13.8, 62, 138, 24], [17.5, 66, 138, 24], [18.9, 80, 138, 24], [20, 80, 138, 24]], panels: [[-150, 330]],
      lens: { at: [[0, "m"], [12.4, "m"], [13.6, "s"]], eye: [[0, -90, 18], [12.4, -90, 18], [13.6, -60, 30], [20, -60, 30]], span: [[0, 32], [12.4, 32], [13.6, 20], [20, 20]], off: [0, -2, 4] },
      holds: { a: { kind: "jug", u: -32, v: 202 }, b: { kind: "jug", u: -5, v: 212 }, m: { kind: "jug", u: 28, v: 212, size: 1.36 }, s: { kind: "edge", u: 72, v: 210, like: { w: 13, d: 6, deep: 4 } }, e: { kind: "jug", u: 108, v: 216, size: 1.1 },
        c: { kind: "foot", u: -30, v: 46 }, d: { kind: "foot", u: -2, v: 42 }, f: { kind: "foot", u: 14, v: 46 }, g: { kind: "foot", u: 41, v: 42 }, i: { kind: "foot", u: 58, v: 46 }, j: { kind: "foot", u: 86, v: 42 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 1.1, dur: 1, limb: "RH", to: { hold: "m", du: SIDE_BY }, arc: 13 },
        { t: 3.7, dur: 0.9, limb: "RF", to: "g", arc: 10 }, { t: 5.3, dur: 0.9, limb: "LF", to: "f", arc: 10 },
        { t: 7.1, dur: 1, limb: "LH", to: { hold: "m", du: -SIDE_BY }, arc: 13 },
        { t: 10, dur: 1, limb: "RH", to: { hold: "s", du: NEAR_BY[1], grip: "open" }, arc: 13 },
        { t: 11.6, dur: 0.9, limb: "RF", to: "j", arc: 10 }, { t: 12.9, dur: 0.9, limb: "LF", to: "i", arc: 10 },
        { t: 14, dur: 1, limb: "LH", to: { hold: "s", du: -NEAR_BY[0], grip: "open" }, arc: 13 },
        { t: 17.7, dur: 1, limb: "RH", to: "e", arc: 13 }],
      peel: { R: OFF_ONE, L: ON_ONE },
      keys: { u: [[0, -17], [1, -20], [2.2, -9], [3.6, -19], [4.3, -8], [5.4, 17], [6.5, 26], [7, 26], [8.2, 29], [9, 29], [9.9, 20], [11, 36], [11.5, 27], [12.2, 39], [13.1, 62], [14, 70], [15, 72], [16.4, 72], [17.6, 64], [18.8, 82], [20, 84]],
        v: [[0, 102], [1, 101], [2, 105], [3.6, 101], [5, 103], [6.6, 101], [8.2, 104], [9.9, 101], [11, 105], [11.6, 102], [13, 103], [15, 104], [17.6, 101], [18.8, 106], [20, 106]], out: 25, armL: null, armR: null, shrug: 4, frog: 0.7, chin: 0.2, nod: 0 },
      over: freeHalf(2, 7.5),
      beats: [{ id: "room", t: 0, still: 2.8, hands: "both" }, { id: "feet", t: 3.5, still: 6.7 }, { id: "join", t: 6.9, still: 8.8, hands: "both" }, { id: "go", t: 9.1, still: 10.6, hands: "both" }, { id: "peel", t: 13.8, still: 16.18, hands: "both" }].map((b, i) => ({ ...b, show: [["marks"], ["marks", "mass"], ["force", "mass"], ["force", "mass"], ["force", "mass"]][i] })),
      marks: [{ hold: "m", side: "L", kind: "foot", from: 2.2, till: 7.3, at: [-7.6, 0] }],
      mistakes: {
        greedy: { dur: 6, still: 3.6, notes: [{ at: "L.hand", from: 3.15, till: 4.15, say: "matchTwo", to: [-26, 20], bad: 1 }], start: { LF: "d", RF: "g" }, over: null, marks: [], peel: { L: [[[0, 0], [4, 0], [4.35, 1], [6, 1]], [[0, 0], [3.7, 0], [4.05, 1], [6, 1]], [[0, 0], [2.2, 0], [2.6, 1], [6, 1]], [[0, 0], [2.2, 0], [2.6, 1], [6, 1]]] }, lens: { at: "m", eye: [-90, 18], span: 32 }, eye: [8, 138, 24],
          moves: [{ t: 0.6, dur: 1, limb: "RH", to: { hold: "m", du: 0 }, arc: 13 }, { t: 2.2, dur: 0.9, limb: "LH", to: { hold: "m", du: -10 }, arc: 13 }, { t: 4.2, dur: 0.5, limb: "LH", to: { rel: [16, -26, 20] }, arc: 12 }],
          keys: { u: [[0, 7], [0.5, 5], [1.8, 18], [3.1, 23], [4.2, 13], [4.9, 30], [6, 27]], v: [[0, 103], [3.1, 104], [4.2, 98], [5, 95], [6, 97]], out: [[0, 25], [4.2, 26], [4.9, 42], [6, 36]], chin: [[0, 0.2], [4.2, 0.2], [5, 0], [6, 0.1]] }, beats: [{ t: 0, hands: "both", show: ["force", "mass"] }] },
        swing: { dur: 4.8, holds: { c: { kind: "foot", u: -30, v: 32 }, d: { kind: "foot", u: -2, v: 27 } }, notes: [{ at: "pel", from: 0.2, till: 1.5, say: "matchHips", to: [-30, -30], bad: 1 }], start: { RH: { hold: "m", du: SIDE_BY }, RF: { hold: "d", turn: 60 } }, over: null, marks: [], peel: null, lens: null, eye: [6, 136, 34], axis: ["RH", "RF"], hinge: { from: 1.35, drag: 5 },
          moves: [{ t: 1, dur: 0.9, limb: "LH", to: { rel: [18, -12, 22] }, arc: 12 }, { t: 1.35, dur: 0.6, limb: "LF", to: { rel: [8, -64, 12] }, arc: 10 }],
          keys: { u: -12, v: 118 }, beats: [{ t: 0, show: ["axis", "mass"] }] },
        edge: { dur: 5.6, still: 2.6, notes: [{ at: "R.hand", from: 1.8, till: 3.1, say: "matchTwo", to: [22, -24], bad: 1 }], over: null, marks: [], peel: { R: [[[0, 0], [3, 0], [3.35, 1], [5.6, 1]], [[0, 0], [2.7, 0], [3.05, 1], [5.6, 1]], [[0, 0], [0.7, 0], [1.1, 1], [5.6, 1]], [[0, 0], [0.7, 0], [1.1, 1], [5.6, 1]]] }, lens: { at: "m", eye: [-90, 18], span: 32 }, eye: [0, 138, 24],
          moves: [{ t: 0.7, dur: 1, limb: "RH", to: { hold: "m", du: 10.4 }, arc: 13 }, { t: 3.2, dur: 0.5, limb: "RH", to: { rel: [16, -26, 20] }, arc: 12 }],
          keys: { u: [[0, -17], [0.6, -20], [1.8, -8], [3.2, 2], [4, -28], [5.6, -24]], v: [[0, 102], [1.8, 105], [3.2, 101], [4, 95], [5.6, 97]], out: [[0, 25], [3.2, 26], [3.9, 42], [5.6, 35]], chin: [[0, 0.2], [3.2, 0.2], [4, 0], [5.6, 0.1]] }, beats: [{ t: 0, hands: "both", show: ["force", "mass"] }] },
      },
    },
  });
  Object.assign(CURES, {
    match: {
      greedy: { ring: [[0, "R.hand"], [2, "L.hand"]], make: { dur: 4.2, start: { LF: "d", RF: "g" }, over: null, marks: [], peel: null, lens: { at: "m", eye: [-90, 18], span: 32 }, eye: [8, 138, 24], moves: [{ t: 0.4, dur: 1, limb: "RH", to: { hold: "m", du: 6.8 }, arc: 13 }, { t: 2, dur: 1, limb: "LH", to: { hold: "m", du: -6.8 }, arc: 13 }],
        keys: { u: [[0, 7], [0.3, 5], [1.6, 18], [3, 28], [4.2, 28]], v: [[0, 103], [4.2, 104]], out: 25 }, beats: [{ t: 0, hands: "both", show: ["force", "mass"] }] } },
      swing: { beat: "feet", from: 3.6, to: 8.4, rate: 1.3, ring: [[0, "feet"], [5.6, "pel"], [7.1, "L.hand"]] },
      edge: { beat: "room", from: 1, to: 2.8, ring: "R.hand" },
    },
  });
  Object.assign(WHYS, {
    "holds-match": [
      { scene: "match", from: 1, to: 2.8, signs: [{ ring: "hold:s", at: 2.1 }] },
      { scene: "match", mistake: "greedy", from: 1, to: 4.9, rate: 1.3, bad: 1, hands: "both", signs: [{ ring: "R.hand", at: 1.6 }, { ring: "L.hand", at: 3.1 }] },
      { scene: "match", from: 1.1, to: 2.8, good: 1, hands: "both", signs: [{ arrow: { at: [21, 215, 9] }, to: "down", into: 1, long: 26, skip: 8, at: 2.1 }] },
      { from: 7, to: 8.8, good: 1, hands: "both", signs: [{ ring: "L.hand", at: 8 }] },
      { from: 9.6, to: 11.2, good: 1, hands: "both", signs: [{ ring: "R.hand", at: 10.7 }] },
    ],
  });
}
})();
lessonPack("match", {"matchTwo":["只搭上|两根手指","Only two|fingers hold","Nur zwei|Finger halten"],"matchHips":["脚和胯|还在左边","Feet and hips|still on the left","Füße und Hüfte|noch links"]});
