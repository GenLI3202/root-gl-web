/**
 * The trail behind a thrown ball: a bright ribbon on a dark edge, as broad on screen however far
 * the ball is, tapering to nothing at its tail. It always turns its flat side to the eye.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, type ShaderMaterial, Vector3 } from "three";
import { FLAT_ID, toonMaterial } from "./materials";
import { INK } from "./palette";

/** Points along the trail at most. */
export const TRAIL_POINTS = 64;
/** Breadth at the ball in CSS pixels, and how far behind the other each ribbon lies. */
const RIBBONS: readonly { ink: number; breadth: number; back: number }[] = [
  { ink: INK.black, breadth: 13, back: 0.004 },
  { ink: INK.yellowPale, breadth: 8, back: 0 },
];

/** Share of its breadth the trail has `at` (0 the tail, 1 the ball). */
export function taper(at: number): number {
  return Math.min(1, Math.max(0, at)) ** 0.6;
}

const along = new Vector3();
const toEye = new Vector3();
const across = new Vector3();
const middle = new Vector3();

/**
 * Writes the two edges of a ribbon through `points` (x y z each, the tail first) to `out`, six
 * numbers a point. `pixel` is the size of a CSS pixel one unit from the eye.
 */
export function ribbon(
  points: ArrayLike<number>,
  count: number,
  eye: Vector3,
  pixel: number,
  breadth: number,
  back: number,
  out: Float32Array,
): void {
  for (let i = 0; i < count; i++) {
    const before = Math.max(0, i - 1) * 3;
    const after = Math.min(count - 1, i + 1) * 3;
    along.set(points[after] - points[before], points[after + 1] - points[before + 1], points[after + 2] - points[before + 2]);
    middle.set(points[i * 3], points[i * 3 + 1], points[i * 3 + 2]);
    toEye.subVectors(eye, middle);
    const distance = toEye.length();
    across.crossVectors(along, toEye);
    // Flown straight away from the eye there is no across: any will do, it is a point there
    if (across.lengthSq() < 1e-12) across.set(0, 1, 0);
    across.normalize().multiplyScalar(0.5 * breadth * pixel * distance * taper(i / Math.max(1, count - 1)));
    middle.addScaledVector(toEye, -back);
    out[i * 6] = middle.x - across.x;
    out[i * 6 + 1] = middle.y - across.y;
    out[i * 6 + 2] = middle.z - across.z;
    out[i * 6 + 3] = middle.x + across.x;
    out[i * 6 + 4] = middle.y + across.y;
    out[i * 6 + 5] = middle.z + across.z;
  }
}

export class BallTrail {
  readonly group = new Group();
  private readonly ribbons: { mesh: Mesh; edges: BufferAttribute }[] = [];

  constructor() {
    const index: number[] = [];
    for (let i = 0; i < TRAIL_POINTS - 1; i++) {
      index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    for (const { ink } of RIBBONS) {
      const edges = new BufferAttribute(new Float32Array(TRAIL_POINTS * 6), 3);
      const geometry = new BufferGeometry().setAttribute("position", edges).setIndex(index);
      geometry.setAttribute("normal", new BufferAttribute(new Float32Array(TRAIL_POINTS * 6), 3));
      const mesh = new Mesh(geometry, toonMaterial({ color: ink, id: FLAT_ID, lit: false, doubleSided: true }));
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.ribbons.push({ mesh, edges });
    }
    this.group.visible = false;
  }

  /** Draws the trail through `count` points, the ball last; fewer than two put it away. */
  draw(points: ArrayLike<number>, count: number, eye: Vector3, pixel: number): void {
    this.group.visible = count > 1;
    if (count < 2) return;
    this.ribbons.forEach(({ mesh, edges }, k) => {
      ribbon(points, count, eye, pixel, RIBBONS[k].breadth, RIBBONS[k].back, edges.array as Float32Array);
      edges.needsUpdate = true;
      mesh.geometry.setDrawRange(0, (count - 1) * 6);
    });
  }

  hide(): void {
    this.group.visible = false;
  }

  dispose(): void {
    for (const { mesh } of this.ribbons) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
  }
}
