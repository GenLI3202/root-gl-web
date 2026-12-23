import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  Group,
  type Material,
  Matrix4,
  Mesh,
  type ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import {
  ghostMaterial,
  type IdAllocator,
  type PatternKind,
  toonMaterial,
} from "./materials";
import { Jet, jetTurn } from "./fire";
import { LAYER_CASTER } from "./light";
import { INK } from "./palette";
import { LAYER_GHOST, ORDER_FIGURE } from "./pipeline";
import { type FigurePose, POSES } from "./poses";
import { BONE, makeRig, solveRig } from "./rig";
import { onTorso, outOfJoint, Suit, type SuitModel } from "./suit";

/** Height of the figure in game units; the rig itself is built in centimetres. */
export const FIGURE_HEIGHT = 3;
const RIG_HEIGHT = 176;

export interface FigureOptions {
  /** Draws the figure as a line-only afterimage in this colour. */
  ghostColor?: number;
}

interface Paint {
  color: number;
  color2?: number;
  pattern?: PatternKind;
  params?: [number, number, number];
  lit?: boolean;
}

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

/** Simple solids that stand in for a part of the suit until its model is there. */
const STAND_INS: Record<string, readonly string[]> = {
  hips: ["hips"],
  waist: ["belt"],
  torso: ["torso", "yoke"],
  neck: ["neck"],
  helmet: ["helmet", "earL", "earR"],
  visor: ["visor", "glint"],
  pack: ["pack", "tankL", "tankR", "nozzleL", "nozzleR"],
  upperArm: ["shoulderL", "shoulderR", "upperArmL", "upperArmR"],
  elbow: ["elbowL", "elbowR", "elbowPadL", "elbowPadR"],
  forearm: ["forearmL", "forearmR"],
  "hand-relax": ["handL", "handR"],
  thigh: ["hipL", "hipR", "thighL", "thighR"],
  knee: ["kneeL", "kneeR", "kneePadL", "kneePadR"],
  shank: ["shankL", "shankR"],
  shoe: ["collarL", "collarR", "footL", "footR", "toeL", "toeR", "soleL", "soleR"],
};

/** Where the jets leave the pack, in metres in the frame of the whole model. */
const NOZZLES = {
  L: [0.078, 1.09, -0.19],
  R: [-0.078, 1.09, -0.19],
} as const;
/** Length and half breadth of a jet at full thrust, in centimetres. */
const JET = { length: 62, breadth: 8.5 };

/**
 * The astronaut: capsules and simple solids posed by inverse kinematics. Every part has its own
 * object id, so the comic pass inks the seams between them.
 */
export class Figure {
  readonly group = new Group();
  private readonly rig = new Group();
  private readonly ghost: boolean;
  private readonly ghostColor: number;
  private readonly ids: IdAllocator;
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly rigAt = makeRig();
  private suit: Suit | null = null;
  private readonly jets: { jet: Jet; side: "L" | "R"; from: Vector3 }[] = [];
  private lastPose: FigurePose = POSES.stand();
  private readonly parts: Record<string, Mesh> = {};
  private readonly basis = new Matrix4();
  private readonly middle = new Vector3();
  private readonly j = {
    chest: new Vector3(),
    headC: new Vector3(),
    side: new Vector3(),
    front: new Vector3(),
    gaze: new Vector3(),
    headSide: new Vector3(),
    headUp: new Vector3(),
    shL: new Vector3(),
    shR: new Vector3(),
    elL: new Vector3(),
    elR: new Vector3(),
    wrL: new Vector3(),
    wrR: new Vector3(),
    hipL: new Vector3(),
    hipR: new Vector3(),
    knL: new Vector3(),
    knR: new Vector3(),
    anL: new Vector3(),
    anR: new Vector3(),
    a: new Vector3(),
    b: new Vector3(),
    c: new Vector3(),
    d: new Vector3(),
  };

  constructor(ids: IdAllocator, options: FigureOptions = {}) {
    this.ids = ids;
    this.ghost = options.ghostColor !== undefined;
    this.ghostColor = options.ghostColor ?? 0;
    this.rig.scale.setScalar(FIGURE_HEIGHT / RIG_HEIGHT);
    this.group.add(this.rig);
    // Drawn after the doorways: a limb already through one is seen in it. Each group sets the
    // order of what is in it, the rig as well as the whole
    this.group.renderOrder = ORDER_FIGURE;
    this.rig.renderOrder = ORDER_FIGURE;
    this.build();
    if (!this.ghost) this.lightJets();
  }

  /**
   * Marks each part to be drawn the way of the other side of a door when `across` says so of
   * its middle in world space (null: none is); valid after `setPose` and a matrix update of the
   * group. Returns true when any part is.
   */
  markAcross(across: ((middle: Vector3) => boolean) | null): boolean {
    let any = this.suit?.markAcross(across) ?? false;
    for (const mesh of Object.values(this.parts)) {
      const flag = (mesh.material as ShaderMaterial).uniforms?.uAcross;
      if (!flag) continue;
      const on = across !== null && mesh.visible && across(mesh.getWorldPosition(this.middle));
      flag.value = on ? 1 : 0;
      any ||= on;
    }
    return any;
  }

  /** World position of a wrist; valid after `setPose` and a matrix update of the group. */
  handWorld(side: "L" | "R", out: Vector3): Vector3 {
    out.copy(side === "L" ? this.j.wrL : this.j.wrR);
    return this.rig.localToWorld(out);
  }

  /** The way the visor faces in world space; valid after a matrix update of the group. */
  gazeWorld(out: Vector3): Vector3 {
    return out.copy(this.rigAt.helmet.z).transformDirection(this.rig.matrixWorld);
  }

  /** Turns the jets to their next drawing; call on the animation beat. */
  setBeat(beat: number): void {
    for (const { jet } of this.jets) jet.setBeat(beat);
  }

  /** Puts the modelled suit on: every part it has takes the place of the solids standing in. */
  dress(model: SuitModel): void {
    this.suit?.dispose();
    this.suit = new Suit(this.rig, this.ids, model, this.ghost ? this.ghostColor : null);
    for (const name of model.parts.keys()) {
      for (const solid of STAND_INS[name] ?? []) {
        this.parts[solid]?.removeFromParent();
        delete this.parts[solid];
      }
    }
    for (const jet of this.jets) onTorso(model.anchors[`nozzle${jet.side}`] ?? NOZZLES[jet.side], jet.from);
    this.setPose(this.lastPose);
  }

  setPose(pose: FigurePose): void {
    this.lastPose = pose;
    solveRig(pose, this.rigAt);
    this.suit?.pose(this.rigAt, pose);
    this.poseJets(pose.jet);
    this.poseSolids(pose);
  }

  private poseJets(power: number): void {
    const { y, x } = this.rigAt.torso;
    for (const { jet, from } of this.jets) {
      jet.setPower(power);
      const down = this.j.a.copy(y).multiplyScalar(-1);
      jet.mesh.quaternion.setFromRotationMatrix(jetTurn(down, x, this.basis));
      outOfJoint(this.rigAt, "torso", from, jet.mesh.position);
    }
  }

  /** Places the solids that stand in for parts without a model. */
  private poseSolids(pose: FigurePose): void {
    const j = this.j;
    const spine = j.a.copy(pose.spine).normalize();
    const spineDir = new Vector3().copy(spine);
    j.chest.copy(pose.pelvis).addScaledVector(spineDir, BONE.torso);

    // Shoulder line: across the spine, turned by the twist
    j.side.copy(X).addScaledVector(spineDir, -X.dot(spineDir)).normalize();
    j.front.crossVectors(j.side, spineDir).normalize();
    const cos = Math.cos(pose.twist);
    const sin = Math.sin(pose.twist);
    const side = new Vector3().copy(j.side).multiplyScalar(cos).addScaledVector(j.front, -sin);
    const front = new Vector3().crossVectors(side, spineDir).normalize();
    j.side.copy(side);
    j.front.copy(front);

    j.shL.copy(j.chest).addScaledVector(side, BONE.shoulder).addScaledVector(spineDir, -1);
    j.shR.copy(j.chest).addScaledVector(side, -BONE.shoulder).addScaledVector(spineDir, -1);
    j.hipL.copy(pose.pelvis).addScaledVector(X, BONE.hip).addScaledVector(spineDir, -5);
    j.hipR.copy(pose.pelvis).addScaledVector(X, -BONE.hip).addScaledVector(spineDir, -5);

    for (const s of ["L", "R"] as const) {
      j[`el${s}`].copy(this.rigAt[`forearm${s}`].at);
      j[`wr${s}`].copy(this.rigAt[`hand${s}`].at);
      j[`kn${s}`].copy(this.rigAt[`shank${s}`].at);
      j[`an${s}`].copy(this.rigAt[`shoe${s}`].at);
    }

    // Trunk
    this.block("hips", j.b.copy(pose.pelvis).addScaledVector(spineDir, -3), X, spineDir);
    this.block("belt", j.b.copy(pose.pelvis).addScaledVector(spineDir, 6), side, spineDir);
    this.span(
      "torso",
      j.b.copy(pose.pelvis).addScaledVector(spineDir, 5),
      j.c.copy(j.chest).addScaledVector(spineDir, -3),
      side,
    );
    this.block("yoke", j.b.copy(j.chest).addScaledVector(spineDir, -2), side, spineDir);
    this.block("neck", j.b.copy(j.chest).addScaledVector(spineDir, 6), side, spineDir);

    // Head
    j.gaze.copy(pose.head).normalize();
    j.headC.copy(j.chest).addScaledVector(spineDir, 20).addScaledVector(j.gaze, 1.5);
    j.headSide.crossVectors(spineDir, j.gaze).normalize();
    j.headUp.crossVectors(j.gaze, j.headSide).normalize();
    this.block("helmet", j.headC, j.headSide, j.headUp);
    this.block("visor", j.b.copy(j.headC).addScaledVector(j.gaze, 4.8), j.headSide, j.headUp);
    j.c.copy(j.gaze).multiplyScalar(0.72).addScaledVector(j.headUp, 0.5);
    j.c.addScaledVector(j.headSide, 0.48).normalize();
    this.block(
      "glint",
      j.b.copy(j.headC).addScaledVector(j.gaze, 4.8).addScaledVector(j.c, 10.6),
      j.headSide,
      j.c,
    );
    this.block("earL", j.b.copy(j.headC).addScaledVector(j.headSide, 13), j.gaze, j.headSide);
    this.block("earR", j.b.copy(j.headC).addScaledVector(j.headSide, -13), j.gaze, j.headSide);

    // Jetpack
    const back = j.d.copy(front).multiplyScalar(-1);
    this.block(
      "pack",
      j.b.copy(j.chest).addScaledVector(spineDir, -15).addScaledVector(back, 13),
      side,
      spineDir,
    );
    for (const [name, sign] of [
      ["L", 1],
      ["R", -1],
    ] as const) {
      const tank = j.b.copy(j.chest).addScaledVector(spineDir, -17).addScaledVector(back, 19);
      tank.addScaledVector(side, 7.8 * sign);
      this.block(`tank${name}`, tank, side, spineDir);
      this.block(`nozzle${name}`, j.c.copy(tank).addScaledVector(spineDir, -19), side, spineDir);
    }

    // Arms
    this.arm("L", j.shL, j.elL, j.wrL, side);
    this.arm("R", j.shR, j.elR, j.wrR, side);

    // Legs
    this.leg("L", j.hipL, j.knL, j.anL, pose.toeL);
    this.leg("R", j.hipR, j.knR, j.anR, pose.toeR);
  }

  dispose(): void {
    this.suit?.dispose();
    for (const { jet } of this.jets) jet.dispose();
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.group.removeFromParent();
  }

  private arm(
    s: "L" | "R",
    shoulder: Vector3,
    elbow: Vector3,
    wrist: Vector3,
    side: Vector3,
  ): void {
    const j = this.j;
    this.block(`shoulder${s}`, shoulder, side, Y);
    this.span(`upperArm${s}`, shoulder, elbow, side);
    this.block(`elbow${s}`, elbow, side, Y);
    const out = j.b.copy(elbow).addScaledVector(shoulder, -0.5).addScaledVector(wrist, -0.5);
    if (out.lengthSq() < 1e-4) out.copy(side);
    out.normalize();
    const along = j.c.subVectors(wrist, elbow).normalize();
    this.block(`elbowPad${s}`, j.d.copy(elbow).addScaledVector(out, 3.6), along, out);
    this.span(`forearm${s}`, elbow, wrist, side);
    this.block(`hand${s}`, j.d.copy(wrist).addScaledVector(along, 6), out, along);
  }

  private leg(s: "L" | "R", hip: Vector3, knee: Vector3, ankle: Vector3, toe: Vector3): void {
    const j = this.j;
    this.block(`hip${s}`, hip, X, Y);
    this.span(`thigh${s}`, hip, knee, X);
    this.block(`knee${s}`, knee, X, Y);
    const out = j.b.copy(knee).addScaledVector(hip, -0.5).addScaledVector(ankle, -0.5);
    if (out.lengthSq() < 1e-4) out.copy(Z);
    out.normalize();
    const shin = j.c.subVectors(ankle, knee).normalize();
    this.block(`kneePad${s}`, j.d.copy(knee).addScaledVector(out, 4.4), shin, out);
    this.span(`shank${s}`, knee, ankle, X);
    this.block(`collar${s}`, j.d.copy(ankle).addScaledVector(shin, -3), X, shin);

    // Foot frame: z along the toe, y as close to "up the shin" as that allows
    const toeDir = new Vector3().copy(toe).normalize();
    const up = new Vector3().copy(shin).multiplyScalar(-1);
    up.addScaledVector(toeDir, -up.dot(toeDir));
    if (up.lengthSq() < 1e-4) up.copy(Y).addScaledVector(toeDir, -Y.dot(toeDir));
    up.normalize();
    const across = new Vector3().crossVectors(up, toeDir).normalize();
    const foot = j.d.copy(ankle).addScaledVector(toeDir, 6.5).addScaledVector(up, -4.5);
    this.block(`foot${s}`, foot, across, up);
    this.block(`sole${s}`, j.d.addScaledVector(up, -5.2).addScaledVector(toeDir, 0.6), across, up);
    this.block(`toe${s}`, j.d.addScaledVector(up, 4.4).addScaledVector(toeDir, 9.5), across, up);
  }

  /** Puts a part at `at`, its local x along `xDir` and local y along `yDir`. */
  private block(name: string, at: Vector3, xDir: Vector3, yDir: Vector3): void {
    const mesh = this.parts[name];
    if (!mesh) return;
    const y = new Vector3().copy(yDir).normalize();
    const z = new Vector3().crossVectors(xDir, y);
    if (z.lengthSq() < 1e-6) z.crossVectors(Math.abs(y.z) < 0.9 ? Z : X, y);
    z.normalize();
    const x = new Vector3().crossVectors(y, z);
    this.basis.makeBasis(x, y, z);
    mesh.quaternion.setFromRotationMatrix(this.basis);
    mesh.position.copy(at);
  }

  /** Stretches a part from `from` to `to`, keeping its local x near `xHint`. */
  private span(name: string, from: Vector3, to: Vector3, xHint: Vector3): void {
    const mesh = this.parts[name];
    if (!mesh) return;
    const dir = new Vector3().subVectors(to, from);
    const length = Math.max(dir.length(), 0.01);
    this.block(name, new Vector3().addVectors(from, to).multiplyScalar(0.5), xHint, dir);
    mesh.scale.y = length;
  }

  private add(
    name: string,
    geometry: BufferGeometry,
    size: [number, number, number],
    paint: Paint,
  ): void {
    const id = this.ids.take();
    const material = this.ghost
      ? ghostMaterial(this.ghostColor, id)
      : toonMaterial({ ...paint, id, near: true, sunLight: 1, group: "figure" });
    const mesh = new Mesh(geometry, material);
    mesh.scale.set(size[0], size[1], size[2]);
    if (this.ghost) mesh.layers.set(LAYER_GHOST);
    else if (paint.lit !== false) mesh.layers.enable(LAYER_CASTER);
    this.materials.push(material);
    this.parts[name] = mesh;
    this.rig.add(mesh);
  }

  /** A jet under each nozzle; an afterimage has none. */
  private lightJets(): void {
    for (const [i, side] of (["L", "R"] as const).entries()) {
      const jet = new Jet(3 + i * 11, JET.length, JET.breadth);
      jet.setPower(0);
      this.rig.add(jet.mesh);
      this.jets.push({ jet, side, from: onTorso(NOZZLES[side], new Vector3()) });
    }
  }

  private build(): void {
    const keep = <T extends BufferGeometry>(geometry: T): T => {
      this.geometries.push(geometry);
      return geometry;
    };
    const sphere = keep(new SphereGeometry(1, 20, 14));
    const tube = keep(new CylinderGeometry(1, 1, 1, 16, 1));
    const taper = keep(new CylinderGeometry(0.84, 1, 1, 16, 1));
    const flare = keep(new CylinderGeometry(1.2, 1, 1, 16, 1));
    const box = keep(new BoxGeometry(1, 1, 1));

    const suit = INK.suit;
    const red = INK.burgundy;

    this.add("hips", sphere, [15.5, 11.5, 11.5], {
      color: suit,
      color2: red,
      pattern: "sides",
      params: [0.6, 0, 0],
    });
    this.add("belt", tube, [14.4, 4.4, 10.8], { color: INK.joint });
    this.add("torso", flare, [13.4, 1, 10.2], {
      color: suit,
      color2: red,
      pattern: "stripes",
      params: [0.5, 0.17, 0],
    });
    this.add("yoke", sphere, [22, 9.5, 12.5], { color: suit });
    this.add("neck", tube, [7, 7, 7], { color: INK.joint });
    this.add("helmet", sphere, [13.8, 13.8, 13.8], {
      color: suit,
      color2: red,
      pattern: "stripes",
      params: [0, 0.16, 0],
    });
    this.add("visor", sphere, [11.6, 10.6, 11.6], { color: INK.visor, lit: false });
    this.add("glint", sphere, [2.6, 1, 4.2], { color: INK.white, lit: false });
    this.add("earL", tube, [4.6, 3.4, 4.6], { color: red });
    this.add("earR", tube, [4.6, 3.4, 4.6], { color: red });

    this.add("pack", box, [25, 30, 11], { color: INK.steel });
    for (const s of ["L", "R"]) {
      this.add(`tank${s}`, tube, [6.4, 32, 6.4], {
        color: suit,
        color2: red,
        pattern: "ring",
        params: [0, 0.12, 0.34],
      });
      this.add(`nozzle${s}`, flare, [4.2, 7, 4.2], { color: INK.joint });
    }

    for (const s of ["L", "R"]) {
      this.add(`shoulder${s}`, sphere, [8.8, 8.8, 8.8], { color: suit });
      this.add(`upperArm${s}`, taper, [6.5, 1, 6.5], {
        color: suit,
        color2: red,
        pattern: "ring",
        params: [0, -0.2, 0.18],
      });
      this.add(`elbow${s}`, sphere, [6.2, 6.2, 6.2], { color: INK.joint });
      this.add(`elbowPad${s}`, sphere, [6.4, 3.2, 5.4], { color: INK.pad });
      this.add(`forearm${s}`, taper, [5.7, 1, 5.7], {
        color: suit,
        color2: red,
        pattern: "ring",
        params: [0, 0.22, 0.6],
      });
      this.add(`hand${s}`, sphere, [4.6, 7.2, 3.4], { color: suit });

      this.add(`hip${s}`, sphere, [9.4, 9.4, 9.4], { color: suit });
      this.add(`thigh${s}`, taper, [9.4, 1, 9.4], {
        color: suit,
        color2: red,
        pattern: "sides",
        params: [0.45, 0, 0],
      });
      this.add(`knee${s}`, sphere, [7.6, 7.6, 7.6], { color: INK.joint });
      this.add(`kneePad${s}`, sphere, [7.8, 3.8, 6.6], { color: INK.pad });
      this.add(`shank${s}`, taper, [7.1, 1, 7.1], {
        color: suit,
        color2: INK.joint,
        pattern: "ring",
        params: [0, 0.12, 0.6],
      });
      this.add(`collar${s}`, tube, [6.6, 11, 6.6], { color: red });
      this.add(`foot${s}`, box, [10, 8, 21], { color: red });
      this.add(`toe${s}`, sphere, [5.2, 4.2, 6.5], { color: suit });
      this.add(`sole${s}`, box, [11.4, 3.6, 26], { color: INK.white });
    }
  }
}
