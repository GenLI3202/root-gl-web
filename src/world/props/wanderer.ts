/**
 * The walker's body: one mesh whose corners are carried by the bones of a `Stance`. The pieces of
 * the model stand stiff on their joints; the hoodie and the straps bend in the waist. The cap is
 * worn on foot, the helmet on the bike; on foot the helmet hangs on the pack.
 */
import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Vector3 } from "three";
import type { Material } from "three";
import type { Model } from "../../models/load";
import type { Vec3 } from "../camera";
import { clamp, smoothstep } from "../noise";
import { hipOf, neckOf, shoulderOf, waistOf } from "../stance";
import type { Stance } from "../stance";
import { BODY } from "../stance";

/** The bones that carry the model's pieces */
const BONES = [
  "hips", "chest", "head", "helmet", "cap",
  "thigh-left", "thigh-right", "shin-left", "shin-right", "shoe-left", "shoe-right",
  "upper-arm-left", "upper-arm-right", "forearm-left", "forearm-right", "hand-left", "hand-right",
] as const;
type Bone = (typeof BONES)[number];

const REST_WAIST = 1.08;
/** The bend of the back: below it the hoodie goes with the pelvis, above it with the chest */
const BEND = { from: 0.98, to: 1.17 } as const;
const BENDS: ReadonlySet<string> = new Set(["hoodie", "straps"]);
const CARRIED_BY: Readonly<Record<string, Bone>> = { hood: "chest", pack: "chest", hoodie: "chest", straps: "chest" };
const REST_PELVIS = 0.93;

/** Where the helmet's middle sits on the head, from the neck, and where it hangs on the pack */
const WORN: Vec3 = [0, 0.182, 0.002];
const HUNG: Vec3 = [0, -0.02, -0.305];

const X = new Vector3();
const Y = new Vector3();
const Z = new Vector3();
const HANG = new Matrix4();

/** A frame at `at` whose y is `up` and whose z is as near to `front` as may be */
function frameOf(at: Vec3, up: Vec3, front: Vec3, into: Matrix4): Matrix4 {
  Y.set(...up).normalize();
  Z.set(...front);
  Z.addScaledVector(Y, -Z.dot(Y));
  if (Z.lengthSq() < 1e-6) Z.set(Y.y, -Y.x, 0.01).addScaledVector(Y, -(Y.y * Y.x - Y.x * Y.y));
  Z.normalize();
  X.crossVectors(Y, Z);
  return into.makeBasis(X, Y, Z).setPosition(...at);
}

const back = (v: Vec3): Vec3 => [-v[0], -v[1], -v[2]];
const along = (at: Vec3, way: Vec3, far: number): Vec3 => [
  at[0] + way[0] * far,
  at[1] + way[1] * far,
  at[2] + way[2] * far,
];

export class Wanderer {
  readonly mesh: Mesh;
  private readonly geometry = new BufferGeometry();
  /** Corners as the model has them, each from the pivot of its bone (and of the other, if two) */
  private readonly rest: Float32Array;
  private readonly restNormal: Float32Array;
  private readonly bone: Uint8Array;
  /** How far a corner goes with the chest and not with the pelvis; 255 all the way */
  private readonly share: Uint8Array;
  private readonly bones = BONES.map(() => new Matrix4());

  constructor(model: Model, material: Material) {
    const parts = [...model.parts.values()];
    const count = parts.reduce((sum, { geometry }) => sum + geometry.getAttribute("position").count, 0);
    this.rest = new Float32Array(count * 3);
    this.restNormal = new Float32Array(count * 3);
    this.bone = new Uint8Array(count);
    this.share = new Uint8Array(count).fill(255);
    const color = new Uint8Array(count * 4);
    const fx = new Uint8Array(count * 4);
    const index: number[] = [];
    let at = 0;
    const point = new Vector3();
    for (const { name, geometry, pivot } of parts) {
      const place = geometry.getAttribute("position");
      const normal = geometry.getAttribute("normal");
      const paint = geometry.getAttribute("color");
      const kind = geometry.getAttribute("_fx");
      const bone = CARRIED_BY[name] ?? (name as Bone);
      const id = BONES.indexOf(bone);
      if (id < 0) throw new Error(`The walker has no bone for "${name}"`);
      for (let i = 0; i < place.count; i += 1) {
        point.fromBufferAttribute(place, i);
        const high = point.y + pivot[1];
        // Whatever the chest carries is told from the bend of the back
        if (bone === "chest") point.set(point.x + pivot[0], high - REST_WAIST, point.z + pivot[2]);
        point.toArray(this.rest, (at + i) * 3);
        point.fromBufferAttribute(normal, i).toArray(this.restNormal, (at + i) * 3);
        this.bone[at + i] = id;
        if (BENDS.has(name)) this.share[at + i] = Math.round(smoothstep(BEND.from, BEND.to, high) * 255);
        for (let k = 0; k < 4; k += 1) {
          color[(at + i) * 4 + k] = Math.round(paint.getComponent(i, k) * 255);
          fx[(at + i) * 4 + k] = kind.getComponent(i, k);
        }
      }
      const corners = geometry.getIndex();
      const corner = corners ? corners.count : place.count;
      for (let i = 0; i < corner; i += 1) index.push(at + (corners ? corners.getX(i) : i));
      at += place.count;
    }
    this.geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.rest), 3));
    this.geometry.setAttribute("normal", new BufferAttribute(new Float32Array(this.restNormal), 3));
    this.geometry.setAttribute("color", new BufferAttribute(color, 4, true));
    this.geometry.setAttribute("_fx", new BufferAttribute(fx, 4));
    this.geometry.setIndex(index);
    this.mesh = new Mesh(this.geometry, material);
    this.mesh.name = "wanderer";
    this.mesh.matrixAutoUpdate = false;
    // It is always about where one looks, and its corners move: no need to ask
    this.mesh.frustumCulled = false;
  }

  /** Take on a stance; `place` is the body's own frame in the world */
  pose(stance: Stance, place: Matrix4, helmet: boolean): void {
    this.setBones(stance, helmet);
    const { rest, restNormal, bone, share } = this;
    const position = this.geometry.getAttribute("position") as BufferAttribute;
    const normal = this.geometry.getAttribute("normal") as BufferAttribute;
    const to = position.array as Float32Array;
    const toNormal = normal.array as Float32Array;
    const pelvis = this.bones[0].elements;
    const dip = REST_WAIST - REST_PELVIS;
    for (let i = 0; i < bone.length; i += 1) {
      const m = this.bones[bone[i]].elements;
      const at = i * 3;
      const [x, y, z] = [rest[at], rest[at + 1], rest[at + 2]];
      const [u, v, w] = [restNormal[at], restNormal[at + 1], restNormal[at + 2]];
      let px = m[0] * x + m[4] * y + m[8] * z + m[12];
      let py = m[1] * x + m[5] * y + m[9] * z + m[13];
      let pz = m[2] * x + m[6] * y + m[10] * z + m[14];
      let nx = m[0] * u + m[4] * v + m[8] * w;
      let ny = m[1] * u + m[5] * v + m[9] * w;
      let nz = m[2] * u + m[6] * v + m[10] * w;
      if (share[i] < 255) {
        const t = share[i] / 255;
        const low = y + dip;
        px = px * t + (1 - t) * (pelvis[0] * x + pelvis[4] * low + pelvis[8] * z + pelvis[12]);
        py = py * t + (1 - t) * (pelvis[1] * x + pelvis[5] * low + pelvis[9] * z + pelvis[13]);
        pz = pz * t + (1 - t) * (pelvis[2] * x + pelvis[6] * low + pelvis[10] * z + pelvis[14]);
        nx = nx * t + (1 - t) * (pelvis[0] * u + pelvis[4] * v + pelvis[8] * w);
        ny = ny * t + (1 - t) * (pelvis[1] * u + pelvis[5] * v + pelvis[9] * w);
        nz = nz * t + (1 - t) * (pelvis[2] * u + pelvis[6] * v + pelvis[10] * w);
      }
      to[at] = px;
      to[at + 1] = py;
      to[at + 2] = pz;
      toNormal[at] = nx;
      toNormal[at + 1] = ny;
      toNormal[at + 2] = nz;
    }
    position.needsUpdate = true;
    normal.needsUpdate = true;
    this.mesh.matrix.copy(place);
    this.mesh.matrixWorld.copy(place);
  }

  private setBones(s: Stance, helmet: boolean): void {
    const set = (bone: Bone, at: Vec3, up: Vec3, front: Vec3): Matrix4 =>
      frameOf(at, up, front, this.bones[BONES.indexOf(bone)]);
    set("hips", s.pelvis, s.hipsUp, s.hipsFront);
    const chest = set("chest", waistOf(s), s.chestUp, s.chestFront);
    const neck = neckOf(s);
    const head = set("head", neck, s.headUp, s.headFront);
    const cap = this.bones[BONES.indexOf("cap")].copy(head);
    const hat = this.bones[BONES.indexOf("helmet")];
    if (helmet) {
      hat.copy(head).multiply(HANG.makeTranslation(...WORN));
      cap.scale(X.set(0, 0, 0));
    } else {
      // Its opening against the pack, its front up
      HANG.makeRotationX(-Math.PI / 2 - 0.12).setPosition(HUNG[0], HUNG[1], HUNG[2]);
      hat.copy(chest).multiply(HANG);
    }
    ([0, 1] as const).forEach((k) => {
      const side = k === 0 ? "left" : "right";
      const hip = hipOf(s, k);
      const knee = along(hip, s.thigh[k], BODY.thigh);
      const ankle = along(knee, s.shin[k], BODY.shin);
      set(`thigh-${side}`, hip, back(s.thigh[k]), s.hipsFront);
      // The shin faces the way the knee does, also when the leg is folded right up
      set(`shin-${side}`, knee, back(s.shin[k]), kneeFront(s.thigh[k], s.shin[k], s.hipsFront));
      set(`shoe-${side}`, ankle, s.footUp[k], s.foot[k]);
      const shoulder = shoulderOf(s, k);
      const elbow = along(shoulder, s.upperArm[k], BODY.upperArm);
      const wrist = along(elbow, s.forearm[k], BODY.forearm);
      set(`upper-arm-${side}`, shoulder, back(s.upperArm[k]), s.chestFront);
      const front = thumbSide(s.forearm[k], s.chestUp, s.chestFront);
      set(`forearm-${side}`, elbow, back(s.forearm[k]), front);
      set(`hand-${side}`, wrist, back(s.hand[k]), thumbSide(s.hand[k], s.chestUp, s.chestFront));
    });
  }

  dispose(): void {
    this.geometry.dispose();
  }
}

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** The front of a shin: where the thigh points once the knee is bent, the hips' front when not */
function kneeFront(thigh: Vec3, shin: Vec3, hips: Vec3): Vec3 {
  const bent = 1 - (thigh[0] * shin[0] + thigh[1] * shin[1] + thigh[2] * shin[2]);
  return mix(hips, thigh, clamp(bent * 1.6, 0, 1));
}

/** The thumb is ahead on an arm that hangs and on top on one that reaches forward */
function thumbSide(way: Vec3, up: Vec3, front: Vec3): Vec3 {
  const forward = way[0] * front[0] + way[1] * front[1] + way[2] * front[2];
  return mix(front, up, smoothstep(0.35, 0.9, Math.abs(forward)));
}
