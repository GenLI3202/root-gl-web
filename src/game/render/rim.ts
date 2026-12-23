/**
 * The hoop as the print of a dunk has it: a painted steel rim with a net of cord hanging from
 * it, in place of the ring of fire. Built one unit in radius, its net hanging along local +z.
 */
import {
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Quaternion,
  type ShaderMaterial,
  TorusGeometry,
  Vector3,
} from "three";
import { type IdAllocator, THREAD_ID, toonMaterial } from "./materials";
import { INK, rgb } from "./palette";

/** Loops of cord round the rim, and rows of meshes from the rim to the open end. */
const LOOPS = 11;
const ROWS = 4;
/** Thickness of the rim and of the cord, in radii of the rim. */
const RIM_TUBE = 0.055;
const CORD = 0.021;
/** Depth of the net and how wide it still is at the open end. */
const NET_DEPTH = 0.98;
const NET_END = 0.56;

/** A knot of the net: `row` 0 is on the rim; every other row sits half a loop round. */
export function knot(row: number, loop: number): Vector3 {
  const down = row / ROWS;
  const angle = ((loop + (row % 2) * 0.5) / LOOPS) * Math.PI * 2;
  // The cloth hangs in a curve: it draws in fast below the rim, then falls straight
  const reach = 1 + (NET_END - 1) * (1 - (1 - down) ** 1.8);
  return new Vector3(Math.cos(angle) * reach, Math.sin(angle) * reach, down * NET_DEPTH);
}

/** The two knots every piece of cord runs between. */
export function cords(): [Vector3, Vector3][] {
  const out: [Vector3, Vector3][] = [];
  for (let row = 0; row < ROWS; row++) {
    const shift = row % 2 === 0 ? -1 : 1;
    for (let loop = 0; loop < LOOPS; loop++) {
      const from = knot(row, loop);
      out.push([from, knot(row + 1, loop)], [from, knot(row + 1, loop + shift)]);
    }
  }
  return out;
}

export class Rim {
  readonly group = new Group();
  private readonly ring: Mesh;
  private readonly net: InstancedMesh;

  constructor(ids: IdAllocator, radius: number) {
    this.ring = new Mesh(
      new TorusGeometry(1, RIM_TUBE, 12, 96),
      toonMaterial({ color: INK.orangeDeep, id: ids.take(), near: true, group: "hoop" }),
    );
    const pieces = cords();
    this.net = new InstancedMesh(
      new CylinderGeometry(CORD, CORD, 1, 6, 1, true),
      toonMaterial({ color: INK.cream, id: THREAD_ID, near: true, group: "hoop" }),
      pieces.length,
    );
    const up = new Vector3(0, 1, 0);
    pieces.forEach(([a, b], i) => {
      const along = b.clone().sub(a);
      const turn = new Quaternion().setFromUnitVectors(up, along.clone().normalize());
      const middle = a.clone().add(b).multiplyScalar(0.5);
      const m = new Matrix4().compose(middle, turn, new Vector3(1, along.length(), 1));
      this.net.setMatrixAt(i, m);
    });
    this.net.frustumCulled = false;
    this.group.add(this.ring, this.net);
    this.group.scale.setScalar(radius);
    this.group.visible = false;
  }

  /** How much of its length the net hangs down. */
  setNet(depth: number): void {
    this.net.scale.set(1, 1, depth);
  }

  /** The colour of the steel. */
  setColor(hex: number): void {
    (this.ring.material as ShaderMaterial).uniforms.uColor.value.copy(rgb(hex));
  }

  dispose(): void {
    for (const mesh of [this.ring, this.net]) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
  }
}
