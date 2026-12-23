/** Makes shaders ready ahead of the first frame they are drawn in. */
import { type Camera, type Object3D, type WebGLRenderer, WebGLRenderTarget } from "three";

/**
 * A function that compiles all materials under an object while the game goes on. Sets are drawn
 * into the buffers of the comic pass, never straight to the screen, and a shader made for the
 * one does not serve the other: so a small buffer is in place while they are asked for.
 */
export function compiler(renderer: WebGLRenderer, camera: Camera): (object: Object3D) => Promise<unknown> {
  return (object) => {
    const target = new WebGLRenderTarget(1, 1);
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    const ready = renderer.compileAsync(object, camera);
    renderer.setRenderTarget(before);
    target.dispose();
    return ready;
  };
}
