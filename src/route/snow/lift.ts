/**
 * The lifts. The chairlift runs beside the whole hill, with a station halfway down next to the
 * lesson about riding it; the drag lift beside the lesson after that one is short and stays near
 * the ground.
 */
import { Group, InstancedMesh, Matrix4, Vector3 } from "three";
import type { Object3D } from "three";
import type { Inks } from "../ink";
import { Kit, oval, rect, roundRect } from "../kit";
import type { P2, P3 } from "../kit";
import { lay } from "./ground";
import { dragLine, LIFT_X } from "./land";
import type { Land } from "./land";

/** how high the rope runs over the ground: at a tower, in a station */
const HIGH = 7.66;
const LOW = 3.3;
const HALF = 1.6;

function tower(kit: Kit): void {
  kit.box([-0.42, -1.5, -0.42], [0.42, 0.75, 0.42], { all: "cloth" });
  kit.box([-0.24, 0.75, -0.24], [0.24, 7.1, 0.24], { all: "cloth" });
  kit.box([-1.75, 7.1, -0.2], [1.75, 7.38, 0.2], { all: "cloth" });
  for (const s of [-1, 1]) {
    kit.box([s * HALF - 0.16, 7.38, -0.55], [s * HALF + 0.16, 7.62, 0.55], { all: "cloth" });
    kit.path([[s * 0.24, 6.1, 0.2], [s * 1.5, 7.1, 0.2]], false, "line", 0.06);
  }
  kit.box([-1.7, 7.62, -0.3], [1.7, 7.78, 0.3], { all: "snow", line: "soft" });
  kit.box([-0.62, -1.2, -0.62], [0.62, 0.16, 0.62], { all: "snow", line: "soft" });
}

function chair(kit: Kit): void {
  const w = 0.075;
  kit.box([-0.05, -0.9, -0.05], [0.05, 0.12, 0.05], { all: "cloth" });
  for (const s of [-1, 1]) {
    kit.box([s * 0.72 - w / 2, -2.2, -w], [s * 0.72 + w / 2, -0.9, w], { all: "cloth" });
    kit.box([s * 0.72 - w / 2, -2.2, -w], [s * 0.72 + w / 2, -2.12, 0.55], { all: "cloth" });
  }
  kit.box([-0.76, -0.98, -w], [0.76, -0.86, w], { all: "cloth" });
  kit.box([-0.86, -2.3, -0.1], [0.86, -2.12, 0.62], { all: "cloth" });
  kit.box([-0.8, -1.95, -0.12], [0.8, -1.55, -0.02], { all: "cloth" });
}

/** an open station: a wooden floor, a big wheel under a roof deep in snow, and the lift man's cabin. Its front is +z */
function station(kit: Kit): void {
  kit.box([-2.9, -2, -3.2], [2.9, 0.3, 3.2], { all: ["floor", 1], top: ["floor", 0], front: ["floor", 1], side: ["floor", 2] });
  for (let x = -2.3; x < 2.9; x += 0.58) kit.line([x, 0.305, -3.2], [x, 0.305, 3.2], "line", 0.014);
  for (const x of [-2.6, 2.6])
    for (const z of [-2.8, 2.8]) kit.box([x - 0.15, 0.3, z - 0.15], [x + 0.15, 4.1, z + 0.15], { all: "cloth", side: ["cloth", 2] });
  for (const z of [-2.8, 2.8]) kit.box([-2.75, 3.86, z - 0.13], [2.75, 4.1, z + 0.13], { all: "cloth" });
  /* the wheel the rope goes round */
  kit.pipe([0, LOW - 0.12, 0], HALF, 0.2, ["iron", 1], 28);
  kit.pipe([0, LOW + 0.08, 0], 0.32, 0.75, ["iron", 2], 10);
  /* the cabin, at the back */
  kit.box([-0.85, 0.3, -2.6], [0.85, 2.5, -1.2], { all: ["wood", 1], front: ["wood", 0], side: ["wood", 2] });
  kit.at([0, 0, -1.19], () => {
    kit.cut(rect(-0.6, 1.25, 0.6, 2.15), 0, ["lens", 1]);
    kit.at([0, 0, 0.01], () => kit.cut([[-0.45, 1.25], [-0.1, 1.25], [0.25, 2.15], [-0.1, 2.15]], 0, ["lens", 0], "lens", ""));
  });
  /* roof: a painted board along the gable, the snow on it */
  const top = (x: number): number => 5.25 - Math.abs(x) * 0.33;
  for (const s of [-1, 1] as const) {
    kit.face(s > 0 ? [[0, top(0), 3.5], [0, top(0), -3.5], [3.3, top(3.3), -3.5], [3.3, top(3.3), 3.5]] : [[0, top(0), -3.5], [0, top(0), 3.5], [-3.3, top(3.3), 3.5], [-3.3, top(3.3), -3.5]], ["beam", 2]);
    kit.at([0, 0, 3.52], () => kit.cut([[0, top(0) - 0.3], [s * 3.35, top(3.35) - 0.3], [s * 3.35, top(3.35)], [0, top(0)]], 0.1, ["door", 0], ["door", 2]));
  }
  kit.at([0, 0, 3.3], () => snowRoof(kit, 3.45, top, 6.8));
}

/** snow lying on a gable, `deep` metres back from the front: a soft crest over a wavy hem */
export function snowRoof(kit: Kit, half: number, top: (x: number) => number, deep: number): void {
  const n = 18;
  const xs = Array.from({ length: n + 1 }, (_, i) => -half + (i / n) * half * 2);
  const round = (x: number): number => Math.sqrt(Math.max(0, 1 - (Math.abs(x) / half) ** 6));
  const hem = xs.map((x): P2 => [x, top(x) - 0.02]);
  const crest = xs.map((x, i): P2 => [x, top(x) + round(x) * (0.44 + 0.05 * Math.sin(i * 1.9))]);
  kit.cut([...hem, ...[...crest].reverse()], deep, ["snow", 0], ["snow", 0], "line", 0.034);
  kit.at([0, 0, 0.012], () =>
    kit.cut([...hem.slice(1, -1), ...crest.slice(1, -1).map(([x, y], i): P2 => [x, top(x) + (y - top(x)) * (0.34 + 0.1 * Math.sin(i * 1.3))]).reverse()], 0, ["snow", 1], "snow", ""));
}

export interface Lift {
  group: Group;
  /** moves the chairs along the rope: 0 to 1 for the way between two chairs */
  ride(share: number): void;
  /** the chairs; they run the whole hill, always somewhere in the picture */
  moving: readonly Object3D[];
}

/** the z of the chairlift's stations, from the summit to the valley */
export const stationsOf = (land: Land): number[] => {
  const lesson = land.places.find((p) => p.id === "chairlift");
  return [-19, ...(lesson ? [lesson.z - 8] : []), land.end - 4.5];
};

export function makeLift(inks: Inks, land: Land): Lift {
  const group = new Group();
  const kit = new Kit(inks);
  const shade = new Kit(inks);
  const stations = stationsOf(land);
  const feet: { at: Vector3; low: boolean }[] = [];
  stations.forEach((z, i) => {
    const foot = (at: number, low: boolean): void => void feet.push({ at: new Vector3(LIFT_X, land.height(LIFT_X, at), at), low });
    if (i) {
      const from = stations[i - 1];
      const spans = Math.max(1, Math.round((from - z) / 30));
      for (let k = 1; k < spans; k += 1) foot(from + ((z - from) * k) / spans, false);
    }
    foot(z, true);
  });
  for (const { at, low } of feet) {
    kit.at([at.x, at.y, at.z], () => (low ? station(kit) : tower(kit)));
    lay(shade, land, low ? roundRect(at.x - 2.4, at.z - 2.6, at.x + 4.4, at.z + 4.1, 0.5) : oval(at.x + 1.5, at.z + 1.1, 1.9, 0.5, 12), "shadow", 0.05);
  }
  const spans = feet.length - 1;
  const high = (i: number): number => feet[i].at.y + (feet[i].low ? LOW : HIGH);
  const rope = (share: number, side: -1 | 1): Vector3 => {
    const s = Math.min(spans - 1e-6, Math.max(0, share * spans));
    const i = Math.floor(s);
    const t = s - i;
    const sag = 1.1 * 4 * t * (1 - t);
    return new Vector3(LIFT_X + side * HALF, high(i) + (high(i + 1) - high(i)) * t - sag, feet[i].at.z + (feet[i + 1].at.z - feet[i].at.z) * t);
  };
  for (const side of [-1, 1] as const) {
    const n = spans * 8;
    kit.path(Array.from({ length: n + 1 }, (_, i): P3 => {
      const p = rope(i / n, side);
      return [p.x, p.y, p.z];
    }), false, "line", 0.05);
  }
  group.add(kit.build(), shade.build(inks.lying));

  const seat = new Kit(inks);
  chair(seat);
  const COUNT = spans * 3;
  const faces = new InstancedMesh(seat.surfaceGeometry(), inks.surface, COUNT * 2);
  const lines = new InstancedMesh(seat.lineGeometry(), inks.line, COUNT * 2);
  faces.frustumCulled = lines.frustumCulled = false;
  group.add(faces, lines);
  const m = new Matrix4();
  const turn = new Matrix4().makeRotationY(Math.PI);
  return {
    group,
    moving: [faces, lines],
    ride(share) {
      for (let i = 0; i < COUNT; i += 1)
        for (const side of [-1, 1] as const) {
          const k = (i + 0.5 + (side < 0 ? share : -share) + COUNT) % COUNT;
          const p = rope(k / COUNT, side);
          m.makeTranslation(p.x, p.y, p.z);
          if (side > 0) m.multiply(turn);
          const n = i * 2 + (side < 0 ? 0 : 1);
          faces.setMatrixAt(n, m);
          lines.setMatrixAt(n, m);
        }
      faces.instanceMatrix.needsUpdate = lines.instanceMatrix.needsUpdate = true;
    },
  };
}

/** a bar to lean on, hanging from the rope: a drum with its spring, a thin line, a T of wood */
function tBar(kit: Kit): void {
  kit.pipe([0, -0.62, 0], 0.13, 0.42, ["iron", 1], 8);
  kit.line([0, 0, 0], [0, -0.2, 0], "line", 0.045);
  kit.line([0, -0.6, 0], [0, -2.1, 0], "line", 0.035);
  kit.box([-0.045, -2.95, -0.045], [0.045, -2.05, 0.045], { all: "cloth" });
  kit.box([-0.62, -3.05, -0.06], [0.62, -2.93, 0.06], { all: ["lime", 0], front: ["lime", 0] });
}

/** the drag lift beside its lesson; nothing on it moves */
export function makeDragLift(inks: Inks, land: Land): Group {
  const group = new Group();
  const line = dragLine(land);
  if (!line) return group;
  const kit = new Kit(inks);
  const flat = new Kit(inks);
  const [[ax, az], [bx, bz]] = [line.top, line.foot];
  const long = Math.hypot(bx - ax, bz - az);
  const turn = (Math.atan2(-(bx - ax), -(bz - az)) * 180) / Math.PI;
  /** the point so far down the line and to the right of it, on the snow */
  const on = (down: number, right = 0): P3 => {
    const [dx, dz] = [(bx - ax) / long, (bz - az) / long];
    const [x, z] = [ax + dx * down - dz * right, az + dz * down + dx * right];
    return [x, land.height(x, z), z];
  };
  const over = 4.05;
  const posts = [0, 1, 2, 3].map((i) => (long * i) / 3);
  for (const d of posts) {
    kit.at(on(d), () => {
      kit.box([-0.13, -1, -0.13], [0.13, over + 0.15, 0.13], { all: "cloth", side: ["cloth", 2] });
      kit.box([-0.95, over + 0.15, -0.1], [0.95, over + 0.33, 0.1], { all: "cloth" });
      for (const s of [-1, 1]) kit.pipe([s * 0.8, over - 0.02, 0], 0.17, 0.12, ["iron", 1], 10);
      kit.box([-0.36, -0.8, -0.36], [0.36, 0.14, 0.36], { all: "snow", line: "soft" });
    }, [turn, 0, 0]);
    const [x, , z] = on(d);
    lay(flat, land, oval(x + 1, z + 0.7, 1.3, 0.24, 12), "shadow", 0.05);
  }
  const rope = (down: number, s: number): P3 => {
    const i = Math.min(posts.length - 1, Math.max(1, posts.findIndex((d) => d >= down)));
    const t = (down - posts[i - 1]) / (posts[i] - posts[i - 1]);
    const [x, , z] = on(down, s * 0.8);
    const [a, b] = [on(posts[i - 1])[1], on(posts[i])[1]];
    return [x, a + (b - a) * t + over + 0.1 - 1.2 * t * (1 - t), z];
  };
  for (const s of [-1, 1]) kit.path(Array.from({ length: 31 }, (_, i) => rope((long * i) / 30, s)), false, "line", 0.04);
  for (let i = 0; i < 4; i += 1) kit.at(rope(3 + i * 6, i % 2 ? 1 : -1), () => tBar(kit), [turn, 0, 0]);
  /* the motor's house at the foot, and the track the bars pull along */
  kit.at(on(long + 1.8), () => {
    kit.box([-1.2, -1, -1.1], [1.2, 1.9, 1.1], { all: ["wood", 1], front: ["wood", 0], side: ["wood", 2] });
    for (let h = 0.4; h < 1.9; h += 0.42) kit.line([-1.2, h, 1.105], [1.2, h, 1.105], "line", 0.014);
    kit.at([0, 0, 1.25], () => snowRoof(kit, 1.5, (u) => 2.4 - Math.abs(u) * 0.36, 2.5));
  }, [turn, 0, 0]);
  for (const right of [0.6, 1]) {
    const edge = (d: number, u: number): P3 => {
      const [x, y, z] = on(d, right + u);
      return [x, y + 0.03, z];
    };
    const ds = Array.from({ length: 40 }, (_, i) => -4 + ((long + 4) * i) / 39);
    flat.ribbon(ds.map((d) => edge(d, -0.06)), ds.map((d) => edge(d, 0.06)), "track");
  }
  group.add(kit.build(), flat.build(inks.lying));
  return group;
}
