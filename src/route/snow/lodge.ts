/**
 * The hut on the summit: the front one walks up to, the room behind it with everything the first
 * four lessons are about, and the back doors that open onto the run. The front door is at the
 * origin, the room runs toward −z.
 */
import { Group } from "three";
import type { Inks } from "../ink";
import { Kit, oval, rect, roundRect, smooth } from "../kit";
import type { Ink, P2, P3 } from "../kit";
import { DECK } from "./land";

const OPEN = 1.8;
const HIGH = 2.45;
const ROOM = 2.15;
const CEILING = 2.9;
const BACK = -7.8;
const EXIT = 0.85;
const EXIT_HIGH = 2.12;
const FACE = 3.4;

/** where the things of the first lessons hang, for the signs and the eye */
export const SPOTS = {
  plaque: [0, 2.93, 0.34],
  notice: [ROOM - 0.1, 1.62, -2.7],
  gear: [-ROOM + 0.62, 0.36, -2.75],
  protection: [-ROOM + 0.2, 0.92, -4.5],
  rules: [ROOM - 0.1, 0.98, -5.1],
  emergency: [1.42, 0.95, BACK + 0.12],
  gate: [0, 2.56, BACK + 0.16],
} as const satisfies Record<string, P3>;
export const PLAQUE = 2.5;
export const PENNANT = 2.1;

export interface Lodge {
  group: Group;
  /** the back doors: 0 ajar, 1 wide open */
  open(share: number): void;
}

export function makeLodge(inks: Inks): Lodge {
  const group = new Group();
  const kit = new Kit(inks);
  front(kit);
  room(kit);
  gear(kit);
  protection(kit);
  notices(kit);
  stove(kit);
  racks(kit);
  firstAid(kit);
  deck(kit);
  group.add(kit.build());

  const leaves = ([-1, 1] as const).map((s) => {
    const leaf = new Kit(inks);
    leaf.at([0, 0, 0], () => doorLeaf(leaf, EXIT, EXIT_HIGH, s), [0, 0, 0]);
    const holder = leaf.build();
    holder.position.set(s * EXIT, 0.02, BACK - 0.16);
    group.add(holder);
    return { holder, s };
  });
  return {
    group,
    open(share) {
      const angle = ((84 + 34 * share) * Math.PI) / 180;
      for (const { holder, s } of leaves) holder.rotation.y = s * -angle;
    },
  };
}

/** one leaf, hinged at x 0 and reaching toward the middle of its doorway; `s` is the side it hangs on */
function doorLeaf(kit: Kit, wide: number, high: number, s: -1 | 1): void {
  const far = -s * wide;
  const [a, b] = far < 0 ? [far, 0] : [0, far];
  kit.box([a, 0, -0.045], [b, high, 0.045], { all: ["door", 0], side: ["door", 2] });
  for (const [z, turn] of [[0.05, 0], [-0.05, 180]] as const) {
    kit.at([0, 0, z], () => {
      const flip = turn ? -1 : 1;
      const [l, r] = flip > 0 ? [a, b] : [-b, -a];
      const w = r - l;
      const [m, t] = [w * 0.13, high * 0.055];
      kit.cut(rect(l + m, t + 0.05, r - m, high - t - 0.05), 0, ["door", 1], "door");
      for (const k of [1, 2, 3]) {
        const x = l + m + ((w - 2 * m) * k) / 4;
        kit.line([x, t + 0.05, 0.005], [x, high - t - 0.05, 0.005], "line", 0.016);
      }
      /* the brace, from the foot by the hinge to the top of the other side */
      const up = far * flip > 0 ? 1 : -1;
      const [x0, x1] = up > 0 ? [l + m, r - m] : [r - m, l + m];
      const d = 0.13 * up;
      kit.at([0, 0, 0.012], () =>
        kit.cut([[x0, t + 0.05], [x0 + d, t + 0.05], [x1, high - t - 0.05], [x1 - d, high - t - 0.05]], 0, ["door", 0], "door"));
      const h = far * flip > 0 ? r - m * 0.55 : l + m * 0.55;
      kit.at([h, high * 0.46, 0.07], () => kit.cut(roundRect(-0.035, -0.2, 0.035, 0.2, 0.034, 3), 0.05, ["iron", 1], ["iron", 2]));
    }, [turn, 0, 0]);
  }
  for (const h of [0.2, 0.8]) kit.box([-0.05, high * h, -0.07], [0.05, high * h + 0.24, 0.07], { all: ["iron", 1] });
}

function planks(kit: Kit, x0: number, x1: number, y0: number, y1: number, z: number, step = 0.36): void {
  for (let y = y0 + step; y < y1 - 0.05; y += step) kit.line([x0, y, z], [x1, y, z], "line", 0.014);
}

/** the height of the roof's underside over x */
const roofAt = (x: number): number => 3.78 - Math.abs(x) * 0.2;

function front(kit: Kit): void {
  /* the wall round the opening */
  kit.at([0, 0, 0], () => {
    for (const s of [-1, 1] as const) {
      const side: P2[] = [[s * OPEN, -0.3], [s * FACE, -0.3], [s * FACE, roofAt(FACE)], [s * OPEN, roofAt(OPEN)]];
      kit.cut(side, 0.16, ["wood", 0], ["wood", 2]);
      planks(kit, s * OPEN, s * FACE, 0, 3, 0.004);
      /* the boards of the front end at a post */
      kit.box(s > 0 ? [FACE - 0.36, -0.3, 0] : [-FACE, -0.3, 0], s > 0 ? [FACE, 3.08, 0.07] : [-FACE + 0.36, 3.08, 0.07], { all: ["wood", 0], side: ["wood", 2] });
      /* shade under the eaves */
      kit.at([0, 0, 0.002], () =>
        kit.cut([[s * OPEN, roofAt(OPEN) - 0.5], [s * FACE, roofAt(FACE) - 0.34], [s * FACE, roofAt(FACE)], [s * OPEN, roofAt(OPEN)]], 0, ["wood", 2], "wood", ""));
    }
    kit.cut([[-OPEN, HIGH], [OPEN, HIGH], [OPEN, roofAt(OPEN)], [0, roofAt(0)], [-OPEN, roofAt(OPEN)]], 0.16, ["wood", 1], ["wood", 2]);
    planks(kit, -OPEN, OPEN, HIGH, 3.4, 0.004);
  });
  /* the frame, painted */
  for (const s of [-1, 1]) kit.box([s > 0 ? OPEN - 0.02 : -OPEN - 0.14, -0.1, -0.2], [s > 0 ? OPEN + 0.14 : -OPEN + 0.02, HIGH + 0.02, 0.14], { all: ["door", 1], front: ["door", 0], side: ["door", 2] });
  kit.box([-OPEN - 0.22, HIGH - 0.02, -0.2], [OPEN + 0.22, HIGH + 0.2, 0.17], { all: ["door", 0], front: ["door", 0] });
  /* the leaves stand open toward whoever comes */
  for (const s of [-1, 1] as const) kit.at([s * (OPEN + 0.08), 0, 0.16], () => doorLeaf(kit, 1.05, HIGH - 0.03, s), [s * 112, 0, 0]);
  /* beam ends under the roof */
  for (const x of [-2.75, -1.85, -0.95, 0, 0.95, 1.85, 2.75]) {
    const y = roofAt(x);
    kit.box([x - 0.13, y - 0.34, 0], [x + 0.13, y - 0.02, 0.62], { all: ["beam", 1], front: ["wood", 0], side: ["beam", 2] });
  }
  /* roof: the painted board along its edge, and the snow lying on it */
  const DEEP = 8.2;
  for (const s of [-1, 1] as const) {
    const X = FACE + 0.6;
    kit.at([0, 0, 0.78], () =>
      kit.cut([[0, roofAt(0) + 0.02], [s * X, roofAt(X) + 0.02], [s * X, roofAt(X) + 0.24], [0, roofAt(0) + 0.24]], 0.1, ["door", 0], ["door", 2]));
    kit.face(
      s > 0
        ? [[0, roofAt(0), 0.7], [0, roofAt(0), -DEEP], [X, roofAt(X), -DEEP], [X, roofAt(X), 0.7]]
        : [[0, roofAt(0), -DEEP], [0, roofAt(0), 0.7], [-X, roofAt(X), 0.7], [-X, roofAt(X), -DEEP]],
      ["beam", 2],
    );
  }
  const edge = (x: number): number => roofAt(x) + 0.2;
  const k = (FACE + 0.7) / 5.05;
  const crest: P2[] = [[-5.1, 0.2], [-4.75, 0.62], [-4.1, 0.55], [-3.3, 0.66], [-2.6, 0.9], [-1.8, 0.66], [-0.9, 0.72], [0, 0.95], [1, 0.74], [1.7, 0.86], [2.6, 0.66], [3.4, 0.8], [4.1, 0.52], [4.8, 0.6], [5.12, 0.2]];
  const hem: P2[] = [[5.05, -0.1], [4.4, 0.02], [3.6, -0.02], [2.7, 0.04], [1.8, -0.01], [0.9, 0.05], [0, 0.02], [-1, 0.05], [-2, -0.02], [-3, 0.05], [-3.9, -0.02], [-4.6, 0.02], [-5.05, -0.1]];
  const snow = smooth([...crest, ...hem].map(([x, y]): P2 => [x * k, edge(Math.abs(x) * k) + y * 0.86]), true, 5);
  kit.at([0, 0, 0.92], () => {
    kit.cut(snow, DEEP, ["snow", 0], "snow", "line", 0.036);
    const low = smooth(hem.map(([x, y]): P2 => [x * k * 0.985, edge(Math.abs(x) * k) + y + 0.03]), false, 5);
    const high = smooth(hem.map(([x], i): P2 => [x * k * 0.97, edge(Math.abs(x) * k) + 0.18 + 0.13 * Math.sin(i * 2.3)]), false, 5);
    kit.at([0, 0, 0.01], () => kit.cut([...low, ...[...high].reverse()], 0, ["snow", 1], "snow", ""));
  });
  /* from above: the ridge, a few folds in the snow, and the stove's pipe */
  kit.path(Array.from({ length: 9 }, (_, i): P3 => [0.07 * Math.sin(i * 1.7), edge(0) + 0.82, 0.7 - i * 0.95]), false, "soft", 0.05);
  for (const [x, z, l] of [[-2.4, -1.6, 1.3], [-1.5, -4.6, 1.6], [2.5, -5.3, 1.4], [1.6, -3, 1], [-3, -6.4, 1]] as const) {
    const on = (u: number): P3 => [u, edge(Math.abs(u)) + 0.72, z + 0.25 * Math.sin((u - x) * 2)];
    kit.path([0, 0.25, 0.5, 0.75, 1].map((t) => on(x + (t - 0.5) * l)), false, "track", 0.07);
  }
  kit.pipe([ROOM - 0.4, 3.5, -1.1], 0.13, 1.7, ["iron", 1], 12);
  kit.pipe([ROOM - 0.4, 5.2, -1.1], 0.24, 0.1, ["iron", 2], 12);
  /* the plaque the title is on */
  kit.at([0, SPOTS.plaque[1], SPOTS.plaque[2]], () => {
    const [w, h] = [PLAQUE / 2, 0.29];
    kit.at([0, -0.045, -0.02], () => kit.cut(roundRect(-w, -h, w, h, 0.1), 0.12, ["iron", 2], ["iron", 2]));
    kit.cut(roundRect(-w, -h, w, h, 0.1), 0.05, ["wood", 0], ["wood", 2], "line", 0.034);
    kit.at([0, 0, 0.01], () => {
      for (const x of [-w + 0.14, w - 0.14]) for (const y of [-0.17, 0.17]) kit.cut(oval(x, y, 0.026, 0.026, 10), 0, ["iron", 2], "iron", "");
      for (const [x, y, l] of [[-0.95, 0.12, 0.5], [0.3, 0.17, 0.7], [-0.5, -0.16, 0.8], [0.62, -0.1, 0.36]] as const)
        kit.line([x, y, 0], [x + l, y, 0], "beam", 0.012);
    });
  });
  /* two boards leaning on the wall */
  kit.at([-2.78, 0.02, 0.4], () => board(kit, ["lav", 0], ["lime", 0], 1), [6, -7, -7], 1.12);
  kit.at([2.78, 0.02, 0.4], () => board(kit, ["lime", 0], ["lav", 0], -1), [-6, -7, 7], 1.12);
  /* snow blown against the front */
  for (const s of [-1, 1] as const) {
    kit.at([s * 3.35, -0.32, 0.78], () => {
      kit.cut(smooth([[-1.5, 0], [-1, 0.3], [-0.45, 0.34], [0, 0.6], [0.55, 0.5], [1.05, 0.72], [1.7, 0.4], [2.2, 0]].map(([x, y]): P2 => [x * s, y]), true, 5), 0.3, ["snow", 0], ["snow", 0], "line", 0.03);
      kit.at([0, 0, 0.01], () =>
        kit.cut(smooth([[-1.2, 0.02], [-0.5, 0.16], [0.3, 0.2], [1.2, 0.3], [1.9, 0.06]].map(([x, y]): P2 => [x * s, y]), true, 5), 0, ["snow", 1], "snow", ""));
    });
  }
}

/** a snowboard standing on its tail, 1.55 m, front to +z */
export function board(kit: Kit, main: Ink, second: Ink, slant: 1 | -1): void {
  const [w, h] = [0.2, 1.55];
  const shape = roundRect(-w, 0, w, h, w * 0.98, 8);
  /* the line round the front comes last: the second colour ends under it, not on it */
  kit.cut(shape, 0.035, main, ["iron", 2], "");
  kit.at([0, 0, -0.035], () => kit.path(shape.map(([x, y]): P3 => [x, y, 0]), true, "line", 0.03));
  kit.at([0, 0, 0.004], () => {
    /* the lower part, cut on a slant and following the tail's curve */
    const tail = shape.filter(([, y]) => y < h * 0.24);
    const left = tail.filter(([x]) => x < 0).sort((a, b) => b[1] - a[1]);
    const right = tail.filter(([x]) => x >= 0).sort((a, b) => a[1] - b[1]);
    kit.cut([[-w, h * (0.3 + 0.07 * slant)], ...left, ...right, [w, h * (0.3 - 0.07 * slant)]], 0, second, second, "");
    kit.cut([[-w, h * (0.62 + 0.07 * slant)], [w, h * (0.62 - 0.07 * slant)], [w, h * (0.71 - 0.07 * slant)], [-w, h * (0.71 + 0.07 * slant)]], 0, second, second, "");
  });
  kit.at([0, 0, 0.012], () => {
    kit.path(shape.map(([x, y]): P3 => [x, y, 0]), true, "line", 0.03);
    for (const y of [0.34, 0.66]) {
      kit.at([0, h * y, 0], () => {
        kit.box([-0.17, -0.055, 0], [0.13, 0.055, 0.07], { all: ["iron", 1], front: ["iron", 1], top: ["iron", 0] });
        kit.at([0.11, 0, 0.072], () => kit.cut(oval(0, 0, 0.075, 0.085, 16), 0.02, ["lime", 0], ["iron", 2]));
        kit.at([-0.06, 0, 0.073], () => kit.cut(rect(-0.03, -0.075, 0.03, 0.075), 0.02, ["iron", 0], ["iron", 2]));
      });
    }
  });
}

function room(kit: Kit): void {
  /* floor: long boards toward the light */
  kit.face([[-ROOM, 0, 0.16], [ROOM, 0, 0.16], [ROOM, 0, BACK], [-ROOM, 0, BACK]], ["floor", 0]);
  kit.box([-OPEN - 0.1, -0.35, 0.1], [OPEN + 0.1, 0, 0.3], { all: ["floor", 1], top: ["floor", 0] });
  for (let i = 1; i < 11; i += 1) {
    const x = -ROOM + (i / 11) * ROOM * 2;
    kit.line([x, 0.004, 0.2], [x, 0.004, BACK], "line", 0.013);
  }
  /* walls */
  for (const s of [-1, 1] as const) {
    const x = s * ROOM;
    kit.face(s < 0 ? [[x, 0, 0], [x, 0, BACK], [x, CEILING, BACK], [x, CEILING, 0]] : [[x, 0, BACK], [x, 0, 0], [x, CEILING, 0], [x, CEILING, BACK]], ["inside", s < 0 ? 0 : 1]);
    for (let y = 0.42; y < CEILING; y += 0.42) kit.line([x - s * 0.005, y, 0], [x - s * 0.005, y, BACK], "line", 0.012);
    kit.line([x, 0, 0], [x, 0, BACK], "line", 0.03);
    kit.line([x, CEILING, 0], [x, CEILING, BACK], "line", 0.03);
    /* outside */
    const out = s * FACE;
    kit.face(s > 0 ? [[out, -0.3, 0], [out, -0.3, BACK], [out, 3.05, BACK], [out, 3.05, 0]] : [[out, -0.3, BACK], [out, -0.3, 0], [out, 3.05, 0], [out, 3.05, BACK]], ["wood", 2]);
  }
  kit.at([0, 0, BACK], () => {
    for (const s of [-1, 1] as const) {
      kit.cut([[s * EXIT, 0], [s * ROOM, 0], [s * ROOM, CEILING], [s * EXIT, CEILING]], 0.14, ["inside", 1], ["inside", 2]);
      planks(kit, s * EXIT, s * ROOM, 0, CEILING, 0.004, 0.42);
      kit.box([s > 0 ? EXIT : -EXIT - 0.12, 0, -0.2], [s > 0 ? EXIT + 0.12 : -EXIT, EXIT_HIGH + 0.12, 0.08], { all: ["door", 1], front: ["door", 0], side: ["door", 2] });
      /* the outside of the back wall */
      kit.at([0, 0, -0.15], () => kit.cut([[-s * EXIT, -0.3], [-s * FACE, -0.3], [-s * FACE, 3.05], [-s * EXIT, 3.5]], 0, ["wood", 1], "wood"), [180, 0, 0]);
    }
    /* a pennant over the way out */
    const w = PENNANT / 2;
    kit.at([0, 0, 0.12], () =>
      kit.cut([[-w, 2.33], [-w * 0.5, 2.3], [0, 2.29], [w * 0.5, 2.3], [w, 2.33], [w, 2.82], [w * 0.5, 2.79], [0, 2.78], [-w * 0.5, 2.79], [-w, 2.82]], 0.03, ["cloth", 0], ["cloth", 2]));
    kit.cut(rect(-EXIT, EXIT_HIGH, EXIT, CEILING), 0.14, ["inside", 1], ["inside", 2]);
    kit.box([-EXIT - 0.18, EXIT_HIGH, -0.2], [EXIT + 0.18, EXIT_HIGH + 0.15, 0.1], { all: ["door", 0], front: ["door", 0] });
  });
  /* ceiling and its beams */
  kit.face([[-ROOM, CEILING, BACK], [ROOM, CEILING, BACK], [ROOM, CEILING, 0], [-ROOM, CEILING, 0]], ["beam", 1]);
  for (const x of [-1.05, 1.05]) kit.box([x - 0.1, CEILING - 0.16, BACK], [x + 0.1, CEILING, -0.1], { all: ["wood", 2], front: ["wood", 0], side: ["wood", 1] });
  for (const z of [-1.7, -3.6, -5.5]) kit.box([-ROOM, CEILING - 0.26, z - 0.1], [ROOM, CEILING - 0.02, z + 0.1], { all: ["beam", 2], front: ["wood", 1] });
  /* two lamps */
  for (const [z, y] of [[-1.35, 2.42], [-4.55, 2.42]] as const) {
    kit.at([0, y, z], () => {
      kit.line([0, 0.14, 0], [0, 0.6, 0], "line", 0.035);
      kit.pipe([0, 0.12, 0], 0.045, 0.1, ["iron", 2], 8);
      kit.cut([...oval(0, -0.09, 0.27, 0.23, 16, 0, 180)], 0.02, ["lime", 0], ["lime", 2]);
      kit.at([0, 0, 0.004], () => kit.cut([[-0.27, -0.09], [0.27, -0.09], [0.24, -0.02], [-0.24, -0.02]], 0, ["lime", 2], "lime", ""));
      kit.cut(oval(0, -0.09, 0.27, 0.055, 20), 0, ["paper", 0], "paper");
    });
  }
}

/** a boot from its outer side, 0.36 high, toe toward +x */
function boot(kit: Kit): void {
  const shape = smooth([[-0.15, 0.03], [0.02, 0.02], [0.2, 0.03], [0.225, 0.09], [0.15, 0.16], [0.06, 0.2], [0.05, 0.36], [-0.03, 0.39], [-0.14, 0.375], [-0.145, 0.2]], true, 5);
  kit.cut(shape, 0.13, ["iron", 1], ["iron", 2]);
  kit.at([0, 0, 0.006], () => {
    kit.cut(roundRect(-0.16, 0, 0.235, 0.06, 0.028, 4), 0, ["lav", 0], "lav");
    kit.cut([[-0.14, 0.33], [0.047, 0.315], [0.052, 0.365], [-0.04, 0.392], [-0.138, 0.38]], 0, ["lime", 0], "lime");
    kit.cut([[0.03, 0.14], [0.115, 0.085], [0.2, 0.09], [0.19, 0.125], [0.1, 0.17]], 0, ["lav", 0], "lav");
    kit.cut([[-0.145, 0.22], [0.055, 0.21], [0.055, 0.25], [-0.143, 0.262]], 0, ["lime", 0], "lime", "line", 0.016);
  });
}

/** a bench along the left wall with two pairs of boots, a board beside it */
function gear(kit: Kit): void {
  const x = -ROOM;
  kit.box([x, 0.44, -4.7], [x + 0.62, 0.55, -1.7], { all: ["floor", 1], top: ["floor", 0], side: ["floor", 1], front: ["floor", 2] });
  for (const z of [-4.45, -3.2, -1.95]) kit.box([x + 0.4, 0, z - 0.07], [x + 0.56, 0.44, z + 0.07], { all: ["wood", 1], front: ["wood", 2] });
  for (const [z, deep] of [[-2.2, 0.42], [-2.5, 0.2], [-3.55, 0.42], [-3.85, 0.2]] as const)
    kit.at([x + deep, 0.55, z], () => boot(kit), [52, 0, 0], 1.18);
}

function protection(kit: Kit): void {
  const x = -ROOM;
  /* a rail with hooks */
  kit.box([x, 2.13, -6.7], [x + 0.05, 2.27, -2.2], { all: ["wood", 0], side: ["wood", 0] });
  for (const z of [-2.6, -3.3, -4, -4.7, -5.4, -6.1])
    kit.path([[x + 0.05, 2.18, z], [x + 0.16, 2.14, z], [x + 0.17, 2.2, z]], false, "iron", 0.045);
  /* they hang turned a little toward the door */
  const wall = (y: number, z: number, make: () => void, size = 1): void => {
    kit.at([x + 0.2, y, z], make, [62, 0, 0], size);
  };
  const helmet = (): void => {
    const dome: P2[] = [...oval(0, 0, 0.2, 0.2, 18, 0, 180), [-0.21, -0.07], [-0.13, -0.1], [0.12, -0.05], [0.2, -0.05]];
    kit.cut(dome, 0.12, ["lime", 0], ["lime", 2]);
    kit.at([0, 0, 0.006], () => {
      kit.cut([[-0.205, 0.02], [-0.2, -0.07], [-0.13, -0.1], [0.12, -0.05], [0.2, -0.05], [0.198, 0.0], [0.1, 0], [-0.1, -0.04]], 0, ["iron", 1], "iron");
      for (const k of [-0.07, 0.03]) kit.cut(smooth([[k, 0.1], [k + 0.05, 0.11], [k + 0.065, 0.15], [k + 0.01, 0.14]], true, 3), 0, ["iron", 2], "iron", "");
    });
    kit.path([[-0.12, -0.1, -0.02], [-0.02, -0.25, -0.02], [0.08, -0.06, -0.02]], false, "iron", 0.032);
  };
  const goggles = (): void => {
    kit.box([-0.27, -0.035, -0.02], [0.27, 0.035, 0], { all: ["iron", 1] });
    kit.cut(smooth([[-0.17, 0.09], [0, 0.1], [0.17, 0.09], [0.2, 0], [0.14, -0.09], [0.04, -0.07], [0, -0.04], [-0.04, -0.07], [-0.14, -0.09], [-0.2, 0]], true, 4), 0.06, ["iron", 1], ["iron", 2]);
    kit.at([0, 0, 0.008], () => {
      kit.cut(smooth([[-0.14, 0.06], [0, 0.07], [0.14, 0.06], [0.16, 0], [0.12, -0.055], [0.04, -0.04], [0, -0.012], [-0.04, -0.04], [-0.12, -0.055], [-0.16, 0]], true, 4), 0, ["lens", 1], "lens");
      kit.at([0, 0, 0.004], () => kit.cut([[-0.1, 0.05], [-0.04, 0.055], [-0.1, -0.035], [-0.13, -0.02]], 0, ["lens", 0], "lens", ""));
    });
  };
  const mitten = (): void => {
    kit.cut(smooth([[-0.07, 0.02], [-0.08, -0.12], [-0.095, -0.24], [-0.06, -0.33], [0.03, -0.34], [0.07, -0.25], [0.075, -0.17], [0.125, -0.22], [0.15, -0.17], [0.09, -0.08], [0.07, 0.02]], true, 4), 0.06, ["plum", 0], ["plum", 2]);
    kit.at([0, 0, 0.006], () => kit.cut(rect(-0.085, 0, 0.085, 0.07), 0, ["lime", 0], "lime"));
    kit.line([0, 0.07, -0.02], [0, 0.17, -0.02], "iron", 0.02);
  };
  wall(1.92, -4.05, helmet, 1.2);
  wall(1.92, -4.75, helmet, 1.2);
  wall(1.42, -4.05, goggles, 1.1);
  wall(1.42, -4.75, goggles, 1.1);
  wall(1.94, -5.45, mitten, 1.25);
  wall(1.94, -5.85, mitten, 1.25);
  /* wrist guards */
  for (const z of [-5.45, -5.85])
    wall(1.25, z, () => {
      kit.cut(roundRect(-0.075, -0.17, 0.075, 0.17, 0.05), 0.05, ["lav", 0], ["lav", 2]);
      kit.at([0, 0, 0.006], () => {
        for (const y of [-0.1, 0.05]) kit.cut(rect(-0.075, y, 0.075, y + 0.05), 0, ["iron", 1], "iron", "line", 0.014);
      });
    }, 1.1);
}

/** on the right wall: the notice board, then the picture of the rules */
function notices(kit: Kit): void {
  const wall = (y: number, z: number, make: () => void): void => {
    kit.at([ROOM - 0.02, y, z], make, [-90, 0, 0]);
  };
  wall(1.62, -2.75, () => {
    kit.at([0, 0, 0.05], () => kit.cut(roundRect(-0.85, -0.62, 0.85, 0.62, 0.07), 0.05, ["wood", 0], ["wood", 2], "line", 0.03));
    kit.at([0, 0, 0.056], () => kit.cut(roundRect(-0.75, -0.52, 0.75, 0.52, 0.04), 0, ["inside", 2], "inside"));
    for (const [x, y, r] of [[-0.42, 0.18, 3], [0.3, 0.24, -4], [-0.02, -0.24, 2]] as const)
      kit.at([x, y, 0.064], () => {
        kit.cut(rect(-0.21, -0.2, 0.21, 0.2), 0, "paper", "paper", "line", 0.018);
        kit.at([0, 0.16, 0.004], () => kit.cut(oval(0, 0, 0.03, 0.03, 10), 0, ["door", 0], "door", "line", 0.012));
      }, [0, 0, r]);
  });
  wall(1.7, -5.15, () => {
    kit.at([0, 0, 0.04], () => kit.cut(roundRect(-0.56, -0.62, 0.56, 0.62, 0.06), 0.03, "paper", ["steel", 1], "line", 0.03));
    kit.at([0, 0, 0.046], () => {
      /* one above, one below: who is ahead has the right of way */
      kit.cut(smooth([[-0.46, 0.34], [-0.1, 0.12], [0.18, -0.12], [0.46, -0.46], [0.46, -0.54], [-0.46, -0.54]], true, 4), 0, ["snow", 2], "snow", "");
      kit.at([-0.24, 0.3, 0.004], () => kit.cut(oval(0, 0, 0.1, 0.1, 18), 0, ["lav", 0], "lav", "line", 0.02));
      kit.at([0.24, -0.16, 0.004], () => kit.cut(oval(0, 0, 0.1, 0.1, 18), 0, ["lime", 0], "lime", "line", 0.02));
      kit.at([0, 0, 0.006], () => {
        kit.path([[-0.15, 0.18, 0], [-0.06, 0.04, 0], [-0.13, -0.12, 0], [-0.02, -0.3, 0]], false, "toe", 0.036);
        kit.path([[-0.1, -0.22, 0], [-0.02, -0.3, 0], [0, -0.18, 0]], false, "toe", 0.036);
      });
      for (const [x, c] of [[-0.3, "heel"], [0, "toe"], [0.3, "line"]] as const) kit.at([x, 0.5, 0.004], () => kit.cut(oval(0, 0, 0.055, 0.055, 14), 0, c, c, "line", 0.014));
    });
  });
}

function stove(kit: Kit): void {
  kit.at([ROOM - 0.45, 0, -1.05], () => {
    kit.box([-0.44, 0, -0.42], [0.42, 0.045, 0.42], { all: ["iron", 2], top: ["iron", 1] });
    for (const x of [-0.26, 0.26]) for (const z of [-0.2, 0.2]) kit.box([x - 0.03, 0.045, z - 0.03], [x + 0.03, 0.24, z + 0.03], { all: ["iron", 2] });
    kit.box([-0.33, 0.24, -0.27], [0.33, 0.82, 0.27], { all: ["iron", 1], top: ["iron", 0], front: ["iron", 1], side: ["iron", 2] });
    kit.box([-0.38, 0.82, -0.31], [0.38, 0.88, 0.31], { all: ["iron", 1], top: ["iron", 0] });
    kit.pipe([0.05, 0.88, -0.05], 0.085, CEILING - 0.88, ["iron", 1], 12);
    const doorOf = (): void => {
      kit.cut(roundRect(-0.23, 0.34, 0.23, 0.72, 0.05), 0, ["iron", 2], "iron");
      kit.at([0, 0, 0.006], () => {
        for (const x of [-0.17, -0.055, 0.06]) {
          kit.cut(rect(x, 0.4, x + 0.1, 0.66), 0, "fire", "fire", "line", 0.014);
          kit.at([0, 0, 0.003], () => kit.cut(smooth([[x + 0.005, 0.402], [x + 0.095, 0.402], [x + 0.08, 0.5], [x + 0.05, 0.56], [x + 0.03, 0.48]], true, 3), 0, "ember", "ember", ""));
        }
      });
    };
    kit.at([0, 0, 0.275], doorOf);
    kit.at([-0.335, 0, 0], doorOf, [-90, 0, 0]);
  });
}

/** three boards in a rack against the back wall */
function racks(kit: Kit): void {
  kit.at([-1.52, 0, BACK + 0.36], () => {
    kit.box([-0.56, 0, -0.2], [0.56, 0.26, 0.24], { all: ["floor", 1], top: ["floor", 0], front: ["floor", 0], side: ["floor", 2] });
    ([["lav", "lime"], ["lime", "lav"], ["lav", "door"]] as const).forEach(([a, b], i) =>
      kit.at([-0.36 + i * 0.36, 0.2, -0.05 + 0.02 * i], () => board(kit, [a, 0], [b, 0], i % 2 ? -1 : 1), [0, -5, 0], [0.82, 1, 1]));
  });
}

/** a case with a heart on it, and a roll of bandage on a shelf */
function firstAid(kit: Kit): void {
  kit.at([1.5, 1.42, BACK], () => {
    kit.box([-0.42, -0.36, 0], [0.42, -0.3, 0.34], { all: ["floor", 1], top: ["floor", 0] });
    kit.box([-0.36, -0.3, 0.04], [0.3, 0.2, 0.28], { all: ["door", 1], front: ["door", 0], top: ["door", 0], side: ["door", 2] });
    kit.path([[-0.15, 0.2, 0.16], [-0.13, 0.28, 0.16], [0.07, 0.28, 0.16], [0.09, 0.2, 0.16]], false, "iron", 0.05);
    kit.at([-0.03, -0.05, 0.285], () => {
      kit.cut(oval(0, 0, 0.17, 0.17, 24), 0, "paper", "paper");
      kit.at([0, 0, 0.004], () => kit.cut(smooth([[0, -0.11], [-0.1, -0.01], [-0.095, 0.065], [-0.045, 0.085], [0, 0.045], [0.045, 0.085], [0.095, 0.065], [0.1, -0.01]], true, 4), 0, ["tree", 0], "tree", "line", 0.016));
    });
  });
}

/** boards outside the back doors, a railing with snow on it along both sides */
function deck(kit: Kit): void {
  const [w, z0, z1] = [2.5, DECK, BACK - 0.14];
  kit.box([-w, -0.5, z0], [w, 0, z1], { all: ["floor", 1], top: ["floor", 0], front: ["floor", 2] });
  for (let i = 1; i < 12; i += 1) {
    const x = -w + (i / 12) * w * 2;
    kit.line([x, 0.004, z0], [x, 0.004, z1], "line", 0.014);
  }
  const wood = { all: ["wood", 0], side: ["wood", 1] } as const;
  /** a length of railing, x from 0 to `long`, with snow lying on it */
  const railing = (long: number): void => {
    const n = Math.max(1, Math.round(long / 1.3));
    for (let i = 0; i <= n; i += 1) kit.box([(long * i) / n - 0.06, 0, -0.06], [(long * i) / n + 0.06, 1, 0.06], wood);
    for (const y of [0.34, 0.66]) kit.box([0, y, -0.03], [long, y + 0.09, 0.03], { ...wood, width: 0.02 });
    kit.box([-0.1, 0.98, -0.08], [long + 0.1, 1.06, 0.08], wood);
    const crest = smooth([[-0.1, 0], [0.05, 0.1], [long * 0.3, 0.14], [long * 0.6, 0.1], [long - 0.05, 0.13], [long + 0.1, 0]], false, 4);
    kit.at([0, 1.06, 0.09], () => kit.cut(crest, 0.18, ["snow", 0], ["snow", 0], "line", 0.02));
  };
  for (const s of [-1, 1] as const) {
    const x = s * (w - 0.08);
    /* along the side, then across the back as far as the way out */
    kit.at([x, 0, z1 - 0.1], () => railing(z1 - z0 - 0.18), [90, 0, 0]);
    kit.at([s > 0 ? 1.55 : -w + 0.08, 0, z0 + 0.08], () => railing(w - 0.08 - 1.55));
    /* and a drift at the foot of the last post */
    const heap = smooth([[-0.7, 0], [-0.45, 0.16], [0, 0.3], [0.4, 0.18], [0.75, 0]], true, 5);
    kit.at([s * (w + 0.35), -0.12, z0 + 0.35], () => kit.cut(heap, 0.6, ["snow", 0], ["snow", 0], "line", 0.024));
  }
}
