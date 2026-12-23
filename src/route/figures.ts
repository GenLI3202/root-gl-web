/**
 * The figures that show the lessons along a route. Each is a picture that faces the eye, drawn by
 * the lessons' own engine from the angle it is seen at. Only the one at the stop in front of the
 * eye moves; the others hold the pose that shows their lesson best.
 */
import {
  CustomBlending,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  ShaderMaterial,
  Texture,
  Vector3,
} from "three";
import type { FigureInfo, FigureOrder, FigurePainter, FigureReply } from "./figure-paint";
import { FOLD } from "./fold";
import type { Inks } from "./ink";
import type { View } from "./stage";

export interface Figure {
  id: string;
  /** where along the page its stop is */
  at: number;
  /** the point of the world its `foot` stands on, hangs from or holds */
  spot: Vector3;
  /** the animation, by its name in the engine */
  scene: string;
  /** from which side it is seen, as the engine counts */
  yaw: number;
  /** centimetres along each side of its picture; 270 unless it needs more room */
  box?: number;
  /** where a figure that goes from side to side is at the far right, seen from its spot */
  sway?: Vector3;
}

export interface FigureOptions {
  inks: Inks;
  figures: readonly Figure[];
  /** a worker that calls `serveFigures` */
  worker: () => Worker;
  /** the same painter on the page, for browsers whose workers cannot draw, and for when the worker does not come */
  painter: () => Promise<FigurePainter>;
  /** a picture is ready: draw again */
  wake: () => void;
  /** the pitch a figure is drawn at when the eye sees it from so many degrees above (below 0: from underneath) */
  pitch: (above: number) => number;
  /** how far down the picture the spot is, 0 to 1 */
  foot: number;
  /** metres in the world for each metre of the figure */
  size?: number;
  /** metres the picture is moved toward the eye, so that what the figure is on does not cut into it */
  near?: number;
}

export interface Figures {
  group: Group;
  step(view: View): "draw" | "later" | "still";
  /** shows every figure in a mirror, or not */
  mirror(on: boolean): void;
  dispose(): void;
}

/** how many screens of scrolling away a figure is drawn at all */
const NEAR = 5;
const TICK = 1000 / 16;
/** a lesson that ends holds its last pose this long before it starts over, seconds */
const HOLD = 1.6;

interface Shown extends Figure {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  box: number;
  texture: Texture | null;
  /** what the picture shows: a pose, mirrored or not */
  drawn: string;
  t: number | null;
  length: number;
  loop: boolean;
}

const VS = /* glsl */ `
${FOLD}
uniform float uSize;
uniform float uFoot;
uniform float uNear;
uniform vec3 uAir;
varying vec2 vUv;
varying float vFar;
void main() {
  vUv = vec2(uv.x, 1.0 - uv.y);
  vec4 v = viewMatrix * vec4(folded(modelMatrix[3].xyz), 1.0);
  v.xy += (position.xy + vec2(0.0, uFoot - 0.5)) * uSize;
  vFar = smoothstep(uAir.x, uAir.y, -v.z) * uAir.z;
  /* the same picture, but nearer: a part of it would else be inside what it stands on */
  v.xyz *= max(0.2, (-v.z - uNear) / -v.z);
  gl_Position = projectionMatrix * v;
}`;
const FS = /* glsl */ `
uniform sampler2D uPicture;
uniform vec3 uHaze;
varying vec2 vUv;
varying float vFar;
void main() {
  vec4 c = texture2D(uPicture, vUv);
  if (c.a < 0.01) discard;
  gl_FragColor = vec4(mix(c.rgb, uHaze * c.a, vFar), c.a);
}`;

export function makeFigures({ inks, figures, worker: hire, painter, wake, pitch, foot, size = 1, near = 0 }: FigureOptions): Figures {
  const group = new Group();
  const plane = new PlaneGeometry(1, 1);
  const spot = new Vector3();
  let mirrored = false;
  let fresh = false;
  let clock = 0;
  const waiting = new Set<string>();
  const pictures = window.devicePixelRatio > 1.4 ? 512 : 384;

  const shown: Shown[] = figures.map((figure) => {
    const box = figure.box ?? 270;
    const material = new ShaderMaterial({
      uniforms: {
        uSize: { value: (box / 100) * size },
        uFoot: { value: foot },
        uNear: { value: near },
        uPicture: { value: null },
        uAir: inks.uniforms.uAir,
        uHaze: inks.uniforms.uHaze,
        uFold: inks.uniforms.uFold,
        uFoldPlan: inks.uniforms.uFoldPlan,
        uFall: inks.uniforms.uFall,
      },
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    });
    const mesh = new Mesh(plane, material);
    mesh.position.copy(figure.spot);
    mesh.frustumCulled = false;
    mesh.visible = false;
    group.add(mesh);
    return { ...figure, mesh, box, texture: null, drawn: "", t: null, length: 1, loop: true };
  });

  function hang(info: FigureInfo, picture: ImageBitmap | HTMLCanvasElement): void {
    waiting.delete(info.key);
    const [id, side] = info.key.split("|");
    const s = shown.find((x) => x.id === id);
    if (!s || side !== String(mirrored)) return;
    if (!s.texture) {
      s.texture = new Texture();
      s.texture.flipY = false;
      s.texture.minFilter = LinearMipmapLinearFilter;
      s.texture.magFilter = LinearFilter;
      s.mesh.material.uniforms.uPicture.value = s.texture;
    }
    const old: unknown = s.texture.image;
    s.texture.image = picture;
    s.texture.premultiplyAlpha = !(typeof ImageBitmap !== "undefined" && picture instanceof ImageBitmap);
    s.texture.needsUpdate = true;
    if (old && typeof ImageBitmap !== "undefined" && old instanceof ImageBitmap) old.close();
    s.drawn = side;
    s.t = info.t;
    s.length = info.length;
    s.loop = info.loop;
    if (s.sway) s.mesh.position.copy(s.spot).addScaledVector(s.sway, info.sway);
    s.mesh.visible = true;
    fresh = true;
    wake();
  }

  let ask: (order: FigureOrder) => void;
  let worker: Worker | null = null;
  const onPage = (): typeof ask => {
    const ready = painter();
    return (order) =>
      void ready.then((paint) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = order.px;
        const pen = canvas.getContext("2d");
        if (pen) hang(paint(pen, order), canvas);
      });
  };
  if (typeof OffscreenCanvas !== "undefined" && typeof Worker !== "undefined") {
    worker = hire();
    worker.onmessage = ({ data }: MessageEvent<FigureReply>) => hang(data, data.picture);
    /* a saved page without a signal: a browser does not take a worker's script from what a course
       has stored, as it lies outside the course's own folder. The page draws the figures then */
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      ask = onPage();
      waiting.clear();
      wake();
    };
    ask = (order) => worker?.postMessage(order);
  } else ask = onPage();

  function order(s: Shown, t: number | null, tilt: number): void {
    const key = `${s.id}|${mirrored}`;
    if (waiting.has(key)) return;
    waiting.add(key);
    ask({ key, scene: s.scene, t, yaw: s.yaw, pitch: tilt, mirrored, px: pictures, box: s.box, foot });
  }

  return {
    group,
    step({ at, camera, now, moving }) {
      if (!shown.length) return "still";
      const front = shown.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a));
      const live = Math.abs(front.at - at) < 0.42;
      const due = now - clock >= TICK;
      for (const s of shown) {
        const far = Math.abs(s.at - at);
        if (far > NEAR + 1 && s.texture) {
          s.texture.dispose();
          s.mesh.material.uniforms.uPicture.value = s.texture = null;
          s.mesh.visible = false;
          s.drawn = "";
        }
        if (far > NEAR) continue;
        spot.copy(s.mesh.position).sub(camera.position);
        const above = (Math.atan2(-spot.y, Math.hypot(spot.x, spot.z)) * 180) / Math.PI;
        if (s === front && live && s.drawn && !moving) {
          if (!due) continue;
          const t = (s.t ?? 0) + Math.min(0.12, (now - clock) / 1000);
          order(s, s.loop ? t % s.length : t > s.length + HOLD ? 0 : t, pitch(above));
        } else if (s.drawn !== String(mirrored)) order(s, s.t, pitch(above));
      }
      if (due) clock = now;
      const draw = fresh;
      fresh = false;
      return draw ? "draw" : live || waiting.size ? "later" : "still";
    },
    mirror(on) {
      mirrored = on;
      waiting.clear();
      wake();
    },
    dispose() {
      worker?.terminate();
      plane.dispose();
      for (const s of shown) {
        s.texture?.dispose();
        s.mesh.material.dispose();
      }
    },
  };
}
