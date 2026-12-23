/**
 * The gas of the night, worked out once on the graphics card and kept as a picture of the whole
 * sky (longitude across, latitude up). It holds amounts, not colours: every universe prints them
 * in its own inks. Red is how deep in a cloud a point is, green its hot heart, blue the flow
 * inside it.
 */
import {
  LinearFilter,
  RepeatWrapping,
  ShaderMaterial,
  type Texture,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { NOISE3_GLSL } from "./shaders/common";
import { FULLSCREEN_VERTEX } from "./shaders/composite";

const SKY_FRAGMENT = /* glsl */ `
varying vec2 vUv;
${NOISE3_GLSL}
/* Noise without its finest grain: the clouds are few and large. */
float broad(vec3 p) {
  return noise3(p) * 0.55 + noise3(p * 2.1 + 5.0) * 0.3 + noise3(p * 4.7 + 9.0) * 0.15;
}

/* One cloud round "middle", "reach" (in radians) wide: 1 at its heart, 0 at its edge. */
float cloud(vec3 d, vec3 middle, float reach) {
  return 1.0 - acos(clamp(dot(d, normalize(middle)), -1.0, 1.0)) / reach;
}

void main() {
  float a = (vUv.x - 0.5) * 6.2831853;
  float e = (vUv.y - 0.5) * 3.14159265;
  vec3 d = vec3(cos(a) * cos(e), sin(e), sin(a) * cos(e));
  // The gas is drawn out along one way, so it runs in banks and not in blots
  vec3 flow = normalize(vec3(0.75, 0.3, -0.35));
  vec3 s = d - 0.62 * flow * dot(d, flow);
  vec3 q = vec3(broad(d * 1.9 + 4.0), broad(d * 1.9 + 9.2), broad(d * 1.9 + 13.7)) - 0.5;
  // Three clouds in the whole sky: one at the upper right of the first view, one out to its
  // left, the largest behind it
  float gas = cloud(d, vec3(-0.1, -0.1, -0.98), 0.72);
  gas = max(gas, cloud(d, vec3(-0.73, -0.12, 0.66), 0.66));
  gas = max(gas, cloud(d, vec3(0.5, 0.6, 0.55), 1.05));
  gas += 2.1 * (broad(s * 3.1 + q * 1.7) - 0.5);
  // The sky the sun is seen against stays bare, and with it the sky behind the figure
  float usual = dot(d, normalize(vec3(-0.57, -0.7, -0.43)));
  gas -= 1.6 * smoothstep(0.74, 0.92, usual);
  float hot = 0.75 * gas - 0.42 + 1.5 * (broad(s * 5.2 + q * 2.0 + 21.0) - 0.5);
  float vein = 0.5 + 0.5 * sin(dot(s, vec3(5.0, 34.0, 11.0)) + q.x * 16.0);
  gl_FragColor = vec4(clamp(gas, 0.0, 1.0), clamp(hot, 0.0, 1.0), vein, 1.0);
}
`;

export class SkyMap {
  private readonly target: WebGLRenderTarget;

  constructor(renderer: WebGLRenderer, width: number) {
    this.target = new WebGLRenderTarget(width, width / 2, {
      depthBuffer: false,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      wrapS: RepeatWrapping,
    });
    this.paint(renderer);
  }

  /** Works the picture out: once at the start, and again when the graphics card has lost it. */
  paint(renderer: WebGLRenderer): void {
    const material = new ShaderMaterial({
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new FullScreenQuad(material);
    renderer.setRenderTarget(this.target);
    quad.render(renderer);
    renderer.setRenderTarget(null);
    quad.dispose();
    material.dispose();
  }

  get texture(): Texture {
    return this.target.texture;
  }

  dispose(): void {
    this.target.dispose();
  }
}
