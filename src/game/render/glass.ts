/** What the visor mirrors: the sun, the hoop, and the planet in play or the one closest by. */
import { Quaternion, type Object3D, Vector3, Vector4 } from "three";
import { INK, rgb } from "./palette";

/** Dots of a throw line the glass can show. */
export const PATH_POINTS = 14;

/** Shared by every material with glass on it; a radius of 0 leaves a thing out. */
export const GLASS = {
  /** The way the visor faces: the glass is drawn flatter than it is, so what it shows is larger. */
  uGlassAxis: { value: new Vector3(0, 0, 1) },
  uGlassSun: { value: new Vector4(0, 0, 0, 12) },
  uGlassHoop: { value: new Vector4() },
  uGlassHoopAxis: { value: new Vector3(0, 1, 0) },
  uGlassBall: { value: new Vector4() },
  uGlassBallPaint: { value: new Vector3() },
  uGlassFire: { value: rgb(INK.orange) },
  uGlassFlame: { value: rgb(INK.yellow) },
  uGlassNight: { value: rgb(INK.visor) },
  uGlassDusk: { value: rgb(INK.violet) },
  /** Points along the way a throw would go, and how many of them there are. */
  uGlassPath: { value: Array.from({ length: PATH_POINTS }, () => new Vector3()) },
  uGlassPathCount: { value: 0 },
  uGlassPathInk: { value: rgb(INK.white) },
  /** How brightly the visor flares up with the fire of the hoop, 0..1. */
  uGlassFlare: { value: 0 },
};

/** What stands round the visor this frame. */
export interface Mirrored {
  sun: { group: Object3D; radius: number };
  hoop: { group: Object3D; radius: number };
  ball: { group: Object3D; paint: number } | null;
  /** The way the visor faces, in world space. */
  gaze: Vector3;
}

/**
 * Lays the line of a throw on the glass: `count` samples, x y z each; none takes it off. A line
 * that goes in is yellow, as it is in the sky.
 */
export function mirrorPath(points: ArrayLike<number>, count: number, scoring: boolean): void {
  const shown = count > 1 ? PATH_POINTS : 0;
  GLASS.uGlassPathCount.value = shown;
  for (let i = 0; i < shown; i++) {
    // Close by the line sweeps across the glass, far off it hardly moves: most dots go there
    const share = ((i + 1) / PATH_POINTS) ** 3;
    const k = Math.round(share * (count - 1)) * 3;
    GLASS.uGlassPath.value[i].set(points[k], points[k + 1], points[k + 2]);
  }
  GLASS.uGlassPathInk.value.copy(rgb(scoring ? INK.yellow : INK.white));
}

const turn = new Quaternion();
const at = new Vector3();
const size = new Vector3();

/** Points the mirror at what is there; call once a frame before the picture is drawn. */
export function mirror({ sun, hoop, ball, gaze }: Mirrored): void {
  GLASS.uGlassAxis.value.copy(gaze);
  sun.group.getWorldPosition(at);
  GLASS.uGlassSun.value.set(at.x, at.y, at.z, sun.group.visible ? sun.radius : 0);
  hoop.group.updateWorldMatrix(true, false);
  hoop.group.matrixWorld.decompose(at, turn, size);
  GLASS.uGlassHoop.value.set(at.x, at.y, at.z, hoop.radius * size.x);
  GLASS.uGlassHoopAxis.value.set(0, 0, 1).applyQuaternion(turn);
  if (!ball) {
    GLASS.uGlassBall.value.w = 0;
    return;
  }
  ball.group.updateWorldMatrix(true, false);
  ball.group.matrixWorld.decompose(at, turn, size);
  GLASS.uGlassBall.value.set(at.x, at.y, at.z, size.x);
  GLASS.uGlassBallPaint.value.copy(rgb(ball.paint));
}
