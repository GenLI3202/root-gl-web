/** The sky behind a standing route: one colour above, a lighter one at the horizon */
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from "three";

export interface Sky {
  mesh: Mesh;
  /** CSS colours, top and horizon */
  dress(top: string, low: string): void;
}

export function makeSky(): Sky {
  const uniforms = { uTop: { value: new Vector3() }, uLow: { value: new Vector3() } };
  const material = new ShaderMaterial({
    uniforms,
    side: BackSide,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
varying float vUp;
void main() {
  vUp = position.y;
  /* the eye is always in the middle of it */
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 uTop;
uniform vec3 uLow;
varying float vUp;
void main() { gl_FragColor = vec4(mix(uLow, uTop, smoothstep(0.0, 0.45, vUp)), 1.0); }`,
  });
  const mesh = new Mesh(new SphereGeometry(1, 24, 24), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  const into = (css: string, v: Vector3): void => {
    const c = new Color().setStyle(css, "");
    v.set(c.r, c.g, c.b);
  };
  return {
    mesh,
    dress(top, low) {
      into(top, uniforms.uTop.value);
      into(low, uniforms.uLow.value);
    },
  };
}
