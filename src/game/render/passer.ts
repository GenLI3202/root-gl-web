/** What the fall into the game passes: the planet close by, and the bubbles that become stars. */
import {
  BufferAttribute,
  type Camera,
  DoubleSide,
  GLSL3,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  Mesh,
  type Object3D,
  type PerspectiveCamera,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  Vector4,
} from "three";
import { seeded } from "./bodies";
import { ORDER_DUST } from "./lake";
import { HATCH_GAP, type IdAllocator } from "./materials";
import { INK, rgb, SPACE } from "./palette";
import { BUBBLE_FRAGMENT, BUBBLE_VERTEX } from "./shaders/bubbles";
import { GIANT_FRAGMENT, GIANT_VERTEX } from "./shaders/giant";

/** The lean of its axis: the bands run a little uphill across the picture. */
const AXIS = new Vector3(0.18, 0.94, -0.3).normalize();

function planetMesh(): Mesh<SphereGeometry, ShaderMaterial> {
  const ball = new SphereGeometry(1, 128, 84);
  const count = ball.getAttribute("position").count;
  ball.setAttribute("part", new BufferAttribute(new Float32Array(count), 1));
  return new Mesh(
    ball,
    new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: GIANT_VERTEX,
      fragmentShader: GIANT_FRAGMENT,
      uniforms: {
        uPale: { value: rgb(SPACE.passerPale) },
        uOrange: { value: rgb(SPACE.passerTeal) },
        uMagenta: { value: rgb(SPACE.passerBlue) },
        uViolet: { value: rgb(SPACE.passerViolet) },
        uRingPale: { value: rgb(SPACE.ringPale) },
        uRingDim: { value: rgb(SPACE.ringDim) },
        uNight: { value: rgb(INK.nightDeep) },
        uDay: { value: new Vector3(0, -1, 0) },
        uEye: { value: new Vector3(0, 0, 9) },
        uRing: { value: new Vector4(8, 9, 1, 1) },
        uHatchGap: HATCH_GAP,
        uShare: { value: 1 },
        uDark: { value: 0.2 },
        uHaze: { value: 0.04 },
        uFine: { value: 1 },
      },
    }),
  );
}

/** A column of bubbles from the surface at `top` down along `way`, thinning out. */
function bubbleGeometry(top: Vector3, way: Vector3, count: number): InstancedBufferGeometry {
  const random = seeded(3317);
  const geometry = new InstancedBufferGeometry();
  const corners = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
  geometry.setAttribute("position", new BufferAttribute(corners, 3));
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  const place = new Float32Array(count * 4);
  const fate = new Float32Array(count * 2);
  const at = new Vector3();
  for (let i = 0; i < count; i++) {
    const deep = random() ** 2;
    const wide = 2 + 13 * random() ** 1.2 * (0.3 + deep);
    const turn = random() * Math.PI * 2;
    at.copy(top).addScaledVector(way, deep * 62 - 2);
    at.x += Math.cos(turn) * wide;
    at.z += Math.sin(turn) * wide;
    at.y += (random() - 0.5) * 3;
    place.set([at.x, at.y, at.z, 0.05 + 0.3 * random() ** 2.4], i * 4);
    fate.set([0.62 * (1 - deep) * random() + 0.1 * random(), random()], i * 2);
  }
  geometry.setAttribute("place", new InstancedBufferAttribute(place, 4));
  geometry.setAttribute("fate", new InstancedBufferAttribute(fate, 2));
  geometry.instanceCount = count;
  return geometry;
}

/** Where the planet is and how far the bubbles have turned, for one moment of the fall. */
export interface PassingState {
  planetAt: Vector3;
  planetRadius: number;
  /** Direction to its day: chosen for the picture, so the edge of night runs across it. */
  planetDay: Vector3;
  planetShown: boolean;
  /** 0 all bubbles, 1 all stars. */
  starred: number;
  /** How large bubbles and stars are drawn; 0 when they have gone. */
  bubbles: number;
}

export class Passing {
  readonly group = new Group();
  private readonly planet = planetMesh();
  private readonly bubbles: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private readonly back = new Quaternion();
  private readonly eye = new Vector3();
  private readonly inverse = new Matrix4();

  /** Bubbles run from `top` along `way`, under a surface at height `surface`. */
  constructor(ids: IdAllocator, top: Vector3, way: Vector3, surface: number) {
    this.planet.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), AXIS);
    this.back.copy(this.planet.quaternion).invert();
    const id = ids.take();
    this.bubbles = new Mesh(
      bubbleGeometry(top, way, innerWidth < 820 ? 110 : 190),
      new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: BUBBLE_VERTEX,
        fragmentShader: BUBBLE_FRAGMENT,
        side: DoubleSide,
        uniforms: {
          uTurn: { value: 0 },
          uTime: { value: 0 },
          uFade: { value: 1 },
          uHair: { value: 0.001 },
          uTop: { value: surface },
          uId: { value: id },
          uLight: { value: rgb(SPACE.waterLight) },
          uShade: { value: rgb(SPACE.waterMid) },
          uFoam: { value: rgb(INK.white) },
        },
      }),
    );
    this.bubbles.frustumCulled = false;
    this.bubbles.renderOrder = ORDER_DUST;
    this.bubbles.onBeforeRender = (renderer, _scene, camera) => {
      const lens = camera as PerspectiveCamera;
      const tall = renderer.getRenderTarget()?.height ?? innerHeight;
      const hair = (2 * Math.tan((lens.fov * Math.PI) / 360)) / tall;
      this.bubbles.material.uniforms.uHair.value = hair;
      this.bubbles.material.uniformsNeedUpdate = true;
    };
    this.planet.onBeforeRender = (_renderer, _scene, camera) => this.look(camera);
    this.group.add(this.planet, this.bubbles);
  }

  /** What the visor shows of it: the planet going by, in the ink of one much like it. */
  get mirrored(): { group: Object3D; body: string } | null {
    return this.planet.visible ? { group: this.planet, body: "uranus" } : null;
  }

  /** Puts everything where it is `seconds` into the fall. */
  update(seconds: number, state: PassingState): void {
    this.planet.visible = state.planetShown;
    this.planet.position.copy(state.planetAt);
    this.planet.scale.setScalar(state.planetRadius);
    const day = this.planet.material.uniforms.uDay.value as Vector3;
    day.copy(state.planetDay).applyQuaternion(this.back);
    const uniforms = this.bubbles.material.uniforms;
    this.bubbles.visible = state.bubbles > 0.001;
    uniforms.uTime.value = seconds;
    uniforms.uTurn.value = state.starred;
    uniforms.uFade.value = state.bubbles;
  }

  dispose(): void {
    for (const mesh of [this.planet, this.bubbles]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.group.removeFromParent();
  }

  private look(camera: Camera): void {
    this.inverse.copy(this.planet.matrixWorld).invert();
    camera.getWorldPosition(this.eye).applyMatrix4(this.inverse);
    (this.planet.material.uniforms.uEye.value as Vector3).copy(this.eye);
    this.planet.material.uniformsNeedUpdate = true;
  }
}
