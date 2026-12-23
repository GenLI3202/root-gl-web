/**
 * Finds out what would draw the scene before any of it is built: whether there is WebGL2 and
 * what the renderer is called. Opening the first context can hold a thread for a second or
 * more where WebGL is drawn in software, so it is opened in a worker where the browser can.
 */

export interface Graphics {
  webgl2: boolean;
  /** The renderer's name where the browser tells it, else an empty string */
  renderer: string;
}

/** The little of a WebGL context that the probe reads */
export interface ProbeContext {
  RENDERER: number;
  getParameter(name: number): unknown;
  getExtension(name: string): unknown;
}

interface RendererInfo {
  UNMASKED_RENDERER_WEBGL: number;
}

interface LoseContext {
  loseContext(): void;
}

const NONE: Graphics = { webgl2: false, renderer: "" };

/** What `RENDERER` says in browsers that keep the real name behind the debug extension */
const GENERIC_RENDERER = /^(webkit webgl|mozilla)$/i;

/**
 * How long an answer is waited for. In a browser just started, on a phone just woken or a busy
 * machine, the first context can take many seconds and still be a good one
 */
export const PROBE_WAIT_MS = 20_000;

/**
 * Read the renderer's name and hand the context back. Firefox gives the name as `RENDERER`
 * and warns about the debug extension, so the extension is asked only where the name is hidden.
 */
export function readGraphics(gl: ProbeContext | null): Graphics {
  if (!gl) return NONE;
  let name = gl.getParameter(gl.RENDERER);
  if (typeof name !== "string" || GENERIC_RENDERER.test(name)) {
    const info = gl.getExtension("WEBGL_debug_renderer_info") as RendererInfo | null;
    if (info) name = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  }
  (gl.getExtension("WEBGL_lose_context") as LoseContext | null)?.loseContext();
  return { webgl2: true, renderer: typeof name === "string" ? name : "" };
}

/** The probe on the page's own thread, for browsers without a canvas in workers */
function probeHere(): Graphics {
  try {
    return readGraphics(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return NONE;
  }
}

function isGraphics(value: unknown): value is Graphics {
  if (typeof value !== "object" || value === null) return false;
  const maybe = value as Partial<Graphics>;
  return typeof maybe.webgl2 === "boolean" && typeof maybe.renderer === "string";
}

/**
 * Ask in a worker, so that a slow first context never holds the page. The worker says when it
 * has started; if nothing comes for `PROBE_WAIT_MS` the answer is null: not known, which is not
 * the same as no WebGL. A worker that fails, or finds no WebGL where the page may still have
 * it, hands the question to the page's own thread.
 */
export function probeGraphics(): Promise<Graphics | null> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
    return Promise.resolve(probeHere());
  }
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./probe.worker.ts", import.meta.url), { type: "module" });
    } catch {
      resolve(probeHere());
      return;
    }
    let timer = 0;
    const wait = (): void => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => finish(() => null), PROBE_WAIT_MS);
    };
    const finish = (answer: () => Graphics | null): void => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(answer());
    };
    worker.onmessage = (event: MessageEvent<unknown>): void => {
      if (event.data === "started") {
        wait();
        return;
      }
      const found = event.data;
      finish(() => (isGraphics(found) && found.webgl2 ? found : probeHere()));
    };
    worker.onerror = (): void => finish(probeHere);
    wait();
  });
}
