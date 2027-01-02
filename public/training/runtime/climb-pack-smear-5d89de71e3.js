(() => {
"use strict";
const { CURES, RED, SCENES, UP, WHYS, add, arrow, clamp01, ease, gap, mul, over, ring, turn } = lessonPack.names;
{
  const LEAN = 28, BARE = { r1: [20, 50], l1: [-11, 63] };
  const onBare = (at, low = 22, say) => ({ at: BARE[at] || at, rub: 1, turn: 12, drop: LEAN + low, say });
  const SLIDE = 21, downWood = (cam, S) => {
    const c = S.C.at.find((x) => x.limb === "RF" && x.rub), on = S.t >= 1 && S.t < 3.4; if (!on) return "";
    const p = c ? c.p : S.P.R.toe, l = 14 + 26 * ease(clamp01((S.t - 1) / 1.2));
    return arrow(cam.p(add(p, mul(UP, -4))), cam.p(add(p, mul(UP, -l))), RED, 5.6);
  };
  Object.assign(SCENES, {
    smear: {
      wall: -LEAN, dur: 16, cam: [-21, 6], tall: 250, eye: [14, 136, -28], panels: [],
      holds: { a: { kind: "edge", u: -19, v: 196 }, b: { kind: "edge", u: 21, v: 202 }, c: { kind: "foot", u: -13, v: 36, size: 0.9 }, e: { kind: "foot", u: 19, v: 83, size: 0.9 }, spot: { kind: "foot", u: BARE.r1[0], v: BARE.r1[1], size: 0.01, tone: "plain" } },
      start: { LH: "a", RH: "b", LF: "c", RF: { at: [22, 64, 12], turn: 14, drop: 20 } },
      moves: [{ t: 2.4, dur: 0.9, limb: "RF", to: onBare("r1", 0), arc: 7 }, { t: 4.6, dur: 1, limb: "RF", to: onBare("r1") }, { t: 9.8, dur: 0.9, limb: "LF", to: onBare("l1"), arc: 9 }, { t: 12.6, dur: 1, limb: "RF", to: "e", arc: 9 }],
      keys: { u: [[0, -7], [3.4, -7], [5.6, -3], [6.6, -2], [8.2, 12], [9.7, 15], [11, 3], [12.2, -7], [13.4, -7], [14.8, 4], [16, 4]], v: [[0, 112], [6.6, 112], [8.2, 112], [9.8, 113], [11.4, 121], [12.6, 124], [14, 128], [15.2, 133], [16, 133]], out: [[0, 27], [6.6, 27], [8.4, 62], [16, 62]], lean: [[0, 0], [6.6, 0], [8.4, 6], [16, 6]], armL: null, armR: null, shrug: 4, frog: 0.3,
        chin: [[0, -0.6], [6.4, -0.6], [8.4, -0.3], [14.2, -0.3], [15.6, 0.1]], nod: [[0, 0.35], [6.4, 0.35], [8.4, 0.1], [9.8, -0.2], [11.2, -0.1], [12.4, 0.3], [14, 0.2], [15.6, 0]] },
      beats: [{ id: "spot", t: 0, still: 1.6, gaze: "spot", show: ["gaze"] }, { id: "place", t: 2.3, still: 4, foot: "R" }, { id: "heel", t: 4.4, still: 6.2, foot: "R" }, { id: "hips", t: 6.6, still: 9.2, foot: "R", show: ["print", "force", "mass", "gap"] }, { id: "step", t: 9.7, still: 15.3 }].map((b) => ({ show: ["print", "force", "mass"], ...b })),
      mistakes: {
        hug: { dur: 5.4, holds: { spot: null }, over: downWood, start: { RF: onBare("r1", 10) }, moves: [{ t: 1.7, dur: 0.8, limb: "LF", to: { at: [-12, 54, 9], turn: 14, drop: 6 }, arc: 3 }, { t: 2.5, dur: 0.75, limb: "RF", to: onBare([BARE.r1[0], BARE.r1[1] - SLIDE], 0, "smearSlid"), arc: 0 }, { t: 2.9, dur: 0.7, limb: "LF", to: "c", arc: 3 }],
          keys: { u: [[0, -2], [1.6, 10], [2.6, 10], [3.8, -2], [5.4, -3]], v: [[0, 110], [1.5, 112], [2.5, 114], [3.3, 97], [3.9, 99], [5.4, 99]], out: [[0, 24], [1.3, 14], [5.4, 14]], lean: 0, chin: [[0, -0.3], [2.5, -0.3], [3.2, -0.8], [5.4, -0.8]], nod: [[0, 0.2], [5.4, 0.3]] }, beats: [{ t: 0, foot: "R", show: ["print", "mass", "gap"] }] },
        tiptoe: { dur: 5.6, holds: { spot: null }, start: { RF: onBare("r1", -24, "smearTip") }, moves: [{ t: 1.6, dur: 0.9, limb: "RH", to: { at: [16, 217, 8] }, arc: 9 }, { t: 2.75, dur: 0.5, limb: "RF", to: { rel: [15, -74, 14], say: "smearOff" }, arc: 9 }, { t: 3, dur: 0.6, limb: "RH", to: "b", arc: 8 }],
          keys: { u: [[0, -2], [1.4, 9], [2.7, 11], [3.6, -4], [5.6, -6]], v: [[0, 110], [1.4, 112], [2.6, 126], [3.5, 108], [4.2, 111], [5.6, 111]], out: [[0, 26], [1.4, 34], [2.7, 28], [3.6, 34], [5.6, 30]], lean: 0, chin: [[0, -0.2], [1.4, 0.3], [2.7, 0.3], [3.5, -0.6], [5.6, -0.6]], nod: 0.2 }, beats: [{ t: 0, foot: "R", show: ["print", "force", "mass"] }] },
        sit: { dur: 6, eye: [8, 136, -6], holds: { spot: null }, start: { LF: onBare("l1"), RF: "e" }, moves: [["LF", -12, 92], ["RF", 14, 110], ["LF", -12, 122], ["RF", 15, 121]].map(([limb, u, v], i) => ({ t: 0.5 + 0.85 * i, dur: 0.75, limb, to: onBare([u, v]), arc: 9 })),
          keys: { u: [[0, 1], [0.6, 7], [1.2, 2], [1.5, -5], [2, -2], [2.3, 5], [3, 1], [3.2, -4], [3.9, 1], [6, 1]], v: [[0, 132], [0.5, 132], [3.2, 130], [4.2, 128], [6, 126]], out: [[0, 62], [0.5, 62], [2, 74], [4, 85], [6, 86]], lean: 6, chin: -0.1, nod: 0 }, beats: [{ t: 0, show: ["print", "force", "mass"] }] },
      },
    },
  });
  Object.assign(CURES, {
    smear: {
      hug: { beat: "hips", from: 6.4, to: 9.2, ring: "pel" },
      tiptoe: { beat: "heel", from: 4.3, to: 6.2, ring: "R.foot" },
      sit: { beat: "step", from: 12.4, to: 15.6, ring: "pel" },
    },
  });
  Object.assign(WHYS, {
    "balance-smear": [
      { scene: "smear", make: { moves: [], holds: { e: null } }, from: 0.2, to: 1.9, signs: [{ ring: "hold:c" }, { arrow: { at: [44, 54, 0] }, to: { at: [44, 142, 0] }, at: 0.9 }] },
      { scene: "smear", mistake: "hug", from: 0.3, to: 1.7, signs: [{ ring: "pel" }] },
      { to: 3.6, bad: 1, signs: [{ way: "R.foot", since: 2.5, at: 2.5 }] },
      { scene: "smear", from: 4.4, to: 6, good: 1, near: ["R.foot", 80], show: ["print"], signs: [{ arrow: { by: "R.heel", off: [0, 22, 1] }, to: "down", long: 15, skip: 0 }] },
      { from: 6.5, to: 11.8, rate: 1.7, good: 1, signs: [{ way: "pel", since: 6.5, at: 7.4 }] },
    ],
  });
}
})();
lessonPack("smear", {"smearTip":["只有鞋尖碰着","Only the tip touches","Nur die Spitze berührt"],"smearOff":["脚掉下来了","The foot is off","Der Fuß ist weg"],"smearSlid":["顺着墙滑下去","Sliding down the wall","Rutscht die Wand hinab"]});
