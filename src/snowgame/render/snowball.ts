/** The snowball that rolls along: lumpy, paper white, blue pencil on its dark side. */
import {
  AlwaysStencilFunc,
  EqualStencilFunc,
  GLSL3,
  Group,
  IcosahedronGeometry,
  IncrementStencilOp,
  Matrix4,
  Mesh,
  RawShaderMaterial,
  ReplaceStencilOp,
  Vector3,
} from "three";
import type { Ground } from "../sim/mountain";
import { wander } from "../sim/noise";
import type { Snowball } from "../sim/snowball";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
uniform mat4 viewMatrix, projectionMatrix, uTurn;
uniform vec3 uSun, uFeet, uSlope, uAt;
uniform float uSize;
out vec3 vP;
out vec3 vN;
out vec3 vL;
void main() {
  vec3 p = mat3(uTurn) * position * uSize + uAt;
  vN = mat3(uTurn) * normal;
  vL = position;
#ifdef SHADOW
  float over = dot(p - uFeet, uSlope);
  p += uSlope * 0.03 - uSun * max(over, 0.0) / max(dot(uSun, uSlope), 0.12);
#endif
  vP = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec3 vN;
in vec3 vL;
uniform float uSize;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d;
#ifdef SHADOW
  colour = vec4(mix(uShade, uPen, 0.12 + 0.42 * hatchAt(vP.xz, foot, 0.62, 0.9)), 0.86 * sunAt(vP, vec3(0.0, 1.0, 0.0)));
#else
  if (rubbed(vP, gl_FragCoord.xy, 3.2, true)) discard;
  vec3 n = normalize(vN);
  float dents = texture(tNoise, vL.xy * 0.7 + vL.z * 0.31).r - 0.5;
  float l = smoothstep(-0.25, 0.6, dot(n, uSun) + dents * 0.5) * (0.55 + 0.45 * sunAt(vP, n));
  vec3 c = mix(mix(uLit, uShade, 0.9), uLit, l);
  // The strokes run round it as it was rolled
  float h = hatchAt(vec2(atan(vL.y, vL.z) * uSize, vL.x * uSize) * 1.2, foot, clamp(0.95 - l, 0.0, 1.0) * 0.75, 0.25);
  c = mix(c, uPen, h * 0.6);
  float turn = abs(dot(n, normalize(uEye - vP)));
  c = mix(c, uPen, (1.0 - smoothstep(0.1, 0.36, turn)) * 0.4);
  colour = vec4(airy(c, d), 1.0);
#endif
}
`;

export class SnowballMesh {
  readonly group = new Group();
  private readonly uniforms: Shared;
  private readonly turn = new Matrix4();
  private readonly roll = new Matrix4();
  private readonly at = new Vector3();
  private readonly feet = new Vector3();
  private readonly slope = new Vector3(0, 1, 0);

  constructor(shared: Shared) {
    this.uniforms = Object.assign(Object.create(null) as Shared, shared, {
      uTurn: { value: this.turn },
      uAt: { value: this.at },
      uFeet: { value: this.feet },
      uSlope: { value: this.slope },
      uSize: { value: 1 },
    });
    const geometry = new IcosahedronGeometry(1, 5);
    const place = geometry.getAttribute("position");
    const p = new Vector3();
    for (let i = 0; i < place.count; i++) {
      p.fromBufferAttribute(place, i);
      const lump = 0.075 * wander(p.x * 2.1 + 3, p.y * 2.1 + p.z * 1.7) + 0.03 * wander(p.z * 5 + 8, p.x * 5 - p.y * 4);
      p.multiplyScalar(0.96 + lump);
      place.setXYZ(i, p.x, p.y, p.z);
    }
    geometry.computeVertexNormals();
    for (const shadow of [false, true]) {
      const material = new RawShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: this.uniforms,
        defines: shadow ? { SHADOW: 1 } : {},
        transparent: shadow,
        depthWrite: !shadow,
        stencilWrite: true,
        stencilRef: shadow ? 0 : 1,
        stencilFunc: shadow ? EqualStencilFunc : AlwaysStencilFunc,
        stencilZPass: shadow ? IncrementStencilOp : ReplaceStencilOp,
      });
      const mesh = new Mesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = shadow ? 3 : 0;
      this.group.add(mesh);
    }
    this.group.visible = false;
  }

  place(ball: Snowball | null, ground: Ground): void {
    this.group.visible = ball !== null && ball.part !== "burst";
    if (!ball || !this.group.visible) return;
    this.at.set(ball.x, ball.y, ball.z);
    this.feet.set(ball.x, ground.y, ball.z);
    this.slope.set(-ground.gx, 1, -ground.gz).normalize();
    this.uniforms.uSize.value = ball.size;
    // It rolls about the axis across its way
    this.turn.makeRotationY(-ball.yaw).multiply(this.roll.makeRotationX(-ball.turned));
  }
}
