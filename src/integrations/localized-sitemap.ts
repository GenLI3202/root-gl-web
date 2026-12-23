import { readFileSync } from "node:fs";
import type { AstroIntegration } from "astro";
import sitemap, { type LinkItem, type SitemapItem, type SitemapOptions } from "@astrojs/sitemap";

type PageFilter = (page: string) => boolean;

/** Options of @astrojs/sitemap, minus the ones this wrapper sets itself */
export type LocalizedSitemapOptions = Omit<NonNullable<SitemapOptions>, "serialize" | "i18n">;

const UNLISTED_PATH = /^\/(?:(?:zh|de)\/)?(?:lab|play)(?:\/|$)/;

/**
 * Pages the sitemap lists: all but the training room (reached only through the cycling page)
 * and the work-in-progress /lab/ and /play/ pages, in every language
 */
export function isListedPage(page: string): boolean {
  return !page.includes("/training/") && !UNLISTED_PATH.test(new URL(page).pathname);
}

const LINK_TAG = /<link\b[^>]*>/gi;
const ATTRIBUTE = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

function decodeEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function attributes(tag: string): Record<string, string> {
  return Object.fromEntries(
    [...tag.matchAll(ATTRIBUTE)].map((m) => [m[1].toLowerCase(), decodeEntities(m[2] ?? m[3])])
  );
}

/** The `<link rel="alternate" hreflang>` tags of a page, as sitemap language links */
export function parseAlternateLinks(html: string): LinkItem[] {
  return (html.match(LINK_TAG) ?? [])
    .map(attributes)
    .filter((a) => a.rel?.toLowerCase() === "alternate" && a.hreflang && a.href)
    .map((a) => ({ lang: a.hreflang, url: a.href }));
}

/**
 * Language links for one sitemap entry: the page's own head alternates, without any URL the
 * sitemap leaves out. Fewer than two languages left means no links at all, as in the head.
 */
export function sitemapLinks(html: string, filter: PageFilter): LinkItem[] {
  const links = parseAlternateLinks(html).filter((link) => filter(link.url));
  const languages = links.filter((link) => link.lang !== "x-default");
  return languages.length < 2 ? [] : links;
}

/** Where the built HTML of a page URL lives: /x/ is x/index.html, /x is x.html or x/index.html */
export function htmlFileCandidates(outDir: URL, pageUrl: string, base = "/"): URL[] {
  const { pathname } = new URL(pageUrl);
  // Still percent-encoded, which a file: URL expects; "./" keeps a colon from reading as a scheme
  const relative = `./${pathname.startsWith(base) ? pathname.slice(base.length) : pathname}`;
  if (relative.endsWith("/")) return [new URL(`${relative}index.html`, outDir)];
  return [new URL(`${relative}.html`, outDir), new URL(`${relative}/index.html`, outDir)];
}

function readPage(candidates: URL[]): string | undefined {
  for (const file of candidates) {
    try {
      return readFileSync(file, "utf8");
    } catch {
      // Not this candidate; try the next one
    }
  }
  return undefined;
}

/**
 * @astrojs/sitemap with xhtml:link language alternates taken from each built page's head, so
 * the sitemap and the `<link rel="alternate" hreflang>` tags always agree, x-default included.
 * The `filter` keeps pages out of the sitemap and out of every other page's links.
 */
export function localizedSitemap(options: LocalizedSitemapOptions = {}): AstroIntegration {
  const filter: PageFilter = options.filter ?? (() => true);
  let outDir: URL | undefined;
  let base = "/";

  const serialize = (item: SitemapItem): SitemapItem => {
    if (!outDir) return item;
    const html = readPage(htmlFileCandidates(outDir, item.url, base));
    const links = html ? sitemapLinks(html, filter) : [];
    return links.length > 0 ? { ...item, links } : item;
  };

  const inner = sitemap({ ...options, serialize });
  return {
    name: "localized-sitemap",
    hooks: {
      ...inner.hooks,
      "astro:config:done": async (params) => {
        base = params.config.base.endsWith("/") ? params.config.base : `${params.config.base}/`;
        await inner.hooks["astro:config:done"]?.(params);
      },
      "astro:build:done": async (params) => {
        outDir = params.dir;
        await inner.hooks["astro:build:done"]?.(params);
      },
    },
  };
}
