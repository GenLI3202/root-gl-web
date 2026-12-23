/**
 * What lies over the mountain: lives, coins, the moves on their keys, a word now and then, the
 * ring round the chair's seat, the steps of a training ground. It only shows; the game decides.
 */
import type { State } from "./types";
import type { Hands, Move } from "./input";
import { GIFTS } from "../cave/gifts";
import type { Gift } from "../cave/gifts";
import { FIXES, LIVE, PRAISE, PRESS, THUMBS, USE } from "./lessons";
import type { Cap, StepText, Text } from "./lessons";
import type { TrainerNews, Trainer } from "./trainer";
import { language, say } from "./words";
import type { Word } from "./words";

const MOVES: readonly Move[] = ["slip", "leaf", "turn", "carve", "switch", "help", "hop"];
/** Milliseconds a word stays, by how much it matters */
const STAYS = { good: 1000, plain: 2300, bad: 1900 } as const;

/** Milliseconds a press from the keyboard holds a round button */
const TAP = 250;

const CAPS: Record<Cap, string> = {
  A: "A",
  D: "D",
  W: "W",
  S: "S",
  left: "←",
  right: "→",
  Q: "Q",
  E: "E",
  F: "F",
  C: "C",
  X: "X",
  space: "",
  none: "–",
};

/** Steps ridden as on the piste: the left thumb does it all */
const ONE_HAND = new Set(["link", "halt", "close", "rail", "line", "other"]);

export class Hud {
  private readonly root: HTMLElement;
  private readonly word: HTMLElement;
  private readonly thumbs = window.matchMedia("(pointer: coarse)").matches;
  private hide = 0;
  private mended = 0;
  /** Until when a warning keeps the word to itself */
  private warned = 0;
  /** The step of a training ground that is on now */
  private step: StepText | null = null;
  private was: Partial<Record<string, string | number | boolean | null | undefined>> = {};

  constructor(root: HTMLElement, hands: Hands) {
    this.root = root;
    this.word = this.find("word");
    for (const move of MOVES) {
      const button = this.find(`move="${move}"`);
      const press = (on: boolean) => (e: Event): void => {
        e.preventDefault();
        hands.onAny?.();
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
      const { known, ready, now, held, fill = 0 } = state.moves[move];
      this.on(`${move}-fill`, Math.round(fill * 20) / 20, (v) => {
        this.find(`move="${move}"`).style.setProperty("--fill", String(v));
      });
      this.on(move, `${known}${ready}${now}${held}`, () => {
        const button = this.find(`move="${move}"`);
        button.classList.toggle("locked", !known);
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
    this.on("idle", state.idle, (idle) => this.find("hurry").classList.toggle("on", idle));
    this.on("lying", state.lying, (lying) => {
      this.find('move="help"').classList.toggle("lying", lying);
    });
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

  // ── the training ground ──

  /** `turns`: whether the rider can change edges by now */
  train(news: TrainerNews, turns = true): void {
    if (news.kind === "step") {
      const lang = language();
      this.step = news.step;
      this.was.live = undefined;
      this.word.classList.remove("on");
      this.find("fix").textContent = "";
      this.find("step-name").textContent = say(news.skill);
      const { caps: asked } = news.step;
      this.root.classList.toggle("rolls", asked.some((cap) => "FCX".includes(cap)));
      this.root.dataset.asks = asked.join(" ");
      const caps = this.find("caps");
      caps.replaceChildren(
        ...news.step.caps.map((cap, i) => {
          const one = document.createElement("span");
          const key = document.createElement("kbd");
          key.textContent = this.label(cap);
          const does = document.createElement("small");
          const who = this.thumbs ? this.thumb(cap).thumb?.[lang] : undefined;
          does.textContent = `${who ? `${who}\n` : ""}${news.step.does[i][lang]}`;
          one.dataset.cap = cap;
          one.append(key, does);
          return one;
        }),
      );
      this.dots(news.step.reps, 0);
    } else if (news.kind === "good") {
      this.find("fix").textContent = "";
      this.dots(null, news.done);
      this.speak(PRAISE[language()], "good");
    } else if (news.kind === "fix") {
      const fix = FIXES[news.fix][language()];
      this.find("fix").textContent = fix;
      // Long enough to read, and gone before it could mean the next try
      window.clearTimeout(this.mended);
      this.mended = window.setTimeout(() => (this.find("fix").textContent = ""), 6500);
    } else {
      this.find("passed-name").textContent = say(news.skill);
      this.find("use").textContent = this.use(USE[news.skill === "leaf" && !turns ? "drift" : news.skill]);
    }
  }

  /** What stands on a key: its letter, or which thumb does it */
  private label(cap: Cap): string {
    if (!this.thumbs) return cap === "space" ? say("keySpace") : CAPS[cap];
    if (cap === "F" && this.step?.id === "quick") return say("keyRise");
    return this.thumb(cap).sign[language()];
  }

  /** Riding with both hands as one, the left thumb steers */
  private thumb(cap: Cap): (typeof THUMBS)[Cap] {
    const merged = ONE_HAND.has(this.step?.id ?? "") && (cap === "left" || cap === "right");
    return THUMBS[merged ? (cap === "left" ? "A" : "D") : cap];
  }

  private call(text: Text): string {
    const lang = language();
    const own = this.step?.own ?? (this.step?.caps[0] === "A" ? "A" : "D");
    const back = own === "A" ? "D" : "A";
    const by = this.thumbs ? "thumbs" : "keys";
    const said = text[lang].replace(/\{(tap|hold)(B?)\}/, (_, how: "tap" | "hold", other: string) =>
      PRESS[how][by][other ? back : own][lang]);
    return said[0].toUpperCase() + said.slice(1);
  }

  /** Names a move by its key, or by what stands on its round button */
  private use(text: Text): string {
    const names = {
      slip: ["␣", "keySlip"],
      leaf: ["Q", "keyLeaf"],
      turn: ["E", "keyTurn"],
      fall: ["F", "keyFall"],
      rise: ["F", "keyRise"],
      carve: ["C", "keyCarve"],
      switch: ["X", "keySwitch"],
    } as const;
    const zh = language() === "zh";
    return text[language()]
      .replace("{press}", say(this.thumbs ? "pressTouch" : "pressKey"))
      .replace(/\{(slip|leaf|turn|fall|rise|carve|switch)\}/, (_, id: keyof typeof names) => {
        const [key, name] = names[id];
        if (this.thumbs) return language() === "de" ? `„${say(name)}“` : `“${say(name)}”`;
        if (key === "␣") return say("space");
        return zh ? ` ${key} ` : key;
      })
      .trim();
  }

  private dots(count: number | null, done: number): void {
    const box = this.find("dots");
    if (count !== null) {
      box.replaceChildren(...Array.from({ length: count }, () => document.createElement("li")));
    }
    [...box.children].forEach((dot, i) => dot.classList.toggle("on", i < done));
  }

  /** The key to press now, and how the board is tipped */
  coach(trainer: Trainer | null): void {
    const { step } = this;
    if (trainer && step) {
      this.on("live", trainer.live ?? "say", () => {
        const text = trainer.live ? LIVE[trainer.live] : step.say;
        // Well on the way again: the last mistake is forgotten
        if (trainer.live && trainer.live !== "back") this.find("fix").textContent = "";
        this.find("step-text").textContent = this.call(text);
      });
    }
    this.on("lit", `${trainer?.lit}${[...(trainer?.hit ?? [])].join()}`, () => {
      for (const key of this.find("caps").querySelectorAll<HTMLElement>("[data-cap]")) {
        const cap = key.dataset.cap as Cap;
        key.classList.toggle("lit", cap === trainer?.lit);
        key.classList.toggle("hit", trainer?.hit.has(cap) === true);
      }
    });
    const gauge = trainer?.gauge ?? null;
    this.on("gauged", gauge !== null, (on) => this.find("gauge").toggleAttribute("hidden", !on));
    if (gauge) {
      const at = Math.round(gauge.set * 100) / 100;
      this.on("gauge", at, (v) => this.find("gauge").style.setProperty("--set", String(v)));
      this.on("goal", gauge.goal?.join() ?? null, () => {
        const { style } = this.find("gauge");
        const [from, to] = gauge.goal ?? [0, 0];
        style.setProperty("--from", String(from));
        style.setProperty("--wide", String(to - from));
      });
    }
  }
}
