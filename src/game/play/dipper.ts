import {
  CylinderGeometry,
  Group,
  Mesh,
  OctahedronGeometry,
  type Scene,
  type ShaderMaterial,
  TorusGeometry,
  Vector3,
} from "three";
import { FLAT_ID, type IdAllocator, toonMaterial } from "../render/materials";
import { INK } from "../render/palette";
import type { HoopPlacement } from "../stage";
import { DIPPER_COUNT, DIPPER_HOOP, DIPPER_STARS, DipperLights } from "./dipper-map";

const STAR_SIZE = 1.3;
const STAR_LIT = 2.2;
const LINE_WIDTH = 0.1;
/** The joins between the stars, by their place in the chart; the mouth is left to the ring. */
const JOINS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
];

/** The Dipper as it is drawn: seven sparks, the pencil lines between them and the ring of its mouth. */
export class Dipper {
  readonly group = new Group();
  readonly placement: HoopPlacement = {
    center: new Vector3(DIPPER_HOOP.center.x, DIPPER_HOOP.center.y, DIPPER_HOOP.center.z),
    normal: new Vector3(DIPPER_HOOP.normal.x, DIPPER_HOOP.normal.y, DIPPER_HOOP.normal.z),
    radius: DIPPER_HOOP.radius,
    tube: DIPPER_HOOP.tube,
  };
  private readonly stars: Mesh[] = [];
  private readonly dim: ShaderMaterial;
  private readonly bright: ShaderMaterial;
  private readonly materials: ShaderMaterial[] = [];
  private readonly lights = new DipperLights();
  private spin = 0;

  constructor(scene: Scene, ids: IdAllocator) {
    this.dim = toonMaterial({ color: INK.cream, id: ids.take(), lit: false });
    this.bright = toonMaterial({ color: INK.yellow, id: ids.take(), lit: false });
    const line = toonMaterial({ color: INK.violetLight, id: FLAT_ID, lit: false });
    const rim = toonMaterial({ color: INK.yellowPale, id: ids.take(), lit: false });
    this.materials.push(this.dim, this.bright, line, rim);

    const spark = new OctahedronGeometry(1, 0);
    for (const at of DIPPER_STARS) {
      const star = new Mesh(spark, this.dim);
      star.position.set(at.x, at.y, at.z);
      star.scale.set(STAR_SIZE * 0.6, STAR_SIZE, STAR_SIZE * 0.6);
      this.stars.push(star);
      this.group.add(star);
    }
    const up = new Vector3(0, 1, 0);
    const from = new Vector3();
    const to = new Vector3();
    for (const [i, j] of JOINS) {
      from.set(DIPPER_STARS[i].x, DIPPER_STARS[i].y, DIPPER_STARS[i].z);
      to.set(DIPPER_STARS[j].x, DIPPER_STARS[j].y, DIPPER_STARS[j].z);
      const join = new Mesh(new CylinderGeometry(LINE_WIDTH, LINE_WIDTH, from.distanceTo(to), 5), line);
      join.position.copy(from).add(to).multiplyScalar(0.5);
      join.quaternion.setFromUnitVectors(up, to.sub(from).normalize());
      this.group.add(join);
    }
    const ring = new Mesh(new TorusGeometry(this.placement.radius, this.placement.tube, 6, 56), rim);
    ring.position.copy(this.placement.center);
    ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), this.placement.normal);
    this.group.add(ring);
    scene.add(this.group);
  }

  /** How many of the seven are lit. */
  get lit(): number {
    return this.lights.lit;
  }

  /** Where star `index` is. */
  starAt(index: number, out: Vector3): Vector3 {
    const at = DIPPER_STARS[Math.min(DIPPER_COUNT - 1, Math.max(0, index))];
    return out.set(at.x, at.y, at.z);
  }

  /** Puts the seven out and lights them again, one after another. */
  lightUp(): void {
    this.lights.start();
    for (const star of this.stars) this.paint(star, false);
  }

  /** Shows `lit` stars lit again, as before a basket that was run back over by a rewind. */
  restore(lit: number): void {
    this.lights.restore(lit);
    this.stars.forEach((star, index) => this.paint(star, index < this.lights.lit));
  }

  /** Moves on by `dt` seconds; the star that lights in this frame, or -1. */
  update(dt: number): number {
    this.spin += dt * 0.6;
    for (const star of this.stars) star.rotation.y = this.spin;
    const index = this.lights.update(dt);
    if (index >= 0) this.paint(this.stars[index], true);
    return index;
  }

  dispose(): void {
    for (const child of this.group.children) (child as Mesh).geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.group.removeFromParent();
  }

  private paint(star: Mesh, lit: boolean): void {
    const size = lit ? STAR_LIT : STAR_SIZE;
    star.material = lit ? this.bright : this.dim;
    star.scale.set(size * 0.6, size, size * 0.6);
  }
}
