/** One hold from near by, as a still picture: what the next hand or foot goes to, larger than the wall can show it */
import { BackSide, BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, ShaderMaterial, Vector3, WebGLRenderTarget } from "three";
import type { Material, WebGLRenderer } from "three";
import { gripOf } from "@/data/boards/models";
import type { Placed } from "@/data/boards/models";
import { withRim } from "@/route/kit";
import { SINK, solidOf } from "./holds";
import type { Solid } from "./holds";
import type { P3 } from "./outline";
import { skinsOf } from "./skin";
import { tileBox } from "./tile";

/** grains of this size can still be told apart at 90 pixels; larger pictures take finer ones, centimetres */
const GRAIN = 0.42;
/** turned a little to the side and from below, so that one sees how thick it is */
const TILT = 0.2;
const LINE = "#171029";
/** a line round it, as wide as so many parts of the picture */
const RIM = 0.0125;

const plain = (css: string, side: typeof DoubleSide | typeof BackSide = DoubleSide): MeshBasicMaterial => {
  const paint = new MeshBasicMaterial({ name: "plain", side, toneMapped: false });
  paint.color = new Color().setStyle(css, "");
  return paint;
};

/** points and ways of a model, turned as it hangs */
function turned(points: readonly P3[], degrees: number): P3[] {
  const a = (degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return points.map(([x, y, z]) => [x * c - y * s, x * s + y * c, z]);
}

function shape({ points, normals, triangles }: Solid): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(points.flat(), 3));
  g.setAttribute("normal", new Float32BufferAttribute(normals.flat(), 3));
  g.setIndex(triangles);
  return g;
}

function disc(radius: number, [x, y, z]: P3, css: string, corners = 24, turn = 0): Mesh {
  const one = new Mesh(new CircleGeometry(radius, corners), plain(css));
  one.position.set(x, y, z);
  one.rotation.z = turn;
  return one;
}

export interface PortraitShows {
  /** how wide and high the picture is, in real pixels */
  size: number;
  /** a hand goes there: the chalk of its fingers shows where */
  hand: boolean;
  grain?: number;
}

/** everything of one hold, in centimetres round its bolt */
function build({ model, turn }: Placed, grip: ReturnType<typeof gripOf>, hand: boolean, grain: number, line: number): Group {
  const made = solidOf(model);
  const hang = (solid: Solid): Solid => ({ points: turned(solid.points, turn), normals: turned(solid.normals, turn), triangles: solid.triangles });
  const [body, slick] = [hang(made.body), hang(made.slick)];
  const { body: skin, gloss } = skinsOf(model.stuff, grip, hand ? 1 : 0, grain, slick.points);
  const group = new Group();
  group.add(new Mesh(shape(body), skin));
  if (gloss) group.add(new Mesh(shape(slick), gloss));

  const rim = new ShaderMaterial({
    name: "rim",
    side: BackSide,
    uniforms: { uInk: { value: new Vector3(...plain(LINE).color.toArray()) }, uWide: { value: line } },
    vertexShader: "attribute vec3 bulge; uniform float uWide; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + bulge * uWide, 1.0); }",
    fragmentShader: "uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }",
  });
  const solid = shape(hang(made.shell));
  group.add(withRim(solid, rim));
  solid.dispose();

  /* the holes go dark toward their floor */
  for (const floor of made.dark.slice(0, -1)) {
    const g = new BufferGeometry();
    const ring = turned(floor, turn);
    g.setAttribute("position", new Float32BufferAttribute(ring.slice(1, -1).flatMap((p, i) => [ring[0], p, ring[i + 2]]).flat(), 3));
    group.add(new Mesh(g, plain(LINE)));
  }
  const top = model.top + 0.1;
  if (model.screws) {
    /* a lamp behind a cap in the middle, screws beside it */
    group.add(disc(SINK * 0.9, [0, 0, top], LINE), disc(SINK * 0.66, [0, 0, top + 0.04], "#fff6dc"));
    for (const [x, y] of model.screws) {
      const [[u, v]] = turned([[x, y, 0]], turn);
      group.add(disc(0.42, [u, v, top + 0.02], LINE), disc(0.2, [u, v, top + 0.06], "#8f97ab"));
    }
  } else group.add(disc(SINK * 0.86, [0, 0, top], LINE), disc(SINK * 0.6, [0, 0, top + 0.04], "#8f97ab"), disc(SINK * 0.32, [0, 0, top + 0.08], "#2b3046", 6, 0.3));
  group.rotation.set(-TILT, TILT * 0.8, 0);
  return group;
}

export interface Portraits {
  /** one hold's pixels: rows from the top, four bytes each */
  of(placed: Placed, shows: PortraitShows): Uint8ClampedArray<ArrayBuffer>;
  dispose(): void;
}

/** with a renderer that is there anyway. The first paint of every kind is kept: without one the next hold would have to mix it again */
export function makePortraits(renderer: WebGLRenderer): Portraits {
  const kept = new Map<string, Material>();
  return {
    of: (placed, shows) => portraitOf(renderer, placed, shows, kept),
    dispose: () => kept.forEach((m) => m.dispose()),
  };
}

function portraitOf(renderer: WebGLRenderer, placed: Placed, { size, hand, grain = GRAIN }: PortraitShows, kept: Map<string, Material>): Uint8ClampedArray<ArrayBuffer> {
  const [x, y, side] = tileBox(placed).split(" ").map(Number);
  const group = build(placed, gripOf(placed), hand, grain, side * RIM);
  const scene = new Scene();
  scene.add(group);
  const eye = new OrthographicCamera(x, x + side, -y, -y - side, 0.1, 120);
  eye.position.z = 60;
  const target = new WebGLRenderTarget(size, size, { samples: 4 });
  const before = { target: renderer.getRenderTarget(), colour: renderer.getClearColor(new Color()), alpha: renderer.getClearAlpha() };
  renderer.setRenderTarget(target);
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.render(scene, eye);
  const raw = new Uint8Array(size * size * 4);
  renderer.readRenderTargetPixels(target, 0, 0, size, size, raw);
  renderer.setRenderTarget(before.target);
  renderer.setClearColor(before.colour, before.alpha);
  target.dispose();
  group.traverse((o) => {
    const mesh = o as Mesh;
    mesh.geometry?.dispose();
    const paint = mesh.material as Material | undefined;
    if (!paint) return;
    if (kept.has(paint.name)) paint.dispose();
    else kept.set(paint.name, paint);
  });
  /* a picture on a page begins at the top, one on the graphics card at the bottom; and where the line fades out its colour is weighed already */
  const out = new Uint8ClampedArray(raw.length);
  for (let row = 0; row < size; row += 1)
    for (let i = 0; i < size * 4; i += 4) {
      const [from, to] = [(size - 1 - row) * size * 4 + i, row * size * 4 + i];
      const alpha = raw[from + 3];
      for (let k = 0; k < 3; k += 1) out[to + k] = alpha ? (raw[from + k] * 255) / alpha : 0;
      out[to + 3] = alpha;
    }
  return out;
}
