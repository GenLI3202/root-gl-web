/**
 * The modelled space suit: stiff parts from the model pack, each hung on its joint of the rig.
 * Only left limbs are modelled; the right ones are the same parts mirrored.
 */
import { type Group, type Material, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { ModelPack, ModelPart, Point } from "../../models/load";
import { LAYER_CASTER } from "./light";
import { ghostMaterial, type IdAllocator, modelMaterial } from "./materials";
import { LAYER_GHOST } from "./pipeline";
import type { FigurePose, Grasp } from "./poses";
import { type JointName, partMatrix, type Rig } from "./rig";

/** Scene units in one metre of a model: the figure is three units tall. */
const UNITS_PER_METRE = 3 / 1.76;

/** Every part of the suit, and the joint (without its side) it hangs on. */
const CENTRE = {
  hips: "hips",
  waist: "waist",
  torso: "torso",
  pack: "torso",
  neck: "neck",
  helmet: "helmet",
  visor: "helmet",
} as const;
const LIMBS = {
  upperArm: "upperArm",
  elbow: "elbow",
  forearm: "forearm",
  "hand-open": "hand",
  "hand-grip": "hand",
  "hand-relax": "hand",
  "hand-fist": "hand",
  "hand-point": "hand",
  thigh: "thigh",
  knee: "knee",
  shank: "shank",
  shoe: "shoe",
} as const;

export const SUIT_PARTS: readonly string[] = [...Object.keys(CENTRE), ...Object.keys(LIMBS)];

/** What the figure needs of the model pack. */
export interface SuitModel {
  parts: ReadonlyMap<string, ModelPart>;
  /** Named points, in metres, in the frame the whole figure was modelled in. */
  anchors: Readonly<Record<string, Point>>;
}

/** The parts of the suit found in `pack`, whichever of its models they sit in. */
export function suitOf(pack: ModelPack): SuitModel {
  const parts = new Map<string, ModelPart>();
  const anchors: Record<string, Point> = {};
  for (const model of pack.values()) {
    for (const [name, part] of model.parts) {
      if (SUIT_PARTS.includes(name)) parts.set(name, part);
    }
    Object.assign(anchors, model.anchors);
  }
  return { parts, anchors };
}

interface Worn {
  mesh: Mesh;
  joint: JointName;
  mirrored: boolean;
  /** Set on a hand: the side it is on and what it does. */
  hand?: { side: "L" | "R"; grasp: Grasp };
  /** Its middle in its own frame: the joint is at one end of a limb. */
  middle: Vector3;
}

export class Suit {
  /** Names of the parts the pack had. */
  readonly names: ReadonlySet<string>;
  private readonly worn: Worn[] = [];
  private readonly materials: Material[] = [];

  /** `ghostColor` draws the suit as an afterimage: edges only, in that colour. */
  constructor(
    private readonly root: Group,
    private readonly ids: IdAllocator,
    model: SuitModel,
    private readonly ghostColor: number | null,
  ) {
    this.names = new Set(model.parts.keys());
    for (const [name, joint] of Object.entries(CENTRE)) this.wear(model, name, joint, false);
    for (const [name, joint] of Object.entries(LIMBS)) {
      this.wear(model, name, `${joint}L`, false);
      this.wear(model, name, `${joint}R`, true);
    }
  }

  pose(rig: Rig, pose: FigurePose): void {
    for (const { mesh, joint, mirrored, hand } of this.worn) {
      partMatrix(rig[joint], mirrored, mesh.matrix);
      mesh.matrixWorldNeedsUpdate = true;
      if (hand) mesh.visible = hand.grasp === this.graspOf(pose, hand.side);
    }
  }

  /** Calls `mark` with the middle of every visible part in world space and sets its flag. */
  markAcross(across: ((middle: Vector3) => boolean) | null): boolean {
    let any = false;
    for (const { mesh, middle } of this.worn) {
      const flag = (mesh.material as ShaderMaterial).uniforms.uAcross;
      if (!flag) continue;
      const on = across !== null && mesh.visible && across(mesh.localToWorld(scratch.copy(middle)));
      flag.value = on ? 1 : 0;
      any ||= on;
    }
    return any;
  }

  dispose(): void {
    for (const { mesh } of this.worn) mesh.removeFromParent();
    for (const material of this.materials) material.dispose();
  }

  /** The hand for a pose; a gesture the pack does not have falls back on the loose hand. */
  private graspOf(pose: FigurePose, side: "L" | "R"): Grasp {
    const wanted = pose[`grasp${side}`] ?? "relax";
    return this.names.has(`hand-${wanted}`) ? wanted : "relax";
  }

  private wear(model: SuitModel, name: string, joint: JointName, mirrored: boolean): void {
    const part = model.parts.get(name);
    if (!part) return;
    const id = this.ids.take();
    const material = this.ghostColor === null
      ? modelMaterial({
          id,
          near: true,
          sunLight: 1,
          group: "figure",
          hatch: [0.12, 1, 0.08, UNITS_PER_METRE],
        })
      : ghostMaterial(this.ghostColor, id);
    this.materials.push(material);
    const mesh = new Mesh(part.geometry, material);
    mesh.matrixAutoUpdate = false;
    // Limbs swing further than the box of the part at rest
    mesh.frustumCulled = false;
    if (this.ghostColor === null) mesh.layers.enable(LAYER_CASTER);
    else mesh.layers.set(LAYER_GHOST);
    const middle = part.geometry.boundingSphere?.center.clone() ?? new Vector3();
    const grasp = name.startsWith("hand-") ? (name.slice(5) as Grasp) : null;
    const side = joint.endsWith("R") ? "R" : "L";
    this.worn.push({ mesh, joint, mirrored, middle, hand: grasp ? { side, grasp } : undefined });
    this.root.add(mesh);
  }
}

const scratch = new Vector3();

/** A point given in the frame of the whole model, in the frame of the torso, in centimetres. */
export function onTorso(point: Point, out: Vector3): Vector3 {
  return out.set(point[0], point[1] - 1.025, point[2]).multiplyScalar(100);
}

/** Puts a point of a joint's own frame (centimetres) into the space of the figure. */
export function outOfJoint(rig: Rig, joint: JointName, point: Vector3, out: Vector3): Vector3 {
  return out.copy(point).applyMatrix4(partMatrix(rig[joint], false, matrix).scale(CENTI));
}

const matrix = new Matrix4();
const CENTI = new Vector3(0.01, 0.01, 0.01);
