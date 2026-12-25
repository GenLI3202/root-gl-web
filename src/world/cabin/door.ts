/**
 * The way into the cabin's room, in the scene: one lattice panel behind the round entrance, which
 * slides aside along the wall before whoever comes up to it, and what is seen of the room from
 * outside while the room itself is not drawn: a shallow stand-in behind the moon window and the
 * lattice, with lit shelves and a lamp. Both models are told in the cabin's own frame, the panel
 * shut (`tools/models/src/world/cabin-door.mjs`, `cabin-within.mjs`).
 */
import { Matrix4, Mesh } from "three";
import type { BufferGeometry, Material, Scene } from "three";
import { smoothstep } from "../noise";
import { LAYER_MAIN_ONLY, LAYER_MIRROR_ONLY } from "../render/pipeline";
import { DOOR } from "./plan";

export interface DoorOptions {
  scene: Scene;
  material: Material;
  /** The cabin's own frame in the valley */
  frame: Matrix4;
  /** The panel as it is looked at, and as the lake holds it */
  leaf: BufferGeometry;
  mirrored: BufferGeometry;
  /** The room as it is seen from outside, in the picture and in the lake; null where there is none */
  within: BufferGeometry | null;
  withinMirrored: BufferGeometry | null;
}

export interface CabinDoor {
  /** How far the panel has slid aside: 0 shut, 1 clear of the entrance */
  slide(open: number): void;
  /** The stand-in gives way to the room itself while that is drawn, and comes back after it */
  giveWay(toRoom: boolean): void;
  /** Finer shapes have come */
  refine(leaf: BufferGeometry, within: BufferGeometry | null): void;
}

export function createDoor(options: DoorOptions): CabinDoor {
  const { scene, material, frame } = options;
  const aside = new Matrix4();

  const hang = (geometry: BufferGeometry, name: string, layer: number): Mesh => {
    const mesh = new Mesh(geometry, material);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    mesh.layers.set(layer);
    mesh.matrix.copy(frame);
    mesh.updateMatrixWorld(true);
    scene.add(mesh);
    return mesh;
  };
  const leaf = hang(options.leaf, "cabin-door", LAYER_MAIN_ONLY);
  const mirrored = hang(options.mirrored, "cabin-door-mirrored", LAYER_MIRROR_ONLY);
  const within = options.within && hang(options.within, "cabin-within", LAYER_MAIN_ONLY);
  // In the lake the room is never drawn itself: there the stand-in stays
  if (options.withinMirrored) hang(options.withinMirrored, "cabin-within-mirrored", LAYER_MIRROR_ONLY);

  return {
    slide(open: number): void {
      // It sets off and comes to rest gently, as a hand would move it
      aside.makeTranslation(0, 0, DOOR.slide * smoothstep(0, 1, open));
      leaf.matrix.copy(frame).multiply(aside);
      leaf.updateMatrixWorld(true);
      mirrored.matrix.copy(leaf.matrix);
      mirrored.updateMatrixWorld(true);
    },
    giveWay(toRoom: boolean): void {
      if (within) within.visible = !toRoom;
    },
    refine(next: BufferGeometry, finer: BufferGeometry | null): void {
      leaf.geometry = next;
      if (within && finer) within.geometry = finer;
    },
  };
}
