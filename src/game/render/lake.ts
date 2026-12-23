/** The lake that hangs over the system: its window, its rim, and the light that falls from it. */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  GLSL3,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector2,
  Vector4,
} from "three";
import { seeded } from "./bodies";
import type { SkyPaint } from "./fire";
import { HATCH_GAP } from "./materials";
import { INK, rgb, SPACE } from "./palette";
import { LAKE_FRAGMENT, LAKE_VERTEX, SHAFT_FRAGMENT, SHAFT_VERTEX } from "./shaders/lake";

/** Drawings of the water a second. */
const WATER_RATE = 12;
/** Share of its pace the water keeps for who asked for less motion. */
const CALM = 0.3;
/** How far beyond the rim drops are thrown, in radii. */
const SPRAY = 1.17;
/** How far the drips hang from the rim, in radii. */
const FRINGE = 0.11;
/**
 * The way the picture lies in the plane of the lake (x and z): its right hand, then its upper
 * edge, as they are seen by who falls out of it toward the start of the game.
 */
const FRAME = new Vector4(0.614, -0.789, 0.789, 0.614);

/** Draw orders under everything solid: the giant, the shafts of light, then the dust. */
export const ORDER_GIANT = -3;
export const ORDER_SHAFTS = -2;
export const ORDER_DUST = -1;

/** Pitch of the dots of a shaft against the pen's hatching, and the angle of their rows. */
const SCREEN_FINE = [1.15, 0.7854] as const;
/** Squares of pixels two by two, for a universe drawn in them. */
const SCREEN_COARSE = [2.174, 0] as const;

/** How strong the shafts are printed on a sky of paper, where they turn to ink. */
const ON_PAPER = 0.5;

interface ShaftPlan {
  foot: number[];
  way: number[];
  sort: number[];
}

/** Adds one shaft, stroke or drop, at least `inner` radii from the middle, to `out`. */
function plan(
  random: () => number,
  kind: number,
  radius: number,
  inner: number,
  out: ShaftPlan,
): void {
  const turn = random() * Math.PI * 2;
  const wide = radius * (0.05 + 0.08 * random());
  // The whole breadth of a shaft starts inside the rim
  const outer = 0.96 * radius - (kind === 0 ? wide : 0);
  const r = inner * radius + (outer - inner * radius) * random();
  const x = Math.cos(turn) * r;
  const z = Math.sin(turn) * r;
  out.foot.push(x, 0, z);
  // A little outward, as light spreads from a window
  const lean = kind === 2 ? 0 : 0.16 / radius;
  const reach = radius * (1 + 0.6 * random());
  out.way.push(x * lean, -1, z * lean, kind === 0 ? wide : reach);
  const length = [reach * 1.15, reach * (0.35 + 0.5 * random()), radius * 0.035][kind];
  out.sort.push(kind, random(), length);
}

function shaftGeometry(radius: number, small: boolean): InstancedBufferGeometry {
  const random = seeded(4117);
  const out: ShaftPlan = { foot: [], way: [], sort: [] };
  const counts = small ? [9, 12, 16] : [17, 26, 44];
  const inner = [0.62, 0.5, 0.15];
  counts.forEach((count, kind) => {
    for (let i = 0; i < count; i++) plan(random, kind, radius, inner[kind], out);
  });
  const geometry = new InstancedBufferGeometry();
  const corners = new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]);
  geometry.setAttribute("position", new BufferAttribute(corners, 3));
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute("foot", new InstancedBufferAttribute(new Float32Array(out.foot), 3));
  geometry.setAttribute("way", new InstancedBufferAttribute(new Float32Array(out.way), 4));
  geometry.setAttribute("sort", new InstancedBufferAttribute(new Float32Array(out.sort), 3));
  geometry.instanceCount = counts[0] + counts[1] + counts[2];
  return geometry;
}

/** A disc with a fringe hanging from its rim; `drop` runs down the fringe and is -1 on the disc. */
function lakeGeometry(radius: number): BufferGeometry {
  const segments = 72;
  const position = [0, 0, 0];
  const drop = [-1];
  const index: number[] = [];
  const ring = (reach: number, y: number, down: number): number => {
    const first = drop.length;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      position.push(Math.cos(a) * reach, y, Math.sin(a) * reach);
      drop.push(down);
    }
    return first;
  };
  const rim = ring(radius * SPRAY, 0, -1);
  const top = ring(radius * 0.985, 0, 0);
  const foot = ring(radius * 0.985, -radius * FRINGE, 1);
  for (let i = 0; i < segments; i++) {
    index.push(0, rim + i, rim + i + 1);
    index.push(top + i, foot + i, top + i + 1, top + i + 1, foot + i, foot + i + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("drop", new BufferAttribute(new Float32Array(drop), 1));
  geometry.setIndex(index);
  return geometry;
}

function lakeMaterial(radius: number, time: { value: number }): ShaderMaterial {
  const paint = (hex: number): { value: unknown } => ({ value: rgb(hex) });
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: LAKE_VERTEX,
    fragmentShader: LAKE_FRAGMENT,
    side: DoubleSide,
    uniforms: {
      uTime: time,
      uRadius: { value: radius },
      uFrame: { value: FRAME },
      uDeep: paint(SPACE.waterDeep),
      uMid: paint(SPACE.waterMid),
      uLight: paint(SPACE.waterLight),
      uFoam: paint(INK.white),
      uStroke: paint(INK.orange),
      uSkyPale: paint(SPACE.skyPale),
      uSkyBlue: paint(SPACE.skyBlue),
      uPeakLit: paint(SPACE.peakLit),
      uPeakShade: paint(SPACE.peakShade),
      uMeadow: paint(SPACE.meadow),
      uMeadowShade: paint(SPACE.meadowShade),
      uFir: paint(SPACE.fir),
      uInk: paint(INK.inkBlack),
      uSheet: paint(INK.inkSky),
      uHull: paint(SPACE.hull),
      uHullDark: paint(SPACE.hullDark),
      uCliff: paint(SPACE.cliff),
      uCliffShade: paint(SPACE.cliffShade),
      uJade: paint(SPACE.jade),
      uJadeDeep: paint(SPACE.jadeDeep),
      uAzure: paint(SPACE.azure),
    },
  });
}

/** The lake, centred on its group and facing down. */
export class Lake {
  readonly group = new Group();
  private readonly window: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly shafts: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private readonly time = { value: 0 };
  private readonly screen = new Vector2(...SCREEN_FINE);
  private clock = 0;

  constructor(radius: number, private readonly reduced: boolean) {
    this.window = new Mesh(lakeGeometry(radius), lakeMaterial(radius, this.time));
    this.shafts = new Mesh(
      shaftGeometry(radius, innerWidth < 820),
      new ShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: SHAFT_VERTEX,
        fragmentShader: SHAFT_FRAGMENT,
        side: DoubleSide,
        depthWrite: false,
        uniforms: {
          uTime: this.time,
          uFall: { value: reduced ? 0.03 : 0.12 },
          uHatchGap: HATCH_GAP,
          uScreen: { value: this.screen },
          uStrength: { value: 1 },
          uShaft: { value: rgb(SPACE.shaft) },
          uShaftDeep: { value: rgb(SPACE.shaftDeep) },
          uFoam: { value: rgb(INK.white) },
        },
      }),
    );
    this.shafts.frustumCulled = false;
    this.shafts.renderOrder = ORDER_SHAFTS;
    this.group.add(this.window, this.shafts);
  }

  /** Lets `dt` seconds pass; the water is redrawn on the animation beat only. */
  update(dt: number): void {
    this.clock += dt * (this.reduced ? CALM : 1);
    this.time.value = Math.floor(this.clock * WATER_RATE) / WATER_RATE;
  }

  /** Prints the light the way a universe has it: in squares of pixels, or thin on paper. */
  setPaint(paint: SkyPaint): void {
    const [pitch, angle] = paint === "pixel" ? SCREEN_COARSE : SCREEN_FINE;
    this.screen.set(pitch, angle);
    const onPaper = paint === "ink" || paint === "scrap";
    this.shafts.material.uniforms.uStrength.value = onPaper ? ON_PAPER : 1;
  }

  dispose(): void {
    for (const mesh of [this.window, this.shafts]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.group.removeFromParent();
  }
}
