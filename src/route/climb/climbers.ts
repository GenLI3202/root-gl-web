/**
 * The climbers of the wall, one at each lesson, with the holds they are on. Only the one in front
 * of the eye moves, and only once the page stands still; the others hold still, in the pose that
 * shows their lesson best or where they were when one went on.
 *
 * From the mat one sees a few of them large, the nearest half as high as the picture;
 * they come down to life size just as fast as the eye walks up to the wall, so they look the same
 * while the wall grows. The others are holds and numbers until one gets near.
 */
import { Group, Mesh, Vector3 } from "three";
import type { Inks } from "../ink";
import { Kit, withRim } from "../kit";
import { breathe } from "../page";
import type { View } from "../stage";
import { makeBody } from "./body";
import type { Body } from "./body";
import { bold, bolt, footing, lump } from "./holds";
import type { HoldShape } from "./holds";
import { SUN } from "./palette";
import { actOf } from "./poses";
import type { Act } from "./poses";
import type { Spot, Way } from "./stops";
import { spot, stretchAt } from "./wall";

/** how much room a climber takes, in the world */
export interface Room {
  /** about halfway between the highest and the lowest of them */
  middle: Vector3;
  /** metres from there to there, up along the wall: in the pose they rest in, and in the whole of their lesson */
  still: number;
  whole: number;
}

export interface Climbers {
  group: Group;
  rooms: ReadonlyMap<string, Room>;
  step(view: View): "draw" | "later" | "still";
  dispose(): void;
}

interface Turning {
  group: Group;
  open: number;
}

interface Shown {
  spot: Spot;
  at: number;
  act: Act;
  /** the climber and their holds, scaled as one from the foot of their place on the wall */
  holder: Group;
  body: Body;
  bones: Float32Array;
  t: number;
  /** seconds it has held its last pose */
  held: number;
  turning: ReadonlyMap<string, Turning>;
  /** the chalk bag: how far it swings, how fast, and where the waist was before */
  sway: Vector3;
  speed: Vector3;
  waist: Vector3;
  /** where they grow from */
  heart: Vector3;
}

/** a lesson that ends holds its last pose this long, then goes back to its first one, seconds */
const HOLD = 1.4;
const BACK = 0.6;
const LIVE = 0.4;
const TICK = 1000 / 40;

export interface Large {
  /** how much larger than life */
  size: number;
  /** metres nearer to the eye, and lower */
  near?: number;
  down?: number;
  /** what keeps its place while the size changes, along the engine's own wall; its foot when left out */
  keep?: number;
}

/** who is seen from the mat */
export const FIRST_LOOK: Readonly<Record<string, Large>> = {
  "feet-toes": { size: 3.5, near: 2.6, down: 0.95 },
  "holds-edges": { size: 2.9 },
  "balance-door": { size: 2.3 },
  /* in the corner under the roof, so that it stays on both walls */
  "steep-hooks": { size: 1.5, keep: 1.25 },
  "top-dyno": { size: 1.9 },
};
/** the same on an upright phone, where it is another */
const FIRST_TALL: Readonly<Record<string, Large>> = {
  "feet-toes": { size: 3.5, near: 2.95, down: 0.5 },
};
export const largeOf = (id: string, tall: boolean): Large | undefined => (tall ? FIRST_TALL[id] : undefined) ?? FIRST_LOOK[id];
/** from here on the first few are as large as life */
export const LIFE_AT = 1;
/** this many screens before its lesson a climber is there, after growing for so many */
const NEAR = 2.3;
const GROW = 0.24;
/** smaller than this a climber would be nothing but outline, a black speck */
const LEAST = 0.55;
/** nobody else comes before the eye has left the first look */
const FIRST_COME = 0.3;

const UP = new Vector3(0, 1, 0);
const rad = (deg: number): number => (deg * Math.PI) / 180;
const ease = (v: number): number => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** how large a climber is drawn with the eye at `at`; 0: not there */
export function sizeAt(id: string, stop: number, at: number, tall: boolean): number {
  const first = largeOf(id, tall);
  if (first) return 1 + (first.size - 1) * (1 - ease(at / LIFE_AT));
  const come = (at - Math.max(FIRST_COME, stop - NEAR - GROW)) / GROW;
  return come <= 0 ? 0 : LEAST + (1 - LEAST) * ease(come);
}

/** builds them one by one, with a breath between two: the page stays awake meanwhile */
export async function makeClimbers(inks: Inks, spots: readonly Spot[], way: Way): Promise<Climbers> {
  const group = new Group();
  const paint = { inks, rim: inks.rim("line", 0.017, 3.4), fine: inks.rim("line", 0.005, 1.2) };
  const holdRim = inks.rim("line", 0.017, 3);
  const shown: Shown[] = [];
  const rooms = new Map<string, Room>();

  /** from the soles to the fingertips, along the wall */
  function roomOf(s: Shown, out: Vector3): Room {
    const along = s.spot.on === "wall" ? new Vector3(0, out.z, -out.y) : new Vector3(0, 1, 0);
    const span = (bones: Float32Array): [number, number] => {
      let [low, high] = [Infinity, -Infinity];
      for (let i = 0; i < bones.length - 24; i += 8)
        for (const end of [0, 3]) {
          const h = bones[i + end + 1] * along.y + bones[i + end + 2] * along.z;
          [low, high] = [Math.min(low, h), Math.max(high, h)];
        }
      return [low, high];
    };
    const still = span(s.bones);
    const [from, till] = s.act.part;
    const all = s.act.live ? Array.from({ length: 9 }, (_, i) => span(s.act.at(from + ((till - from) * i) / 8).bones)) : [still];
    /* under the roof one hangs out from the wall as much as up along it */
    if (s.spot.id === "steep-hooks") return { middle: new Vector3(...s.spot.at).add(new Vector3(0.1, 1.05, 1.15)), still: 1.9, whole: 2 };
    const [low, high] = [Math.min(...all.map((a) => a[0])), Math.max(...all.map((a) => a[1]))];
    /* as much between the ends of the whole lesson as in the pose they rest in */
    const half = ((still[0] + still[1]) * 0.5 + (low + high) * 0.5) / 2;
    const middle = along.clone().multiplyScalar(half);
    middle.x = s.heart.x;
    middle.addScaledVector(out, 0.2).applyEuler(s.holder.rotation).add(s.holder.position);
    return { middle, still: still[1] - still[0], whole: 2 * Math.max(high - half, half - low) };
  }

  /** a hold with its line and its bolt, around the kits' own origin */
  const set = (lumps: Kit, flat: Kit, hold: HoldShape, ink: string, down = 0): void => {
    lumps.at([0, -down, 0], () => lump(lumps, hold, ink));
    flat.at([0, -down, 0.006], () => footing(flat, hold, "line"));
    flat.at([0, -down, 0], () => bolt(flat, hold, ink));
  };
  const built = (lumps: Kit, flat: Kit): Group => {
    const faces = lumps.surfaceGeometry();
    const made = new Group();
    made.add(new Mesh(faces, inks.surface), withRim(faces, holdRim), flat.build());
    return made;
  };

  for (const s of spots) {
    await breathe();
    const act = actOf(s.id, s.v);
    if (!act) continue;
    const over = s.on === "wall" ? stretchAt(s.v).over : 0;
    const own = act.wall[0][0];
    /* the engine's wall is the world's here; a lesson made for another angle is leaned to fit */
    const lean = s.on === "wall" ? over - own : 0;
    const normal = s.on === "wall" ? new Vector3(0, -Math.sin(rad(own)), Math.cos(rad(own))) : new Vector3(0, 1, 0);
    const { turn: faced, out } = act.faces;
    const sun = SUN.clone().applyAxisAngle(UP, rad(-faced)).addScaledVector(normal, 0.6);
    /* under a roof and on the edge there is no one plane for a shadow to lie on */
    const ground = s.id === "steep-hooks" || s.id === "top-mantle" || s.id === "top-recovery" ? null : { normal, sun };
    const shade = s.on === "mat" ? "matShade" : s.on === "top" ? "deckShade" : over > 30 ? "steepShade" : "shade";
    const body = makeBody({ ...paint, shade }, ground);
    const holder = new Group();
    holder.position.set(s.at[0] - Math.sin(rad(faced)) * out, s.at[1], s.at[2] - Math.cos(rad(faced)) * out);
    holder.rotation.set(rad(lean), rad(faced), 0, "YXZ");
    holder.add(body.group);
    group.add(holder);

    const turning = new Map<string, Turning>();
    const first = act.at(act.still);
    const [lumps, flat] = [new Kit(inks), new Kit(inks)];
    for (const h of act.holds) {
      const ink = h.tone === "route" || h.tone === "plain" || h.tone === "blue" ? h.tone : "rose";
      /* on the board they are as small as they are */
      const { hold, down } = s.on === "top" ? { hold: h, down: 0 } : bold(h);
      if (h.id in first.open) {
        const [one, line] = [new Kit(inks), new Kit(inks)];
        set(one, line, hold, ink, down);
        const pivot = built(one, line);
        pivot.position.set(...act.place(h.u, h.v));
        pivot.rotation.order = "XZY";
        pivot.rotation.x = rad(act.angle(h.v));
        holder.add(pivot);
        turning.set(h.id, { group: pivot, open: NaN });
        continue;
      }
      const at = act.place(h.u, h.v);
      const turn = [0, act.angle(h.v), h.open - 90] as const;
      lumps.at(at, () => void flat.at(at, () => set(lumps, flat, hold, ink, down), turn), turn);
    }
    for (const [low, high] of act.boxes) flat.box(low, high, { all: s.on === "mat" ? "bucket" : "wood", width: 0.02 });
    if (act.holds.length || act.boxes.length) holder.add(built(lumps, flat));
    const one: Shown = {
      spot: s, at: way.stop(s.id), act, holder, body, bones: first.bones, t: act.still, held: 0, turning,
      sway: new Vector3(), speed: new Vector3(), waist: new Vector3(), heart: new Vector3(),
    };
    one.heart.fromArray(first.bones, first.bones.length - 12);
    pose(one, first.bones, first.open);
    shown.push(one);
    rooms.set(s.id, roomOf(one, normal));
  }

  /** beside the jump: two holds as big as boulders, and the way through the air */
  const leaps = spots.find((s) => s.id === "top-dyno");
  if (leaps) {
    const { x, v } = leaps;
    const over = stretchAt(v).over;
    const [lumps, flat] = [new Kit(inks), new Kit(inks)];
    for (const [dx, dv, size, turn] of [[-1.27, 0.5, 4, -26], [1.42, 0.2, 4.2, 18]] as const) {
      const hold = { kind: "jug", w: 0.27, d: 0.22, deep: 0.12, size } as const;
      const turned = [0, over, turn] as const;
      const at = spot(x + dx, v + dv);
      lumps.at(at, () => void flat.at(at, () => set(lumps, flat, hold, "route"), turned), turned);
    }
    const arc = (k: number): readonly [number, number, number] =>
      spot(x - 0.62 + 0.62 * k - 0.16 * Math.sin(k * Math.PI), v + 0.5 + 1.5 * k ** 0.85, 0.36);
    for (let i = 0; i < 9; i += 1) flat.line(arc(i / 9), arc((i + 0.58) / 9), "line", 0.03);
    group.add(built(lumps, flat));
  }

  function pose(s: Shown, bones: Float32Array, open: Record<string, number>): void {
    s.body.pose(bones, s.sway);
    for (const [id, hold] of s.turning) {
      const now = open[id];
      if (now === hold.open) continue;
      hold.open = now;
      hold.group.rotation.z = rad(now - 90);
    }
  }

  /** the bag stays behind when the waist moves off, and swings until it hangs still again */
  const force = new Vector3();
  function swing(s: Shown, bones: Float32Array, dt: number): void {
    const from = bones.length - 12;
    force.set(bones[from], bones[from + 1], bones[from + 2]);
    if (s.waist.lengthSq() && dt > 0) {
      const moved = force.clone().sub(s.waist).setY(0).clampLength(0, 0.12);
      s.speed.addScaledVector(moved, -26 * dt * 6).addScaledVector(s.sway, -52 * dt).multiplyScalar(Math.exp(-2.6 * dt));
      s.sway.addScaledVector(s.speed, dt).clampLength(0, 0.7);
    }
    s.waist.copy(force);
  }

  function play(s: Shown, dt: number): void {
    const [from, till] = s.act.part;
    if (s.t < till) {
      s.t = Math.min(till, s.t + dt * s.act.pace(s.t));
      const now = s.act.at(s.t);
      s.bones = now.bones;
      swing(s, now.bones, dt);
      pose(s, now.bones, now.open);
      return;
    }
    s.held += dt;
    const e = Math.max(0, Math.min(1, (s.held - HOLD) / BACK));
    const first = s.act.at(e > 0 ? from : till);
    const k = ease(e);
    const bones = e > 0 ? first.bones.map((v, i) => s.bones[i] + (v - s.bones[i]) * k) : s.bones;
    swing(s, bones, dt);
    pose(s, bones, first.open);
    if (e < 1) return;
    s.t = from;
    s.held = 0;
  }

  /** what the first climber steps up from: as big as a boulder from the mat, gone when they are as large as life */
  const start = shown.find((s) => s.spot.id === "feet-toes");
  const boulder = new Group();
  if (start) {
    const [lumps, flat] = [new Kit(inks), new Kit(inks)];
    set(lumps, flat, { kind: "jug", w: 0.78, d: 0.5, deep: 0.3, size: 1 }, "route");
    boulder.add(built(lumps, flat));
    boulder.position.set(-0.06, 0.14, 0);
    start.holder.add(boulder);
  }

  const corner = new Vector3();
  function enlarge(s: Shown, size: number, { size: most, near = 0, down = 0, keep = 0 }: Large): void {
    const share = Math.max(0, (size - 1) / (most - 1));
    s.holder.scale.setScalar(size);
    /* what keeps its place, in the world's directions; the wall leans about x only */
    corner.set(...s.act.place(0, keep)).applyEuler(s.holder.rotation).multiplyScalar(1 - size);
    s.holder.position.set(...s.spot.at).add(corner);
    s.holder.position.z += near * share;
    s.holder.position.y -= down * share;
    if (s === start) {
      boulder.visible = share > 0.02;
      boulder.scale.setScalar(Math.max(0.01, share));
    }
  }

  /* once one hangs on the wall, whoever stands on the mat would only be in the way; from the top one sees them again */
  const onMat = shown.filter((s) => s.spot.on === "mat");
  const gone = onMat.length ? onMat[onMat.length - 1].at + 0.5 : 0;
  const again = shown.find((s) => s.spot.on === "top")?.at ?? Infinity;
  let clock = 0;
  return {
    group,
    rooms,
    step({ at, now, moving, frame }) {
      if (!shown.length) return "still";
      for (const s of shown) {
        const size = s.spot.on === "mat" && at >= gone && at < again ? 0 : sizeAt(s.spot.id, s.at, at, frame.tall);
        s.body.group.visible = size > 0.02;
        if (s.spot.id === "ground-gear") s.holder.visible = s.body.group.visible;
        const large = largeOf(s.spot.id, frame.tall);
        if (large) enlarge(s, size, large);
        else if (s.body.group.visible) {
          s.body.group.scale.setScalar(size);
          s.body.group.position.copy(s.heart).multiplyScalar(1 - size);
        }
      }
      const front = shown.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a));
      if (!front.act.live || Math.abs(front.at - at) > LIVE) return "still";
      if (moving) {
        clock = now;
        return "later";
      }
      if (now - clock < TICK - 2) return "later";
      play(front, Math.min(0.1, (now - clock) / 1000));
      clock = now;
      return "draw";
    },
    dispose: () => shown.forEach((s) => s.body.dispose()),
  };
}
