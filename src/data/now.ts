import type { Locale } from "@/i18n";
import type { HandIconName } from "@/components/hand-icons";

/**
 * "Lately" section on the homepage — what Gen is up to right now.
 * Edit the items and NOW_UPDATED together whenever life changes.
 */

export const NOW_UPDATED = "2026-10";

export interface NowItem {
  icon: HandIconName;
  label: string;
  text: string;
  href?: string;
}

export const NOW_ITEMS: Record<Locale, NowItem[]> = {
  en: [
    {
      icon: "battery",
      label: "Researching",
      text: "Local energy management, as a PhD intern at Huawei.",
      href: "/projects/",
    },
    {
      icon: "bike",
      label: "Riding",
      text: "Group rides with Across Cycling Club Munich, and work on the club's website.",
      href: "/hobbies/cycling/",
    },
    {
      icon: "book",
      label: "Reading",
      text: "Wuxia and science fiction. The people of the Three-Body trilogy stay on my mind.",
      href: "/hobbies/reading/",
    },
  ],
  zh: [
    {
      icon: "battery",
      label: "在研究",
      text: "在华为做博士实习，研究本地能量管理。",
      href: "/zh/projects/",
    },
    {
      icon: "bike",
      label: "在骑车",
      text: "带 Across 骑行俱乐部团骑，帮俱乐部做网站。",
      href: "/zh/hobbies/cycling/",
    },
    {
      icon: "book",
      label: "在读",
      text: "武侠和科幻。还时常想起《三体》里的那几个人。",
      href: "/zh/hobbies/reading/",
    },
  ],
  de: [
    {
      icon: "battery",
      label: "Forschung",
      text: "Lokales Energiemanagement, als PhD-Praktikant bei Huawei.",
      href: "/de/projects/",
    },
    {
      icon: "bike",
      label: "Radfahren",
      text: "Gruppenausfahrten mit dem Across Cycling Club München, dazu die Website des Clubs.",
      href: "/de/hobbies/cycling/",
    },
    {
      icon: "book",
      label: "Lesen",
      text: "Wuxia und Science-Fiction. Die Figuren der Trisolaris-Trilogie gehen mir nicht aus dem Kopf.",
      href: "/de/hobbies/reading/",
    },
  ],
};
