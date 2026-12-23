import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIContext } from "astro";
import { feedLanguageTag, getFeed } from "@/utils/feeds";
import { getPostUrl, getPostsForLocale, isPublished } from "@/utils/posts";

/** The English notes; Chinese and German have feeds of their own */
export async function GET(context: APIContext): Promise<Response> {
  const feed = getFeed("en");
  const posts = await getCollection("posts", isPublished);

  return rss({
    title: feed.title,
    description: feed.description,
    site: context.site!,
    customData: feedLanguageTag(feed),
    items: getPostsForLocale(posts, "en").map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: getPostUrl(post),
    })),
  });
}
