import type { CollectionEntry } from "astro:content";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from "@/i18n";
import { slugKey } from "@/utils/notes-filter";

export type PostEntry = CollectionEntry<"posts">;
export type TranslationLinks = Partial<Record<Locale, string>>;

/** The fields visibility depends on, so pure helpers can be tested without Astro */
interface DraftFlag {
  data: { draft: boolean };
}

interface PostLabels {
  allPosts: string;
  draft: string;
  empty: string;
  filterAll: string;
  filterBy: string;
  indexDescription: string;
  indexIntro: string;
  indexTitle: string;
  inEnglish: string;
  inThisReport: string;
  noSections: string;
  partOf: string;
  published: string;
  readTime: string;
  references: string;
  report: string;
  sectionsPending: string;
  series: string;
  sortBy: string;
  sortByDate: string;
  sortByName: string;
  topics: string;
  tryIt: string;
  /** Lead-in before a note's one-line invitation: its own colon, and the space after it */
  tryItLead: string;
  updated: string;
}

/** Series of notes that belong together; `order` in each note's frontmatter places it */
export const SERIES: Record<string, Record<Locale, string>> = {
  "small-models": { en: "Small models", zh: "小模型", de: "Kleine Modelle" },
  "grid-notes": { en: "Grid notes", zh: "电网手记", de: "Netznotizen" },
};

const POST_LABELS: Record<Locale, PostLabels> = {
  en: {
    allPosts: "All notes",
    draft: "Draft",
    empty: "Notes coming soon.",
    filterAll: "All",
    filterBy: "Filter notes",
    indexDescription: "Gen Li's notes on energy systems, mathematical models and cycling, some with a small model you can try in the browser.",
    indexIntro: "I write about energy systems, mathematical models and cycling. In some notes you can change the inputs and see what happens.",
    indexTitle: "Field notes",
    inEnglish: "These notes are in English.",
    inThisReport: "In this note",
    noSections: "No sections.",
    partOf: "Part {n} of",
    published: "Published",
    readTime: "Read time",
    references: "References",
    report: "Note",
    sectionsPending: "Sections will appear here.",
    series: "Series",
    sortBy: "Order",
    sortByDate: "Newest first",
    sortByName: "By name",
    topics: "Topics",
    tryIt: "Try it",
    tryItLead: "Try it: ",
    updated: "Updated",
  },
  zh: {
    allPosts: "全部笔记",
    draft: "草稿",
    empty: "笔记还在整理中。",
    filterAll: "全部",
    filterBy: "筛选笔记",
    indexDescription: "李根的笔记，写能源系统、数学模型和骑车，有些带着可以自己调参数的小模型。",
    indexIntro: "我在这里写能源系统、数学模型和骑车的事。有些模型可以自己调一调参数，看看结果怎么变。",
    indexTitle: "山野笔记",
    inEnglish: "这些笔记目前只有英文版。",
    inThisReport: "本篇目录",
    noSections: "暂无章节。",
    partOf: "第 {n} 篇 ·",
    published: "发布",
    readTime: "阅读时间",
    references: "参考文献",
    report: "笔记",
    sectionsPending: "章节会显示在这里。",
    series: "系列",
    sortBy: "排序",
    sortByDate: "新的在前",
    sortByName: "按名字",
    topics: "主题",
    tryIt: "动手试试",
    tryItLead: "动手试试：",
    updated: "更新",
  },
  de: {
    allPosts: "Alle Notizen",
    draft: "Entwurf",
    empty: "Notizen folgen.",
    filterAll: "Alle",
    filterBy: "Notizen filtern",
    indexDescription: "Gen Lis Notizen über Energiesysteme, mathematische Modelle und Radfahren, manche mit einem kleinen Modell zum Ausprobieren.",
    indexIntro: "Ich schreibe hier über Energiesysteme, mathematische Modelle und das Radfahren. Bei manchen Modellen kannst du selbst die Eingaben ändern und sehen, was passiert.",
    indexTitle: "Feldnotizen",
    inEnglish: "Diese Notizen gibt es bisher nur auf Englisch.",
    inThisReport: "In dieser Notiz",
    noSections: "Keine Abschnitte.",
    partOf: "Teil {n} von",
    published: "Veröffentlicht",
    readTime: "Lesezeit",
    references: "Literatur",
    report: "Notiz",
    sectionsPending: "Abschnitte erscheinen hier.",
    series: "Serie",
    sortBy: "Sortierung",
    sortByDate: "Neueste zuerst",
    sortByName: "Nach Titel",
    topics: "Themen",
    tryIt: "Ausprobieren",
    tryItLead: "Ausprobieren: ",
    updated: "Aktualisiert",
  },
};

const DATE_LOCALES: Record<Locale, string> = {
  en: "en-GB",
  zh: "zh-CN",
  de: "de-DE",
};

function stripMarkdownExtension(id: string): string {
  return id.replace(/\.mdx?$/, "");
}

/** Drafts exist only on the dev server; production builds never see them */
export function isVisible(post: DraftFlag, showDrafts: boolean): boolean {
  return showDrafts || !post.data.draft;
}

/** Filter for `getCollection("posts", isPublished)`: true in dev, published-only in builds */
export function isPublished(post: DraftFlag): boolean {
  return isVisible(post, import.meta.env.DEV);
}

/** Lower-case, space-free key so "BESS" and "bess" filter together */
export function tagKey(tag: string): string {
  return slugKey(tag);
}

/** Distinct tags used by at least `minCount` notes, most used first, ties alphabetical */
export function collectTags(posts: { data: { tags: string[] } }[], minCount = 1): string[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const key = tagKey(tag);
      const entry = counts.get(key) ?? { label: tag, count: 0 };
      counts.set(key, { label: entry.label, count: entry.count + 1 });
    }
  }
  return [...counts.values()]
    .filter((entry) => entry.count >= minCount)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => entry.label);
}

/** Notes of one series in reading order */
export function getSeriesPosts(posts: PostEntry[], post: PostEntry): PostEntry[] {
  const id = post.data.series?.id;
  if (!id) return [];
  const locale = getPostLocale(post);
  return posts
    .filter((p) => p.data.series?.id === id && getPostLocale(p) === locale)
    .sort((a, b) => (a.data.series?.order ?? 0) - (b.data.series?.order ?? 0));
}

export function getSeriesName(id: string, locale: Locale): string {
  return SERIES[id]?.[locale] ?? SERIES[id]?.en ?? id;
}

export function getPostLocale(post: PostEntry): Locale {
  const locale = post.data.locale;
  return SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
}

export function getPostSlug(post: PostEntry): string {
  if (post.data.canonicalSlug) return post.data.canonicalSlug;

  return stripMarkdownExtension(post.id)
    .replace(/^(en|zh|de)\//, "")
    .replace(/\.(en|zh|de)$/, "");
}

export function getPostTranslationKey(post: PostEntry): string {
  return post.data.translationKey ?? getPostSlug(post);
}

export function getPostUrl(post: PostEntry): string {
  const locale = getPostLocale(post);
  const slug = getPostSlug(post);
  return locale === DEFAULT_LOCALE ? `/posts/${slug}/` : `/${locale}/posts/${slug}/`;
}

export function getPostsIndexUrl(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "/posts/" : `/${locale}/posts/`;
}

export function getPostLabels(locale: Locale): PostLabels {
  return POST_LABELS[locale];
}

export function getPostsForLocale(posts: PostEntry[], locale: Locale): PostEntry[] {
  return posts
    .filter((post) => getPostLocale(post) === locale)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export interface LocalePostList {
  posts: PostEntry[];
  /** The language the listed notes are written in */
  contentLocale: Locale;
}

/** A language's notes, or the English ones while that language has none */
export function getPostsWithFallback(posts: PostEntry[], locale: Locale): LocalePostList {
  const own = getPostsForLocale(posts, locale);
  if (own.length > 0 || locale === DEFAULT_LOCALE) return { posts: own, contentLocale: locale };
  return { posts: getPostsForLocale(posts, DEFAULT_LOCALE), contentLocale: DEFAULT_LOCALE };
}

export function getPostByLocaleAndSlug(
  posts: PostEntry[],
  locale: Locale,
  slug: string
): PostEntry | undefined {
  return posts.find((post) => getPostLocale(post) === locale && getPostSlug(post) === slug);
}

/** How a link to another language's version of a note reads: in that language, not the page's */
export const VERSION_NAMES: Record<Locale, { language: string; version: string }> = {
  en: { language: "English", version: "English version" },
  zh: { language: "中文", version: "中文版" },
  de: { language: "Deutsch", version: "Deutsche Fassung" },
};

export function getPostTranslationLinks(posts: PostEntry[], post: PostEntry): TranslationLinks {
  const translationKey = getPostTranslationKey(post);
  const links: TranslationLinks = {};

  for (const candidate of posts) {
    if (getPostTranslationKey(candidate) !== translationKey) continue;
    links[getPostLocale(candidate)] = getPostUrl(candidate);
  }

  return links;
}

export function formatPostDate(
  date: Date,
  locale: Locale,
  style: "short" | "long" = "short"
): string {
  return date.toLocaleDateString(DATE_LOCALES[locale], {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
  });
}

/** Prose only: drops MDX imports, components and tags, code blocks and display maths */
export function readableText(body: string): string {
  return body
    .replace(/^(import|export)\s.*$/gm, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/<[^>]+>/g, " ");
}

export function estimateReadingTime(body: string | undefined, locale: Locale): string {
  const source = readableText(body ?? "");
  const words = source.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*/g)?.length ?? 0;
  const cjkChars = source.match(/[\u3400-\u9FFF]/g)?.length ?? 0;
  const minutes =
    locale === "zh"
      ? Math.max(1, Math.round(cjkChars / 500 + words / 220))
      : Math.max(1, Math.round(words / 200));

  if (locale === "zh") return `${minutes} 分钟阅读`;
  if (locale === "de") return `${minutes} Min. Lesezeit`;
  return `${minutes} min read`;
}
