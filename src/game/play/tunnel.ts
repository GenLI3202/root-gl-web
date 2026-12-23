import {
  Group,
  Matrix4,
  Mesh,
  PlaneGeometry,
  type Scene,
  type ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { flatLayerMaterial } from "../render/materials";
import { INK, rgb } from "../render/palette";
import { ORDER_DOORWAY } from "../render/pipeline";
import { WALL_BODY } from "../render/shaders/door";
import type { RoomWall, ShowRoom } from "../show/room";
import type { HoopPlacement } from "../stage";
import type { Windows } from "./sets/windows";
import { WALL_HOOP_RADIUS, WALL_HOOPS, type WallUniverse } from "./tunnel-map";
import { TUNNEL, TUNNEL_AXIS, TUNNEL_SIDE, tunnelWall, tunnelWalls, type Universe, UNIVERSES } from "./universes";

/** How near a wall a figure is, at most, for the wall to open for its limbs. */
const WALL_REACH = 2.5;

/** The tunnel between the universes: four comic panels round a tube, each a way out. */
export class Tunnel {
  readonly group = new Group();
  readonly center = new Vector3(TUNNEL.x, TUNNEL.y, TUNNEL.z);
  /** The inside of the tube, for the picture of a basket thrown from in there. */
  readonly room: ShowRoom;
  private readonly kinds: { value: number }[] = [];
  /** 1 on a wall with a hoop cut in it. */
  private readonly hoops: { value: number }[] = [];
  private walls: Universe[] = tunnelWalls("home");
  private readonly scratch = new Vector3();

  constructor(scene: Scene, private readonly windows: Windows) {
    const axis = new Vector3(TUNNEL_AXIS.x, TUNNEL_AXIS.y, TUNNEL_AXIS.z);
    const side = new Vector3(TUNNEL_SIDE.x, TUNNEL_SIDE.y, TUNNEL_SIDE.z);
    const up = new Vector3(0, 1, 0);
    const outward = [side, side.clone().negate(), up, up.clone().negate()];
    const walls: RoomWall[] = [];
    const frame = {
      uHalf: { value: new Vector2(TUNNEL.length / 2, TUNNEL.half) },
      uRadius: { value: WALL_HOOP_RADIUS },
      uGutter: { value: rgb(INK.white) },
      uFrame: { value: rgb(INK.black) },
      uDark: { value: rgb(INK.pixelDeep) },
      uGold: { value: rgb(INK.yellow) },
      uGlow: { value: rgb(INK.orange) },
    };
    for (const out of outward) {
      const kind = { value: 0 };
      const hoop = { value: 0 };
      this.kinds.push(kind);
      this.hoops.push(hoop);
      const look = windows.uniforms();
      const middle = this.center.clone().addScaledVector(out, TUNNEL.half);
      const uniforms = { ...look, uKind: kind, uHoop: hoop, uMiddle: { value: middle }, ...frame };
      const material = flatLayerMaterial(WALL_BODY, uniforms, true);
      const mesh = new Mesh(new PlaneGeometry(TUNNEL.length, TUNNEL.half * 2), material);
      // The panel runs along the tube and faces out of it
      mesh.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(axis, out.clone().cross(axis), out));
      mesh.position.copy(middle);
      this.group.add(mesh);
      windows.open(mesh, look);
      walls.push({ object: mesh, out });
    }
    this.room = { center: this.center, axis, side, up, half: TUNNEL.half, length: TUNNEL.length, walls };
    // After the world, so a wall opened for a figure passing through it still covers the rest
    this.group.renderOrder = ORDER_DOORWAY;
    scene.add(this.group);
    this.setFrom("home");
  }

  /** Lets what is seen through every way between universes move on. */
  update(dt: number): void {
    this.windows.update(dt);
  }

  /**
   * Which universe the tunnel is seen from: its walls show the four others. Seen from home, the
   * walls into eight bits, neon city and the scrapbook have a hoop cut in them.
   */
  setFrom(universe: Universe): void {
    this.walls = tunnelWalls(universe);
    this.walls.forEach((wall, index) => {
      this.kinds[index].value = UNIVERSES.indexOf(wall);
      this.windows.lead(this.room.walls[index].object as Mesh, wall);
      this.hoops[index].value = universe === "home" && wall in WALL_HOOPS ? 1 : 0;
    });
  }

  /** Where the hoop in the wall into `universe` is, for the picture of a basket through it. */
  hoopOf(universe: WallUniverse): HoopPlacement {
    const { center: c, normal: n, radius, tube } = WALL_HOOPS[universe];
    return { center: new Vector3(c.x, c.y, c.z), normal: new Vector3(n.x, n.y, n.z), radius, tube };
  }

  /**
   * Opens the walls `at` is within reach of: they write no depth, so the limbs of a figure there
   * that are already through them are seen in them. The others stay shut, so from outside the
   * tube its near walls hide its far ones.
   */
  openNear(at: Vector3): void {
    const rel = this.scratch.copy(at).sub(this.center);
    const along = Math.abs(rel.dot(this.room.axis));
    for (const wall of this.room.walls) {
      const off = rel.dot(wall.out) - TUNNEL.half;
      const across = Math.abs(rel.dot(Math.abs(wall.out.y) > 0.5 ? this.room.side : this.room.up));
      const beside = along < TUNNEL.length / 2 && across < TUNNEL.half + WALL_REACH;
      const near = beside && Math.abs(off) < WALL_REACH;
      ((wall.object as Mesh).material as ShaderMaterial).depthWrite = !near;
    }
  }

  /** The universe a move out of the tube through one of its walls leads to, or null. */
  crossed(from: Vector3, to: Vector3): Universe | null {
    const wall = tunnelWall(from, to);
    return wall < 0 ? null : this.walls[wall];
  }

  dispose(): void {
    for (const child of this.group.children) {
      const mesh = child as Mesh;
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
    this.windows.dispose();
  }
}
