import type { Locale } from "@/i18n";
import { CATEGORY_LABELS } from "@/data/books";
import { CHARACTERS, type Character } from "@/data/characters";
import { altTitleFor, titleFor, toHours, type ShelfBook } from "@/data/library";

/**
 * What the card of one book says, in the page's language: the same words on the reading page
 * (`BookDialog.astro`) and in the book one takes from its shelf in the valley's study.
 */
export interface CardCopy {
  close: string;
  recent: string;
  seal: string;
  characters: string;
  keepLine: string;
  myTake: string;
  notes: string;
  openIn: string;
  hoursRead: (hours: string) => string;
  progress: (percent: number) => string;
  finished: (date: string) => string;
  lastOpened: (date: string) => string;
  marks: (highlights: number, thoughts: number) => string;
}

export const CARD_COPY: Record<Locale, CardCopy> = {
  en: {
    close: "Close",
    recent: "Read in the last 30 days",
    seal: "30 days",
    characters: "Memorable characters",
    keepLine: "A line I keep",
    myTake: "my take",
    notes: "Reading notes",
    openIn: "View on WeChat Reading",
    hoursRead: (h) => `About ${h} hours`,
    progress: (p) => `${p}% read`,
    finished: (d) => `Finished ${d}`,
    lastOpened: (d) => `Last opened ${d}`,
    marks: (h, t) => `${h} highlights · ${t} notes`,
  },
  zh: {
    close: "关闭",
    recent: "近 30 天读过",
    seal: "近30天",
    characters: "印象深刻的角色",
    keepLine: "记住的一句",
    myTake: "我的理解",
    notes: "读后感",
    openIn: "在微信读书查看",
    hoursRead: (h) => `约 ${h} 小时`,
    progress: (p) => `读到 ${p}%`,
    finished: (d) => `${d} 读完`,
    lastOpened: (d) => `最近一次 ${d}`,
    marks: (h, t) => `划线 ${h} · 想法 ${t}`,
  },
  de: {
    close: "Schließen",
    recent: "In den letzten 30 Tagen gelesen",
    seal: "30 Tage",
    characters: "Unvergessliche Figuren",
    keepLine: "Ein Satz, der bleibt",
    myTake: "meine Lesart",
    notes: "Lesenotizen",
    openIn: "Bei WeChat Reading ansehen",
    hoursRead: (h) => `Etwa ${h} Stunden`,
    progress: (p) => `zu ${p}\u00a0% gelesen`,
    finished: (d) => `Beendet am ${d}`,
    lastOpened: (d) => `Zuletzt geöffnet am ${d}`,
    marks: (h, t) => `${h} Markierungen · ${t} Notizen`,
  },
};

const LOCALE_TAGS: Record<Locale, string> = { en: "en-GB", zh: "zh-CN", de: "de-DE" };

/** How long, how far and when a book was read, as the card words it */
export interface CardFacts {
  hours: string;
  status: string;
  opened: string;
  /** Highlights and notes; left out when there are none */
  marks?: string;
  /** Per cent read, 0–100 */
  progress: number;
}

export interface Card {
  category: string;
  title: string;
  /** The title in the other language, unless the full title below shows it already */
  altTitle?: string;
  fullTitle?: string;
  author: string;
  recent: boolean;
  facts?: CardFacts;
  about?: string;
  notes?: string[];
  epigraph?: { text: string; source: string; translation: string };
  characters?: Character[];
  link?: string;
}

function charactersOf(ids: string[]): Character[] {
  return ids
    .map((id) => CHARACTERS.find((c) => c.id === id))
    .filter((c): c is Character => Boolean(c));
}

function factsOf(book: ShelfBook, locale: Locale): CardFacts | undefined {
  const { reading } = book;
  if (!reading) return undefined;
  const copy = CARD_COPY[locale];
  const dates = new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    dateStyle: "medium",
    timeZone: "Europe/Berlin",
  });
  const dateOf = (unixSeconds: number): string => dates.format(new Date(unixSeconds * 1000));
  const progress = Math.min(100, Math.max(0, reading.progress));
  const marked = reading.highlights + reading.thoughts > 0;
  return {
    hours: copy.hoursRead(new Intl.NumberFormat(LOCALE_TAGS[locale]).format(toHours(reading.seconds))),
    status: reading.finishedAt ? copy.finished(dateOf(reading.finishedAt)) : copy.progress(progress),
    opened: copy.lastOpened(dateOf(reading.lastReadAt)),
    marks: marked ? copy.marks(reading.highlights, reading.thoughts) : undefined,
    progress,
  };
}

export function cardOf(book: ShelfBook, locale: Locale): Card {
  return {
    category: CATEGORY_LABELS[book.category][locale],
    title: titleFor(book, locale),
    // Outside Chinese pages the full WeRead title, when there is one, already shows the original
    altTitle: locale !== "zh" && book.fullTitle ? undefined : altTitleFor(book, locale),
    fullTitle: book.fullTitle,
    author: book.author,
    recent: book.recent,
    facts: factsOf(book, locale),
    about: book.about?.[locale],
    notes: book.notes?.[locale],
    epigraph: book.epigraph && {
      text: book.epigraph.text,
      source: book.epigraph.source,
      translation: book.epigraph.translation[locale],
    },
    characters: book.characters && charactersOf(book.characters),
    link: book.reading?.link ?? undefined,
  };
}
