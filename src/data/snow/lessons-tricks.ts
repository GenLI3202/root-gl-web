import type { SnowRef } from "./refs";
import { BUTTER, BUTTER_REFS } from "./tricks/butter";
import { HOP_HALF, HOP_HALF_REFS } from "./tricks/hop-half";
import { OLLIE } from "./tricks/ollie";
import { PRESS } from "./tricks/press";
import { SLIDE_HALF, SLIDE_HALF_REFS } from "./tricks/slide-half";
import type { SnowLesson } from "./types";

/** In this order, as the tree has them: press, ollie, slide-half, butter, hop-half. Each has a file of its own, with its story */
export const TRICKS_LESSONS: SnowLesson[] = [PRESS, OLLIE, SLIDE_HALF, BUTTER, HOP_HALF];

/** What these lessons cite and no lesson before them does */
export const TRICKS_REFS: Record<string, SnowRef> = {
  ...SLIDE_HALF_REFS,
  ...BUTTER_REFS,
  ...HOP_HALF_REFS,
  "CASI-park": {
    text: "CASI. Park 1 Course Guide. 2025.",
    url: "https://members.casi-acms.com/documents/Park%201%20Course%20Guide%20English.pdf",
  },
  "WS-press": {
    text: "Wintersportschule (after the DSLV manual). Snowboard: Nose- und Tailpress.",
    url: "https://www.wintersportschule.de/fileadmin/user_upload/Programme/2_Snowboard/PDFs/Snowboard_-_Fortgeschrittene_09_Nose-_und_Tailpress.pdf",
  },
  "PSIA-bend": {
    text: "Hargrave C. Bend it to control it. PSIA Northwest. 2009.",
    url: "https://www.psia-nw.org/newsletter-articles/snowboard-articles/bend-it-to-control-it/",
  },
  "studio-press": {
    text: "snowboard.studio. Presses.",
    url: "https://snowboard.studio/freestyle/presses/",
  },
  "studio-ollie": {
    text: "snowboard.studio. Ollie.",
    url: "https://snowboard.studio/freestyle/ollie/",
  },
  "domi-ollie": {
    text: "domisports. Snowboarden: Ollie.",
    url: "https://domisports.de/training/guide/snowboarden-skill-ollie",
  },
  "mobile-ollie": {
    text: "mobilesport.ch. Snowboard-Tricks: spielerisch dem Gelände anpassen.",
    url: "https://www.mobilesport.ch/aktuell/snowboard-tricks-spielerisch-dem-gelaende-anpassen-springreiten/",
  },
};
