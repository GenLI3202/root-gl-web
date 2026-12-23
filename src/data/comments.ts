import type { Locale } from "@/i18n";

/**
 * Comments under the notes, through Giscus: each note has one thread in the GitHub Discussions
 * of this repository. The two ids come from https://giscus.app once Discussions and the giscus
 * app are switched on for the repository. While either is empty, the notes show nothing.
 */
export interface CommentsConfig {
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
}

export const COMMENTS: CommentsConfig = {
  repo: "GenLI3202/root-gl-web",
  repoId: "",
  category: "Announcements",
  categoryId: "",
};

export const COMMENTS_ORIGIN = "https://giscus.app";

const WIDGET_LANGUAGES: Record<Locale, string> = { en: "en", zh: "zh-CN", de: "de" };

export function commentsReady(config: CommentsConfig): boolean {
  return Boolean(config.repo && config.repoId && config.category && config.categoryId);
}

export function commentsTheme(isDark: boolean): "dark" | "light" {
  return isDark ? "dark" : "light";
}

/**
 * The widget script's data attributes, all but the theme. A note's language versions share one
 * thread, so the thread goes by the note's translation key and not by its address.
 */
export function commentsAttributes(
  config: CommentsConfig,
  translationKey: string,
  locale: Locale
): Record<string, string> {
  return {
    "data-repo": config.repo,
    "data-repo-id": config.repoId,
    "data-category": config.category,
    "data-category-id": config.categoryId,
    "data-mapping": "specific",
    "data-term": `notes/${translationKey}`,
    "data-strict": "1",
    "data-reactions-enabled": "0",
    "data-emit-metadata": "0",
    "data-input-position": "top",
    "data-lang": WIDGET_LANGUAGES[locale],
  };
}
