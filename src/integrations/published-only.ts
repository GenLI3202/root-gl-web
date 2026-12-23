import type { DataStore, Loader, LoaderContext } from "astro/loaders";

/** True for an entry whose frontmatter says `draft: true` */
export function isDraftEntry(data: Record<string, unknown>): boolean {
  return data.draft === true;
}

/**
 * A store that refuses draft entries: storing one removes any earlier version of it instead,
 * so a note that turns back into a draft drops out of a cached store too.
 */
export function withoutDrafts(store: DataStore): DataStore {
  const set: DataStore["set"] = (entry) => {
    if (!isDraftEntry(entry.data)) return store.set(entry);
    store.delete(entry.id);
    return false;
  };
  return new Proxy(store, {
    get(target, prop) {
      if (prop === "set") return set;
      const value: unknown = Reflect.get(target, prop);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

/**
 * Wraps a content loader so that draft entries never reach the content store unless
 * `keepDrafts` is set (the dev server). Astro bundles every MDX entry in the store, together
 * with the scripts and styles of the components it imports, whether or not a page renders it.
 * Keeping drafts out of the store is what keeps them, and widgets only drafts use, out of dist/.
 */
export function publishedOnly(loader: Loader, keepDrafts: boolean): Loader {
  if (keepDrafts) return loader;
  return {
    ...loader,
    load: async (context: LoaderContext): Promise<void> => {
      for (const [id, entry] of context.store.entries()) {
        if (isDraftEntry(entry.data)) context.store.delete(id);
      }
      await loader.load({ ...context, store: withoutDrafts(context.store) });
    },
  };
}
