import { DoubleSide, GLSL3, ShaderMaterial, Vector3, Vector4 } from "three";
import { GLASS } from "./glass";
import { LIGHT } from "./light";
import { rgb } from "./palette";
import {
  GBUFFER_OUTPUTS,
  GBUFFER_VERTEX,
  type GroupName,
  MODEL_FRAGMENT,
  type StuffName,
  tagOf,
  TOON_FRAGMENT,
} from "./shaders/gbuffer";

/** Id written by flat, ready-inked layers: lettering, clouds, bursts. */
export const FLAT_ID = 255;
/** Id of cord and thread: solid, but only ever drawn with the fine pen. */
export const THREAD_ID = 254;

/** Hands out object ids 1..253 in a cycle; neighbours only need to differ. */
export class IdAllocator {
  private next = 1;

  take(): number {
    const id = this.next;
    this.next = this.next >= 253 ? 1 : this.next + 1;
    return id;
  }
}

/** Fill light direction in view space: from the upper left, a little toward the camera. */
export const FILL = new Vector3(-0.45, 0.55, 0.7).normalize();

/** Device pixels between two lines of the hatching, shared by every material that has them. */
export const HATCH_GAP = { value: 6 };

export type PatternKind = "none" | "sides" | "ring" | "stripes" | "bands" | "blotches";

const PATTERN_CODE: Record<PatternKind, number> = {
  none: 0,
  sides: 1,
  ring: 2,
  stripes: 3,
  bands: 4,
  blotches: 5,
};

export interface ToonOptions {
  color: number;
  id: number;
  color2?: number;
  color3?: number;
  pattern?: PatternKind;
  /** Pattern parameters, see TOON_FRAGMENT. */
  params?: [number, number, number];
  /** False paints the colour as it is, without light bands. */
  lit?: boolean;
  /** How much of the light comes from the sun rather than the camera-side fill. */
  sunLight?: number;
  doubleSided?: boolean;
  /** Of the fire: flat, but never turned to ink on a paper sky. */
  fire?: boolean;
  /** Lit by the key of the figure and shaded by what stands near it, not by the sun afar. */
  near?: boolean;
  group?: GroupName;
  stuff?: StuffName;
  /** Axis the shading lines go round, and how many units of it make one in the scene. */
  hatch?: [number, number, number, number];
}

type Uniforms = ShaderMaterial["uniforms"];

/** What the light and the buffers need to know of a solid thing. */
function solidUniforms(options: Omit<ToonOptions, "color">): Uniforms {
  return {
    ...LIGHT,
    uId: { value: options.id },
    uLit: { value: options.fire ? 0.5 : options.lit === false ? 0 : 1 },
    // 1 draws it in the way of drawing across a door: see ComicPipeline.render
    uAcross: { value: 0 },
    uTag: { value: tagOf(options.group ?? "world", options.stuff ?? "plain") },
    uFill: { value: FILL },
    uNear: { value: options.near ? 1 : 0 },
    uSunLight: { value: options.sunLight ?? 0.45 },
    uHatch: { value: new Vector4(...(options.hatch ?? [0.2, 1, 0.1, 1])) },
    uHatchGap: HATCH_GAP,
  };
}

export function toonMaterial(options: ToonOptions): ShaderMaterial {
  const params = options.params ?? [0, 0, 0];
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: GBUFFER_VERTEX,
    fragmentShader: TOON_FRAGMENT,
    ...(options.doubleSided ? { side: DoubleSide } : {}),
    uniforms: {
      ...solidUniforms(options),
      uColor: { value: rgb(options.color) },
      uColor2: { value: rgb(options.color2 ?? options.color) },
      uColor3: { value: rgb(options.color3 ?? options.color2 ?? options.color) },
      uPattern: {
        value: new Vector4(PATTERN_CODE[options.pattern ?? "none"], params[0], params[1], params[2]),
      },
    },
  });
}

/** Material of a model from a pack: its paint and its occlusion sit on its corners. */
export function modelMaterial(options: Omit<ToonOptions, "color">): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: GBUFFER_VERTEX,
    fragmentShader: MODEL_FRAGMENT,
    vertexColors: true,
    defines: { MODEL_PAINT: 1 },
    ...(options.doubleSided ? { side: DoubleSide } : {}),
    uniforms: { ...solidUniforms(options), ...GLASS },
  });
}

const GHOST_VERTEX = /* glsl */ `
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const GHOST_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uId;
void main() {
  gl_FragColor = vec4(uColor, uId / 255.0);
}
`;

/** Material of an afterimage: only its id edges are drawn, in `color`. */
export function ghostMaterial(color: number, id: number): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: GHOST_VERTEX,
    fragmentShader: GHOST_FRAGMENT,
    uniforms: { uColor: { value: rgb(color) }, uId: { value: id } },
  });
}

/**
 * Material of a flat layer drawn by its own fragment code. `body` must define
 * `vec4 layer(vec2 uv)` returning a colour and a coverage; pixels below half coverage are cut.
 * A layer marked `beyond` is a view into another universe: a print split along a tear leaves it
 * out on the home side.
 */
export function flatLayerMaterial(
  body: string,
  uniforms: ShaderMaterial["uniforms"],
  beyond = false,
): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: GBUFFER_VERTEX,
    side: DoubleSide,
    uniforms,
    fragmentShader: /* glsl */ `
${GBUFFER_OUTPUTS}
varying vec2 vUv;
varying float vAway;
${body}
void main() {
  vec4 c = layer(vUv);
  if (c.a < 0.5) discard;
  outColor = vec4(c.rgb, ${beyond ? "0.25" : "0.0"});
  outAux = vec4(0.0, 0.0, 255.0, vAway);
  outInfo = vec4(1.0, 1.0, 1.0, 0.0);
}
`,
  });
}
