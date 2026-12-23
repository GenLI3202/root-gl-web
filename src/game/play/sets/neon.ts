/** The set of neon city: towers all round, streets of light far below, signs on the walls. */
import {
  BoxGeometry,
  type BufferGeometry,
  CircleGeometry,
  FrontSide,
  Group,
  PlaneGeometry,
  Vector2,
} from "three";
import { seeded } from "../../render/bodies";
import { INK, rgb, SET } from "../../render/palette";
import {
  SIGN_FRAGMENT,
  SIGN_VERTEX,
  STREET_FRAGMENT,
  STREET_VERTEX,
  TOWER_FRAGMENT,
  TOWER_VERTEX,
} from "../../render/shaders/set-neon";
import { AVENUE, awakeAt, BLOCK, cityPlan, type Sign, signPlan, STREET, type Tower } from "./neon-map";
import { addPart, instanced, setMaterial, type SetPiece, type SetUniforms } from "./piece";
import { FIRST_HEADING } from "./room";

function towerGeometry(towers: readonly Tower[]): BufferGeometry {
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  return instanced(box, {
    place: towers.map((t) => [t.x, t.z, t.foot, t.top]),
    build: towers.map((t) => [t.wide, t.deep, t.seed, awakeAt(t.x, t.z)]),
  });
}

function signGeometry(signs: readonly Sign[]): BufferGeometry {
  return instanced(new PlaneGeometry(1, 1), {
    place: signs.map((s) => [s.x, s.y, s.z, 0]),
    build: signs.map((s) => [s.nx, s.nz, s.wide, s.tall]),
    kind: signs.map((s) => [s.glyphs, s.seed]),
  });
}

export function neonSet(shared: SetUniforms): SetPiece {
  const group = new Group();
  const small = innerWidth < 820;
  const common = {
    uTurn: { value: new Vector2(Math.cos(FIRST_HEADING), Math.sin(FIRST_HEADING)) },
    uStreet: { value: STREET },
    uGlow: { value: rgb(SET.glow) },
    uWall: { value: rgb(SET.wall) },
    uCool: { value: rgb(SET.windowCool) },
    uTubeA: { value: rgb(INK.magenta) },
    uTubeB: { value: rgb(INK.cyan) },
  };
  const towers = cityPlan(seeded(4711), small ? 0.6 : 1);
  return {
    group,
    entry: 2.3,
    parts: [
      () => {
        const material = setMaterial(shared, TOWER_VERTEX, TOWER_FRAGMENT, {
          ...common,
          uWallLit: { value: rgb(SET.wallLit) },
          uWallWarm: { value: rgb(SET.wallWarm) },
          uWarm: { value: rgb(SET.window) },
        });
        material.side = FrontSide;
        addPart(group, towerGeometry(towers), material);
      },
      () => {
        const material = setMaterial(shared, STREET_VERTEX, STREET_FRAGMENT, {
          ...common,
          uRoad: { value: rgb(SET.street) },
          uLane: { value: rgb(SET.lane) },
          uBlock: { value: BLOCK },
          uAvenue: { value: AVENUE },
        });
        addPart(group, new CircleGeometry(1700, 40), material, 1);
      },
      () => {
        const material = setMaterial(shared, SIGN_VERTEX, SIGN_FRAGMENT, {
          ...common,
          uTubeC: { value: rgb(INK.yellow) },
        });
        addPart(group, signGeometry(signPlan(towers, seeded(99))), material);
      },
    ],
  };
}
