import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from "@/i18n";

/** Pages built in every language: the same path under /, /zh/ and /de/ */
export const LOCALIZED_PATHS: readonly string[] = [
  "/",
  "/about/",
  "/projects/",
  "/hobbies/",
  "/hobbies/cycling/",
  "/hobbies/guitar/",
  "/hobbies/reading/",
  "/posts/",
];

export type LocalePaths = Partial<Record<Locale, string>>;

export interface AlternateLink {
  hreflang: string;
  href: string;
}

/** Page paths end in a slash; file paths such as /rss.xml keep their extension */
export function normalizePath(pathname: string): string {
  if (pathname.endsWith("/")) return pathname;
  const last = pathname.slice(pathname.lastIndexOf("/") + 1);
  return last.includes(".") ? pathname : `${pathname}/`;
}

/** The path without its /zh or /de prefix */
export function stripLocalePrefix(pathname: string): string {
  return pathname.replace(/^\/(zh|de)(?=\/|$)/, "") || "/";
}

function prefixed(path: string, locale: Locale): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}

/**
 * Every language version of the page at `pathname`. Explicit translation links win (notes
 * list only the translations that exist); otherwise a page from LOCALIZED_PATHS exists in
 * every language, and any other page only in its own.
 */
export function getLocalePaths(
  pathname: string,
  locale: Locale,
  translationLinks: LocalePaths = {}
): LocalePaths {
  const self = normalizePath(pathname);
  const explicit = Object.entries(translationLinks).filter(([, href]) => Boolean(href));
  if (explicit.length > 0) {
    return { ...Object.fromEntries(explicit), [locale]: self } as LocalePaths;
  }
  const base = stripLocalePrefix(self);
  if (!LOCALIZED_PATHS.includes(base)) return { [locale]: self };
  return Object.fromEntries(SUPPORTED_LOCALES.map((l) => [l, prefixed(base, l)])) as LocalePaths;
}

/**
 * hreflang links for the head: one per existing language plus x-default (the English page,
 * or the page itself when there is no English one). A page in one language gets none.
 */
export function getAlternateLinks(paths: LocalePaths, site: URL | string): AlternateLink[] {
  const locales = SUPPORTED_LOCALES.filter((l) => paths[l]);
  if (locales.length < 2) return [];
  const links = locales.map((l) => ({ hreflang: l, href: new URL(paths[l]!, site).href }));
  const fallback = paths[DEFAULT_LOCALE] ?? paths[locales[0]]!;
  return [...links, { hreflang: "x-default", href: new URL(fallback, site).href }];
}
