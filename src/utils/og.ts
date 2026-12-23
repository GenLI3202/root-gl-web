import { DEFAULT_LOCALE, type Locale } from "@/i18n";

/** Slug of the site share card for a language: "site" in English, "site-<locale>" otherwise */
export function getSiteCardSlug(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "site" : `site-${locale}`;
}

/** Path of the site share card for a language, used when a page has no card of its own */
export function getSiteCardPath(locale: Locale): string {
  return `/og/${getSiteCardSlug(locale)}.png`;
}
