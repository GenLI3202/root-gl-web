/**
 * The figure of eight: three equal masses chasing each other along one closed curve under
 * their own gravity (Chenciner and Montgomery, 2000). With G = m = 1 the curve is integrated
 * once with RK4 from the published starting values and kept as a table of one period; the three
 * bodies are the points of the curve a third of a period apart.
 */

/** Period of the orbit for G = m = 1. */
export const EIGHT_PERIOD = 6.32591398;
/** Body 1 starts here, body 2 opposite, body 3 at the centre of mass. */
const START_X = 0.97000436;
const START_Y = -0.24308753;
/** Velocity of body 3; bodies 1 and 2 each start with minus half of it. */
const START_VX = -0.93240737;
const START_VY = -0.86473146;

const SAMPLES = 720;
const SUBSTEPS = 8;

function derivative(s: Float64Array, out: Float64Array): void {
  for (let i = 0; i < 3; i++) {
    out[i * 2] = s[6 + i * 2];
    out[i * 2 + 1] = s[7 + i * 2];
    let ax = 0;
    let ay = 0;
    for (let j = 0; j < 3; j++) {
      if (j === i) continue;
      const dx = s[j * 2] - s[i * 2];
      const dy = s[j * 2 + 1] - s[i * 2 + 1];
      const d3 = Math.pow(dx * dx + dy * dy, 1.5);
      ax += dx / d3;
      ay += dy / d3;
    }
    out[6 + i * 2] = ax;
    out[7 + i * 2] = ay;
  }
}

function integrate(): Float64Array {
  const table = new Float64Array((SAMPLES + 1) * 2);
  const s = Float64Array.of(
    START_X, START_Y, -START_X, -START_Y, 0, 0,
    -START_VX / 2, -START_VY / 2, -START_VX / 2, -START_VY / 2, START_VX, START_VY,
  );
  const k1 = new Float64Array(12);
  const k2 = new Float64Array(12);
  const k3 = new Float64Array(12);
  const k4 = new Float64Array(12);
  const tmp = new Float64Array(12);
  const h = EIGHT_PERIOD / SAMPLES / SUBSTEPS;
  for (let n = 0; n < SAMPLES; n++) {
    table[n * 2] = s[0];
    table[n * 2 + 1] = s[1];
    for (let sub = 0; sub < SUBSTEPS; sub++) {
      derivative(s, k1);
      for (let i = 0; i < 12; i++) tmp[i] = s[i] + k1[i] * h * 0.5;
      derivative(tmp, k2);
      for (let i = 0; i < 12; i++) tmp[i] = s[i] + k2[i] * h * 0.5;
      derivative(tmp, k3);
      for (let i = 0; i < 12; i++) tmp[i] = s[i] + k3[i] * h;
      derivative(tmp, k4);
      for (let i = 0; i < 12; i++) s[i] += ((k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) * h) / 6;
    }
  }
  // How far the curve is from closing after one period: a check on the numbers above
  closure = Math.hypot(s[0] - table[0], s[1] - table[1]);
  table[SAMPLES * 2] = table[0];
  table[SAMPLES * 2 + 1] = table[1];
  return table;
}

let closure = 0;
let table: Float64Array | null = null;

/** Distance between the start of the integrated curve and its end one period later. */
export function eightClosure(): number {
  table ??= integrate();
  return closure;
}

/**
 * The point of the curve at `phase` (in periods; any real number). The three bodies are at
 * `phase`, `phase + 1/3` and `phase + 2/3`. The curve spans about 1.08 either way in x and
 * 0.35 in y, round the origin.
 */
export function eightAt(phase: number, out: { x: number; y: number }): { x: number; y: number } {
  table ??= integrate();
  const f = (phase - Math.floor(phase)) * SAMPLES;
  const i = Math.min(SAMPLES - 1, Math.floor(f));
  const k = f - i;
  out.x = table[i * 2] + (table[i * 2 + 2] - table[i * 2]) * k;
  out.y = table[i * 2 + 1] + (table[i * 2 + 3] - table[i * 2 + 1]) * k;
  return out;
}
