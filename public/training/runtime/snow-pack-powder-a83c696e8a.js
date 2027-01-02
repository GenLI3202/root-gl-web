(() => {
"use strict";
const { BESIDE, BOARD, COAT, CURES, D, G, GLOVE, INK, LAV, LEG, LENS, LIME, LOOK, ORG, PANTS, RIM, SCENES, SHOE, SIGN_RED, SNOW, SUN, TONES, V, WHYS, add, afoot, along, armsRound, badge, beyond, bindingParts, blend, boardAt, boardPart, bootTop, box, cap, clamp01, cross, deepOf, deg, disc, dot, ease, every, f1, facing, figure, fir, flat, flatOf, flip, frame, gap, halfWidth, halo, hash, headOf, hull, hull2, ik, inside, len, lerp, lerp2, line2, longRod, lv, makeRun, massOf, mid, mul, norm, over, own, paint, patchOf, path2, reach, riderParts, ringOf, ringSvg, rocker, rod, seated, shadowPath, slab, sliceOf, slope, spin, strokes, sub, textHash, tilted, track, turn, twist, wait, wide, within } = lessonPack.names;
{
  const TINTS = { ...TONES, yellow: { [LAV]: "#ffd166", [LEG]: "#5b4a33", [LIME]: "#ff8a5c" } };
  const UP = V(0, 1, 0), dye = (tone, s) => Object.entries(TINTS[tone] || {}).reduce((x, [a, b]) => x.replaceAll(a, b), s);

  const STAND = { hip: 92, ahead: 0, left: 0, lean: 5, side: 0, twist: 0, free: 1, swing: 1, wag: 0, fL: [14, 10, 9, 0], fR: [14, -10, 9, 0],
    hL: [8, 27, 93], hR: [8, -27, 93], eL: [-1, 0.5, -0.1], eR: [-1, -0.5, -0.1], kL: [1, 0.14, 0.1], kR: [1, -0.14, 0.1], gz: [1, 0, -0.1] };
  const ON_KNEE = { hip: 50, lean: 14, free: 0, swing: 0, fL: [44, 12, 4, 0], fR: [-37, -11, 0, 84], hL: [33, 15, 61], hR: [18, -24, 52], kL: [1, 0.2, 1], kR: [1, -0.05, -0.55] };
  const ON_KNEES = { ...ON_KNEE, fL: [-37, 12, 0, 84], kL: [1, 0.05, -0.55], hL: [18, 24, 52] };
  const POSES = Object.fromEntries(Object.entries({
    stand: {}, wait: { hL: [17, 12, 104], hR: [19, -10, 100], eL: [-0.4, 1, -0.6], eR: [-0.4, -1, -0.6], swing: 0 },
    search: { lean: 9, swing: 0, hR: [40, -7, 112], hL: [22, 24, 98], eR: [-0.3, -0.8, -1], gz: [1, -0.08, -0.62] },
    low: { ...ON_KNEES, fL: [-36, 12, 0, 84], fR: [-36, -12, 0, 84], hip: 43, ahead: -15, lean: 62, hR: [53, -10, 14], hL: [40, 24, 8], eR: [-0.4, -1, 0.1], eL: [-0.5, 1, 0.2], gz: [0.45, -0.06, -1] },
    probe: { hip: 89, lean: 10, swing: 0, fL: [20, 16, 10, 0], fR: [8, -14, 12, 0], eL: [-0.5, 1, -0.4], eR: [-0.5, -1, -0.2], gz: [0.6, 0, -0.9] },
    dig: { hip: 78, lean: 30, swing: 0, fL: [30, 15, 8, 0], fR: [-6, -17, 16, 0], eL: [-0.8, 0.9, 0.1], eR: [-0.7, -1, 0.2], gz: [1, -0.12, -0.9] },
    kneel: ON_KNEE, knees: ON_KNEES,
    yes: { swing: 0, hL: [3, 53, 183], hR: [3, -53, 183], eL: [0, 1, -0.4], eR: [0, -1, -0.4], gz: [1, 0, 0.35] },
    no: { swing: 0, hL: [3, 54, 103], hR: [3, -53, 183], eL: [-0.3, 0.6, 0.6], eR: [0, -1, -0.4], gz: [1, 0, 0.35] },
    halt: { swing: 0, hR: [8, -25, 193], hL: [10, 27, 94], eR: [-0.2, -1, 0], gz: [1, 0, 0.05] },
    wave: { swing: 0, wag: 34, hL: [12, 14, 190], hR: [6, -14, 190], eL: [0, 1, -0.2], eR: [0, -1, -0.2], gz: [1, 0, 0.05] },
  }).map(([k, p]) => [k, { ...STAND, ...p }]));
  const NUMS = ["hip", "ahead", "left", "lean", "side", "twist", "free", "swing", "wag", "midA", "midL"], HANDS = ["hL", "hR"], WAYS = ["eL", "eR", "kL", "kR"];

  const SOLE = 23, STRIDE = 42;
  function bootBy(sl, q, high) {
    const d = sl.dir(q.turn), p = q.pitch * deg, e = add(mul(d, Math.cos(p)), mul(sl.N, -Math.sin(p))), n = add(mul(sl.N, Math.cos(p)), mul(d, Math.sin(p)));
    const toe = sl.at(q.a, q.c, high + 3.7 - 1.6 * Math.cos(p) + Math.max(0, -SOLE * Math.sin(p)));
    return { toe, heel: add(toe, mul(e, -SOLE)), ankle: add(toe, add(mul(e, -16), mul(n, 6.5))), d: e, n, on: false };
  }
  const PEEL = track([[-0.35, 0], [0, 15], [0.2, 26], [0.72, -9], [1, 0]], 1, false);
  function wayBy(ps) {
    const at = (i) => ps[Math.min(ps.length - 1, Math.max(0, i))], all = [];
    for (let i = 0; i < ps.length - 1; i++) for (let j = 0; j < 16; j++) {
      const u = j / 16, [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      all.push([0, 1].map((k) => 0.5 * (2 * q[k] + (r[k] - p[k]) * u + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * u * u + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * u ** 3)));
    }
    all.push(ps[ps.length - 1]);
    const far = [0]; for (let i = 1; i < all.length; i++) far.push(far[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
    return { long: far[far.length - 1], at(s) {
      let i = far.findIndex((f) => f > s); if (i < 1) i = s <= 0 ? 1 : all.length - 1;
      const p = all[i - 1], q = all[i], u = clamp01((s - far[i - 1]) / (far[i] - far[i - 1] || 1)); return { a: lerp(p[0], q[0], u), c: lerp(p[1], q[1], u), head: Math.atan2(q[1] - p[1], q[0] - p[0]) / deg };
    } };
  }
  const nearTo = (x, ref) => ref + turn(x - ref);
  const toesOf = (k, side) => { const [p, q, out, pitch] = k[side === "L" ? "fL" : "fR"], w = k.face * deg; return { a: k.at[0] + p * Math.cos(w) + q * Math.sin(w), c: k.at[1] + p * Math.sin(w) - q * Math.cos(w), turn: k.face + (side === "L" ? -out : out), pitch }; };

  function walker(sl, who, T, land) {
    const high = (a, c, t) => (land ? land.at(a, c) : 0) - (who.dip && t != null ? who.dip(t, a, c) : 0), full = [], legs = [], feet = { L: [], R: [] };
    for (const k of who.keys) {
      const was = full[full.length - 1], t = k.t ?? 0, at = k.at || was?.at || [0, 0], way = was && wayBy([was.at, ...(k.via || []), at]), go = !!way && way.long > 16;
      const base = k.pose || !was ? POSES[k.pose || "stand"] : { ...was, via: null, keep: 0, first: null, stride: 0 }, face = k.face ?? (go && !k.keep ? way.at(way.long).head : was?.face ?? 0);
      const now = { ...base, ...k, t, at, face: was ? nearTo(face, was.face) : face, till: Math.max(t, k.till ?? t) };
      now.midA = now.free * ((now.fL[0] + now.fR[0]) / 2 - 11); now.midL = now.free * ((now.fL[1] + now.fR[1]) / 2); full.push(now);
      if (!was) { for (const s of ["L", "R"]) feet[s].push({ t0: -1e9, t1: -1e9, to: toesOf(now, s) }); continue; }
      const t0 = was.till, d = [at[0] - was.at[0], at[1] - was.at[1]], w0 = was.face * deg, right = d[1] * Math.cos(w0) - d[0] * Math.sin(w0), beside = go && k.keep && Math.abs(right) > 0.5 * way.long, ahead = go && !k.keep, off = (x, y) => (Math.abs(turn(x - y)) > 20 ? Math.sign(turn(x - y)) : 0);
      const begin = k.first || (beside ? (right > 0 ? "R" : "L") : off(ahead ? way.at(0).head : now.face, was.face) > 0 ? "R" : "L"), order = begin === "L" ? ["L", "R"] : ["R", "L"], finish = ahead ? off(now.face, way.at(way.long).head) : 0;
      let n = Math.max(1, go ? Math.round(way.long / (k.stride || STRIDE)) : Math.ceil(Math.abs(now.face - was.face) / 38)); const pairs = beside || (!go && n > 1); if (pairs) n = 2 * n - 1; else if (finish && n > 1 && order[(n - 1) % 2] !== (finish > 0 ? "R" : "L")) n++;
      const w = (t - t0) / (n + 1), share = (j) => (pairs ? (Math.floor(j / 2) + 1) / ((n + 1) / 2) : Math.min(j + 1, n) / n), mids = [...Array(n)].map((_, j) => [t0 + (j + 1) * w, (beside ? (j + 1) / (n + 1) : (j + 0.5) / n) * way.long]), faces = [[t0, was.face]];
      if (ahead && n > 2) for (const [u, s] of mids) faces.push([u, nearTo(way.at(s).head, faces[faces.length - 1][1])]);
      now.face = nearTo(now.face, faces[faces.length - 1][1]); faces.push([t, now.face]);
      const facing = track(faces, T, false); legs.push({ t0, t1: t, way, s: track([[t0, 0], ...(go ? mids : []), [t, way.long]], T, false), face: facing });
      for (let j = 0; j <= n; j++) {
        const side = order[j % 2], list = feet[side], from = list[list.length - 1].to, p = way.at(share(j) * way.long);
        const to = j >= n - 1 ? toesOf(now, side) : toesOf({ ...(go ? STAND : now), at: [p.a, p.c], face: go ? facing(t0 + (j + 1) * w) : lerp(was.face, now.face, share(j)) }, side), far = Math.hypot(to.a - from.a, to.c - from.c); to.turn = nearTo(to.turn, from.turn);
        if (far > 1.5 || Math.abs(to.pitch - from.pitch) > 2 || Math.abs(to.turn - from.turn) > 3) list.push({ t0: t0 + w * (j + 0.06), t1: t0 + w * (j + 0.94), from, to, walk: go && !to.pitch && !from.pitch, lift: Math.min(9, 2 + far * 0.25) });
      }
    }
    const curve = (get) => {
      const ks = [], put = (t, v) => { if (!ks.length || t > ks[ks.length - 1][0] + 1e-6) ks.push([t, v]); };
      for (const [i, k] of full.entries()) { const was = full[i - 1]; if (was && legs[i - 1].way.long > 16) { const q = Math.min(0.8, (k.t - was.till) / 2); if (k.hip > 70 && was.hip > 70) put(was.till + q, get(k)); else put(k.t - q, get(was)); } put(k.t, get(k)); put(k.till, get(k)); }
      return track(ks, T, false);
    };
    const three = (get) => { const f = [0, 1, 2].map((i) => curve((k) => get(k)[i])); return (t) => f.map((g) => g(t)); };
    const num = Object.fromEntries(NUMS.map((n) => [n, curve((k) => k[n])])), ways = Object.fromEntries(WAYS.map((n) => [n, three((k) => k[n])]));
    const goal = (own, hill, usual) => {
      const set = full.map(hill), near = (k) => { const i = full.indexOf(k); return set.slice(0, i + 1).filter(Boolean).pop() || set.find(Boolean) || [0, 0, 0]; };
      const a = three((k) => (Array.isArray(own(k)) ? own(k) : usual)), b = three(near), share = curve((k) => (hill(k) ? 1 : 0)); return (t) => ({ own: a(t), on: b(t), k: share(t) });
    };
    const onHill = (v) => (Array.isArray(v) ? null : v.at), goals = { gz: goal((k) => k.gz, (k) => k.see, STAND.gz), hL: goal((k) => k.hL, (k) => onHill(k.hL), STAND.hL), hR: goal((k) => k.hR, (k) => onHill(k.hR), STAND.hR) };
    const placeAt = (t) => { const l = legs.find((q) => t > q.t0 && t < q.t1); if (l) { const p = l.way.at(l.s(t)); return { a: p.a, c: p.c, face: l.face(t) }; } const k = full.filter((q) => q.t <= t + 1e-9).pop() || full[0]; return { a: k.at[0], c: k.at[1], face: k.face }; };
    function bootAt(side, t) {
      const all = feet[side], i = all.findLastIndex((m) => m.t0 <= t), m = all[i], next = all[i + 1], on = (q) => high(q.a, q.c, t);
      const level = (q) => { const w = q.turn * deg, e = on({ a: q.a - SOLE * Math.cos(w), c: q.c - SOLE * Math.sin(w) }) - on(q); return Math.abs(e) < 0.2 || q.pitch > 40 ? 0 : Math.asin(Math.max(-0.7, Math.min(0.7, e / SOLE))) / deg; };
      if (t < m.t1) {
        const u = (t - m.t0) / (m.t1 - m.t0), e = ease(u), to = (n) => lerp(m.from[n], m.to[n], e), q = { a: to("a"), c: to("c"), turn: to("turn"), pitch: to("pitch") + (m.walk ? PEEL(u) : 0) + lerp(level(m.from), level(m.to), e) };
        return { boot: bootBy(sl, q, lerp(on(m.from), on(m.to), e) + m.lift * Math.sin(Math.PI * u)), step: m.walk ? u : 0, air: Math.min(1, 7 * u, 7 * (1 - u)), down: false };
      }
      const peel = next?.walk ? PEEL((t - next.t0) / (next.t1 - next.t0)) * clamp01((t - m.t1) / 0.1) : 0; return { boot: bootBy(sl, { ...m.to, pitch: m.to.pitch + peel + level(m.to) }, on(m.to)), step: 0, down: true };
    }
    const hold = (who.hold || []).map((h) => ({ ...h, tool: TOOLS[h.what](h, sl, high) })), inUse = (h, t) => Math.min(h.from ? clamp01((t - h.from) / 0.4) : 1, h.till ? clamp01((h.till - t) / 0.4) : 1);

    const NECK = 80, TURNS2 = 12;
    function at(t) {
      const { a, c, face } = placeAt(t), g = high(a, c, t), O = sl.at(a, c, g), dd = sl.dir(face), F = norm(V(dd.x, 0, dd.z)), Lf = cross(UP, F), Rt = mul(Lf, -1), o = Object.fromEntries(NUMS.map((n) => [n, num[n](t)]));
      const up = norm(lv(sl.N, UP, clamp01(o.free))), fw = flat(F, up), lf = cross(up, fw), mix = ([p, q, h]) => add(add(mul(fw, p), mul(lf, q)), mul(up, h)), dir = (v) => norm(mix(v)), W = (v) => add(O, mix(v)), hill = ([x, z, h]) => sl.at(x, z, high(x, z) + h), frame = { t, a, c, face, O, F, Lf, W, dir, hill };
      const foot = { L: bootAt("L", t), R: bootAt("R", t) };
      for (const [k, o2, sg] of [["L", "R", 1], ["R", "L", -1]]) for (let i = 0; i < 3 && foot[k].air && foot[o2].down; i++) {
        const q = foot[k].boot, r = foot[o2].boot, near = Math.min(...[0, 0.35, 0.7, 1].flatMap((x) => [0, 0.35, 0.7, 1].map((y) => { const e = sub(lv(q.heel, q.toe, x), lv(r.heel, r.toe, y)); return Math.hypot(dot(e, F), dot(e, Lf)); }))), out = mul(Lf, sg * foot[k].air * Math.max(0, 12.5 - near)); if (near < 12.5) foot[k].boot = { ...q, toe: add(q.toe, out), heel: add(q.heel, out), ankle: add(q.ankle, out) };
      }
      const spread = dot(sub(foot.L.boot.toe, foot.R.boot.toe), F), hands = {}, need = { L: 0, R: 0 }, held = [];
      for (const [k, sg] of [["L", 1], ["R", -1]]) {
        const q = goals["h" + k](t), own = add(W(q.own), add(mul(F, -0.3 * sg * spread * o.swing), mul(Lf, sg * o.wag * (0.5 - 0.5 * Math.cos(t * 7)))));
        hands[k] = q.k ? lv(own, hill(q.on), q.k) : own; need[k] = q.k;
      }
      for (const h of hold) {
        const k = inUse(h, t); if (k <= 0) continue; const q = h.tool.at(t, frame, hands); held.push({ ...h, now: q, k });
        for (const s of ["L", "R"]) if (q[s]) { hands[s] = lv(hands[s], q[s], ease(k)); need[s] = Math.max(need[s], k); } for (const n in q.more || {}) o[n] += q.more[n] * k;
      }
      const sway = 3 * ((foot.R.step ? Math.sin(Math.PI * foot.R.step) : 0) - (foot.L.step ? Math.sin(Math.PI * foot.L.step) : 0)), over = W([o.midA + 3, o.midL + sway, 0]), see = goals.gz(t);
      let pel = W([o.ahead + o.midA * o.free, o.left + (o.midL + sway) * o.free, o.hip]), lean = o.lean, P = null;
      for (let i = 0; i < TURNS2; i++) {
        const T = norm(add(add(mul(UP, Math.cos(lean * deg)), mul(F, Math.sin(lean * deg))), mul(Lf, Math.sin(o.side * deg)))), hipLat = flat(spin(Rt, UP, o.twist * 0.3 * deg), T), shLat = flat(spin(flat(Rt, T), T, o.twist * deg), T), sc = add(pel, mul(T, D.torso)), front = cross(T, shLat);
        const arm = (k, sg) => { const d = sub(hands[k], add(sc, mul(shLat, sg * D.shW))), l = len(d), s = 7 * need[k] * clamp01((l - 42) / 12); return { miss: need[k] * (l - s - 53.4), slide: mul(norm(d), s) }; }, aL = arm("L", -1), aR = arm("R", 1);
        const want = see.k ? norm(lv(dir(see.own), norm(sub(hill(see.on), add(sc, mul(T, 19)))), see.k)) : dir(see.own), off = Math.acos(Math.min(1, Math.max(-1, dot(want, front)))) / deg;
        const gaze = off <= NECK ? want : add(mul(front, Math.cos(NECK * deg)), mul(norm(sub(want, mul(front, dot(want, front)))), Math.sin(NECK * deg))), headUp = norm(add(mul(T, 1.2), mul(norm(add(sub(UP, mul(gaze, gaze.y)), mul(F, 0.05))), 0.8)));
        const knee = (k) => norm(add(dir(ways["k" + k](t)), mul(V(foot[k].boot.d.x, 0, foot[k].boot.d.z), 0.5 * o.free)));
        P = figure({ pel, sc, head: add(sc, mul(headUp, 19)), gaze, headUp, hipLat, shLat, L: { boot: foot.L.boot, kp: knee("L"), hand: hands.L, slide: aL.slide, ep: dir(ways.eL(t)) }, R: { boot: foot.R.boot, kp: knee("R"), hand: hands.R, slide: aR.slide, ep: dir(ways.eR(t)) } });
        P.T = T; P.chest = front; P.mass = massOf(P); if (i === TURNS2 - 1) break;
        const sunk = o.free < 1 ? Math.max(0, ...["L", "R"].map((k) => 6.8 - sl.high(P[k].knee) + high(dot(P[k].knee, sl.A), P[k].knee.z, t))) * (1 - o.free) : 0;
        lean = Math.min(80, lean + 0.9 * Math.max(0, aL.miss, aR.miss)); const m = sub(over, P.mass), short = Math.max(...["L", "R"].map((k) => len(sub(P[k].hip, foot[k].boot.ankle)))) - 85.3; pel = add(pel, add(mul(V(m.x, 0, m.z), o.free), V(0, 0.8 * Math.min(4, sunk) - 1.1 * Math.max(0, short), 0)));
      }
      for (const k of ["L", "R"]) { const s = P[k]; for (let up = 0.04; up < 2.5 && sl.high(s.knee) - high(dot(s.knee, sl.A), s.knee.z, t) < 6.6; up += 0.04) s.knee = ik(s.hip, foot[k].boot.ankle, D.thigh, D.shank, add(dir(ways["k" + k](t)), mul(UP, up))).mid; }
      P.push = UP; P.foot = O; return { P, sl: g ? tilted(sl, a, c, g, 0) : sl, o: { ...o, a, c, t, psi: face, phi: 0, lean }, frame, held, dip: (v) => (who.dip ? who.dip(t, dot(v, sl.A), v.z) : 0), down: { L: foot.L.down, R: foot.R.down }, goal: hands, need };
    }
    return { who, at, where: (t) => { const p = placeAt(t); return [p.a, p.c]; }, prints: ["L", "R"].flatMap((k) => feet[k].map((m) => ({ ...m.to, k, from: m.t1 }))) };
  }

  const KIT = { shell: "#ffb648", dark: "#3a3560", tin: "#dfe3ee", bag: "#ff5f57", rope: "#ffd34d", stop: "#e0314c" };
  const discs = (cam, ps, r) => hull2(ps.flatMap((p) => { const [x, y] = cam.p(p); return ringOf(12, (w) => [x + r * Math.cos(w), y + r * Math.sin(w)]); }));
  const drawn = (ps, fill, w = 1.8, line = INK) => `<path d="${path2(ps)}" fill="${fill}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const soft = (ps, r, fill, { more, key = "soft", ...rest } = {}) => ({ z: 0, key, limb: key, caps: [[ps[0], ps[ps.length - 1], r + 1]], ...rest, draw: (cam) => drawn(discs(cam, ps, r), fill) + (more ? more(cam) : "") });
  const corners = (c, ax, ay, az) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => add(c, add(add(mul(ax, i & 4 ? 1 : -1), mul(ay, i & 2 ? 1 : -1)), mul(az, i & 1 ? 1 : -1))));
  const stick = (a, b, w, fill, n = 4, z = 2.95, key = "stick") => (n > 1 ? longRod(a, b, w, fill, n) : [rod(a, b, w, fill)]).map((p) => ({ ...p, z, key, limb: key }));
  const lumpSvg = ([x, y], r, i) => drawn(ringOf(10, (w) => { const q = r * (1 + 0.13 * Math.sin(2 * w + i) + 0.08 * Math.sin(3 * w + 2 * i)); return [x + q * Math.cos(w), y + 0.86 * q * Math.sin(w)]; }), "#fff", 1.5, "#7fa3d4");

  const metres = (d) => (d >= 10 ? String(Math.round(d)) : d.toFixed(1));
  const screenSvg = (m, { dist, turn: w = 0, bad }, flip) => `<g transform="matrix(${m.map((v) => v.toFixed(3)).join(" ")})"><rect x="-3.7" y="-5.6" width="7.4" height="9" rx="1.1" fill="#e9fbff" stroke="${INK}" stroke-width=".7"/>`
    + (dist == null ? "" : (dist > 3 ? `<path transform="translate(0 -2.9) rotate(${f1(Math.max(-75, Math.min(75, w)))})" d="M0 -2.1L1.9 .6H.7V2H-.7V.6H-1.9Z" fill="${ORG}" stroke="${INK}" stroke-width=".4" stroke-linejoin="round"/>` : `<path d="M0 -4.7v3.4M-1.7 -3h3.4" stroke="${ORG}" stroke-width=".9" stroke-linecap="round"/>`)
      + `<text transform="translate(0 2.5)${flip ? " scale(-1 1)" : ""}" text-anchor="middle" font-size="4" font-weight="800" fill="${bad ? KIT.stop : INK}">${metres(dist)}</text>`) + `<circle cx="0" cy="5.2" r=".9" fill="${INK}"/></g>`;
  function beacon(c, u, n, shows = {}) {
    const s = cross(u, n), ps = corners(c, mul(s, 2.9), mul(u, 5.6), mul(n, 0.5));
    return [soft(ps, 1.9, KIT.shell, { z: 5, key: "beacon", caps: [[add(c, mul(u, -3.5)), add(c, mul(u, 3.5)), 4.6]], more(cam) {
      if (dot(n, cam.C) < 0.08) return ""; const o = cam.p(add(c, mul(n, 2.4))), x = cam.p(s), y = cam.p(mul(u, -1)); return screenSvg([...x, ...y, ...o], shows, x[0] * y[1] - x[1] * y[0] < 0);
    } })];
  }
  function beaconNote(cam, from, [dx, dy], shows, k = 5) {
    const [x, y] = cam.p(from), X = x + dx, Y = y + dy;
    return line2([[x, y], [X, Y]], "#fff", 4.4) + line2([[x, y], [X, Y]], INK, 1.8, 'stroke-dasharray="1 5"') + `<rect x="${f1(X - 4.9 * k)}" y="${f1(Y - 7.4 * k)}" width="${f1(9.8 * k)}" height="${f1(14.8 * k)}" rx="${f1(2.2 * k)}" fill="${KIT.shell}" stroke="${INK}" stroke-width="2"/>` + screenSvg([k, 0, 0, k, X, Y], shows);
  }

  function probeRod(tip, u, long, out) {
    const parts = [], from = Math.max(0, out), at = (s) => add(tip, mul(u, s));
    for (let i = Math.floor(from / 40); i * 40 < long; i++) { const a = Math.max(from, i * 40), b = Math.min(long, i * 40 + 40); if (b - a > 1) parts.push(...stick(at(a), at(b), 2.2, i % 2 ? ORG : KIT.tin, 2, 2.95, "probe")); }
    if (from > 0) parts.push({ floor: true, draw: (cam) => { const [p, q] = [cam.p(at(from)), cam.p(tip)]; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="5" ry="${f1(1.5 + 3.5 * cam.C.y)}" fill="#a9c9ee"/>` + line2([p, q], "#fff", 4.6, 'opacity=".8"') + line2([p, q], SNOW.deep, 2.4, 'stroke-dasharray="6 4"') + `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.6" fill="${SNOW.deep}"/>`; } });
    return parts;
  }
  const probeIn = (on, { a, c, deep = 110, long = 240 }) => probeRod(on.at(a, c, -deep), on.sl.N, long, deep);

  const SHOVEL = { long: 90, neck: 64, low: 42 };
  function shovel(top, u, face, load = 0) {
    const n = flat(face, u), s = cross(u, n), P = (l, w, h = 0) => add(top, add(add(mul(u, l), mul(s, w)), mul(n, h))), { neck, long } = SHOVEL;
    const ring = [[neck - 3, 3.4], [neck + 2, 9.6], [neck + 8, 11], [long - 5, 10], [long, 6.5]], rim = [...ring.map(([l, w]) => P(l, w, 1.6)), ...[...ring].reverse().map(([l, w]) => P(l, -w, 1.6))];
    return [{ z: 2.9, key: "shovel", limb: "shovel", caps: [[P(neck + 5, 0), P(long - 6, 0), 9]], draw: (cam) => { const see = dot(n, cam.C) > 0; return drawn(rim.map(cam.p), see ? "#8fb6e8" : "#6d93cb") + line2([P(neck + 1, 0), P(long - 7, 0)].map(cam.p), see ? "#c6dcf7" : "#a9c6ee", 2.6); } },
      ...(load > 0.02 ? [{ z: 2.92, key: "load", limb: "load", over: dot(n, UP) > 0 ? "shovel" : undefined, caps: [[P(neck + 6, 0, 4), P(long - 8, 0, 4), 7 * load]], draw: (cam) => lumpSvg(cam.p(P(77, 0, 5)), 10 * load, 3) }] : []),
      ...stick(P(0, 0), P(neck + 4, 0), 3, KIT.tin, 4, 2.95, "shovel"), ...stick(P(0, -5.6), P(0, 5.6), 3.6, ORG, 1, 2.96, "shovel")];
  }

  function packParts(c, u, n, s, { tone = KIT.shell, open = 0, handle = 1, bag = 0, z = 2.1 } = {}) {
    const at = (x, y, w) => add(c, add(add(mul(s, x), mul(u, y)), mul(n, w))), tall = 16.5, out = [], k = open * 125 * deg, spine = (x) => [at(x, 4 - tall, 0), at(x, tall - 4, 0), 9.5];
    if (handle) { const b = at(6.5, tall + 21, -1); out.push(...stick(at(6.5, tall - 4, -1), b, 3, KIT.tin, 1, z - 0.05, "handle"), ...stick(add(b, mul(s, -5)), add(b, mul(s, 5)), 3.6, ORG, 1, z - 0.04, "handle")); }
    out.push(soft(corners(c, mul(s, 8), mul(u, tall - 5), mul(n, 3.4)), 5, tone, { z, key: "pack", caps: [spine(-3), spine(3)], more: (cam) => (dot(n, cam.C) < 0.06 ? "" : drawn([[-7.5, -2], [7.5, -2], [8, -12], [5.5, -15], [-5.5, -15], [-8, -12]].map(([x, y]) => cam.p(at(x, y, 8.4))), "rgba(255,255,255,.28)", 1.3)) }));
    if (open > 0.3) out.push({ z: z + 0.02, key: "pack", over: "pack", caps: [[at(-6, tall, 0), at(6, tall, 0), 3]], draw: (cam) => (dot(u, cam.C) < 0.02 ? "" : drawn([[-8, -4], [8, -4], [8, 5], [-8, 5]].map(([x, w]) => cam.p(at(x, tall + 1, w))), KIT.dark, 1.6)) });
    const lid = [-7, 7].flatMap((x) => [[0, 1], [0, 7], [3, 1], [3, 7]].map(([y, w]) => at(x, tall + y * Math.cos(k) + w * Math.sin(k), w * Math.cos(k) - y * Math.sin(k) - 4)));
    out.push(soft(lid, 3.4, ORG, { z: z + 0.04, key: "lid", caps: [[lv(lid[0], lid[1], 0.5), lv(lid[4], lid[5], 0.5), 5]], over: open < 0.3 ? "pack" : undefined }));
    if (bag > 0.02) {
      const q = ease(clamp01(bag)), ball = (x, y, w) => at(x * q, tall + (y + 4) * q, w * q);
      for (const g of [-1, 1]) out.push(soft([ball(g * 27, 14, 0), ball(g * 29, 9, -20)], 12 * q, KIT.bag, { z: z + 0.01, key: "bag" }));
      out.push(soft([ball(-20, 17, 3), ball(20, 17, 3)], 16 * q, KIT.bag, { z: z - 0.1, key: "bag", more: (cam) => line2([-14, 0, 14].map((x) => cam.p(ball(x, x ? 27 : 28.5, 9))), "#ffb0a8", 3 * q) }));
    }
    return out;
  }
  function packOnBack(P, given, own, t = 0) {
    const spec = Object.fromEntries(Object.entries(given).map(([k, v]) => [k, typeof v === "function" ? v(t) : v]));
    const T = P.T || norm(sub(P.sc, P.pel)), s = norm(sub(P.R.sh, P.L.sh)), front = cross(T, s), at = (x, f, y) => add(P.sc, add(add(mul(s, x), mul(front, f)), mul(T, y)));
    const straps = { z: 2.05, key: "straps", over: "torso", caps: [-1, 1].map((g) => [at(g * 8, 9, 0), at(g * 9, 7, -22), 2]), draw: (cam) => (dot(front, cam.C) < 0.04 ? "" : [-1, 1].map((g) => { const ps = [[7.5, 1, 6.5], [8, 8.4, 1.5], [8.4, 10, -10], [9.6, 7.5, -23]].map(([x, f, y]) => cam.p(at(g * x, f, y))); return line2(ps, INK, 5.4) + line2(ps, spec.tone || KIT.shell, 2.8); }).join("")) };
    return [...packParts(add(lv(P.pel, P.sc, 0.64), mul(front, -17.2)), T, mul(front, -1), s, spec), straps].map(own);
  }
  const packOn = (on, { a, c, turn: w = 0, ...spec }) => { const f = on.sl.dir(w), n = norm(V(f.x, 0, f.z)); return packParts(add(on.at(a, c, 0), mul(UP, 17)), norm(add(UP, mul(n, -0.12))), n, cross(UP, n), { handle: 0, z: 0.5, ...spec }); };

  const mound = (on, a, c, r, h = 5) => ({ z: 0.1, key: "mound", caps: [[on.at(a + 1, c, 1), on.at(a + 2, c, 1), 3]], lift: 9, draw: (cam) => drawn(hull2([...ringOf(14, (w) => cam.p(on.at(a + r * 0.9 * Math.cos(w), c + 1.3 * r * Math.sin(w), 0))), ...ringOf(10, (w) => cam.p(on.at(a + r * 0.3 * Math.cos(w), c + 0.7 * r * Math.sin(w), h)))]), "#fff", 1.5, "#9fbfe8") });
  const noEntry = (c, along, r = 17) => ({ z: 0.1, key: "sign", lift: 6, caps: [[c, c, r]], draw: (cam) => { const at = (x, y) => cam.p(add(c, add(mul(along, x * r), mul(UP, y * r)))), ring = (k) => ringOf(28, (w) => at(k * Math.cos(w), k * Math.sin(w))); return drawn(ring(1), "#fff") + drawn(ring(0.86), KIT.stop, 0.5, KIT.stop) + drawn([[-0.62, 0.2], [0.62, 0.2], [0.62, -0.2], [-0.62, -0.2]].map((p) => at(...p)), "#fff", 1, "#fff"); } });
  function closedOff(on, { from, to, high = 92 }) {
    const spot = (k) => [lerp(from[0], to[0], k), lerp(from[1], to[1], k)], P = (k, h) => add(on.at(...spot(k), 0), mul(UP, h)), along = flat(sub(P(1, 0), P(0, 0)), UP), sag = (k) => high - 6 - 9 * Math.sin(2 * Math.PI * (k % 0.5)), parts = [], n = 12;
    for (const k of [0, 0.5, 1]) parts.push(...stick(P(k, 0), P(k, k === 0.5 ? 62 : high + 10), 4, ORG, 3, 0, "pole"), mound(on, ...spot(k), 9, 4));
    for (let i = 0; i < n; i++) { const a = P(i / n, sag(i / n)), b = P((i + 1) / n, sag((i + 1) / n)); parts.push({ z: 0.02, key: "rope", caps: [[a, b, 2]], draw: (cam) => line2([a, b].map(cam.p), INK, 3.6) + line2([a, b].map(cam.p), KIT.rope, 1.8) }); }
    for (const k of [0.1, 0.24, 0.76, 0.9]) { const o = P(k, sag(k)), q = [add(o, mul(along, -6)), add(o, mul(along, 6)), add(o, mul(UP, -14))]; parts.push({ z: 0.03, key: "flag", caps: [[o, add(o, mul(UP, -8)), 5]], draw: (cam) => drawn(q.map(cam.p), ORG, 1.5) }); }
    return [...parts, noEntry(P(0.5, 80), along)];
  }

  const LYING = [[12, 1], [9, 7], [4, 11], [-2, 11], [-8, 9], [-13, 11], [-19, 14], [-22, 20], [-15, 20], [-9, 19], [-4, 23], [-7, 28], [-13, 29], [-25, 30], [-31, 31], [-35, 26], [-33, 20], [-30, 14], [-36, 11], [-48, 10], [-59, 8], [-65, 12], [-75, 19], [-86, 27], [-91, 29], [-97, 27], [-108, 22], [-119, 18], [-125, 16], [-131, 18], [-136, 22], [-141, 19], [-139, 13], [-135, 8], [-131, 3], [-119, 5], [-108, 9], [-97, 14], [-86, 8], [-75, 1], [-87, -1], [-100, -2], [-113, -6], [-125, -8], [-138, -11], [-144, -8], [-148, -3], [-154, -5], [-154, -11], [-150, -16], [-147, -21], [-142, -24], [-135, -23], [-123, -20], [-110, -17], [-98, -17], [-85, -16], [-72, -14], [-59, -12], [-47, -10], [-35, -9], [-38, -14], [-44, -18], [-44, -24], [-39, -27], [-27, -32], [-21, -34], [-16, -32], [-18, -26], [-24, -24], [-30, -21], [-26, -17], [-21, -13], [-16, -9], [-12, -4], [-8, -9], [-2, -11], [4, -11], [9, -7], [11, -1]];
  function buriedOne(on, { a, c, turn: w = 180, deep = 90, tone = "red", see = 1 }) {
    const f = on.sl.dir(w), s = cross(on.sl.N, f), P = (x, y, d = deep) => add(on.at(a, c, -d), add(mul(f, x + 62), mul(s, y))), T = TINTS[tone], ghost = (ps, fill, op, lw) => `<path d="${path2(ps)}" fill="${fill}" fill-opacity="${op}" stroke="${SNOW.deep}" stroke-width="${lw}" stroke-dasharray="6 4" stroke-linejoin="round" stroke-linecap="round"/>`;
    const ring = (d) => ringOf(30, (q) => P(-70 + (96 + 5 * Math.sin(3 * q)) * Math.cos(q), (52 + 4 * Math.sin(4 * q + 1)) * Math.sin(q), d));
    return [{ floor: true, draw: (cam) => { const top = ring(0).map(cam.p), low = ring(deep).map(cam.p); return `<g opacity="${see.toFixed(2)}"><path d="${path2(hull2([...top, ...low]))}" fill="#9fc3f0" opacity=".3"/><path d="${path2(low)}" fill="#8fb4e6" opacity=".35"/>` + line2([...top, top[0]], "#5f8fd0", 1.5, 'stroke-dasharray="2 5"')
      + ghost(LYING.map(([x, y]) => cam.p(P(x, y))), "#a9b2f5", 0.5, 2.2) + ghost(ringOf(20, (q) => cam.p(P(11 * Math.cos(q), 11 * Math.sin(q)))), T[LIME], 0.85, 2) + drawn([[6, -8], [10.5, -3], [10.5, 3], [6, 8], [3, 6], [4.5, 0], [3, -6]].map(([x, y]) => cam.p(P(x, y))), LENS, 1.2, SNOW.deep) + "</g>"; } }];
  }

  const pitFloor = ({ k = 1, deep = 90, long = 190 }, x) => { const g = ease(clamp01(k)), L = long * lerp(0.35, 1, g); return x < 0 || x > L ? 0 : deep * g * (1 - clamp01((x - L * 0.16) / (L * 0.84)) ** 1.25); };
  function pitOf(on, { a, c, turn: w = 0, k = 1, deep = 90, long = 190, wide: span = 130, end = 20 }) {
    if (k <= 0.01) return []; const g = ease(clamp01(k)), d = on.sl.dir(w), s = cross(on.sl.N, d), L = long * lerp(0.35, 1, g), D2 = deep * g, near = end * lerp(0.6, 1, g), far = (span / 2) * lerp(0.45, 1, g), P = (x, y, h = 0) => add(on.at(a, c, 0), add(add(mul(d, x), mul(s, y)), mul(on.sl.N, h)));
    const edge = (x, sg) => lerp(near, far, x / L) * sg + 3.5 * Math.sin(x * 0.09 + sg), xs = [...Array(9)].map((_, i) => (i / 8) * L), back = [...xs].reverse(), floorAt = (x) => -D2 * (1 - clamp01((x - L * 0.16) / (L * 0.84)) ** 1.25), inn = (x, sg) => P(x, edge(x, sg) * lerp(0.62, 0.95, x / L), floorAt(x)), rim = [...xs.map((x) => P(x, edge(x, 1))), ...back.map((x) => P(x, edge(x, -1)))];
    const heaps = [...Array(Math.round(3 + 9 * g))].map((_, i) => { const sg = i % 2 ? 1 : -1, x = L * (0.5 + 0.08 * i) + 14 * hash(i * 3.1), r = (9 + 9 * hash(i + 2)) * lerp(0.5, 1, g); return { r, p: P(x, sg * (Math.abs(edge(Math.min(L, x), sg)) + 20 + 12 * hash(i * 7.7)), r * 0.4) }; });
    return [{ floor: true, draw(cam) {
      const top = path2(rim.map(cam.p)), id = "pit-" + textHash(top), quad = (ps, fill) => drawn(ps.map(cam.p), fill, 0.8, fill); let s2 = quad([...xs.map((x) => inn(x, 1)), ...back.map((x) => inn(x, -1))], "#dbe8f8");
      for (const sg of [1, -1]) if (dot(mul(s, -sg), cam.C) > -0.25) s2 += quad([...xs.map((x) => P(x, edge(x, sg))), ...back.map((x) => inn(x, sg))], sg > 0 ? "#a9c6ec" : "#b9d1f0");
      if (dot(d, cam.C) > -0.25) s2 += quad([P(0, edge(0, 1)), P(0, edge(0, -1)), inn(0, -1), inn(0, 1)], "#8fb1e0");
      return `<path d="${top}" fill="#a9c6ec"/><clipPath id="${id}"><path d="${top}"/></clipPath><g clip-path="url(#${id})">${s2}</g><path d="${top}" fill="none" stroke="${SNOW.deep}" stroke-width="2" stroke-linejoin="round"/>` + heaps.sort((p, q) => cam.d(p.p) - cam.d(q.p)).map((q, i) => lumpSvg(cam.p(q.p), q.r, i)).join("");
    } }];
  }

  function breakOff(on, { a, from, to, start = from, k = 1, slid = 0, deep = 34, below = 420 }) {
    if (k <= 0) return [];
    const zig = (c) => { const i = Math.floor(c / 26), h = (n) => (hash(n * 5.3 + 2) - 0.5) * 26, m = (c - from) / (to - from); return a - 30 * 4 * m * (1 - m) + lerp(h(i), h(i + 1), c / 26 - i); }, [lo, hi] = [lerp(start, from, clamp01(k)), lerp(start, to, clamp01(k))], sl = on.sl, [a1, a2, c1, c2] = on.box, S = on.at, line = (ps) => ps.map(([x, z]) => S(x, z, 0));
    const cs = [lo]; for (let i = Math.floor(lo / 26) + 1; i * 26 < hi; i++) cs.push(i * 26); cs.push(hi); const top = cs.map((c) => [zig(c), c]).filter(([x, z]) => x > a1 && x < a2 && z > c1 && z < c2);
    return [{ floor: true, draw(cam) {
      if (top.length < 2) return ""; let s = ""; const wall = (ps, fill) => drawn(ps.map(cam.p), fill, 0.8, fill), cut = (ps) => line2(line(ps).map(cam.p), "#fff", 5.4) + line2(line(ps).map(cam.p), SNOW.deep, 3);
      if (slid > 1 && k >= 1) {
        const low = top.map(([x, z]) => [Math.min(x + slid, a2), z]), under = (ps, more = 0) => ps.map(([x, z]) => S(x + more, z, -deep)), open = path2(line([...top, ...[...low].reverse()]).map(cam.p)), id = "slab-" + textHash(open), back = [...top].reverse(), ends = [[top[0], 1], [top[top.length - 1], -1]];
        let inn = wall([...under(top), ...under([...low].reverse(), deep * 2)], "#c4d9f4"); for (let i = 0; i < 12; i++) { const z = lerp(top[0][1], top[top.length - 1][1], hash(i * 3.3)), x = zig(z) + 24 + (slid + 20) * hash(i * 9.1); inn += line2([S(x, z, -deep), S(x + 26, z + 3, -deep)].map(cam.p), "#a5c3ea", 1.5); }
        if (dot(sl.A, cam.C) > -0.2) inn += wall([...line(top), ...under(back)], "#86a9dc") + [[0.8, "#5f86c4"], [0.4, "#a3c0ea"]].map(([q, col]) => line2(top.map(([x, z]) => cam.p(S(x, z, -deep * q))), col, 1.6)).join(""); else inn += wall([...line(low), ...under([...low].reverse())], "#9dbbe6");
        for (const [e, sg] of ends) if (sg * cam.C.z > -0.1) { const f = [Math.min(e[0] + slid, a2), e[1]]; inn += wall([...line([e, f]), ...under([f, e])], "#94b3e0"); }
        s += `<clipPath id="${id}"><path d="${open}"/></clipPath><g clip-path="url(#${id})"><path d="${open}" fill="#c4d9f4"/>${inn}</g><path d="${open}" fill="none" stroke="${SNOW.deep}" stroke-width="1.8" stroke-linejoin="round"/>`;
        const more = clamp01(slid / 90), inside = ([x, z]) => x > a1 && x < a2 && z > c1 && z < c2; let d = "";
        for (let r = 1; r * 62 < below; r++) for (let i = Math.ceil((from + 20) / 30); (i + 1) * 30 < to - 20; i++) { const P = (n, q) => [a + slid + q * 62 + 20 * (hash(n * 3.7 + q * 11) - 0.5), n * 30 + 9 * (hash(n + q * 7) - 0.5)], [u, v, w] = [P(i, r), P(i + 1, r), P(i, r + 1)]; if (hash(i * 1.3 + r * 5) > 0.28 && [u, v].every(inside)) d += path2(line([u, v]).map(cam.p), false); if (hash(i * 2.1 + r * 9) > 0.55 && (r + 1) * 62 < below && [u, w].every(inside)) d += path2(line([u, w]).map(cam.p), false); }
        s += `<path d="${d}" fill="none" stroke="#5f86c4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.85 * more).toFixed(2)}"/>`;
        for (const [e] of ends) { const x1 = Math.min(a2, e[0] + below), q = [0, 1, 2, 3, 4, 5, 6].map((i) => [lerp(Math.min(e[0] + slid, x1), x1, i / 6), e[1] + (i % 2 ? 5 : -3)]).filter(inside); if (q.length > 1) s += line2(line(q).map(cam.p), "#5f86c4", 2, 'stroke-dasharray="9 5"'); }
      }
      return s + cut(top);
    } }];
  }

  function waves(cam, n, [a1, a2, c1, c2], S, ok) {
    let d = ""; for (let i = Math.floor(a1 / 62); i <= a2 / 62; i++) for (let j = Math.floor(c1 / 118); j <= c2 / 118; j++) { const k = i * 131 + j * 17, a = (i + hash(k)) * 62, c = (j + hash(k + 5)) * 118, r = 16 + 22 * hash(k + 9); if (ok(a, c, r)) d += `M${S(a, c - r).map(f1).join(" ")}Q${S(a - 9, c, 2).map(f1).join(" ")} ${S(a + 5, c + r).map(f1).join(" ")}`; }
    return `<path d="${d}" stroke="#bcd4f0" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="${(0.7 * clamp01(dot(n, cam.C) * 3.2) + 0.2).toFixed(2)}"/>`;
  }
  const rough = (q, w) => 1 + 0.09 * Math.sin(2 * w + q.i * 1.9) + 0.06 * Math.sin(3 * w + 1 + q.i) + 0.045 * Math.sin(7 * w + 2 * q.i) + 0.035 * Math.sin(12 * w + 5 * q.i) + 0.02 * Math.sin(19 * w + q.i);
  function debris(list = [], clear = []) {
    const all = list.map((q, n) => ({ ra: 180, rc: 200, h: 13, i: n + 1, ...q })), out = (q, a, c) => { const x = (a - q.a) / q.ra, y = (c - q.c) / q.rc; return Math.hypot(x, y) / rough(q, Math.atan2(y, x)); };
    const at = (a, c) => Math.max(0, ...all.map((q) => q.h * ease(clamp01(((1 - out(q, a, c)) * Math.min(q.ra, q.rc)) / q.h)))), kept = new WeakMap();
    const over = (q, da, dc, f) => { for (let i = Math.floor((q.a - q.ra * 1.2) / da); i <= (q.a + q.ra * 1.2) / da; i++) for (let j = Math.floor((q.c - q.rc * 1.2) / dc); j <= (q.c + q.rc * 1.2) / dc; j++) { const k = i * 131 + j * 17 + q.i * 7; f(k, (i + hash(k)) * da, (j + hash(k + 5)) * dc); } };
    const blocksOf = (run) => {
      if (kept.has(run)) return kept.get(run); const free = [...clear, ...troddenBy(run)], found = [];
      for (const q of all) over(q, 46, 50, (k, a, c) => { const e = out(q, a, c), r = 7 + 13 * hash(k + 9) ** 2; if (e < 0.97 && hash(k + 3) < (e > 0.72 ? 0.85 : 0.5) && !free.some(([x, z, f]) => Math.hypot(a - x, c - z) < f + r * 1.2)) found.push({ a, c, r, k, h: at(a, c) }); });
      kept.set(run, found); return found;
    };
    return {
      at, hard: (a, c) => at(a, c) > 2,
      under(cam, run, eye) {
        const sl = run.sl, box = sliceOf(run, eye, 2), [a1, a2, c1, c2] = box, S = (a, c, h = 0) => cam.p(sl.at(a, c, h)), inside = (a, c, m) => a > a1 + m && a < a2 - m && c > c1 + m && c < c2 - m;
        let s = drawn([S(a1, c1), S(a2, c1), S(a2, c2), S(a1, c2)], "#fbfdff", 0.5, "#fbfdff") + waves(cam, sl.N, box, S, (a, c, r) => inside(a, c, r + 4) && !at(a, c));
        for (const q of all) {
          const ring = (k) => ringOf(84, (w) => { const r = rough(q, w) - (k * q.h) / Math.min(q.ra, q.rc); return [q.a + q.ra * r * Math.cos(w), q.c + q.rc * r * Math.sin(w)]; }), foot = ring(0), top = ring(1), [f2, t2] = [foot, top].map((r) => within(r, box)); if (f2.length < 3 || t2.length < 3) continue;
          s += drawn(f2.map((p) => S(...p)), "#b9d1f0", 2.6, SNOW.deep); let side = "", shade = "", lit = "";
          for (let i = 0; i < 84; i++) { const j = (i + 1) % 84, ps = [foot[i], foot[j], top[j], top[i]]; if (ps.every((p) => inside(...p, 0))) side += path2(ps.map((p, n) => S(...p, n > 1 ? q.h : 0))); }
          s += `<path d="${side}" fill="#b9d1f0" stroke="#b9d1f0" stroke-width=".8" stroke-linejoin="round"/>` + drawn(t2.map((p) => S(...p, q.h)), "#eaf2fc", 1.5, "#6f95cd");
          over(q, 27, 30, (k, a, c) => { const r = 3.5 + 6 * hash(k + 8); if (hash(k + 2) < 0.3 || out(q, a, c) > 0.9 || !inside(a, c, 12)) return; const P = (m, h) => ringOf(6, (w) => { const z = r * m * (1 + 0.22 * Math.sin(w * 2 + k)); return S(a + z * Math.cos(w), c + 1.2 * z * Math.sin(w), q.h + h); }); shade += path2(hull2([...P(1, 0), ...P(0.7, r * 0.55)])); lit += path2(P(0.72, r * 0.55)); });
          s += `<path d="${shade}" fill="#a9c6ec" stroke="#7fa3d8" stroke-width="1.1" stroke-linejoin="round"/><path d="${lit}" fill="#fff"/>`;
        }
        return s;
      },
      parts(cam, run, eye) { const [a1, a2, c1, c2] = sliceOf(run, eye, 18); return blocksOf(run).filter((q) => q.a - q.r > a1 && q.a + q.r < a2 && q.c - q.r > c1 && q.c + q.r < c2).map((q) => block(run.sl, q)); },
    };
  }
  function block(sl, { a, c, r, k, h }) {
    const n = 5 + Math.round(hash(k + 1)), tall = r * (0.45 + 0.65 * hash(k + 2)), small = 0.5 + 0.34 * hash(k + 21), low = [...Array(n)].map((_, i) => { const w = hash(k + 6) * 6 + ((i + 0.35 * hash(k + i)) / n) * 2 * Math.PI, q = r * (0.85 + 0.3 * hash(k + 3 * i)); return [a + q * Math.cos(w), c + q * Math.sin(w)]; }), sx = (hash(k + 11) - 0.5) * r * 0.8, sz = (hash(k + 12) - 0.5) * r * 0.8;
    const pts = [...low.map(([x, z]) => sl.at(x, z, h - 1.5)), ...low.map(([x, z], i) => sl.at(lerp(a, x, small) + sx, lerp(c, z, small) + sz, h + tall * (1 + (0.5 * ((x - a) * sx + (z - c) * sz)) / (r * r))))], faces = [...low.map((_, i) => [i, n + i, n + ((i + 1) % n), (i + 1) % n]), low.map((_, i) => 2 * n - 1 - i)], m = mul(pts.reduce(add), 1 / pts.length);
    const planes = faces.map((f) => { const q = norm(cross(sub(pts[f[1]], pts[f[0]]), sub(pts[f[2]], pts[f[0]]))), o = dot(q, sub(pts[f[0]], m)) < 0 ? mul(q, -1) : q; return { n: o, k: Math.max(...f.map((j) => dot(o, pts[j]))) }; }), tone = (q) => { const g = clamp01(0.24 - 0.75 * dot(q, SUN)), mix = (x) => Math.round(lerp(x, 255, g)); return `rgb(${mix(140)},${mix(172)},${mix(220)})`; };
    return { z: 0, key: "block", pts, planes, draw: (cam) => drawn(hull2(pts.map(cam.p)), SNOW.side, 2.6, "#3f62a0") + faces.map((f, i) => (dot(planes[i].n, cam.C) <= 1e-3 ? "" : drawn(f.map((j) => cam.p(pts[j])), tone(planes[i].n), 0.9, "#7fa3d8"))).join("") };
  }

  const TOOLS = {
    beacon: (h, sl, high) => ({ at(t, { F }, hands) {
      const n = norm(add(mul(UP, 0.86), mul(F, -0.5))), u = flat(F, n), c = add(hands[h.hand || "R"], add(mul(u, 6.5), mul(n, 2.6))); let shows = h.shows ? h.shows(t) : {};
      if (h.finds) { const [a, z, deep] = h.finds, d = sub(sl.at(a, z, high(a, z) - deep), c); shows = { dist: len(d) / 100, turn: Math.atan2(dot(d, cross(F, UP)), dot(d, F)) / deg }; }
      return { c, u, n, shows, parts: () => beacon(c, u, n, shows) };
    } }),
    probe(h, sl, high) {
      const TOP = 124, AIR = 7, first = h.at || h.plunges[0].at, slow = h.slow || 1, keys = [[0, -AIR, TOP, ...first]]; let spot = first, t0 = 0; const put = (t, d, g) => { const s = t0 + (t - t0) * slow; if (s > keys[keys.length - 1][0] + 1e-6) keys.push([s, d, g, ...spot]); };
      for (const p of h.plunges || []) {
        spot = p.at || first; t0 = p.t; const all = p.deep + AIR, n = Math.ceil(all / 37), one = all / n; let t = p.t, d = -AIR; put(t, d, TOP);
        for (let i = 0; i < n; i++) { put((t += 0.42), (d += one), TOP - one); if (i < n - 1) put((t += 0.3), d, TOP); } if (p.stay) { put(t + 0.35, d, TOP - one + 24); continue; }
        const m = Math.ceil(all / 45.5), up = all / m; put((t += 0.25), d, TOP - up); for (let i = 0; i < m; i++) { put((t += 0.34), (d -= up), TOP); if (i < m - 1) put((t += 0.24), d, TOP - up); } put(t + 0.3, -AIR, TOP);
      }
      const end = keys[keys.length - 1][0] || 1, [deep, grip, pa, pc] = [1, 2, 3, 4].map((i) => track(keys.map((k) => [k[0], k[i]]), end, false)), top = h.hand === "L" ? "L" : "R";
      return { at(t) { const d = deep(t), g = grip(t), [a, c] = [pa(t), pc(t)], on = (x) => sl.at(a, c, high(a, c) + x); return { [top]: on(g), [top === "R" ? "L" : "R"]: on(g - 23), deep: d, shaft: [on(0), sl.N], parts: () => probeRod(on(-d), sl.N, h.long || 240, d) }; } };
    },
    shovel(h) {
      const beat = h.beat || 2.2, sg = h.side === "L" ? -1 : 1, KEYS = [[0, 18, 8, 76, 58, -18, -70, 8, 0], [0.17, 24, 6, 69, 58, -18, -70, 4, 7], [0.34, 20, 4, 78, 46, -38, -62, -10, 2], [0.52, 24, 0, 82, 0, -64, -50, -34, -4], [0.64, 26, -4, 84, -46, -60, -38, -52, -8], [0.82, 19, 1, 86, 18, -58, -44, -22, -4]], f = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => track(KEYS.map((k) => [k[0], k[i]]), 1, true));
      const pose = (u) => { const [p, q, y, x, z, v, tw, ln] = f.map((g) => g(u)); return { top: [p, sg * q, y], way: [x, sg * z, v], twist: sg * tw, lean: ln }; };
      return { at(t, { W, dir, F, Lf }) {
        const s = (t - (h.from || 0)) / beat, u = s - Math.floor(s), q = pose(u), top = W(q.top), way = dir(q.way), load = clamp01((u - 0.16) / 0.14) * (1 - clamp01((u - 0.6) / 0.05)), fly = [], [up, low] = sg > 0 ? ["L", "R"] : ["R", "L"];
        for (const n of [Math.floor(s), Math.floor(s) - 1]) { const age = (s - n - 0.61) * beat, o = pose(0.61); if (n < 0 || age < 0 || age > 0.9) continue;
          for (let i = 0; i < 9; i++) { const g = n * 13 + i, v = add(add(mul(F, -150 - 130 * hash(g)), mul(Lf, -sg * (10 + 50 * hash(g + 3)))), mul(UP, 90 + 90 * hash(g + 5))); fly.push({ p: add(add(add(W(o.top), mul(dir(o.way), SHOVEL.long - 12)), mul(v, age)), V(0, -0.5 * G * age * age, 0)), r: 2.6 + 3.4 * hash(g + 7), g }); } }
        return { [up]: top, [low]: add(top, mul(way, SHOVEL.low)), shaft: [top, way], more: { twist: q.twist, lean: q.lean }, parts: (sl, high) => [...shovel(top, way, norm(add(UP, mul(F, u > 0.45 && u < 0.72 ? -0.4 : 0.35))), load), ...fly.filter(({ p }) => sl.high(p) > high(dot(p, sl.A), p.z)).map(({ p, r, g }) => ({ z: 0.2, key: "fly", caps: [[p, p, r]], draw: (cam) => lumpSvg(cam.p(p), r, g) }))] };
      } };
    },
  };

  const CROWDS = new WeakMap(), crowdOf = (run) => { if (!CROWDS.has(run)) CROWDS.set(run, (run.x.company || []).map((w) => walker(run.sl, w, run.T, run.x.land))); return CROWDS.get(run); };
  function troddenBy(run) {
    const out = [], on = (r, n, far) => { for (let i = 0; i <= n; i++) out.push([...r.where((i / n) * run.T), far]); };
    for (const w of [...crowdOf(run), ...(run.x.walks ? [run.x.walks] : [])]) {
      on(w, 24, 40); for (const p of w.prints) out.push([p.a, p.c, 24]);
      for (const h of w.who.hold || []) { for (const q of [h.at, ...(h.plunges || []).map((p) => p.at)]) if (q) out.push([...q, 16]); if (h.what === "shovel") { const { a, c, psi } = w.at(h.from || 0).o, x = Math.cos(psi * deg), y = Math.sin(psi * deg); for (const [p, q] of [[40, 0], [70, 0], [10, 60], [-30, 60]]) out.push([a + p * x - q * y, c + p * y + q * x, 20]); } }
    }
    for (const r of [...(run.x.walks ? [] : [run]), ...run.mates]) on(r, 40, 70); return out;
  }
  function bodyParts(run, S, who, tag, deep) {
    const { P } = S, sl = run.sl, name = (k) => (k ? `${k}·${tag}` : undefined), own = tag ? (p) => ({ ...p, key: name(p.key), limb: name(p.limb), over: name(p.over) }) : (p) => p, out = [];
    if (tag) {
      const body = riderParts(P), round = armsRound(P, body), twin = new Map();
      for (const p of body) { const sunk = deep && /boot$/.test(p.key) && sl.high(P[p.key[0]].ankle) < deep + 11, q = sunk ? bootTop(run, P[p.key[0]], p.key) : p, mine = { ...own(q), draw: (cam) => dye(who.tone, q.draw(cam)) }; twin.set(p, mine); out.push(mine); }
      out.find((p) => p.key === name("torso")).round = (cam) => { round(cam); for (const [p, q] of twin) if (/upper$/.test(p.key)) { q.over = name(p.over); q.beyond = name(p.beyond); } };
    }
    const high = (a, c) => (run.x.land ? run.x.land.at(a, c) : 0); return [...out, ...(who.pack ? packOnBack(P, who.pack, own, S.frame?.t) : []), ...(S.held || []).flatMap((h) => h.now.parts(sl, high).map((p) => (p.floor ? p : own(p))))];
  }
  const printsOf = (on, walkers, t, hard) => ({ floor: true, draw: (cam) => walkers.flatMap((w) => w.prints).filter((p) => p.from <= t && p.from > -1e8 && p.pitch < 30 && !hard(p.a, p.c) && wholeIn([p.a, p.c], on.box)).map((p) => { const d = on.sl.dir(p.turn), s = cross(d, on.sl.N), o = on.at(p.a, p.c, 0); return drawn(ringOf(14, (w) => cam.p(add(o, add(mul(d, -10 + 14 * Math.cos(w)), mul(s, (5.2 + 0.9 * Math.cos(w)) * Math.sin(w)))))), "#c9dcf5", 1, "#9dbce6"); }).join("") });
  function onSnow(run, t) { const sl = run.sl, high = (a, c) => deepOf(run) + (run.x.land ? run.x.land.at(a, c) : 0); return { sl, high, box: sliceOf(run, run.eye(t), 2), at: (a, c, h = 0) => sl.at(a, c, high(a, c) + h) }; }
  const wholeIn = ([a, c], box) => clamp01((Math.min(a - box[0], box[1] - a, c - box[2], box[3] - c) - 24) / 26), faint = (p, k) => (k === 1 ? p : { ...p, draw: (cam, v) => `<g opacity="${k.toFixed(2)}">${p.draw(cam, v)}</g>` });

  const lookAt = (keys) => { const f = [1, 2, 3].map((i) => track(keys.map((k) => [k[0], k[i] ?? 60]), 1e9, false)); return (t, _, sl) => sl.at(...f.map((g) => g(t))); };
  function cast({ me = null, others = [], things = null, land = null, look = null, ...rest }) {
    const walks = me?.keys ? me : null, kept = {};
    return {
      ...(walks && {
        corner: null, noWeight: true, plain: true, hide: ["edge", "mass", "look", "line"], without: () => (kept.deep ? ["board", "L.boot", "R.boot"] : ["board"]),
        afoot(sl, x, T) { const w = walker(sl, walks, T, x.land); x.walks = w; kept.deep = x.snow === "fresh"; return { where: w.where, at(t) { const q = w.at(t); return { ...q, b: { ...boardAt(q.sl, { a: q.o.a, c: q.o.c, psi: q.o.psi - 90, phi: 0 }), spun: true } }; } }; },
      }),
      company: others, ...(land && { land }), ...(look && { aim: lookAt(look) }),
      crowd: (run, t) => Object.fromEntries(crowdOf(run).map((w, i) => [w.who.id || i, w.at(t)])),
      props(S, run) {
        const t = S.t, on = onSnow(run, t), deep = deepOf(run), ws = crowdOf(run), now = ws.map((w) => { const q = w.at(t); return { w, q, k: wholeIn([q.o.a, q.o.c], on.box) }; }).filter((n) => n.k), lay = things ? things(S, run, on) : [];
        const shade = now.map(({ q, k }) => faint({ floor: true, draw: (cam) => shadowPath(cam, q.sl, q.P, boardAt(q.sl, q.o), deep, true) }, k)), seen = now.flatMap(({ w, q, k }) => bodyParts(run, q, w.who, `p${ws.indexOf(w)}`, deep).map((p) => faint(p, k)));
        const packs = run.mates.flatMap((m, i) => { if (!m.x.pack) return []; const q = m.at(Math.min(t, m.T)), c = q.b.c; return wholeIn([dot(c, run.sl.A), c.z], on.box) < 0.3 ? [] : packOnBack(q.P, m.x.pack, (p) => ({ ...p, key: `${p.key}·m${i}`, limb: p.limb && `${p.limb}·m${i}`, over: p.over === "torso" ? `m${i}.torso` : p.over && `${p.over}·m${i}` })); });
        const boots = walks && deep ? riderParts(S.P).filter((p) => /boot$/.test(p.key)).map((p) => ({ ...(run.sl.high(S.P[p.key[0]].ankle) < deep + 11 ? bootTop(run, S.P[p.key[0]], p.key) : p), key: p.key + "·me" })) : [];
        return [...lay.filter((p) => p.floor), printsOf(on, [...ws, ...(walks ? [run.x.walks] : [])], t, (a, c) => run.x.land?.at(a, c) > 1), ...shade, ...lay.filter((p) => !p.floor), ...seen, ...(me ? bodyParts(run, S, me, "", deep) : []), ...packs, ...boots];
      }, ...rest,
    };
  }

  const inPowder = (high) => ({ snow: "fresh", deep: { high, top: swells, way: waysOf, line: wayLine, fly: (run, t) => [...matesIn(run, t).flatMap(({ m, t: s }) => plumes(m, s)), ...plumes(run, t)], rider: riderInSnow, hides: (run, S) => depthOf(run, S.b.at(0, 0, BOARD.thick)) > 0 }, eye: high + 60 });
  const POWDER = { top: "#fdfeff", wave: "#e6f1fd", bank: "#cfe1f6", wall: "#c8ddf6", floor: "#e9f3fe", shade: "#a9c9ec", mist: "#cfe3f8" };
  const WAKE = { hz: 12, secs: 6, deep: 24, slack: 8 };
  const openAt = (v) => { const k = clamp01((v - 40) / 180); return k * k * (3 - 2 * k); };
  const depthOf = (run, v) => run.x.deep.high - run.sl.high(v);
  const inside2 = (r, [a, c]) => { let odd = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [x, y] = r[i], [u, w] = r[j]; if (w > c !== y > c && a < ((u - x) * (c - y)) / (w - y) + x) odd = !odd; } return odd; };

  const WAKES = new WeakMap();
  function wakeAt(run, s) {
    const { b, o, off } = run.boardOnly(s), slip = (o.go - o.psi) * deg, g = o.go * deg, [a, c] = flatOf(run, b.c);
    const d = off ? 0 : Math.max(0, Math.min(WAKE.deep, depthOf(run, b.at(-BOARD.foot, 0, 0)))) * openAt(o.v);
    const w = (BOARD.waist * Math.abs(Math.cos(slip)) + 40 * Math.abs(Math.sin(slip)) + WAKE.slack) * clamp01(d / 6), side = (k) => [a - k * w * Math.sin(g), c + k * w * Math.cos(g)];
    return { l: side(1), r: side(-1), fl: side(0.62), fr: side(-0.62), m: [a, c], d, edge: Math.abs(o.phi) < 3 ? 0 : Math.sign(o.phi) };
  }
  function wakeOf(run, t) {
    if (!WAKES.has(run)) WAKES.set(run, new Map());
    const kept = WAKES.get(run), at = (i) => { if (!kept.has(i)) { if (kept.size > 3000) kept.clear(); kept.set(i, wakeAt(run, i / WAKE.hz)); } return kept.get(i); };
    const { b, o } = run.boardOnly(t), ahead = Math.min(0, depthOf(run, b.c) / Math.max(0.02, dot(b.f, run.sl.N))), till = t + Math.max(-0.5, ahead / Math.max(60, o.v)), from = run.loop ? t - WAKE.secs : Math.max(0, t - WAKE.secs), out = [];
    for (let i = Math.ceil(from * WAKE.hz); i / WAKE.hz < till - 0.01; i++) out.push(at(i));
    if (till >= from) out.push(wakeAt(run, till));
    return out;
  }
  function holeOf(run, t) {
    const { b, o, off } = run.boardOnly(t), k = off ? 0 : openAt(o.v); if (k < 0.06) return null;
    const ps = [], fs = []; for (const s of RIM) for (const q of [-1, 1]) { const d = depthOf(run, b.at(s, q * halfWidth(s), rocker(s))), w = halfWidth(s) + WAKE.slack * clamp01(d / 9) * k; if (d > 0) { ps.push(flatOf(run, b.at(s, q * w, rocker(s)))); fs.push(flatOf(run, b.at(s * 0.95, q * w * 0.62, rocker(s)))); } }
    return ps.length > 5 ? { ring: hull(ps), floor: hull(fs), level: run.x.deep.high - WAKE.deep * k, open: k } : null;
  }
  function stretches(run, ps, open, box, h, cam) { let d = "", on = false; ps.forEach((p, i) => { const ok = open[i] && p[0] > box[0] && p[0] < box[1] && p[1] > box[2] && p[1] < box[3]; if (ok) { const [x, y] = cam.p(run.sl.at(p[0], p[1], h - (p[2] || 0))); d += `${on ? "L" : "M"}${f1(x)} ${f1(y)}`; } on = ok; }); return d; }
  const oneWay = (r) => (r.reduce((n, [a, c], i) => { const [x, y] = r[(i + 1) % r.length]; return n + a * y - x * c; }, 0) < 0 ? [...r].reverse() : r);
  function outlineOf(run, t, eye) {
    const box = sliceOf(run, eye, 4), list = wakeOf(run, t), open = list.map((w) => w.d > 1.5), hole = holeOf(run, t), rings = [], floors = [];
    for (let i = 0; i < list.length; ) { let j = i; if (open[i]) { while (open[j + 1]) j++; if (j > i) { const part = list.slice(i, j + 1), back = [...part].reverse(), ring = within([...part.map((w) => w.l), ...back.map((w) => w.r)], box); if (ring.length > 2) { rings.push(oneWay(ring)); floors.push(oneWay([...part.map((w) => [...w.fl, w.d]), ...back.map((w) => [...w.fr, w.d])])); } } } i = j + 1; }
    if (hole) rings.push(oneWay(hole.ring));
    return { box, list, open, hole, rings, floors };
  }
  const wayPath = (cam, run, rings) => rings.map((r) => path2(r.map(([a, c]) => cam.p(run.sl.at(a, c, run.x.deep.high))))).join("");
  function matesIn(run, t) {
    const eye = run.eye(t), p = patchOf(run); for (const m of run.mates) Object.assign(m.x, { snow: "fresh", deep: run.x.deep, patch: run.x.patch });
    return run.mates.map((m, n) => ({ m, n, t: Math.min(t, m.T), tone: Object.entries(TONES[m.x.tone] || TONES.blue) })).filter(({ m, t: s }) => { if (t < (m.x.from ?? 0) || t > (m.x.till ?? 1e9)) return false; const [a, c] = m.where(s), d = a - dot(eye, run.sl.A); return d > 30 - p.up && d < p.down - 30 && Math.abs(c - eye.z) < Math.min(p.left, p.right) - 30; });
  }
  const waysOf = (cam, run, t, eye, trail) => matesIn(run, t).map(({ m, t: s }) => wayOfBoard(cam, m, s, eye, trail && wayLine(cam, m, s, eye))).join("") + wayOfBoard(cam, run, t, eye, trail);
  function wayOfBoard(cam, run, t, eye, trail) {
    const { box, list, open, hole, rings, floors } = outlineOf(run, t, eye), { sl } = run, top = run.x.deep.high, shade = deepShadow(cam, run, run.at(t)); if (!rings.length) return shade;
    const d = wayPath(cam, run, rings), id = "way-" + textHash(d), under = floors.map((f) => path2(f.map(([a, c, h]) => cam.p(sl.at(a, c, top - h))))).join("") + (hole ? path2(oneWay(hole.floor).map(([a, c]) => cam.p(sl.at(a, c, top - list[list.length - 1].d)))) : "");
    const bank = stretches(run, list.map((w) => w.l), open, box, top + 2, cam) + stretches(run, list.map((w) => w.r), open, box, top + 2, cam) + (hole ? wayPath(cam, run, [hole.ring]) : ""), soft = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
    return `<path d="${bank}" ${soft} stroke="${POWDER.bank}" stroke-width="13" opacity=".7"/><path d="${bank}" ${soft} stroke="${POWDER.top}" stroke-width="9"/>` + shade
      + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${POWDER.wall}"/><g clip-path="url(#${id})"><path d="${under}" fill="${POWDER.floor}" stroke="${POWDER.floor}" stroke-width="3" stroke-linejoin="round"/>${trail}</g>`;
  }
  function wayLine(cam, run, t, eye) {
    const list = wakeOf(run, t), box = sliceOf(run, eye, 34), d = { 0: "", "-1": "", 1: "" };
    list.forEach((w, i) => { const n = list[i + 1]; if (n && w.d > 1.5 && n.d > 1.5) d[n.edge] += stretches(run, [[...w.m, w.d], [...n.m, n.d]], [1, 1], box, run.x.deep.high, cam); });
    return [[-1, "#a9ccff"], [1, "#ffcbaa"]].map(([g, col]) => (d[g] ? `<path d="${d[g]}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity=".75"/>` : "")).join("");
  }
  function swells(S, spots, [a1, a2, c1, c2], see) {
    let d = ""; spots(112, 128, (k, a, c) => { const r = 26 + 40 * hash(k + 9), turn = 0.5 * (hash(k + 6) - 0.5), at = (w, q) => S(a + q * r * Math.cos(w + turn), c + q * r * Math.sin(w + turn)); if (a - r < a1 || a + r > a2 || c < c1 + r || c > c2 - r || hash(k + 3) < 0.1) return;
      const [u, m, v, n] = [at(-1.9, 1), at(-0.4, 2.1), at(1.1, 1), at(-0.4, 1.25)]; d += `M${f1(u[0])} ${f1(u[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(v[0])} ${f1(v[1])}Q${f1(n[0])} ${f1(n[1])} ${f1(u[0])} ${f1(u[1])}Z`; });
    return `<path d="${d}" fill="${POWDER.wave}" opacity="${(0.55 * see + 0.35).toFixed(2)}"/>`;
  }

  const CLOTH = { boot: [SHOE, SHOE], shank: [PANTS], thigh: [PANTS], torso: [PANTS, COAT, COAT], upper: [COAT], fore: [COAT], hand: [GLOVE] };
  function boneOut(cam, run, [a, b, r], fill, up, ring) {
    const N = run.sl.N, h = (v) => run.sl.high(v) - up; if (h(a) > h(b)) [a, b] = [b, a]; if (h(b) < -0.3 * r) return "";
    const whole = (p, q) => cap(cam.p(p), cam.p(q), +(2 * r - 3.2).toFixed(1), fill); if (h(a) > r) return whole(a, b);
    const u = norm(sub(b, a)), k = dot(u, N), goesOn = (v) => ring && inside2(ring, lerp2(flatOf(run, v), ring.reduce(([x, y], [z, w]) => [x + z / ring.length, y + w / ring.length], [0, 0]), 0.3));
    if (k > 0.42 && h(a) < 0 || k > 0.8 && h(a) < 0.9 * r) {
      if (h(b) < 0.5) return "";
      const x = add(a, mul(u, -h(a) / k)), side = norm(cross(u, cam.C)), ahead = cross(u, side), cut = (w) => add(x, sub(w, mul(u, dot(w, N) / Math.max(0.75, k)))), round = (R) => path2(ringOf(18, (w) => cam.p(cut(add(mul(side, R * Math.cos(w)), mul(ahead, R * Math.sin(w)))))));
      const leg = (R, col) => { const e = mul(side, R), [p, q] = [lv(x, b, 0.6), b].map(cam.p); return `<path d="${path2([cut(e), add(b, e), sub(b, e), cut(mul(e, -1))].map(cam.p))}" fill="${col}"/><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${col}" stroke-width="${f1(2 * R)}" stroke-linecap="round"/>`; };
      return (goesOn(x) ? "" : `<path d="${round(r + 5)}" fill="${POWDER.bank}"/><path d="${round(r)}" fill="${INK}"/><path d="${round(r - 1.6)}" fill="${fill}"/>`) + leg(r, INK) + leg(r - 1.6, fill);
    }
    const from = h(a) < -0.35 * r && k > 0.02 ? add(a, mul(u, (-0.35 * r - h(a)) / k)) : a; if (goesOn(lv(a, b, 0.5))) return whole(from, b);
    const to = flat(add(cam.C, mul(u, -dot(cam.C, u))), N), ps = [...Array(7)].map((_, i) => lv(from, b, i / 6)).filter((v) => h(v) < r * 0.96), [p, q] = [cam.p(from), cam.p(b)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if (n[1] < 0) n = [-n[0], -n[1]];
    if (!ps.length) return whole(from, b); const rim = ps.map((v) => cam.p(add(add(v, mul(N, -h(v))), mul(to, Math.sqrt(Math.max(0, r * r - h(v) ** 2)))))), low = ps.map((v) => { const c = cam.p(v); return [c[0] + n[0] * (r + 1), c[1] + n[1] * (r + 1)]; });
    return whole(from, b) + `<path d="${path2([...rim, ...low.reverse()])}" fill="${POWDER.top}"/>` + line2(rim, POWDER.shade, 1.6);
  }
  function partOut(run, p, up, ring) {
    const h = (v) => run.sl.high(v) - up, tone = CLOTH[(p.key || "").split(".").pop()]; if (!p.caps || p.caps.every(([a, b, r]) => Math.min(h(a), h(b)) > r)) return p;
    if (!tone) { const [a, b, r] = p.caps[0]; return h(lv(a, b, 0.5)) < (ring ? 4 : 0) ? null : p; }
    if (p.caps.every(([a, b, r]) => Math.max(h(a), h(b)) < -0.3 * r)) return null;
    return { ...p, draw: (cam) => p.caps.map((c, i) => boneOut(cam, run, c, tone[i], up, ring)).join("") };
  }
  function ringOut(run, ring, up) {
    const h = ring.map((v) => run.sl.high(v) - up), n = ring.length; if (h.every((x) => x > 0)) return [{ ps: ring, whole: true }];
    const out = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (h[i] > 0 || h[j] <= 0) continue; const ps = [lv(ring[i], ring[j], h[i] / (h[i] - h[j]))]; let k = j; while (h[k] > 0) { ps.push(ring[k]); k = (k + 1) % n; } const q = (k + n - 1) % n; ps.push(lv(ring[q], ring[k], h[q] / (h[q] - h[k]))); out.push({ ps, whole: false }); }
    return out;
  }
  function boardOut(run, b, up, foam) {
    const ring = (h, from = -99) => [...RIM.filter((s) => s >= from).map((s) => b.at(s, halfWidth(s), rocker(s) + h)), ...RIM.filter((s) => s >= from).reverse().map((s) => b.at(s, -halfWidth(s), rocker(s) + h))]; if (!ringOut(run, ring(BOARD.thick), up).length) return null;
    return { ...boardPart(b), draw(cam) {
      const lit = dot(b.n, cam.C) > 0, face = lit ? BOARD.thick : 0, out = (ps, more) => ringOut(run, ps, up).map((r) => `<path d="${path2(r.ps.map(cam.p), r.whole)}" ${more}/>`).join(""), edge = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
      const wet = foam ? ringOut(run, ring(face), up).filter((r) => !r.whole).map(({ ps }) => { const [p, q] = [ps[0], ps[ps.length - 1]], l = len(sub(p, q)), into = norm(sub(mul(ps.reduce(add), 1 / ps.length), lv(p, q, 0.5))), rim = [...Array(9)].map((_, i) => { const x = i / 4 - 1; return cam.p(add(lv(p, q, lerp(-0.1, 1.1, i / 8)), mul(into, Math.min(9, l * 0.3) * (1 - x * x) + 1.5 * Math.sin(i * 2.1)))); }); return `<path d="${path2([...rim, cam.p(q), cam.p(p)])}" fill="${POWDER.top}"/>` + line2(rim, POWDER.shade, 1.8); }).join("") : "";
      return out(ring(lit ? 0 : BOARD.thick), `fill="${INK}" ${edge(2.6)}`) + out(ring(face), `fill="${lit ? LIME : LEG}" ${edge(1.8)}`) + out(ring(face, 47), `fill="${lit ? INK : LIME}"`) + (lit ? out([[-44, 4.5], [44, 4.5], [44, -4.5], [-44, -4.5]].map(([s, q]) => b.at(s, q, face)), 'fill="#fff" opacity=".55"') : "") + wet;
    } };
  }
  function sunk(cam, run, t, parts, eye) {
    const { rings, hole } = outlineOf(run, t, eye), b = run.boardOnly(t).b, top = run.x.deep.high, out = (list, up, ring, foam) => list.map((p) => (p.pts ? boardOut(run, b, up, foam) : partOut(run, p, up, ring))).filter(Boolean);
    const low = hole ? out(parts.filter((p) => p.pts || p.caps?.some(([a, c, r]) => Math.min(run.sl.high(a), run.sl.high(c)) < top + r)), hole.level, null, false) : [];
    return { low: low.length ? `<g clip-path="url(#way-${textHash(wayPath(cam, run, rings))})">${paint(cam, low)}</g>` : "", out: out(parts, top, hole && hole.ring, !hole || hole.open < 0.4) };
  }
  function riderInSnow(cam, run, S, parts) {
    const eye = run.eye(S.t), own = (p) => !p.cloud && !p.side && !p.top, me = sunk(cam, run, S.t, parts.filter(own), eye), air = (front) => parts.filter((p) => p.cloud).map((p) => p.draw(cam, front)).join("");
    const mates = matesIn(run, S.t).map(({ m, n, t, tone }) => { const { P, b } = m.at(t), dye = (s) => tone.reduce((x, [u, v]) => x.replaceAll(u, v), s), tag = (k) => (k ? `m${n}.${k}` : k), { low, out } = sunk(cam, m, t, [boardPart(b), ...bindingParts(b, 1, P.L.boot), ...bindingParts(b, -1, P.R.boot), ...riderParts(P)], eye);
      return { low: dye(low), out: out.map((p) => ({ ...p, key: tag(p.key), limb: tag(p.limb), over: tag(p.over), draw: (c, v) => dye(p.draw(c, v)) })) }; });
    return air(false) + mates.map((m) => m.low).join("") + me.low + paint(cam, [...me.out, ...mates.flatMap((m) => m.out), ...parts.filter((p) => !p.cloud && !own(p))]) + air(true);
  }
  function deepShadow(cam, run, S) {
    const { sl } = run, { P, b } = S, top = run.x.deep.high, h = (v) => sl.high(v) - top, on = (v) => cam.p(sub(v, mul(SUN, h(v) / dot(sl.N, SUN)))), seg = (x, y) => { if (h(x) > h(y)) [x, y] = [y, x]; if (h(y) <= 0) return ""; const p = on(h(x) < 0 ? lv(x, y, h(x) / (h(x) - h(y))) : x), q = on(y); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; };
    let thick = seg(P.pel, P.sc) + seg(P.L.sh, P.R.sh), thin = ""; const hd = on(P.head); for (const k of ["L", "R"]) { const s = P[k]; thick += seg(s.hip, s.knee) + seg(s.knee, s.ankle); thin += seg(s.sh, s.elbow) + seg(s.elbow, s.hand); }
    const deck = ringOut(run, [...RIM.map((s) => b.at(s, halfWidth(s), rocker(s))), ...[...RIM].reverse().map((s) => b.at(s, -halfWidth(s), rocker(s)))], top).map((r) => path2(r.ps.map(on))).join("");
    return `<g opacity=".16" stroke="#2c5aa0" fill="none" stroke-linecap="round"><path d="${thick}" stroke-width="15"/><path d="${thin}" stroke-width="9"/><path d="M${f1(hd[0])} ${f1(hd[1])}h.1" stroke-width="22"/>${deck ? `<path d="${deck}" fill="#2c5aa0" stroke-width="2"/>` : ""}</g>`;
  }

  const SHEET = { s: 2, hz: 14, secs: 1.1, most: 150, rise: 0.12 };
  function mistSvg(cam, balls, op) {
    const at = balls.map(([v, r]) => [...cam.p(v), r]).filter((b) => b[2] > 1.5), dots = (k, drop, id) => at.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y + drop * r)}" r="${f1(r * k)}" fill="url(#${id})"/>`).join(""); if (!at.length) return "";
    const id = "mist-" + textHash(at.join()), fade = (n, col, stops) => `<radialGradient id="${id}${n}">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
    return `<g opacity="${op}">${fade("s", POWDER.mist, [[0, 0.85], [0.55, 0.6], [1, 0]])}${fade("w", "#fff", [[0, 1], [0.5, 0.85], [1, 0]])}${dots(1.35, 0.22, id + "s")}${dots(1, -0.12, id + "w")}</g>`;
  }
  const ball = ([x, y], r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
  function plumes(run, t) {
    const out = [], { sl } = run, now = run.boardOnly(t).b, here = sl.at(...run.where(t), run.x.deep.high);
    for (const sg of [1, -1]) {
      const all = []; let most = 0;
      for (let k = Math.ceil((t - SHEET.secs) * SHEET.hz), last = false; !last; k++) {
        const tb = Math.min(t, k / SHEET.hz); last = k / SHEET.hz >= t; if (tb < 0 && !run.loop) continue;
        const { b, o, off } = run.boardOnly(tb), age = t - tb, old = age / SHEET.secs, edge = b.at(SHEET.s, sg * BOARD.waist, 0), d = depthOf(run, edge), fast = clamp01((o.v - 130) / 470), tip = clamp01(Math.abs(o.phi) / 16);
        const much = off || d < -6 ? 0 : fast * (o.phi && sg === -Math.sign(o.phi) ? 0.16 + 0.84 * tip : 0.16 * (1 - 0.8 * tip)) * clamp01((d + 6) / 8), h = much < 0.02 ? 0 : (4 + SHEET.most * much) * (1 - Math.exp(-age / SHEET.rise)) * (1 - old ** 2);
        const from = add(edge, mul(sl.N, d)), go = mul(sl.dir(o.go), 0.68 * o.v * age), aside = mul(b.t0, sg * (16 + 130 * much) * age);
        most = Math.max(most, h); all.push({ low: add(from, add(go, mul(aside, 0.4))), high: add(from, add(add(go, aside), mul(sl.N, h * (0.86 + 0.22 * hash(k * 3.1 + sg))))), h, k, old, much });
      }
      if (most < 3) continue; const mid = all[all.length >> 1];
      out.push({ cloud: true, draw: (cam, front) => {
        const near = dot(sub(mid.high, here), cam.C) > 0; if (near !== front) return "";
        const rows = all.filter((r) => r.h > 2 && (!near || dot(sub(r.low, now.c), now.f) < -44)).map((r) => (near ? { ...r, high: lv(r.low, r.high, 0.5), h: r.h / 2 } : r)), balls = [], grains = [];
        for (const r of rows) { const n = r.h > 30 ? 3 : r.h > 16 ? 2 : 1; for (let j = 0; j < n; j++) { const x = hash(r.k * 5.3 + j * 11 + sg), y = hash(r.k * 2 + j); balls.push([add(lv(r.low, r.high, n === 1 ? 0.15 + 0.6 * y : lerp(0.14, 0.92, j / (n - 1))), mul(now.f0, 18 * (x - 0.5))), (5 + r.h * 0.24) * (0.65 + 0.75 * y) * (0.8 + 0.5 * r.old)]); }
          if (r.h > 14 && r.k % 2) grains.push([cam.p(lv(r.low, r.high, 1.04 + 0.22 * hash(r.k + 4))), 0.9 + 1.3 * hash(r.k + 9)]); }
        if (near) { const legs = [-1, 1].flatMap((k) => [8, 26, 44].map((h) => cam.p(now.at(k * BOARD.foot, 0, h)))); for (let i = balls.length - 1; i >= 0; i--) { const [x, y] = cam.p(balls[i][0]); if (legs.some(([u, v]) => Math.hypot(x - u, y - v) < balls[i][1] + 8)) balls.splice(i, 1); } }
        return mistSvg(cam, balls, ((near ? 0.85 : 1) * clamp01((rows.length - 2) / 6)).toFixed(2)) + (grains.length ? `<path d="${grains.map(([q, r]) => ball(q, r)).join("")}" fill="#fff" stroke="${POWDER.shade}" stroke-width=".6"/>` : "");
      } });
    }
    return [...out, ...(run.x.puffs || []).flatMap((q) => puffOf(run, q, t))];
  }
  function puffOf(run, { t: t0, at, size = 30 }, t) {
    const age = t - t0, LIFE = 1.3, { sl } = run; if (age <= 0 || age > LIFE) return [];
    const v = at.split(".").reduce((x, k) => x[k], run.at(t0).P), c = add(v, mul(sl.N, depthOf(run, v))), grow = 1 - Math.exp(-3.4 * age), fade = clamp01((LIFE - age) / 0.8);
    const balls = [...Array(18)].map((_, i) => { const w = i * 2.4 + hash(i), far = size * (0.25 + 0.75 * hash(i + 4)) * grow, high = size * (0.1 + 0.8 * hash(i + 8) * (1.2 - far / size)) * grow * (1 - 0.4 * age); return [add(c, add(mul(sl.dir(w / deg), far), mul(sl.N, high))), size * (0.14 + 0.2 * hash(i + 2)) * (0.5 + 0.6 * grow)]; });
    return [{ cloud: true, draw: (cam, front) => mistSvg(cam, balls.filter(([q]) => (cam.d(q) > cam.d(c)) === front), fade.toFixed(2)) }];
  }
{
  const SLAB = { thick: 38, loose: 11, deep: 92, crown: -92 }, TINT = { top: "#fdfeff", slab: "#c6dbf5", slab2: "#a9c6ec", loose: "#eef4fb", grain: "#5f86c4", old: "#8fb0de", old2: "#7a9fd2", hot: "#ff5d5d" };
  const cutOpen = (on, { gone = 0, slid = 0, hot = null }) => ({ floor: true, draw(cam) {
    const sl = on.sl, { thick, loose, deep, crown } = SLAB, [b1, b2, d1, d2] = on.box, [a1, a2, c1, c2] = [b1 - 2, b2 + 2, d1 - 2, d2 + 2], P = (a, c, d = 0) => add(sl.at(a, c), V(0, -d, 0)), S = (a, c, d = 0) => cam.p(P(a, c, d));
    const zig = (c) => { const i = Math.floor(c / 28), h = (n) => (hash(n * 4.7 + 1) - 0.5) * 24; return crown + lerp(h(i), h(i + 1), c / 28 - i); }, cs = [c1]; for (let i = Math.floor(c1 / 28) + 1; i * 28 < c2; i++) cs.push(i * 28); cs.push(c2); const back = [...cs].reverse();
    const face = (ps, fill, w = 1.8) => drawn(ps, fill, w, SNOW.deep), plain = (ps, fill) => drawn(ps, fill, 0.6, fill), dots = (ps, r = 1.5, col = TINT.grain) => ps.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}"/>`).join("");
    const low = thick + loose; let s = face([S(a1, c2, thick), S(a2, c2, thick), S(a2, c2, deep), S(a1, c2, deep)], TINT.old) + face([S(a2, c1, thick), S(a2, c2, thick), S(a2, c2, deep), S(a2, c1, deep)], TINT.old2);
    s += plain([S(a1, c2, thick), S(a2, c2, thick), S(a2, c2, low), S(a1, c2, low)], TINT.loose) + plain([S(a2, c1, thick), S(a2, c2, thick), S(a2, c2, low), S(a2, c1, low)], TINT.loose);
    if (hot) { const [u, v] = [Math.max(a1, hot[0]), Math.min(a2, hot[1])]; if (v > u) s += plain([S(u, c2, thick), S(v, c2, thick), S(v, c2, low), S(u, c2, low)], TINT.hot); }
    const grains = []; for (let a = a1 + 6, i = 0; a < a2 - 3; a += 9, i++) grains.push(S(a, c2, thick + 3 + 5.5 * (i % 2))); for (let c = c1 + 6, i = 0; c < c2 - 3; c += 9, i++) grains.push(S(a2, c, thick + 3 + 5.5 * (i % 2))); s += dots(grains, 1.7);
    for (const d of [0.34, 0.66]) { const y = lerp(low, deep, d); s += line2([S(a1, c2, y), S(a2, c2, y + 3), S(a2, c1, y)], "#6f97cf", 1.2, 'opacity=".7"'); }
    if (slid > 1) s += face([...cs.map((c) => S(zig(c), c, thick)), ...back.map((c) => S(Math.min(a2, zig(c) + slid + 60), c, thick))], "#dcebfb", 0.8);
    const seam = (a, b, c) => [0.36, 0.7].map((d) => line2([S(a, c, thick * d), S(b, c, thick * d)], "#8fb0de", 1.3, 'opacity=".8"')).join("");
    const above = face([S(a1, c1), ...cs.map((c) => S(zig(c), c)), S(a1, c2)], TINT.top, 2) + face([S(a1, c2), S(zig(c2), c2), S(zig(c2), c2, thick), S(a1, c2, thick)], TINT.slab) + seam(a1, zig(c2), c2);
    const wall = slid > 1 && dot(sl.A, cam.C) > 0 ? face([...cs.map((c) => S(zig(c), c)), ...back.map((c) => S(zig(c), c, thick))], "#86a9dc") + [0.36, 0.7].map((d) => line2(cs.map((c) => S(zig(c), c, thick * d)), "#6f97cf", 1.3)).join("") : "";
    const top = [...cs.map((c) => S(zig(c) + slid, c)), S(a2 + slid, c2), S(a2 + slid, c1)], below = face(top, TINT.top, 2) + face([S(zig(c2) + slid, c2), S(a2 + slid, c2), S(a2 + slid, c2, thick), S(zig(c2) + slid, c2, thick)], TINT.slab) + seam(zig(c2) + slid, a2 + slid, c2) + face([S(a2 + slid, c1), S(a2 + slid, c2), S(a2 + slid, c2, thick), S(a2 + slid, c1, thick)], TINT.slab2);
    const rip = (shift) => waves(cam, sl.N, [a1, a2, c1, c2], (a, c, h = 0) => cam.p(add(sl.at(a + shift, c, h), V(0, 0, 0))), (a, c, r) => c - r > c1 + 6 && c + r < c2 - 6 && a > a1 + 14 && a < a2 - 8 && (shift ? a > crown + 24 : slid > 1 ? a < crown - 20 : Math.abs(a - crown) > 16));
    s += slid > 1 ? above + rip(0) + wall + below + rip(slid) : face([S(a1, c1), S(a2, c1), S(a2, c2), S(a1, c2)], TINT.top, 2) + face([S(a1, c2), S(a2, c2), S(a2, c2, thick), S(a1, c2, thick)], TINT.slab) + seam(a1, a2, c2) + face([S(a2, c1), S(a2, c2), S(a2, c2, thick), S(a2, c1, thick)], TINT.slab2) + rip(0);
    if (gone > 0) { const far = lerp(c2, c1, clamp01(gone)), run = [...back.filter((c) => c >= far), far].map((c) => S(zig(c) , c)), down = [S(zig(c2), c2), S(zig(c2) + 3, c2, thick * 0.5), S(zig(c2), c2, thick)]; if (slid <= 1) s += line2(run, "#fff", 6) + line2(run, SNOW.deep, 3.2) + line2(down, SNOW.deep, 2.6); }
    const more = clamp01((slid - 16) / 60); if (more) { let d = ""; for (let r = 1; r < 5; r++) for (let i = 0; i + 1 < cs.length; i++) { const q = (n, m) => S(crown + slid + 62 * m + 26 * (hash(n * 3.7 + m * 11) - 0.5), cs[n]); if (hash(i * 1.3 + r * 5) > 0.25) d += path2([q(i, r), q(i + 1, r)], false); if (hash(i * 2.1 + r * 9) > 0.5 && r < 4) d += path2([q(i, r), q(i, r + 1)], false); } s += `<path d="${d}" fill="none" stroke="#5f86c4" stroke-width="1.8" stroke-linecap="round" opacity="${(0.9 * more).toFixed(2)}"/>`; }
    return s;
  } });
  const steepness = (on, k) => ({ floor: true, draw(cam) {
    if (k <= 0) return ""; const [, b2, , d2] = on.box, o = add(on.sl.at(b2 + 2, d2 + 2), V(0, -SLAB.deep, 0)), u = mul(on.sl.A, -1), w = norm(V(u.x, 0, u.z)), R2 = 150, P = (v, l) => cam.p(add(o, mul(v, l))), arc = [...Array(9)].map((_, i) => P(norm(lv(w, u, i / 8)), R2));
    const m = P(norm(add(w, u)), R2 * 0.62); return `<g opacity="${clamp01(k).toFixed(2)}"><path d="${path2([cam.p(o), ...arc])}" fill="${SNOW.toe}" fill-opacity=".3" stroke="${SNOW.toe}" stroke-width="2.4" stroke-linejoin="round"/>` + line2([cam.p(o), P(w, 250)], SNOW.deep, 2.2, 'stroke-dasharray="7 5"') + halo(m[0], m[1] + 7, "30°+", 22, SNOW.deep) + "</g>"; } });

  const FOOT_AT = -60, UPHILL = 33, footBlocks = [[0, -52, 15], [26, -8, 20], [-6, 34, 13], [34, 62, 16], [14, -96, 18], [48, 8, 10], [-4, 92, 17], [40, -66, 11], [22, 116, 12]];
  const ZONE = 240;   /* how far out on the flat the snow may get, as marked there */
  const belowSlope = (on, { gone = 0, slid = 0, hot = null }) => { const sl = on.sl, { thick, loose } = SLAB, [b1, b2, d1, d2] = on.box, [a1, a2, c1, c2] = [b1 - 2, b2 + 2, d1 - 2, d2 + 2], k = Math.cos(UPHILL * deg), rise = Math.sin(UPHILL * deg), floorY = -74;
    const P = (s, c, d = 0) => sl.at(FOOT_AT + (s < 0 ? s * k : s), c, (s < 0 ? -s * rise : 0) - d), s1 = (a1 - FOOT_AT) / k, s2 = a2 - FOOT_AT, edge = (from, to) => [from, ...(from < 0 && to > 0 ? [0] : []), to], crown = -186, zig = (c) => { const i = Math.floor(c / 28), h = (n) => (hash(n * 4.7 + 1) - 0.5) * 24; return crown + lerp(h(i), h(i + 1), c / 28 - i); };
    const cs = [c1]; for (let i = Math.floor(c1 / 28) + 1; i * 28 < c2; i++) cs.push(i * 28); cs.push(c2); const back = [...cs].reverse(), tip = slid - 4, lying = (s) => lerp(thick, 0, clamp01((s + 30) / 60)), high = (s, c) => 6 * Math.sin(s * 0.06 + c * 0.05);
    const ground = { floor: true, draw(cam) {
      const S = (...q) => cam.p(P(...q)), B = (s, c) => { const v = P(s, c); return cam.p(V(v.x, floorY, v.z)); }, face = (ps, fill, w = 1.8) => drawn(ps, fill, w, SNOW.deep), plain = (ps, fill) => drawn(ps, fill, 0.6, fill), band = (u, v, d, e, c = c2) => [...edge(u, v).map((s) => S(s, c, d)), ...edge(u, v).reverse().map((s) => S(s, c, e))];
      let s = face([...edge(s1, s2).map((q) => S(q, c2, thick)), B(s2, c2), B(s1, c2)], TINT.old) + face([S(s2, c1, thick), S(s2, c2, thick), B(s2, c2), B(s2, c1)], TINT.old2) + plain(band(s1, s2, thick, thick + loose), TINT.loose) + plain([S(s2, c1, thick), S(s2, c2, thick), S(s2, c2, thick + loose), S(s2, c1, thick + loose)], TINT.loose);
      if (hot && hot[1] > hot[0]) s += plain(band(Math.max(s1, hot[0]), Math.min(s2, hot[1]), thick, thick + loose), TINT.hot);
      let g = ""; for (let q = s1 + 6, i = 0; q < s2 - 3; q += 9, i++) { const [x, y] = S(q, c2, thick + 3 + 5.5 * (i % 2)); g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.7" fill="${TINT.grain}"/>`; } s += g;
      const seam = (u, v) => [0.36, 0.7].map((d) => line2(edge(u, v).map((q) => S(q, c2, thick * d)), "#8fb0de", 1.3, 'opacity=".8"')).join(""), sheet = (u, v) => [...edge(u, v).map((q) => S(q, c2)), ...edge(u, v).reverse().map((q) => S(q, c1))];
      const on2 = (u, v) => waves(cam, sl.N, [u, v, c1, c2], (a, c, h = 0) => S(a, c, -h), (a, c, r) => c - r > c1 + 6 && c + r < c2 - 6 && a > u + 14 && a < v - 10), front = face([S(s2, c1), S(s2, c2), S(s2, c2, thick), S(s2, c1, thick)], TINT.slab2);
      const reach = [S(4, c1 + 3), S(4, c2 - 3), ...[...cs].reverse().map((c) => S(Math.min(s2 - 3, ZONE + 9 * Math.sin(c * 0.06)), Math.max(c1 + 3, Math.min(c2 - 3, c))))], zone = `<path d="${path2(reach)}" fill="${TINT.hot}" fill-opacity=".17" stroke="${TINT.hot}" stroke-width="2.6" stroke-dasharray="9 7" stroke-linejoin="round"/>`;
      if (slid <= 1) { s += face(sheet(s1, s2), TINT.top, 2) + face(band(s1, s2, 0, thick), TINT.slab) + seam(s1, s2) + front + line2([S(0, c1), S(0, c2)], "#c9dcf5", 1.6) + on2(s1, 0) + on2(0, s2) + zone;
        if (gone > 0) { const far = lerp(c2, c1, clamp01(gone)), ps = [...back.filter((c) => c >= far), far].map((c) => S(zig(c), c)); s += line2(ps, "#fff", 6) + line2(ps, SNOW.deep, 3.2) + line2([S(zig(c2), c2), S(zig(c2) + 3, c2, thick / 2), S(zig(c2), c2, thick)], SNOW.deep, 2.6); } return s; }
      s += face([S(0, c1, thick), S(0, c2, thick), ...back.map((c) => S(zig(c), c, thick)).slice(0), ], "#dcebfb", 0.8) + face([S(s1, c1), ...cs.map((c) => S(zig(c), c)), S(s1, c2)], TINT.top, 2) + face(band(s1, zig(c2), 0, thick), TINT.slab) + seam(s1, zig(c2)) + face([...cs.map((c) => S(zig(c), c)), ...back.map((c) => S(zig(c), c, thick))], "#86a9dc");
      return s + face(sheet(0, s2), TINT.top, 2) + face(band(0, s2, 0, thick), TINT.slab) + seam(0, s2) + front + on2(0, s2) + zone;
    } };
    if (slid <= 1) return [ground];
    const heap = { floor: true, draw(cam) {
      const S = (...q) => cam.p(P(...q)), from = (c) => zig(c) + slid, ss = [...Array(12)].map((_, i) => lerp(from(c2), tip, i / 11)), topOf = (q, c) => lying(q) - thick * lerp(1, 0.62, clamp01((q - from(c)) / 220)) + high(q, c), toe = cs.map((c) => S(tip + 20 * (hash(c * 0.9) - 0.3), c, 0)), top = [...cs.map((c) => S(from(c), c, topOf(from(c), c))), ...ss.slice(1).map((q) => S(q, c2, topOf(q, c2))), ...back.map((c) => S(tip - 6 + 16 * (hash(c * 0.9) - 0.3), c, topOf(tip, c)))];
      let s = drawn([...[...toe].reverse(), ...cs.map((c) => S(tip - 14, c, topOf(tip, c)))], "#a9c6ec", 2, SNOW.deep) + drawn([...ss.map((q) => S(q, c2, topOf(q, c2))), ...[...ss].reverse().map((q) => S(q, c2, lying(q)))], TINT.slab, 1.8, SNOW.deep) + drawn(top, "#eef5fd", 2, SNOW.deep), d = "";
      for (let i = 0; i < 34; i++) { const c = lerp(c1 + 14, c2 - 14, hash(i * 3.1)), q = lerp(from(c) + 16, tip - 16, hash(i * 7.3 + 1)), r = 11 + 16 * hash(i * 1.9), w = 3 * hash(i * 5.7); d += path2([[-r, 0], [0, 4], [r * 0.7, -r * 0.5]].map(([x, y]) => S(q + x * Math.cos(w) - y * Math.sin(w), c + x * Math.sin(w) + y * Math.cos(w), topOf(q, c))), false); }
      return s + `<path d="${d}" fill="none" stroke="#5f86c4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp01(slid / 90).toFixed(2)}"/>`;
    } };
    const roll = clamp01((slid - 60) / 90); return [ground, heap, ...(roll ? footBlocks.filter(([, c]) => c > c1 + 16 && c < c2 - 16).map(([x, c, r], i) => { const q = tip - 14 + x * roll; return { ...block(sl, { a: FOOT_AT + q, c, r: r * (0.5 + 0.5 * roll), k: i * 7 + 3, h: q < 0 ? 0 : -1 }), key: "roll" }; }) : [])];
  };
  const atTheFoot = (at, c, keys, { by = at - FOOT_AT, me = null, look = [[0, -20, 0, 66]], ...more } = {}) => ({
    slope: 0, dur: 7.4, loop: false, start: null, spots: null, names: null, patch: { up: 268, down: 232, left: 130, right: 130, deep: 74 }, tall: 490, wide: 500, ...cast({
      me: { keys: me || [{ t: 0, till: 2.6, at: [at, c], face: 30, pose: "wait" }, ...keys] }, land: debris(), look,
      things: (S, run, on) => { const t = S.t, far = clamp01((t - 2.2) / 1.3); return belowSlope(on, { gone: clamp01((t - 3.5) / 0.7), slid: RUNS_OUT(t), hot: t > 2.2 ? [lerp(by - 16, -290, far), by + 16] : null }); },
    }), ...more });
  const RUNS_OUT = track([[0, 0], [4.15, 0], [5.7, 100], [7.4, 104]], 7.4, false);
  const RIDE_IN = { knee: 64, lean: 15, sh: 14, hips: 8, down: 6 };
  Object.assign(SCENES, { slab: {
    slope: 33, dur: 13, loop: false, plain: true, cam: [36, 15], tall: 505, wide: 440, thumb: 10.7, patch: { up: 190, down: 170, left: 140, right: 140, deep: SLAB.deep }, start: [-146, 74],
    keys: { ...RIDE_IN, psi: [[0, -90], [6, -90], [6.8, -76], [8.4, -66], [9.4, -80], [10.4, -90], [13, -90]], go: [[0, -70], [6, -64], [8.4, -52], [9.2, -30], [9.8, 0], [13, 0]], v: [[0, 0], [5.8, 0], [6.6, 50], [7.6, 82], [8.6, 70], [9.4, 18], [9.95, 0], [10.3, 70], [11, 74], [11.5, 0], [13, 0]], phi: [[0, -16], [5.8, -14], [6.8, -8], [8.4, -10], [9.4, -17], [13, -18]], look: [[0, -20], [6, -50], [8.6, -60], [9.4, -96], [13, -100]], w: 0.5 },
    ...cast({ things: (S, run, on) => { const t = S.t, far = clamp01((t - 8.5) / 1.1); return [cutOpen(on, { gone: clamp01((t - 9) / 0.9), slid: SLIDES(t), hot: t > 8.5 ? [lerp(-16, -150, far), lerp(4, 260, far)] : null }), steepness(on, Math.min(clamp01((t - 3.2) / 0.5), clamp01((6 - t) / 0.4)))]; }, look: [[0, -10, 0, 34]], land: debris() }),
    spots: { slabTop: [-36, 142, -15], looseLayer: [96, 142, -36] }, names: [["slabTop", 0.5, 3.1, 20], ["looseLayer", 1.4, 3.1, 20]],
    beats: [{ t: 0, id: "layers", still: 2.6 }, { t: 3.2, id: "steep", still: 4.8 }, { t: 6, id: "load", still: 9.3 }, { t: 9.8, id: "slide", still: 12 }],
    mistakes: { below: atTheFoot(146, 10, [{ t: 3.5, face: 190, see: [-260, 0, 120] }, { t: 4.6, till: 5, pose: "stand", hL: [30, 30, 128], hR: [34, -26, 120], lean: -4, see: [-160, 0, 60] }, { t: 6.2, at: [172, 14], keep: 1 }]) },
  } });
  const SLIDES = track([[0, 0], [9.95, 0], [11.4, 92], [13, 92]], 13, false);

  const LEVELS = [["#cfe86a", 9], ["#ffe14d", 17], ["#ff9a2e", 31], ["#ef3b2d", 52], ["#ef3b2d", 84]], PANEL = { w: 236, h: 168, low: 58 };
  const KINDS = [
    `<path d="M0 -12V12M-10.4 -6L10.4 6M-10.4 6L10.4 -6M-3.4 -10.4L0 -7l3.4 -3.4M-3.4 10.4L0 7l3.4 3.4" />`,
    `<path d="M-13 -5H5a4.5 4.5 0 1 0 -4.5 -4.5M-13 1H9" /><path d="M-13 12C-4 11 3 5 13 4V12Z" fill="#bcd8f7" />`,
    `<path d="M-13 -11H13V-3H-13Z" fill="#c6dbf5" /><path d="M-13 5H13V12H-13Z" fill="#8fb0de" /><path d="M-10 1h.1M-3.5 1h.1M3.5 1h.1M10 1h.1" stroke-width="4.4" />`,
    `<path d="M-6 -11c6 7 6 12 0 12s-6 -5 0 -12ZM6 -3c5 6 5 11 0 11s-5 -5 0 -11Z" fill="#8fd8ff" /><path d="M-13 13H13" />`,
    `<path d="M-13 12L13 2" /><path d="M-12 4L6 -3V-11L-12 -4Z" fill="#c6dbf5" /><path d="M8 -11l6 -2.4l-2.6 5.4M14 -13.4L6 -7" />`,
  ];
  function bulletinBoard({ c, n }, t, lit) {
    const s = cross(UP, n), { w, h, low } = PANEL, at = (x, y, out = 0) => add(c, add(add(mul(s, x), mul(UP, low + h / 2 - y)), mul(n, out))), rim = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
    const on = (k) => (lit === k ? 1 : lit ? 0.32 : 1), post = (x) => stick(at(x, h / 2 + low, -4), at(x, -h / 2 - 8, -4), 7, "#8f88b8", 1, 0, "post"), flash = lit !== "stay" && (t * 1.4) % 1 < 0.5;
    return [...post(-w / 2 + 22), ...post(w / 2 - 22), { z: 0.3, key: "board", limb: "board", caps: [[at(-w / 2 + 20, 0), at(w / 2 - 20, 0), h / 2]], draw(cam) {
      const o = cam.p(at(0, 0, 2)), x = cam.p(s), y = cam.p(mul(UP, -1)), flip = x[0] * y[1] - x[1] * y[0] < 0, word = (text, px, py, size, fill = INK) => `<text transform="translate(${px} ${py})${flip ? " scale(-1 1)" : ""}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${fill}" stroke="none">${text}</text>`, box = (px, py, bw, bh, k) => `<rect x="${px}" y="${py}" width="${bw}" height="${bh}" rx="7" fill="#fff" stroke="${lit === k ? SNOW.toe : "#b9c9e2"}" stroke-width="${lit === k ? 4 : 1.6}"/>`;
      let g = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="9" fill="#eef4fd" stroke="${INK}" stroke-width="2.6"/>`;
      const grown = lit === "level" ? clamp01((t - 0.4) / 2.2) * 5 : 5; g += `<g opacity="${on("level")}">${box(-110, -76, 108, 100, "level")}`; LEVELS.forEach(([fill, tall], i) => { const k = ease(clamp01(grown - i)), px = -103 + i * 19.4, today = i === 2 && grown >= 5; if (k > 0) g += `<rect x="${f1(px)}" y="${f1(8 - tall * k)}" width="17" height="${f1(tall * k)}" rx="2" fill="${fill}" stroke="${INK}" stroke-width="${today ? 3 : 1.3}"/>` + (i === 4 ? `<path d="${[...Array(Math.floor((tall * k) / 8.4))].map((_, r) => `M${f1(px + (r % 2 ? 8.5 : 0))} ${f1(8 - (r + 1) * 8.4)}h8.5v8.4h-8.5Z`).join("")}" fill="${INK}"/>` : ""); g += word(i + 1, px + 8.5, 20.5, today ? 13 : 10.5); if (today) g += `<path d="M${px + 8.5} ${8 - tall - 5}l-6 -9h12Z" fill="${SNOW.toe}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`; }); g += "</g>";
      const k = lit === "where" ? clamp01((t - 4.7) / 0.7) : 1; g += `<g opacity="${on("where")}">${box(4, -76, 106, 100, "where")}<path d="M10 17L34 -28L46 -12L62 -46L82 -6L90 -14L104 17Z" fill="#dfe9f7" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M34 -28L46 -12L62 -46L82 -6H22.5Z" fill="#ff9a2e" fill-opacity="${f1(0.85 * k)}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 -6H104" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>`;
      const rose = [92, -52], R3 = 15, wedge2 = (i) => { const u = ((i * 45 - 22.5 - 90) * Math.PI) / 180, v = u + Math.PI / 4; return `<path d="M${rose[0]} ${rose[1]}L${f1(rose[0] + R3 * Math.cos(u))} ${f1(rose[1] + R3 * Math.sin(u))}A${R3} ${R3} 0 0 1 ${f1(rose[0] + R3 * Math.cos(v))} ${f1(rose[1] + R3 * Math.sin(v))}Z" fill="${[7, 0, 1, 2].includes(i) && k > 0.5 ? "#ff9a2e" : "#fff"}" stroke="${INK}" stroke-width="1"/>`; }; g += [0, 1, 2, 3, 4, 5, 6, 7].map(wedge2).join("") + word("N", 73, -61, 10) + "</g>";
      const pick = lit === "what" ? t > 8.3 : lit !== "level" && lit !== "where"; g += `<g opacity="${on("what")}">${box(-110, 30, 220, 46, "what")}`; KINDS.forEach((d, i) => { const px = -88 + i * 44, me = i === 2 && pick; g += `${me ? `<rect x="${px - 20}" y="33" width="40" height="40" rx="6" fill="#ffd9b3" stroke="${SNOW.toe}" stroke-width="2.4"/>` : ""}<g transform="translate(${px} 53)" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`; }); g += "</g>";
      const lamp = cam.p(at(0, -h / 2 - 11, 0)), side = drawn([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].flatMap(([px, py]) => [cam.p(at(px, py, 2)), cam.p(at(px, py, -5))]).sort((p, q) => p[0] - q[0]).length ? hull2(rim.flatMap(([px, py]) => [cam.p(at(px, py, 2)), cam.p(at(px, py, -5))])) : [], "#a3a0c4", 2.4);
      return `<circle cx="${f1(lamp[0])}" cy="${f1(lamp[1])}" r="${flash ? 15 : 0}" fill="#ffcf33" opacity=".35"/><circle cx="${f1(lamp[0])}" cy="${f1(lamp[1])}" r="8" fill="${flash ? "#ffcf33" : "#fff3c4"}" stroke="${INK}" stroke-width="2"/>` + side + `<g transform="matrix(${[...x, ...y, ...o].map((v) => v.toFixed(3)).join(" ")})">${g}</g>`;
    } }];
  }
  const runMarker = (on, a, c) => { const p = on.at(a, c, 0), q = add(p, mul(UP, 104)); return [...stick(p, q, 4.4, "#dfe3ee", 1, 0, "pole"), mound(on, a, c, 9, 4), { z: 0.1, key: "disc", lift: 4, caps: [[q, q, 13]], draw: (cam) => { const [x, y] = cam.p(q); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="13" fill="#1769ff" stroke="${INK}" stroke-width="2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9.6" fill="none" stroke="#fff" stroke-width="2"/>`; } }]; };
  const LIT = [[0, "level"], [4.2, "where"], [7.4, "what"], [10.4, "stay"]], POINTS = { hL: [44, 20, 136], eL: [-0.2, 1, -0.6], hR: [10, -27, 94], swing: 0 };
  Object.assign(SCENES, { bulletin: {
    slope: 0, dur: 15.4, loop: false, cam: [68, 10], tall: 330, wide: 356, thumb: 3.6, patch: { up: 190, down: 190, left: 420, right: 250 },
    ...cast({
      me: { keys: [{ t: 0, till: 4, at: [30, -106], face: 100, pose: "stand", ...POINTS, gz: [1, 0.2, 0.02] }, { t: 4.7, till: 7.2, hL: [42, 26, 150], gz: [1, 0.1, 0.12] }, { t: 7.9, till: 10.2, hL: [44, 22, 112], gz: [1, 0.15, -0.18] }, { t: 11, till: 12, face: -128, pose: "stand", see: [-70, -270, 80] }, { t: 15, at: [136, -150], face: 4, see: [400, -150, 110] }], pack: null },
      things: (S, run, on) => { const t = S.t; return [...bulletinBoard({ c: on.at(-30, 40, 0), n: norm(V(0.97, 0, 0.24)) }, t, LIT.filter(([a]) => a <= t + 1e-6).pop()[1]), ...closedOff(on, { from: [-60, -205], to: [-60, -385] }), ...runMarker(on, 150, -318), ...(t > 12.5 ? runMarker(on, 124, -66).map((p) => faint(p, clamp01((t - 12.5) / 0.5))) : [])]; },
      look: [[0, 0, -14, 104], [10.3, 0, -14, 104], [11.3, 0, -150, 96], [15.4, 20, -176, 92]],
    }),
    beats: [{ t: 0, id: "level", still: 3.2 }, { t: 4.2, id: "where", still: 6 }, { t: 7.4, id: "what", still: 9 }, { t: 10.4, id: "stay", still: 14.2 }], mistakes: {},
  } });
  Object.assign(CURES, { slab: { below: { ring: [[0, "feet"], [4.4, "head"]], make: { ...atTheFoot(0, 0, [], { by: -60, look: [[0, 72, 0, 70]], me: [{ t: 0, till: 4.2, at: [320, 0], face: 176, pose: "wait", see: [-160, 0, 60] }, { t: 5, pose: "stand", see: [-60, 0, 20] }] }), dur: 7, patch: { up: 340, down: 318, left: 130, right: 130, deep: 74 }, wide: 660, tall: 540 } } } });
  Object.assign(WHYS, {
    avalanche: [
      { scene: "slab", from: 6, to: 8.5 },
      { to: 11.1, bad: 1 },
      { scene: "bulletin", from: 2.6, to: 8.8, rate: 2, good: 1 },
      { from: 12, to: 15, good: 1 },
    ],
  });
}
{
  const UPPER = { a: -316, c: -26, ra: 78, rc: 196 }, LOWER = { a: 170, c: -36, ra: 84, rc: 164 }, ASIDE = { a: 190, c: 146, ra: 72, rc: 112 }, UNSEEN = { a: 346, c: -100, ra: 70, rc: 136 }, WATCH = { psi: -90, phi: -17, knee: 52, lean: 13, sh: 8, hips: 4, w: 0.5, down: 8 };
  const zone = (on, q, col, k = 1) => ({ floor: true, draw(cam) { if (k <= 0) return ""; const ps = within(ringOf(44, (w) => [q.a + q.ra * Math.cos(w), q.c + q.rc * Math.sin(w)]), on.box).map(([a, c]) => cam.p(on.at(a, c, 0.5))); return ps.length < 3 ? "" : `<path d="${path2(ps)}" fill="${col}" fill-opacity="${(0.15 * k).toFixed(3)}" stroke="${col}" stroke-opacity="${k.toFixed(2)}" stroke-width="3" stroke-dasharray="10 7" stroke-linejoin="round"/>`; } });
  const OK_GREEN = "#1f8a55", NO_RED = "#e0314c";
  function down(from, to, far, before = WATCH, wild = 0) {
    const long = to - from, at = (u) => from + u * long, shape = [[0, 0], [0.16, 0.3], [0.42, 1], [0.66, 0.96], [0.86, 0.34], [1, 0]], go = [[0, -64], [0.2, -30], [0.42, -6], [0.7, -3], [0.9, -10], [1, -16]], sum = (() => { const v = track(shape, 1, false), g = track(go, 1, false); let s = 0; for (let i = 0; i < 200; i++) s += (v((i + 0.5) / 200) * Math.cos(g((i + 0.5) / 200) * deg)) / 200; return s; })(), top = far / (sum * long);
    const on = (ks) => [[0, ks[0][1]], ...ks.map(([u, x]) => [at(u) + (at(0) === 0 && !u ? 1e-3 : 0), x])];
    return { ...before, v: on(shape.map(([u, x]) => [u, x * top])), go: on(go), psi: on([[0, -90], [0.16, -74], [0.4, -15], [0.6, -14], [0.76, -52 - wild], [0.9, -86], [1, -90]]), phi: on([[0, -17], [0.16, -12], [0.4, -4], [0.58, -5], [0.74, -18], [0.9, -25], [1, -18]]), knee: on([[0, 52], [0.3, 56], [0.58, 62], [0.84, 82], [1, 54]]), look: on([[0, -40], [0.3, -8], [0.7, -10], [1, -50]]), sh: on([[0, 8], [0.35, 22], [0.7, 20], [1, 8]]) };
  }
  const past = (from, to, far, rest = {}) => { const u = (x) => from + x * (to - from); return { ...WATCH, psi: -90, go: -86, phi: -15, v: [[0, 0], [u(0) + 1e-3, 0], [u(0.25), far / (0.77 * (to - from))], [u(0.75), far / (0.77 * (to - from))], [u(1), 0]], look: [[0, -88], [u(1), -80], [u(1) + 0.6, -10]], ...rest }; };
  const armUp = (k) => ({ front: blend({ out: 24, fwd: 17, down: 27 }, { out: 9, fwd: 3, down: -50 }, k), rear: { out: 20, fwd: 17, down: 30 } }), held = (t, spans) => Math.max(0, ...spans.map(([a, b]) => Math.min(ease(clamp01((t - a) / 0.4)), ease(clamp01((b - t) / 0.4)))));
  const then = (a, b, t) => Object.fromEntries(Object.keys({ ...a, ...b }).map((k) => { const x = a[k] ?? b[k], y = b[k] ?? a[k], list = (q) => (typeof q === "number" ? null : q); if (!list(x) && !list(y)) return [k, y]; const first = (list(x) || [[0, x]]).filter(([s]) => s < t), second = (list(y) || [[t, y]]).filter(([s]) => s >= t); return [k, [...first, ...(second.length ? second : [[t, list(y) ? y[y.length - 1][1] : y]])]]; }));
  const GUIDE = { tone: "red", pack: {}, start: [-268, 104] }, STAND_BLUE = { start: [-320, -126], tone: "blue", pack: {} }, STAND_GREEN = { start: [-326, 230], tone: "green", pack: {} };
  const tickOver = (P, k) => ({ top: true, draw: (cam) => (k <= 0 ? "" : `<g opacity="${clamp01(k).toFixed(2)}">${badge(((p) => [p[0], p[1] - 30])(cam.p(P.head)), true, 13)}</g>`) });
  const pings = (P, t, k) => ({ top: true, draw: (cam) => { if (k <= 0) return ""; const [x, y] = cam.p(lv(P.pel, P.sc, 0.7)); return [0, 1, 2].map((i) => { const u = (t * 1.3 + i / 3) % 1, r = 16 + 34 * u; return `<path d="M${f1(x + r * 0.7)} ${f1(y - r * 0.7)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r * 0.7)} ${f1(y + r * 0.7)}M${f1(x - r * 0.7)} ${f1(y - r * 0.7)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(x - r * 0.7)} ${f1(y + r * 0.7)}" fill="none" stroke="${OK_GREEN}" stroke-width="3.6" stroke-linecap="round" opacity="${(k * (1 - u)).toFixed(2)}"/>`; }).join(""); } });
  const mateAt = (run, i, t) => run.mates[i].at(Math.min(t, run.mates[i].T)), GUIDED = { slope: 25, loop: false, plain: true, corner: null, noWeight: true, hide: ["edge", "mass", "look", "line"], cam: [44, 27], tall: 810, wide: 610, patch: { up: 430, down: 440, left: 300, right: 300 } }, LOOK_AT = [[0, -6, -18, 52]];
  const WHOLE = { tall: GUIDED.tall, wide: GUIDED.wide };
  const MINE = then(past(0.2, 2.3, 196), down(8.5, 12, 452), 8.4), HIS = then({ ...WATCH, look: [[0, 120], [4, 120], [4.2, -20]] }, down(4.6, 8, 468), 4.5);
  Object.assign(SCENES, { guided: {
    ...GUIDED, dur: 17, thumb: 10.2, start: [-330, 156], keys: MINE, tall: (t) => lerp(480, 810, ease(clamp01((t - 4.2) / 1.8))), wide: 360,
    mates: [
      { ...GUIDE, keys: HIS, arms: (t) => (t < 4.2 ? { front: { out: 24, fwd: 17, down: 27 }, rear: blend({ out: 20, fwd: 17, down: 30 }, { out: 12, fwd: 40, down: 14 }, held(t, [[-1, 3.9]])) } : armUp(held(t, [[8.1, 9.6], [13.3, 14.8]]))) },
      { ...STAND_BLUE, keys: then({ ...WATCH, look: -10 }, down(14, 17.4, 452), 13.9) },
      { ...STAND_GREEN, keys: past(2, 3.7, 156) },
    ],
    ...cast({ me: { pack: {} }, land: debris(), look: [[0, -284, 0, 78], [4.2, -284, 0, 78], [6, -6, -18, 52], [17, -6, -18, 52]],
      things: (S, run, on) => { const t = S.t, g = mateAt(run, 0, t), third = mateAt(run, 2, t), F = norm(V(g.b.t0.x, 0, g.b.t0.z)), gone = clamp01((4.5 - t) / 0.4), near = (P) => clamp01(1.5 - Math.abs(P.sc.z - g.P.sc.z + 10) / 50);
        return [zone(on, UPPER, OK_GREEN), zone(on, LOWER, OK_GREEN, clamp01((t - 7) / 0.8)), ...(t < 4.2 ? beacon(add(g.P.R.hand, add(mul(F, 6), mul(UP, 3))), flat(F, norm(add(UP, mul(F, -0.5)))), norm(add(UP, mul(F, -0.5))), {}) : []), pings(S.P, t, near(S.P) * gone), pings(third.P, t, near(third.P) * gone), tickOver(mateAt(run, 1, t).P, Math.min(t / 0.3, gone)), tickOver(S.P, Math.min((t - 1.5) / 0.3, gone)), tickOver(third.P, Math.min((t - 3.2) / 0.3, gone)), tickOver(g.P, held(t, [[8.2, 9.6], [13.4, 14.8]]))]; } }),
    beats: [{ t: 0, id: "check", still: 3.6 }, { t: 4.5, id: "wait", still: 6.2 }, { t: 8, id: "one", still: 10.1 }, { t: 12, id: "stop", still: 13.9 }],
    mistakes: {
      pass: { ...WHOLE, dur: 8.4, start: [-328, 8], keys: down(0.6, 4.6, 684), mates: [{ ...GUIDE, start: [206, 158], keys: { ...WATCH, look: [[0, -150], [2.4, -120], [4, -60]] } }, { ...STAND_BLUE, keys: { ...WATCH, look: -10 } }, { ...STAND_GREEN, start: [-318, 128], keys: { ...WATCH, look: -10 } }],
        ...cast({ me: { pack: {} }, land: debris(), look: LOOK_AT, things: (S, run, on) => { const t = S.t; return [...breakOff(on, { a: 72, from: -268, to: 22, start: -96, k: (t - 4.9) / 0.7, slid: SLIPS(t), below: 236, deep: 30 }), zone(on, UPPER, OK_GREEN), zone(on, ASIDE, OK_GREEN), zone(on, UNSEEN, NO_RED)]; } }) },
      bunch: { ...WHOLE, dur: 7, start: [-328, 4], keys: down(0.9, 5.4, 396, WATCH, 6), mates: [{ ...GUIDE, start: [256, 166], keys: { ...WATCH, look: [[0, -150], [5, -130]] } }, { ...STAND_BLUE, start: [-332, -148], keys: down(0.6, 5.1, 410) }, { ...STAND_GREEN, start: [-300, 146], keys: down(0.8, 5.2, 366) }],
        ...cast({ me: { pack: {} }, land: debris(), look: LOOK_AT, things: (S, run, on) => { const t = S.t; return [...breakOff(on, { a: -150, from: -286, to: 196, start: -30, k: (t - 3.3) / 0.7, slid: SLIPS(t + 1.3), below: 330, deep: 30 }), zone(on, UPPER, OK_GREEN), zone(on, { ...ASIDE, a: 246, c: 160, rc: 100 }, OK_GREEN), zone(on, { a: dot(S.b.c, run.sl.A) + 6, c: S.b.c.z - 6, ra: 72, rc: 222 }, NO_RED, clamp01((t - 1.2) / 0.5))]; } }) },
    },
  } });
  const SLIPS = track([[0, 0], [5.65, 0], [7.2, 52], [9, 56]], 9, false);
  Object.assign(CURES, { guided: {
    pass: { beat: "stop", from: 9.6, to: 12.4, ring: "feet" },
    bunch: { beat: "one", from: 8.4, to: 11.4, rate: 1.1, ring: "pel" },
  } });
  Object.assign(WHYS, {
    guide: [
      { scene: "guided", mistake: "bunch", from: 0, to: 1.9 },
      { to: 5.2, rate: 1.2, bad: 1 },
      { scene: "guided", from: 0.5, to: 3.6, rate: 1.2, good: 1 },
      { from: 8.3, to: 12.2, rate: 1.4, good: 1 },
    ],
  });
}
{
  const LOST = { a: 86, c: 52, turn: 150, deep: 110 }, LAST_SEEN = [-58, -112], RED = "#e0314c";
  const wentBy = (on, ps, col) => ({ floor: true, draw(cam) { if (ps.length < 3) return ""; const qs = ps.map(([a, c]) => cam.p(on.at(a, c, 1))); return line2(qs, "#fff", 7.5, 'opacity=".9"') + line2(qs, col, 4, 'stroke-dasharray="1 8.5"') + line2(headOf(qs, 1.1), "#fff", 7) + line2(headOf(qs, 1.1), col, 4); } });
  const markOn = (on, [a, c], col, t, r = 24) => ({ floor: true, draw: (cam) => [[r * (1 + 0.1 * Math.sin(t * 5)), 4], [r * 0.34, 4]].map(([q, w]) => { const ps = ringOf(24, (u) => cam.p(on.at(a + q * Math.cos(u), c + q * Math.sin(u), 1))); return line2([...ps, ps[0]], "#fff", w + 3.4) + line2([...ps, ps[0]], col, w); }).join("") });
  const signalAt = (a, c) => { const r = Math.hypot(a - LOST.a, c - LOST.c); return Math.hypot(r, LOST.deep) / 100 + 26 * (Math.max(0, r - 70) / 290) ** 1.5; };
  const trailOf = (run, t, from, step = 0.12) => { const out = []; for (let s = from; s < t; s += step) out.push(run.where(s)); if (t > from) out.push(run.where(t)); return out; };
  const CROSS = [[11, 0, 0], [11.8, 0, 27], [13.1, 0, -27], [14, 0, 0], [14.8, 15, 0], [16, -17, 0], [16.9, 0, 0], [18, 0, 0]], CROSS_A = track(CROSS.map((k) => [k[0], k[1]]), 18, false), CROSS_C = track(CROSS.map((k) => [k[0], k[2]]), 18, false);
  const AIMED = 24, alongTo = (x, y) => { const w = AIMED * deg; return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)]; }, handAt = (t) => { const [a, c] = alongTo(CROSS_A(t), CROSS_C(t)); return [LOST.a + a, LOST.c + c]; }, KNEEL_AT = (() => { const [a, c] = alongTo(-54, -17); return [LOST.a + a, LOST.c + c]; })();
  const SEARCHER = { keys: [
    { t: 0, till: 2.2, at: [-200, -70], face: -24, pose: "stand", hR: [49, -16, 132], eR: [-0.3, -1, -0.5], see: [...LAST_SEEN, 0], swing: 0 }, { t: 3, till: 4.3, face: 150, pose: "stand", see: [-500, 20, 60] },
    { t: 5.2, face: 40, pose: "search" }, { t: 9.5, at: KNEEL_AT, via: [[-104, -98], [-18, -44]], face: AIMED }, { t: 10.3, pose: "knees", hR: [44, 2, 50], hL: [30, 20, 48] }, { t: 11, pose: "low", hR: { at: [LOST.a, LOST.c, 15] } },
    ...CROSS.slice(1).map(([t]) => ({ t, hR: { at: [...handAt(t), 15] } })) ], hold: [{ what: "beacon", from: 4.9, shows: () => ({}) }], pack: {} };
  const readAt = (run, t) => { const S = run.at(t); if (t > 10.4) { const h = S.P.R.hand; return Math.hypot(3.6 * (dot(h, run.sl.A) - LOST.a), 3.6 * (h.z - LOST.c), LOST.deep) / 100; } return signalAt(...run.where(t)); };
  const noteBeside = (S, run, t, [dx, dy], shows, k) => (cam) => { const o = cam.p(run.eye(t)), h = cam.p(S.P.R.hand), at = { p: () => h, C: cam.C }; return beaconNote(at, null, [o[0] + dx - h[0], o[1] + dy - h[1]], shows, k); };
  const FIELD = [{ a: 40, c: 6, ra: 336, rc: 200, i: 3 }], FIELD_VIEW = { slope: 15, loop: false, cam: [52, 24], tall: 540, wide: 460, patch: { up: 330, down: 290, left: 300, right: 300 } };
  const phoneAt = (run, id, t) => { const q = crowdOf(run).find((w) => w.who.id === id)?.at(t); if (!q) return []; const c = add(q.P.R.hand, add(mul(q.frame.F, 2), mul(UP, 5))); return [soft([add(c, mul(UP, -5)), add(c, mul(UP, 6))], 2.6, KIT.dark, { z: 5, key: "phone" })]; };
  const COMPANY = [
    { id: "lead", tone: "yellow", pack: {}, keys: [{ t: 0, till: 2.4, at: [-150, -250], face: 40, pose: "stand", see: [...LAST_SEEN, 0] }, { t: 3.2, till: 4.8, face: 168, pose: "halt", see: [-600, 20, 90] }, { t: 5.8, face: 30, pose: "stand", see: [LOST.a, LOST.c, 40] }] },
    { id: "call", tone: "blue", pack: {}, keys: [{ t: 0, till: 2.6, at: [-196, 62], face: -34, pose: "stand", see: [...LAST_SEEN, 0] }, { t: 3.4, pose: "stand", face: -30, hR: [9, -19, 160], eR: [0.2, -1, -0.5], swing: 0, see: [-60, -60, 60] }] },
  ];
  const searching = (me, more, { shows, way, from = 5.2 }) => cast({ me, others: COMPANY, land: debris(FIELD, [[LOST.a, LOST.c, 70], [...LAST_SEEN, 30]]), look: [[0, -48, -34, 47]], ...more,
    things: (S, run, on) => { const t = S.t; return [...buriedOne(on, { ...LOST, see: lerp(0.5, 1, clamp01((t - 9) / 1.5)) }), ...(t < 5.6 ? [markOn(on, LAST_SEEN, SNOW.toe, t)] : []), ...way(S, run, on, t), ...(t > 3.3 ? phoneAt(run, "call", t) : []), ...(t > from ? [{ top: true, draw: noteBeside(S, run, t, [-150, 118], shows(run, t), 7.4) }] : [])]; } });
  const TURNABOUT = [{ t: 0, till: 0.8, at: [-200, -70], face: 10, pose: "search", hR: [34, -14, 150], gz: [1, 0, 0.1] }, { t: 2.2, at: [-96, -128], face: -60, hR: [30, -20, 168] }, { t: 3, face: 88, hR: [36, 6, 160] }, { t: 5, at: [-120, 24], face: 150, hR: [30, -30, 172] }, { t: 5.8, face: 20, hR: [38, 0, 156] }, { t: 7.6, at: [14, -116], face: -50, hR: [28, -24, 174] }, { t: 8.6, till: 9, face: -150, hR: [34, -6, 158] }];
  const JUMPS = [[0, 27], [0.8, 27], [1.5, 31], [2.2, 24], [3, 33], [3.7, 18], [5, 29], [5.8, 22], [6.6, 35], [7.6, 19], [8.4, 31], [9, 34]], SPINS = [[0, 20], [1.5, -70], [2.2, 50], [3, -40], [3.7, 75], [5, -60], [5.8, 70], [6.6, -75], [7.6, 40], [8.4, -70], [9, 60]], jumpAt = (t) => JUMPS.filter(([s]) => s <= t).pop()[1], spinAt = track(SPINS, 9, false);
  Object.assign(SCENES, { rescue_search: {
    ...FIELD_VIEW, dur: 18, thumb: 13.1,
    ...searching(SEARCHER, {}, { shows: (run, t) => { const d = readAt(run, t), h = run.at(t); const w = h.o.psi * deg, to = [LOST.a - h.o.a, LOST.c - h.o.c]; return { dist: d, turn: turn((Math.atan2(to[1], to[0]) - w) / deg) }; },
      way: (S, run, on, t) => [...(t < 10.6 ? [wentBy(on, trailOf(run, t, 5.3), "#1f8a55")] : []), ...(t > 11 ? [crossMark(on, t)] : []), ...(t > 16.4 ? [downTo(on, (t - 16.6) / 0.6), markOn(on, [LOST.a, LOST.c], "#1f8a55", t, 15)] : [])] }),
    beats: [{ t: 0, id: "look", still: 1.6 }, { t: 2.3, id: "safe", still: 3.9 }, { t: 5, id: "signal", still: 8 }, { t: 10.2, id: "cross", still: 13.1 }],
    mistakes: {
      wave: { dur: 9, ...searching({ keys: TURNABOUT, hold: [{ what: "beacon", shows: () => ({}) }], pack: {} }, { }, { from: 0.2, shows: (run, t) => ({ dist: jumpAt(t), turn: spinAt(t), bad: 1 }), way: (S, run, on, t) => [wentBy(on, trailOf(run, t, 0.8), RED)] }) },
    },
  } });
  const downTo = (on, k) => ({ floor: true, draw(cam) { if (k <= 0) return ""; const p = cam.p(on.at(LOST.a, LOST.c, -3)), q = cam.p(on.at(LOST.a, LOST.c, -3 - (LOST.deep - 3) * ease(clamp01(k)))); return line2([p, q], "#fff", 5.4, 'opacity=".9"') + line2([p, q], "#1f8a55", 2.6, 'stroke-dasharray="7 5"') + (k >= 1 ? `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4.4" fill="#1f8a55" stroke="#fff" stroke-width="1.8"/>` : ""); } });
  const crossMark = (on, t) => ({ floor: true, draw(cam) { const ps = []; for (let s = 11; s < t; s += 0.1) ps.push(handAt(s)); ps.push(handAt(t)); const qs = ps.map(([a, c]) => cam.p(on.at(a, c, 1))); return line2(qs, "#fff", 8) + line2(qs, SNOW.toe, 4.2); } });

  const BODY = { a: -66, c: -2, turn: 0, deep: 56 }, HEAD_AT = [-4, -2], HOLE_A = track([[0, -28], [13.2, -28], [16.2, -104], [20, -104]], 20, false), DUG = track([[0, 0], [8.9, 0], [13, 1], [20, 1]], 20, false), ENDS = track([[0, 30], [13, 34], [16, 84], [20, 84]], 20, false);
  const holeAt = (t) => ({ a: HOLE_A(t), c: 6, deep: BODY.deep + 2, long: 196 - HOLE_A(t), wide: 196, k: DUG(t), end: ENDS(t) }), dugAway = (t, a, c) => { const h = holeAt(t); return Math.abs(c - h.c) < 104 ? pitFloor(h, a - h.a) : 0; };
  const ROUND = [[-38, -42], [-62, -35], [-46, -12]], SPIRAL = [...ROUND, [-20, -18], [-16, -44], [-32, -64], [-60, -60], [-82, -38]];
  const probeHoles = (on, done) => ({ floor: true, draw: (cam) => SPIRAL.map(([a, c], i) => { const ps = ringOf(12, (u) => cam.p(on.at(a + 5 * Math.cos(u), c + 5 * Math.sin(u), 0.6))); return i < done ? drawn(ps, i === 2 ? "#1f8a55" : "#3a5f9c", 1.4, "#fff") : line2([...ps, ps[0]], "#5f86c4", 1.8); }).join("") });
  const foil = (on, k) => ({ floor: true, draw(cam) { if (k <= 0) return ""; const P = (x, y) => cam.p(add(on.at(HEAD_AT[0] - 18 - x * lerp(0.25, 1, k), HEAD_AT[1] + y, 13 - BODY.deep), V(0, 2.4 * Math.sin(x * 0.22 + y * 0.1), 0))), up = [...Array(13)].map((_, i) => P(i * 6.6, -30 + 3 * Math.sin(i * 1.7))), low = [...Array(13)].map((_, i) => P(i * 6.6, 28 + 4 * Math.sin(i * 1.3 + 1))); return drawn([...up, ...[...low].reverse()], "#ffd34d", 2) + [2, 5, 8, 11].map((i) => line2([up[i], lerp2(up[i], low[i], 0.45), low[i]], "#fff3c4", 2.4, 'opacity=".9"')).join(""); } });
  const WAITS = { two: { t: 0, till: 6.8, at: [204, -46], face: 168, pose: "wait", see: [-40, 0, 60] }, three: { t: 0, till: 7, at: [272, 42], face: 190, pose: "wait", see: [-40, 0, 60] } };
  const DIGGERS = [
    { id: "two", tone: "blue", pack: { handle: (t) => (t > 7.3 ? 0 : 1) }, dip: dugAway, keys: [WAITS.two, { t: 7.6, till: 13, pose: "dig" }, { t: 13.8, pose: "stand", see: [0, 10, -40] }, { t: 16.4, at: [-56, -58], via: [[84, -72]], face: 90, hR: [48, -15, 88], hL: [48, 15, 88] }, { t: 17.3, pose: "knees", lean: 24, hR: [50, -14, 52], hL: [50, 14, 52], see: [-40, 0, -50] }, { t: 17.9, lean: 30, hR: { at: [-74, -19, -34] }, hL: { at: [-44, -19, -34] }, see: [-40, 0, -50] }], hold: [{ what: "shovel", from: 7.4, till: 13.4, side: "L", beat: 2 }] },
    { id: "three", tone: "green", pack: { handle: (t) => (t > 7.5 ? 0 : 1) }, keys: [WAITS.three, { t: 7.8, till: 14.6, pose: "dig" }, { t: 15.8, till: 16, pose: "stand", face: 90 }, { t: 17, pose: "yes", see: [300, 700, 560] }], hold: [{ what: "shovel", from: 7.6, till: 15, beat: 2.3 }] },
  ];
  const DIG_VIEW = { slope: 14, loop: false, cam: [16, 35], tall: 470, wide: 480, patch: { up: 262, down: 282, left: 190, right: 190 } }, GROUND = [{ a: 62, c: 0, ra: 305, rc: 186, i: 5 }], LOOK = [[0, 52, 0, 50]], KEEP_OFF = [[-70, 10, 96], [20, 0, 90], [110, 0, 100], [200, 0, 90]];
  Object.assign(SCENES, { rescue_dig: {
    ...DIG_VIEW, dur: 19.6, thumb: 11.6,
    ...cast({
      me: { pack: { handle: (t) => (t > 9.1 ? 0 : 1) }, dip: dugAway,
        keys: [{ t: 0, till: 2.45, at: [-38, -92], face: 90, pose: "probe" }, { t: 2.9, till: 5.05, at: [-60, -87], keep: 1 }, { t: 5.55, till: 6.5, at: [-46, -62], keep: 1 }, { t: 8.3, at: [112, -6], via: [[8, -88], [84, -70]], face: 90, pose: "stand" }, { t: 9, till: 13.2, face: 180, pose: "dig" },
          { t: 14.8, till: 15, at: [44, -3], face: 180, pose: "stand", hR: [48, -15, 88], hL: [48, 15, 88], see: [...HEAD_AT, -50] }, { t: 15.9, pose: "knees", lean: 26, hR: [52, -14, 52], hL: [52, 14, 52], see: [...HEAD_AT, -50] }, { t: 16.5, lean: 40, hR: { at: [3, -16, -33] }, hL: { at: [1, 12, -33] }, see: [...HEAD_AT, -50] }],
        hold: [{ what: "probe", till: 6.6, slow: 0.66, long: 220, plunges: [{ t: 0.25, deep: 83, at: ROUND[0] }, { t: 2.9, deep: 83, at: ROUND[1] }, { t: 5.55, deep: 46, at: ROUND[2], stay: 1 }] }, { what: "shovel", from: 9, till: 13.6, beat: 1.9 }] },
      others: DIGGERS, land: debris(GROUND, KEEP_OFF), look: LOOK,
      things: (S, run, on) => { const t = S.t; return [...pitOf(on, holeAt(t)), ...buriedOne(on, { ...BODY, see: t > 12.5 ? 1 : 0.85 }), foil(on, clamp01((t - 16.9) / 0.9)), ...(t < 8.9 ? [probeHoles(on, t < 0.6 ? 0 : t < 3.1 ? 1 : t < 5.9 ? 2 : 3)] : []), ...(t > 6.6 && t < 14.6 ? probeIn(on, { a: ROUND[2][0], c: ROUND[2][1], deep: 46, long: 220 }) : [])]; },
    }),
    beats: [{ t: 0, id: "probe", still: 6 }, { t: 6.6, id: "dig", still: 11.6 }, { t: 13.4, id: "face", still: 16.45 }, { t: 16.6, id: "warm", still: 19 }],
    mistakes: {
      top: { dur: 8, ...cast({
        me: { pack: { handle: 0 }, keys: [{ at: [-12, -4], face: 180, pose: "dig", lean: 38 }], hold: [{ what: "shovel", beat: 1.9 }] }, others: [{ id: "two", tone: "blue", pack: {}, keys: [WAITS.two] }, { id: "three", tone: "green", pack: {}, keys: [WAITS.three] }], land: debris(GROUND, KEEP_OFF), look: LOOK,
        things: (S, run, on) => { const t = S.t; return [...buriedOne(on, { ...BODY, see: 1 }), ...shaft2(on, FALLS_IN(t), t), pressing(on, [[-20, -14], [-20, 7]], t)]; },
      }) },
    },
  } });
  const FALLS_IN = track([[0, 0.2], [1.5, 0.62], [2.3, 0.26], [3.8, 0.66], [4.6, 0.28], [6.1, 0.66], [6.9, 0.3], [8, 0.34]], 8, false);
  const shaft2 = (on, k, t) => { const a = -80, c = -7, R1 = 38, lumps = [...Array(9)].map((_, i) => { const w = i * 0.7 + 0.4, go = clamp01(((t + 0.75) % 2.3) / 0.9 - 0.06 * i), far = lerp(R1 + 10, 12, go * (i % 3 ? 1 : 0.3)); return { a: a + far * Math.cos(w), c: c + 1.2 * far * Math.sin(w), h: -44 * k * clamp01((R1 - far) / 24), r: 6 + 5 * hash(i) }; });
    return [{ floor: true, draw(cam) { const ring = (q, d) => ringOf(26, (w) => cam.p(on.at(a + q * (1 + 0.07 * Math.sin(3 * w + 1)) * Math.cos(w), c + 1.2 * q * (1 + 0.06 * Math.sin(4 * w)) * Math.sin(w), -d))), top = ring(R1, 0), id = "sh-" + textHash(path2(top) + k.toFixed(2)); return drawn(top, "#8fb1e0", 2.2, SNOW.deep) + `<clipPath id="${id}"><path d="${path2(top)}"/></clipPath><g clip-path="url(#${id})">${drawn(ring(R1 * 0.72, 70 * k), "#cfe0f6", 1, "#7fa3d8")}</g>` + lumps.sort((p, q) => cam.d(on.at(p.a, p.c)) - cam.d(on.at(q.a, q.c))).map((q, i) => lumpSvg(cam.p(on.at(q.a, q.c, q.h)), q.r, i)).join(""); } }]; };
  const pressing = (on, feet, t) => ({ floor: true, draw: (cam) => feet.map(([a, c]) => { const o = 5 * Math.sin(t * 5), ps = [cam.p(on.at(a, c, -8 + o)), cam.p(on.at(a, c, -46 + o))]; return [["#fff", 9], [RED, 5.4]].map(([col, w]) => line2(ps, col, w) + line2(headOf(ps, 1.25), col, w)).join(""); }).join("") });
  Object.assign(CURES, {
    rescue_search: { wave: { beat: "cross", from: 10.6, to: 14.4, ring: "R.hand" } },
    rescue_dig: { top: { beat: "dig", from: 8.4, to: 12.4, rate: 1.1, ring: "feet" } },
  });
  Object.assign(WHYS, {
    rescue: [
      { scene: "rescue_search", from: 0.3, to: 2.2 },
      { scene: "rescue_search", mistake: "wave", from: 1.2, to: 6.4, rate: 2, bad: 1 },
      { scene: "rescue_search", from: 5.6, to: 9.8, rate: 1.5, good: 1 },
      { scene: "rescue_dig", from: 8.6, to: 12.8, rate: 1.5, good: 1 },
    ],
  });
}
{
  const DIVE = {
    psi: [[0, 0], [5.1, 0], [5.9, 14], [6.9, 38], [7.5, 45], [8.1, 38], [8.9, 2], [9.8, -32], [10.6, -45], [11.2, -38], [12, -8]],
    go: [[0, 0], [5.2, 0], [6, 8], [6.9, 27], [7.6, 38], [8.2, 36], [9, 11], [9.8, -18], [10.6, -36], [11.3, -36], [12, -18]],
    v: [[0, 0], [0.5, 12], [1.2, 80], [2.2, 215], [3.2, 330], [4.4, 390], [6, 400], [7.4, 350], [8.9, 400], [10.6, 350], [12, 390]],
    phi: [[0, 0], [5.3, 0], [6.1, 8], [6.8, 14], [7.2, 11], [7.7, 0], [8.8, -1.5], [9.3, -8], [9.9, -15], [10.4, -11], [10.9, 0], [12, 0]],
    float: [[0, 0], [0.9, 1], [1.7, 10], [2.6, 25], [3.4, 27], [3.95, 20], [4.55, 32], [5.2, 30], [6.5, 16], [7.7, 33], [8.5, 29], [9.6, 16], [10.9, 33], [12, 28]],
    th: [[0, 2], [0.8, 4], [1.7, 9], [2.6, 8], [3.35, 3], [3.95, 18], [4.6, 9], [5.2, 7], [6.5, 9], [7.7, 6], [9.6, 9], [10.9, 6], [12, 7]],
  };
  Object.assign(SCENES, { powder: {
    ...BESIDE, ...inPowder(50), slope: 13, dur: 12, loop: false, thumb: 7.7, wide: 234,
    keys: { ...DIVE, w: [[0, 0.48], [3.35, 0.5], [3.95, 0.26], [4.55, 0.47], [6.5, 0.45], [7.7, 0.48], [9.6, 0.45], [10.9, 0.48]],
      knee: [[0, 50], [1.2, 58], [3.35, 62], [3.95, 46], [4.55, 70], [5.2, 64], [6.5, 38], [7.7, 82], [8.5, 72], [9.6, 30], [10.9, 84], [12, 66]],
      lean: [[0, 8], [5, 8], [6.8, 5], [7.8, 9], [9.8, 15], [11, 11], [12, 8]], look: [[0, 0], [4.9, 0], [5.9, 28], [6.9, 48], [7.6, 34], [8.5, -18], [9.8, -52], [10.6, -44], [11.6, 0]], sh: [[0, 20], [5, 20], [6.6, 24], [8.2, 26], [9.6, 14], [12, 18]], hips: 11, down: 4 },
    beats: [{ t: 0, id: "run", still: 2.9 }, { t: 3.4, id: "press", still: 3.95 }, { t: 5.1, id: "sink", still: 6.4 }, { t: 7.1, id: "float", still: 7.7 }],
    mistakes: {
      sit: { dur: 6.5, keys: { psi: [[0, 0], [2.6, 0], [4, 9], [5, 5], [6.5, 11]], go: [[0, 0], [2.8, 0], [4.2, 6], [6.5, 8]], v: [[0, 260], [1.4, 330], [4, 360], [6.5, 330]], phi: [[0, 0], [2.6, 0], [3.6, 7], [4.8, 4], [6.5, 7]],
        float: [[0, 26], [0.8, 27], [2, 13], [4, 9], [6.5, 6]], th: [[0, 7], [0.8, 7], [2, 17], [4, 19], [6.5, 20]], w: [[0, 0.46], [0.8, 0.44], [2, 0.14], [6.5, 0.1]], side: [[0, 0], [0.8, 0], [2, -20], [6.5, -24]],
        knee: [[0, 60], [0.8, 60], [2, 80], [6.5, 94]], lean: [[0, 8], [6.5, 10]], look: [[0, 0], [2.6, 0], [3.6, 50], [6.5, 56]], sh: [[0, 20], [2.4, 16], [3.4, -30], [6.5, -34]], hips: [[0, 11], [2.4, 8], [3.4, -8], [6.5, -10]] } },
      dig: { dur: 6, keys: { psi: [[0, 0], [0.9, 0], [1.5, -26], [2.2, -66], [2.8, -74], [6, -74]], go: [[0, 0], [1, 0], [2, -14], [2.8, -24], [6, -24]], v: [[0, 380], [1, 390], [1.6, 340], [2.3, 170], [2.9, 40], [3.3, 0], [6, 0]], phi: [[0, 0], [0.9, 0], [1.6, -22], [2.2, -36], [2.9, -32], [3.6, -20], [6, -18]],
        float: [[0, 29], [1, 30], [1.6, 22], [2.3, 8], [3, 1], [3.5, 0], [6, 0]], th: [[0, 7], [1, 7], [2.3, 2], [3, 0], [6, 0]], w: 0.48, knee: [[0, 62], [1, 60], [1.8, 40], [2.6, 78], [3.5, 58], [4, 74], [4.5, 44], [5, 72], [5.5, 48], [6, 54]], lean: [[0, 8], [1, 9], [2.2, 17], [3.4, 14], [6, 13]],
        look: [[0, 0], [1, -20], [2.4, -50], [6, -44]], sh: [[0, 20], [2, 10], [6, 8]], hips: 8 } },
    },
  } });
  Object.assign(CURES, { powder: {
    sit: { beat: "press", from: 3.1, to: 4.9, ring: [[0, "R.foot"], [4.2, "nose"]] },
    dig: { beat: "sink", from: 5.2, to: 7.7, ring: "knees" },
  } });
  Object.assign(WHYS, {
    "side-powder": [
      { scene: "powder", mistake: "dig", from: 0.5, to: 3.3, rate: 1.1, bad: 1, signs: [{ ring: "knees", at: 2 }] },
      { scene: "powder", mistake: "sit", from: 0.7, to: 3.6, rate: 1.1, bad: 1, signs: [{ ring: "R.knee", at: 1.9 }] },
      { scene: "powder", from: 3.2, to: 4.8, rate: 0.8, good: 1, signs: [{ arrow: "R.knee", to: "in", long: 30, skip: 14, at: 3.5 }, { ring: "nose", at: 3.85 }] },
      { from: 5.4, to: 8.2, good: 1, signs: [{ way: "nose", since: 5.4 }] },
    ],
  });
}
{
  const WOOD = 130, KNEES = WOOD - 46, AFLOAT = WOOD - 20;
  const veilOf = (cam, f, R, people) => Math.max(0, ...people.map((v) => (cam.d(f) > cam.d(v) ? clamp01((R + 46 - Math.abs(cam.p(f)[0] - cam.p(v)[0])) / 34) : 0)));
  const wood = (S, run) => { const { sl } = run, eye = run.eye(S.t), p = patchOf(run), a0 = dot(eye, sl.A), people = [S.P.pel, ...matesIn(run, S.t).map(({ m, t }) => sl.at(...m.where(t), WOOD + 60))], out = [];
    for (const [a, c, H, R] of run.x.firs) {
      const room = Math.min(a - a0 + p.up, a0 + p.down - a, c - eye.z + p.left, eye.z + p.right - c) - 50, seen = clamp01(room / 50); if (!seen) continue;
      const f = sl.at(a, c, WOOD - 4), low = (q, h) => (w) => sl.at(a + q * Math.cos(w), c + q * Math.sin(w), WOOD + h);
      out.push({ floor: true, side: true, draw: (cam) => `<g opacity="${seen.toFixed(2)}"><path d="${path2(ringOf(18, (w) => cam.p(low(R * 0.72, 0)(w))))}" fill="${POWDER.bank}" opacity=".7"/><path d="${path2(ringOf(14, (w) => cam.p(low(R * 0.34, 0)(w))))}" fill="${POWDER.shade}" opacity=".8"/></g>` });
      out.push({ ...fir(f, H, R), side: true, draw: (cam) => `<g opacity="${seen.toFixed(2)}">${fir(f, H, R, veilOf(cam, f, R, people)).draw(cam)}</g>` });
    }
    return out;
  };
  const pointing = (keys, T, much) => { const [look, psi, sh, k] = [keys.look, keys.psi, keys.sh, much].map((q) => track(q, T, false)); return (t) => { const w = (look(t) - psi(t) + sh(t)) * deg, g = k(t), aim = (x, y) => lerp(x, y, g); return { front: { out: aim(33, 49 * Math.cos(w) - D.shW), fwd: aim(17, 49 * Math.sin(w)), down: aim(27, 5) } }; }; };

  const dashes = (ps, col, w, dash, op = 1) => `<g opacity="${op.toFixed(2)}">${[["#fff", w + 3.4], [INK, w + 1.4], [col, w]].map(([c, x], i) => line2(ps, c, f1(x), i ? `stroke-dasharray="${dash}"` : 'opacity=".7"')).join("")}</g>`;
  const patchOn = (cam, sl, [a, c], R, col, op = 1) => { const ring = ringOf(40, (w) => cam.p(sl.at(a + R * Math.cos(w), c + R * Math.sin(w), WOOD + 1))); return `<path d="${path2(ring)}" fill="${col}" opacity="${(0.2 * op).toFixed(2)}"/>` + dashes([...ring, ring[0]], col, 2.6, "9 7", op); };
  const GAPS = [[1.5, 4.2, [168, -62]], [4.2, 5.3, [400, -72]], [5.3, 6.2, [645, 37]], [6.2, 8, [960, -36]], [8, 9.6, [1400, -24]]], NEXT = [14.1, 15.8, [1618, -258]];
  const meant = (cam, sl, hand, [from, till, at], t) => { const k = clamp01((t - from) / 0.3) * clamp01((till - t) / 0.3); return k ? patchOn(cam, sl, at, 52, LIME, k) + dashes([hand(), sl.at(...at, WOOD)].map(cam.p), LIME, 2.2, "2 8", k) : ""; };
  let second = null;   /* the other one's run, for the hand that points once they lead */
  const gapSign = (cam, S, t) => GAPS.map((g) => meant(cam, S.hill, () => S.P.L.hand, g, t)).join("") + meant(cam, S.hill, () => (second ||= makeRun({ ...COMING, beats: [], slope: S.hill.alpha, dur: T, loop: false, cam: [0, 27] })).at(t).P.L.hand, NEXT, t);
  const stareSign = (cam, S, t) => { const sl = S.hill, [a, c, h] = S.spots.tree, eye = add(S.P.head, mul(S.P.gaze, 11)), trunk = sl.at(a, c, h), on = (v, x = 0) => { const q = sub(v, mul(sl.N, sl.high(v) - WOOD - x)); return cam.p(q); }, nose = S.b.at(BOARD.half + 6, 0), way = [on(nose), on(sl.at(a - 14, c))], go = clamp01((2.3 - t) / 0.3);
    return patchOn(cam, sl, [a - 46, c + 148], 52, LIME) + dashes([eye, trunk].map(cam.p), SIGN_RED, 3, "10 7") + ringSvg(cam, S, ["tree"], 1, SIGN_RED, 1.5) + (go ? `<g opacity="${go.toFixed(2)}">${strokes(way, SIGN_RED, 0.8, headOf(way, 0.8))}</g>` : ""); };
  const hugSign = (cam, S) => { const { P, b, hill: sl } = S, [a, c] = S.spots.tree, ring = (R, h) => ringOf(36, (w) => cam.p(sl.at(a - 12 + R * Math.cos(w), c + R * Math.sin(w), h))), top = ring(66, WOOD), low = ring(26, 12), under = (x, y) => { const [u, v] = sl.high(x) < sl.high(y) ? [x, y] : [y, x], hu = sl.high(u) - WOOD, hv = sl.high(v) - WOOD; return hu >= -2 ? "" : path2([u, hv > 0 ? lv(u, v, hu / (hu - hv)) : v].map(cam.p), false); };
    const legs = ["L", "R"].map((k) => under(P[k].ankle, P[k].knee) + under(P[k].knee, P[k].hip)).join("") + under(P.pel, P.sc), deep = clamp01((WOOD - 26 - sl.high(b.c)) / 30);
    return (deep ? `<g opacity="${deep.toFixed(2)}"><path d="${path2(hull2([...top, ...low]))}" fill="#5f8fd0" opacity=".3"/><path d="${legs}" fill="none" stroke="${LEG}" stroke-width="13" stroke-linecap="round" opacity=".45"/>${line2([-1, 1].map((k) => cam.p(b.at(k * BOARD.eff, 0))), LEG, 6, 'opacity=".45"')}</g>` : "") + dashes([...top, top[0]], SIGN_RED, 2.8, "9 7"); };
  const SIDE = { w: 0.47, hips: 9, down: 4 };
  const seated = (t0) => [
    { t: t0 + 0.34, board: { phi: -26 }, pel: [-31, 0, 42], sc: [-20, 0, 92], head: [-10, 0, 109], hF: [-14, 44, 84], hR: [-14, -44, 84], eF: [-0.3, 1, -0.5], eR: [-0.3, -1, -0.5], kF: [0.45, 0.2, 1], kR: [0.45, -0.2, 1], gz: [0.97, 0.1, -0.12] },
    { t: t0 + 0.66, board: { phi: -34, h: 1 }, pel: [-50, 0, 12], sc: [-55, 0, 63], head: [-47, 0, 81], hF: [-58, 46, 30], hR: [-58, -46, 30], gz: [0.97, 0, -0.05] },
    { t: t0 + 1.3, board: { phi: -32, h: 0 }, pel: [-51, 0, 11], sc: [-60, 0, 61], head: [-54, 0, 80], hF: [-62, 44, 20], hR: [-62, -44, 20], gz: [0.98, 0, 0.1] },
  ];
  const HUGGED = [388, 0];
  const caught = (from, till) => (t) => { const g = ease(clamp01((t - from) / (till - from))); return !g ? {} : { put: (sg, hand, { sl, sh, shLat, front, ep }) => { const on = sl.at(...HUGGED, 0), high = sl.high(sh) + (sg < 0 ? 12 : -6), off = flat(sub(sh, on), sl.N), goal = add(add(on, mul(sl.N, high)), mul(off, 9)), way = sub(goal, sh), far = len(way);
    return { hand: lv(hand, far > 52 ? add(sh, mul(way, 52 / far)) : goal, g), ep: lv(ep, add(mul(shLat, sg * 0.6), mul(sl.N, -1)), g) }; } }; };

  const T = 15.9;
  const LEAD = {
    psi: [[0, -78], [3, -76], [3.8, -46], [4.6, 0], [5.3, 36], [5.7, 40], [6.4, 4], [7.1, -34], [7.5, -40], [8.2, -6], [8.9, 38], [9.7, 74], [10.3, 80], [T, 80]],
    go: [[0, -10], [3, -34], [3.9, -36], [4.7, -10], [5.4, 20], [5.9, 30], [6.5, 10], [7.2, -18], [7.7, -30], [8.3, -12], [9, 16], [9.8, 34], [10.4, 20], [T, 20]],
    v: [[0, 0], [2.9, 0], [3.5, 70], [4.4, 220], [5.4, 270], [7.2, 270], [8.6, 275], [9.5, 150], [10.3, 20], [10.7, 0], [T, 0]],
    phi: [[0, -10], [3, -10], [3.8, 0], [4.7, 1], [5.3, 12], [5.6, 11], [6, 0], [6.4, -1.5], [7, -13], [7.4, -12], [7.8, 0], [8.2, 1.5], [8.9, 13], [9.6, 18], [10.5, 12], [T, 11]],
    float: [[0, KNEES], [2.9, KNEES], [3.6, KNEES + 6], [4.5, AFLOAT - 4], [5.4, AFLOAT - 12], [6.1, AFLOAT + 2], [7.1, AFLOAT - 12], [7.9, AFLOAT + 2], [9, AFLOAT - 12], [9.8, AFLOAT - 24], [10.8, KNEES], [T, KNEES]],
    th: [[0, 0], [3.2, 3], [4.2, 9], [5, 7], [9, 8], [10.2, 2], [T, 0]],
  };
  const LEADING = { ...LEAD, w: 0.47,
    knee: [[0, 44], [3, 52], [4.4, 62], [5.4, 46], [6.1, 82], [7.1, 46], [7.9, 82], [9, 48], [10, 60], [11, 42], [T, 42]], lean: [[0, 15], [3, 16], [4.7, 9], [5.4, 5], [6.2, 10], [7.2, 15], [8, 10], [9.2, 5], [T, 4]],
    look: [[0, 80], [0.8, 80], [1.6, -26], [3, -22], [4, 10], [4.8, 30], [5.4, 32], [6.1, -14], [7.2, -32], [7.8, 10], [8.8, 42], [9.7, 76], [10.5, 140], [11.1, 178], [12.4, 202], [13.3, 228], [14.6, 236], [T, 250]],
    sh: [[0, -12], [0.8, -12], [1.6, 14], [4.4, 20], [5.4, 24], [7.2, 12], [9, 22], [10.6, 12], [12.4, 4], [13.4, -14], [T, -18]], hips: [[0, 6], [5, 10], [12.6, 2], [T, -6]], down: 4 };
  const STAYS = { psi: -82, phi: -11, v: 0, go: 0, float: KNEES, knee: 42, lean: 15, look: [[0, -80], [1.7, -80], [2.6, -24], [6, -20]], sh: [[0, 16], [1.7, 16], [2.6, 6]], hips: 2, down: 4 };
  const COMES = {
    psi: [[9.9, 20], [10.5, 36], [11.2, 4], [12, -38], [12.6, -66], [13, -78], [14, -76], [14.6, -42], [15.2, -2], [T, 30]], go: [[9.9, 4], [10.6, 24], [11.3, 12], [12, -16], [12.7, -32], [13.2, -26], [14, -24], [14.6, -28], [15.2, -10], [T, 12]],
    v: [[9.89, 0], [9.9, 250], [11.6, 260], [12.3, 190], [12.8, 85], [13.15, 14], [13.35, 0], [14, 0], [14.5, 80], [15.1, 180], [T, 225]], phi: [[9.9, 8], [10.5, 12], [10.9, 0], [11.3, -1.5], [12, -13], [12.7, -18], [13.3, -12], [14, -9], [14.5, 0], [15.2, 1.5], [T, 11]],
    float: [[9.9, AFLOAT - 8], [10.5, AFLOAT - 12], [11.1, AFLOAT + 2], [12, AFLOAT - 12], [12.7, AFLOAT - 24], [13.3, KNEES], [14.05, KNEES], [14.7, AFLOAT - 16], [15.3, AFLOAT], [T, AFLOAT - 10]], th: [[9.9, 8], [12.2, 6], [13, 0], [14, 0], [14.8, 9], [T, 8]], w: 0.47,
    knee: [[9.9, 56], [10.5, 46], [11.1, 82], [12, 46], [12.7, 64], [13.4, 44], [14, 50], [14.7, 64], [15.3, 72], [T, 50]], lean: [[9.9, 6], [10.5, 5], [11.2, 10], [12, 15], [14.3, 15], [15.1, 9], [T, 6]],
    look: [[9.9, 20], [10.6, 20], [11.4, -20], [12.3, 20], [12.9, 58], [13.7, 58], [14.3, -20], [15.1, -4], [T, 16]], sh: [[9.9, 22], [12, 14], [13, -4], [13.7, -4], [14.4, 14], [T, 22]], hips: [[9.9, 9], [13, 2], [14.5, 9]], down: 4,
  };
  const COMING = { start: [682, -262], tone: "blue", from: 9.9, keys: COMES, arms: pointing(COMES, T, [[0, 0], [13.9, 0], [14.5, 1], [T, 1]]) };
  const FIRS = [[215, 118, 300, 70], [120, -345, 330, 78], [395, -300, 285, 66], [480, 232, 310, 72], [590, -405, 330, 78], [705, -185, 300, 70], [845, 270, 290, 68], [935, -405, 320, 74], [1150, 118, 305, 70], [1215, -395, 330, 78], [1390, 300, 300, 70], [1800, 110, 300, 70], [1960, 210, 320, 74]];
  Object.assign(SCENES, { trees: {
    ...BESIDE, ...inPowder(WOOD), cam: [0, 27], slope: 14, dur: T, loop: false, thumb: 5.5, wide: 262, tall: track([[0, 325], [3, 325], [4.4, 352], [11, 340], [13, 385], [T, 385]], T, false), eye: track([[0, WOOD + 60], [11, WOOD + 60], [13, WOOD + 92], [T, WOOD + 92]], T, false), hide: ["line"], corner: null, patch: { up: 470, down: 470, left: 420, right: 420 },
    ahead: track([[0, 0], [1.6, 26], [3.2, 26], [5, 50], [8.6, 50], [11, -78], [12.5, -94], [14.1, -88], [15.5, -4], [T, 14]], T, false),
    keys: LEADING, arms: pointing(LEADING, T, [[0, 0], [0.9, 0], [1.6, 1], [2.9, 1], [3.4, 0.9], [8.8, 1], [9.8, 0], [T, 0]]),
    mates: [{ start: [-20, 178], tone: "blue", till: 8, keys: STAYS }, COMING],
    props: wood, firs: FIRS, marks: gapSign, spots: { tree: [1150, 118, WOOD + 34] },
    beats: [{ t: 0, id: "plan", still: 2.2 }, { t: 3, id: "gap", still: 5.5 }, { t: 9.2, id: "wait", still: 11.8 }, { t: 13, id: "next", still: 15.4 }],
    mistakes: {
      stare: { dur: 5.4, mates: [], marks: stareSign, ahead: track([[0, 66], [2, 66], [3.2, 26]], 9, false), tall: 350, wide: 322, eye: WOOD + 60, spots: { tree: [694, 48, WOOD + 62] }, firs: [[694, 48, 320, 74], [250, -290, 320, 76], [600, -330, 300, 70], [930, -230, 320, 74]], arms: null,
        keys: { ...SIDE, psi: [[0, 30], [0.7, 14], [1.3, 2], [1.9, 0], [2.3, -34], [2.7, -74], [5.4, -76]], go: [[0, 14], [0.8, 8], [1.6, 0], [5.4, 0]], v: [[0, 240], [1.9, 245], [2.3, 190], [2.75, 40], [3, 0], [5.4, 0]], phi: [[0, 6], [0.8, 0], [1.9, 0], [2.3, -16], [2.7, -30]],
          float: [[0, AFLOAT - 10], [0.9, AFLOAT], [1.9, AFLOAT - 2], [2.5, AFLOAT - 12], [3.2, AFLOAT - 16], [5.4, AFLOAT - 20]], th: [[0, 8], [1.9, 7], [2.5, 2], [2.7, 0]], knee: [[0, 52], [0.9, 62], [1.9, 40], [2.5, 70]], lean: [[0, 7], [1.9, 7], [2.6, 15]], look: [[0, 10], [0.8, 2], [5.4, 0]], sh: [[0, 22], [2, 24], [2.6, 14]], down: 2 },
        hand: [{ from: 2.5, hold: true, keys: seated(2.5) }], puffs: [{ t: 2.95, at: "pel", size: 46 }], beats: [{ t: 0 }] },
      hug: { dur: 6, mates: [], marks: hugSign, ahead: 20, sway: [[0, 0], [1.4, 0], [2.8, -14]], tall: 330, eye: WOOD + 40, spots: { tree: [...HUGGED, WOOD + 20] }, firs: [[...HUGGED, 330, 78], [620, 230, 310, 72], [120, -290, 320, 76], [640, -280, 320, 74]],
        keys: { ...SIDE, psi: [[0, 24], [0.6, 8], [1.3, -30], [1.9, -54], [2.4, -62], [6, -62]], go: [[0, 14], [0.7, 8], [1.4, -6], [2.2, -12], [6, -12]], v: [[0, 200], [1, 200], [1.6, 150], [2.1, 50], [2.5, 0], [6, 0]], phi: [[0, 6], [0.6, 0], [0.9, -1.5], [1.5, -13], [2.2, -15], [3, -8], [6, -8]],
          float: [[0, AFLOAT - 6], [0.7, AFLOAT], [1.6, AFLOAT - 12], [2.3, AFLOAT - 20], [2.7, AFLOAT - 26], [3.3, 30], [3.7, 22], [6, 20]], th: [[0, 8], [1.6, 6], [2.5, 0]], knee: [[0, 50], [0.7, 70], [1.6, 50], [2.5, 46], [3.2, 24], [3.8, 50], [6, 50]], lean: [[0, 7], [1, 10], [2, 15], [2.7, 15], [3.5, 20], [6, 20]], offT: [[0, 0], [2.6, 0], [3.5, 25], [6, 25]], look: [[0, 10], [1.2, -30], [2.4, -40], [3.2, -60], [6, -64]], down: [[0, 4], [3, 4], [3.6, -8]], sh: [[0, 20], [1.6, 12], [3, 20], [6, 26]] },
        arms: caught(2.7, 3.5), puffs: [{ t: 3, at: "L.knee", size: 40 }], beats: [{ t: 0 }] },
    },
  } });
  const GROUND = 176, WELL = { from: 3.45, till: 4.15, dig: [10.9, 15.2] }, sinks = track([[0, 0], [WELL.from, 0], [WELL.till, 1]], 30, false), dug = track([[0, 0], [WELL.dig[0], 0], [WELL.dig[1], 1]], 30, false);
  const CUT = 9, TILT = 14, LEVEL = Math.tan(TILT * deg);   /* where across the hill it is cut, and how steep it is */
  const DEPTH = GROUND / Math.cos(TILT * deg), snowAt = (x) => -x * LEVEL, groundAt = (x) => snowAt(x) - DEPTH;
  const hollow = (g) => [...[[-46, 0], [-52, -26], [-40, -92], [-26, -150]].map(([x, y]) => [x, snowAt(x) + y]), [-15, groundAt(-15)], [15 + 30 * g, groundAt(15 + 30 * g)], ...[[27, -140, 38], [40, -84, 42], [52, -24, 38], [46, 0, 36]].map(([x, y, more]) => [x + more * g, snowAt(x + more * g) + y])];
  const fillOf = (ps, col, more = "") => `<path d="${path2(ps)}" fill="${col}" ${more}/>`;
  function section(S, run) {
    const { sl } = run, t = S.t, g = sinks(t), k = dug(t), o = sl.at(0, CUT, 0), P = (cam) => ([x, y]) => cam.p(add(o, V(x, y, 0))), hole = hollow(g), xs = [-360, 400], rim = `stroke="${SNOW.deep}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
    const end = lerp(186, 74, k), low = lerp(6, 98, k), pit = [[212, 0], [Math.min(206, end + 52), -low * 0.9], [Math.min(196, end + 14), -low], [end, -low * 0.8], [end, 0]].map(([x, y]) => [x, snowAt(x) + y]);
    const face = { floor: true, draw: (cam) => { const q = P(cam), layer = (d) => line2(xs.map((x) => q([x, snowAt(x) - d])), "#8fb1e0", 1.6, 'stroke-dasharray="10 9" opacity=".7"');
      const grains = [...Array(34)].map((_, i) => { const d = 12 + 158 * hash(i * 3.3), wide = lerp(44, 14, d / DEPTH), x = (hash(i * 7.1) * 2 - 1) * wide + (i % 2 ? 26 * g : 0); return ball(q([x, snowAt(x) - d]), 1.3 + 1.7 * hash(i)); }).join("");
      let s = layer(44) + layer(94) + layer(142) + fillOf([...xs.map((x) => q([x, groundAt(x)])), ...[...xs].reverse().map((x) => q([x, groundAt(x) - 130]))], "#c9b9a6") + line2(xs.map((x) => q([x, groundAt(x)])), "#8d7b69", 2);
      s += fillOf(hole.map(q), "#7fa5da", rim) + `<path d="${grains}" fill="#fff" opacity=".92"/>`;
      if (k > 0.02) { const back = [[212, 0], [end, 0]].map(([x]) => [x, snowAt(x)]); s += fillOf([...back.map(q), ...back.reverse().map(([x, y]) => cam.p(add(sl.at(0, -48, 0), V(x, y, 0))))], "#a9c6ec") + fillOf(pit.map(q), "#dbe8f8") + `<path d="${path2((k > 0.9 ? pit.slice(0, 3) : pit).map(q), false)}" fill="none" ${rim}/>`; }
      return s; } };
    const full = clamp01((t - WELL.till + 0.25) / 0.5), loose = { top: true, draw: (cam) => { if (!full) return ""; const q = P(cam), d = 104, top = [...Array(9)].map((_, i) => { const x = lerp(80, -40, i / 8); return [x, snowAt(x) - d + 5 * Math.sin(i * 1.7)]; }); return `<g opacity="${(0.86 * full).toFixed(2)}">${fillOf([...hole.slice(2, 8).map(([x, y]) => [x, Math.min(y, snowAt(x) - d)]), ...top].map(q), "#eaf3fe")}${line2(top.map(q), POWDER.shade, 1.6)}</g>`; } };
    const foot = add(sl.at(0, -3, 0), V(0, -DEPTH + 2, 0)), crown = add(sl.at(0, -4, 0), V(0, -38, 0));
    return [face, loose, rod(foot, add(foot, V(0, DEPTH + 40, 0)), 12, "#7a5a48"),
      { ...fir(crown, 440, 104), side: true, draw: (cam) => fir(crown, 440, 104, clamp01((-4 - S.P.pel.z) / 14) * clamp01((122 - Math.abs(cam.p(crown)[0] - cam.p(S.P.pel)[0])) / 34)).draw(cam).replace(/<g opacity="1.00">.*?<\/g>/, "") }, ...[[-250, -260], [262, -330]].map(([a, c]) => ({ ...fir(sl.at(a, c), 330, 78), side: true }))];
  }
  const calls = (cam, S, t) => { if (t < 6.9 || t > 14.6) return ""; const m = cam.p(add(S.P.head, add(mul(S.P.gaze, 12), V(0, 4, 0)))); return [0, 1, 2].map((i) => { const u = (t * 0.9 + i / 3) % 1, r = 10 + 34 * u; return line2([...Array(9)].map((_, j) => { const w = (-118 + (j / 8) * 76) * deg; return [m[0] + r * Math.cos(w), m[1] + r * Math.sin(w)]; }), SNOW.toe, 3, `opacity="${(Math.sin(Math.PI * u) * 0.95).toFixed(2)}"`); }).join(""); };
  const plumb = ({ down = 0, ...k }) => ({ ...Object.fromEntries(Object.entries(k).map(([n, v]) => [n, ["pel", "sc", "head", "hF", "hR"].includes(n) ? [v[0] * Math.cos(TILT * deg) + v[2] * Math.sin(TILT * deg) - down, v[1], v[2] * Math.cos(TILT * deg) - v[0] * Math.sin(TILT * deg)] : v])), board: { ...k.board, p: -down } });
  const HOLDING = { down: 38, board: { phi: 2 }, pel: [3, 0, 92], sc: [9, 0, 143], head: [6, 0, 162], hF: [39, 9, 153], hR: [40, -8, 139], eF: [0.1, 1, -0.5], eR: [0.1, -1, -0.5], kF: [1, 0.15, 0.1], kR: [1, -0.15, 0.1], gz: [0.55, 0.1, 0.5] }, CLEARS = { ...HOLDING, eR: [0.1, -1, -0.3], gz: [0.35, 0.1, 0.8] };
  SCENES.tree_well = {
    slope: TILT, dur: 17, loop: false, cam: [14, 10], corner: null, noWeight: true, hide: ["line", "trail", "edge", "mass", "look"], patch: { up: 330, down: 360, left: 430, right: CUT, deep: GROUND + 150 }, tall: 420, wide: 330, thumb: 5.4, spins: [[0, 3.1]], start: [116, -163],
    keys: { psi: [[0, 112], [3, 112], [3.7, 90]], go: 116, v: [[0, 0], [0.8, 0], [2, 98], [2.8, 108], [3.25, 52], [3.5, 0]], phi: [[0, 9], [3, 8]], float: [[0, GROUND], [WELL.from, GROUND], [WELL.till, 14], [17, 12]], knee: 46, lean: 5, look: [[0, 120], [3, 160]], sh: 12, hips: 6, down: 4 },
    hand: [{ from: 3.1, hold: true, keys: [
      { t: 3.6, down: 5, board: { phi: 3 }, pel: [6, 0, 84], sc: [17, 0, 133], head: [22, 0, 151], hF: [40, 24, 142], hR: [40, -24, 138], eF: [0, 1, -0.4], eR: [0, -1, -0.4], kF: [1, 0.15, 0.1], kR: [1, -0.15, 0.1], gz: [0.9, 0, -0.1] },
      { t: 4.2, ...HOLDING }, { t: 6.5, ...HOLDING },
      ...[[7.1, -7, 160], [7.7, -17, 168], [8.3, -5, 159], [8.9, -17, 168], [9.5, -6, 160], [15, -6, 160]].map(([t, q, h]) => ({ t, ...CLEARS, hR: [24, q, h] })), { t: 15.8, ...CLEARS, hR: [24, -6, 160], gz: [0.1, 0.8, 0.5] },
    ].map(plumb) }],
    ...cast({ others: [{ id: "mate", tone: "blue", keys: [{ t: 0, till: 9, at: [470, -78], face: 180, pose: "stand" }, { t: 10.6, at: [212, -80], face: 146 }, { t: 10.9, till: 12.9, pose: "dig" }, { t: 13.4, till: 17, at: [180, -80] }], hold: [{ what: "shovel", from: 10.9 }] }],
      things: section, land: { ...debris(), at: (a, c) => (a > 140 && c > -120 ? 0 : -GROUND), hard: () => true }, look: [[0, 84, 0, 0]] }),
    marks: calls, spots: { wellHollow: [44, CUT, -52] }, names: [["wellHollow", 0.3, 3.1]],
    beats: [{ t: 0, id: "hollow", still: 2 }, { t: 3.2, id: "hold", still: 5.4 }, { t: 6.5, id: "call", still: 8 }, { t: 9.4, id: "dig", still: 14.6 }], mistakes: {},
  };
  Object.assign(CURES, { trees: {
    stare: { beat: "gap", from: 3.9, to: 6.6, ring: [[0, "head"], [5, "L.hand"]] },
    hug: { beat: "wait", from: 8.4, to: 10.9, ring: "pel", sign: { gap: ["pel", "tree"] } },
  } });
  Object.assign(WHYS, {
    trees: [
      { scene: "trees", mistake: "stare", from: 0.6, to: 3.1, rate: 1.1, bad: 1, signs: [{ ring: "tree", wide: 1.7 }] },
      { scene: "trees", mistake: "hug", from: 1.1, to: 3.9, rate: 1.1, bad: 1, signs: [{ arrow: "pel", to: "down", long: 36, skip: 22, at: 2.7 }] },
      { scene: "trees", from: 3.7, to: 6.4, rate: 1.1, good: 1, signs: [{ ring: "L.hand" }] },
      { scene: "trees", from: 10.6, to: 13, rate: 1.1, good: 1, signs: [{ ring: "head" }] },
      { scene: "tree_well", from: 11, to: 15.2, rate: 1.8, good: 1, signs: [{ ring: "head", at: 11.6 }] },
    ],
  });
}
}
})();
lessonPack("powder", {"slabTop":["结成一整块的雪","one solid slab","ein festes Brett"],"looseLayer":["底下一层松的","a loose layer below","darunter lockerer Schnee"],"wellHollow":["空的、松的","hollow, loose","hohl, locker"]});
