/**
 * The game's name as it is written with the brush, one picture for each language: black ink on
 * nothing, to be filled with colour. The Chinese one is written in the traditional characters,
 * 飛雪連天, as a title of old would be; in the text it is 飞雪连天. The words themselves stand in `play/words.ts`; whoever
 * changes them has to have these written anew.
 */
import type { Lang } from "../../play/words";
import de from "./de.webp";
import en from "./en.webp";
import zh from "./zh.webp";

export interface Lettering {
  src: string;
  width: number;
  height: number;
}

const of = ({ src, width, height }: ImageMetadata): Lettering => ({ src, width, height });
export const LETTERING: Record<Lang, Lettering> = { zh: of(zh), en: of(en), de: of(de) };
