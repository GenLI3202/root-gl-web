/**
 * The books of the study as the page's build hands them over: one file for each language, fetched
 * with the room. It is made from the same data as the reading page (`src/data/study-books.ts`).
 */

/** The bookcases, by the reading page's own categories */
export const CASE_IDS = ["ideas", "literature", "polecon", "wuxia", "scifi"] as const;
export type CaseId = (typeof CASE_IDS)[number];

export interface StudyFacts {
  hours: string;
  status: string;
  opened: string;
  marks?: string;
  /** Per cent read, 0..100 */
  progress: number;
}

export interface StudyFigure {
  name: string;
  nameEn: string;
  work?: string;
  quote: string;
  translation: string;
  avatar: string;
  note?: string;
}

export interface StudyBook {
  id: string;
  case: CaseId;
  /** In the page's language, as it stands on the spine too */
  title: string;
  altTitle?: string;
  fullTitle?: string;
  author: string;
  /** Title in the language it was read in, for the cover */
  cover: string;
  recent?: boolean;
  /** 0..1 of the longest time any book was read; left out where nobody counted */
  share?: number;
  facts?: StudyFacts;
  about?: string;
  notes?: string[];
  epigraph?: { text: string; source: string; translation: string };
  characters?: StudyFigure[];
  link?: string;
}

/** The words about the books, in the page's language */
export interface StudyWords {
  /** On the card, as on the reading page */
  recent: string;
  characters: string;
  keepLine: string;
  myTake: string;
  notes: string;
  openIn: string;
  /** About the case and the open book */
  plain: string;
  stepBack: string;
  putBack: string;
  before: string;
  after: string;
  leafOn: string;
  leafBack: string;
}

export interface StudyLibrary {
  /** Address of the plain reading page */
  page: string;
  words: StudyWords;
  cases: Record<CaseId, { label: string; count: string }>;
  /** In the order of the reading page */
  books: StudyBook[];
}
