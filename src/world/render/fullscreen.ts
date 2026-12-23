/** One triangle over the whole picture: its vertex shader, its geometry and a plain copy */
import { BufferAttribute, BufferGeometry, GLSL3, NoBlending, RawShaderMaterial } from "three";

export const FULLSCREEN_VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const COPY_FRAGMENT = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D tSource;
void main() {
  outColor = vec4(texture(tSource, vUv).rgb, 1.0);
}
`;

export function fullscreenTriangle(): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
  );
  return geometry;
}

/** Copies a small picture to the screen with hard pixel edges */
export function createCopyMaterial(): RawShaderMaterial {
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: COPY_FRAGMENT,
    uniforms: { tSource: { value: null } },
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });
}
