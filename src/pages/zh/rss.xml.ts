import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIContext } from "astro";
import { feedLanguageTag, getFeed } from "@/utils/feeds";
import { getPostUrl, getPostsForLocale, isPublished } from "@/utils/posts";

/** Chinese notes */
export async function GET(context: APIContext): Promise<Response> {
  const feed = getFeed("zh");
  const posts = await getCollection("posts", isPublished);

  return rss({
    title: feed.title,
    description: feed.description,
    site: new URL("/zh/", context.site!).href,
    customData: feedLanguageTag(feed),
    items: getPostsForLocale(posts, "zh").map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: getPostUrl(post),
    })),
  });
}
