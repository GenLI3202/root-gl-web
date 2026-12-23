/**
 * What lies over the mountain: lives, coins, the moves on their keys, a word now and then, the
 * ring round the chair's seat, the steps of a training ground. It only shows; the game decides.
 */
import type { State } from "./types";
import { MOVE_KEYS } from "./input";
import type { Hands, Move } from "./input";
import { GIFTS } from "../cave/gifts";
import type { Gift } from "../cave/gifts";
import type { Encounter, Meeting, Press } from "./encounter";
import { HINTS, MEET, PRAISE, TAKEN, USE } from "./tips";
import type { Text } from "./tips";
import type { Skill } from "../sim/skills";
import { language, say } from "./words";
import type { Word } from "./words";

const MOVES: readonly Move[] = ["slip", "leaf", "turn", "carve", "switch", "help", "hop"];
/** The key that does the same as each round button */
const MOVE_CODES = Object.fromEntries(Object.entries(MOVE_KEYS).map(([code, move]) => [move, code]));
/** Milliseconds a word stays, by how much it matters */
const STAYS = { good: 1000, plain: 2300, bad: 1900 } as const;

/** Milliseconds one can read how a move is used that has just been taken */
const TELLS = 5000;

/** Milliseconds a press from the keyboard holds a round button */
const TAP = 250;

/** Each move by its key, and by what stands on its round button */
const NAMES = {
  slip: ["␣", "keySlip"],
  leaf: ["Q", "keyLeaf"],
  turn: ["E", "keyTurn"],
  fall: ["F", "keyFall"],
  rise: ["F", "keyRise"],
  help: ["F", "keyFall"],
  carve: ["C", "keyCarve"],
  switch: ["X", "keySwitch"],
  hop: ["R", "keyHop"],
} as const satisfies Record<string, readonly [string, Word]>;

/** Chinese has no spaces: a line may only break after a comma, not in the middle of a word */
function phrases(box: HTMLElement, text: string): void {
  const parts = language() === "zh" ? text.split(/(?<=[，。：；？！])/) : [text];
  box.replaceChildren(
    ...parts.map((part) => {
      const span = document.createElement("span");
      if (parts.length > 1) span.className = "phrase";
      span.textContent = part;
      return span;
    }),
  );
}

export class Hud {
  private readonly root: HTMLElement;
  private readonly word: HTMLElement;
  private readonly thumbs = window.matchMedia("(pointer: coarse)").matches;
  private hide = 0;
  /** Until when the tip keeps to what has just been said */
  private told = 0;
  /** Until when a warning keeps the word to itself */
  private warned = 0;
  private was: Partial<Record<string, string | number | boolean | null | undefined>> = {};

  constructor(root: HTMLElement, hands: Hands) {
    this.root = root;
    this.word = this.find("word");
    for (const move of MOVES) {
      const button = this.find(`move="${move}"`);
      const press = (on: boolean) => (e: Event): void => {
        e.preventDefault();
        hands.onAny?.(MOVE_CODES[move] ?? null);
        hands.move(move, on);
      };
      button.addEventListener("pointerdown", press(true));
      for (const end of ["pointerup", "pointercancel", "pointerleave"]) {
        button.addEventListener(end, () => hands.move(move, false));
      }
      button.addEventListener("contextmenu", (e) => e.preventDefault());
      // The mouse leaves the keyboard's place alone; Enter on the button is a short press
      button.addEventListener("mousedown", (e) => e.preventDefault());
      button.addEventListener("click", (e) => {
        if (e.detail !== 0) return;
        press(true)(e);
        window.setTimeout(() => hands.move(move, false), TAP);
      });
    }
  }

  private find(name: string): HTMLElement {
    const found = this.root.querySelector<HTMLElement>(`[data-${name}]`);
    if (!found) throw new Error(`the page has no [data-${name}]`);
    return found;
  }

  /** Runs `set` only when the value has changed since the last picture */
  private on<T extends string | number | boolean | null>(name: string, value: T, set: (v: T) => void): void {
    if (this.was[name] === value) return;
    this.was[name] = value;
    set(value);
  }

  say(id: Word, tone: "good" | "bad" | "plain", coins = 0, seconds = 0): void {
    const time = seconds.toLocaleString(language(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const sum = coins ? ` ${coins > 0 ? "+" : "−"}${Math.abs(coins)}` : seconds ? ` ${time} ${say("seconds")}` : "";
    const own = id === "chatter" && !this.thumbs ? "chatterKeys" : id;
    this.speak(say(own) + sum, tone);
  }

  private speak(text: string, tone: "good" | "bad" | "plain"): void {
    // A cheer does not talk over a warning
    const now = performance.now();
    if (tone === "good" && now < this.warned) return;
    this.warned = tone === "bad" ? now + 1200 : 0;
    this.word.textContent = text;
    this.word.dataset.tone = tone;
    this.word.classList.add("on");
    window.clearTimeout(this.hide);
    this.hide = window.setTimeout(() => this.word.classList.remove("on"), STAYS[tone]);
  }

  /** A move has just been taken: how it is used */
  tell(skill: Skill, turns: boolean): void {
    const text = TAKEN[skill] ?? USE[skill === "leaf" && !turns ? "drift" : skill];
    this.told = performance.now() + TELLS;
    this.tip(this.use(text, skill), "");
  }

  /** The word beside the keys; `of`: which key it is about */
  private tip(text: string | null, of: string): void {
    const tip = this.find("tip");
    if (text) tip.textContent = text;
    tip.dataset.of = of;
    tip.classList.toggle("on", text !== null);
  }

  /** What was brought back from a cave, one after the other */
  bring(gifts: readonly Gift[]): void {
    const words: Record<Gift, Word> = {
      moon: this.thumbs ? "bring1Touch" : "bring1",
      lens: "bring2",
      meteor: "bring3",
    };
    gifts.forEach((gift, i) => {
      window.setTimeout(() => this.speak(say(words[gift]), "plain"), 500 + i * 2300);
    });
  }

  show(state: State): void {
    this.on("lives", state.lives, (lives) => {
      const box = this.find("lives");
      box.setAttribute("aria-label", `${say("lives")}: ${lives}`);
      [...box.children].forEach((life, i) => life.classList.toggle("gone", i >= lives));
    });
    this.on("coins", state.coins, (coins) => {
      const box = this.find("coins");
      box.textContent = String(coins);
    });
    this.on("helmet", state.helmet, (on) => this.find("helmet").toggleAttribute("hidden", !on));
    this.on("flow", state.flow, (flow) => {
      const box = this.find("flow");
      box.classList.toggle("on", flow > 0);
      const marks = box.querySelectorAll("li");
      marks.forEach((li, i) => li.classList.toggle("on", i < flow));
      box.classList.toggle("full", flow >= marks.length);
    });
    this.on("run", state.run, (run) => {
      this.root.dataset.run = String(run);
    });
    for (const move of MOVES) {
      const { known, locked, ready, now, held, fill = 0 } = state.moves[move];
      this.on(`${move}-fill`, Math.round(fill * 20) / 20, (v) => {
        this.find(`move="${move}"`).style.setProperty("--fill", String(v));
      });
      this.on(move, `${known}${locked}${ready}${now}${held}`, () => {
        const button = this.find(`move="${move}"`);
        button.classList.toggle("absent", !known);
        button.classList.toggle("locked", locked);
        button.classList.toggle("ready", ready);
        button.classList.toggle("lit", now);
        button.classList.toggle("held", held);
      });
    }
    this.on("gifts", state.gifts, (gifts) => {
      this.find("gifts").toggleAttribute("hidden", gifts === "");
      for (const gift of GIFTS) {
        this.find(`gift="${gift}"`).toggleAttribute("hidden", !gifts.split(" ").includes(gift));
      }
    });
    const lens = Math.round(state.lens * 20) / 20;
    this.on("lens", lens, (v) => {
      this.find("lens").style.opacity = String(v * 0.8);
      this.find('gift="lens"').classList.toggle("on", v > 0.3);
    });
    this.on("lying", state.lying, (lying) => {
      this.find('move="help"').classList.toggle("lying", lying);
    });
    const telling = ["riding", "lift"].includes(state.phase) && performance.now() < this.told;
    this.on("hint", telling ? "told" : state.hint && `${state.hint}${state.lying}`, (hint) => {
      if (hint === "told") return;
      const which = state.hint === "help" && state.lying ? "rise" : state.hint;
      const text = which && HINTS[which][this.thumbs ? "thumbs" : "keys"];
      this.tip(text ? this.use(text, state.hint ?? "") : null, state.hint ?? "");
    });
    this.on("shows-book", !telling && state.hint === "book", (on) => this.root.classList.toggle("shows-book", on));
    this.on("idle", state.idle, (idle) => this.find("hurry").classList.toggle("on", idle));
    const ring = this.find("ring");
    this.on("ringed", state.ring !== null, (on) => ring.toggleAttribute("hidden", !on));
    if (state.ring !== null) {
      ring.style.left = `${state.at.x * 100}%`;
      ring.style.top = `${state.at.y * 100}%`;
      ring.style.setProperty("--far", String(state.ring));
      ring.classList.toggle("now", state.ring < 0.25);
    }
    const white = Math.round(state.white * 50) / 50;
    this.on("white", white, (v) => {
      this.find("white").style.opacity = String(v);
    });
  }

  // ── a move where one needs it ──

  /** What has happened there */
  meet(news: Meeting, met: Encounter): void {
    const lang = language();
    if (news.kind === "beat") {
      this.root.dataset.beat = news.beat;
      this.find("beat-name").textContent = say(news.skill);
      this.lines(news.beat === "see" ? met.what.see : news.beat === "do" ? MEET.yours : MEET.alone, null, met);
    } else if (news.kind === "good") {
      this.lines(PRAISE, null, met, "good");
    } else if (news.kind === "fix") {
      this.lines(news.text, null, met, "bad");
    } else {
      this.find("passed-name").textContent = say(news.skill);
      phrases(this.find("take-when"), met.what.take.when[lang]);
      phrases(this.find("take-then"), met.what.take.then[lang]);
    }
    this.was.cue = undefined;
  }

  private lines(text: Text, press: Press | null, met: Encounter, tone: "good" | "bad" | "" = ""): void {
    const line = this.find("meet-say");
    phrases(line, text[language()]);
    line.dataset.tone = tone;
    const key = this.find("meet-key");
    key.toggleAttribute("hidden", press === null);
    if (press) key.replaceChildren(...this.press(press, met));
  }

  /** "hold →" as one reads it on the key, or with a thumb */
  private press({ key, how }: Press, met: Encounter): (Node | string)[] {
    const lang = language();
    const does = MEET[how][lang];
    if (key === "none") return [does];
    const cap = document.createElement("kbd");
    cap.textContent = say("keySpace");
    if (met.chair) return [MEET[this.thumbs ? "touch" : "tap"][lang], ...(this.thumbs ? [] : [cap])];
    if (key === "heel" || key === "toe" || key === "left" || key === "right") {
      const right = key === "right" || (key !== "left" && met.stage[key] > 0);
      cap.textContent = right ? "→" : "←";
      return this.thumbs ? [MEET[right ? "right" : "left"][lang]] : [does, cap];
    }
    const [letter, name] = NAMES[key === "help" && this.was.lying ? "rise" : key];
    cap.textContent = this.thumbs ? say(name) : letter === "␣" ? say("keySpace") : letter;
    return [does, cap];
  }

  /** Before every picture: what the teacher says now */
  meeting(met: Encounter): void {
    this.on("cue", met.cue ? met.what.cues.indexOf(met.cue) : -1, () => {
      if (met.cue) this.lines(met.cue.body, met.cue.press, met);
    });
    this.on("due", met.due !== null, (due) => this.find("meet-key").classList.toggle("lit", due));
  }

  /** Names a move by its key, or by what stands on its round button; `{key}` is that of `own` */
  private use(text: Text, own = ""): string {
    const names = { ...NAMES, help: ["F", this.was.lying ? "keyRise" : "keyFall"] } as const;
    const zh = language() === "zh";
    return text[language()]
      .replace("{key}", `{${own}}`)
      .replace("{press}", say(this.thumbs ? "pressTouch" : "pressKey"))
      .replace(/\{(slip|leaf|turn|fall|rise|carve|switch|help|hop)\}/, (_, id: keyof typeof names) => {
        const [key, name] = names[id];
        if (this.thumbs) return language() === "de" ? `„${say(name)}“` : `“${say(name)}”`;
        if (key === "␣") return say("space");
        return zh ? ` ${key} ` : key;
      })
      .trim();
  }
}
