/**
 * Finished pages, kept in this browser only (IndexedDB database `zhaixing`, store `pages`):
 * the newest twelve, each a JPEG with the time it was finished and how many shots it holds.
 * Nothing is uploaded. Where the browser has no IndexedDB, pages last as long as the tab.
 */
import { pagesToDrop } from "./layout";

export interface StoredPage {
  /** Number of the page, counted from 1 in this browser; also its key. */
  id: number;
  /** Milliseconds since the epoch. */
  t: number;
  made: number;
  image: Blob;
}

export const PAGES_KEPT = 12;
const DATABASE = "zhaixing";
const STORE = "pages";

function request<T>(source: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    source.onsuccess = () => resolve(source.result);
    source.onerror = () => reject(source.error ?? new Error("IndexedDB request failed"));
  });
}

export class PageStore {
  private database: IDBDatabase | null = null;
  /** Pages of this tab, used when the browser keeps none. */
  private readonly memory: StoredPage[] = [];

  /** Opens the database; resolves either way, and falls back to memory when it cannot. */
  async open(): Promise<void> {
    if (this.database || typeof indexedDB === "undefined") return;
    try {
      const opening = indexedDB.open(DATABASE, 1);
      opening.onupgradeneeded = () => {
        if (!opening.result.objectStoreNames.contains(STORE)) {
          opening.result.createObjectStore(STORE, { keyPath: "id" });
        }
      };
      this.database = await request(opening);
    } catch {
      this.database = null;
    }
  }

  /** All kept pages, oldest first. */
  async all(): Promise<StoredPage[]> {
    if (!this.database) return [...this.memory];
    try {
      const pages = await request(this.database.transaction(STORE).objectStore(STORE).getAll() as IDBRequest<StoredPage[]>);
      return pages.sort((a, b) => a.id - b.id);
    } catch {
      return [...this.memory];
    }
  }

  /** Keeps a finished page and lets the oldest go beyond the limit. Returns the page as kept. */
  async add(made: number, image: Blob, now: number): Promise<StoredPage> {
    const before = await this.all();
    const page: StoredPage = { id: (before[before.length - 1]?.id ?? 0) + 1, t: now, made, image };
    const drop = pagesToDrop([...before.map((entry) => entry.id), page.id], PAGES_KEPT);
    if (this.database) {
      try {
        const store = this.database.transaction(STORE, "readwrite").objectStore(STORE);
        await request(store.put(page));
        for (const id of drop) await request(store.delete(id));
        return page;
      } catch {
        // Storage is full or blocked: the page lives in this tab instead
      }
    }
    this.memory.push(page);
    for (const id of drop) {
      const at = this.memory.findIndex((entry) => entry.id === id);
      if (at >= 0) this.memory.splice(at, 1);
    }
    return page;
  }
}
