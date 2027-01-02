/** The end of the run: the hut with its smoke, a terrace to stretch on, and the way to the lift that goes up again */
import { Group, MathUtils, Vector3 } from "three";
import type { Inks } from "../ink";
import { Kit, oval, rect, roundRect, smooth } from "../kit";
import type { P2, P3 } from "../kit";
import { lay } from "./ground";
import type { Land } from "./land";
import { snowRoof } from "./lift";
import { board } from "./lodge";

const WIDE = 4.5;
const EAVES = 2.7;
const DEEP = 5.4;

export interface Valley {
  group: Group;
  /** the middle of the board with the hut's name, over its door, and how wide that board is */
  sign: Vector3;
  signWide: number;
  /** where the posts of the last signs stand: beside the hut and the lift, or nearer to the eye on a phone */
  signs: Readonly<Record<"wide" | "tall", { game: [number, number]; stretch: [number, number]; more: [number, number] }>>;
  /** from high above, the hut is drawn larger than it is, so that one can see where the run leads */
  see(eye: Vector3): void;
}

export function makeValley(inks: Inks, land: Land, game: boolean): Valley {
  const x = land.path(land.end);
  const z = land.end - 3.6;
  const y = land.run(land.end - 2);
  const group = new Group();
  const home = new Group();
  home.position.set(x, y, z);
  const hut = new Kit(inks);
  hut.at([0, 0, 0], () => house(hut));
  home.add(hut.build());
  const things = new Kit(inks);
  const flat = new Kit(inks);
  terrace(things, x, y, z);
  if (game) queue(things, land, x, z);
  lay(flat, land, [[x - 4.7, z + 2.3], [x + 4.9, z + 2.3], [x + 5.7, z + 3.2], [x - 3.9, z + 3.2]], "shadow", 0.04);
  group.add(home, things.build(), flat.build(inks.lying));
  const middle = new Vector3(x, y, z);
  return {
    group,
    sign: new Vector3(x, y + 3.52, z + 0.2),
    signWide: 2.5,
    signs: {
      wide: { game: [x + 7.5, land.end + 0.4], stretch: [x - 4.9, land.end + 2.6], more: [x + 0.3, land.end + 6.4] },
      tall: { game: [x + 5, land.end + 13.5], stretch: [x - 1.7, land.end + 4.5], more: [x + 0.9, land.end + 17] },
    },
    see(eye) {
      home.scale.setScalar(1 + 1.7 * MathUtils.smoothstep(eye.distanceTo(middle), 60, 400));
    },
  };
}

/** the hut, its front at z 0 */
function house(kit: Kit): void {
  const top = (x: number): number => 5.05 - Math.abs(x) * 0.47;
  kit.box([-WIDE, -1, -DEEP], [WIDE, EAVES, 0], { all: ["wood", 1], front: ["wood", 0], side: ["wood", 2] });
  kit.cut([[-WIDE, EAVES], [WIDE, EAVES], [0, top(0)]], 0, ["wood", 0], "wood");
  kit.at([0, 0, 0.006], () => {
    for (let h = 0.42; h < EAVES; h += 0.42) kit.line([-WIDE, h, 0], [WIDE, h, 0], "line", 0.016);
    for (let h = EAVES + 0.42; h < 4.5; h += 0.42) {
      const w = (top(0) - h) / 0.47;
      kit.line([-w, h, 0], [w, h, 0], "line", 0.016);
    }
    /* the shade under the eaves */
    kit.at([0, 0, 0.002], () => kit.cut([[-WIDE, top(WIDE) - 0.42], [0, top(0) - 0.46], [WIDE, top(WIDE) - 0.42], [WIDE, top(WIDE)], [0, top(0)], [-WIDE, top(WIDE)]], 0, ["wood", 2], "wood", ""));
  });
  /* door and windows */
  kit.at([0, 0, 0.02], () => {
    kit.box([-0.74, 0, -0.02], [0.74, 2.24, 0.05], { all: ["beam", 0], front: ["beam", 0] });
    kit.at([0, 0, 0.06], () => {
      kit.cut(rect(-0.6, 0, 0.6, 2.1), 0, ["door", 0], "door");
      for (const u of [-0.2, 0.2]) kit.line([u, 0.05, 0.004], [u, 1.2, 0.004], "line", 0.016);
      kit.at([0, 0, 0.004], () => {
        kit.cut(rect(-0.36, 1.25, 0.36, 1.86), 0, "fire", "fire");
        kit.cut(oval(0.44, 1.02, 0.05, 0.05, 10), 0, ["iron", 1], "iron", "line", 0.014);
      });
    });
    for (const u of [-2.75, 2.75]) {
      kit.at([u, 1.42, 0], () => {
        kit.box([-0.86, -0.62, -0.02], [0.86, 0.62, 0.05], { all: ["door", 1], front: ["door", 0] });
        kit.at([0, 0, 0.056], () => {
          kit.cut(rect(-0.72, -0.5, 0.72, 0.5), 0, "fire", "fire");
          kit.path([[0, -0.5, 0.004], [0, 0.5, 0.004]], false, "line", 0.03);
          kit.path([[-0.72, 0.02, 0.004], [0.72, 0.02, 0.004]], false, "line", 0.03);
        });
        kit.box([-0.94, -0.72, 0], [0.94, -0.6, 0.2], { all: "snow", line: "line" });
      });
    }
  });
  /* the board with its name */
  kit.at([0, 3.52, 0.16], () => {
    kit.cut(roundRect(-1.25, -0.34, 1.25, 0.34, 0.09), 0.1, ["floor", 0], ["floor", 2], "line", 0.034);
    kit.at([0, 0, 0.006], () => {
      for (const u of [-1.12, 1.12]) kit.cut(oval(u, 0, 0.032, 0.032, 10), 0, ["iron", 2], "iron", "");
    });
  });
  /* roof */
  for (const s of [-1, 1] as const) {
    const w = WIDE + 0.6;
    kit.face(s > 0 ? [[0, top(0), 0.72], [0, top(0), -DEEP - 0.5], [w, top(w), -DEEP - 0.5], [w, top(w), 0.72]] : [[0, top(0), -DEEP - 0.5], [0, top(0), 0.72], [-w, top(w), 0.72], [-w, top(w), -DEEP - 0.5]], ["beam", 2]);
    kit.at([0, 0, 0.74], () => kit.cut([[0, top(0) - 0.22], [s * w, top(w) - 0.22], [s * w, top(w) + 0.04], [0, top(0) + 0.04]], 0.1, ["door", 0], ["door", 2]));
  }
  kit.at([0, 0, 0.62], () => snowRoof(kit, WIDE + 0.75, (u) => top(u) + 0.03, DEEP + 1));
  /* the chimney, and smoke drifting off it: round puffs without a line, larger and fainter as they go */
  kit.box([-2.7, 3.6, -2.6], [-1.9, 6.05, -1.8], { all: ["beam", 0], side: ["beam", 2], front: ["beam", 1] });
  kit.box([-2.82, 6.05, -2.72], [-1.78, 6.3, -1.68], { all: "snow", line: "line" });
  const puffs = [[-2.3, 6.5, 0.3], [-2.12, 7, 0.42], [-2.22, 7.6, 0.54], [-1.76, 8.2, 0.66], [-1.04, 8.7, 0.74], [-0.2, 9, 0.64], [0.55, 9.16, 0.44]] as const;
  puffs.forEach(([u, v, r], i) => {
    kit.at([0, 0, -2.2 - i * 0.01], () => kit.cut(oval(u, v, r * 1.08, r, 22), 0, ["smoke", 2], "smoke", ""));
    kit.at([0, 0, -2.1 - i * 0.01], () => kit.cut(oval(u - r * 0.12, v + r * 0.14, r * 0.92, r * 0.84, 22), 0, ["smoke", 0], "smoke", ""));
  });
}

/** boards in front of the hut with a mat to stretch on, a bench, and boards left standing in the rack */
function terrace(kit: Kit, x: number, y: number, z: number): void {
  kit.at([x, y, z], () => {
    kit.box([-4.9, -0.6, 0], [4.9, 0.12, 2.3], { all: ["floor", 1], top: ["floor", 0], front: ["floor", 1], side: ["floor", 2] });
    for (let u = -4.2; u < 4.9; u += 0.7) kit.line([u, 0.125, 0], [u, 0.125, 2.3], "line", 0.014);
    /* mats */
    for (const [u, c] of [[2.1, "lime"], [3.5, "lav"]] as const) kit.box([u, 0.12, 0.42], [u + 0.95, 0.17, 2], { all: [c, 1], top: [c, 0], front: [c, 2] });
    /* a bench under the left window */
    kit.box([-4, 0.52, 0.3], [-1.6, 0.62, 0.78], { all: ["wood", 1], top: ["wood", 0], front: ["wood", 2] });
    for (const u of [-3.8, -1.95]) kit.box([u, 0.12, 0.36], [u + 0.14, 0.52, 0.7], { all: ["wood", 2] });
    /* snow blown against the corners */
    for (const s of [-1, 1] as const)
      kit.at([s * 5.1, -0.3, 0.9], () => {
        const heap = smooth([[-1.1, 0], [-0.8, 0.42], [-0.2, 0.72], [0.4, 0.6], [1, 0.3], [1.5, 0]].map(([u, v]): P2 => [u * s, v]), true, 5);
        kit.cut(heap, 0.5, ["snow", 0], ["snow", 0], "line", 0.03);
        kit.at([0, 0, 0.01], () => kit.cut(smooth([[-0.8, 0.06], [-0.3, 0.3], [0.4, 0.3], [1.1, 0.06]].map(([u, v]): P2 => [u * s, v]), true, 5), 0, ["snow", 1], "snow", ""));
      });
  });
  /* the rack stands in the snow to the right */
  kit.at([x + 6.2, y, z + 1.4], () => {
    for (const u of [-0.95, 0.95]) kit.box([u - 0.06, -0.3, -0.06], [u + 0.06, 1.15, 0.06], { all: ["wood", 0], side: ["wood", 2] });
    kit.box([-1.1, 0.95, -0.05], [1.1, 1.07, 0.05], { all: ["wood", 0] });
    ([["lav", "lime"], ["lime", "lav"], ["lav", "door"]] as const).forEach(([a, b], i) =>
      kit.at([-0.55 + i * 0.55, -0.05, 0.24], () => board(kit, [a, 0], [b, 0], i % 2 ? -1 : 1), [0, -7, 0]));
  });
}

/** two rows of posts and rope that lead into the lift */
function queue(kit: Kit, land: Land, x: number, z: number): void {
  const rows = [1.5, 3.1];
  for (const d of rows) {
    const at = (i: number): P3 => {
      const [u, v] = [x + 8.6 - i * 1.3, z + d + 1.4];
      return [u, land.height(u, v), v];
    };
    const n = 3;
    for (let i = 0; i < n; i += 1) {
      const [u, h, v] = at(i);
      kit.pipe([u, h - 0.2, v], 0.055, 1.1, "cloth", 8);
      if (i) {
        const [p, q] = [at(i - 1), at(i)];
        const mid: P3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.62, v];
        kit.path([[p[0], p[1] + 0.82, p[2]], mid, [q[0], q[1] + 0.82, q[2]]], false, "line", 0.04);
      }
    }
  }
}
