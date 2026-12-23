/**
 * Draws one moment of an animated figure on a canvas. The training engines answer with SVG markup
 * made of a handful of plain shapes; this reads just those. Free of the page, so a worker can do it.
 */

/** What an engine shows at one moment, seen from one side */
export interface FigureFrame {
  /** SVG markup in centimetres, y down: what lies behind the figure, then the figure */
  shadow: string;
  body: string;
  /** the point of the picture that sits on the figure's spot in the world, in the same units */
  foot: readonly [number, number];
  /** how far the figure has gone to the side, cm */
  across: number;
}

export interface FigureScene {
  /** seconds */
  length: number;
  loop: boolean;
  /** the moment that shows the lesson best */
  still: number;
  /** `yaw` and `pitch` in degrees, as the engine counts them; a pitch above 0 looks down on the figure */
  at(t: number, yaw: number, pitch: number, mirrored: boolean): FigureFrame;
}

export interface FigureOrder {
  key: string;
  scene: string;
  /** seconds into the animation; null for the moment that shows it best */
  t: number | null;
  yaw: number;
  pitch: number;
  mirrored: boolean;
  /** pixels along each side */
  px: number;
  /** centimetres along each side */
  box: number;
  /** how far down the picture the figure's spot is, 0 to 1 */
  foot: number;
}

export interface FigureInfo {
  key: string;
  t: number;
  length: number;
  loop: boolean;
  /** how far to the side the figure is, −1 to 1; 0 where the lesson does not come back to where it began */
  sway: number;
}

export type Pen = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type FigurePainter = (pen: Pen, order: FigureOrder) => FigureInfo;

const TAG = /<(\/?)(\w+)((?:\s+[\w-]+="[^"]*")*)\s*\/?>/g;
const ATTR = /([\w-]+)="([^"]*)"/g;

type Style = Record<string, string>;

export function drawSvg(pen: Pen, svg: string): void {
  const stack: Style[] = [{}];
  for (const [, close, tag, rest] of svg.matchAll(TAG)) {
    if (close) {
      if (tag === "g") stack.pop();
      continue;
    }
    const own: Style = {};
    for (const [, k, v] of rest.matchAll(ATTR)) own[k] = v;
    const above = stack[stack.length - 1];
    const s: Style = { ...above, ...own, opacity: String(Number(above.opacity ?? 1) * Number(own.opacity ?? 1)) };
    if (tag === "g") {
      stack.push(s);
      continue;
    }
    const n = (k: string): number => Number(s[k] ?? 0);
    let path: Path2D;
    if (tag === "path") path = new Path2D(s.d);
    else {
      path = new Path2D();
      if (tag === "circle") path.arc(n("cx"), n("cy"), n("r"), 0, Math.PI * 2);
      else if (tag === "ellipse") path.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, Math.PI * 2);
      else if (tag === "line") {
        path.moveTo(n("x1"), n("y1"));
        path.lineTo(n("x2"), n("y2"));
      } else if (tag === "polygon" || tag === "polyline") {
        s.points.split(" ").forEach((p, i) => {
          const [x, y] = p.split(",").map(Number);
          if (i) path.lineTo(x, y);
          else path.moveTo(x, y);
        });
        if (tag === "polygon") path.closePath();
      } else continue;
    }
    const alpha = Number(s.opacity);
    if ((s.fill ?? "#000") !== "none" && tag !== "line") {
      pen.globalAlpha = alpha * Number(s["fill-opacity"] ?? 1);
      pen.fillStyle = s.fill ?? "#000";
      pen.fill(path);
    }
    if (s.stroke && s.stroke !== "none") {
      pen.globalAlpha = alpha * Number(s["stroke-opacity"] ?? 1);
      pen.strokeStyle = s.stroke;
      pen.lineWidth = Number(s["stroke-width"] ?? 1);
      pen.lineCap = (s["stroke-linecap"] ?? "butt") as CanvasLineCap;
      pen.lineJoin = (s["stroke-linejoin"] ?? "miter") as CanvasLineJoin;
      pen.stroke(path);
    }
  }
  pen.globalAlpha = 1;
}

interface Known {
  scene: FigureScene;
  mid: number;
  reach: number;
}

/** A painter for the scenes of one engine; `shade` may touch up the markup of what lies behind the figure */
export function figurePainter(sceneOf: (id: string) => FigureScene, shade: (svg: string) => string = (s) => s): FigurePainter {
  const scenes = new Map<string, Known>();
  const know = (id: string): Known => {
    const known = scenes.get(id);
    if (known) return known;
    const scene = sceneOf(id);
    const across = Array.from({ length: 17 }, (_, i) => scene.at((scene.length * i) / 16.001, 270, 20, false).across);
    const [low, high] = [Math.min(...across), Math.max(...across)];
    const returns = scene.loop && Math.abs(across[16] - across[0]) < 25 && high - low > 90;
    const made = { scene, mid: (low + high) / 2, reach: returns ? (high - low) / 2 : 0 };
    scenes.set(id, made);
    return made;
  };
  return (pen, order) => {
    const { scene, mid, reach } = know(order.scene);
    const t = order.t ?? scene.still;
    const now = scene.at(scene.loop ? t % scene.length : Math.min(t, scene.length), order.yaw, order.pitch, order.mirrored);
    const k = order.px / order.box;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, order.px, order.px);
    pen.setTransform(k, 0, 0, k, order.px / 2 - now.foot[0] * k, order.px * order.foot - now.foot[1] * k);
    drawSvg(pen, shade(now.shadow));
    drawSvg(pen, now.body);
    const sway = reach ? ((order.mirrored ? -now.across : now.across) - mid) / reach : 0;
    return { key: order.key, t, length: scene.length, loop: scene.loop, sway: order.mirrored ? -sway : sway };
  };
}

export interface FigureReply extends FigureInfo {
  picture: ImageBitmap;
}

/** Lets a worker paint for `makeFigures`: the worker's own file is one call to this */
export function serveFigures(paint: FigurePainter): void {
  const scope = self as unknown as {
    onmessage: ((e: MessageEvent<FigureOrder>) => void) | null;
    postMessage(message: FigureReply, transfer: Transferable[]): void;
  };
  const canvas = new OffscreenCanvas(1, 1);
  scope.onmessage = ({ data }) => {
    if (canvas.width !== data.px) canvas.width = canvas.height = data.px;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    const info = paint(pen, data);
    const picture = canvas.transferToImageBitmap();
    scope.postMessage({ ...info, picture }, [picture]);
  };
}
