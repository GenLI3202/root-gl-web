import type { APIRoute } from "astro";
import { createHash } from "node:crypto";
import { STRETCH, WARMUP } from "@/data/snow/body";
import { SNOW_LESSONS } from "@/data/snow/course";
import { BRANCHES_OFFLINE, branchMark, RUN_OFFLINE } from "@/data/snow/offline";
import { TRAINING_MANIFEST } from "@/data/training-manifest";
import SNOW from "@/training/snow.json";

/**
 * The snow school's service worker, for lessons without a signal on the mountain. It is registered
 * only when a visitor taps "save for offline" on the run (SnowOffline.astro), for /training/snow/ and
 * nothing else. It keeps the course's pages and what they load; pages come from the network when
 * there is one, files with a hash in their name from the store, and so does the voice, which is
 * then asked for again behind. Its cache is named after the course's content, so a new version
 * replaces the old one; removing it deletes both. The first time it keeps the run; each branch of the
 * tree is kept when the page asks for it, and again with every new version.
 *
 * A page that was not saved answers with a small saved one that says so. The worker only hears of
 * pages inside the course, so the course's pages get a few lines from it that ask, before they lead
 * out of the course, whether there is a line at all.
 */
const NO_SIGNAL = "/training/snow/no-signal/";
const PAGES = ["/training/snow/", NO_SIGNAL, WARMUP.href, STRETCH.href, ...RUN_OFFLINE.pages];
/* the front door, which stands there before the hill is drawn */
const DOORS = ["wide", "wide-night", "tall", "tall-night"].map((k) => `/models/route-snow-door-${k}.webp`);
/* the player's sound effects sit beside its script, which names them itself */
const FILES = [...RUN_OFFLINE.files, TRAINING_MANIFEST.runtime.js, TRAINING_MANIFEST.runtime.css, ...DOORS, "/favicon.svg"];

const worker = (version: string): string => `/* snow school, offline copy ${version} */
const NAME = "snow-${version}";
const PAGES = ${JSON.stringify(PAGES)};
const FILES = ${JSON.stringify(FILES)};
/* by branch: its pages and what they load. Its mark goes into the store last and says that it is all there */
const BRANCHES = ${JSON.stringify(Object.fromEntries(BRANCHES_OFFLINE.map((b) => [b.id, [...b.pages, ...b.files]])))};
const MARK = ${JSON.stringify(branchMark(""))};
const SCOPE = "/training/snow/";
const NO_SIGNAL = ${JSON.stringify(NO_SIGNAL)};
/* one file is one file, whoever asks for it: a server's Vary header must not hide a stored script from the page */
const STORED = { cacheName: NAME, ignoreVary: true };
const ours = (key) => key.startsWith("snow-");
/* the warm-up and the stretching speak: the voice of the language the course was saved in */
const LANG = (new URL(location.href).searchParams.get("lang") || "").replace(/[^a-z]/g, "");
const VOICE = LANG ? ["/training/voice/cues-" + LANG + ".json", "/training/voice/cues-" + LANG + ".mp3"] : [];

/* a page and the scripts and styles it names; the player's script also names its sounds */
async function keep(cache, url, seen) {
  if (seen.has(url)) return;
  seen.add(url);
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(url + " " + res.status);
  const type = res.headers.get("content-type") || "";
  await cache.put(url, res.clone());
  if (!/html|css|javascript/.test(type)) return;
  const text = await res.text();
  const found = [...text.matchAll(/["'(]((?:\\/_astro\\/|\\.\\/)[^"'()\\s]+\\.(?:css|js))["')]/g)].map((m) => new URL(m[1], new URL(url, location.origin)).pathname);
  /* the hand-written face of the follow-along pages and the course's own letters; other fonts are named by the page that uses them */
  if (type.includes("css")) for (const m of text.matchAll(/url\\((\\/_astro\\/(?:caveat|inter)-latin-wght-normal[^)"']+\\.woff2)\\)/g)) found.push(m[1]);
  if (url.includes("/runtime/follow-")) for (const m of text.matchAll(/sfx\\/[a-z]+-[0-9a-f]+\\.mp3/g)) found.push(new URL(m[0], new URL(url, location.origin)).pathname);
  await Promise.all(found.map((f) => keep(cache, f, seen)));
}

/* in the store of this version or of the one before */
const hasBranch = (id) => caches.match(MARK + id);
async function keepBranch(cache, id, seen) {
  await Promise.all(BRANCHES[id].map((url) => keep(cache, url, seen)));
  await cache.put(MARK + id, new Response("saved"));
}
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const before = [];
      for (const id of Object.keys(BRANCHES)) if (await hasBranch(id)) before.push(id);
      const cache = await caches.open(NAME);
      const seen = new Set();
      await Promise.all([...PAGES, ...FILES, ...VOICE].map((url) => keep(cache, url, seen)));
      for (const id of before) await keepBranch(cache, id, seen);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (ours(key) && key !== NAME) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

/* The voice keeps its name when it is recorded again, so a saved one answers at once, whatever the line
   is like, and is then renewed for the next time. The list of clips and the recording are of one making:
   both come from the store or neither, and both are renewed or neither. */
async function renew() {
  const old = await Promise.all(VOICE.map((url) => caches.match(url, STORED)));
  if (!old.every(Boolean)) return;
  /* asked with what the store holds, so an unchanged file is not sent again */
  const answers = await Promise.all(
    VOICE.map((url, i) => {
      const tag = old[i].headers.get("etag");
      const date = old[i].headers.get("last-modified");
      const headers = tag ? { "If-None-Match": tag } : date ? { "If-Modified-Since": date } : {};
      return fetch(url, { cache: "no-store", headers });
    }),
  );
  /* a hotel network's sign-in page is a good answer too: the kind of file is asked as well */
  const kinds = [/json/, /audio/];
  const good = (res, i) => res.status === 304 || (res.status === 200 && kinds[i].test(res.headers.get("content-type") || ""));
  if (!answers.every(good)) return;
  const bodies = await Promise.all(answers.map((res) => (res.status === 200 ? res.blob() : null)));
  if (!(await caches.has(NAME))) return; /* removed in the meantime */
  const cache = await caches.open(NAME);
  /* the recording first: if the device has no room for it, the list stays as it was too */
  for (const i of [1, 0]) if (bodies[i]) await cache.put(VOICE[i], new Response(bodies[i], { headers: answers[i].headers }));
}

/* which of the two each page has had from the store: renewing waits until it has both */
const had = new Map();
async function voice(event, path) {
  const saved = VOICE.includes(path) ? await Promise.all(VOICE.map((url) => caches.match(url, STORED))) : [];
  if (!saved.length || !saved.every(Boolean))
    return fetch(event.request).catch(async () => (await caches.match(path, STORED)) || Response.error());
  const paths = (had.get(event.clientId) || new Set()).add(path);
  had.set(event.clientId, paths);
  if (paths.size === VOICE.length) {
    had.delete(event.clientId);
    event.waitUntil(renew().catch(() => {}));
  }
  return saved[VOICE.indexOf(path)];
}

/* runs in a page of the course, which it is written into */
const leaving = (inside, sorry) =>
  document.addEventListener("click", async (event) => {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.origin !== location.origin || link.pathname.startsWith(inside) || (link.target && link.target !== "_self")) return;
    event.preventDefault();
    const late = new Promise((_, no) => setTimeout(no, 4000));
    const there = await Promise.race([fetch(link.href, { method: "HEAD", cache: "no-store" }), late]).then(() => true, () => false);
    location.href = there ? link.href : sorry;
  });
async function withWayOut(res) {
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/html")) return res;
  const page = (await res.text()).replace("</body>", () => "<script>(" + leaving + ")(" + JSON.stringify(SCOPE) + "," + JSON.stringify(NO_SIGNAL) + ")</scr" + "ipt></body>");
  return new Response(page, { status: res.status, headers: { "Content-Type": type } });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  /* letters from another house hold up the whole page on a weak line: a saved page is written in the device's own */
  if (/^fonts\\.(googleapis|gstatic)\\.com$/.test(url.hostname)) {
    event.respondWith(new Response("", { headers: { "Content-Type": "text/css" } }));
    return;
  }
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (request.mode === "navigate") {
    if (!url.pathname.startsWith(SCOPE)) return;
    event.respondWith(
      (async () => {
        const stored = caches.match(url.pathname, STORED);
        const wait = new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000));
        const line = fetch(request).then(withWayOut);
        try {
          return await Promise.race([line, wait]);
        } catch {
          const kept = await stored;
          if (kept) return withWayOut(kept);
          /* not saved: a slow line may still bring it */
          return line.catch(async () => (await caches.match(NO_SIGNAL, STORED)) || Response.error());
        }
      })(),
    );
    return;
  }
  if (url.pathname.startsWith("/training/voice/")) {
    event.respondWith(voice(event, url.pathname));
    return;
  }
  if (!/^\\/(_astro|training\\/runtime|fonts)\\/|^\\/models\\/route-|\\.(woff2|svg)$/.test(url.pathname)) return;
  event.respondWith(
    (async () => {
      const stored = await caches.match(request, STORED);
      if (stored) return stored;
      const res = await fetch(request);
      if (res.ok) (await caches.open(NAME)).put(request, res.clone());
      return res;
    })(),
  );
});

/* a branch the page asks for. The answer goes back on the port */
self.addEventListener("message", (event) => {
  const { branch } = event.data || {};
  if (!Object.hasOwn(BRANCHES, branch || "")) return;
  const answer = (ok) => event.ports[0] && event.ports[0].postMessage(ok);
  event.waitUntil(
    caches.open(NAME).then((cache) => keepBranch(cache, branch, new Set())).then(() => answer(true), () => answer(false)),
  );
});

/* the fonts a page has already loaded are named by the page */
self.addEventListener("message", (event) => {
  const { fonts } = event.data || {};
  if (!Array.isArray(fonts)) return;
  const own = fonts.filter((f) => typeof f === "string" && new URL(f, location.origin).origin === location.origin);
  event.waitUntil(caches.open(NAME).then((cache) => Promise.all(own.slice(0, 60).map((f) => cache.add(f).catch(() => {})))));
});
`;

export const GET: APIRoute = () => {
  const version = createHash("sha256")
    .update(JSON.stringify([SNOW, SNOW_LESSONS, import.meta.env.PROD ? process.env.VERCEL_GIT_COMMIT_SHA ?? "" : "dev"]))
    .digest("hex")
    .slice(0, 10);
  return new Response(worker(version), {
    headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache" },
  });
};
