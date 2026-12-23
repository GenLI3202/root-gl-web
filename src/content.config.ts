import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { publishedOnly } from "./integrations/published-only";

/** A work cited in a note; `<Cite id>` in the text links to it */
const reference = z.object({
  id: z.string(),
  text: z.string(),
  url: z.string().url().optional(),
});

/**
 * Notes (the blog). Markdown or MDX under src/content/posts; Chinese versions sit in zh/.
 * `draft: true` notes are built only by the dev server, where they carry a draft stamp. A
 * production build never loads them, so neither they nor widgets only they use reach dist/.
 */
const posts = defineCollection({
  loader: publishedOnly(
    glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
    import.meta.env.DEV
  ),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    locale: z.enum(["en", "zh", "de"]).default("en"),
    canonicalSlug: z.string().optional(),
    translationKey: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** Notes that belong together, e.g. three posts on electricity markets */
    series: z.object({ id: z.string(), order: z.number().int().positive() }).optional(),
    references: z.array(reference).default([]),
    /** A short line on what the reader can play with, shown in the notes list */
    interactive: z.string().optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

export const collections = { posts };
