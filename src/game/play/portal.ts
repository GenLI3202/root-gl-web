import {
  type BufferGeometry,
  DoubleSide,
  GLSL3,
  Group,
  Mesh,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Vector3,
} from "three";
import { LIGHT } from "../render/light";
import { FILL, FLAT_ID, flatLayerMaterial, type IdAllocator } from "../render/materials";
import { INK, rgb } from "../render/palette";
import { ORDER_DOORWAY } from "../render/pipeline";
import { DOOR_BODY, PAPER_FRAGMENT, PAPER_VERTEX } from "../render/shaders/door";
import { INK_HOOP } from "./portal-map";
import type { Windows } from "./sets/windows";
import { flapGeometry, flapsOf, pageGeometry } from "./torn-paper";
import type { Universe } from "./universes";

/** Radius of the torn-paper door, in scene units. */
export const PORTAL_RADIUS = 13;
/** Radius of the hole as it is drawn; the torn edge covers its rim. */
const HOLE = 11.4;

const SCRATCH = new Vector3();

const NORMAL = new Vector3(INK_HOOP.normal.x, INK_HOOP.normal.y, INK_HOOP.normal.z);

/** How the paper of the door is painted: the page, its flaps to either side, and their shadow. */
const PART = { page: 0, front: 1, back: -1, shadow: 2 } as const;
/** Which way the shadow of a flap falls on the page, by how far it stands off, and its layer. */
const FALL: readonly [number, number, number] = [0.42, -0.62, 0.05];

function paperMaterial(id: number, part: keyof typeof PART): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: PAPER_VERTEX,
    fragmentShader: PAPER_FRAGMENT,
    side: DoubleSide,
    uniforms: {
      ...LIGHT,
      uId: { value: part === "shadow" ? FLAT_ID : id },
      uLit: { value: 1 },
      uAcross: { value: 0 },
      uTag: { value: 0 },
      uFill: { value: FILL },
      uNear: { value: 0 },
      uSunLight: { value: 0.35 },
      uBare: { value: rgb(INK.paper) },
      uFibre: { value: rgb(INK.white) },
      uShade: { value: rgb(INK.nightDeep) },
      uPrint: { value: rgb(INK.gas) },
      uPrintDot: { value: rgb(INK.magenta) },
      uPart: { value: PART[part] },
      uFall: { value: new Vector3(...(part === "shadow" ? FALL : [0, 0, 0])) },
    },
  });
}

/** The torn-paper door to the ink pool, hanging in the home sky. */
export class Portal {
  /** The hole and the paper round it. */
  readonly group = new Group();
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  readonly center = new Vector3(INK_HOOP.center.x, INK_HOOP.center.y, INK_HOOP.center.z);
  readonly normal = NORMAL.clone();
  private readonly time = { value: 0 };
  private readonly home = { value: 0 };
  private readonly paper: Mesh[] = [];

  constructor(scene: Scene, ids: IdAllocator, private readonly windows: Windows) {
    const look = windows.uniforms();
    const material = flatLayerMaterial(
      DOOR_BODY,
      {
        ...look,
        uTime: this.time,
        uSize: { value: HOLE },
        uHoop: { value: INK_HOOP.radius },
        uHome: this.home,
        uMiddle: { value: this.center },
        uInk: { value: rgb(INK.inkBlack) },
        uFire: { value: rgb(INK.orange) },
      },
      true,
    );
    // A doorway: drawn over what is behind it, and under a figure half through it
    material.depthWrite = false;
    this.mesh = new Mesh(new PlaneGeometry(HOLE * 2, HOLE * 2), material);
    this.mesh.renderOrder = ORDER_DOORWAY;
    this.group.add(this.mesh);
    const front = flapGeometry(flapsOf(5, 13, 1));
    const back = flapGeometry(flapsOf(23, 11, -1));
    this.lay(pageGeometry(), paperMaterial(ids.take(), "page"));
    this.lay(front, paperMaterial(FLAT_ID, "shadow"));
    this.lay(front, paperMaterial(ids.take(), "front"));
    this.lay(back, paperMaterial(ids.take(), "back"));
    this.group.position.copy(this.center);
    this.group.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), this.normal);
    scene.add(this.group);
    windows.open(this.mesh, look);
    this.setSide("home");
  }

  update(dt: number): void {
    this.time.value = (this.time.value + dt) % 3600;
  }

  /** Which universe the door is seen from: it shows the other one. */
  setSide(universe: Universe): void {
    this.home.value = universe === "ink" ? 1 : 0;
    this.windows.lead(this.mesh, universe === "ink" ? "home" : "ink");
    this.group.visible = universe === "home" || universe === "ink";
  }

  /** How far `p` is in front of the page; negative behind it. */
  sideOf(p: Vector3): number {
    return SCRATCH.copy(p).sub(this.center).dot(this.normal);
  }

  /**
   * True when the straight move from `from` to `to` passes through the opening of the door,
   * in either direction.
   */
  crossed(from: Vector3, to: Vector3): boolean {
    const a = this.sideOf(from);
    const b = this.sideOf(to);
    if (a === b || a > 0 === b > 0) return false;
    SCRATCH.copy(from).lerp(to, a / (a - b));
    return SCRATCH.distanceTo(this.center) < PORTAL_RADIUS * 0.85;
  }

  private lay(geometry: BufferGeometry, material: ShaderMaterial): void {
    const mesh = new Mesh(geometry, material);
    this.paper.push(mesh);
    this.group.add(mesh);
  }

  dispose(): void {
    for (const mesh of [this.mesh, ...this.paper]) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
  }
}
