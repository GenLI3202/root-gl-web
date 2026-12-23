import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderShareCard, type ShareCard } from "./_render";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n";
import { getSiteCardSlug } from "@/utils/og";
import {
  getPostLabels,
  getPostLocale,
  getPostSlug,
  getSeriesName,
  isPublished,
  type PostEntry,
} from "@/utils/posts";

/**
 * One share image per visible note (/og/<locale>/<slug>.png) and one site card per language
 * (/og/site.png in English, /og/site-zh.png, /og/site-de.png)
 */

const SITE_FOOTER = "root-ligen.vercel.app";

const SITE_CARDS: Record<Locale, ShareCard> = {
  en: {
    title: "Gen Li",
    kicker: "Between models and mountains",
    description:
      "Optimization for energy systems, field notes with small models you can play with, " +
      "rides and books. Munich.",
    footer: SITE_FOOTER,
    locale: "en",
  },
  zh: {
    title: "李根",
    kicker: "模型与山野之间",
    description: "能源系统优化的笔记，多半带一个能上手玩的小模型；还有骑行和读书。慕尼黑。",
    footer: SITE_FOOTER,
    locale: "zh",
  },
  de: {
    title: "Gen Li",
    kicker: "Zwischen Modellen und Bergen",
    description:
      "Optimierung für Energiesysteme, Notizen mit kleinen Modellen zum Ausprobieren, " +
      "Radtouren und Bücher. München.",
    footer: SITE_FOOTER,
    locale: "de",
  },
};

function cardFor(post: PostEntry): ShareCard {
  const locale = getPostLocale(post);
  const labels = getPostLabels(locale);
  const { title, description, series, tags } = post.data;
  return {
    title,
    description,
    kicker: series ? `${getSeriesName(series.id, locale)} · ${series.order}` : (tags[0] ?? labels.report),
    footer: locale === "zh" ? "李根 · 山野笔记" : `Gen Li · ${labels.indexTitle}`,
    locale,
  };
}

export const getStaticPaths = (async () => {
  const posts = await getCollection("posts", isPublished);
  return [
    ...SUPPORTED_LOCALES.map((locale) => ({
      params: { slug: getSiteCardSlug(locale) },
      props: { card: SITE_CARDS[locale] },
    })),
    ...posts.map((post) => ({
      params: { slug: `${getPostLocale(post)}/${getPostSlug(post)}` },
      props: { card: cardFor(post) },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderShareCard((props as { card: ShareCard }).card);
  return new Response(png as BodyInit, { headers: { "Content-Type": "image/png" } });
};
