/**
 * What lies over the mountain: lives, coins, the moves on their keys, a word now and then, the
 * ring round the chair's seat, the steps of a training ground. It only shows; the game decides.
 */
import type { State, Tag } from "./types";
import { COST, FELL, LATE, LOST, MEANS, NOW, REASON } from "./coaching";
import type { Fall, Line } from "./coach";
import type { MomentId, Tone } from "./moments";
import type { Face } from "./moves";
import { MOVES } from "./input";
import type { Hands, Move, Name } from "./input";
import { GIFTS } from "../cave/gifts";
import type { Gift } from "../cave/gifts";
import type { Cue, Encounter, Mark, Meeting, Press } from "./encounter";
import { HINTS, MEET, PRAISE } from "./tips";
import type { Text } from "./tips";
import type { Skill } from "../sim/skills";
import type { Did } from "../sim/stance";
import { named } from "./named";
import { language, say } from "./words";
import type { Word } from "./words";

/** What each key is called on the keyboard's own event */
const CODES: Record<Move, string> = { low: "Space", across: "ArrowDown" };
/** Milliseconds a word stays, by how much it matters */
const STAYS = { good: 1000, plain: 2300, bad: 1900 } as const;

/** Milliseconds the book's button shows that a tick is new */
const TICKS = 2600;

/** From so many carves in a row on the word grows no more */
const ROW = 6;

/** Milliseconds a press from the keyboard holds a round button */
const TAP = 250;
/** Whose press that is; fingers and the mouse have numbers from 0 on */
const KEYBOARD = -1;

/** What stands on the round button while it does this or that */
const FACES: Record<Face, Word> = { low: "keyLow", across: "keyAcross", roll: "keyRoll", rise: "keyRise" };

/** A move by its name, as it is called out */
const NAMED: Record<Did, Word> = {
  carve: "carve",
  slalom: "slalom",
  ollie: "ollie",
  half: "hop-half",
  leaf: "leaf",
  drift: "drift",
  switch: "swap",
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
  private ticks = 0;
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
    hands.onThumb = (at) => this.pad(at);
    for (const move of MOVES) {
      const button = this.find(`move="${move}"`);
      const press = (e: Event, by: number): void => {
        e.preventDefault();
        hands.onAny?.(CODES[move]);
        hands.move(move, true, by);
      };
      // A thumb that slides off its button still holds it: that happens all the time
      button.addEventListener("pointerdown", (e) => {
        press(e, e.pointerId);
        button.setPointerCapture(e.pointerId);
      });
      for (const end of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
        button.addEventListener(end, (e) => hands.move(move, false, e.pointerId));
      }
      button.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
      button.addEventListener("contextmenu", (e) => e.preventDefault());
      // The mouse leaves the keyboard's place alone; Enter on the button is a short press
      button.addEventListener("mousedown", (e) => e.preventDefault());
      button.addEventListener("click", (e) => {
        if (e.detail !== 0) return;
        press(e, KEYBOARD);
        window.setTimeout(() => hands.move(move, false, KEYBOARD), TAP);
      });
    }
  }

  /** The left thumb's own place: where it lies, and how far it has gone aside */
  private pad(at: { x: number; y: number; aside: number } | null): void {
    const pad = this.find("pad");
    pad.classList.toggle("on", at !== null);
    if (!at) return;
    pad.classList.add("known");
    pad.style.left = `${at.x}px`;
    pad.style.top = `${at.y}px`;
    pad.style.setProperty("--aside", String(at.aside));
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
    this.word.style.setProperty("--row", "0");
    // Said anew it comes in anew
    this.word.classList.remove("on");
    void this.word.offsetWidth;
    this.word.classList.add("on");
    window.clearTimeout(this.hide);
    this.hide = window.setTimeout(() => this.word.classList.remove("on"), STAYS[tone]);
  }

  /** What has been ridden, by its name */
  named(what: Did, row: number, coins: number): void {
    const times = row > 1 ? ` ×${row}` : "";
    this.speak(`${say(NAMED[what])}${times}${coins ? ` +${coins}` : ""}`, "good");
    // A row grows as it goes on
    this.word.style.setProperty("--row", String(Math.min(ROW, Math.max(0, row - 1))));
  }

  /** New ticks: the button of the book shows them for a moment */
  ticked(skills: readonly Skill[]): void {
    this.find("newly").textContent = skills.map((skill) => say(skill)).join(" · ");
    this.root.classList.add("ticks");
    window.clearTimeout(this.ticks);
    this.ticks = window.setTimeout(() => this.root.classList.remove("ticks"), TICKS);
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
      moon: "bring1",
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
      const { known, ready, now, held, face, bad, fill } = state.moves[move];
      this.faces[move] = face;
      this.on(`${move}-fill`, Math.round(fill * 25) / 25, (v) => this.find(`move="${move}"`).style.setProperty("--fill", String(v)));
      this.on(`${move}-face`, face, () => {
        this.find(`move="${move}"`).querySelectorAll<HTMLElement>("[data-face]").forEach((name) => {
          name.hidden = name.dataset.face !== face;
        });
      });
      this.on(move, `${known}${ready}${now}${held}${bad}`, () => {
        const button = this.find(`move="${move}"`);
        for (const [name, on] of Object.entries({ absent: !known, ready, lit: now, held, bad })) button.classList.toggle(name, on);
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
    this.on("hint", state.hint, (hint) => {
      this.tip(hint ? this.use(HINTS[hint][this.thumbs ? "thumbs" : "keys"]) : null, hint ?? "");
    });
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
    this.find("coach-key").replaceChildren(...this.press(press, null, line.with));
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
    const { what, next } = FELL[fall.why];
    phrases(this.find("fell-what"), fall.short ? "" : this.use(what));
    const line = this.find("fell-next");
    phrases(line, this.use(fall.roll ? NOW.save : next));
    card.classList.toggle("roll", fall.roll);
    const cost = this.find("fell-cost");
    cost.dataset.cost = fall.roll ? "" : (fall.cost ?? "");
    const vain = fall.late && !fall.roll ? `${this.use(LATE)} · ` : "";
    const coins = fall.coins ? LOST[language()].replace("{n}", String(fall.coins)) : "";
    cost.textContent = fall.cost && !fall.roll ? vain + COST[fall.cost][language()].replace("{coins}", coins) : "";
    if (!fall.roll) return;
    const key = document.createElement("b");
    key.append(...this.press({ key: "low", how: "tap" }));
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
    const parts = this.press(keeps ? { ...cue.press, how: "keep" } : cue.press, met, cue.with);
    const spans = parts.map((part) => {
      if (typeof part !== "string") return part;
      const span = document.createElement("span");
      span.textContent = part;
      return span;
    });
    box.replaceChildren(...spans);
  }

  /** What stands on a key, or on its round button */
  private cap(move: Move): string {
    if (this.thumbs) return say(FACES[this.faces[move] ?? move]);
    return move === "low" ? say("keySpace") : "↓";
  }

  /** Everything let go: which keys those are, if any is down */
  private free(names: readonly Name[] = this.hands.names): (Node | string)[] {
    const lang = language();
    if (!names.length) return [MEET.free[lang]];
    return [MEET.off[lang], ...names.map((name) => this.kbd(name))];
  }

  private kbd(name: Name): HTMLElement {
    const cap = document.createElement("kbd");
    const arrow = name === "left" ? "←" : name === "right" ? "→" : null;
    cap.textContent = arrow === null ? this.cap(name as Move) : this.thumbs ? say("thumb") : arrow;
    return cap;
  }

  /** "hold →" as one reads it on the key, or with a thumb; `other`: the key that goes with it */
  private press({ key, how }: Pick<Press, "key"> & { how: Press["how"] | "keep" }, met: Encounter | null = null, other: Press["key"] | null = null): (Node | string)[] {
    const lang = language();
    if (key === "none") return this.free();
    if (met?.chair) return [MEET[this.thumbs ? "touch" : "tap"][lang], ...(this.thumbs ? [] : [this.kbd("low")])];
    const does = MEET[how][lang];
    const [a, b] = [this.side(key, met), other && this.side(other, met)];
    if (!b) return a.thumb ? [a.thumb] : [does, ...a.caps];
    // Both keys, side by side, and one word for the two
    if (a.thumb || b.thumb) return [a.thumb ?? b.thumb ?? "", "+", does, ...(a.thumb ? b : a).caps];
    return [does, ...a.caps, "+", ...b.caps];
  }

  /** An arrow or a key as it is shown; with thumbs an arrow is a sentence of its own */
  private side(key: Press["key"], met: Encounter | null): { caps: Node[]; thumb: string | null } {
    if (key === "low" || key === "across") return { caps: [this.kbd(key)], thumb: null };
    const lang = language();
    if (key === "steer") return { caps: [this.kbd("left"), this.kbd("right")], thumb: this.thumbs ? MEET.either[lang] : null };
    const right = key === "right" || (key !== "left" && !!met && met.stage[key as "heel" | "toe"] > 0);
    return { caps: [this.kbd(right ? "right" : "left")], thumb: this.thumbs ? MEET[right ? "right" : "left"][lang] : null };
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

  /** Names the keys, or what is written on their round buttons just now */
  private use(text: Text): string {
    const { low = "low", across = "across" } = this.faces;
    return named(text, language(), this.thumbs, { low: FACES[low], across: FACES[across] });
  }
}
