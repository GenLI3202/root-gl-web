/**
 * The maps of the planets, painted once each on the graphics card and kept as cubes, so nothing
 * is pinched at a pole or cut at a seam. A map holds fields, not colours: how light the ground
 * is, how far inside a storm or an ice cap a place lies, which way the wind runs, how high it
 * is. The planet's own shader inks them, so an edge stays a clean line from any distance.
 */
import {
  Camera,
  type CubeTexture,
  DataTexture,
  FloatType,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NearestFilter,
  PlaneGeometry,
  RGBAFormat,
  ShaderMaterial,
  WebGLCubeRenderTarget,
  type WebGLRenderer,
} from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { coastEdges } from "./earth-shapes";
import { FULLSCREEN_VERTEX } from "./shaders/composite";
import { EARTH_PAINTER } from "./shaders/planet-earth";
import {
  CLOUD_PAINTER,
  JUPITER_PAINTER,
  NEPTUNE_PAINTER,
  SATURN_PAINTER,
  URANUS_PAINTER,
  VENUS_PAINTER,
} from "./shaders/planet-gas";
import { PAINTER_GLSL } from "./shaders/planet-noise";
import { MARS_PAINTER, MERCURY_PAINTER, PLUTO_PAINTER } from "./shaders/planet-rock";

export type MapName =
  | "mercury" | "venus" | "earth" | "clouds" | "mars" | "jupiter" | "saturn" | "uranus"
  | "neptune" | "pluto";

interface Painter {
  glsl: string;
  /** Pixels along one side of the cube, on a large screen. */
  size: number;
}

/** In the order they are painted: what fills the picture first comes first. */
const PAINTERS: Record<MapName, Painter> = {
  jupiter: { glsl: JUPITER_PAINTER, size: 640 },
  saturn: { glsl: SATURN_PAINTER, size: 384 },
  earth: { glsl: EARTH_PAINTER, size: 448 },
  clouds: { glsl: CLOUD_PAINTER, size: 320 },
  venus: { glsl: VENUS_PAINTER, size: 384 },
  mars: { glsl: MARS_PAINTER, size: 448 },
  mercury: { glsl: MERCURY_PAINTER, size: 448 },
  neptune: { glsl: NEPTUNE_PAINTER, size: 384 },
  uranus: { glsl: URANUS_PAINTER, size: 256 },
  pluto: { glsl: PLUTO_PAINTER, size: 384 },
};

export const MAP_NAMES = Object.keys(PAINTERS) as MapName[];

/** What a planet's material reads: the map, null until it is painted, and whether it is. */
export interface MapSlot {
  map: { value: CubeTexture | null };
  ready: { value: number };
}

/** One slot to a map, shared by every material that shows it. */
export const PLANET_MAPS = Object.fromEntries(
  MAP_NAMES.map((name): [MapName, MapSlot] => [
    name, { map: { value: null }, ready: { value: 0 } },
  ]),
) as Record<MapName, MapSlot>;

const BAKE_MAIN = /* glsl */ `
uniform int uFace;
varying vec2 vUv;

/* The direction a point of a face of the cube looks in. */
vec3 lookOf(int face, vec2 uv) {
  vec2 q = uv * 2.0 - 1.0;
  if (face == 0) return vec3(1.0, -q.y, -q.x);
  if (face == 1) return vec3(-1.0, -q.y, q.x);
  if (face == 2) return vec3(q.x, 1.0, q.y);
  if (face == 3) return vec3(q.x, -1.0, -q.y);
  if (face == 4) return vec3(q.x, -q.y, 1.0);
  return vec3(-q.x, -q.y, -1.0);
}

void main() {
  gl_FragColor = paint(normalize(lookOf(uFace, vUv)));
}
`;

function coastTexture(): DataTexture {
  const edges = coastEdges();
  const texture = new DataTexture(edges, edges.length / 4, 1, RGBAFormat, FloatType);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

/** A map on its way: its painter is compiled off the main thread, then it is drawn in one go. */
interface Job {
  name: MapName;
  target: WebGLCubeRenderTarget;
  material: ShaderMaterial;
  quad: FullScreenQuad;
  coast: DataTexture | null;
  compiled: boolean;
}

/** Paints the maps, at most one a frame, and owns them. */
export class PlanetMaps {
  private readonly targets = new Map<MapName, WebGLCubeRenderTarget>();
  private jobs: Job[] | null = null;

  /** `share` scales the maps: a small screen needs them half as large. */
  constructor(private readonly share: number) {}

  /** True once every map is painted. */
  get done(): boolean {
    return this.jobs !== null && this.jobs.length === 0;
  }

  /** Paints the next map whose painter is ready; does nothing once all are there. */
  step(renderer: WebGLRenderer): void {
    this.jobs ??= MAP_NAMES.map((name) => this.prepare(renderer, name));
    const at = this.jobs.findIndex((job) => job.compiled);
    if (at < 0) return;
    const [job] = this.jobs.splice(at, 1);
    bake(renderer, job);
    release(job);
  }

  /** The graphics card has forgotten the maps: they are painted anew, one a frame as before. */
  again(): void {
    for (const job of this.jobs ?? []) release(job);
    this.jobs = null;
  }

  dispose(): void {
    for (const job of this.jobs ?? []) release(job);
    this.jobs = [];
    for (const target of this.targets.values()) target.dispose();
    this.targets.clear();
    for (const name of MAP_NAMES) {
      PLANET_MAPS[name].map.value = null;
      PLANET_MAPS[name].ready.value = 0;
    }
  }

  private prepare(renderer: WebGLRenderer, name: MapName): Job {
    const { glsl, size } = PAINTERS[name];
    const target =
      this.targets.get(name) ??
      new WebGLCubeRenderTarget(Math.round(size * this.share), {
        type: HalfFloatType,
        depthBuffer: false,
        minFilter: LinearMipmapLinearFilter,
        magFilter: LinearFilter,
      });
    this.targets.set(name, target);
    const coast = name === "earth" ? coastTexture() : null;
    const material = new ShaderMaterial({
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: PAINTER_GLSL + glsl + BAKE_MAIN,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uFace: { value: 0 },
        tCoast: { value: coast },
        uCoast: { value: coast ? coastEdges().length / 4 : 0 },
      },
    });
    const job: Job = {
      name, target, material, coast, quad: new FullScreenQuad(material), compiled: false,
    };
    // A program belongs to the kind of target it draws into, so that is set while it compiles
    const sheet = new Mesh(new PlaneGeometry(2, 2), material);
    renderer.setRenderTarget(target, 0);
    const ready = (): void => {
      job.compiled = true;
      sheet.geometry.dispose();
    };
    // Should waiting for it fail, drawing compiles it on the spot
    void renderer.compileAsync(sheet, new Camera()).then(ready, ready);
    renderer.setRenderTarget(null);
    return job;
  }
}

function bake(renderer: WebGLRenderer, { name, target, material, quad }: Job): void {
  for (let face = 0; face < 6; face++) {
    material.uniforms.uFace.value = face;
    // The smaller copies are made once, from the finished cube
    target.texture.generateMipmaps = face === 5;
    renderer.setRenderTarget(target, face);
    quad.render(renderer);
  }
  renderer.setRenderTarget(null);
  PLANET_MAPS[name].map.value = target.texture;
  PLANET_MAPS[name].ready.value = 1;
}

function release({ quad, material, coast }: Job): void {
  quad.dispose();
  material.dispose();
  coast?.dispose();
}
