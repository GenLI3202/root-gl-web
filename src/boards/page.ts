/**
 * Runs the boards on their page: which board and problem, step by step or all of it, straight on or
 * from the side. The picture is the hall where WebGL 2 is there, and the flat board until it is, or
 * instead of it.
 */
import { placedAt } from "@/data/boards/models";
import type { Placed } from "@/data/boards/models";
import type { BoardId } from "@/data/boards/types";
import { Player, SHOWN, climbOf, nextMove, problemsOf, toldStep } from "./climb";
import type { Climb, Moment } from "./climb";
import { flatBox, flatSvg } from "./flat";
import type { Hall } from "./hall";
import { holdSvg, tileBox, wordOf } from "./tile";

const still = matchMedia("(prefers-reduced-motion: reduce)");
const calm = (): boolean => still.matches;
/** the eye has gone round to the side before anybody moves */
const TURN = 1150;
/** how wide the picture of the next hold is, CSS pixels: smaller, and its grains run together */
const NEAR = 92;
/** after so long the eye has arrived at a board, milliseconds */
const SETTLED = 1800;

export function runBoards(root: HTMLElement): void {
  const one = <E extends Element = HTMLElement>(query: string): E => {
    const found = root.querySelector<E>(query);
    if (!found) throw new Error(`boards: no ${query}`);
    return found;
  };
  const all = (query: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(query)];
  const canvas = one<HTMLCanvasElement>("[data-view]");
  const flat = one<SVGSVGElement>("[data-flat]");
  const face = one<HTMLButtonElement>("[data-face]");

  let climb: Climb | null = null;
  let player: Player | null = null;
  let hall: Hall | null = null;
  /** straight on: how a problem is shown until somebody climbs it */
  let front = true;
  /** whoever has chosen a side keeps it */
  let chosen = false;
  let waiting = 0;
  let preparing = 0;
  /** somebody is on the wall; before that one sees the line alone, as in a guidebook */
  let on = false;

  const when = (button: HTMLElement, state: string): void =>
    button.querySelectorAll<HTMLElement>("[data-when]").forEach((el) => (el.hidden = el.dataset.when !== state));

  /* ── the words ── */
  const words = (el: HTMLElement, { zh, en, de }: { zh: string; en: string; de: string }): void => {
    const key = `${zh}|${en}`;
    if (el.dataset.now === key) return;
    el.dataset.now = key;
    el.replaceChildren(
      ...([["zh", "zh-CN", zh], ["en", "en", en], ["de", "de", de]] as const).map(([l, lang, text]) => {
        const span = document.createElement("span");
        span.dataset.l = l;
        span.lang = lang;
        span.textContent = text;
        return span;
      }),
    );
  };
  function tell(now: Moment): void {
    if (!climb) return;
    const { steps } = climb.beta;
    const told = toldStep(climb, now);
    const [i, n] = [Math.min(told + 1, steps.length), steps.length];
    const top = Math.max(...climb.order.values());
    const [count, say] = !on
      ? [{ zh: `共 ${n} 步`, en: `${n} steps`, de: `${n} Schritte` }, { zh: `数字是手抓点的先后，从 1 到 ${top}。`, en: `The numbers show the order of the handholds, 1 to ${top}.`, de: `Die Zahlen zeigen die Reihenfolge der Griffe, 1 bis ${top}.` }]
      : now.over
        ? [{ zh: "到顶", en: "Top", de: "Oben" }, { zh: "两只手都在结束点上稳住，才算爬完。", en: "Both hands steady on the finish: done.", de: "Beide Hände ruhig am Top: geschafft." }]
        : [{ zh: `第 ${i} 步，共 ${n} 步`, en: `Step ${i} of ${n}`, de: `Schritt ${i} von ${n}` }, steps[told].say];
    words(one("[data-count]"), count);
    words(one("[data-say]"), say);
    const moving = now.running || waiting > 0;
    when(one('[data-do="next"]'), moving ? "running" : !on ? "ground" : now.over ? "over" : "rest");
    when(one('[data-do="all"]'), moving ? "running" : "rest");
    const back = one<HTMLButtonElement>('[data-do="back"]');
    if (!on && document.activeElement === back) one('[data-do="next"]').focus({ preventScroll: true });
    back.disabled = !on;
  }

  /* ── the hold that comes next, from near by ── */
  const next = one("[data-next]");
  const [solid, flatNext] = [one<HTMLCanvasElement>("[data-next-solid]"), one("[data-next-flat]")];
  const pictures = new Map<string, ImageData>();
  function portrait(placed: Placed, hand: boolean): ImageData | null {
    if (!hall) return null;
    const size = Math.round(NEAR * Math.min(3, Math.max(2, devicePixelRatio)));
    const key = `${placed.name} ${placed.turn} ${hand} ${size}`;
    const had = pictures.get(key) ?? hall.portrait(placed, size, hand);
    pictures.set(key, had);
    return had;
  }
  function near(now: Moment | null): void {
    const move = climb && now && !now.over ? nextMove(climb, now.t) : null;
    const placed = climb && move && placedAt(climb.problem.board, move.to);
    next.hidden = !placed;
    if (!climb || !move || !placed) return;
    const hand = move.limb.endsWith("H");
    const key = `${climb.problem.board} ${move.to} ${hand} ${Boolean(hall)}`;
    if (next.dataset.of === key) return;
    next.dataset.of = key;
    words(one("[data-next-word]"), wordOf(placed));
    const pixels = portrait(placed, hand);
    solid.hidden = !pixels;
    flatNext.hidden = Boolean(pixels);
    if (pixels) {
      solid.width = solid.height = pixels.width;
      solid.getContext("2d")?.putImageData(pixels, 0, 0);
    } else {
      const picture = one<SVGSVGElement>("[data-next-flat] svg");
      picture.setAttribute("viewBox", tileBox(placed));
      picture.innerHTML = holdSvg(placed, [0, 0], { hand });
    }
  }
  /** the first one takes longest, its paints have to be mixed: done while nothing moves */
  function prepare(): void {
    const move = climb && hall?.settled ? nextMove(climb, 0) : null;
    const placed = climb && move && placedAt(climb.problem.board, move.to);
    if (placed) portrait(placed, move.limb.endsWith("H"));
  }

  /* ── the picture ── */
  function draw(now: Moment): void {
    if (!climb) return;
    tell(now);
    near(on ? now : null);
    if (hall) hall.draw(on ? now : null);
    else flat.innerHTML = flatSvg(climb, on ? { now } : {});
    root.dataset.step = now.running || waiting ? "" : on ? String(now.step) : "ground";
  }
  function look(toFront: boolean): void {
    front = toFront;
    hall?.face(front);
    when(face, front ? "front" : "slant");
  }
  function picture(): void {
    const near = Boolean(climb);
    canvas.hidden = !hall;
    one("[data-flat-box]").hidden = !near || Boolean(hall);
    face.hidden = !hall;
    one("[data-flats]").hidden = near || Boolean(hall);
  }

  function halt(): void {
    clearTimeout(waiting);
    waiting = 0;
    player?.stop();
  }
  /** somebody steps onto the wall, and the eye goes round to the side to see it */
  function getOn(then?: () => void): void {
    if (!player) return;
    on = true;
    const turning = Boolean(hall) && front && !chosen;
    if (turning) look(false);
    if (then && turning && !calm()) {
      waiting = window.setTimeout(() => {
        waiting = 0;
        then();
      }, TURN);
    }
    player.jump(0);
    if (then && !waiting) then();
  }
  /** back on the ground: the line alone, straight on */
  function getOff(): void {
    halt();
    on = false;
    if (!chosen) look(true);
    player?.jump(0);
  }

  const edge = (rows: Element): void => void rows.parentElement?.classList.toggle("at-end", rows.scrollLeft + rows.clientWidth >= rows.scrollWidth - 8);

  function pick(id: string): void {
    halt();
    const before = climb?.problem.board;
    climb = climbOf(id);
    on = false;
    const { board, holds } = climb.problem;
    all("[data-about]").forEach((el) => (el.hidden = el.dataset.about !== id));
    all("[data-list]").forEach((el) => (el.hidden = el.dataset.list !== board));
    all("[data-problem]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.problem === id)));
    const roles = new Set<string>(Object.values(holds).map((h) => h.role));
    all("[data-key]").forEach((el) => (el.hidden = !roles.has(el.dataset.key ?? "")));
    all("[data-far]").forEach((el) => (el.hidden = true));
    all("[data-near]").forEach((el) => (el.hidden = false));
    root.classList.add("is-near");
    flat.setAttribute("viewBox", flatBox(climb.grid));
    flat.setAttribute("aria-label", climb.problem.name);
    picture();
    if (!chosen) look(true);
    hall?.stand(climb);
    clearTimeout(preparing);
    preparing = window.setTimeout(prepare, SETTLED);
    player = new Player(climb, draw, calm);
    player.show();
    const rows = one(`[data-list="${board}"] .rows`);
    const button = one(`[data-problem="${id}"]`);
    if (before !== board) rows.scrollLeft = 0;
    const [from, till] = [button.offsetLeft - 60, button.offsetLeft + button.offsetWidth + 70];
    if (from < rows.scrollLeft) rows.scrollLeft = from;
    else if (till > rows.scrollLeft + rows.clientWidth) rows.scrollLeft = till - rows.clientWidth;
    edge(rows);
  }
  function leave(): void {
    halt();
    const was = climb?.problem.board;
    climb = null;
    player = null;
    root.classList.remove("is-near");
    delete root.dataset.step;
    all("[data-far]").forEach((el) => (el.hidden = false));
    all("[data-near]").forEach((el) => (el.hidden = true));
    picture();
    hall?.stand(null);
    if (was) one(`[data-board="${was}"]`).focus({ preventScroll: true });
  }

  /* ── the address: a problem has one of its own, and the way back out is the browser's too ── */
  const asked = (): string | null => {
    const id = location.hash.slice(1);
    return SHOWN.some((p) => p.id === id) ? id : null;
  };
  function arrive(): void {
    root.scrollIntoView({ block: "start", behavior: "instant" });
    one("[data-out]").focus({ preventScroll: true });
  }
  function open(id: string): void {
    const entering = !climb;
    pick(id);
    if (entering) {
      history.pushState({ boards: true }, "", `#${id}`);
      arrive();
    } else history.replaceState(history.state, "", `#${id}`);
  }
  function out(): void {
    if ((history.state as { boards?: boolean } | null)?.boards) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      leave();
    }
  }
  const openBoard = (id: BoardId): void => open(problemsOf(id)[0].id);

  function act(climber: Player, what: string): void {
    const { running, step } = climber.now;
    if (what === "back") {
      const turning = waiting > 0;
      halt();
      if (turning || (step === 0 && !running)) getOff();
      else climber.jump(running ? step : step - 1);
    } else if (running || waiting) {
      if (what !== "all") return;
      halt();
      climber.jump(step);
    } else if (what === "all") {
      if (on) climber.all();
      else getOn(() => climber.all());
    } else if (on) climber.next();
    else getOn();
  }

  root.addEventListener("click", (e) => {
    const button = (e.target as Element).closest<HTMLElement>("button");
    if (!button) return;
    const { board, problem } = button.dataset;
    if (board) openBoard(board as BoardId);
    else if (problem) open(problem);
    else if ("out" in button.dataset) out();
    else if ("face" in button.dataset) {
      chosen = true;
      look(!front);
    } else if ("more" in button.dataset) button.parentElement?.querySelector(".rows")?.scrollBy({ left: 220, behavior: calm() ? "instant" : "smooth" });
    else if (player && button.dataset.do) act(player, button.dataset.do);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && climb) out();
  });
  addEventListener("popstate", () => {
    const id = asked();
    const entering = !climb;
    if (id) {
      pick(id);
      if (entering) arrive();
    } else if (climb) leave();
  });
  all(".rows").forEach((rows) => rows.addEventListener("scroll", () => edge(rows), { passive: true }));
  addEventListener("resize", () => all(".rows").forEach(edge));
  addEventListener("training-lang", () => all(".rows").forEach(edge));

  /* ── the hall, once the boards are in sight ── */
  const night = (): boolean => document.documentElement.classList.contains("climb-night");
  async function raise(): Promise<void> {
    const { raiseHall } = await import("./hall");
    const over = one<SVGSVGElement>("[data-over]");
    canvas.hidden = false;
    try {
      hall = raiseHall({
        canvas,
        over,
        firsts: (["kilter", "tension", "moon"] as const).map((id) => climbOf(problemsOf(id)[0].id)),
        calm,
        onBoard: openBoard,
        onLost: () => {
          hall?.dispose();
          hall = null;
          root.dataset.view = "flat";
          picture();
          player?.show();
        },
      });
    } catch {
      /* no graphics card for it: the flat board stays */
      canvas.hidden = true;
      root.dataset.view = "flat";
      return;
    }
    hall.dress(night());
    new MutationObserver(() => hall?.dress(night())).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    root.dataset.view = "hall";
    picture();
    if (climb && player) {
      hall.stand(climb);
      look(front && (chosen || !on));
      player.show();
    }
  }
  const first = asked();
  if (first) pick(first);
  if (!("WebGL2RenderingContext" in window) || /[?&]flat\b/.test(location.search)) {
    root.dataset.view = "flat";
    return;
  }
  const sight = new IntersectionObserver((seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    sight.disconnect();
    void raise();
  });
  sight.observe(one(".picture"));
}
