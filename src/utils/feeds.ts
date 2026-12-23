import type { Locale } from "@/i18n";

/** A language's RSS feed, listing the notes written in that language */
export interface Feed {
  url: string;
  title: string;
  description: string;
  language: string;
}

const EN_FEED: Feed = {
  url: "/rss.xml",
  title: "Gen Li — Field notes",
  description: "Field notes by Gen Li: small models you can play with, energy, rides and books.",
  language: "en",
};

const ZH_FEED: Feed = {
  url: "/zh/rss.xml",
  title: "李根 · 山野笔记",
  description: "李根的山野笔记：能动手玩的小模型、能源、骑行与读书。",
  language: "zh-CN",
};

const DE_FEED: Feed = {
  url: "/de/rss.xml",
  title: "Gen Li — Feldnotizen",
  description: "Feldnotizen von Gen Li: kleine Modelle zum Ausprobieren, Energie, Touren und Bücher.",
  language: "de-DE",
};

const FEEDS: Record<Locale, Feed> = { en: EN_FEED, zh: ZH_FEED, de: DE_FEED };

export function getFeed(locale: Locale): Feed {
  return FEEDS[locale];
}

/** The <language> element @astrojs/rss puts into the channel */
export function feedLanguageTag(feed: Feed): string {
  return `<language>${feed.language}</language>`;
}
