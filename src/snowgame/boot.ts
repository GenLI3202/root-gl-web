/** Starts the snow game on its page and joins the page's buttons to it. */
import SNOW from "@/training/snow.json";
import type { Caption } from "./drawing/paper";
import { LETTERING } from "./page/title/lettering";
import { DRAWING } from "./render/tones";
import { Hud } from "./play/hud";
import type { SnowGame } from "./play/game";
import { WORDS, language, say } from "./play/words";
import type { Day } from "./sim/day";
import { GHOST_KEY } from "./sim/ghost";
import { LESSON, SKILLS, SKILL_KEY, groundOf, has, parseBook } from "./sim/skills";
import type { Skill, SkillBook } from "./sim/skills";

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
  if (isSkill(wanted) && query.get("from") !== "lesson" && !stored().skills[wanted]?.seen) {
    // First the lesson, then its training ground
    location.replace(`/training/snow/${LESSON[wanted]}/`);
    return;
  }
  let hud: Hud | null = null;
  try {
    const { SnowGame } = await import("./play/game");
    const game = await SnowGame.create({
      canvas: find<HTMLCanvasElement>("view"),
      sheet: find<HTMLCanvasElement>("sheet"),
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
        if (phase !== "paused" && phase !== "ready") root.classList.remove("asking");
        const main = root.querySelector<HTMLElement>(`[data-card="${phase}"] button.main`);
        const ghost = root.querySelector("[data-ghost]");
        ghost?.toggleAttribute("hidden", !current?.shadow.known);
        ghost?.setAttribute("aria-pressed", String(current?.shadow.on));
        if (phase === "paused") main?.focus();
        else if (phase === "card" || phase === "drawn") focusSoon(main);
        else if (phase === "ask") focusSoon(main, 350);
      },
      onWord: (word, tone, coins, seconds) => hud?.say(word, tone, coins, seconds),
      ghost: { read: () => read(GHOST_KEY), write: (value) => write(GHOST_KEY, value) },
      onState: (state) => {
        hud?.show(state);
        hud?.coach(current?.trainer ?? null);
      },
      onLesson: (skill) => lesson(root, skill),
      gate: "caves" in root.dataset && query.get("caves") !== "0" ? find("gate") : null,
      onGifts: (gifts) => hud?.bring(gifts),
      onTrainer: (news) => {
        hud?.train(news, current ? has(current.book, "turn") : true);
        if (news.kind !== "passed") return;
        root.classList.add("passed");
        focusSoon(root.querySelector(`.won .${current?.alone ? "school" : "ride"}`));
      },
    });
    current = game;
    // Without it the last picture is signed in the ordinary hand
    brush().catch(() => undefined);
    hud = new Hud(root, game.hands);
    if (import.meta.env.DEV || query.has("probe")) window.__snowgame = game;
    moves(root, game.book);
    wire(root, game);
    if (isSkill(wanted)) game.learn(wanted, true);
  } catch (error) {
    root.dataset.phase = "failed";
    find("failed").hidden = false;
    console.error(error);
  }
}

let current: SnowGame | null = null;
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
  const clean = day.perfect > 0 ? ` · ${day.perfect} ${say("clean")}` : "";
  const got = `${day.coins} ${say("coins")}${clean}`;
  return { title: say("title"), line: `${date} · ${got}`, brush: brushed };
}

/** The list of moves in the pause: which are learned, and whose lesson has been watched */
function moves(root: HTMLElement, book: SkillBook): void {
  for (const skill of SKILLS) {
    const entry = root.querySelector(`[data-skill="${skill}"]`);
    entry?.classList.toggle("known", has(book, skill));
    entry?.classList.toggle("seen", book.skills[skill]?.seen === true);
    root.querySelector(`[data-knows="${skill}"]`)?.toggleAttribute("hidden", !has(book, skill));
  }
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

function wire(root: HTMLElement, game: SnowGame): void {
  const on = (name: string, call: (e: Event) => void): void =>
    root.querySelectorAll(`[data-${name}]`).forEach((b) => b.addEventListener("click", call));
  // Whoever asks gets the keys and a few facts; the ride waits meanwhile
  let rode = false;
  const help = (open: boolean): void => {
    if (open === root.classList.contains("asking")) return;
    if (open) {
      rode = game.phase !== "paused";
      game.pause();
      if (!["paused", "ready"].includes(game.phase)) return;
    }
    root.classList.toggle("asking", open);
    if (open) root.querySelector<HTMLElement>("[data-understood]")?.focus();
    else if (rode) game.resume();
  };
  on("help", () => help(true));
  on("understood", () => help(false));
  on("helping", (e) => e.target === e.currentTarget && help(false));
  const sound = async (): Promise<void> => {
    const open = await game.ears.toggle();
    root.querySelector("[data-sound]")?.setAttribute("aria-pressed", String(open));
  };
  on("sound", () => void sound());
  // The mouse leaves the keyboard's place alone: the space bar brakes, it does not press the button
  for (const name of ["sound", "help", "pause"]) {
    root.querySelector(`[data-${name}]`)?.addEventListener("mousedown", (e) => e.preventDefault());
  }
  on("ghost", (e) => {
    game.shadow.turn(!game.shadow.on);
    (e.currentTarget as HTMLElement).setAttribute("aria-pressed", String(game.shadow.on));
  });
  on("pause", () => game.pause());
  on("resume", () => game.resume());
  on("again", () => game.restart());
  on("save", () => void save(game));
  on("practise", () => game.answer(true));
  on("later", () => game.answer(false));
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
  on("leave", () => {
    const skill = game.trainer?.skill;
    // Several lessons share one ground: back to the one the visitor came from
    const lesson = new URLSearchParams(location.search).get("lesson");
    const home = lesson && groundOf(lesson) === skill ? lesson : skill && LESSON[skill];
    if (game.alone && home) location.href = `/training/snow/${home}/`;
    else game.leave();
  });
  on("play", () => game.leave());
  // A move learned in another tab, from the list in the pause, counts here as well
  window.addEventListener("storage", (e) => {
    if (e.key !== SKILL_KEY) return;
    game.reread();
    moves(root, game.book);
  });
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const asking = root.classList.contains("asking");
    if (e.code === "KeyH" || (asking && e.code === "Escape")) {
      help(!asking);
      return;
    }
    if (e.code === "KeyM") void sound();
    if (asking || (e.code !== "Escape" && e.code !== "KeyP")) return;
    if (game.phase === "paused") game.resume();
    else game.pause();
  });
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
