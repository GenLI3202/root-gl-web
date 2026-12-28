/** Starts the snow game on its page and joins the page's buttons to it. */
import { SNOW_IDS } from "@/data/snow/ids";
import SNOW from "@/training/snow.json";
import type { Caption } from "./drawing/paper";
import { LETTERING } from "./page/title/lettering";
import { DRAWING, PENCILS } from "./render/tones";
import { Hud } from "./play/hud";
import type { SnowGame } from "./play/game";
import { MOST } from "./play/coaching";
import { REMEDY } from "./play/moments";
import { WORDS, language, say } from "./play/words";
import type { Day } from "./sim/day";
import { GHOST_KEY } from "./sim/ghost";
import { LESSON, SKILLS, SKILL_KEY, groundOf, has, owned, parseBook, practised, undecided } from "./sim/skills";
import type { Skill, SkillBook, Way } from "./sim/skills";
import { Overlay } from "./play/overlay";

declare global {
  interface Window {
    /** For the scripts that play and measure the game: there with ?probe or on the dev server */
    __snowgame?: SnowGame;
  }
}

export function boot(): void {
  const root = document.querySelector<HTMLElement>("[data-game]");
  if (root) void start(root);
}

/** Where it is kept that somebody does without slow-motion help */
const SLOW_KEY = "snow-slow";

const isSkill = (value: string | null): value is Skill =>
  value !== null && (SKILLS as readonly string[]).includes(value);

async function start(root: HTMLElement): Promise<void> {
  const find = <T extends HTMLElement>(name: string): T => {
    const found = root.querySelector<T>(`[data-${name}]`);
    if (!found) throw new Error(`the page has no [data-${name}]`);
    return found;
  };
  const query = new URLSearchParams(location.search);
  const wanted = query.get("train");
  try {
    const { SnowGame } = await import("./play/game");
    const game = await SnowGame.create({
      canvas: find<HTMLCanvasElement>("view"),
      sheet: find<HTMLCanvasElement>("sheet"),
      under: () => window.innerHeight - (root.querySelector(".done")?.getBoundingClientRect().top ?? Infinity),
      surface: find("surface"),
      goofy: read("snow-stance") === "goofy",
      calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
      book: stored,
      caption,
      onBook: (book) => {
        write(SKILL_KEY, JSON.stringify(book));
        moves(root, book);
      },
      onPhase: (phase) => {
        root.dataset.phase = phase;
        root.classList.toggle("passed", phase === "learning" && !!current?.trainer?.passed);
        root.classList.toggle("alone", !!current?.alone);
        window.clearTimeout(focus);
        const main = root.querySelector<HTMLElement>(`[data-card="${phase}"] button.main`);
        const ghost = root.querySelector("[data-ghost]");
        ghost?.toggleAttribute("hidden", !current?.shadow.known);
        ghost?.setAttribute("aria-pressed", String(current?.shadow.on));
        if (phase === "paused") main?.focus();
        else if (phase === "card" || phase === "drawn") focusSoon(main);
        else if (phase === "ask") focusSoon(main, 350);
      },
      onWord: (word, tone, coins, seconds) => hud?.say(word, tone, coins, seconds),
      slow: { read: () => read(SLOW_KEY), write: (value) => write(SLOW_KEY, value) },
      ghost: { read: () => read(GHOST_KEY), write: (value) => write(GHOST_KEY, value) },
      onState: (state) => {
        hud?.show(state);
        const trainer = current?.trainer ?? null;
        if (trainer) hud?.meeting(trainer);
      },
      onLocked: (skill) => over?.offer(skill),
      onRefused: (move, why) => hud?.refuse(move, why),
      onLesson: (skill) => lesson(root, skill),
      gate: "caves" in root.dataset && query.get("caves") !== "0" ? find("gate") : null,
      onGifts: (gifts) => hud?.bring(gifts),
      onMeet: (news, met) => {
        hud?.meet(news, met);
        if (news.kind !== "passed") return;
        if (current) won(root, current);
      },
    });
    current = game;
    // Without it the last picture is signed in the ordinary hand
    brush().catch(() => undefined);
    hud = new Hud(root, game.hands);
    if (import.meta.env.DEV || query.has("probe")) window.__snowgame = game;
    over = new Overlay(root, game, (skill) => hud?.tell(skill, has(game.book, "turn")));
    moves(root, game.book);
    wire(root, game, over);
    if (isSkill(wanted)) game.learn(wanted, true);
  } catch (error) {
    root.dataset.phase = "failed";
    find("failed").hidden = false;
    console.error(error);
  }
}

let current: SnowGame | null = null;
let over: Overlay | null = null;
let hud: Hud | null = null;
let focus = 0;

const stored = (): SkillBook => parseBook(read(SKILL_KEY));

/** A card that comes while keys are being pressed takes them only after a moment, and stays at its top */
function focusSoon(button: HTMLElement | null, after = 1000): void {
  window.clearTimeout(focus);
  focus = window.setTimeout(() => button?.focus({ preventScroll: true }), after);
}

let brushed: HTMLCanvasElement | null = null;
/** The brushed title in its colours, for the corner of the last picture */
async function brush(): Promise<void> {
  const picture = new Image();
  picture.src = LETTERING[language()].src;
  await picture.decode();
  const sheet = document.createElement("canvas");
  [sheet.width, sheet.height] = [picture.naturalWidth, picture.naturalHeight];
  const pen = sheet.getContext("2d");
  if (!pen) return;
  pen.drawImage(picture, 0, 0);
  pen.globalCompositeOperation = "source-in";
  const blend = pen.createLinearGradient(0, 0, sheet.width, 0);
  [0, 0.45, 0.78, 1].forEach((at, i) => blend.addColorStop(at, DRAWING.brush[i]));
  pen.fillStyle = blend;
  pen.fillRect(0, 0, sheet.width, sheet.height);
  brushed = sheet;
}

/** Under the picture: what kind of day it was */
function caption(day: Day): Caption {
  const date = new Date().toLocaleDateString(language());
  const end = document.querySelector<HTMLElement>("[data-end]");
  if (end) end.textContent = say(day.end ?? "night");
  document.querySelector("[data-rule]")?.toggleAttribute("hidden", day.end !== "people");
  const best = document.querySelector<HTMLElement>("[data-best]");
  const { record = false, was = null } = current ? { record: current.record, was: current.best } : {};
  if (best) {
    const line = was ? `${say("best")}: ${was} ${say("coins")}` : "";
    best.textContent = record ? say("record") : line;
  }
  lines(day);
  rode(day);
  most();
  const clean = day.perfect > 0 ? ` · ${day.perfect} ${say("clean")}` : "";
  const got = `${day.coins} ${say("coins")}${clean}`;
  return { title: say("title"), line: `${date} · ${got}`, brush: brushed };
}

/** Which line in the picture is which run, and what a tangle in it is */
function lines(day: Day): void {
  const box = document.querySelector<HTMLElement>("[data-lines]");
  if (!box) return;
  const runs = (["line0", "line1", "line2", "line3"] as const).slice(0, day.run + 1).map((word, i) => {
    const [one, line] = [document.createElement("span"), document.createElement("i")];
    line.style.background = PENCILS[i];
    one.append(line, say(word));
    return one;
  });
  const tangle = document.createElement("span");
  tangle.textContent = current?.coach.fell.size ? say("tangle") : "";
  box.replaceChildren(...runs, tangle);
}

/** How one has ridden: the two edges, the longest row of turns, and the other foot if it led */
function rode(day: Day): void {
  const box = document.querySelector<HTMLElement>("[data-rode]");
  if (!box) return;
  const { heels, row, other } = day.tally;
  const percent = (share: number): string => `${Math.round(share * 100)}%`;
  const said = [
    ...(heels === null ? [] : [`${say("heelEdge")} ${percent(heels)}, ${say("toeEdge")} ${percent(1 - heels)}`]),
    ...(row > 1 ? [`${say("inRow")} ${row}`] : []),
    ...(other ? [`${say(other.foot === "left" ? "leftLed" : "rightLed")} ${percent(other.share)}`] : []),
  ];
  box.replaceChildren(
    ...said.map((words) => {
      const one = document.createElement("span");
      one.textContent = words;
      return one;
    }),
  );
}

/** What one fell by most today, and the ground where that is practised away */
function most(): void {
  const why = current?.coach.most ?? null;
  const line = document.querySelector<HTMLElement>("[data-most]");
  if (!line) return;
  line.hidden = why === null;
  if (!why) return;
  const skill = REMEDY[why];
  const by = line.querySelector("[data-most-by]");
  if (by) by.textContent = MOST[why][language()];
  line.querySelector("[data-most-drill]")?.toggleAttribute("hidden", !skill);
  const move = line.querySelector("[data-most-move]");
  if (move && skill) move.textContent = say(skill);
}

/** Slow-motion help is on or off, wherever the page has a switch for it */
function slows(root: HTMLElement, on: boolean): void {
  root.querySelectorAll("[data-slow]").forEach((b) => b.setAttribute("aria-pressed", String(on)));
}

/** Which moves are the player's, wherever the page says so */
function moves(root: HTMLElement, book: SkillBook): void {
  for (const skill of SKILLS) {
    const known = has(book, skill);
    const entry = root.querySelector(`[data-skill="${skill}"]`);
    entry?.classList.toggle("known", known);
    entry?.classList.toggle("trained", practised(book, skill));
    entry?.querySelector("[data-have]")?.toggleAttribute("disabled", known);
    root.querySelector(`[data-has="${skill}"]`)?.classList.toggle("known", known);
    root.querySelectorAll(`[data-knows="${skill}"]`).forEach((line) => line.toggleAttribute("hidden", !known));
  }
  // Letting it run is quicker only for whoever drifts
  root.querySelector("[data-drifts]")?.toggleAttribute("hidden", has(book, "turn"));
  const count = owned(book);
  root.querySelectorAll("[data-count]").forEach((box) => (box.textContent = `${count}/${SKILLS.length}`));
  root.querySelector("[data-leafing] .book")?.classList.toggle("full", count === SKILLS.length);
  root.querySelector("[data-have-all]")?.toggleAttribute("disabled", count === SKILLS.length);
  root.classList.toggle("choosing", undecided(book));
}

let player = false;
/** The lesson's own animation and steps on the card; its player loads with the first card */
function lesson(root: HTMLElement, skill: Skill): void {
  root.querySelectorAll<HTMLElement>("[data-lesson]").forEach((card) => {
    card.hidden = card.dataset.lesson !== skill;
  });
  if (player) return;
  player = true;
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = SNOW.runtime.css;
  const script = document.createElement("script");
  script.src = SNOW.runtime.js;
  document.head.append(sheet, script);
}

function wire(root: HTMLElement, game: SnowGame, over: Overlay): void {
  const on = (name: string, call: (e: Event) => void): void =>
    root.querySelectorAll(`[data-${name}]`).forEach((b) => b.addEventListener("click", call));
  on("help", () => over.open("help"));
  on("understood", () => over.close());
  on("helping", (e) => e.target === e.currentTarget && over.close());
  on("book", (e) => over.open("book", e.currentTarget as HTMLElement));
  on("start", (e) => game.choose((e.currentTarget as HTMLElement).dataset.start as Way));
  const sound = async (): Promise<void> => {
    const open = await game.ears.toggle();
    root.querySelector("[data-sound]")?.setAttribute("aria-pressed", String(open));
  };
  on("sound", () => void sound());
  // The mouse leaves the keyboard's place alone: the space bar brakes, it does not press the button
  for (const name of ["sound", "help", "pause", "book"]) {
    root.querySelector(`[data-${name}]`)?.addEventListener("mousedown", (e) => e.preventDefault());
  }
  on("ghost", (e) => {
    game.shadow.turn(!game.shadow.on);
    (e.currentTarget as HTMLElement).setAttribute("aria-pressed", String(game.shadow.on));
  });
  slows(root, game.coach.on);
  below(root);
  const help = (on: boolean): void => {
    game.help(on);
    slows(root, on);
  };
  on("slow", () => help(!game.coach.on));
  on("slow-off", () => help(false));
  const off = root.querySelector<HTMLElement>("[data-slow-off]");
  off?.addEventListener("mousedown", (e) => e.preventDefault());
  // While the other thumb steers a touch makes no click
  off?.addEventListener("pointerdown", (e) => e.pointerType !== "mouse" && help(false));
  on("most-drill", () => {
    const why = game.coach.most;
    const skill = why && REMEDY[why];
    if (skill) game.practise(skill);
  });
  on("pause", () => game.pause());
  on("resume", () => game.resume());
  on("again", () => game.restart());
  on("save", () => void save(game));
  on("practise", () => game.answer(true));
  on("later", () => game.answer(false));
  on("own", () => {
    const skill = game.lesson;
    if (!skill) return;
    game.own(skill);
    hud?.tell(skill, has(game.book, "turn"));
  });
  on("go", () => game.caving?.choose(true));
  on("stay", () => game.caving?.choose(false));
  on("lost", () => game.caving?.giveUp());
  // Left and right go from one answer to the other
  const answers = root.querySelectorAll<HTMLElement>('[data-card="ask"] button');
  window.addEventListener("keydown", (e) => {
    if (game.phase !== "ask" || e.repeat) return;
    if (e.code === "Escape") {
      game.caving?.choose(false);
      return;
    }
    const to = { ArrowLeft: 0, KeyA: 0, ArrowRight: 1, KeyD: 1 }[e.code];
    if (to !== undefined) answers[to]?.focus();
  });
  // Whoever came from a lesson for this only goes back there
  on("leave", () => {
    const skill = game.trainer?.skill;
    if (game.alone && skill) location.href = home(skill);
    else game.leave();
  });
  on("play", () => game.leave());
  on("next", () => {
    const next = game.following;
    if (next) game.practise(next);
  });
  // A move learned in another tab, from the list in the pause, counts here as well
  window.addEventListener("storage", (e) => {
    if (e.key !== SKILL_KEY) return;
    game.reread();
    moves(root, game.book);
  });
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (over.on) {
      const again = { help: "KeyH", book: "KeyB", offer: "" }[over.on];
      if (e.code === "Escape" || e.code === again) over.close();
      return;
    }
    if (e.code === "KeyH") over.open("help");
    if (e.code === "KeyB") over.open("book");
    if (e.code === "KeyM") void sound();
    if (e.code === "Escape" && game.phase === "card") game.answer(false);
    if (e.code !== "Escape" && e.code !== "KeyP") return;
    if (game.phase === "paused") game.resume();
    else game.pause();
  });
}

/** The book says when there is more below its lower edge */
function below(root: HTMLElement): void {
  const list = root.querySelector<HTMLElement>("[data-leafing] .tiers");
  const book = list?.closest(".book");
  if (!list || !book) return;
  const look = (): void => {
    book.classList.toggle("goes-on", list.scrollTop + list.clientHeight < list.scrollHeight - 24);
  };
  list.addEventListener("scroll", look, { passive: true });
  new ResizeObserver(look).observe(list);
  root.querySelector("[data-more]")?.addEventListener("click", () => list.scrollBy({ top: list.clientHeight * 0.8, behavior: "smooth" }));
}

/** The lesson of a move. Several share one ground: then the one the visitor came from */
function home(skill: Skill): string {
  const from = new URLSearchParams(location.search).get("lesson");
  return `/training/snow/${from && groundOf(from) === skill ? from : LESSON[skill]}/`;
}

/** The end of an exercise. Whoever came for the ride that waits goes back to it first, everybody
 *  else on to the next move as long as there is one; the lesson is there for whoever wants it */
function won(root: HTMLElement, game: SnowGame): void {
  const { trainer, between, following } = game;
  if (!trainer) return;
  const next = root.querySelector<HTMLElement>(".won [data-next]");
  const back = root.querySelector<HTMLElement>(".won [data-play]");
  const main = between || following === null ? back : next;
  next?.toggleAttribute("hidden", following === null);
  for (const button of [next, back]) button?.classList.toggle("main", button === main);
  const link = root.querySelector(".won [data-lesson-link]");
  link?.setAttribute("href", home(trainer.skill));
  // Its lesson may still have to be written
  link?.toggleAttribute("hidden", !(SNOW_IDS as readonly string[]).includes(LESSON[trainer.skill]));
  root.classList.add("passed");
  focusSoon(main);
}

let saving = false;
/** The last picture as a file: on a phone through the share sheet, elsewhere as a download */
async function save(game: SnowGame): Promise<void> {
  if (saving) return;
  saving = true;
  try {
    await hand(game);
  } finally {
    saving = false;
  }
}

async function hand(game: SnowGame): Promise<void> {
  const upright = window.innerWidth < window.innerHeight;
  const blob = await game.picture?.file(upright ? 1500 : 2400, upright ? 2000 : 1500);
  if (!blob) return;
  const name = WORDS.title.en.toLowerCase().replace(/\s+/g, "-");
  const file = new File([blob], `${name}.png`, { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      // Closed by the visitor: nothing more to do. Refused by the phone: as a download
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the skills last until the page closes
  }
}
