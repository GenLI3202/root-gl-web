import type { Locale } from "@/i18n";
import { localizeUrl } from "@/i18n";
import { CARD_COPY, cardOf } from "@/data/book-card";
import { CATEGORY_LABELS } from "@/data/books";
import { LIBRARY, type ShelfBook } from "@/data/library";
import { CASE_IDS } from "@/world/cabin/books/library";
import type { CaseId, StudyBook, StudyLibrary } from "@/world/cabin/books/library";
import { WORLD_COPY } from "@/world/i18n";

/**
 * The books of the reading page as the study in the valley takes them from its shelves: exactly the
 * same ones in the same order, with what their cards say in one language and nothing more.
 */
const COUNT: Record<Locale, (books: number) => string> = {
  en: (n) => `${n} books`,
  zh: (n) => `${n} 本`,
  de: (n) => `${n} Bücher`,
};

function bookOf(book: ShelfBook, locale: Locale, longest: number): StudyBook {
  const { title, altTitle, fullTitle, author, facts, about, notes, epigraph, characters, link } =
    cardOf(book, locale);
  return {
    id: book.id,
    case: book.category,
    title,
    altTitle,
    fullTitle,
    author,
    cover: book.title,
    recent: book.recent || undefined,
    share: book.reading && Math.round((book.reading.seconds / longest) * 100) / 100,
    facts,
    about,
    notes,
    epigraph,
    characters: characters?.map(({ name, nameEn, work, quote, translation, avatar, note }) => ({
      name, nameEn, quote, translation, avatar,
      work: work === book.title ? undefined : work,
      note: note?.[locale],
    })),
    link,
  };
}

export function studyLibrary(locale: Locale, library: readonly ShelfBook[] = LIBRARY): StudyLibrary {
  const { recent, characters, keepLine, myTake, notes, openIn } = CARD_COPY[locale];
  const longest = Math.max(1, ...library.map((book) => book.reading?.seconds ?? 0));
  const count = (id: CaseId): number => library.filter(({ category }) => category === id).length;
  return {
    page: localizeUrl("/hobbies/reading/", locale),
    words: { recent, characters, keepLine, myTake, notes, openIn, ...WORLD_COPY[locale].books },
    cases: Object.fromEntries(
      CASE_IDS.map((id) => [id, { label: CATEGORY_LABELS[id][locale], count: COUNT[locale](count(id)) }])
    ) as StudyLibrary["cases"],
    books: library.map((book) => bookOf(book, locale, longest)),
  };
}
