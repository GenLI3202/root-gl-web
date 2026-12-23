/**
 * Loads the model packs that `tools/models/pack.mjs` writes. A pack holds models by name; a
 * model is one geometry, or several parts that stand on their own pivots (for things that
 * move). Every geometry carries, besides `position` and `normal`:
 *   `color`  display colour in rgb and, in alpha, how much open sky the point sees (0..1)
 *   `_fx`    kind, surface, ridge (128 is flat, above stands out) and glow, 0..255 each
 *   `uv`     only on cut-out cards: the place on the card sheet
 * Kinds and surfaces are named in `tools/models/materials.json`.
 */
import { BufferAttribute, BufferGeometry, Mesh, Vector3 } from "three";
import type { Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export type Point = readonly [number, number, number];

export interface ModelPart {
  name: string;
  /** Vertices relative to `pivot` */
  geometry: BufferGeometry;
  pivot: Point;
}

export interface Model {
  name: string;
  /** The whole model when it is one piece; the first part otherwise */
  geometry: BufferGeometry;
  parts: ReadonlyMap<string, ModelPart>;
  /** Named points the model's source declares, in the model's own frame */
  anchors: Readonly<Record<string, Point>>;
}

export type ModelPack = ReadonlyMap<string, Model>;

/** Quantized positions back to metres, with the node's scale and offset worked in */
function plainGeometry(mesh: Mesh, relativeTo: Object3D): BufferGeometry {
  const matrix = relativeTo.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  const source = mesh.geometry;
  const packed = source.getAttribute("position");
  const position = new Float32Array(packed.count * 3);
  const point = new Vector3();
  for (let i = 0; i < packed.count; i += 1) {
    point.fromBufferAttribute(packed, i).applyMatrix4(matrix).toArray(position, i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  for (const name of ["normal", "color", "_fx", "uv"]) {
    if (source.hasAttribute(name)) geometry.setAttribute(name, source.getAttribute(name));
  }
  geometry.setIndex(source.getIndex());
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}

function firstMesh(root: Object3D): Mesh | null {
  let found: Mesh | null = null;
  root.traverse((node) => {
    if (!found && node instanceof Mesh) found = node;
  });
  return found;
}

function readModel(root: Object3D): Model {
  const name = String(root.userData.model);
  const parts = new Map<string, ModelPart>();
  const jointed = root.children.filter((child) => child.userData.part === true);
  for (const holder of jointed.length > 0 ? jointed : [root]) {
    const mesh = firstMesh(holder);
    if (!mesh) continue;
    const pivot = jointed.length > 0 ? holder.position.toArray() : ([0, 0, 0] as const);
    const title = jointed.length > 0 ? holder.name : name;
    parts.set(title, { name: title, geometry: plainGeometry(mesh, holder), pivot });
  }
  const [first] = parts.values();
  if (!first) throw new Error(`Model "${name}" has no geometry`);
  return { name, geometry: first.geometry, parts, anchors: root.userData.anchors ?? {} };
}

/** Fetches and unpacks one pack. The caller owns the geometries and disposes of them. */
export async function loadPack(url: string): Promise<ModelPack> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.loadAsync(url);
  scene.updateMatrixWorld(true);
  const pack = new Map<string, Model>();
  scene.traverse((node) => {
    if (typeof node.userData.model === "string") {
      const model = readModel(node);
      pack.set(model.name, model);
    }
  });
  return pack;
}
