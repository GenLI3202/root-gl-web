/**
 * What the wide view cannot do without, fetched while the code that will ask for it is still on its
 * way, and kept until it does. Not left to the browser's own `preload`: Safari's engine fetches such
 * a file a second time. No three.js here: the page's own script calls this.
 */

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** The files the valley waits for before its first picture, as `loadModels` and `loadCards` ask for them */
export interface WideFiles {
  light: readonly string[];
  heavy: readonly string[];
}

/** A `small` device has lighter ones */
export function wideFiles(small: boolean): WideFiles {
  const pack = (name: string): string => `${base}/models/${name}.glb`;
  const cards = `${base}/world/drawn/cards${small ? "-small" : ""}.webp`;
  const light = ["world-boulder-lite", "world-peaks-lite", "world-things"];
  const heavy = ["world-near-lite"];
  if (small) {
    light.push("world-plants-lite");
    heavy.push("world-longmen-lite");
  } else {
    heavy.push("world-plants", "world-near", "world-longmen-far", "world-peaks");
  }
  return { light: light.map(pack), heavy: [...heavy.map(pack), cards] };
}

const coming = new Map<string, Promise<Blob | null>>();

/** A file whole, or null when it did not come */
async function fetchFile(url: string): Promise<Blob | null> {
  try {
    const response = await fetch(url);
    return response.ok ? await response.blob() : null;
  } catch {
    return null;
  }
}

/**
 * Asks for the light files now and for the heavy ones as soon as one of those has come. All at once
 * they would share the line with the valley's code and hold it up, and nothing is made without it
 */
export function fetchAhead({ light, heavy }: WideFiles): void {
  const ask = (url: string, when?: Promise<unknown>): Promise<Blob | null> => {
    const file = coming.get(url) ?? (when ? when.then(() => fetchFile(url)) : fetchFile(url));
    coming.set(url, file);
    return file;
  };
  const first = Promise.race(light.map((url) => ask(url)));
  for (const url of heavy) void ask(url, first);
}

/**
 * A file that was fetched ahead, handed over once. Null when nobody asked for it or it failed on
 * its way: whoever wants it then fetches it as if there had been nothing
 */
export async function takeAhead(url: string): Promise<Blob | null> {
  const file = coming.get(url) ?? null;
  coming.delete(url);
  return file;
}
