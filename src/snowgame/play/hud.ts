/**
 * What lies over the mountain: lives, coins, the moves on their keys, a word now and then, the
 * ring round the chair's seat, the steps of a training ground. It only shows; the game decides.
 */
import type { State, Tag } from "./types";
import { COST, FELL, MEANS, NOW, REASON, VAIN } from "./coaching";
import type { Fall, Line } from "./coach";
import type { MomentId, Tone } from "./moments";
import type { Face } from "./moves";
import { MOVE_KEYS } from "./input";
import type { Hands, Move, Name } from "./input";
import { DAY } from "../sim/day";
import { GIFTS } from "../cave/gifts";
import type { Gift } from "../cave/gifts";
import type { Cue, Encounter, Mark, Meeting, Press } from "./encounter";
import { HINDERS } from "./hinders";
import type { Hindrance } from "./hinders";
import { keyOf } from "./hints";
import { HINTS, MEET, PRAISE, USE } from "./tips";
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
/** … and why a key does nothing now */
const EXPLAINS = 2400;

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
  ollie: ["F", "keyOllie"],
} as const satisfies Record<string, readonly [string, Word]>;

/** What stands on a key while it does something else than its own move */
const FACES: Partial<Record<Face, Word>> = {
  ...{ help: "keyFall", rise: "keyRise", ollie: "keyOllie", half: "keyHalf" },
  ...{ link: "keyLink", slide: "keySlide", butter: "keyButter" },
};

/** Whole metres, and not a new number with every picture */
const metres = (left: number | undefined): number | null => (left === undefined ? null : Math.max(0, Math.ceil(left)));

/** What stands in the mark of a step of an exercise; one that is still to be done has its number */
const STEPS: Record<Mark, string> = { todo: "", now: "", right: "✓", wrong: "✕" };

/** Which moments are a warning or a mistake; all others are a good moment */
const TONES: Partial<Record<MomentId, Tone>> = {
  ...{ save: "warn", iceAhead: "warn", landing: "warn", people: "warn", tree: "warn", side: "warn", flat: "warn", fast: "warn" },
  ...{ early: "bad", ice: "bad" },
};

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
  /** Said while something else had the word: it comes after that */
  private later: [string, "good" | "bad" | "plain"] | null = null;
  /** What each key bears now */
  private readonly faces: Partial<Record<Move, Face>> = {};
  private was: Partial<Record<string, string | number | boolean | null | undefined>> = {};

  constructor(
    root: HTMLElement,
    private readonly hands: Hands,
  ) {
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
    this.speak(say(id) + sum, tone);
  }

  private speak(text: string, tone: "good" | "bad" | "plain"): void {
    if (this.root.classList.contains("coached")) {
      this.later = [text, tone];
      return;
    }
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
    this.told = performance.now() + TELLS;
    this.tip(this.use(USE[skill === "leaf" && !turns ? "drift" : skill], skill), "");
  }

  /** A key was pressed that does nothing now: what is in its way, beside the keys */
  refuse(move: Move, why: Hindrance): void {
    this.told = performance.now() + EXPLAINS;
    this.tip(this.use(HINDERS[why], move), "no");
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
      const { known, locked, ready, now, held, face, again, bad = false, fill = 0 } = state.moves[move];
      this.faces[move] = face;
      this.on(`${move}-fill`, Math.round(fill * 20) / 20, (v) => {
        this.find(`move="${move}"`).style.setProperty("--fill", String(v));
      });
      this.on(`${move}-face`, face, () => {
        this.find(`move="${move}"`).querySelectorAll<HTMLElement>("[data-face]").forEach((name) => {
          name.hidden = name.dataset.face !== face;
        });
      });
      this.on(move, `${known}${locked}${ready}${now}${held}${bad}${again}`, () => {
        const button = this.find(`move="${move}"`);
        button.classList.toggle("absent", !known);
        button.classList.toggle("locked", locked);
        button.classList.toggle("ready", ready);
        button.classList.toggle("lit", now);
        button.classList.toggle("held", held);
        button.classList.toggle("bad", bad);
        button.classList.toggle("again", again);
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
    this.on("lying", state.lying, () => undefined);
    const telling = ["riding", "lift"].includes(state.phase) && performance.now() < this.told;
    this.on("hint", telling ? "told" : state.hint && `${state.hint}${state.lying}`, (hint) => {
      if (hint === "told") return;
      const which = state.hint === "help" && state.lying ? "rise" : state.hint;
      const text = which && HINTS[which][this.thumbs ? "thumbs" : "keys"];
      this.tip(text ? this.use(text, keyOf(state.hint) ?? "") : null, state.hint ?? "");
    });
    this.on("shows-book", !telling && state.hint === "book", (on) => this.root.classList.toggle("shows-book", on));
    const { asks, fall } = state;
    const key = asks && `${asks.id} ${asks.press.key} ${asks.press.how === "free" ? this.hands.names.join(" ") : ""}`;
    this.on("asks", key, () => this.asks(asks));
    this.on("asks-left", metres(asks?.left), (left) => this.metres("coach-left", left));
    this.on("slow", state.slow, (slow) => this.find("coach").classList.toggle("slow", slow));
    this.on("means", state.means, (means) => this.means(means));
    this.on("fell", fall && Object.values(fall).join(), () => this.fell(fall));
    this.tags(state.tags, state.at);
    this.ways(state);
    // One thing is said at a time
    const teaches = asks !== null || fall !== null;
    this.on("coached", teaches, (on) => {
      this.root.classList.toggle("coached", on);
      // What was called out before is said better now, and does not hush the praise after it
      const { later } = this;
      this.later = null;
      this.warned = 0;
      if (on) this.word.classList.remove("on");
      else if (later && state.phase === "riding") this.speak(...later);
    });
    this.on("idle", state.idle, (idle) => this.find("hurry").classList.toggle("on", idle));
    const ring = this.find("ring");
    this.on("ringed", state.ring !== null, (on) => ring.toggleAttribute("hidden", !on));
    if (state.ring !== null) {
      ring.style.left = `${state.at.x * 100}%`;
      ring.style.top = `${state.at.y * 100}%`;
      ring.style.setProperty("--far", String(state.ring));
      ring.classList.toggle("now", state.ringNow);
    }
    const white = Math.round(state.white * 50) / 50;
    this.on("white", white, (v) => {
      this.find("white").style.opacity = String(v);
    });
  }

  // ── slowed moments and falls ──

  /** What is asked for: one line and its key, whether time goes slowly for it or not */
  private asks(line: Line | null): void {
    this.find("coach").classList.toggle("on", line !== null);
    if (!line) return;
    const { id, press } = line;
    this.find("coach").dataset.tone = TONES[id] ?? "good";
    phrases(this.find("coach-say"), this.use(NOW[id]));
    this.find("coach-key").replaceChildren(...this.press(press));
    const reason = this.find("coach-why");
    reason.textContent = REASON[id]?.[language()] ?? "";
  }

  /** What a colour means that is seen for the first time today */
  private means(tone: Tone | null): void {
    const box = this.find("means");
    box.classList.toggle("on", tone !== null);
    this.find("coach").classList.toggle("explains", tone !== null);
    if (!tone) return;
    box.dataset.tone = tone;
    const line = box.querySelector("span");
    if (line) line.textContent = MEANS[tone][language()];
  }

  /** What one has fallen by, what it has cost, and what to do next time. Told often enough, the
   *  reason goes and the rest stays */
  private fell(fall: Fall | null): void {
    const card = this.find("fell");
    card.classList.toggle("on", !!fall);
    if (!fall) return;
    const { what, next } = FELL[fall.why === "edge" ? (fall.heel ? "heel" : "toe") : fall.why];
    phrases(this.find("fell-what"), fall.short ? "" : this.use(what));
    const line = this.find("fell-next");
    phrases(line, this.use(fall.roll ? NOW.save : next));
    card.classList.toggle("roll", fall.roll);
    const cost = this.find("fell-cost");
    cost.dataset.cost = fall.roll ? "" : (fall.cost ?? "");
    const vain = fall.vain && !fall.roll ? `${this.use(VAIN[fall.vain])} · ` : "";
    cost.textContent = fall.cost && !fall.roll ? vain + COST[fall.cost][language()].replace("{coins}", String(DAY.saved)) : "";
    if (!fall.roll) return;
    const key = document.createElement("b");
    key.append(...this.press({ key: "help", how: "tap" }));
    line.append(key);
  }

  /** Which way is which, where they part */
  private ways({ ways }: State): void {
    this.root.querySelectorAll<HTMLElement>("[data-way]").forEach((box) => {
      const way = ways.find(({ word }) => word === box.dataset.way);
      this.on(`way-${box.dataset.way}`, !!way, (on) => box.toggleAttribute("hidden", !on));
      if (!way) return;
      const half = box.offsetWidth / 2 + 6;
      box.style.left = `${Math.min(window.innerWidth - half, Math.max(half, way.x * window.innerWidth))}px`;
      box.style.top = `${way.y * 100}%`;
    });
  }

  private metres(of: string, left: number | null): void {
    const box = this.find(of);
    box.toggleAttribute("hidden", left === null);
    if (left !== null) box.textContent = MEET.ahead[language()].replace("{m}", String(left));
  }

  /** What a place in the picture is for, at that place */
  private tags(all: readonly Tag[], rider: { x: number; y: number }): void {
    // From afar they would lie on each other: then those that come first are enough
    const [wide, high] = [150 / window.innerWidth, 40 / window.innerHeight];
    const tags: Tag[] = [];
    for (const tag of all) {
      if (tags.some((t) => Math.abs(t.x - tag.x) < wide && Math.abs(t.y - tag.y) < high)) break;
      tags.push(tag);
    }
    this.root.querySelectorAll<HTMLElement>("[data-tag]").forEach((box, i) => {
      const tag = tags.find(({ step }) => step === i);
      this.on(`tag-${i}`, tag?.state ?? null, () => {
        box.toggleAttribute("hidden", !tag);
        if (!tag) return;
        box.dataset.state = tag.state;
        box.querySelector("span")?.replaceChildren(tag.name[language()]);
      });
      if (!tag) return;
      // Never cut off at the side of a narrow window
      const [half, width] = [84, window.innerWidth];
      // … nor on the rider
      const beside = Math.abs(tag.y - rider.y) * window.innerHeight < 90 ? rider.x * width + 112 : half;
      box.style.left = `${Math.min(width - half, Math.max(half, beside, tag.x * width))}px`;
      box.style.top = `${tag.y * 100}%`;
    });
  }

  // ── a move where one needs it ──

  /** What has happened there */
  meet(news: Meeting, met: Encounter): void {
    const lang = language();
    if (news.kind === "beat") {
      this.root.dataset.beat = news.beat;
      this.find("beat-name").textContent = say(news.skill);
      const { see, about, ready, cues } = met.what;
      const box = this.find("meet-about");
      box.toggleAttribute("hidden", news.beat !== "see");
      phrases(box, this.use(about));
      this.steps(cues.map((cue) => cue.name[lang]));
      this.lines(news.beat === "see" ? see : news.beat === "do" ? (ready ?? MEET.yours) : MEET.alone, null, met);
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
    this.was.due = undefined;
  }

  /** The steps of this exercise in a row; how it stands with them comes with every picture */
  private steps(names: readonly string[]): void {
    this.find("meet-steps").replaceChildren(
      ...names.map((name) => {
        const [step, mark, said] = [document.createElement("li"), document.createElement("i"), document.createElement("span")];
        said.textContent = name;
        step.append(mark, said);
        return step;
      }),
    );
    this.was.steps = undefined;
  }

  private lines(text: Text, cue: Cue | null, met: Encounter, tone: "good" | "bad" | "" = ""): void {
    const line = this.find("meet-say");
    phrases(line, this.use(text));
    line.dataset.tone = tone;
    const key = this.find("meet-key");
    key.toggleAttribute("hidden", cue === null);
    if (!cue) return;
    this.key(cue, met);
  }

  /** The key of a step. Once it is down it says so for as long as it has to stay down */
  private key(cue: Cue, met: Encounter): void {
    const box = this.find("meet-key");
    const due = met.due !== null;
    box.classList.toggle("lit", due);
    box.classList.toggle("kept", !due);
    const lang = language();
    if (!due && cue.done) {
      box.replaceChildren(cue.done[lang]);
      return;
    }
    const keeps = !due && cue.press.how === "hold" && !met.chair;
    const parts = this.press(keeps ? { ...cue.press, how: "keep" } : cue.press, met);
    // The other key stays down: both of them, side by side
    if (cue.with) {
      const other = document.createElement("kbd");
      other.textContent = this.cap(cue.with);
      // One word for both where it is the same one
      if (cue.press.how === "hold" && !this.thumbs) parts.splice(1, 0, other, "+");
      else parts.unshift(MEET.hold[lang], other, "+");
    }
    const spans = parts.map((part) => {
      if (typeof part !== "string") return part;
      const span = document.createElement("span");
      span.textContent = part;
      return span;
    });
    box.replaceChildren(...spans);
  }

  /** What stands on a move's key, or on its round button */
  private cap(move: Move): string {
    const [letter, name] = NAMES[move];
    const face = this.faces[move];
    return this.thumbs ? say((face && FACES[face]) ?? name) : letter === "␣" ? say("keySpace") : letter;
  }

  /** Everything let go: which keys those are, if any is down */
  private free(names: readonly Name[] = this.hands.names): (Node | string)[] {
    const lang = language();
    if (!names.length) return [MEET.free[lang]];
    const arrows = { left: "←", right: "→", up: "↑", down: "↓" } as const;
    const thumbs = { left: "thumb", right: "thumb", up: "thumbRight", down: "thumbRight" } as const;
    return [
      MEET.off[lang],
      ...names.map((name) => {
        const cap = document.createElement("kbd");
        const arrow = name in arrows;
        const own = name as keyof typeof arrows;
        cap.textContent = !arrow ? this.cap(name as Move) : this.thumbs ? say(thumbs[own]) : arrows[own];
        return cap;
      }),
    ];
  }

  /** "hold →" as one reads it on the key, or with a thumb */
  private press({ key, how }: Pick<Press, "key"> & { how: Press["how"] | "keep" }, met: Encounter | null = null): (Node | string)[] {
    const lang = language();
    const does = MEET[how][lang];
    if (key === "none") return this.free();
    const cap = document.createElement("kbd");
    cap.textContent = say("keySpace");
    if (met?.chair) return [MEET[this.thumbs ? "touch" : "tap"][lang], ...(this.thumbs ? [] : [cap])];
    if (key === "heel" || key === "toe" || key === "left" || key === "right") {
      const right = key === "right" || (key !== "left" && !!met && met.stage[key] > 0);
      cap.textContent = right ? "→" : "←";
      return this.thumbs ? [MEET[right ? "right" : "left"][lang]] : [does, cap];
    }
    cap.textContent = this.cap(key);
    return [does, cap];
  }

  /** Before every picture: what the teacher says now */
  meeting(met: Encounter): void {
    const { cue, what, beat, old, stuck } = met;
    const hold = this.find("meet-key");
    // A key from the last try, or one that keeps one standing: that has to be let go before anything
    const waits = old.length ? "first" : stuck ? "stuck" : null;
    this.on("cue", waits ? `${waits} ${(old.length ? old : this.hands.names).join(" ")}` : cue ? what.cues.indexOf(cue) : -1, () => {
      if (waits) {
        this.lines(MEET[waits], null, met);
        hold.toggleAttribute("hidden", false);
        hold.classList.add("lit");
        hold.classList.remove("kept");
        hold.replaceChildren(...this.free(old.length ? old : this.hands.names));
      } else if (cue) this.lines(cue.body, cue, met);
      else if (beat === "again" && !met.over) this.lines(MEET.alone, null, met);
      else if (beat === "do" && !met.over) this.lines(what.ready ?? MEET.yours, null, met);
    });
    this.on("steps", met.steps.join(" "), () => {
      this.find("meet-steps").querySelectorAll("li").forEach((step, i) => {
        const mark = met.steps[i];
        step.dataset.mark = mark;
        const [sign, said] = [step.querySelector("i"), step.querySelector("span")];
        if (sign) sign.textContent = STEPS[mark] || String(i + 1);
        // In the film the cross stands at what is done there, not at what should have been
        const name = beat === "see" && mark === "wrong" ? what.wrong.name : what.cues[i].name;
        if (said) said.textContent = name[language()];
      });
    });
    this.on("meet-left", waits ? null : metres(met.left ?? undefined), (left) => this.metres("meet-left", left));
    if (waits) return;
    const held = cue?.press.how === "free" ? this.hands.names.join(" ") : "";
    this.on("due", `${met.due !== null} ${held}`, () => cue && this.key(cue, met));
  }

  /** Names a move by its key, or by what stands on its round button; `{key}` is that of `own` */
  private use(text: Text, own = ""): string {
    const { help = "help" } = this.faces;
    const names = { ...NAMES, help: ["F", FACES[help] ?? "keyFall"] } as const;
    const zh = language() === "zh";
    // The key it is about bears another name while the next move is due
    const face = this.faces[own as Move];
    const [letter] = NAMES[own as keyof typeof NAMES] ?? [""];
    const now = face && FACES[face] ? (this.thumbs ? `“${say(FACES[face])}”` : zh ? ` ${letter} ` : letter) : `{${own}}`;
    return text[language()]
      .replace("{key}", now)
      .replace("{press}", say(this.thumbs ? "pressTouch" : "pressKey"))
      .replace("{steer}", this.thumbs ? say("steerTouch") : zh ? " ← → " : "← →")
      .replace(/\{(slip|leaf|turn|fall|rise|carve|switch|help|hop|ollie)\}/g, (_, id: keyof typeof names) => {
        const [key, name] = names[id];
        if (this.thumbs) return language() === "de" ? `„${say(name)}“` : `“${say(name)}”`;
        if (key === "␣") return say("space");
        return zh ? ` ${key} ` : key;
      })
      .trim();
  }
}
