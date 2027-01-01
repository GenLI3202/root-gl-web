/**
 * The hall with its three boards: where the eye stands, how it walks up to one of them, and what is
 * drawn over the picture (the arrow and the ring round where it points). Drawn only when something
 * changes; nothing moves by itself.
 */
import { PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import type { BoardId, Limb, Place } from "@/data/boards/types";
import { DAY_AIR, SUN } from "@/route/climb/palette";
import { Inks } from "@/route/ink";
import { heldFrom, nextMove } from "./climb";
import type { Climb, Moment } from "./climb";
import type { Placed } from "@/data/boards/models";
import { GOAL, LIGHT, arrowSvg, hidden, numberSides, numberSvg } from "./marks";
import type { Bar, Dot } from "./marks";
import { makePortraits } from "./portrait";
import { HALL_DAY, HALL_NIGHT, PALE, makeBoard, makeRoom } from "./wall";
import type { Board } from "./wall";

export interface HallParts {
  canvas: HTMLCanvasElement;
  /** lies over the canvas, as large as it is */
  over: SVGSVGElement;
  /** one problem for every board, from left to right */
  firsts: readonly Climb[];
  calm(): boolean;
  /** a board was tapped in the overview */
  onBoard(id: BoardId): void;
  /** the graphics card gave up */
  onLost(): void;
}

export interface Hall {
  /** walks up to a board with this problem on it, or back to the middle of the hall */
  stand(climb: Climb | null): void;
  /** straight on, as in a guidebook, or from the side, where one sees how steep it is */
  face(front: boolean): void;
  /** one moment of the climb; null: the line alone, nobody on it yet */
  draw(moment: Moment | null): void;
  dress(night: boolean): void;
  /** one hold from near by, so many pixels wide and high; with the chalk of a hand, or without */
  portrait(placed: Placed, size: number, hand: boolean): ImageData;
  /** the eye has arrived and the lights are on */
  readonly settled: boolean;
  dispose(): void;
}

interface Eye {
  from: Vector3;
  to: Vector3;
  fov: number;
}

const NIGHT_AIR = { haze: "#2a1f55", from: 14, to: 40, most: 0.3 } as const;
/** where each board stands (metres), and how it is turned toward whoever stands in the middle */
const STANDS: Record<BoardId, readonly [x: number, z: number, turn: number]> = { kilter: [-4.7, 0.55, 14], tension: [0, 0, 0], moon: [4.3, 0.55, -14] };
const SLANT = -34;
const WALK = 1.05;
/** milliseconds from one light to the next, and for all of them at most */
const LAMP_EVERY = 70;
const LAMPS_LAST = 900;
/** how wide a number's disc is: pixels at least and at most, and metres */
const NUMBER = [19, 30] as const;
const NUMBER_ON_WOOD = 0.22;
/** nearer to straight on than this (a cosine), a board's sides are not drawn */
const STRAIGHT = Math.cos((12 * Math.PI) / 180);
/** pixels kept free round what one looks at: left and right, above, below */
const FREE_FAR = [10, 12, 12] as const;
const FREE_NEAR = [16, 14, 60] as const;
/** in a narrow picture the board keeps clear of the button above it */
const FREE_BELOW_BUTTON = [16, 58, 60] as const;

const rad = (d: number): number => (d * Math.PI) / 180;
const ease = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const f = (n: number): string => n.toFixed(1);

export function raiseHall({ canvas, over, firsts, calm, onBoard, onLost }: HallParts): Hall {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  const inks = new Inks(HALL_DAY, DAY_AIR, SUN);
  const portraits = makePortraits(renderer);
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 80);
  const { room, joints, dispose: disposeRoom } = makeRoom(inks);
  scene.add(room);
  const boards = firsts.map((climb): Board => {
    const board = makeBoard(climb.problem.board, inks, climb);
    const [x, z, turn] = STANDS[board.id];
    board.group.position.set(x, 0, z);
    board.group.rotation.y = rad(turn);
    board.group.updateMatrixWorld();
    scene.add(board.group);
    board.hang();
    return board;
  });

  let size = { w: 1, h: 1 };
  let eye: Eye = { from: new Vector3(0, 2, 12), to: new Vector3(0, 1.5, 0), fov: 40 };
  let walk: { a: Eye; b: Eye; at: number } | null = null;
  let near: Board | null = null;
  let front = false;
  let night = false;
  /** how far the hand on the picture has turned it, degrees */
  let turned = 0;
  let moment: Moment | null = null;
  let frame = 0;
  let before = 0;
  let lamps = 0;

  /* ── where the eye stands ── */
  const probe = new PerspectiveCamera();
  /** looking along `way` at these points, as near as it goes with all of them in the picture */
  function fitted(points: readonly Vector3[], way: Vector3, fov: number, lowest: number, [side, above, below]: readonly [number, number, number]): Eye {
    const to = points.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(points.length);
    let far = 9;
    const [q, right, high] = [new Vector3(), new Vector3(), new Vector3()];
    probe.fov = fov;
    probe.aspect = size.w / size.h;
    probe.updateProjectionMatrix();
    for (let i = 0; i < 16; i += 1) {
      probe.position.copy(to).addScaledVector(way, far);
      probe.position.y = Math.max(lowest, probe.position.y);
      probe.lookAt(to);
      probe.updateMatrixWorld();
      const seen = points.map((p) => q.copy(p).project(probe) && ([((q.x + 1) / 2) * size.w, ((1 - q.y) / 2) * size.h] as const));
      const [xs, ys] = [seen.map((s) => s[0]), seen.map((s) => s[1])];
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const pixel = (2 * far * Math.tan(rad(fov / 2))) / size.h;
      right.setFromMatrixColumn(probe.matrixWorld, 0);
      high.setFromMatrixColumn(probe.matrixWorld, 1);
      to.addScaledVector(right, ((x0 + x1 - size.w) / 2) * pixel * 0.8);
      to.addScaledVector(high, -((y0 + y1 - size.h - above + below) / 2) * pixel * 0.8);
      far *= Math.min(1.5, Math.max(0.65, Math.max((x1 - x0) / (size.w - 2 * side), (y1 - y0) / (size.h - above - below))));
    }
    return { from: probe.position.clone(), to, fov };
  }
  const toward = (az: number, up: number): Vector3 => new Vector3(Math.sin(az) * Math.cos(up), Math.sin(up), Math.cos(az) * Math.cos(up));
  const corners = ({ group, size: { half, high, deep } }: Board, behind: number): Vector3[] =>
    [-half, half].flatMap((x) => [[x, 0, 0], [x, high, deep], ...(behind ? [[x, 0, -behind], [x, high, -behind]] : [])]).map(([x, y, z]) => group.localToWorld(new Vector3(x, y, z)));
  function wanted(): Eye {
    const free = size.w > 700 ? FREE_NEAR : FREE_BELOW_BUTTON;
    if (near && front) return fitted(corners(near, 0), near.normal(), 26, -Infinity, free);
    if (near) return fitted(corners(near, 0), toward(rad(SLANT + turned) + near.group.rotation.y, rad(3)), 38, 0.35, free);
    const all = boards.flatMap((b) => corners(b, 0.9));
    const tall = size.w / size.h < 1.15;
    return fitted(all, tall ? toward(rad(-50), rad(7)) : toward(rad(-12), rad(6)), tall ? 62 : 34, 0.35, FREE_FAR);
  }
  /** close to one of them the others would only crowd the picture */
  /** straight on, the shadow is right behind the body and pale */
  function shade(): void {
    near?.shadow(front);
    const pale = near && front ? PALE[night ? "night" : "day"] : {};
    inks.dress({ ...(night ? HALL_NIGHT : HALL_DAY), ...pale }, night ? NIGHT_AIR : DAY_AIR);
  }
  const alone = (): void => boards.forEach((b) => (b.group.visible = !near || b === near));
  function look(quick = false): void {
    const goal = wanted();
    if (quick || calm()) {
      walk = null;
      eye = goal;
      alone();
    } else {
      if (!near) alone();
      walk = { a: eye, b: goal, at: 0 };
    }
    wake();
  }

  /* ── one picture ── */
  const seen = (p: Vector3): Dot => {
    p.project(camera);
    return [((p.x + 1) / 2) * size.w, ((1 - p.y) / 2) * size.h];
  };
  const ringOf = (board: Board, place: Place): Dot[] =>
    Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2).map((a) => seen(board.spot(place, 2, Math.cos(a) * GOAL, Math.sin(a) * GOAL)));
  /** pixels to a metre, so far from the eye */
  const metre = (far: number): number => (size.h * camera.projectionMatrix.elements[5]) / 2 / far;
  /** how wide a number's disc is now: as large as on the wood, within what can be read */
  const numberWidth = (): number => Math.min(NUMBER[1], Math.max(NUMBER[0], NUMBER_ON_WOOD * metre(eye.from.distanceTo(eye.to))));
  /** everything that lies over the picture: ring and arrow, and above all the numbers */
  function marks(board: Board): string {
    const wide = numberWidth();
    const { order } = board.climb;
    const move = moment && nextMove(board.climb, moment.t);
    const held = moment ? heldFrom(board.climb, moment.t) : 0;
    const [under, goal] = move ? arrow(board, move.limb, move.to, (moment?.t ?? 0) > move.t + 1e-6) : ["", 0];
    const body = moment ? board.body().map(({ a, b, r }): Bar => ({ a: seen(a), b: seen(b), r: r * metre(eye.from.distanceTo(a)) })) : [];
    const numbers = [...numberSides(board.climb)].map(([place, [dx, dy]]) => {
      const edge = place === move?.to ? GOAL : LIGHT.outer;
      const [x, y] = seen(board.spot(place));
      const [u, v] = seen(board.spot(place, 2, dx * edge, dy * edge));
      const l = Math.hypot(u - x, v - y) || 1;
      /* off the ring by half its own width, and by the ring's line where there is one */
      const far = l + wide / 2 + (place === move?.to ? goal : 0);
      const [at, past]: [Dot, boolean] = [[x + ((u - x) / l) * far, y + ((v - y) / l) * far], (order.get(place) ?? 0) < held];
      /* one that is climbed past is not written on somebody's back */
      return past && hidden(body, at, wide * 0.4) ? "" : numberSvg(order.get(place) ?? 0, at, wide, past);
    });
    return under + numbers.join("");
  }
  /** the ring and the arrow, and how far the ring's line reaches out */
  function arrow(board: Board, limb: Limb, to: Place, way: boolean): [string, number] {
    const ring = ringOf(board, to);
    const goal = seen(board.spot(to));
    const from = seen(board.end(limb));
    /* the ring is an ellipse from the side: how wide it is toward where the arrow comes from */
    const [dx, dy] = [from[0] - goal[0], from[1] - goal[1]];
    const l = Math.hypot(dx, dy) || 1;
    const wide = Math.max(...ring.map(([x, y]) => ((x - goal[0]) * dx + (y - goal[1]) * dy) / l));
    const k = size.w > 700 ? 1.25 : 1;
    const d = `M${ring.map((p) => p.map(f).join(" ")).join("L")}Z`;
    return [`<path class="goal-under" stroke-width="${8 * k}" d="${d}"/><path class="goal" stroke-width="${4.5 * k}" d="${d}"/>${arrowSvg(from, goal, wide, { foot: limb.endsWith("F"), way, k })}`, 3 * k];
  }
  function paint(): void {
    camera.fov = eye.fov;
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
    camera.position.copy(eye.from);
    camera.lookAt(eye.to);
    camera.updateMatrixWorld();
    joints.visible = eye.from.y > 0;
    for (const b of boards) {
      b.climber.visible = b !== near || moment !== null;
      b.sides.visible = b !== near || eye.from.clone().sub(eye.to).normalize().dot(b.normal()) < STRAIGHT;
    }
    renderer.render(scene, camera);
    over.innerHTML = near ? marks(near) : "";
  }
  function tick(now: number): void {
    frame = 0;
    if (walk) {
      walk.at += Math.min(0.05, before ? (now - before) / 1000 : 0.016);
      const { a, b } = walk;
      const k = ease(walk.at / WALK);
      eye = { from: a.from.clone().lerp(b.from, k), to: a.to.clone().lerp(b.to, k), fov: a.fov + (b.fov - a.fov) * k };
      if (k >= 1) {
        walk = null;
        alone();
      }
    }
    before = walk ? now : 0;
    paint();
    if (walk) wake();
  }
  function wake(): void {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  /** the lights come on from the bottom to the top */
  function lightUp(board: Board): void {
    clearInterval(lamps);
    lamps = 0;
    if (calm()) return;
    const off = [...board.lights];
    off.forEach((l) => (l.visible = false));
    lamps = window.setInterval(() => {
      const next = off.shift();
      if (next) next.visible = true;
      else {
        clearInterval(lamps);
        lamps = 0;
      }
      wake();
    }, Math.min(LAMP_EVERY, LAMPS_LAST / Math.max(1, off.length)));
  }

  /* ── hands on the picture ── */
  const ray = new Raycaster();
  let drag: { x: number; y: number; from: number; moved: boolean } | null = null;
  const down = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, from: turned, moved: false };
  };
  const slide = (e: PointerEvent): void => {
    /* let go somewhere else, or the finger goes up and down the page */
    if (drag && (e.buttons === 0 || (!drag.moved && Math.abs(e.clientY - drag.y) > Math.max(6, Math.abs(e.clientX - drag.x))))) drag = null;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      if (near && !front) canvas.setPointerCapture(e.pointerId);
    }
    if (!drag.moved || !near || front) return;
    turned = Math.max(-88 - SLANT, Math.min(88 - SLANT, drag.from - dx * 0.35));
    look(true);
  };
  const up = (e: PointerEvent): void => {
    const was = drag;
    drag = null;
    if (!was || was.moved || near) return;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
    const hits = boards.flatMap((b) => ray.intersectObject(b.group, true).slice(0, 1).map((h) => ({ id: b.id, far: h.distance }))).sort((p, q) => p.far - q.far);
    if (hits[0]) onBoard(hits[0].id);
  };
  const cancel = (): void => {
    drag = null;
  };
  const lost = (e: Event): void => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", slide);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("webglcontextlost", lost);

  const fit = new ResizeObserver(() => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    size = { w, h };
    const dots = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dots);
    renderer.setSize(w, h, false);
    over.setAttribute("viewBox", `0 0 ${w} ${h}`);
    inks.uniforms.uSize.value.set(w * dots, h * dots);
    inks.uniforms.uDot.value = dots;
    /* a canvas that has changed its size is empty until it is drawn again */
    if (walk) walk = { ...walk, b: wanted() };
    else eye = wanted();
    cancelAnimationFrame(frame);
    frame = 0;
    paint();
    if (walk) wake();
  });
  fit.observe(canvas);

  return {
    stand(climb) {
      const was = near;
      near = climb ? (boards.find((b) => b.id === climb.problem.board) ?? null) : null;
      turned = 0;
      moment = null;
      clearInterval(lamps);
      lamps = 0;
      was?.lights.forEach((l) => (l.visible = true));
      if (was && was.id !== climb?.problem.board) {
        was.shadow(false);
        was.hang();
      }
      if (near && climb) {
        if (near.climb !== climb) near.show(climb);
        lightUp(near);
      }
      shade();
      look();
    },
    face(on) {
      front = on;
      turned = 0;
      shade();
      if (near) look();
    },
    draw(now) {
      moment = now;
      if (now) near?.pose(now.t);
      wake();
    },
    dress(dark) {
      night = dark;
      shade();
      wake();
    },
    portrait: (placed, pixels, hand) => new ImageData(portraits.of(placed, { size: pixels, hand }), pixels),
    get settled() {
      return !walk && !lamps && !frame;
    },
    dispose() {
      clearInterval(lamps);
      cancelAnimationFrame(frame);
      fit.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", slide);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("webglcontextlost", lost);
      over.innerHTML = "";
      disposeRoom();
      portraits.dispose();
      inks.dispose();
      renderer.dispose();
    },
  };
}
