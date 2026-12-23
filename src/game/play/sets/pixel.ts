/** The set of the eight-bit universe: a world stacked from blocks under a big low moon. */
import { BoxGeometry, type BufferGeometry, FrontSide, Group, PlaneGeometry, Vector2 } from "three";
import { rgb, SET } from "../../render/palette";
import {
  BLOCKS_FRAGMENT,
  BLOCKS_VERTEX,
  MOON_FRAGMENT,
  MOON_VERTEX,
  SEA_FRAGMENT,
  SEA_VERTEX,
  STAR_FRAGMENT,
  STAR_VERTEX,
} from "../../render/shaders/set-pixel";
import { addPart, instanced, setMaterial, type SetPiece, type SetUniforms } from "./piece";
import { airPlan, BLOCK, BLOCK_SMALL, landPlan, LYING, MOON, type Pile, rowAt, SEA, starPlan, type Stuff, UPRIGHT } from "./pixel-map";
import { around, FIRST_HEADING } from "./room";

/** Top and side of every stuff. */
const INKS: Record<Stuff, readonly [number, number]> = {
  sand: [SET.bitSand, SET.bitSandSide],
  grass: [SET.bitGrass, SET.bitSoil],
  wood: [SET.bitWood, SET.bitSoil],
  rock: [SET.bitRock, SET.bitSoilDark],
  snow: [SET.bitSnow, SET.bitRock],
  pine: [SET.bitPineTop, SET.bitPine],
  trunk: [SET.bitSandSide, SET.bitSandSide],
  cloud: [SET.bitCloud, SET.bitCloudSide],
};
/** Half the side of the sea. */
const SEA_REACH = 1900;
/** Share of the entry over which the rows are begun. */
const SPREAD = 0.8;

/** Width over height below which the picture is upright. */
const UPRIGHT_BELOW = 0.8;

/** When the row a pile stands in is laid, as a share of the entry. */
function rowOf(pile: Pile, block: number): number {
  const late = pile.stuff === "pine" || pile.stuff === "trunk" ? 0.12 : 0;
  return rowAt(Math.floor(pile.x / block) * block) * SPREAD + late + (pile.stuff === "cloud" ? 0.1 : 0);
}

function blockGeometry(piles: readonly Pile[], block: number): BufferGeometry {
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const floats = (p: Pile): number => (p.foot > SEA && p.stuff !== "pine" && p.stuff !== "trunk" ? 1 : 0);
  return instanced(box, {
    place: piles.map((p) => [p.x, p.z, p.foot, p.top]),
    build: piles.map((p) => [p.wide, rowOf(p, block), floats(p), p.stuff === "cloud" ? 1 : 0]),
    topInk: piles.map((p) => rgb(INKS[p.stuff][0]).toArray()),
    sideInk: piles.map((p) => rgb(INKS[p.stuff][1]).toArray()),
  });
}

/** The moon's sheet stands upright over the sea and faces the sun. */
function moonGeometry(turn: number): BufferGeometry {
  const at = around(turn, MOON.radius, MOON.y);
  const plane = new PlaneGeometry(MOON.half * 2, MOON.half * 2);
  return plane.rotateY(Math.atan2(-at.x, -at.z)).translate(at.x, at.y, at.z);
}

export function pixelSet(shared: SetUniforms): SetPiece {
  const group = new Group();
  const small = innerWidth < 820;
  const look = innerWidth / innerHeight < UPRIGHT_BELOW ? UPRIGHT : LYING;
  const block = small ? BLOCK_SMALL : BLOCK;
  const common = {
    uTurn: { value: new Vector2(Math.cos(FIRST_HEADING), Math.sin(FIRST_HEADING)) },
    uBlock: { value: block },
    uSea: { value: SEA },
    uDeep: { value: rgb(SET.bitSea) },
    uMoon: { value: rgb(SET.bitMoon) },
  };
  return {
    group,
    entry: 2.3,
    parts: [
      () => {
        const piles = [...landPlan(block, look), ...airPlan(block)];
        piles.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
        const material = setMaterial(shared, BLOCKS_VERTEX, BLOCKS_FRAGMENT, common);
        material.side = FrontSide;
        addPart(group, blockGeometry(piles, block), material);
      },
      () => {
        const uniforms = {
          ...common,
          uFar: { value: rgb(SET.bitSeaFar) },
          uFoam: { value: rgb(SET.bitFoam) },
          uMoonWay: { value: new Vector2(Math.cos(look.moon), Math.sin(look.moon)) },
        };
        const sea = new PlaneGeometry(SEA_REACH * 2, SEA_REACH * 2);
        addPart(group, sea, setMaterial(shared, SEA_VERTEX, SEA_FRAGMENT, uniforms), 1);
      },
      () => {
        const uniforms = { ...common, uMoonDark: { value: rgb(SET.bitMoonDark) } };
        addPart(group, moonGeometry(look.moon), setMaterial(shared, MOON_VERTEX, MOON_FRAGMENT, uniforms), 2);
      },
      () => {
        const stars = starPlan(small ? 60 : 110);
        const sprites = instanced(new PlaneGeometry(1, 1), {
          place: stars.map((s) => [s.x, s.y, s.z, s.size]),
          seed: stars.map((s) => [s.seed]),
        });
        const uniforms = { uStar: { value: rgb(SET.bitStar) }, uSnow: { value: rgb(SET.bitSnow) } };
        addPart(group, sprites, setMaterial(shared, STAR_VERTEX, STAR_FRAGMENT, uniforms), 3);
      },
    ],
  };
}
