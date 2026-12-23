/**
 * The sets of the universes past the doors: each stands round the room of play while the player
 * is there, comes in with a picture of its own, and is made the first time it is needed.
 */
import {
  type Camera,
  EqualStencilFunc,
  Group,
  type Mesh,
  type ShaderMaterial,
  type Vector3,
  type WebGLRenderer,
} from "three";
import type { Look } from "../../render/look";
import { SUN_HOOP } from "../../sim/system";
import type { Vec3 } from "../../sim/types";
import { cruiseLookOf, type Universe, UNIVERSES } from "../universes";
import { inkSet } from "./ink";
import { neonSet } from "./neon";
import { pixelSet } from "./pixel";
import { type SetPiece, SetUniforms } from "./piece";
import { driftOf } from "./room";
import { scrapSet } from "./scrap";

const MAKERS: Partial<Record<Universe, (shared: SetUniforms) => SetPiece>> = {
  ink: inkSet,
  neon: neonSet,
  scrap: scrapSet,
  pixel: pixelSet,
};

interface Built {
  piece: SetPiece;
  /** Parts made so far. */
  made: number;
  /** Its shaders: not asked for yet, on their way, or ready to draw with. */
  state: "raw" | "compiling" | "ready";
  /** How far it has come in where it is seen through a way between universes, 0..1. */
  peek: number;
  /** Its picture has come in round the player once: from then on it is simply there. */
  met: boolean;
  /** Its mark in the stencil, see `markOf`. */
  mark: number;
}

/** The mark a universe leaves in the stencil where it may be seen through a way into it. */
export function markOf(universe: Universe): number {
  return UNIVERSES.indexOf(universe) + 1;
}

/** What the sets need of the stage they stand on. */
export interface SetStage {
  /** Makes the shaders of a set ready without holding up a frame. */
  compile(group: Group): Promise<unknown>;
  /** Shows the sun of the stage, or leaves its place to what a set has there. */
  showSun(shown: boolean): void;
}

export class Sets {
  readonly group = new Group();
  /** Set once the stage is there; until then a set is ready as soon as it is made. */
  stage: SetStage | null = null;
  private readonly shared = new SetUniforms();
  private readonly built = new Map<Universe, Built>();
  private shown: Built | null = null;
  private entered = 0;
  private readonly drift: Vec3 = { x: 0, y: 0, z: 0 };
  /** Device pixels to a CSS pixel. */
  private scale = 1;

  constructor(private readonly reduced: boolean) {
    const { x, y, z } = SUN_HOOP.center;
    this.shared.uHoop.value.set(x, y, z);
  }

  /** Has the set of `universe` simply be there the next time it is put up, with no entry. */
  meet(universe: Universe): void {
    const built = this.pieceOf(universe);
    if (built) built.met = true;
  }

  /** Puts up the set of `universe` and takes down the one before; its picture comes in anew. */
  setUniverse(universe: Universe): void {
    if (this.shown) this.shown.piece.group.visible = false;
    this.shown = this.pieceOf(universe);
    this.raise();
  }

  /** Lets the set follow an eye at `eye` and its picture come in; `dt` seconds have passed. */
  update(dt: number, eye: Vector3): void {
    const shown = this.shown;
    if (!shown) return;
    if (shown.state === "raw" && !this.makePart(shown)) this.compile(shown);
    if (shown.state !== "ready") return;
    const { uDrift, uGrow, uTime } = this.shared;
    uTime.value = (uTime.value + dt) % 3600;
    const d = driftOf(eye, this.drift);
    uDrift.value.set(d.x, d.y, d.z);
    this.entered += dt;
    uGrow.value = this.reduced || shown.met ? 1 : Math.min(1, this.entered / shown.piece.entry);
    if (uGrow.value >= 1) shown.met = true;
  }

  /**
   * Gets the set of `universe` ready to be seen through a way into it, a part a call; true once
   * it is. `dt` seconds have passed since the last call.
   */
  prepare(universe: Universe, dt: number): boolean {
    const built = this.pieceOf(universe);
    if (!built) return false;
    if (built.state === "raw" && !this.makePart(built)) this.compile(built);
    if (built.state !== "ready") return false;
    built.peek = this.reduced ? 1 : Math.min(1, built.peek + dt / built.piece.entry);
    return true;
  }

  /**
   * Draws the set of `universe` from `camera` into the target in place, `tall` pixels high, where
   * the stencil holds its mark; `quiet` leaves out its loud parts, as behind the ring of a print.
   * The set the player is in keeps its own state.
   */
  peek(renderer: WebGLRenderer, universe: Universe, camera: Camera, tall: number, quiet = false): void {
    const built = this.built.get(universe);
    const look = cruiseLookOf(universe);
    if (!built || built.state !== "ready" || !look) return;
    const { uDrift, uGrow, uTall, uGroundTop, uGroundLow, uCell } = this.shared;
    const kept = [uDrift.value.clone(), uGroundTop.value.clone(), uGroundLow.value.clone()];
    const [grow, high, cell] = [uGrow.value, uTall.value, uCell.value];
    const d = driftOf(camera.position, this.drift);
    uDrift.value.set(d.x, d.y, d.z);
    uGroundTop.value.copy(look.bgTop);
    uGroundLow.value.copy(look.bgBottom);
    uGrow.value = quiet ? 1 : built.peek;
    uTall.value = tall;
    uCell.value = Math.max(1, look.pixel * this.scale);
    const { group } = built.piece;
    for (const child of group.children) {
      const material = (child as Mesh).material as ShaderMaterial;
      material.stencilWrite = true;
      material.stencilFunc = EqualStencilFunc;
      material.stencilRef = built.mark;
    }
    const shown = group.visible;
    group.visible = true;
    group.children.forEach((child, i) => (child.visible = !quiet || i >= (built.piece.loud ?? 0)));
    renderer.render(group, camera);
    for (const child of group.children) child.visible = true;
    group.visible = shown;
    [uDrift, uGroundTop, uGroundLow].forEach((uniform, i) => uniform.value.copy(kept[i]));
    uGrow.value = grow;
    uTall.value = high;
    uCell.value = cell;
  }

  /** Side of the squares `universe` is drawn in, in device pixels; 0 when it has none. */
  squareOf(universe: Universe): number {
    const pixel = cruiseLookOf(universe)?.pixel ?? 0;
    return pixel > 1 ? pixel * this.scale : 0;
  }

  /** Clears the set for the picture of a dunk, or puts it up again. */
  setStaged(staged: boolean): void {
    this.group.visible = !staged;
  }

  /**
   * Takes over the ground and the squares of the look the picture is printed in, `tall` device
   * pixels high with `scale` of them to a CSS pixel.
   */
  follow(look: Look, tall: number, scale: number): void {
    this.scale = scale;
    if (!this.shown) return;
    this.shared.uGroundTop.value.copy(look.bgTop);
    this.shared.uGroundLow.value.copy(look.bgBottom);
    this.shared.uTall.value = tall;
    this.shared.uCell.value = Math.max(1, look.pixel * scale);
  }

  dispose(): void {
    for (const { piece } of this.built.values()) {
      for (const child of piece.group.children) {
        const mesh = child as Mesh;
        mesh.geometry.dispose();
        (mesh.material as ShaderMaterial).dispose();
      }
    }
    this.built.clear();
    this.shown = null;
    this.group.removeFromParent();
  }

  /** Shows the set in place from the start of its picture, if it is ready to be drawn. */
  private raise(): void {
    const ready = this.shown?.state === "ready";
    this.entered = 0;
    this.shared.uGrow.value = this.reduced || this.shown?.met ? 1 : 0;
    if (this.shown) this.shown.piece.group.visible = ready;
    this.stage?.showSun(!(ready && this.shown?.piece.hidesSun));
  }

  private compile(built: Built): void {
    const done = (): void => {
      built.state = "ready";
      if (this.shown === built) this.raise();
    };
    built.state = "compiling";
    if (!this.stage) done();
    // A shader that cannot be made ready beforehand is made when it is first drawn with
    else this.stage.compile(built.piece.group).then(done, done);
  }

  private pieceOf(universe: Universe): Built | null {
    const known = this.built.get(universe);
    if (known) return known;
    const make = MAKERS[universe];
    if (!make) return null;
    const built: Built = {
      piece: make(this.shared),
      made: 0,
      state: "raw",
      peek: 0,
      met: false,
      mark: markOf(universe),
    };
    built.piece.group.visible = false;
    this.group.add(built.piece.group);
    this.built.set(universe, built);
    return built;
  }

  /** Makes the next part of a set; false when all are there. */
  private makePart(built: Built): boolean {
    const part = built.piece.parts[built.made];
    if (!part) return false;
    part();
    built.made++;
    return true;
  }
}
