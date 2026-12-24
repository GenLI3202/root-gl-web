/**
 * Hooks for driving the game by hand from the browser's console and from the walk scripts:
 * `window.__zx`. Only in development and with `?probe` in the address, for the browser tests.
 */
import { Mesh, type Object3D, type PerspectiveCamera, type Vector2, Vector3 } from "three";
import { bodyPosition, DT } from "../sim/system";
import { RING_BODY, RING_COURT } from "../sim/ringcourt";
import type { World } from "../sim/world";
import { danceSunAt } from "./dance-map";
import { type Universe, UNIVERSES } from "./universes";

interface Point {
  x: number;
  y: number;
  z: number;
}

interface Placed extends Point {
  nx: number;
  ny: number;
  nz: number;
}

/** A hoop as the game places it. */
interface Placement {
  center: Point;
  normal: Point;
}

/** What stands in the picture for as long as one plays: the player's figure, and the ball. */
export interface InSight {
  camera: PerspectiveCamera;
  /** CSS pixels across and down. */
  screen: Vector2;
  figure: Object3D;
  ball: Vector3;
  radius: number;
}

/** The same in CSS pixels: the ball as a circle, the figure as the corners of its surface. */
export interface Seen {
  ball: { x: number; y: number; r: number };
  figure: [number, number][];
}

/** What the game lets the hooks do. */
export interface DebugHost {
  readonly world: World;
  /** Plucks `body` at the next step. */
  pluck(body: number): void;
  holdPluck(at: number | null): void;
  /** Counts `body` as the last planet that went in. */
  made(body: number): void;
  /** Asks the solver for the throw from here; true when it found one. */
  solve(): boolean;
  /** Turns the view along `direction`, a unit vector. */
  face(direction: Vector3): void;
  /** Throws along the view at `speed` at the next step. */
  throwAlongView(speed: number): void;
  /** The player was moved by hand. */
  moved(): void;
  enter(universe: Universe): void;
  view(): { yaw: number; pitch: number };
  hoop(): Placement;
  dipper(): Placement;
  dance(): Placement;
  inSight(): InSight;
}

export interface DebugApi {
  /** Where the ball and the player's figure are in the picture. */
  seen(): Seen;
  pluck(body: number): void;
  /** Holds the close picture of a pluck at this second; null lets it run. */
  holdPluck(at: number | null): void;
  /** Counts `body` as the last planet that went in, for the way home. */
  made(body: number): void;
  solve(): boolean;
  throwAt(x: number, y: number, z: number, speed: number): void;
  rewind(seconds: number): void;
  goto(x: number, y: number, z: number): void;
  enter(universe: string): void;
  face(x: number, y: number, z: number): void;
  hoop(): { x: number; y: number; z: number; nx: number; ny: number; nz: number };
  dipper(): { x: number; y: number; z: number; nx: number; ny: number; nz: number };
  dance(): { x: number; y: number; z: number; nx: number; ny: number; nz: number };
  /** A point over Saturn's rings: `angle` round from the gate, `rho` from the axis, `h` over the rings. */
  court(angle: number, rho: number, h: number): { x: number; y: number; z: number };
  where(): { x: number; y: number; z: number; yaw: number; pitch: number };
  /** The step the world is at. */
  step(): number;
  /** Where sun `index` of the three is `ahead` seconds from now. */
  sun(index: number, ahead: number): { x: number; y: number; z: number };
}

function placed({ center, normal }: Placement): Placed {
  return { x: center.x, y: center.y, z: center.z, nx: normal.x, ny: normal.y, nz: normal.z };
}

function seenOf({ camera, screen, figure, ball, radius }: InSight): Seen {
  const at = new Vector3();
  const toScreen = (): [number, number] => {
    at.project(camera);
    return [(at.x * 0.5 + 0.5) * screen.x, (0.5 - at.y * 0.5) * screen.y];
  };
  const far = at.copy(ball).distanceTo(camera.position);
  const r = ((radius / far) * screen.y) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const [x, y] = (at.copy(ball), toScreen());
  const corners: [number, number][] = [];
  figure.updateMatrixWorld(true);
  figure.traverseVisible((part) => {
    if (!(part instanceof Mesh)) return;
    const position = part.geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      at.fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld);
      corners.push(toScreen());
    }
  });
  return { ball: { x, y, r }, figure: corners };
}

/** Puts the hooks on `window.__zx`. */
export function installDebug(host: DebugHost): void {
  const world = host.world;
  const toward = new Vector3();
  const face = (x: number, y: number, z: number): void => {
    const p = world.state.player.p;
    host.face(toward.set(x - p.x, y - p.y, z - p.z).normalize());
  };
  const api: DebugApi = {
    seen: () => seenOf(host.inSight()),
    pluck: (body) => host.pluck(body),
    holdPluck: (at) => host.holdPluck(at),
    made: (body) => host.made(body),
    solve: () => host.solve(),
    throwAt: (x, y, z, speed) => {
      face(x, y, z);
      host.throwAlongView(speed);
    },
    rewind: (seconds) => {
      const steps = Math.round(seconds / DT);
      for (let i = 0; i < steps; i++) if (!world.rewind()) break;
    },
    goto: (x, y, z) => {
      const p = world.state.player;
      p.p.x = x;
      p.p.y = y;
      p.p.z = z;
      p.v.x = 0;
      p.v.y = 0;
      p.v.z = 0;
      host.moved();
    },
    face,
    hoop: () => placed(host.hoop()),
    dipper: () => placed(host.dipper()),
    dance: () => placed(host.dance()),
    court: (angle, rho, h) => {
      const c = bodyPosition(RING_BODY, world.time, { x: 0, y: 0, z: 0 });
      const { along, out, normal } = RING_COURT;
      const s = Math.sin(angle) * rho;
      const k = Math.cos(angle) * rho;
      return {
        x: c.x + along.x * s + out.x * k + normal.x * h,
        y: c.y + along.y * s + out.y * k + normal.y * h,
        z: c.z + along.z * s + out.z * k + normal.z * h,
      };
    },
    enter: (name) => {
      const next = UNIVERSES.find((universe) => universe === name);
      if (next) host.enter(next);
    },
    where: () => {
      const p = world.state.player.p;
      return { x: p.x, y: p.y, z: p.z, ...host.view() };
    },
    step: () => world.state.step,
    sun: (index, ahead) => danceSunAt(index, world.time + ahead, { x: 0, y: 0, z: 0 }),
  };
  (window as { __zx?: DebugApi }).__zx = api;
}

/** Takes the hooks off again when the game is taken down. */
export function uninstallDebug(): void {
  delete (window as { __zx?: DebugApi }).__zx;
}
