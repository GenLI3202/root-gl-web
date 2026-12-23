/** Pure logic of the notes list's controls: filter keys, order, URL hash. No DOM, no Astro. */

/** Lower-case, whitespace-free key, so "Electricity Markets" and "electricity markets" agree */
export function slugKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

export function tagFilter(tag: string): string {
  return `tag:${slugKey(tag)}`;
}

export function seriesFilter(id: string): string {
  return `series:${slugKey(id)}`;
}

/** Filter keys of one note, joined by single spaces for a `data-keys` attribute */
export function noteFilterKeys(tags: string[], seriesId?: string): string {
  const keys = tags.map(tagFilter);
  if (seriesId) keys.push(seriesFilter(seriesId));
  return keys.join(" ");
}

/** True when no filter is set or the note's keys include it */
export function matchesFilter(keys: string, filter: string): boolean {
  return filter === "" || keys.split(/\s+/).includes(filter);
}

export type NoteSort = "date" | "name";

/** What the notes list shows: one filter or none, newest first or by name */
export interface NotesView {
  filter: string;
  sort: NoteSort;
}

const SORT_BY_NAME = "sort=name";

/** The view named by a URL hash (`#tag:bess&sort=name`); whatever it does not name or offer is left out */
export function parseNotesHash(hash: string, known: readonly string[]): NotesView {
  const parts = hash.replace(/^#/, "").split("&").map(decodePart);
  return {
    filter: parts.find((part) => part !== "" && known.includes(part)) ?? "",
    sort: parts.includes(SORT_BY_NAME) ? "name" : "date",
  };
}

/** URL for a view: the hash form, or the bare path for all notes, newest first */
export function notesUrl(view: NotesView, pathname: string, search: string): string {
  const parts = view.filter ? [encodeURIComponent(view.filter)] : [];
  if (view.sort === "name") parts.push(SORT_BY_NAME);
  return parts.length > 0 ? `#${parts.join("&")}` : `${pathname}${search}`;
}

function decodePart(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return "";
  }
}

/** Place of each title in the alphabet of its language; Chinese titles go by pinyin */
export function nameRanks(titles: readonly string[], locale: string): number[] {
  const collator = new Intl.Collator(locale, { numeric: true, ignorePunctuation: true });
  const order = titles
    .map((title, index) => ({ title, index }))
    .sort((a, b) => collator.compare(a.title, b.title) || a.index - b.index);
  const ranks = new Array<number>(titles.length);
  order.forEach((entry, rank) => {
    ranks[entry.index] = rank;
  });
  return ranks;
}
