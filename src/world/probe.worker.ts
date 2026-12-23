/**
 * The worker half of the graphics probe: opens a WebGL2 context off the page's thread and
 * posts what draws it. See `probe.ts`.
 */
import { readGraphics } from "./probe";
import type { Graphics } from "./probe";

function probe(): Graphics {
  try {
    return readGraphics(new OffscreenCanvas(1, 1).getContext("webgl2"));
  } catch {
    return { webgl2: false, renderer: "" };
  }
}

postMessage("started");
postMessage(probe());
