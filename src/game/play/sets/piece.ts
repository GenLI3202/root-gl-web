/** What every universe's set is made of, and what they all share on the graphics card. */
import {
  BufferAttribute,
  type BufferGeometry,
  DoubleSide,
  GLSL3,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
} from "three";
import { HATCH_GAP } from "../../render/materials";

/** Values every material of a set reads: written once a frame, for the set in view. */
export class SetUniforms {
  readonly uDrift = { value: new Vector3() };
  /** How far the set has come in since its universe was entered, 0..1. */
  readonly uGrow = { value: 1 };
  /** Seconds, on the wall clock. */
  readonly uTime = { value: 0 };
  /** Height of the picture in device pixels, and the colours of the sky down it. */
  readonly uTall = { value: 1 };
  readonly uGroundTop = { value: new Vector3() };
  readonly uGroundLow = { value: new Vector3() };
  /** Side of the squares the picture is cut into, in device pixels. */
  readonly uCell = { value: 1 };
  /** Where the hoop stands: a set is calm behind it. */
  readonly uHoop = { value: new Vector3() };
  /** Device pixels between two lines of the pen: the measure of every fine pattern. */
  readonly uDot = HATCH_GAP;
}

/** The set of one universe. */
export interface SetPiece {
  readonly group: Group;
  /** Makes its parts one at a time, so that a frame pays for one only. */
  readonly parts: readonly (() => void)[];
  /** Seconds its picture takes to come in. */
  readonly entry: number;
  /** How many of its first parts are too loud to stand behind the ring in a print. */
  readonly loud?: number;
  /** Takes the place of the sun of the stage. */
  readonly hidesSun?: boolean;
}

/** A material of a set, on the shared values and its own. */
export function setMaterial(
  shared: SetUniforms,
  vertexShader: string,
  fragmentShader: string,
  uniforms: ShaderMaterial["uniforms"] = {},
): ShaderMaterial {
  const { uDrift, uGrow, uTime, uTall, uGroundTop, uGroundLow, uDot, uHoop, uCell } = shared;
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader,
    side: DoubleSide,
    uniforms: { uDrift, uGrow, uTime, uTall, uGroundTop, uGroundLow, uDot, uHoop, uCell, ...uniforms },
  });
}

/**
 * Puts a part of a set in its group, drawn after those of a lower `order` and before any way into
 * another universe. Sets stand all round, so none is ever left out.
 */
export function addPart(group: Group, geometry: BufferGeometry, material: ShaderMaterial, order = 0): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order * 0.1;
  group.add(mesh);
  return mesh;
}

/** `shape` drawn once for every item of `values`: per attribute its numbers, item by item. */
export function instanced(shape: BufferGeometry, values: Record<string, number[][]>): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(shape.getIndex());
  for (const name of ["position", "normal"]) geometry.setAttribute(name, shape.getAttribute(name));
  for (const [name, items] of Object.entries(values)) {
    geometry.setAttribute(name, new InstancedBufferAttribute(Float32Array.from(items.flat()), items[0].length));
    geometry.instanceCount = items.length;
  }
  return geometry;
}

/** Collects corners and triangles of strips and sheets, then makes one geometry of them. */
export class SheetBuilder {
  private readonly data: Record<string, { size: number; values: number[] }> = {};
  private readonly index: number[] = [];
  private corners = 0;

  constructor(sizes: Record<string, number>) {
    for (const name of Object.keys(sizes)) this.data[name] = { size: sizes[name], values: [] };
  }

  corner(values: Record<string, readonly number[]>): number {
    for (const name of Object.keys(this.data)) this.data[name].values.push(...values[name]);
    return this.corners++;
  }

  /** Joins a grid of `columns` by `rows` corners, the first of them `from`, row by row. */
  grid(from: number, columns: number, rows: number): void {
    for (let i = 0; i < columns - 1; i++) {
      for (let k = 0; k < rows - 1; k++) {
        const a = from + i * rows + k;
        this.index.push(a, a + rows, a + 1, a + 1, a + rows, a + rows + 1);
      }
    }
  }

  build(into: BufferGeometry): BufferGeometry {
    for (const [name, { size, values }] of Object.entries(this.data)) {
      into.setAttribute(name, new BufferAttribute(Float32Array.from(values), size));
    }
    into.setIndex(this.index);
    return into;
  }
}
