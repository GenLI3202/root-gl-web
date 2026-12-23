import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://root-ligen.vercel.app",
  integrations: [
    tailwind({ applyBaseStyles: false }),
    mdx(),
    // The training room is reached only through the cycling page, and the star game only through a
    // cave of the snow game, so both stay out of the sitemap
    sitemap({ filter: (page) => !/\/(training|play)\//.test(page) }),
  ],
  markdown: {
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
