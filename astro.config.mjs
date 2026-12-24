import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import mdx from "@astrojs/mdx";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { isListedPage, localizedSitemap } from "./src/integrations/localized-sitemap";
import { rehypePhrases } from "./src/integrations/rehype-phrases";

export default defineConfig({
  site: "https://root-ligen.vercel.app",
  integrations: [
    tailwind({ applyBaseStyles: false }),
    mdx(),
    // Each sitemap entry lists the same language versions as its page's hreflang links; the
    // pages isListedPage leaves out stay out of both
    localizedSitemap({ filter: isListedPage }),
  ],
  markdown: {
    // $…$ and $$…$$ in notes become KaTeX at build time; PostLayout loads the KaTeX styles
    remarkPlugins: [remarkMath],
    // Headings of Chinese notes break between words
    rehypePlugins: [rehypeKatex, rehypePhrases],
    shikiConfig: {
      theme: "github-dark",
      wrap: true,
    },
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "zh", "de"],
    routing: { prefixDefaultLocale: false },
  },
});
