/** The keys in a sentence: by what stands on the keyboard, or on the round buttons of a phone. */
import type { Move } from "./input";
import type { Text } from "./tips";
import { WORDS } from "./words";
import type { Lang, Word } from "./words";

/** What is written on the round buttons as long as one rides */
export const PLAIN: Record<Move, Word> = { low: "keyLow", across: "keyAcross" };

/** `written`: what is on each round button just now */
export function named(text: Text, lang: Lang, thumbs: boolean, written: Record<Move, Word> = PLAIN): string {
  const [open, shut] = lang === "de" ? ["„", "“"] : ["“", "”"];
  const key = (move: Move): string => {
    if (thumbs) return `${open}${WORDS[written[move]][lang]}${shut}`;
    return move === "low" ? WORDS.space[lang] : lang === "zh" ? " ↓ " : "↓";
  };
  return text[lang]
    .replace("{press}", WORDS[thumbs ? "pressTouch" : "pressKey"][lang])
    .replace("{steer}", thumbs ? WORDS.steerTouch[lang] : lang === "zh" ? " ← → " : "← →")
    .replace(/\{(low|across)\}/g, (_, move: Move) => key(move))
    .trim();
}
