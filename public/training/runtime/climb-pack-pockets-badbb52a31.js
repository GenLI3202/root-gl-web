(() => {
"use strict";
const { CURES, GRIPS, SCENES, WHYS, arrow, ring } = lessonPack.names;
{
  GRIPS.pocketTwist = { ...GRIPS.pocket2, tilt: 26 };
  const HOLE = { cut: 16, grip: 40 }, WAVE = [[0, 0], [9.4, 0], [9.65, 0.4], [9.95, 0], [10.2, 0.3], [10.5, 0], [19.4, 0]];
  Object.assign(SCENES, {
    pockets: {
      wall: 5, dur: 19.4, cam: [-60, 4], tall: 236, eye: [12, 143, 24], read: "hands", panels: [[-150, 330]],
      lens: { arrow: 0.66, round: [[0, -1.2], [7.5, -1.2], [8.3, -2.4], [9.1, -5], [19.4, -5]], tall: [[0, 23], [4.4, 23], [6, 21], [7.5, 21], [9.1, 19], [19.4, 19]] },
      holds: { a: { kind: "jug", u: -15, v: 203 }, b: { kind: "jug", u: 30, v: 172 }, p: { kind: "pocket", grip: "pocket3", u: 12, v: 230, size: 1.35, like: { ...HOLE, deep: 6 } }, q: { kind: "pocket", u: 39, v: 217, size: 1.1, like: { ...HOLE, deep: 7 } }, c: { kind: "foot", u: -18, v: 46 }, d: { kind: "foot", u: 18, v: 40 }, e: { kind: "foot", u: 26, v: 68, size: 1.3 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 1.5, dur: 0.9, limb: "RH", to: { hold: "p", slip: 1.7 }, arc: 12 }, { t: 2.5, dur: 0.5, limb: "RH", to: { hold: "p", slip: -1.4 } }, { t: 5.1, dur: 0.9, limb: "RH", to: { hold: "q", grip: "pocket2", slip: -1 }, arc: 12 }, { t: 14.5, dur: 1, limb: "RF", to: "e", arc: 12 }],
      keys: { u: [[0, 0], [0.4, 0], [1.4, -8], [2.6, -6], [3.6, 2], [4.2, 2], [5.1, -4], [6.3, 2], [7.3, 8], [10.6, 8], [12.6, 25], [13.4, 25], [14.5, 5], [15.3, 5], [17, 22], [19.4, 22]],
        v: [[0, 96], [0.4, 96], [1.5, 114], [2.6, 114], [3.8, 104], [4.2, 104], [5.1, 112], [6.3, 112], [7.3, 108], [10.6, 108], [12.6, 87], [13.4, 87], [14.5, 100], [15.3, 105], [17, 113], [19.4, 113]],
        out: [[0, 27], [10.6, 26], [12.6, 34], [13.4, 34], [15.3, 25], [17, 13], [19.4, 13]], lean: [[0, 0], [15.3, 0], [17, 5], [19.4, 5]], armL: null, armR: null, shrug: 3, frog: [[0, 0.7], [14, 0.7], [16.5, 1], [19.4, 1]], chin: [[0, 0.1], [0.4, 0.3], [5.6, 0.3], [7, 0.15], [19.4, 0.15]], nod: [[0, 0], [1, 0.1], [5, 0.15], [7, 0.2], [19.4, 0.2]] },
      peel: { R: [WAVE, 0, 0, WAVE] },
      beats: [{ id: "three", t: 0, still: 3.7, hands: 1 }, { id: "two", t: 4.2, still: 7.1, hands: 1 }, { id: "level", t: 7.5, still: 9.3, hands: 1 }, { id: "line", t: 10.6, still: 13, hands: 1 }, { id: "easy", t: 13.5, still: 18 }].map((b) => ({ ...b, show: ["force"] })),
      mistakes: {
        fist: { dur: 5.2, lens: { arrow: 0.66, round: -5, tall: 19 }, peel: null, sting: 2.8, start: { RH: { hold: "q", grip: "pocket2", slip: -1 } }, moves: [{ t: 1, dur: 0.9, limb: "RH", to: { hold: "q", grip: "pocketFist", slip: -1 } }], keys: { u: [[0, 8], [0.6, 8], [2.4, 24], [5.2, 24]], v: [[0, 108], [0.6, 108], [2.4, 88], [5.2, 88]], out: [[0, 20], [0.6, 20], [2.4, 34], [5.2, 34]] }, beats: [{ t: 0, hands: 1, show: ["force"] }] },
        twist: { dur: 5.6, still: 3.3, lens: { arrow: 0.66, round: -0.6, tall: 22 }, peel: null, ache: 2.5, tug: [1.6, 3.7], start: { RH: { hold: "q", grip: "pocket2", slip: -1 } }, moves: [{ t: 1, dur: 1.4, limb: "RH", to: { hold: "q", grip: "pocketTwist", slip: -1 } }, { t: 3.7, dur: 0.5, limb: "RH", to: { rel: [14, -30, 18] }, arc: 12 }], keys: { u: [[0, 8], [0.6, 8], [2.4, -22], [3.6, -24], [4.5, -30], [5.6, -28]], v: [[0, 108], [0.6, 108], [2.4, 106], [3.6, 106], [4.5, 100], [5.6, 100]], out: [[0, 26], [2.4, 32], [5.6, 32]] }, beats: [{ t: 0, hands: 1, show: ["force"] }] },
        mono: { dur: 5.8, still: 3.6, lens: { arrow: 0.66, round: [[0, -1.2], [1.7, -1.2], [2.6, -5], [5.8, -5]], tall: [[0, 23], [0.7, 23], [1.6, 20], [5.8, 20]] }, peel: null, sting: 3, holds: { q: { kind: "pocket", u: 39, v: 217, like: { w: 9.5, d: 9.5, deep: 8, ...HOLE } } }, moves: [{ t: 0.7, dur: 0.9, limb: "RH", to: { hold: "q", grip: "pocket1", slip: -1 }, arc: 12 }, { t: 4, dur: 0.6, limb: "RH", to: { rel: [14, -30, 18] }, arc: 12 }], keys: { u: [[0, 2], [0.7, 0], [3, 22], [3.9, 22], [5, 2], [5.8, 2]], v: [[0, 104], [0.7, 110], [1.6, 110], [3, 92], [3.9, 92], [5, 98], [5.8, 98]], out: [[0, 26], [3, 33], [5.8, 32]] }, beats: [{ t: 0, hands: 1, show: ["force"] }] },
      },
    },
  });
  Object.assign(CURES, {
    pockets: {
      fist: { beat: "level", from: 7.9, to: 10.5, ring: "R.hand" },
      twist: { beat: "line", from: 10.6, to: 12.8, ring: [[0, "pel"], [12, ["pel", "R.hand"]]] },
      mono: { beat: "three", from: 1.3, to: 3.7, ring: [[0, "hold:p"], [3, "R.hand"]] },
    },
  });
  Object.assign(WHYS, {
    "holds-pockets": [
      { scene: "pockets", from: 5, to: 6.8, hands: "R", signs: [{ ring: "hold:q" }] },
      { scene: "pockets", mistake: "fist", from: 0.6, to: 2.4, bad: 1, hands: "R", signs: [{ ring: "R.hand", at: 1.4 }] },
      { to: 4, bad: 1, hands: "R", signs: [{ ring: "R.hand" }] },
      { scene: "pockets", from: 7.6, to: 10.4, good: 1, hands: "R", signs: [{ ring: "R.hand", at: 9 }] },
      { to: 12.9, good: 1, hands: "R", signs: [{ arrow: "pel", to: "down", long: 40, skip: 20 }, { arrow: "R.hand", to: "down", long: 44, skip: 8, at: 12.2 }] },
    ],
  });
}
})();
lessonPack("pockets", {"hand-pocket3":["三根手指都进去","Three fingers in","Drei Finger drin"],"hand-pocket2":["中指和无名指","Middle and ring finger","Mittel- und Ringfinger"],"hand-pocketFist":["外面的攥成拳","The others balled up","Die anderen zur Faust"],"hand-pocketTwist":["手在洞里别住","Twisted in the hole","Im Loch verdreht"],"hand-pocket1":["只有一根手指","One finger only","Nur ein Finger"]});
