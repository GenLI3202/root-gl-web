/** Straight white lines a ball leaves above it as it drops through the hoop. */
import {
  CylinderGeometry,
  InstancedMesh,
  Matrix4,
  Quaternion,
  type ShaderMaterial,
  Vector3,
} from "three";
import { seeded } from "./bodies";
import { FLAT_ID, toonMaterial } from "./materials";
import { INK } from "./palette";

const COUNT = 8;
/** Breadth of a line, in radii of the ball. */
const BREADTH = 0.036;

export class FallLines {
  readonly mesh: InstancedMesh;
  /** Where each line starts across the ball, how long and how broad it is. */
  private readonly lines: { x: number; z: number; length: number; breadth: number }[] = [];

  constructor() {
    const geometry = new CylinderGeometry(0.25, 1, 1, 5, 1, false);
    geometry.translate(0, 0.5, 0);
    const material = toonMaterial({ color: INK.white, id: FLAT_ID, lit: false });
    this.mesh = new InstancedMesh(geometry, material, COUNT);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    const random = seeded(41);
    for (let i = 0; i < COUNT; i++) {
      this.lines.push({
        x: ((i + 0.5) / COUNT) * 1.7 - 0.85,
        z: (random() - 0.5) * 0.9,
        length: 2.2 + random() * 2.4,
        breadth: 0.6 + random() * 0.9,
      });
    }
  }

  /**
   * Hangs the lines behind a ball at `at` that flies along `down`, `share` (0..1) of them drawn.
   * `round` keeps them off the ball for an eye that follows it from behind.
   */
  place(at: Vector3, radius: number, down: Vector3, share: number, round = false): void {
    const back = down.clone().multiplyScalar(-1).normalize();
    const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), back);
    const start = new Vector3();
    const size = new Vector3();
    const m = new Matrix4();
    this.lines.forEach(({ x, z, length, breadth }, i) => {
      // From the skin of the ball, not from its middle
      const out = Math.hypot(x, z);
      const clear = round ? (1.15 + 0.45 * breadth) / Math.max(out, 0.05) : 1;
      const rise = round ? 0.2 : Math.sqrt(Math.max(0.05, 1 - out * out)) + 0.08;
      start.set(x * clear, rise, z * clear).multiplyScalar(radius).applyQuaternion(turn).add(at);
      const wide = breadth * BREADTH * radius;
      size.set(wide, Math.max(1e-4, length * radius * share), wide);
      this.mesh.setMatrixAt(i, m.compose(start, turn, size));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = share > 0.01;
  }

  hide(): void {
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}
