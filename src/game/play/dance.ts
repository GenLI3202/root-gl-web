import {
  type Camera,
  CatmullRomCurve3,
  Group,
  Mesh,
  type Scene,
  type ShaderMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { FIRE_RATE, Sun } from "../render/fire";
import { FLAT_ID, type IdAllocator, toonMaterial } from "../render/materials";
import { INK } from "../render/palette";
import type { Vec3 } from "../sim/types";
import type { HoopPlacement } from "../stage";
import { DANCE, DANCE_HOOP, dancePoint, danceSunAt } from "./dance-map";

const PATH_POINTS = 96;

/** The dance of the three suns as it is drawn: the suns, the pencil line of the eight, the ring. */
export class Dance {
  readonly group = new Group();
  readonly placement: HoopPlacement = {
    center: new Vector3(DANCE_HOOP.center.x, DANCE_HOOP.center.y, DANCE_HOOP.center.z),
    normal: new Vector3(DANCE_HOOP.normal.x, DANCE_HOOP.normal.y, DANCE_HOOP.normal.z),
    radius: DANCE_HOOP.radius,
    tube: DANCE_HOOP.tube,
  };
  private readonly suns: Sun[] = [];
  private readonly extras: Mesh[] = [];
  private readonly at: Vec3 = { x: 0, y: 0, z: 0 };

  constructor(scene: Scene, ids: IdAllocator) {
    for (let i = 0; i < 3; i++) {
      const sun = new Sun(DANCE.sunRadius);
      this.suns.push(sun);
      this.group.add(sun.group);
    }
    const points: Vector3[] = [];
    for (let i = 0; i < PATH_POINTS; i++) {
      dancePoint(i / PATH_POINTS, this.at);
      points.push(new Vector3(this.at.x, this.at.y, this.at.z));
    }
    const line = new Mesh(
      new TubeGeometry(new CatmullRomCurve3(points, true), PATH_POINTS * 2, 0.06, 4, true),
      toonMaterial({ color: INK.violetLight, id: FLAT_ID, lit: false }),
    );
    const ring = new Mesh(
      new TorusGeometry(this.placement.radius, this.placement.tube, 6, 48),
      toonMaterial({ color: INK.yellowPale, id: ids.take(), lit: false }),
    );
    ring.position.copy(this.placement.center);
    ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), this.placement.normal);
    this.extras.push(line, ring);
    this.group.add(line, ring);
    scene.add(this.group);
    this.update(0, null);
  }

  /** Puts the suns where they are at time `t` and turns their flames to the camera. */
  update(t: number, camera: Camera | null): void {
    for (let i = 0; i < 3; i++) {
      danceSunAt(i, t, this.at);
      this.suns[i].group.position.set(this.at.x, this.at.y, this.at.z);
      this.suns[i].setBeat(Math.floor(t * FIRE_RATE));
      if (camera) this.suns[i].face(camera);
    }
  }

  dispose(): void {
    for (const sun of this.suns) sun.dispose();
    for (const mesh of this.extras) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
  }
}
