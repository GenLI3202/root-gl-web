/** The great ringed planet far beyond the system. Nobody ever gets there. */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  GLSL3,
  Matrix4,
  Mesh,
  Quaternion,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  Vector4,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SUN_HOOP } from "../sim/system";
import type { Vec3 } from "../sim/types";
import type { SkyPaint } from "./fire";
import { ORDER_GIANT } from "./lake";
import { HATCH_GAP } from "./materials";
import { INK, rgb, SPACE } from "./palette";
import { GIANT_FRAGMENT, GIANT_VERTEX } from "./shaders/giant";

/** How it hangs in the sky for one format of the picture. */
export interface GiantSeat {
  /**
   * So far off that crossing the whole system moves it by a few degrees only, and at the edge of
   * the view from the start of the game, clear of the sun, the hoop, the door and the figure.
   */
  place: Vector3;
  radius: number;
  /** Its axis leans in that view, so that the rings lie as a slanted ellipse. */
  axis: Vector3;
  /** Direction to its day: the side of the sun, and from behind, which leaves a crescent. */
  day: Vector3;
  /**
   * Angles between the hoop and its middle, in radians: from the wider one inward it dissolves,
   * inside the narrower it is gone, so the hoop always stands on clear night.
   */
  clear: { from: number; to: number };
}

/** Lying: at the lower right of the first view. */
export const SEAT_WIDE: GiantSeat = {
  place: new Vector3(144, -921, -920),
  radius: 290,
  axis: new Vector3(-0.753, 0.786, 0.104).normalize(),
  day: new Vector3(-0.574, -0.1, 0.16).normalize(),
  clear: { from: 0.55, to: 0.44 },
};
/** Upright: over the sun at the left, away from the figure and the buttons below it. */
export const SEAT_TALL: GiantSeat = {
  place: new Vector3(-1170, -385, -430),
  radius: 255,
  axis: new Vector3(0.258, 0.866, -0.487).normalize(),
  day: new Vector3(0.247, -0.313, -0.622).normalize(),
  clear: { from: 0.47, to: 0.37 },
};
/** Width over height below which the picture is upright. */
const UPRIGHT_BELOW = 0.8;

/** Rings: where they begin and end in radii, and the share of them where the gap lies. */
const RING = new Vector4(1.34, 2.0, 0.55, 0.66);

/** The least light on its night side: looks of two tones print anything darker as solid line. */
const DARK_HOME = 0.16;
const DARK_AWAY = 0.42;

/** How much of the night lies between it and the system. */
const HAZE = 0.4;

/** The universes it hangs in: the others have sets of their own in its place. */
const SHOWN: Record<SkyPaint, boolean> = {
  home: true,
  ink: false,
  pixel: false,
  neon: false,
  scrap: false,
};

/** How much of the giant is printed for an eye at `eye` and a hoop at `hoop`, 0..1. */
export function giantShare(eye: Vec3, hoop: Vec3, seat: GiantSeat): number {
  const { place, clear } = seat;
  const ax = place.x - eye.x;
  const ay = place.y - eye.y;
  const az = place.z - eye.z;
  const bx = hoop.x - eye.x;
  const by = hoop.y - eye.y;
  const bz = hoop.z - eye.z;
  const long = Math.hypot(ax, ay, az) * Math.hypot(bx, by, bz);
  const cos = (ax * bx + ay * by + az * bz) / Math.max(long, 1e-6);
  const angle = Math.acos(Math.min(1, Math.max(-1, cos)));
  return Math.min(1, Math.max(0, (angle - clear.to) / (clear.from - clear.to)));
}

function giantGeometry(): BufferGeometry {
  const ball = new SphereGeometry(1, 56, 36);
  const ring = new RingGeometry(RING.x, RING.y, 96, 1).applyMatrix4(
    new Matrix4().makeRotationX(Math.PI / 2),
  );
  const parts = [ball, ring].map((geometry, part) => {
    geometry.deleteAttribute("uv");
    geometry.deleteAttribute("normal");
    const count = geometry.getAttribute("position").count;
    geometry.setAttribute("part", new BufferAttribute(new Float32Array(count).fill(part), 1));
    return geometry;
  });
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return merged;
}

export class Giant {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly eye = new Vector3();
  private suits = true;
  private away = false;

  constructor() {
    const seat = innerWidth / innerHeight < UPRIGHT_BELOW ? SEAT_TALL : SEAT_WIDE;
    const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), seat.axis);
    const back = turn.clone().invert();
    // The eye as the giant sees it: the middle of the system, in its own radii
    const eye = seat.place.clone().divideScalar(-seat.radius).applyQuaternion(back);
    this.mesh = new Mesh(
      giantGeometry(),
      new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: GIANT_VERTEX,
        fragmentShader: GIANT_FRAGMENT,
        side: DoubleSide,
        uniforms: {
          uPale: { value: rgb(SPACE.giantPale) },
          uOrange: { value: rgb(SPACE.giantOrange) },
          uMagenta: { value: rgb(SPACE.giantMagenta) },
          uViolet: { value: rgb(SPACE.giantViolet) },
          uRingPale: { value: rgb(SPACE.ringPale) },
          uRingDim: { value: rgb(SPACE.ringDim) },
          uNight: { value: rgb(INK.night) },
          uDay: { value: seat.day.clone().applyQuaternion(back) },
          uEye: { value: eye },
          uRing: { value: RING },
          uHatchGap: HATCH_GAP,
          uShare: { value: 1 },
          uDark: { value: DARK_HOME },
          uHaze: { value: HAZE },
          uFine: { value: 0 },
        },
      }),
    );
    this.mesh.position.copy(seat.place);
    this.mesh.quaternion.copy(turn);
    this.mesh.scale.setScalar(seat.radius);
    this.mesh.renderOrder = ORDER_GIANT;
    const { uniforms } = this.mesh.material;
    const hoop = SUN_HOOP.center;
    this.mesh.onBeforeRender = (_renderer, _scene, camera) => {
      uniforms.uShare.value = giantShare(camera.getWorldPosition(this.eye), hoop, seat);
      this.mesh.material.uniformsNeedUpdate = true;
    };
  }

  /** Shows it in the universes whose way of printing suits it. */
  setPaint(paint: SkyPaint): void {
    this.suits = SHOWN[paint];
    this.mesh.material.uniforms.uDark.value = paint === "home" ? DARK_HOME : DARK_AWAY;
    this.mesh.visible = this.suits && !this.away;
  }

  /** Takes it out of the sky for a while, or brings it back. */
  setAway(away: boolean): void {
    this.away = away;
    this.mesh.visible = this.suits && !away;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.removeFromParent();
  }
}
