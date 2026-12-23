import type { Locale } from "@/i18n";
import type { HandIconName } from "@/components/hand-icons";

/** Hobby sub-pages under /hobbies/, in display order */
export type HobbyId = "cycling" | "reading" | "guitar";

/** The drawings of the hobby pages, with the width and height they were drawn in */
export const ILLUSTRATIONS: Record<string, readonly [width: number, height: number]> = {
  "/images/hobbies/cyclist-rider.svg": [1806, 1396],
  "/images/hobbies/study.svg": [750, 500],
  "/images/hobbies/guitar-singing.svg": [750, 500],
};

export interface HobbyLink {
  id: HobbyId;
  icon: HandIconName;
}

export const HOBBIES: HobbyLink[] = [
  { id: "cycling", icon: "bike" },
  { id: "reading", icon: "book" },
  { id: "guitar", icon: "guitar" },
];

/** One sentence on each hobby: on the page of all of them, and what search engines show of its own page */
export const HOBBY_TEASERS: Record<HobbyId, Record<Locale, string>> = {
  cycling: {
    en: "Sometimes alone along the Isar, sometimes with Across Cycling Club Munich.",
    zh: "有时一个人沿着伊萨尔河骑，有时跟慕尼黑 Across 骑行俱乐部一起骑。",
    de: "Mal allein an der Isar entlang, mal mit dem Across Cycling Club München.",
  },
  reading: {
    en: "Wuxia and science fiction, lately politics and economics too.",
    zh: "武侠和科幻，最近也读政治和经济。",
    de: "Wuxia und Science-Fiction, zuletzt auch Politik und Wirtschaft.",
  },
  guitar: {
    en: "I play acoustic guitar, usually late at night. You can try a few chords here, too.",
    zh: "木吉他，多半是夜深了才弹。你也可以进来扫几个和弦。",
    de: "Akustikgitarre, meist spätabends. Hier kannst du selbst ein paar Akkorde ausprobieren.",
  },
};
