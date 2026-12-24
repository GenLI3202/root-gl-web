(() => {
  const INK = "#1b1330", LAV = "#b6a2ff", ORG = "#ff7a2d", LIME = "#d4ff3f", PINK = "#ff9ec7", SKIN = "#ffd9c2", LEG = "#3b2f6b";
  const deg = Math.PI / 180;
  /* ── 3D skeleton: x forward (or toward the head on the floor), y up, z lateral (+z = right side) ── */
  const V = (x, y, z) => ({ x, y, z });
  const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z);
  const mul = (a, k) => V(a.x * k, a.y * k, a.z * k), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const len = (a) => Math.hypot(a.x, a.y, a.z), norm = (a) => mul(a, 1 / (len(a) || 1));
  const lerp = (a, b, t) => a + (b - a) * t, lv = (a, b, t) => V(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
  const ease = (t) => t * t * (3 - 2 * t);
  const D = { shank: 42, thigh: 44, torso: 52, uarm: 28, farm: 26, hipW: 9, shW: 18 };

  /* two-bone IK: root→mid has length s, mid→end has length t; the joint bends toward `pole`; an out-of-reach end is pulled in */
  function ik(root, end, s, t, pole) {
    const d = sub(end, root), L = Math.min(len(d), s + t - 0.01), u = norm(d);
    const a = (s * s - t * t + L * L) / (2 * L), h = Math.sqrt(Math.max(0, s * s - a * a));
    const n = norm(sub(pole, mul(u, dot(pole, u))));
    const mid = add(add(root, mul(u, a)), mul(n, h));
    return { mid, end: add(mid, mul(norm(sub(end, mid)), t)) };
  }


  const mz = (v) => V(v.x, v.y, -v.z);

  const mid = (a, b, t = 0.5) => lv(a, b, t);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));


  const f1 = (n) => n.toFixed(1);
  const pts2 = (a) => a.map((q) => f1(q[0]) + "," + f1(q[1])).join(" ");
  function cap(a, b, w, fill, op = 1) {
    const c = `x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke-linecap="round"`;
    return `<g opacity="${op.toFixed(2)}"><line ${c} stroke="${INK}" stroke-width="${w + 3.2}"/><line ${c} stroke="${fill}" stroke-width="${w}"/></g>`;
  }
  const dotSvg = (c, r, fill, op) => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.4" opacity="${op.toFixed(2)}"/>`;
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];


  /* ── the camera: an orthographic eye at any yaw and pitch ──
     yaw 0 stands on the figure's right (+z), 90 in front (+x), 180 on the left, 270 behind; pitch 0 is level with the floor,
     90 straight above. R and U are the screen's right and up, C points at the eye, H is C laid flat on the floor.
     p(v) → where a point lands on screen, d(v) → how near the eye it is. ── */
  function camera(yaw, pitch) {
    const a = yaw * deg, b = pitch * deg, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
    const R = V(ca, 0, -sa), U = V(-sb * sa, cb, -sb * ca), C = V(cb * sa, sb, cb * ca);
    return { yaw, pitch, R, U, C, H: V(sa, 0, ca), p: (v) => [dot(v, R), -dot(v, U)], d: (v) => dot(v, C) };
  }
  /* the eye never goes under the floor, and stops short of straight above, where every limb hides under the shoulders */
  const PITCH_MAX = 80;
  /* the four angles the moves are written for; iso looks down the (1, 1, 1) diagonal, from the front right */
  const ANGLES = { iso: [45, Math.atan(Math.SQRT1_2) / deg], front: [90, 0], side: [0, 0], behind: [270, 0] };
  const ISO = camera(...ANGLES.iso);
  const turn = (a) => ((a % 360) + 540) % 360 - 180;                  /* an angle as −180 … 180 */
  /* one of a move's written angles as a yaw and a pitch. A move with isoYaw is seen in the 45° view from that much further
     round, so the body lies across the screen: seen along the body, a raised leg or forearm would point straight up the
     screen and a lifted chest would hardly show. A per-side move's other side is mirrored, so the eye goes to the far side. */
  function angleOf(ex, key, s = 1) {
    if (ex.eyes) { const [yaw, pitch] = ex.eyes[key]; return { yaw: turn(s < 0 && ex.perSide ? 540 - yaw : yaw), pitch }; }   /* a hand from close by has angles of its own */
    const [y, pitch] = ANGLES[key];
    return { yaw: key === "iso" && ex.isoYaw != null ? turn(y - ex.isoYaw - (s < 0 && ex.perSide ? 180 : 0)) : turn(y), pitch };
  }
  /* how far apart two angles are, in degrees */
  const apart = (a, b) => Math.acos(Math.min(1, Math.max(-1, dot(camera(a.yaw, a.pitch).C, camera(b.yaw, b.pitch).C)))) / deg;

  /* which way the figure faces, from its first pose, to the nearest quarter turn: a standing, sitting, kneeling or hanging
     figure has a front, a back and a side; one lying on its front or back has a head end and a foot end instead; one lying
     on its side has a front, a back and a foot end. `lie`: the figure lies on a bench or hangs level, off the floor. */
  function facing(ex, s = 1) {
    const P = ex.pose(0, s, 0, 0, 0), Q = ex.pose(1, s, 0, 0, 0), up = norm(sub(P.sc, P.pel)), chest = cross(up, norm(sub(P.R.hip, P.L.hip)));
    const quarter = (v) => turn(Math.round(Math.atan2(v.x, v.z) / deg / 90) * 90), flat = (R) => Math.abs(norm(sub(R.sc, R.pel)).y) < 0.55;
    const lying = flat(P) && flat(Q) && (ex.lie || P.pel.y < 45);
    if (!lying) return { kind: "up", yaw: quarter(chest) };
    return Math.hypot(chest.x, chest.z) > 0.7 ? { kind: "flank", yaw: quarter(chest), head: quarter(up) } : { kind: "flat", yaw: quarter(up) };
  }
  /* the four preset angles of a move, each named for what the figure shows there: [the name on its button, the label in the
     corner of the picture]. The side is the one the move was written for, else the one nearer to its 45° view. */
  const ANGLE_NAMES = { iso: ["45°", "从上方 45° 看"], front: ["正面", "从正面看"], side: ["侧面", "从侧面看"], back: ["背面", "从背面看"],
    head: ["头端", "从头端看"], feet: ["脚端", "从脚端看"], free: ["", "自由视角"], palm: ["手心", "看手心"], knuckles: ["手背", "看手背"], slant: ["斜着", "斜着看"], over: ["上方", "从上面看"] };
  function presetsOf(ex, s = 1) {
    if (ex.eyes) return [["iso", "slant"], ["front", ex.onWall ? "front" : "palm"], ["side", "side"], ["back", ex.onWall ? "over" : "knuckles"]].map(([id, n]) => ({ id, name: ANGLE_NAMES[n][0], label: ANGLE_NAMES[n][1], ...angleOf(ex, id, s) }));
    const f = facing(ex, s), home = angleOf(ex, "iso", s), own = ex.views.filter((k) => k !== "iso").map((k) => angleOf(ex, k, s).yaw);
    const pickYaw = (...ys) => ys.find((y) => own.some((o) => Math.abs(turn(o - y)) < 1)) ?? ys.reduce((a, b) => (Math.abs(turn(b - home.yaw)) < Math.abs(turn(a - home.yaw)) ? b : a));
    const at = (id, name, yaw, pitch = 0) => ({ id, name: ANGLE_NAMES[name][0], label: ANGLE_NAMES[name][1], yaw: turn(yaw), pitch });
    const iso = at("iso", "iso", home.yaw, home.pitch);
    if (f.kind === "flank") return [iso, at("front", "front", f.yaw), at("side", ...(pickYaw(f.head + 180, f.head) === turn(f.head) ? ["head", f.head] : ["feet", f.head + 180])), at("back", "back", f.yaw + 180)];
    const lie = f.kind === "flat";
    return [iso, at("front", lie ? "head" : "front", f.yaw), at("side", "side", pickYaw(f.yaw - 90, f.yaw + 90)), at("back", lie ? "feet" : "back", f.yaw + 180)];
  }
  /* ── parts: a picture is a list of them, placed in the figure's own space, so any camera can draw it ──
     draw(cam, veil) gives the SVG; the painter places a part by where it is: `caps`, thick segments [a, b, radius], or `pts`
     and `planes`, a convex solid's corners and faces. `z` settles two parts that touch: 0 kit, 1 legs, 2 trunk, 3 arms,
     4 head, 5 what the hands hold. `floor` parts lie on the ground under everything, `top` ones are notes drawn last. */
  const rod = (a, b, w, fill, op = 1) => ({ z: 0, caps: [[a, b, w / 2 + 1.6]], draw: (cam) => cap(cam.p(a), cam.p(b), w, fill, op) });
  /* a long bar in n pieces without a visible seam, so it can pass in front of one arm and behind the other */
  const longRod = (a, b, w, fill, n = 4) => [...Array(n)].map((_, i) => { const p = lv(a, b, i / n), q = lv(a, b, (i + 1) / n);
    return { z: 0, caps: [[p, q, w / 2 + 1.6]], draw: (cam) => { const [x0, y0] = cam.p(p), [x1, y1] = cam.p(q), line = (col, wd, end) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${wd}" stroke-linecap="${end}"/>`;
      return line(INK, f1(w + 3.2), "butt") + line(fill, w, "round"); } }; });
  /* a convex solid from its corners and faces (corner indices, counter-clockwise seen from outside): a camera sees the faces
     that turn toward it. A solid that stands between the eye and the figure is drawn as a veil, so it never hides the move. */
  const VEIL = 0.16;
  function solid(pts, faces, fill = LAV, op = 0.5) {
    const planes = faces.map((f) => { const n = norm(cross(sub(pts[f[1]], pts[f[0]]), sub(pts[f[2]], pts[f[0]]))); return { n, k: dot(n, pts[f[0]]) }; });
    const draw = (cam, veil = 0) => {
      const two = clamp01(4 * Math.abs(cam.H.x * cam.H.z));          /* two upright faces in sight: tell them apart */
      return faces.map((f, i) => {
        const n = planes[i].n;
        if (dot(n, cam.C) <= 1e-6) return "";
        const o = Math.min(1, op * (n.y > 0.5 ? 0.7 : Math.abs(n.x) > Math.abs(n.z) ? 1 + 0.3 * two : 1));
        return `<polygon points="${pts2(f.map((j) => cam.p(pts[j])))}" fill="${fill}" fill-opacity="${lerp(o, Math.min(o, VEIL), veil).toFixed(2)}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      }).join("");
    };
    return { z: 0, pts, planes, draw };
  }
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  /* a box: [x0, x1, y0, y1, z0, z1] */
  const BOX_FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const box = (b, fill, op) => solid([0, 1, 2, 3, 4, 5, 6, 7].map((i) => V(b[i & 4 ? 1 : 0], b[i & 2 ? 3 : 2], b[i & 1 ? 5 : 4])), BOX_FACES, fill, op);
  /* the convex hull of 2-D points (monotone chain) */
  function hull2(ps) {
    const p = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  /* a disc (a plate, a wheel): centre c, axle along the unit vector u, radius r, thickness t; seen edge-on it is a thin bar,
     face-on a circle. The face toward the eye gets a hub. For the painter it is an eight-sided solid. */
  function disc(c, u, r, t, fill = LEG, op = 1, hub = STEEL) {
    const a = norm(Math.abs(u.y) < 0.9 ? cross(u, V(0, 1, 0)) : cross(u, V(1, 0, 0))), b = cross(u, a), p0 = add(c, mul(u, -t / 2)), p1 = add(c, mul(u, t / 2));
    const spoke = (w) => add(mul(a, Math.cos(w)), mul(b, Math.sin(w))), ring = (o, rr, n) => [...Array(n)].map((_, i) => add(o, mul(spoke((i / n) * 2 * Math.PI), rr)));
    const rim = [...ring(p0, r, 28), ...ring(p1, r, 28)], hubs = [ring(p0, Math.max(2.2, r * 0.22), 16), ring(p1, Math.max(2.2, r * 0.22), 16)];
    const planes = [{ n: u, k: dot(u, p1) }, { n: mul(u, -1), k: -dot(u, p0) }, ...[...Array(8)].map((_, i) => { const n = spoke((i / 8) * 2 * Math.PI); return { n, k: dot(n, c) + r }; })];
    const draw = (cam, veil = 0) => { const o = lerp(op, Math.min(op, 0.12), veil);
      return `<polygon points="${pts2(hull2(rim.map(cam.p)))}" fill="${fill}" fill-opacity="${o.toFixed(2)}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`
        + `<polygon points="${pts2(hull2(hubs[dot(u, cam.C) >= 0 ? 1 : 0].map(cam.p)))}" fill="${hub}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" opacity="${Math.max(o, 0.6).toFixed(2)}"/>`; };
    return { z: 0, pts: [...ring(p0, r, 8), ...ring(p1, r, 8)], planes, draw };
  }

  /* the figure: every bone its own part, so a forearm can pass behind the trunk while its upper arm is in front of it.
     The far side is drawn half see-through, so left and right stay apart: the limb on the side of the body away from the
     eye, and a limb that reaches away behind the trunk, unless it is the nearer one of its pair. All of it comes and goes
     gradually as the picture turns. wear: "snow" puts it in winter clothes (coat.js), with the same keys and more. */
  const past3 = (d) => clamp01((d - 3) / 3);
  function figureParts(P, hot = [], act = 0, wear = null) {
    const tm = mid(P.pel, P.sc), out = [], from = (...ps) => sub(mul(ps.reduce(add), 1 / ps.length), tm);
    const part = (key, limb, z, fade, bones) => out.push({ key, limb, z, fade, hot: [], caps: bones.map(([a, b, w]) => [a, b, w / 2 + 1.6]),
      draw(cam) { const op = 1 - 0.5 * fade(cam); return bones.map(([a, b, w, fill]) => cap(cam.p(a), cam.p(b), w, fill, op)).join("") + this.hot.map((h) => glow(cam, h, op * act)).join(""); } });
    const leg = { L: from(P.L.hip, P.L.knee, P.L.ankle), R: from(P.R.hip, P.R.knee, P.R.ankle) }, arm = { L: from(P.L.sh, P.L.elbow, P.L.hand), R: from(P.R.sh, P.R.elbow, P.R.hand) };
    const fadeOf = (q, other, lat) => (cam) => { const c = dot(lat, cam.C), away = -dot(q, cam.H);
      return Math.max(past3(-dot(q, lat) * Math.sign(c) * clamp01(2 * Math.abs(c) - 0.35)), past3(away - 1) * clamp01((6 + dot(sub(other, q), cam.C)) / 6)); };
    const dress = (x, fade) => out.push({ ...x, key: x.key.replace("boot", "foot"), limb: x.limb.replace("boot", "leg"), fade, hot: [],
      draw(cam) { const op = 1 - 0.5 * fade(cam); return `<g opacity="${op.toFixed(2)}">${x.draw(cam)}</g>` + this.hot.map((g) => glow(cam, g, op * act)).join(""); } });
    const clothes = wear === "snow" ? riderParts(geared(P)) : [];
    for (const [k, o] of [["L", "R"], ["R", "L"]]) {
      const s = P[k], legs = fadeOf(leg[k], leg[o], norm(sub(P.R.hip, P.L.hip))), arms = fadeOf(arm[k], arm[o], norm(sub(P.R.sh, P.L.sh)));
      if (wear) { for (const x of clothes) if (x.key[0] === k) dress(x, x.limb === k + ".arm" ? arms : legs); continue; }
      part(k + ".foot", k + ".leg", 1, legs, [[s.ankle, s.toe, 5, INK]]);
      part(k + ".shank", k + ".leg", 1.1, legs, [[s.ankle, s.knee, 8.5, LEG]]);
      part(k + ".thigh", k + ".leg", 1.2, legs, [[s.knee, s.hip, 11.5, LEG]]);
      part(k + ".upper", k + ".arm", 3, arms, [[s.sh, s.elbow, 6.5, LAV]]);
      part(k + ".fore", k + ".arm", 3.1, arms, [[s.elbow, s.hand, 5.8, SKIN]]);
    }
    if (wear) for (const x of clothes) { if (x.key === "torso") dress(x, () => 0); else if (x.key === "head") out.push(x); }
    else part("torso", "torso", 2, () => 0, [[P.L.hip, P.R.hip, 10, LAV], [P.L.sh, P.R.sh, 9, LAV], [P.pel, P.sc, 17, LAV]]);
    const h = sub(P.head, tm);
    if (!wear) out.push({ key: "head", limb: "head", z: 4, caps: [[P.head, P.head, 10.4]], draw: (cam) => { const [x, y] = cam.p(P.head);
      return `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.8" opacity="${(1 - 0.5 * past3(-dot(h, cam.H)) * (1 - clamp01(cam.pitch / 20))).toFixed(2)}"/>`; } });
    /* a highlight along a bone is drawn with that bone; a dot at a joint stands by itself, a little proud of the trunk it
       sits in, and always shows through its own limb */
    for (const g of hot) {
      const m = g.dot || mid(...g.seg), off = (x) => Math.min(...x.caps.map(([a, b]) => { const u = sub(b, a), l = dot(u, u); return len(sub(m, add(a, mul(u, l ? clamp01(dot(sub(m, a), u) / l) : 0)))); }));
      const on = out.filter((x) => x.limb === g.on).reduce((a, b) => (off(b) <= off(a) + 0.5 ? b : a));
      if (g.dot) out.push({ key: "dot", over: g.on, lift: 3, z: Math.max(2.5, on.z + 0.05), caps: [[m, m, g.r]], draw: (cam) => glow(cam, g, (1 - 0.5 * (on.fade ? on.fade(cam) : 0)) * act) }); else on.hot.push(g);
    }
    return out;
  }
  const joints = (cam, P, parts) => { const seen = (key) => 1 - parts.find((x) => x.key === key).fade(cam);
    return [P.pel, mid(P.pel, P.sc), P.sc, P.head].map((q) => [q, 1]).concat(["L", "R"].flatMap((k) => { const leg = seen(k + ".shank"), arm = seen(k + ".fore"); return [[P[k].knee, leg], [P[k].elbow, arm], [P[k].hand, arm]]; })); };
  const glow = (cam, h, op) => (h.dot ? dotSvg(cam.p(h.dot), h.r, ORG, op * 0.95)
    : cap(lerp2(cam.p(h.seg[0]), cam.p(h.seg[1]), 0.12), lerp2(cam.p(h.seg[0]), cam.p(h.seg[1]), 0.88), h.w, ORG, op * (h.a || 1)));

  /* ── the painter: far parts first ──
     Two parts matter to each other only where their pictures overlap, and there the nearer one goes on top. One depth per
     part would not do: from above, a hanging arm is lower than the trunk and so further away, yet it hangs beside it. */
  /* thick segments a against b: the depth between them where they overlap on screen (> 0: a is nearer), averaged so that a
     wide gap counts for more than the joint they share; null when they do not overlap */
  function capsOver(a, b) {
    let w = 0, d = 0;
    const scan = (u, v, sg) => {
      const n = Math.min(10, Math.max(1, Math.ceil(Math.hypot(u.bx - u.ax, u.by - u.ay) / 5))), vx = v.bx - v.ax, vy = v.by - v.ay, vv = vx * vx + vy * vy;
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = u.ax + (u.bx - u.ax) * t, y = u.ay + (u.by - u.ay) * t, k = vv < 1 ? 0.5 : clamp01(((x - v.ax) * vx + (y - v.ay) * vy) / vv);
        const g = u.r + v.r - Math.hypot(x - v.ax - vx * k, y - v.ay - vy * k);
        if (g > 0) { const z = sg * (u.ad + (u.bd - u.ad) * t - v.ad - (v.bd - v.ad) * k), q = g * (0.1 + Math.abs(z)); w += q; d += q * z; }
      }
    };
    for (const u of a.caps) for (const v of b.caps) { scan(u, v, 1); scan(v, u, -1); }
    return w ? d / w : null;
  }
  /* points against a convex solid. A face with all of them on its outer side settles it: if it looks at the eye, nothing of
     the solid can hide them (1); if it looks away, they cannot hide the solid (−1); both, or a face seen edge-on, and their
     pictures do not meet (0). null: no face keeps them apart. */
  const SURE = 50, TOUCH = -0.01;
  function apartBy(cam, s, pts) {
    let f = false, b = false;
    for (const { n, k } of s.planes) {
      if (pts.some((q) => dot(n, q) - k < TOUCH)) continue;
      const c = dot(n, cam.C);
      if (c > 1e-3) f = true; else if (c < -1e-3) b = true; else return 0;
    }
    return f ? (b ? 0 : 1) : b ? -1 : null;
  }
  /* the line from q straight at the eye: the stretch of it inside a solid, measured from q (> 0 is nearer the eye), or null */
  function inside(cam, s, q) {
    let a = -1e9, b = 1e9;
    for (const { n, k } of s.planes) {
      const c = dot(n, cam.C), g = k - dot(n, q);
      if (Math.abs(c) < 1e-6) { if (g < 0) return null; } else if (c > 0) b = Math.min(b, g / c); else a = Math.max(a, g / c);
      if (a >= b) return null;
    }
    return [a, b];
  }
  /* parts that touch or run into each other are compared point by point: how far the points of one stand clear of the other,
     on average, wide gaps counting for more */
  function clearance(gaps) {
    let w = 0, d = 0;
    for (const z of gaps) { w += 0.1 + Math.abs(z); d += z * (0.1 + Math.abs(z)); }
    return w ? d / w : 0;
  }
  const gap = ([a, b]) => (a > 0 ? -a : b < 0 ? -b : b < -a ? 0.1 : -0.1);
  function capsSolid(cam, caps, s) {
    const gaps = [];
    for (const [a, b, r] of caps) {
      const u = sub(b, a), side = cross(u, cam.C), l = len(side), o = l > 1e-6 ? mul(side, (r * 0.7) / l) : mul(cam.R, r * 0.7);
      for (let i = 0; i <= 6; i++) for (const k of [0, 1, -1]) { const h = inside(cam, s, add(add(a, mul(u, i / 6)), mul(o, k))); if (h) gaps.push(gap(h)); }
    }
    return clearance(gaps);
  }
  function solidSolid(cam, a, b) {
    const m = mul(a.pts.reduce(add), 1 / a.pts.length), gaps = [];
    for (const q of a.pts) for (const t of [0.35, 0.7, 0.98]) {
      const x = lv(m, q, t), h = inside(cam, b, x), own = inside(cam, a, x);
      if (h && own) gaps.push(h[0] >= own[1] ? own[1] - h[0] : h[1] <= own[0] ? own[0] - h[1] : 0.1 * Math.sign(own[1] - h[1]));
    }
    return clearance(gaps);
  }
  /* do the pictures of two parts meet, at least one of them a solid? No, if an edge of an outline keeps them apart */
  const outline = (cam, x) => x.rim || (x.rim = hull2(x.part.pts.map(cam.p)));
  const beyond = (rim, pts, r) => rim.some(([ax, ay], i) => { const [bx, by] = rim[(i + 1) % rim.length], ux = by - ay, uy = ax - bx, l = Math.hypot(ux, uy) || 1; return pts.every(([x, y]) => (x - ax) * ux + (y - ay) * uy >= r * l); });
  function meets(cam, a, b) {
    if (a.caps && !b.caps) return meets(cam, b, a);
    const rim = outline(cam, a);
    if (!b.caps) { const o = outline(cam, b); return !beyond(rim, o, 0) && !beyond(o, rim, 0); }
    return b.caps.some((c) => { const p = [c.ax, c.ay], q = [c.bx, c.by]; return !beyond(rim, [p, q], c.r) && !beyond([p, q], rim, c.r); });
  }
  /* a over b: > 0 a goes on top, < 0 b does, 0 either way will do; the larger, the surer */
  function over(cam, a, b) {
    if (a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0) return 0;
    if (a.part.over && a.part.over === b.part.limb) return SURE;
    if (b.part.over && b.part.over === a.part.limb) return -SURE;
    if (a.caps && b.caps) { const d = capsOver(a, b); return d == null ? 0 : Math.abs(d) > 1 ? d : 0.1 * Math.sign(a.part.z - b.part.z || a.i - b.i); }
    if (!meets(cam, a, b)) return 0;
    if (a.caps) { const c = apartBy(cam, b.part, a.ends); return c == null ? capsSolid(cam, a.part.caps, b.part) : c * SURE; }
    if (b.caps) return -over(cam, b, a);
    const p = apartBy(cam, b.part, a.part.pts), q = p == null ? apartBy(cam, a.part, b.part.pts) : null;
    return p != null ? p * SURE : q != null ? -q * SURE : solidSolid(cam, a.part, b.part);
  }
  /* how much a solid stands in the way of the body's joints: 1 when one of them is right behind it, 0 from a hand's width
     beside its outline */
  function covers(cam, x, body) {
    const s = x.part;
    let c = 0;
    for (const [q, w] of body) {
      if (w <= c || apartBy(cam, s, [q]) !== -1) continue;
      const rim = outline(cam, x), [px, py] = cam.p(q);
      let out = -1e9;
      rim.forEach(([ax, ay], i) => { const [bx, by] = rim[(i + 1) % rim.length], l = Math.hypot(bx - ax, by - ay); if (l > 1e-6) out = Math.max(out, ((px - ax) * (by - ay) - (py - ay) * (bx - ax)) / l); });
      c = Math.max(c, w * clamp01(1 - out / 7));
    }
    return c;
  }
  /* body: the figure's joints that a solid in front of them must not hide, each with its weight (a far limb may be hidden) */
  function paint(cam, parts, body = []) {
    const low = [], high = [], xs = [];
    for (const part of parts) {
      if (part.floor) { low.push(part.draw(cam)); continue; }
      if (part.top) { high.push(part.draw(cam)); continue; }
      const x = { part, i: xs.length, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, under: [], wait: 0, hold: 0, done: false };
      const see = ([px, py], r) => { x.x0 = Math.min(x.x0, px - r); x.x1 = Math.max(x.x1, px + r); x.y0 = Math.min(x.y0, py - r); x.y1 = Math.max(x.y1, py + r); };
      if (part.caps) {
        const up = part.lift || 0;
        x.ends = part.caps.flatMap(([a, b]) => [a, b]);
        x.caps = part.caps.map(([a, b, r]) => { const p = cam.p(a), q = cam.p(b); see(p, r); see(q, r); return { ax: p[0], ay: p[1], ad: cam.d(a) + up, bx: q[0], by: q[1], bd: cam.d(b) + up, r }; });
      } else part.pts.forEach((q) => see(cam.p(q), 1.1));
      xs.push(x);
    }
    for (const a of xs) for (const b of xs) if (a.i < b.i) {
      const c = over(cam, a, b);
      const [low, top] = c > 0 ? [b, a] : [a, b];
      if (c) { low.under.push([top, Math.abs(c)]); top.wait++; top.hold += Math.abs(c); }
    }
    /* each time, of the parts with nothing left to wait for, the lowest z; when parts wait for each other in a ring, the one
       held back by the least sure of the comparisons goes first */
    const out = [];
    for (let left = xs.length; left; left--) {
      let n = null;
      for (const x of xs) if (!x.done && !x.wait && (!n || x.part.z < n.part.z)) n = x;
      if (!n) for (const x of xs) if (!x.done && (!n || x.hold < n.hold)) n = x;
      n.done = true; n.under.forEach(([x, c]) => { x.wait--; x.hold -= c; });
      out.push(n.part.draw(cam, n.part.planes ? covers(cam, n, body) : 0));
    }
    return low.join("") + out.join("") + high.join("");
  }

  /* ── the ground ── */
  /* the floor: level with the eye it is a line across the picture; from above, an exercise mat [x0, x1, z0, z1] with a hard
     ink edge and faint tile lines, so it reads as a plane. On "snow" the same slab is white with blue lines. */
  function floorSvg(cam, vb, mat, wear = null) {
    const [top, edge, lines, seen] = wear === "snow" ? [SNOW.top, SNOW.side, SNOW.line, 0.6] : ["#e9e0ff", INK, INK, 0.14];
    const line = clamp01(1 - cam.pitch / 8), thick = 4 * clamp01(cam.pitch / 12);
    let s = line ? `<line x1="${f1(vb[0] - 50)}" y1="0" x2="${f1(vb[0] + vb[2] + 50)}" y2="0" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" opacity="${line.toFixed(2)}"/>` : "";
    if (cam.pitch < 0.5) return s;
    const [x0, x1, z0, z1] = mat, pt = (x, z) => cam.p(V(x, 0, z)), rim = pts2([pt(x0, z0), pt(x1, z0), pt(x1, z1), pt(x0, z1)]);
    s += `<polygon points="${rim}" fill="${edge}" transform="translate(0 ${f1(thick)})" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<polygon points="${rim}" fill="${top}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const tile = (a, b) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/>`;
    let g = "";
    for (let x = Math.ceil((x0 + 4) / 24) * 24; x < x1 - 4; x += 24) g += tile(pt(x, z0), pt(x, z1));
    for (let z = Math.ceil((z0 + 4) / 24) * 24; z < z1 - 4; z += 24) g += tile(pt(x0, z), pt(x1, z));
    return s + `<g stroke="${lines}" stroke-width="1.2" opacity="${(seen * clamp01(cam.pitch / 12)).toFixed(2)}">${g}</g>`;
  }
  /* the figure's soft shadow, right under the pelvis */
  function shadowSvg(cam, P) {
    const [x, y] = cam.p(V(P.pel.x, 0, P.pel.z)), k = clamp01(cam.pitch / 20);
    return `<ellipse cx="${f1(x)}" cy="${f1(y + 1 - k)}" rx="${f1(lerp(30, 36, k))}" ry="${f1(Math.max(3, 36 * cam.C.y))}" fill="${INK}" opacity=".12"/>`;
  }
  /* a landing mark on the floor */
  const mark = (p) => ({ floor: true, draw: (cam) => { const q = cam.p(p);
    if (cam.pitch < 3) return `<line x1="${f1(q[0] - 7)}" y1="-1" x2="${f1(q[0] + 7)}" y2="-1" stroke="${ORG}" stroke-width="3.2" stroke-linecap="round"/>`;
    return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="9" ry="${f1(9 * cam.C.y)}" fill="${ORG}" fill-opacity=".25" stroke="${ORG}" stroke-width="3"/>`; } });
  /* the arrow of a hop from a to b: it lies on the floor just in front of the feet (just under the line when the floor is a
     line), and is left out when it would point at the eye */
  const hopArrow = (a, b) => ({ floor: true, draw: (cam) => {
    const u = norm(sub(b, a)), sh = mul(cam.H, 22), low = 9 * (1 - clamp01(cam.pitch / 25)), at = (v) => { const [x, y] = cam.p(add(v, sh)); return [x, y + low]; };
    const p = at(add(a, mul(u, 6))), q = at(add(b, mul(u, -1))), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 9) return "";
    const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, h1 = [q[0] - ux * 8 - uy * 5.5, q[1] - uy * 8 + ux * 5.5], h2 = [q[0] - ux * 8 + uy * 5.5, q[1] - uy * 8 - ux * 5.5];
    return `<g stroke="${ORG}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/><polyline points="${pts2([h1, q, h2])}"/></g>`; } });

  /* ── the frame ──
     what a move reaches over its whole range, both sides and every repeat: the points a picture must hold, and the mat under
     them. A per-side move whose 45° view changes sides is framed one side at a time. */
  function reach(ex, s) {
    const one = ex.isoYaw != null && ex.perSide ? s : 0;
    ex.reach = ex.reach || {};
    if (ex.reach[one]) return ex.reach[one];
    const pts = [], all = [], seen = new Set();
    for (const e of [0, 0.25, 0.5, 0.75, 1]) for (const sd of [1, -1]) for (const rp of [0, 1, 2, 3]) {
      const P = ex.pose(e, sd, 0, 0, rp);
      for (const q of [P.pel, P.sc, P.head, ...["L", "R"].flatMap((k) => Object.values(P[k])), ...(ex.fitPts ? ex.fitPts(P, sd) : [])]) {
        const id = f1(q.x) + f1(q.y) + f1(q.z) + (one ? sd : "");
        if (seen.has(id)) continue;
        seen.add(id); all.push(q); if (!one || sd === one) pts.push(q);
      }
    }
    const xs = all.map((q) => q.x), zs = all.map((q) => q.z);
    const mat = [Math.min(...xs) - 22, Math.max(...xs) + 22, Math.min(Math.min(...zs) - 18, -36), Math.max(Math.max(...zs) + 18, 36)];
    return (ex.reach[one] = { pts, mat });
  }
  /* the view box that holds it from this angle, always with the same room above and beside. The mat's width comes in
     gradually, so nothing jumps when the camera leaves the floor (level with it, the mat is a line without depth).
     `low`: how far the move itself reaches to either side near the ground, where the stage has its corner pieces. */
  function frame(ex, cam, s = 1) {
    const { pts, mat } = reach(ex, s), { R, U } = cam;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of pts) {
      const x = q.x * R.x + q.z * R.z, y = -(q.x * U.x + q.y * U.y + q.z * U.z);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (y > -70) { l0 = Math.min(l0, x); l1 = Math.max(l1, x); }
    }
    const k = clamp01(cam.pitch / 12), rim = [[mat[0], mat[2]], [mat[1], mat[2]], [mat[1], mat[3]], [mat[0], mat[3]]].map(([x, z]) => cam.p(V(x, 0, z)));
    const X = rim.map((q) => q[0]), Y = rim.map((q) => q[1]);
    x0 = lerp(x0, Math.min(x0, ...X), k); x1 = lerp(x1, Math.max(x1, ...X), k); y0 = Math.min(y0, ...Y); y1 = Math.max(y1, ...Y);
    const h = Math.max(-y0 + 62, 120), w = Math.max(x1 - x0 + 56, 150);
    const c = (x0 + x1) / 2;
    return { vb: [c - w / 2, -h, w, h + Math.max(14, y1 + 12)], low: Math.max(1, c - l0, l1 - c) + 6 };
  }

  /* ── winter clothes, for the snow school's rider (docs/app/snow) and for a follow-along session done on the snow ── */
  const SNOW = { top: "#f6fbff", line: "#a9c9ee", side: "#bcd8f7", side2: "#a3c6ef", deep: "#13264a", heel: "#1769ff", toe: "#ff6a1f", ice: "#8fd8ff" };
  const PANTS = LEG, COAT = LAV, HELMET = LIME, GLOVE = "#2a2350", SHOE = "#4a4470", LENS = "#64d2ff";
  /* how thick the padded bones are; the ghost of a mistake is drawn as thick as the clothes it belongs to */
  const BULK = { shank: 11, thigh: 13.5, hips: 12.5, trunk: 19.5, upper: 8.8 };
  const path2 = (ps, close = true) => "M" + ps.map((q) => f1(q[0]) + " " + f1(q[1])).join("L") + (close ? "Z" : "");
  const line2 = (ps, stroke, w, more = "") => `<path d="${path2(ps, false)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

  /* the rider: the follow-along figure's bones in winter clothes. Bones are a little thicker (padding), the hands are
     mittens, the feet are boots, and the head has a helmet and goggles that show where it looks. Besides the bones P needs
     each foot's heel and boot.n (up out of its sole), gaze and headUp; P.palm, where the fingers point from each wrist, bends
     the mittens. */
  function riderParts(P) {
    const out = [], part = (key, limb, z, bones, extra) => out.push({ key, limb, z, caps: bones.map(([a, b, w]) => [a, b, w / 2 + 1.6]), draw: (cam) => bones.map(([a, b, w, fill]) => cap(cam.p(a), cam.p(b), w, fill)).join("") + (extra ? extra(cam) : "") });
    for (const k of ["L", "R"]) {
      const s = P[k], n = s.boot.n, sole = (v) => add(v, mul(n, 1.6)), up = norm(sub(s.knee, s.ankle)), cuff = add(s.ankle, mul(up, 13));
      part(k + ".boot", k + ".boot", 1, [[sole(s.heel), sole(s.toe), 7.4, SHOE], [add(s.ankle, mul(n, -1)), cuff, 11, SHOE]]);
      part(k + ".shank", k + ".leg", 1.1, [[add(s.ankle, mul(up, 15)), s.knee, BULK.shank, PANTS]]);
      part(k + ".thigh", k + ".leg", 1.2, [[s.knee, s.hip, BULK.thigh, PANTS]]);
      const palm = P.palm && P.palm[k], wrist = lv(s.hand, s.elbow, palm ? 0.08 : 0.2);
      part(k + ".upper", k + ".arm", 3, [[s.sh, s.elbow, BULK.upper, COAT]]);
      part(k + ".fore", k + ".arm", 3.1, [[s.elbow, wrist, 8, COAT]]);
      part(k + ".hand", k + ".arm", 3.2, [palm ? [s.hand, add(s.hand, palm), 8.6, GLOVE] : [lv(s.hand, s.elbow, 0.12), s.hand, 8.6, GLOVE]], (cam) => { const a = cam.p(wrist), c = cam.p(s.elbow), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, x = (-(c[1] - a[1]) / l) * 4.4, y = ((c[0] - a[0]) / l) * 4.4; return l < 3 ? "" : line2([[a[0] - x, a[1] - y], [a[0] + x, a[1] + y]], LIME, 2.6); });
    }
    part("torso", "torso", 2, [[P.L.hip, P.R.hip, BULK.hips, PANTS], [P.L.sh, P.R.sh, 11, COAT], [lv(P.pel, P.sc, 0.08), P.sc, BULK.trunk, COAT]]);
    out.push({ key: "head", limb: "head", z: 4, caps: [[P.head, P.head, 12]], draw: (cam) => headSvg(cam, P) });
    return out;
  }
  /* the head as a ball with things painted on it: a patch is a window of directions around the gaze. Where it runs over the
     ball's edge it is cut there, and closed along the outline. */
  function headSvg(cam, P) {
    const g = P.gaze, side = norm(cross(g, P.headUp)), up = cross(side, g), c = cam.p(P.head);
    const dirOf = (az, el) => { const a = az * deg, e = el * deg; return add(add(mul(g, Math.cos(e) * Math.cos(a)), mul(side, Math.cos(e) * Math.sin(a))), mul(up, Math.sin(e))); };
    const to = (v, r) => { const q = cam.p(mul(v, r)); return [c[0] + q[0], c[1] + q[1]]; }, z = (v) => dot(v, cam.C);
    const cut = (u, v) => { const a = z(u), b = z(v); return norm(sub(lv(u, v, a / (a - b)), mul(cam.C, 0))); };
    function patch(az, lo, hi, r, fill, more) {
      const ring = []; for (let i = -6; i <= 6; i++) ring.push(dirOf((az * i) / 6, hi)); for (let i = 6; i >= -6; i--) ring.push(dirOf((az * i) / 6, lo));
      const start = ring.findIndex((v, i) => z(v) < 0 && z(ring[(i + 1) % ring.length]) >= 0), n = ring.length;
      if (start < 0) return z(ring[0]) < 0 ? "" : `<path d="${path2(ring.map((v) => to(v, r)))}" fill="${fill}" ${more}/>`;
      const ps = []; let out = null, first = null;
      for (let k = 0; k < n; k++) { const u = ring[(start + k) % n], v = ring[(start + k + 1) % n], a = z(u) >= 0, b = z(v) >= 0;
        if (a === b) { if (b) ps.push(to(v, r)); continue; }
        const e = cut(u, v), q = cam.p(e), w = Math.atan2(q[1], q[0]);
        if (b) { if (out != null) arc(ps, out, w, r); else first = w; ps.push(to(e, r), to(v, r)); } else { ps.push(to(e, r)); out = w; } }
      arc(ps, out, first, r);
      return `<path d="${path2(ps)}" fill="${fill}" ${more}/>`;
    }
    const arc = (ps, a, b, r) => { const d = turn(((b - a) / deg)) * deg; for (let i = 1; i < 6; i++) ps.push([c[0] + r * Math.cos(a + (d * i) / 6), c[1] + r * Math.sin(a + (d * i) / 6)]); };
    let strap = ""; for (const sg of [1, -1]) { let run = []; const end = () => { if (run.length > 1) strap += line2(run, INK, 4.4); run = []; }; for (let i = 0; i <= 14; i++) { const v = dirOf(sg * lerp(58, 180, i / 14), 7); if (z(v) > 0) run.push(to(v, 11.2)); else end(); } end(); }
    const glint = dirOf(-24, 13), rim = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"`;
    return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="11.6" fill="${HELMET}" stroke="${INK}" stroke-width="1.9"/>` + patch(66, -70, 16, 10.8, SKIN, `stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`) + strap
      + patch(60, -11, 23, 12, LENS, rim) + (z(glint) > 0.3 ? `<circle cx="${f1(to(glint, 11.6)[0])}" cy="${f1(to(glint, 11.6)[1])}" r="1.7" fill="#fff"/>` : "");
  }

  /* what the clothes need and a bare skeleton does not say. The boots: their sole runs 6.5 below the ankle, from 7 behind it
     to the toe 16 ahead, upright on level ground however the shin leans. The eyes go where the chest points, but a head
     bent forward looks up a little, as anyone does. A pose may set its own gaze. */
  function geared(P) {
    const out = { ...P }, UP = V(0, 1, 0), headUp = norm(sub(P.head, P.sc)), chest = norm(cross(sub(P.sc, P.pel), sub(P.R.sh, P.L.sh)));
    for (const k of ["L", "R"]) {
      const s = P[k], v = norm(sub(s.toe, s.ankle)), level = cross(v, UP), shin = cross(v, norm(sub(s.knee, s.ankle)));
      const side = norm(add(mul(level, Math.sign(dot(level, shin))), mul(shin, 0.1))), w = cross(side, v), l = Math.hypot(16, 6.5);
      const d = mul(add(mul(v, 16), mul(w, 6.5)), 1 / l), n = mul(sub(mul(w, 16), mul(v, 6.5)), 1 / l);
      out[k] = { ...s, heel: add(s.ankle, add(mul(d, -7), mul(n, -6.5))), boot: { n } };
    }
    return { ...out, headUp, gaze: P.gaze || norm(V(chest.x, chest.y * 0.5, chest.z)) };
  }

  /* ── the slope ──
     x points down the hill (level), y up, z to the right of someone facing down the hill. The snow is a plane that drops
     `alpha` degrees along x. On it a place is (a, c): a down the fall line, c across, in centimetres; h stands off the snow.
     A direction on the snow is an angle from the fall line, positive toward +z. */
  const G = 981;
  function slope(alpha) {
    const s = Math.sin(alpha * deg), k = Math.cos(alpha * deg), A = V(k, -s, 0), Z = V(0, 0, 1), N = V(s, k, 0);
    return { alpha, A, Z, N, at: (a, c, h = 0) => V(a * k + h * s, -a * s + h * k, c),
      dir: (w) => add(mul(A, Math.cos(w * deg)), mul(Z, Math.sin(w * deg))), high: (v) => dot(v, N) };
  }

  /* ── tracks: a value over time from its keys [[t, v], …] ──
     A smooth curve through the keys that never swings past them. In a loop the last stretch runs into the first key,
     `turnBy` further on (0 unless the value winds up). */
  function track(keys, T, loop) {
    if (typeof keys === "number") return () => keys;
    const n = keys.length;
    if (n === 1) return () => keys[0][1];
    const k = loop ? [[keys[n - 1][0] - T, keys[n - 1][1]], ...keys, [keys[0][0] + T, keys[0][1]], [keys[1][0] + T, keys[1][1]]] : keys;
    const d = k.slice(1).map((q, i) => (q[1] - k[i][1]) / (q[0] - k[i][0] || 1e-6));
    const m = k.map((_, i) => { const a = d[i - 1], b = d[i]; return a == null || b == null || a * b <= 0 ? 0 : (2 * a * b) / (a + b); });
    return (t) => {
      if (loop) t = ((t % T) + T) % T;
      if (t <= k[0][0]) return k[0][1];
      let i = 0;
      while (i < k.length - 2 && t >= k[i + 1][0]) i++;
      if (t >= k[i + 1][0]) return k[i + 1][1];
      const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * k[i + 1][1] + (u3 - u2) * h * m[i + 1];
    };
  }
  /* ── the board and the rider on it ──
     Written for a regular rider (left foot in front); a goofy one is the same picture in a mirror (see mirrored() in
     draw.js). Lengths in centimetres, like the follow-along figure, whose bones and proportions the rider has. */
  const BOARD = { half: 75, eff: 58, waist: 12.4, tip: 14.6, thick: 2, rise: 8, foot: 26, front: 15, rear: -9 };
  const BOOT = { ankle: 10, back: 5 };

  /* where the board is. psi: which way the nose points on the snow; phi: how far the board is tipped on edge, + on the toe
     edge, − on the heel edge; th: nose up; lift: how far it is off the snow; bump: how high the snow under it is. f, t, n: toward the nose, the toe edge and up
     out of the top sheet. at(s, q, h): a point s along it, q toward the toe edge, h above the base. */
  function boardAt(sl, o) {
    const f0 = sl.dir(o.psi), t0 = cross(f0, sl.N), th = (o.th || 0) * deg, ph = o.phi * deg;
    const f = add(mul(f0, Math.cos(th)), mul(sl.N, Math.sin(th))), n1 = add(mul(sl.N, Math.cos(th)), mul(f0, -Math.sin(th)));
    const t = add(mul(t0, Math.cos(ph)), mul(n1, -Math.sin(ph))), n = add(mul(n1, Math.cos(ph)), mul(t0, Math.sin(ph)));
    /* it rests on its lowest edge, a finger's width into the snow when it bites, and on its tail when the nose is up */
    const low = BOARD.waist * Math.abs(Math.sin(ph)) + BOARD.eff * Math.abs(Math.sin(th)) - 1.2 * clamp01(Math.abs(o.phi) / 12);
    const c = sl.at(o.a, o.c, low + (o.lift || 0) + (o.bump || 0));
    return { f0, t0, f, t, n, c, phi: o.phi, psi: o.psi, at: (s, q, h = 0) => add(add(c, mul(f, s)), add(mul(t, q), mul(n, h))) };
  }
  const halfWidth = (s) => { const x = Math.abs(s), k = x / BOARD.eff;
    return x <= BOARD.eff ? lerp(BOARD.waist, BOARD.tip, k * k) : BOARD.tip * Math.sqrt(Math.max(0, 1 - ((x - BOARD.eff) / (BOARD.half - BOARD.eff + 0.01)) ** 2)); };
  const rocker = (s) => BOARD.rise * Math.max(0, (Math.abs(s) - BOARD.eff + 4) / (BOARD.half - BOARD.eff + 4)) ** 1.7;

  /* a strapped-in boot: the ankle and toe follow from the board alone, so a foot can never leave it */
  function bootOn(b, sg) {
    const beta = (sg > 0 ? BOARD.front : BOARD.rear) * deg, d = add(mul(b.t, Math.cos(beta)), mul(b.f, Math.sin(beta)));
    const ankle = add(b.at(sg * BOARD.foot, 0, BOARD.thick + BOOT.ankle), mul(d, -BOOT.back));
    return { ankle, toe: add(ankle, add(mul(d, 16), mul(b.n, -6.5))), heel: add(ankle, add(mul(d, -7), mul(b.n, -6.5))), d, n: b.n, on: true };
  }
  /* a boot that is out of its binding: ankle at p, pointing along d on the snow */
  const bootFree = (sl, p, d, pitch = 0) => { const n = add(mul(sl.N, Math.cos(pitch * deg)), mul(d, Math.sin(pitch * deg))), e = add(mul(d, Math.cos(pitch * deg)), mul(sl.N, -Math.sin(pitch * deg)));
    return { ankle: p, toe: add(p, add(mul(e, 16), mul(n, -6.5))), heel: add(p, add(mul(e, -7), mul(n, -6.5))), d: e, n, on: false }; };

  /* hips, chest and hands to a whole figure. hipLat and shLat run from the left to the right hip and shoulder. */
  function figure(o) {
    const P = { pel: o.pel, sc: o.sc, head: o.head, gaze: o.gaze, headUp: o.headUp };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const b = o[k].boot, hip = add(o.pel, mul(o.hipLat, sg * D.hipW)), sh = add(o.sc, mul(o.shLat, sg * D.shW));
      const lg = ik(hip, b.ankle, D.thigh, D.shank, o[k].kp), arm = ik(sh, o[k].hand, D.uarm, D.farm, o[k].ep);
      P[k] = { hip, knee: lg.mid, ankle: b.ankle, toe: b.toe, heel: b.heel, sh, elbow: arm.mid, hand: arm.end, boot: b, off: len(sub(lg.end, b.ankle)) };
    }
    return P;
  }
  /* the centre of mass, from the usual share of each part of the body (Winter's segment table, rounded) */
  function massOf(P) {
    const parts = [[P.head, 0.08], [lv(P.pel, P.sc, 0.5), 0.5]];
    for (const k of ["L", "R"]) { const s = P[k]; parts.push([lv(s.hip, s.knee, 0.43), 0.1], [lv(s.knee, s.ankle, 0.5), 0.06], [lv(s.sh, s.hand, 0.45), 0.05]); }
    return parts.reduce((c, [p, m]) => add(c, mul(p, m)), V(0, 0, 0));
  }
  const legFor = (bend) => Math.sqrt(D.thigh ** 2 + D.shank ** 2 + 2 * D.thigh * D.shank * Math.cos(bend * deg));
  const bendOf = (s) => 180 - Math.acos(Math.min(1, Math.max(-1, dot(norm(sub(s.hip, s.knee)), norm(sub(s.ankle, s.knee)))))) / deg;
  const spin = (v, u, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c))); };
  const flat = (v, n) => norm(sub(v, mul(n, dot(v, n))));

  /* ── the riding posture, worked out from a few numbers ──
     The snow pushes back along `push`: straight up at a steady speed, leaning into the turn when the path bends. To stay on
     the board, the centre of mass has to stand on the line from the biting edge along that push. The hips are moved until it
     does, while the knees keep the bend asked for.
       w      the front foot's share of the weight (0…1)      knee  how far the knees bend, in degrees
       lean   the trunk's lean toward the toes                 side  its lean toward the nose
       hips, sh   how far hips and shoulders open toward the nose, from facing the toe edge
       look   where the eyes go on the snow (an angle from the fall line)      down  how far they drop below the snow's plane
       off    pushes the centre of mass off that line on purpose, for the mistakes: [toward the toes, toward the nose]
       arms   the hands from the shoulders: {out, fwd, down}, `front` and `rear` may differ */
  const REST = { w: 0.5, knee: 62, lean: 14, side: 0, hips: 8, sh: 12, look: null, down: 6, off: [0, 0], chin: 0 };
  function ride(sl, b, push, o, boots = {}) {
    const p = { ...REST, ...o }, e = norm(push), bite = Math.sin(Math.min(1, Math.abs(b.phi) / 7) * 90 * deg) * Math.sign(b.phi);
    const base = b.at(lerp(-BOARD.foot, BOARD.foot, p.w), bite * BOARD.waist, 0);
    const foot = add(base, add(mul(b.t0, p.off[0]), mul(b.f0, p.off[1])));
    const F = boots.F || bootOn(b, 1), Rr = boots.R || bootOn(b, -1);
    const fw = flat(b.f, e), tw = flat(b.t0, e);
    const T = norm(add(mul(e, Math.cos(p.lean * deg)), add(mul(tw, Math.sin(p.lean * deg)), mul(fw, Math.sin(p.side * deg)))));
    const chest = (y) => { const c = Math.cos(y * deg), s = Math.sin(y * deg); return flat(add(mul(b.t0, c), mul(b.f, s)), T); };
    const latOf = (y) => cross(chest(y), T), hipLat = latOf(p.hips), shLat = latOf(p.sh), front = chest(p.sh);
    /* a neck turns so far and no further: beyond about a right angle from the chest the eyes stay behind */
    const NECK = 94, toward = (v) => { const w = Math.acos(Math.min(1, Math.max(-1, dot(v, front)))) / deg; if (w <= NECK) return v; const side = norm(sub(v, mul(front, dot(v, front)))); return add(mul(front, Math.cos(NECK * deg)), mul(side, Math.sin(NECK * deg))); };
    const look = p.look == null ? flat(add(mul(b.t0, 0.5), mul(b.f0, 0.87)), sl.N) : sl.dir(p.look);
    const gaze = toward(norm(add(mul(look, Math.cos(p.down * deg)), mul(sl.N, -Math.sin(p.down * deg)))));
    const want = legFor(p.knee), A = { out: 33, fwd: 17, down: 27, ...(p.arms || {}) }, af = { ...A, ...(A.front || {}) }, ar = { ...A, ...(A.rear || {}) };
    let pel = add(foot, mul(e, want + BOOT.ankle)), P = null;
    for (let i = 0, reach = 0; i < 14 + reach; i++) {
      const sc = add(pel, mul(T, D.torso)), hand = (sg, a) => add(add(sc, mul(shLat, sg * (D.shW + a.out))), add(mul(front, a.fwd), mul(T, -a.down)));
      const headDir = norm(add(add(T, mul(front, Math.sin(p.chin * deg))), mul(sl.N, 0.15)));
      P = figure({ pel, sc, head: add(sc, mul(headDir, 19)), gaze, headUp: headDir, hipLat, shLat,
        L: { boot: F, kp: add(F.d, mul(e, 0.15)), hand: hand(-1, af), ep: add(mul(front, -0.7), mul(T, -1)) },
        R: { boot: Rr, kp: add(Rr.d, mul(e, 0.15)), hand: hand(1, ar), ep: add(mul(front, -0.7), mul(T, -1)) } });
      const m = sub(massOf(P), foot), miss = sub(m, mul(e, dot(m, e)));
      const legs = [P.L, P.R].filter((s) => s.boot.on).map((s) => len(sub(s.hip, s.ankle))), got = legs.reduce((x, y) => x + y, 0) / legs.length;
      /* a leg is as long as it is: when one would have to stretch, the hips come down */
      const over = Math.max(0, Math.max(...legs) - (D.thigh + D.shank - 0.8));
      if (over) reach = 16;
      pel = add(pel, add(mul(miss, -1.15), mul(e, over ? -1.8 * over - 0.3 : reach ? 0 : (want - got) * 0.9)));
    }
    P.mass = massOf(P); P.foot = foot; P.edge = base; P.push = e; P.T = T; P.chest = front;
    return P;
  }

  /* ── poses set by hand, for falling, sitting, kneeling and getting up ──
     A key gives places as [p, q, h]: p the way the toes point, q toward the nose, h off the snow, all measured from where
     the board was. The board has its own place in the key and the legs are worked out from it, so the boots stay on it.
       board {p, q, h, turn, phi, th, spin}: spin turns it over like a propeller, about the way the toes pointed, resting on
              whichever end is down
       roll   the shoulders' turn about the spine, for rolling over      pel, sc, head   hF, hR (hands)   eF, eR (which way the elbows point)
       kF, kR (which way the knees point)   gz (where the eyes go) */
  const KEY0 = { roll: 0, board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0, spin: 0 } };
  const TRIPLES = ["pel", "sc", "head", "hF", "hR", "eF", "eR", "kF", "kR", "gz"], TURNS = ["p", "q", "h", "turn", "phi", "th", "spin"];
  function poseKeys(keys) {
    const T = keys[keys.length - 1].t, full = keys.reduce((out, k) => [...out, { ...(out[out.length - 1] || KEY0), ...k, board: { ...(out.length ? out[out.length - 1].board : KEY0.board), ...(k.board || {}) } }], []);
    const curve = (get) => track(full.map((k) => [k.t, get(k)]), T, false);
    const tri = Object.fromEntries(TRIPLES.map((n) => [n, [0, 1, 2].map((i) => curve((k) => (k[n] || [0, 0, 0])[i]))]));
    const roll = curve((k) => k.roll || 0), bd = Object.fromEntries(TURNS.map((n) => [n, curve((k) => k.board[n] || 0)]));
    return (t) => ({ ...Object.fromEntries(TRIPLES.map((n) => [n, tri[n].map((f) => f(t))])), roll: roll(t), board: Object.fromEntries(TURNS.map((n) => [n, bd[n](t)])) });
  }
  /* the board of such a key */
  function boardIn(sl, o, k) {
    const f0 = sl.dir(o.psi), t0 = cross(f0, sl.N), c = add(sl.at(o.a, o.c), add(mul(t0, k.p), mul(f0, k.q))), b = boardAt(sl, { a: dot(c, sl.A), c: c.z, psi: o.psi + k.turn, phi: k.phi, th: k.th, lift: k.h });
    if (!k.spin) return b;
    /* from its resting place across the hill, nose first over the top */
    const turnBy = (v) => spin(v, norm(cross(f0, sl.N)), k.spin * deg), f = turnBy(b.f), t = turnBy(b.t), n = turnBy(b.n), low = (BOARD.half - 3) * Math.abs(dot(f, sl.N)) + BOARD.waist * Math.abs(dot(t, sl.N)) - 1;
    const at = add(c, mul(sl.N, low + k.h));
    return { ...b, f, t, n, c: at, spun: true, at: (s, q, h = 0) => add(add(at, mul(f, s)), add(mul(t, q), mul(n, h))) };
  }
  function posed(sl, o, key) {
    const f0 = sl.dir(o.psi), t0 = cross(f0, sl.N), at0 = sl.at(o.a, o.c), W = ([p, q, h]) => add(add(at0, mul(t0, p)), add(mul(f0, q), mul(sl.N, h)));
    const dirW = ([p, q, h]) => norm(add(add(mul(t0, p), mul(f0, q)), mul(sl.N, h))), b = boardIn(sl, o, key.board);
    const pel = W(key.pel), sc = W(key.sc), T = norm(sub(sc, pel)), F = bootOn(b, 1), Rr = o.rear ? o.rear(b) : bootOn(b, -1);
    const hipLat = flat(mul(b.f, -1), T), shLat = key.roll ? flat(spin(mul(f0, -1), t0, key.roll * deg), T) : flat(add(mul(f0, -1), mul(b.f, -0.4)), T);
    const P = figure({ pel, sc, head: W(key.head), gaze: dirW(key.gz), headUp: norm(sub(W(key.head), sc)), hipLat, shLat,
      L: { boot: F, kp: dirW(key.kF), hand: W(key.hF), ep: dirW(key.eF) }, R: { boot: Rr, kp: dirW(key.kR), hand: W(key.hR), ep: dirW(key.eR) } });
    /* a knee that would sink into the snow lifts off it instead */
    for (const [k, boot, kp] of [["L", F, key.kF], ["R", Rr, key.kR]]) { let up = 0; while (sl.high(P[k].knee) < 5 && up < 3) { up += 0.12; const s = P[k], lg = ik(s.hip, boot.ankle, D.thigh, D.shank, add(dirW(kp), mul(sl.N, up))); s.knee = lg.mid; } }
    P.mass = massOf(P); P.T = T; P.chest = cross(T, shLat); P.push = V(0, 1, 0);
    return { P, b };
  }
  /* a riding pose as a key, so a fall starts from exactly where the ride was */
  function keyOf(sl, o, P, b) {
    const f0 = sl.dir(o.psi), t0 = cross(f0, sl.N), at0 = sl.at(o.a, o.c), L = (v) => { const d = sub(v, at0); return [dot(d, t0), dot(d, f0), dot(d, sl.N)]; }, dl = (v) => [dot(v, t0), dot(v, f0), dot(v, sl.N)];
    const elbow = (s) => dl(norm(sub(s.elbow, lv(s.sh, s.hand, 0.5)))), knee = (s) => dl(norm(sub(s.knee, lv(s.hip, s.ankle, 0.5))));
    return { roll: 0, board: { p: 0, q: 0, h: 0, turn: 0, phi: b.phi, th: 0, spin: 0 }, pel: L(P.pel), sc: L(P.sc), head: L(P.head), hF: L(P.L.hand), hR: L(P.R.hand), eF: elbow(P.L), eR: elbow(P.R), kF: knee(P.L), kR: knee(P.R), gz: dl(P.gaze) };
  }
  /* ── falls and getting up, set by hand: [p, q, h] = the way the toes point, toward the nose, off the snow ──
     A fall that goes well: get low, fists closed, arms bent in front of the chest, chin in, land on something soft and
     wide, slide, keep the board off the snow. `t0` is when it starts; the first key is wherever the ride was. */
  const FISTS = { eF: [-0.2, 0.9, -0.6], eR: [-0.2, -0.9, -0.6] }, KNEES_UP = { kF: [0.45, 0.2, 1], kR: [0.45, -0.2, 1] }, KNEES_ON = { kF: [0.7, 0.12, -1], kR: [0.7, -0.12, -1] };
  const FALLS = {
    /* backwards onto the seat and the rounded back, from the heel edge */
    back: (t0) => [
      { t: t0 + 0.34, board: { phi: -26 }, pel: [-31, 0, 40], sc: [-15, 0, 88], head: [-4, 0, 103], hF: [8, 9, 78], hR: [8, -9, 78], ...FISTS, ...KNEES_UP, gz: [0.95, 0.1, -0.25] },
      { t: t0 + 0.6, board: { phi: -36, h: 1 }, pel: [-50, 0, 12], sc: [-46, 0, 63], head: [-34, 0, 77], hF: [-24, 8, 56], hR: [-24, -8, 56], ...FISTS, ...KNEES_UP, gz: [0.96, 0, -0.3] },
      { t: t0 + 0.95, board: { phi: -48, h: 30, p: 3 }, pel: [-55, 0, 13], sc: [-97, 0, 34], head: [-105, 0, 51], hF: [-79, 7, 48], hR: [-79, -7, 48], ...FISTS, kF: [0.2, 0.2, 1], kR: [0.2, -0.2, 1], gz: [0.75, 0, 0.62] },
      { t: t0 + 1.4, board: { phi: -52, h: 38, p: 2 }, pel: [-57, 0, 15], sc: [-103, 0, 22], head: [-114, 0, 37], hF: [-87, 7, 38], hR: [-87, -7, 38], ...FISTS, gz: [0.7, 0, 0.7] },
      { t: t0 + 2.3, board: { phi: -44, h: 14, p: 0 }, pel: [-56, 0, 13], sc: [-101, 0, 25], head: [-111, 0, 41], hF: [-85, 7, 40], hR: [-85, -7, 40], ...FISTS, gz: [0.75, 0, 0.62] },
      { t: t0 + 3.1, board: { phi: -34, h: 0 }, pel: [-50, 0, 12], sc: [-52, 0, 63], head: [-44, 0, 80], hF: [-28, 10, 52], hR: [-28, -10, 52], ...FISTS, ...KNEES_UP, gz: [1, 0.1, -0.12] },
    ],
    /* forwards onto knees, then forearms and front, from the toe edge */
    front: (t0) => [
      { t: t0 + 0.3, board: { phi: 34 }, pel: [18, 0, 60], sc: [44, 0, 104], head: [56, 0, 118], hF: [68, 12, 88], hR: [68, -12, 88], ...FISTS, kF: [1, 0.2, 0], kR: [1, -0.2, 0], gz: [0.9, 0, -0.42] },
      { t: t0 + 0.56, board: { phi: 72 }, pel: [44, 0, 44], sc: [80, 0, 80], head: [95, 0, 91], hF: [104, 12, 58], hR: [104, -12, 58], ...FISTS, ...KNEES_ON, gz: [0.95, 0, -0.3] },
      { t: t0 + 0.86, board: { phi: 86, h: 4, p: -3 }, pel: [82, 0, 30], sc: [130, 0, 31], head: [147, 0, 42], hF: [156, 11, 8], hR: [156, -11, 8], eF: [0, 0.8, -0.8], eR: [0, -0.8, -0.8], kF: [0, 0.1, -1], kR: [0, -0.1, -1], gz: [0.96, 0, 0.1] },
      { t: t0 + 1.3, board: { phi: 112, h: 27, p: 9 }, pel: [92, 0, 14], sc: [141, 0, 23], head: [158, 0, 35], hF: [168, 12, 7], hR: [168, -12, 7], eF: [-0.4, 1, -0.15], eR: [-0.4, -1, -0.15], kF: [-0.4, 0.1, -1], kR: [-0.4, -0.1, -1], gz: [0.96, 0, 0.18] },
      { t: t0 + 2.1, board: { phi: 114, h: 28, p: 13 }, pel: [96, 0, 14], sc: [145, 0, 22], head: [162, 0, 34], hF: [172, 12, 7], hR: [172, -12, 7], gz: [0.96, 0, 0.18] },
    ],
    /* over the downhill heel edge: thrown on the back before there is time to bend. The dangerous one. */
    slam: (t0) => [
      { t: t0 + 0.14, board: { phi: -10 }, pel: [-24, 0, 82], sc: [-45, 0, 129], head: [-50, 0, 147], hF: [-20, 34, 128], hR: [-20, -34, 128], eF: [0, 1, -0.3], eR: [0, -1, -0.3], kF: [1, 0.1, 0.2], kR: [1, -0.1, 0.2], gz: [0.9, 0, 0.3] },
      { t: t0 + 0.34, board: { phi: -34 }, pel: [-66, 0, 42], sc: [-108, 0, 72], head: [-124, 0, 82], hF: [-92, 38, 66], hR: [-92, -38, 66], kF: [0.6, 0.1, 1], kR: [0.6, -0.1, 1], gz: [0.6, 0, 0.8] },
      { t: t0 + 0.5, board: { phi: -52, h: 4 }, pel: [-76, 0, 12], sc: [-127, 0, 13], head: [-146, 0, 13], hF: [-116, 44, 8], hR: [-116, -44, 8], eF: [0.2, 1, 0.2], eR: [0.2, -1, 0.2], kF: [0.3, 0.1, 1], kR: [0.3, -0.1, 1], gz: [0.12, 0, 1] },
      { t: t0 + 1.6, board: { phi: -50, h: 2 }, pel: [-80, 0, 12], sc: [-131, 0, 12], head: [-150, 0, 13], hF: [-118, 44, 7], hR: [-118, -44, 7], gz: [0.1, 0, 1] },
    ],
  };
  /* over the nose when it dives into deep snow: the board stops, the rider goes on past it, the tail swings round behind, and
     the rest is the forward fall, seen from a board that now lies across the way */
  FALLS.nose = (t0) => { const round = ([p, q, h]) => [-q, p + 22, h + 5], dir = ([p, q, h]) => [-q, p, h], turned = (k) => { const out = { ...k }; for (const n of TRIPLES) if (k[n]) out[n] = (n.length === 2 && /^[ekg]/.test(n) ? dir : round)(k[n]); return { ...out, board: { ...k.board, p: 0, q: (k.board.p || 0) + 16, turn: -90, th: 0 } }; };
    const over = { ...Object.fromEntries(["eF", "eR"].map((n) => [n, dir(FISTS[n])])), kF: [0.5, 1, 0], kR: [0.7, 0.8, 0], gz: [0.1, 0.9, -0.42] };
    return [
      { t: t0 + 0.24, board: { turn: -3, th: -15, phi: 2 }, pel: [3, 28, 82], sc: [4, 56, 124], head: [4, 69, 138], hF: [18, 78, 104], hR: [-14, 74, 102], ...over },
      { t: t0 + 0.62, board: { turn: -8, th: -31, phi: 3 }, pel: [3, 48, 74], sc: [4, 86, 106], head: [4, 102, 114], hF: [18, 108, 80], hR: [-14, 104, 78], ...over },
      ...FALLS.front(t0 + 0.52).slice(1).map(turned)]; };
  /* the same falls done badly: a key's hands and head replaced */
  const twist = (keys, more) => keys.map((k, i) => ({ ...k, ...(more[i] || {}) }));
  const FLAT_PALM = { hF: [-70, 27, 7], hR: [-70, -27, 7], eF: [-1, 0.3, 0], eR: [-1, -0.3, 0] };
  FALLS.backHands = (t0) => twist(FALLS.back(t0).slice(0, 3), [
    { sc: [-20, 0, 86], head: [-18, 0, 105], hF: [-50, 34, 52], hR: [-50, -34, 52], eF: [-1, 0.4, 0], eR: [-1, -0.4, 0] },
    { pel: [-47, 0, 16], sc: [-40, 0, 58], head: [-34, 0, 76], ...FLAT_PALM },
    { t: t0 + 1.9, board: { phi: -36, h: 0, p: 0 }, pel: [-49, 0, 12], sc: [-45, 0, 57], head: [-38, 0, 74], ...FLAT_PALM, ...KNEES_UP, gz: [0.9, 0, -0.35] },
  ]);
  FALLS.backStiff = (t0) => FALLS.slam(t0);
  FALLS.frontHands = (t0) => twist(FALLS.front(t0).slice(0, 3), [
    { hF: [92, 20, 80], hR: [92, -20, 80], eF: [0, 1, -0.1], eR: [0, -1, -0.1] },
    { pel: [44, 0, 46], sc: [84, 0, 66], head: [101, 0, 76], hF: [112, 21, 9], hR: [112, -21, 9], eF: [0.2, 1, 0], eR: [0.2, -1, 0] },
    { t: t0 + 1.9, board: { phi: 76, h: 0 }, pel: [48, 0, 46], sc: [90, 0, 62], head: [108, 0, 70], hF: [117, 21, 7], hR: [117, -21, 7], eF: [0.2, 1, 0], eR: [0.2, -1, 0], gz: [0.9, 0, -0.35] },
  ]);

  /* getting up. Sitting: heel edge dug in, hips close to the board, one hand behind, the other reaching over the toes. */
  const SIT = { board: { p: 0, q: 0, h: 0, turn: 0, phi: -32, th: 0 }, pel: [-52, 0, 12], sc: [-56, 0, 63], head: [-49, 0, 81], hF: [-34, 24, 44], hR: [-34, -24, 44], eF: [-0.6, 0.7, -0.6], eR: [-0.6, -0.7, -0.6], ...KNEES_UP, gz: [1, 0.1, -0.15] };
  const KNEEL = { board: { p: 0, q: 0, h: 0, turn: 0, phi: 74, th: 0 }, pel: [40, 0, 47], sc: [54, 0, 97], head: [61, 0, 114], hF: [78, 20, 62], hR: [78, -20, 62], eF: [-0.6, 0.7, -0.6], eR: [-0.6, -0.7, -0.6], ...KNEES_ON, gz: [1, 0, -0.2] };
  const RISE = {
    heel: [
      { t: 0, ...SIT }, { t: 1.3, ...SIT },
      { t: 2.4, board: { phi: -28 }, pel: [-38, 0, 13], sc: [-34, 0, 64], head: [-24, 0, 80], hF: [-12, 24, 46], hR: [-40, -30, 26], ...KNEES_UP, gz: [1, 0.1, -0.2] },
      { t: 3.3, pel: [-37, 0, 13], sc: [-30, 0, 63], head: [-18, 0, 78], hF: [6, 20, 34], hR: [-50, -26, 9], eF: [0, 1, 0], eR: [-1, -0.2, 0], gz: [1, 0.1, -0.3] },
      { t: 4.2, board: { phi: -24 }, pel: [-31, 0, 30], sc: [2, 0, 70], head: [17, 0, 81], hF: [34, 20, 36], hR: [-24, -26, 36], eF: [0, 1, 0], eR: [-0.6, -1, 0], kF: [1, 0.2, 0.6], kR: [1, -0.2, 0.6], gz: [1, 0.1, -0.2] },
      { t: 5.1, board: { phi: -21 }, pel: [-21, 0, 54], sc: [4, 0, 99], head: [14, 0, 115], hF: [30, 26, 72], hR: [22, -28, 74], eF: [-0.4, 1, -0.4], eR: [-0.4, -1, -0.4], kF: [1, 0.2, 0.3], kR: [1, -0.2, 0.3], gz: [1, 0.2, -0.1] },
      { t: 6.3, ride: 1 },
    ],
    toe: [
      { t: 0, ...KNEEL }, { t: 1.2, ...KNEEL },
      { t: 2.2, board: { phi: 70 }, pel: [50, 0, 45], sc: [95, 0, 57], head: [112, 0, 66], hF: [107, 21, 5], hR: [107, -21, 5], eF: [0, 1, 0], eR: [0, -1, 0], ...KNEES_ON, gz: [0.95, 0, -0.35] },
      { t: 3.0, board: { phi: 56 }, pel: [42, 0, 55], sc: [89, 0, 57], head: [107, 0, 63], hF: [99, 20, 5], hR: [99, -20, 5], eF: [0, 1, 0], eR: [0, -1, 0], ...KNEES_ON, gz: [0.92, 0, -0.45] },
      { t: 4.0, board: { phi: 40 }, pel: [24, 0, 68], sc: [68, 0, 84], head: [85, 0, 90], hF: [82, 20, 34], hR: [82, -20, 34], eF: [0, 1, -0.2], eR: [0, -1, -0.2], kF: [1, 0.12, -0.35], kR: [1, -0.12, -0.35], gz: [0.94, 0, -0.35] },
      { t: 5.0, board: { phi: 28 }, pel: [17, 0, 80], sc: [35, 0, 128], head: [42, 0, 146], hF: [54, 24, 96], hR: [54, -24, 96], eF: [-0.4, 1, -0.4], eR: [-0.4, -1, -0.4], kF: [1, 0.12, 0], kR: [1, -0.12, 0], gz: [1, 0, -0.1] },
      { t: 6.2, ride: 1 },
    ],
  };
  /* from sitting to kneeling: lie back, lift the board, swing the nose over the top with the tail on the snow, land on the
     front, push back onto the knees. The last key is KNEEL seen from the other side, where RISE.toe carries on. */
  const back180 = (k) => { const m = ([p, q, h]) => [-p, -q, h], out = { ...k }; for (const n of TRIPLES) if (k[n]) out[n] = m(k[n]); return { ...out, roll: 180, board: { p: -k.board.p, q: 0, h: k.board.h, turn: 0, th: 0, phi: k.board.phi - 180, spin: 180 } }; };
  const along = (k, d) => { const m = ([p, q, h]) => [p + d, q, h], out = { ...k }; for (const n of ["pel", "sc", "head", "hF", "hR"]) if (k[n]) out[n] = m(k[n]); return { ...out, board: { ...k.board, p: (k.board?.p || 0) + d } }; };
  const ROLL = [
    { t: 0, ...along(SIT, -38) }, { t: 0.7, ...along(SIT, -38) },
    { t: 1.7, roll: 0, board: { p: -46, q: 0, h: 44, turn: 0, phi: -80, th: 0, spin: 0 }, pel: [-90, 0, 13], sc: [-141, 0, 14], head: [-159, 0, 20], hF: [-128, 40, 9], hR: [-128, -40, 9], eF: [0, 1, 0.2], eR: [0, -1, 0.2], kF: [-0.8, 0.1, 0.8], kR: [-0.8, -0.1, 0.8], gz: [0.25, 0, 1] },
    { t: 2.5, roll: 52, board: { p: -48, q: -5, h: 14, turn: 0, phi: -88, th: 0, spin: 46 }, pel: [-90, -2, 15], sc: [-141, -4, 20], head: [-159, -6, 24], hF: [-124, 2, 30], hR: [-138, -46, 8], eF: [0, 0.6, 1], eR: [0, -1, 0.3], kF: [-0.6, -0.7, 0.8], kR: [-0.6, -0.8, 0.5], gz: [0, -0.8, 0.5] },
    { t: 3.1, roll: 102, board: { p: -46, q: -12, h: 0, turn: 0, phi: -92, th: 0, spin: 92 }, pel: [-90, -4, 17], sc: [-141, -8, 23], head: [-159, -12, 23], hF: [-134, -46, 8], hR: [-152, -34, 8], eF: [0.3, -0.4, 1], eR: [-0.6, -0.8, 0.2], kF: [-0.4, -1, 0], kR: [-0.4, -1, -0.1], gz: [-0.3, -1, 0] },
    { t: 3.8, roll: 168, board: { p: -14, q: -4, h: 0, turn: 0, phi: -98, th: 0, spin: 152 }, pel: [-92, -2, 15], sc: [-142, -4, 22], head: [-159, -6, 31], hF: [-150, -34, 7], hR: [-150, 22, 7], eF: [0.4, -1, 0.2], eR: [0.4, 1, 0.2], kF: [-0.2, -0.6, -0.8], kR: [-0.2, 0.3, -1], gz: [-0.9, -0.3, 0.1] },
    { t: 4.3, roll: 180, board: { p: 0, q: 0, h: 0, turn: 0, phi: -100, th: 0, spin: 180 }, pel: [-92, 0, 14], sc: [-141, 0, 23], head: [-158, 0, 34], hF: [-150, -24, 7], hR: [-150, 24, 7], eF: [0.4, -1, 0.2], eR: [0.4, 1, 0.2], kF: [-0.1, -0.1, -1], kR: [-0.1, 0.1, -1], gz: [-1, 0, 0.12] },
    { t: 5.2, ...back180({ ...KNEEL, pel: [52, 0, 44], sc: [97, 0, 60], head: [114, 0, 69], hF: [109, 21, 5], hR: [109, -21, 5], eF: [0, 1, 0], eR: [0, -1, 0], gz: [0.95, 0, -0.3], board: { p: 0, q: 0, h: 0, turn: 0, phi: 74, th: 0 } }) },
    { t: 6, ...back180(KNEEL) },
  ];
  /* ── the lessons' animations ──
     Numbers over time, for a regular rider: facing down the hill the nose points to psi −90 (the rider's left), facing up
     the hill to +90. `go` is the way the rider moves: 0 straight down, −90 to the rider's left when facing down the hill.
     `beats` are the lesson's steps in time; `mistakes` replace some of the values. */
  const SCENES = {};

  SCENES.leaf_heel = {
    slope: 9, dur: 13, loop: true, cam: [52, 13], sides: [-620, 230],
    keys: {
      psi: [[0, -90], [1.2, -88], [2.6, -76], [4.4, -77], [5.8, -89], [7.4, -91], [8.8, -104], [10.6, -103], [12, -91]],
      go: [[0, 0], [1.2, -14], [2.4, -58], [4.4, -62], [5.8, -30], [6.6, 0], [7.4, 14], [8.6, 58], [10.6, 62], [12, 30]],
      v: [[0, 22], [1.2, 40], [2.8, 150], [4.2, 160], [5.8, 45], [6.5, 20], [7.4, 40], [9, 150], [10.4, 160], [12, 45]],
      phi: [[0, -21], [1.2, -17], [2.8, -11], [4.2, -12], [5.6, -24], [6.5, -21], [7.4, -17], [9, -11], [10.4, -12], [11.8, -24]],
      w: [[0, 0.5], [1.4, 0.6], [2.8, 0.64], [4.2, 0.6], [5.6, 0.5], [6.5, 0.5], [7.6, 0.4], [9, 0.36], [10.4, 0.4], [11.8, 0.5]],
      knee: [[0, 72], [2.8, 62], [5.6, 84], [6.5, 72], [9, 62], [11.8, 84]],
      look: [[0, -20], [1, -66], [4.4, -70], [6.2, -10], [7.2, 62], [10.6, 68], [12.2, 10]],
      sh: [[0, 6], [2, 16], [4.4, 14], [6.5, 2], [8.4, -12], [10.6, -10], [12.4, 2]], hips: [[0, 4], [2, 9], [4.4, 8], [6.5, 1], [8.4, -7], [10.6, -6], [12.4, 1]],
      lean: 17,
    },
    beats: [{ t: 0.2, id: "set" }, { t: 1.2, id: "front" }, { t: 4.6, id: "brake" }, { t: 7.2, id: "back" }, { t: 10.8, id: "again" }],
    mistakes: {
      look: { keys: { down: 62, lean: 52, knee: 14, chin: 40, look: -5, sh: 0, hips: 0 } },
      still: { keys: { w: 0.5, psi: -90, go: 0, v: [[0, 40], [6, 60]], phi: -14, side: 0, sh: 4, look: [[0, -20], [3, -60], [9, 60]], knee: 58 } },
      flat: {
        dur: 7, loop: false,
        keys: { psi: [[0, -90], [1.4, -80], [2.8, -78]], go: [[0, 0], [1.2, -30], [2.8, -46], [4, -20]], v: [[0, 30], [1.4, 120], [2.8, 175], [3.05, 120], [3.5, 30], [4.2, 0]],
          phi: [[0, -20], [1.4, -10], [2.5, -3], [2.85, 5]], w: [[0, 0.5], [2.8, 0.6]], knee: [[0, 68], [2.8, 48]], look: -60, sh: 10, hips: 4, lean: 16 },
        hand: [{ from: 2.85, hold: true, keys: FALLS.front(2.85) }], alert: [{ t: 2.85, at: ["foot"] }],
      },
    },
  };

  /* ── falling ── */
  const HEEL_SLIP = { psi: -90, go: 0, phi: -18, knee: 72, lean: 17, look: -8, sh: 4, hips: 2 }, TOE_SLIP = { psi: 90, go: 0, phi: 18, knee: 58, lean: 4, look: 178, sh: 4, hips: 2 };
  const stopAt = (v, t, s = 0.9) => [[0, v], [t, v], [t + s * 0.35, v * 0.8], [t + s, 0]];
  SCENES.fall_back = {
    corner: null, slope: 9, good: "goodFall", dur: 5, loop: false, cam: [38, 14], sides: [-300, 300], noWeight: true, tall: 214, wide: 236,
    keys: { ...HEEL_SLIP, v: stopAt(70, 1.3) }, hand: [{ from: 1.3, hold: true, keys: FALLS.back(1.3) }],
    beats: [{ t: 0, id: "low", still: 1.6 }, { t: 1.72, id: "sit", still: 1.9 }, { t: 2.05, id: "roll", still: 2.45 }, { t: 3, id: "wait", still: 4.4 }],
    mistakes: { hands: { hand: [{ from: 1.3, hold: true, keys: FALLS.backHands(1.3) }], alert: [{ t: 1.82, at: ["L.hand", "R.hand"] }], dur: 4 }, stiff: { hand: [{ from: 1.3, hold: true, keys: FALLS.backStiff(1.3) }], alert: [{ t: 1.78, at: ["head"] }], dur: 4 } },
  };
  SCENES.fall_front = {
    corner: null, slope: 9, good: "goodFall", dur: 4.6, loop: false, cam: [142, 14], sideYaw: 180, sides: [-300, 300], noWeight: true, tall: 214, wide: 236,
    keys: { ...TOE_SLIP, v: stopAt(70, 1.3) }, hand: [{ from: 1.3, hold: true, keys: FALLS.front(1.3) }],
    beats: [{ t: 0, id: "low", still: 1.6 }, { t: 1.7, id: "knees", still: 1.86 }, { t: 2, id: "arms", still: 2.16 }, { t: 2.35, id: "lift", still: 3.2 }],
    mistakes: { hands: { hand: [{ from: 1.3, hold: true, keys: FALLS.frontHands(1.3) }], alert: [{ t: 1.84, at: ["L.hand", "R.hand"] }], dur: 4 } },
  };
  /* ── getting up ── */
  SCENES.up_heel = {
    corner: "feet", slope: 9, dur: 8, loop: false, cam: [38, 14], sides: [-300, 300], noWeight: true, tall: 214, wide: 236,
    keys: { ...HEEL_SLIP, phi: -20, v: [[0, 0], [6.6, 0], [8, 30]] }, hand: [{ from: 0, fresh: true, keys: RISE.heel }],
    beats: [{ t: 0, id: "dig", still: 0.6 }, { t: 1.3, id: "close", still: 2.4 }, { t: 2.8, id: "hands", still: 3.3 }, { t: 3.6, id: "rock", still: 4.3 }, { t: 4.8, id: "stand", still: 7 }],
    mistakes: {},
  };
  SCENES.up_toe = {
    corner: "feet", slope: 9, dur: 7.8, loop: false, cam: [142, 14], sideYaw: 180, sides: [-300, 300], noWeight: true, tall: 214, wide: 236,
    keys: { ...TOE_SLIP, phi: 20, v: [[0, 0], [6.5, 0], [7.8, 30]] }, hand: [{ from: 0, fresh: true, keys: RISE.toe }],
    beats: [{ t: 0, id: "dig", still: 0.6 }, { t: 1.2, id: "hands", still: 2.3 }, { t: 2.6, id: "push", still: 3.9 }, { t: 4.4, id: "stand", still: 6.8 }],
    mistakes: {},
  };

  const NOW = 6;   /* the rider faces up the hill from here on */
  SCENES.up_roll = {
    corner: null, slope: 9, dur: 12, loop: false, cam: [58, 24], sides: [-300, 300], noWeight: true, tall: 236, wide: 262, thumb: 3,
    keys: { ...TOE_SLIP, psi: [[0, -90], [NOW - 0.0002, -90], [NOW - 0.0001, 90], [12, 90]], phi: 20, v: [[0, 0], [11, 0], [12, 20]] },
    hand: [{ from: 0, fresh: true, keys: ROLL }, { from: NOW, fresh: true, keys: RISE.toe.slice(1).map((k) => ({ ...k, t: k.t - 1.2 + NOW })) }],
    beats: [{ t: 0, id: "lie", still: 1.6 }, { t: 1.8, id: "swing", still: 3.05 }, { t: 3.4, id: "front", still: 4.3 }, { t: 4.5, id: "knees", still: 5.9 }, { t: 6.2, id: "stand", still: 11 }],
    mistakes: {},
  };
  /* ── standing on the board, on the flat ── */
  SCENES.stance = {
    corner: "feet", named: true, slope: 0, dur: 14, loop: true, cam: [48, 14], tall: 214, wide: 200,
    keys: { psi: -90, knee: [[0, 14], [2, 14], [3.4, 60], [9.6, 60], [10.6, 34], [11.6, 70], [12.6, 60], [13.6, 20]], lean: [[0, 4], [2.4, 6], [3.4, 12], [9, 12], [13.4, 5]],
      phi: [[0, 0], [9.8, 0], [10.8, 7], [11.8, -7], [12.8, 0]], look: [[0, 0], [6.6, 0], [7.8, -72], [9.8, -72], [11, -20], [13.4, 0]], sh: [[0, 2], [6.8, 2], [7.8, 12], [9.8, 12], [11, 2]], hips: 3, down: 3 },
    beats: [{ t: 0, id: "even", still: 1 }, { t: 2.2, id: "bend", still: 4 }, { t: 4.8, id: "back", still: 5.6 }, { t: 6.8, id: "look", still: 8.8 }, { t: 9.8, id: "play", still: 11.7 }],
    mistakes: { waist: { keys: { knee: 10, lean: 54, down: 58, chin: 34, look: -4, phi: 0, sh: 0 } }, stiff: { keys: { knee: 3, lean: 0, phi: [[0, 0], [2, 4], [4, -4], [6, 3], [8, -4], [10, 4], [12, -3]], look: -40 } },
      twist: { keys: { knee: 40, lean: 10, sh: 78, hips: 44, look: -90, phi: 0 } } },
  };
  /* ── sideslipping ── */
  const slipKeys = (g) => ({ psi: -90 * g, go: 0, v: [[0, 0], [1.4, 4], [3, 95], [4.6, 105], [6.4, 12], [7, 0], [9.2, 0]], phi: [[0, -24 * g], [1.4, -22 * g], [3, -12 * g], [4.6, -12 * g], [6.2, -28 * g], [7.4, -25 * g], [9.2, -24 * g]] });
  SCENES.slip_heel = {
    corner: "feet", named: true, slope: 9, dur: 9.6, loop: true, cam: [52, 13], sides: [-330, 330],
    keys: { ...slipKeys(1), knee: [[0, 68], [1.4, 66], [3, 60], [4.6, 62], [6.2, 86], [7.6, 70], [9.2, 68]], lean: 17, look: -8, down: 4, sh: 3, hips: 2 },
    beats: [{ t: 0, id: "stand", still: 0.6 }, { t: 1.4, id: "ease", still: 3.6 }, { t: 4.6, id: "press", still: 6 }, { t: 7, id: "stop", still: 8 }],
    mistakes: {
      look: { keys: { down: 62, lean: 52, knee: 14, chin: 40 } },
      uneven: { dur: 6, loop: false, keys: { psi: [[0, -90], [1.4, -88], [3, -58], [4.5, -24], [6, -12]], go: [[0, 0], [2, -20], [3.4, -34], [6, -14]], v: [[0, 0], [1.4, 30], [3, 130], [4.5, 230], [6, 330]], phi: [[0, -22], [2, -14], [4, -8], [6, -5]], w: [[0, 0.5], [1.4, 0.7], [6, 0.72]], knee: [[0, 60], [6, 30]], look: -10, sh: 0 } },
      flat: { dur: 6, loop: false, keys: { psi: -90, v: [[0, 0], [1, 20], [2.2, 120], [2.42, 80], [2.9, 20], [3.4, 0]], phi: [[0, -22], [1.2, -14], [2, -3], [2.25, 5]], knee: [[0, 64], [2.2, 40]] }, hand: [{ from: 2.25, hold: true, keys: FALLS.front(2.25) }], alert: [{ t: 2.25, at: ["foot"] }] },
    },
  };
  SCENES.slip_toe = {
    corner: "feet", named: true, glance: [7, 9.4], slope: 9, dur: 9.6, loop: true, cam: [128, 13], sideYaw: 180, sides: [-330, 330],
    keys: { ...slipKeys(-1), knee: [[0, 56], [1.4, 54], [3, 46], [4.6, 48], [6.2, 68], [7.6, 58], [9.2, 56]], lean: 4, down: 2,
      /* stopped: over the shoulder down the hill, before going on */
      look: [[0, 176], [7.1, 176], [7.7, 42], [8.7, 42], [9.3, 176]], sh: [[0, 3], [7.1, 3], [7.7, 44], [8.7, 44], [9.3, 3]], hips: [[0, 2], [7.1, 2], [7.7, 20], [8.7, 20], [9.3, 2]] },
    beats: [{ t: 0, id: "stand", still: 0.6 }, { t: 1.4, id: "ease", still: 3.6 }, { t: 4.6, id: "press", still: 6 }, { t: 7, id: "stop", still: 8.2 }],
    mistakes: {
      waist: { keys: { lean: 50, knee: 12, down: 55, chin: 34, look: 176, sh: 3, hips: 2 } },
      flat: { dur: 6, loop: false, keys: { psi: 90, v: [[0, 0], [1, 20], [2.2, 120], [2.42, 80], [2.9, 20], [3.4, 0]], phi: [[0, 22], [1.2, 14], [2, 3], [2.25, -5]], knee: [[0, 54], [2.2, 30]] }, hand: [{ from: 2.25, hold: true, keys: FALLS.slam(2.25) }], alert: [{ t: 2.25, at: ["foot"] }, { t: 2.73, at: ["head"] }] },
    },
  };
  SCENES.leaf_toe = {
    glance: [11.4, 14], slope: 9, dur: 14, loop: true, cam: [128, 13], sideYaw: 180, sides: [-230, 620],
    keys: {
      psi: [[0, 90], [1.2, 88], [2.6, 76], [4.4, 77], [5.8, 89], [7.4, 91], [8.8, 104], [10.6, 103], [12, 91]],
      go: [[0, 0], [1.2, 14], [2.4, 58], [4.4, 62], [5.8, 30], [6.6, 0], [7.4, -14], [8.6, -58], [10.6, -62], [12, -30]],
      v: SCENES.leaf_heel.keys.v, phi: SCENES.leaf_heel.keys.phi.map(([t, x]) => [t, -x]), w: SCENES.leaf_heel.keys.w,
      knee: [[0, 58], [2.8, 50], [5.6, 70], [6.5, 58], [9, 50], [11.8, 70]], lean: 4, down: 3,
      /* before the leaf swings back: a stop, and a look over the shoulder down the hill */
      look: [[0, 150], [1, 108], [4.4, 104], [6.2, 165], [7.2, 250], [10.6, 256], [11.6, 180], [12.3, 44], [13.2, 44]], sh: [[0, 4], [2, 24], [4.4, 24], [6.5, 0], [8.4, -24], [10.6, -24], [11.6, 0], [12.3, 44], [13.2, 44]], hips: [[0, 2], [2, 10], [4.4, 10], [6.5, 0], [8.4, -10], [10.6, -10], [11.6, 0], [12.3, 20], [13.2, 20]],
    },
    beats: SCENES.leaf_heel.beats.map((b) => (b.id === "again" ? { ...b, still: 12.8 } : b)),
    mistakes: {
      waist: { keys: { lean: 50, knee: 14, down: 55, chin: 34, sh: 0, look: 178, hips: 0 } },
      swing: { dur: 13, keys: { sh: [[0, 0], [1.6, 74], [4.4, 70], [6.5, 0], [8.2, -74], [10.6, -70], [12.4, 0]], hips: [[0, 0], [1.6, 30], [4.4, 30], [6.5, 0], [8.2, -30], [10.6, -30], [12.4, 0]], psi: [[0, 90], [2.4, 46], [4.4, 58], [6, 90], [8.4, 134], [10.6, 122], [12, 92]], look: [[0, 160], [1, 70], [4.4, 70], [6.2, 165], [7.2, 290], [10.6, 290], [12.2, 190]] } },
      flat: { dur: 6.5, loop: false, keys: { psi: [[0, 90], [1.4, 80], [2.8, 78]], go: [[0, 0], [1.2, 30], [2.8, 46], [4, 20]], v: [[0, 30], [1.4, 120], [2.8, 170], [3.05, 110], [3.5, 30], [4.2, 0]], phi: [[0, 20], [1.4, 10], [2.5, 3], [2.8, -5]], w: [[0, 0.5], [2.8, 0.6]], knee: [[0, 56], [2.8, 32]], look: 110, sh: 16, hips: 6, lean: 4 },
        hand: [{ from: 2.8, hold: true, keys: FALLS.slam(2.8) }], alert: [{ t: 2.8, at: ["foot"] }, { t: 3.28, at: ["head"] }] },
    },
  };

  /* ── the gear: a rider standing still while one thing after another is pointed out ── */
  const SHOWN = { psi: -90, knee: 34, lean: 9, look: -30, sh: 4, hips: 2, down: 2 };
  SCENES.kit = {
    slope: 0, dur: 9, loop: true, plain: true, cam: [52, 22], eye: 40, tall: 128, wide: 178, keys: SHOWN,
    beats: [{ t: 0, id: "boots", spot: "boots" }, { t: 3, id: "board", spot: "board" }, { t: 6, id: "binding", spot: "binding" }], mistakes: {},
  };
  SCENES.guards = {
    slope: 0, dur: 12.5, loop: true, plain: true, cam: [58, 12], eye: 92, tall: 208, wide: 176, keys: SHOWN,
    beats: [{ t: 0, id: "helmet", spot: "helmet" }, { t: 2.5, id: "goggles", spot: "goggles" }, { t: 5, id: "wrists", spot: "wrists" }, { t: 7.5, id: "hips", spot: "hips" }, { t: 10, id: "knees", spot: "knees" }], mistakes: {},
  };
  /* ── turns ──
     A turn starts on the uphill edge, goes flat while the nose drops into the fall line, and only then tips onto the new
     edge. The board turns ahead of the path it slides along (psi leads go): that skid is what keeps the speed down. */
  const flip = (keys) => (typeof keys === "number" ? -keys : keys.map(([t, v]) => [t, -v]));
  const neg = (o, names) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, names.includes(k) ? flip(v) : v]));
  /* the traverse goes on for LOOK seconds first: time for a look up the hill before the turn */
  const LOOK = 0.8, wait = (keys) => keys.map(([t, v]) => [t ? t + LOOK : 0, v]);
  const TO_TOE = {
    psi: wait([[0, -84], [1.2, -80], [2.3, -68], [3.2, -34], [3.9, 0], [4.9, 40], [6, 74], [7.2, 88], [8.6, 90]]),
    go: wait([[0, -58], [1.2, -64], [2.3, -58], [3.2, -36], [3.9, -14], [4.9, 18], [6, 46], [7.2, 42], [8.2, 10], [8.6, 5]]),
    v: wait([[0, 70], [1.2, 105], [2.3, 140], [3.2, 200], [3.9, 245], [4.9, 240], [6, 180], [7.2, 70], [8.1, 0], [8.6, 0]]),
    phi: wait([[0, -17], [1.4, -13], [2.4, -8], [3.15, 0], [3.8, 2], [4.4, 7], [5.2, 13], [6.2, 19], [7.4, 24], [8.6, 22]]),
    w: wait([[0, 0.5], [1.4, 0.54], [2.4, 0.62], [3.9, 0.62], [5.4, 0.54], [7, 0.5]]),
  };
  SCENES.turn_toe = {
    slope: 9, dur: 9.8, loop: false, cam: [66, 24], thumb: 5.4,
    keys: { ...TO_TOE, knee: wait([[0, 68], [2, 60], [3.3, 46], [4.6, 56], [6.2, 66], [8.6, 58]]), lean: wait([[0, 17], [2.4, 15], [4.4, 6], [8.6, 4]]),
      look: [[0, -72], [0.7, -76], [1.3, -138], [1.9, -138], [2.7, -40], [3.1, -8], [4.2, 34], [5.6, 66], [7.2, 88], [8.4, 110], [9.4, 150]], sh: [[0, 10], [0.7, 12], [1.3, 38], [1.9, 38], [2.8, 20], [3.8, 24], [5.8, 22], [7.8, 10], [9.4, 4]], hips: [[0, 6], [1.3, 16], [1.9, 16], [3.8, 14], [5.8, 12], [7.8, 4]], down: 4 },
    beats: [{ t: 0, id: "cross", still: 0.5 }, { t: 0.8, id: "look", still: 1.6 }, { t: 3.3, id: "flat", still: 4 }, { t: 4.3, id: "wait", still: 4.7 }, { t: 5.1, id: "edge", still: 5.8 }, { t: 6.8, id: "finish", still: 7.6 }],
    mistakes: {
      rush: { dur: 6, loop: false, keys: { phi: [[0, -17], [1.4, -12], [2.1, -4], [2.45, 6]], v: [[0, 70], [1.2, 105], [2.45, 150], [2.7, 100], [3.2, 20], [3.8, 0]], psi: [[0, -84], [1.2, -80], [2.45, -62], [6, -58]], look: -60, sh: [[0, 10], [2.4, 40]] },
        hand: [{ from: 2.45, hold: true, keys: FALLS.front(2.45) }], alert: [{ t: 2.45, at: ["foot"] }] },
      back: { dur: 7, loop: false, keys: { w: [[0, 0.46], [1.6, 0.26], [7, 0.2]], psi: [[0, -84], [1.4, -78], [3, -44], [4.4, -18], [7, -8]], go: [[0, -58], [1.4, -62], [3, -40], [4.4, -18], [7, -8]], phi: [[0, -16], [2, -9], [4, -5], [7, -4]], v: [[0, 70], [1.4, 110], [3, 220], [4.4, 360], [7, 520]], side: [[0, 0], [1.6, -20], [7, -26]], knee: [[0, 60], [2, 34], [7, 30]], th: [[0, 0], [2, 3], [7, 5]], look: -20, sh: 6 } },
      twist: { dur: 7.5, loop: false, keys: { sh: [[0, 0], [1.4, -30], [2, 78], [3.4, 84], [4.4, 30], [7.5, 0]], hips: [[0, 0], [2, 30], [3.4, 36], [7.5, 0]], psi: [[0, -84], [2, -80], [2.9, -70], [3.6, 30], [4.4, 96], [7.5, 92]], go: [[0, -58], [2, -56], [3.4, -30], [4.4, -4], [7.5, 0]], phi: [[0, -16], [2.4, -12], [3.1, 0], [3.8, 14], [4.6, 26], [7.5, 24]], v: [[0, 70], [2, 130], [3.4, 190], [4.6, 130], [6, 10], [7.5, 0]], look: [[0, -70], [2, 10], [4, 60], [7.5, 120]] } },
    },
  };
  SCENES.turn_heel = {
    slope: 9, dur: 9.8, loop: false, cam: [112, 24], thumb: 5.6,
    keys: { ...neg(TO_TOE, ["psi", "go", "phi"]), knee: wait([[0, 58], [2, 52], [3.3, 42], [4.6, 60], [6.2, 78], [8.6, 70]]), lean: wait([[0, 4], [2.4, 6], [4.4, 13], [6, 17]]),
      look: [[0, 100], [0.7, 104], [1.3, 176], [1.9, 176], [2.7, 92], [3.1, 56], [4, 6], [4.8, -28], [5.6, -58], [7.2, -76], [8.4, -50], [9.4, -20]], sh: [[0, 24], [0.7, 22], [1.3, 6], [1.9, 6], [2.8, 34], [3.8, 34], [5.8, 20], [7.8, 8], [9.4, 4]], hips: wait([[0, 8], [2.6, 18], [5, 10], [7, 4]]), down: 4 },
    beats: SCENES.turn_toe.beats,
    mistakes: {
      rush: { dur: 6, loop: false, keys: { phi: [[0, 17], [1.4, 12], [2.1, 4], [2.45, -6]], v: [[0, 70], [1.2, 105], [2.45, 150], [2.7, 100], [3.2, 20], [3.8, 0]], psi: [[0, 84], [1.2, 80], [2.45, 62], [6, 58]], look: 80, sh: 20 },
        hand: [{ from: 2.45, hold: true, keys: FALLS.slam(2.45) }], alert: [{ t: 2.45, at: ["foot"] }, { t: 2.93, at: ["head"] }] },
      back: { dur: 7, loop: false, keys: { w: [[0, 0.46], [1.6, 0.26], [7, 0.2]], psi: [[0, 84], [1.4, 78], [3, 44], [4.4, 18], [7, 8]], go: [[0, 58], [1.4, 62], [3, 40], [4.4, 18], [7, 8]], phi: [[0, 16], [2, 9], [4, 5], [7, 4]], v: [[0, 70], [1.4, 110], [3, 220], [4.4, 360], [7, 520]], side: [[0, 0], [1.6, -20], [7, -26]], knee: [[0, 52], [2, 30], [7, 26]], th: [[0, 0], [2, 3], [7, 5]], look: [[0, 88], [2, 60], [3.6, 24], [7, 14]], sh: 20 } },
      waist: { keys: { lean: wait([[0, 6], [3.4, 20], [4.8, 52], [8.6, 56]]), knee: wait([[0, 52], [3.3, 36], [4.8, 22], [8.6, 16]]), down: wait([[0, 4], [3.6, 10], [4.8, 50], [8.6, 58]]) } },
    },
  };
  /* ── one turn into the next ──
     Across the hill for a moment, up and flat while the nose drops, and the new edge once it is past the fall line (at 1.9 and 5.9). */
  const LINK = {
    psi: [[0, -78], [0.5, -74], [1.1, -50], [1.9, 0], [2.9, 56], [3.5, 76], [4, 78], [4.5, 74], [5.1, 50], [5.9, 0], [6.9, -56], [7.5, -76]], go: [[0, -55], [0.5, -58], [1.1, -45], [1.9, -13], [2.9, 23], [3.5, 42], [4, 55], [4.5, 58], [5.1, 45], [5.9, 13], [6.9, -23], [7.5, -42]],
    v: [[0, 150], [1.9, 255], [2.9, 235], [4, 150], [5.9, 255], [6.9, 235]], phi: [[0, -21], [0.5, -17], [0.9, -8], [1.35, 0], [1.9, 2], [2.3, 8], [2.9, 18], [3.5, 23], [4, 21], [4.5, 17], [4.9, 8], [5.35, 0], [5.9, -2], [6.3, -8], [6.9, -18], [7.5, -23]],
    w: [[0, 0.5], [1.4, 0.6], [2.6, 0.54], [4, 0.5], [5.4, 0.6], [6.6, 0.54]],
  };
  const LINK_BODY = { knee: [[0, 78], [1.3, 46], [2.9, 64], [4, 66], [5.3, 46], [6.9, 78]], lean: [[0, 17], [1.3, 12], [2.4, 5], [4, 4], [5.3, 9], [6.6, 16]], look: [[0, -60], [0.8, -6], [1.9, 40], [3.2, 74], [4.3, 62], [5.1, 22], [6, -30], [7.2, -72]], sh: [[0, 10], [1.4, 20], [3, 20], [4.2, 24], [5.4, 32], [6.4, 24], [7.4, 12]], hips: 10, down: 4 };
  const LINK_BEATS = [{ t: 0, id: "rise", still: 1.4 }, { t: 1.9, id: "toe", still: 2.9 }, { t: 3.6, id: "cross", still: 4.3 }, { t: 5.9, id: "heel", still: 6.9 }];
  SCENES.link = {
    slope: 9, dur: 8, loop: true, cam: [90, 30], thumb: 2.8, keys: { ...LINK, ...LINK_BODY }, beats: LINK_BEATS,
    mistakes: {
      stiff: { keys: { knee: 3, lean: [[0, 4], [1.3, 2], [4, 0], [6.6, 4]], sh: 4 } },
      /* first wound up the wrong way, then thrown round, far ahead of a board that lags behind */
      twist: { keys: { sh: [[0, -64], [0.6, -60], [1.2, 84], [2.6, 88], [3.6, 74], [4.4, 78], [5.2, -78], [6.6, -84], [7.4, -72]], hips: [[0, -20], [1.4, 40], [4, 34], [5.4, -34], [7.4, -26]],
        psi: [[0, -78], [1.3, -72], [2.1, -34], [2.8, 40], [3.5, 80], [4, 80], [5.3, 72], [6.1, 34], [6.8, -40], [7.5, -80]] } },
      straight: { keys: { psi: [[0, -26], [2, 0], [4, 26], [6, 0]], go: [[0, -14], [1, -20], [2, -5], [4, 14], [5, 20], [6, 5]], phi: [[0, -9], [1, 0], [2, 4], [4, 9], [5, 0], [6, -4]], v: [[0, 420], [2, 460], [4, 420], [6, 460]] } },
    },
  };
  /* ── across the hill, the nose dipping and climbing on one edge: everything of a turn but the edge change ── */
  const DIP = { psi: [[0, -82], [1.4, -74], [2.8, -42], [3.6, -40], [5, -76], [6, -84]], go: [[0, -70], [1.4, -68], [2.8, -36], [3.6, -34], [5, -58], [6, -70]], v: [[0, 90], [1.4, 120], [2.8, 215], [3.6, 235], [5, 130], [6, 90]], phi: [[0, -18], [1.4, -13], [2.8, -7], [3.6, -10], [4.8, -22], [6, -20]], w: [[0, 0.5], [1.6, 0.6], [3, 0.6], [4.4, 0.52], [6, 0.5]] };
  SCENES.dip_heel = { slope: 9, dur: 6.4, loop: true, cam: [58, 20], keys: { ...DIP, knee: [[0, 72], [2.6, 54], [4.8, 82], [6, 72]], lean: 17, look: [[0, -80], [1.8, -40], [3.4, -46], [4.6, -84]], sh: 14, hips: 8, down: 4 },
    beats: [{ t: 0, id: "across", still: 0.8 }, { t: 1.4, id: "drop", still: 2.8 }, { t: 3.6, id: "up", still: 4.8 }], mistakes: { slide: { keys: { psi: -90, go: [[0, -34], [3, -20]], phi: -10, v: 110, w: 0.5 } }, /* it never comes back up: the nose stays in the fall line and the board runs away */
      late: { dur: 5.6, loop: false, keys: { v: [[0, 90], [1.4, 150], [2.8, 290], [5.6, 620]], psi: [[0, -82], [1.4, -60], [2.8, -12], [5.6, -4]], go: [[0, -70], [1.4, -52], [2.8, -9], [5.6, -4]], w: [[0, 0.46], [1.6, 0.28], [5.6, 0.22]], side: [[0, 0], [1.6, -18], [5.6, -26]], knee: [[0, 66], [2.4, 34], [5.6, 28]], th: [[0, 0], [2.4, 2], [5.6, 4]], phi: [[0, -18], [2, -6], [2.8, -3.2], [5.6, -3]], look: -20 } } } };
  SCENES.dip_toe = { slope: 9, dur: 6.4, loop: true, cam: [122, 20], sideYaw: 180, keys: { ...neg(DIP, ["psi", "go", "phi"]), knee: [[0, 58], [2.6, 46], [4.8, 68], [6, 58]], lean: 4, look: [[0, 100], [1.8, 62], [3.4, 66], [4.6, 104]], sh: 24, hips: 10, down: 3 },
    beats: SCENES.dip_heel.beats, mistakes: {} };

  /* ── later on: rounder turns, steeper ground, the other foot first, a carve ── */
  SCENES.round = { slope: 10, dur: 10, loop: true, cam: [90, 34], thumb: 3.4, wide: 230,
    keys: { psi: [[0, -88], [1, -78], [2.5, 0], [4, 74], [5, 88], [6, 78], [7.5, 0], [9, -74]], go: [[0, -66], [1, -72], [2.5, -16], [4, 42], [5, 66], [6, 72], [7.5, 16], [9, -42]], v: [[0, 120], [2.5, 270], [4, 220], [5, 120], [7.5, 270], [9, 220]],
      phi: [[0, -23], [0.8, -15], [1.6, 0], [2.5, 2], [3, 9], [4, 21], [5, 23], [5.8, 15], [6.6, 0], [7.5, -2], [8, -9], [9, -21]], w: [[0, 0.5], [1.7, 0.6], [3.4, 0.53], [5, 0.5], [6.7, 0.6], [8.4, 0.53]],
      knee: [[0, 82], [1.6, 46], [3.8, 68], [5, 68], [6.6, 46], [9, 82]], lean: [[0, 17], [1.6, 12], [3, 5], [5, 4], [6.6, 9], [8.2, 16]], look: [[0, -60], [1, -4], [2.5, 50], [4, 88], [5.4, 74], [6.4, 26], [7.6, -34], [9, -84]], sh: [[0, 10], [2, 20], [4, 20], [5.4, 26], [7, 32], [8.2, 22], [9.4, 10]], hips: 10, down: 4 },
    beats: [{ t: 0, id: "high", still: 1.2 }, { t: 1.6, id: "fall", still: 2.4 }, { t: 3.2, id: "close", still: 4.4 }, { t: 5, id: "again", still: 6 }], mistakes: { straight: { ...SCENES.link.mistakes.straight, dur: 8 } } };
  SCENES.steep = { slope: 18, dur: 7.2, loop: true, cam: [70, 26], thumb: 5.6, wide: 220,
    keys: { psi: [[0, -90], [0.8, -76], [1.7, 0], [2.6, 74], [3.6, 90], [4.4, 76], [5.3, 0], [6.2, -74]], go: [[0, -48], [0.8, -62], [1.7, -14], [2.6, 34], [3.6, 48], [4.4, 62], [5.3, 14], [6.2, -34]], v: [[0, 110], [1.7, 230], [2.6, 212], [3.6, 110], [5.3, 230], [6.2, 212]],
      phi: [[0, -36], [0.7, -20], [1.15, 0], [1.75, 2], [2.25, 14], [2.85, 32], [3.6, 36], [4.3, 20], [4.75, 0], [5.35, -2], [5.85, -14], [6.45, -32]], w: [[0, 0.5], [1.2, 0.62], [2.4, 0.54], [3.6, 0.5], [4.8, 0.62], [6, 0.54]],
      knee: [[0, 96], [1.2, 48], [2.2, 46], [3, 70], [3.6, 78], [4.8, 50], [6.45, 96]], lean: [[0, 20], [1.2, 12], [2.1, 10], [3, 5], [3.6, 4], [4.8, 10], [6, 18]], look: [[0, -40], [0.8, 0], [1.8, 50], [2.8, 80], [3.8, 66], [4.4, 36], [5.2, -14], [6.4, -76]], sh: [[0, 10], [1.4, 22], [3, 22], [4.6, 34], [5.6, 24], [6.6, 10]], hips: 12, down: 8 },
    beats: [{ t: 0, id: "slow", still: 0.2 }, { t: 0.8, id: "commit", still: 1.5 }, { t: 1.75, id: "brake", still: 3 }, { t: 3.8, id: "again", still: 4.8 }],
    /* leaning back up the hill: the board will not come round and runs straight down */
    mistakes: { back: { dur: 5.4, loop: false, keys: { w: [[0, 0.44], [0.8, 0.26], [5.4, 0.18]], side: [[0, 0], [0.9, -22], [5.4, -30]], knee: [[0, 74], [1.2, 34], [5.4, 26]], th: [[0, 0], [1.6, 3], [5.4, 6]], psi: [[0, -90], [0.8, -78], [2, -34], [3, -14], [5.4, -6]], go: [[0, -48], [0.8, -60], [2, -30], [3, -13], [5.4, -6]],
      phi: [[0, -34], [0.9, -14], [2, -5], [5.4, -4]], v: [[0, 110], [0.8, 150], [2, 320], [5.4, 760]], look: [[0, -40], [2, -14]], sh: 8, lean: [[0, 18], [2, 8]] } } } };
  /* switch: the same turns with the tail leading */
  const tail = (keys) => keys.map(([t, v]) => [t, v + 180]);
  SCENES.switch_link = { slope: 8, tailFirst: true, dur: 8, loop: true, cam: [90, 30], thumb: 2.8,
    keys: { ...LINK, psi: tail(LINK.psi), phi: flip(LINK.phi), w: LINK.w.map(([t, v]) => [t, 1 - v]), knee: [[0, 64], [1.3, 46], [2.9, 78], [4, 76], [5.3, 46], [6.9, 64]], lean: [[0, 4], [1.3, 9], [2.4, 16], [4, 17], [5.3, 12], [6.6, 5]], look: LINK_BODY.look, sh: flip(LINK_BODY.sh), hips: -10, down: 4 },
    beats: SCENES.link.beats, mistakes: { twist: { keys: { sh: 60, hips: 30, w: 0.66 } } } };
  /* a carve: the board runs along its own edge, so the path and the nose point the same way and the track is one thin line */
  const CARVE = [[0, -48], [0.7, -40], [2, 0], [3.3, 40], [4, 48], [4.7, 40], [6, 0], [7.3, -40]];
  SCENES.carve = { slope: 9, dur: 8, loop: true, cam: [90, 30], thumb: 3.2, wide: 240,
    keys: { psi: CARVE, go: CARVE, v: [[0, 520], [2, 600], [4, 520], [6, 600]], phi: [[0, -30], [0.5, -18], [0.95, 0], [1.5, 20], [2.4, 38], [3.4, 38], [4.4, 20], [4.95, 0], [5.5, -20], [6.4, -38], [7.4, -38]], w: [[0, 0.5], [1, 0.54], [3, 0.5], [5, 0.54], [7, 0.5]],
      knee: [[0, 74], [0.95, 44], [2.6, 78], [3.6, 76], [4.95, 44], [6.6, 92], [7.6, 86]], lean: [[0, 14], [0.95, 10], [2.2, 5], [4, 5], [4.95, 9], [6.2, 16]], look: [[0, -40], [0.8, 0], [2, 44], [3.4, 58], [4.4, 10], [5.2, -30], [6.4, -56], [7.4, -58]], sh: 16, hips: 10, down: 3 },
    beats: [{ t: 0, id: "change", still: 0.95 }, { t: 1.4, id: "tip", still: 2.4 }, { t: 3, id: "ride", still: 3.6 }, { t: 5, id: "heel", still: 6.8 }], mistakes: { skid: { keys: { go: LINK.go, v: 230, psi: LINK.psi, phi: LINK.phi } } } };
  /* flats: the nose straight down, rocking very slightly from edge to edge */
  SCENES.flats = { slope: 2, dur: 8, loop: true, cam: [58, 18], thumb: 1.5,
    keys: { psi: [[0, 0], [2, 5], [4, 0], [6, -5]], go: [[0, 0], [2, 4], [4, 0], [6, -4]], v: 330, phi: [[0, 0], [1, 3.4], [2, 4.5], [3, 3.4], [4, 0], [5, -3.4], [6, -4.5], [7, -3.4]], w: 0.52, knee: 48, lean: [[0, 9], [2, 6], [4, 9], [6, 13]], look: 0, sh: 20, hips: 12, down: 2 },
    beats: [{ t: 0, id: "plan", still: 0.4 }, { t: 1, id: "toe", still: 2 }, { t: 5, id: "heel", still: 6 }],
    mistakes: { sideways: { dur: 6, loop: false, keys: { psi: [[0, 0], [1.4, -20], [2.6, -58], [6, -60]], go: 0, phi: [[0, 0], [2, 0], [2.6, 5]], v: [[0, 330], [2.6, 290], [2.9, 160], [3.4, 40], [4, 0]], look: -20, knee: 24 }, hand: [{ from: 2.6, hold: true, keys: FALLS.front(2.6) }], alert: [{ t: 2.6, at: ["foot"] }] } } };
  /* ── the same two turns on other kinds of snow ──
     `snow` tells the picture what the hill is made of (see snow.js). Things on the hill that the ride has to meet stand
     where the path is at a given second, `a` and `c` centimetres further down and across, so every loop meets them again:
       ice     [{t, a, c, ra, rc}]     patches, with their half lengths down and across the hill
       heaps   [{t, a, c, r, h}]       heaps of wet snow, with their radius and height */
  const later = (keys, d) => keys.map(([t, v]) => [t + d, v]), slower = (keys, k) => keys.map(([t, v]) => [t * k, v]);

  /* ice: the first seconds go straight on across a patch on a quiet heel edge, then the pair of turns as on groomed snow */
  const ICE_AT = 3.2, afterIce = (keys, first) => [...first, ...later(keys.filter(([t]) => t >= 0.8), ICE_AT)];
  SCENES.snow_ice = {
    snow: "ice", slope: 9, dur: 11.2, loop: true, cam: [72, 30], thumb: 1.8,
    ice: [{ t: 1.1, a: 104, c: -40, ra: 138, rc: 112 }, { t: 1.1, a: -96, c: 236, ra: 44, rc: 58 }, { t: 7.2, a: 40, c: 250, ra: 60, rc: 46 }, { t: 10, a: 60, c: -250, ra: 48, rc: 60 }],
    keys: {
      psi: afterIce(LINK.psi, [[0, -69], [0.45, -75], [1, -67.5], [2.8, -67], [3.7, -74]]), go: afterIce(LINK.go, [[0, -52], [1.1, -47], [1.85, -14], [2.6, -44], [3.7, -56]]),
      v: [[0, 200], [0.7, 172], [1.1, 178], [2.1, 200], [2.8, 188], [3.7, 150], ...later(LINK.v.slice(1), ICE_AT)],
      /* slower on a set edge before the ice, nothing more on it, and the edge again behind it */
      phi: [[0, -22], [0.4, -25], [0.95, -12], [1.2, -9], [2.6, -9], [2.9, -10], [3.7, -19], [4.05, -10], ...later(LINK.phi.slice(3), ICE_AT)],
      w: [[0, 0.5], [3.7, 0.5], ...later(LINK.w.slice(1), ICE_AT)],
      knee: [[0, 84], [0.8, 84], [2.8, 84], [3.7, 80], ...later(LINK_BODY.knee.slice(1), ICE_AT)], lean: [[0, 17], [3.7, 17], ...later(LINK_BODY.lean.slice(1), ICE_AT)],
      look: [[0, -52], [3.4, -56], ...later(LINK_BODY.look.slice(1), ICE_AT)], sh: [[0, 12], [3.4, 12], ...later(LINK_BODY.sh.slice(1), ICE_AT)], hips: 10, down: 4,
    },
    beats: [{ t: 0, id: "see", still: 0.5 }, { t: 1.1, id: "quiet", still: 1.8 }, { t: 2.8, id: "grip", still: 3.6 }, { t: 3.9, id: "turn", still: 6.1 }],
    mistakes: {
      edge: { dur: 5.4, loop: false,
        keys: { psi: [[0, -64], [1, -66], [1.3, -67], [1.9, -86]], go: [[0, -44], [1.1, -45], [1.75, -12], [2.4, -3]], v: [[0, 175], [1.1, 185], [1.8, 235], [2.4, 210], [3.2, 70], [4, 0]],
          phi: [[0, -20], [0.9, -11], [1.25, -9], [1.6, -30], [1.9, -34]], w: 0.5, knee: [[0, 82], [1.2, 74], [1.6, 44]], lean: 17, look: [[0, -52], [2, -30]], sh: 12 },
        hand: [{ from: 1.7, hold: true, keys: FALLS.back(1.7) }], alert: [{ t: 1.6, at: ["foot"] }] },
    },
  };

  /* slush: the same pair of turns, rounder and slower, over heaps. Under each heap the board comes up by its height and the
     knees fold by as much, so the hips and the head stay level. */
  const BUMPS = [1, 2.1, 3.1, 4.2, 5.4, 6.6, 7.6, 8.6], BUMP = 5, HEAVY = 9;
  const bumpAt = (t) => BUMP * Math.max(0, ...BUMPS.map((b) => (Math.abs(t - b) < 0.36 ? Math.cos(((t - b) / 0.36) * 90 * deg) ** 2 : 0)));
  const every = (f, T, dt = 0.1) => [...Array(Math.round(T / dt))].map((_, i) => [i * dt, f(i * dt)]);
  const foldFor = (long) => Math.acos((long * long - D.thigh ** 2 - D.shank ** 2) / (2 * D.thigh * D.shank)) / deg;
  const SLUSH_KNEE = track([[0, 88], [1.4, 60], [3.4, 74], [4.5, 76], [5.9, 60], [8.1, 88]], HEAVY, true);
  SCENES.snow_slush = {
    snow: "slush", slope: 9, dur: HEAVY, loop: true, cam: [90, 30], thumb: 3.4,
    heaps: BUMPS.map((t) => ({ t, a: 0, c: 0, r: 21, h: BUMP })),
    keys: {
      psi: [[0, -78], [0.9, -66], [2.25, 0], [3.6, 64], [4.5, 78], [5.4, 66], [6.75, 0], [8.1, -64]], go: [[0, -58], [0.9, -62], [2.25, -14], [3.6, 36], [4.5, 58], [5.4, 62], [6.75, 14], [8.1, -36]],
      v: [[0, 120], [2.25, 195], [3.6, 168], [4.5, 120], [6.75, 195], [8.1, 168]], phi: [[0, -20], [0.7, -13], [1.4, 0], [2.25, 2], [2.7, 8], [3.6, 18], [4.5, 20], [5.2, 13], [5.9, 0], [6.75, -2], [7.2, -8], [8.1, -18]],
      w: [[0, 0.5], [1.5, 0.56], [3, 0.52], [4.5, 0.5], [6, 0.56], [7.5, 0.52]], bump: every(bumpAt, HEAVY), knee: every((t) => foldFor(legFor(SLUSH_KNEE(t)) - bumpAt(t)), HEAVY),
      lean: slower(LINK_BODY.lean, HEAVY / 8), look: slower(LINK_BODY.look, HEAVY / 8), sh: slower(LINK_BODY.sh, HEAVY / 8), hips: 10, down: 4,
    },
    beats: [{ t: 0, id: "bend", still: 0.5 }, { t: 1.4, id: "round", still: 2.6 }, { t: 3.6, id: "bumps", still: 4.2 }, { t: 5.4, id: "speed", still: 6.9 }],
    mistakes: {
      slow: { dur: 5, loop: false, heaps: [{ t: 1.95, a: 24, c: -4, r: 34, h: 9 }],
        keys: { psi: [[0, -78], [1, -70], [1.45, -58], [1.85, -88]], go: [[0, -58], [1, -52], [1.5, -34], [1.9, -8]], v: [[0, 105], [1, 92], [1.5, 84], [1.75, 34], [1.95, 0], [5, 0]],
          phi: [[0, -20], [1, -12], [1.5, -8], [1.8, -20]], bump: 0, knee: [[0, 60], [1.4, 34]], w: 0.5, lean: 15, look: [[0, -46], [1.8, -14]], sh: 10 },
        hand: [{ from: 1.8, hold: true, keys: FALLS.front(1.8) }], alert: [{ t: 1.8, at: ["foot"] }] },
    },
  };

  /* fresh snow: the same pair of turns, slower to come round, faster along, flatter on the edge, the nose a touch up */
  const SOFT = 1.2;
  SCENES.snow_fresh = {
    snow: "fresh", slope: 9, dur: 8 * SOFT, loop: true, cam: [90, 30], thumb: 3.4, sides: [-490, 300],
    keys: {
      psi: slower(LINK.psi, SOFT).map(([t, x]) => [t, x * 0.86]), go: slower(LINK.go, SOFT).map(([t, x]) => [t, x * 0.86]), v: [[0, 235], [2.4, 320], [3.84, 300], [4.8, 235], [7.2, 320], [8.64, 300]],
      phi: slower(LINK.phi, SOFT).map(([t, x]) => [t, x * 0.76]), th: 2.2, w: [[0, 0.46], [1.7, 0.5], [3.4, 0.47], [4.8, 0.46], [6.5, 0.5], [8.2, 0.47]],
      knee: [[0, 68], [1.5, 54], [3.6, 62], [4.8, 63], [6.2, 54], [8.6, 68]], lean: slower(LINK_BODY.lean, SOFT), look: slower(LINK_BODY.look, SOFT), sh: slower(LINK_BODY.sh, SOFT), hips: 10, down: 4,
    },
    beats: [{ t: 0, id: "sink", still: 0.4 }, { t: 1.5, id: "even", still: 2.4 }, { t: 3.6, id: "calm", still: 4.4 }, { t: 6, id: "speed", still: 7.4 }],
    mistakes: {
      front: { dur: 5, loop: false,
        keys: { psi: [[0, -55], [1, -44], [2, -16], [2.5, -12]], go: [[0, -34], [1, -38], [2, -16], [2.5, -12]], v: [[0, 235], [1.5, 290], [1.9, 250], [2.15, 90], [2.45, 0], [5, 0]], phi: [[0, -16], [0.8, -9], [1.5, -3], [2, 2]],
          th: [[0, 0], [1, -1], [1.9, -7]], w: [[0, 0.6], [1, 0.84], [2, 0.92]], side: [[0, 4], [1, 20], [2, 26]], knee: [[0, 60], [2, 42]], look: [[0, -40], [2, -14]], sh: [[0, 14], [2, 34]], lean: 10 },
        hand: [{ from: 1.95, hold: true, keys: FALLS.nose(1.95) }], alert: [{ t: 1.95, at: ["foot"] }] },
    },
  };
  /* ── one foot in: skating, gliding, and the lifts ──
     The rear boot is out of its binding. While it pushes it stands still on the snow and the board runs past it; while it
     rests it sits on the board, against the rear binding. */
  const STEEL = "#c9ccd8";
  const PAD = -13;                                   /* where the free foot rests on the board, from its middle toward the nose */
  const onPad = (b, q = 1) => { const d = norm(add(b.t, mul(b.f, 0.1))); const ankle = add(b.at(PAD, q, BOARD.thick + BOOT.ankle), mul(d, -BOOT.back)); return { ankle, toe: add(ankle, add(mul(d, 16), mul(b.n, -6.5))), heel: add(ankle, add(mul(d, -7), mul(b.n, -6.5))), d, n: b.n, on: false }; };
  /* a push: the foot lands beside the front binding, stays put while the board travels `len`, then swings back up */
  const pushFoot = (pushes, side = 1) => (t, b, sl, o) => {
    const p = pushes.find((x) => t >= x.t - 0.45 && t < x.t + x.d + 0.45), rest = onPad(b); if (!p) return rest;
    const from = p.from ?? 9, to = from - p.len, u = (t - p.t) / p.d, q = side * 24, d = norm(add(b.f, mul(b.t, 0.55 * side)));
    const spot = (s, h) => bootFree(sl, add(add(b.at(s, 0, 0), mul(b.t0, q)), mul(sl.N, 8 + h - sl.high(add(b.at(s, 0, 0), mul(b.t0, q))))), d);
    const blend = (A, B, k) => { const lvv = (x, y) => lv(x, y, k); return { ankle: lvv(A.ankle, B.ankle), toe: lvv(A.toe, B.toe), heel: lvv(A.heel, B.heel), d: norm(lvv(A.d, B.d)), n: norm(lvv(A.n, B.n)), on: false }; };
    if (u < 0) { const k = ease(clamp01(1 + (t - p.t) / 0.45)); return blend(rest, spot(from, 9 * Math.sin(Math.PI * k)), k); }
    if (u <= 1) return spot(lerp(from, to, u), 0);
    const k = ease(clamp01((t - p.t - p.d) / 0.45)); return blend(spot(to, 9 * Math.sin(Math.PI * k)), rest, k);
  };
  const PUSHES = [{ t: 0.7, d: 0.5, len: 44 }, { t: 2, d: 0.42, len: 48 }, { t: 3.2, d: 0.38, len: 50 }];
  /* a foot dragged as a brake: half on the board, its toes over the edge in the snow */
  const dragFoot = (from, base) => (t, b, sl, o) => { const k = ease(clamp01((t - from) / 0.6)); if (!k) return base(t, b, sl, o); const p = onPad(b, 1 + 9 * k), tip = mul(b.n, -4.5 * k); return { ...p, toe: add(p.toe, tip) }; };
  const SKATER = { psi: 0, go: 0, phi: 0, lean: 13, look: 0, down: 4, sh: 34, hips: 26 };
  SCENES.skate = {
    corner: null, named: true, slope: 0, dur: 7.5, loop: false, cam: [36, 14], thumb: 0.95, wide: 220,
    keys: { ...SKATER, v: [[0, 0], [0.7, 12], [1.2, 88], [2, 74], [2.42, 114], [3.2, 98], [3.6, 132], [5.2, 110], [6.4, 20], [6.8, 0], [7.5, 0]], w: [[0, 0.62], [0.5, 0.86], [3.7, 0.84], [4.3, 0.6], [7.5, 0.56]], knee: [[0, 40], [0.7, 54], [1.3, 42], [2, 54], [2.5, 42], [3.2, 54], [4.2, 46], [6, 56], [7.5, 40]] },
    rear: dragFoot(5.3, pushFoot(PUSHES)),
    beats: [{ t: 0, id: "over", still: 0.4 }, { t: 0.6, id: "push", still: 1 }, { t: 3.9, id: "glide", still: 4.7 }, { t: 5.3, id: "drag", still: 6 }],
    /* a stride as on a kick scooter: the foot goes far ahead and far back, the weight stays on it, the nose swings about */
    mistakes: { reach: { keys: { w: [[0, 0.5], [0.5, 0.36], [4.4, 0.36], [7.5, 0.5]], side: [[0, 0], [0.6, -12], [4.4, -12], [5.4, 0]], phi: 0, psi: [[0, 0], [1.1, 16], [1.9, -6], [2.5, 18], [3.2, -8], [3.9, 17], [5, 4], [7.5, 0]],
      v: [[0, 0], [0.7, 40], [1.4, 145], [2.05, 60], [2.8, 150], [3.45, 62], [4.2, 150], [5.6, 60], [6.4, 0], [7.5, 0]], knee: [[0, 40], [0.7, 62], [1.4, 40], [2.05, 62], [2.8, 40], [3.45, 62], [4.2, 42], [7.5, 40]], sh: 10, hips: 8, down: 34 }, rear: dragFoot(5.6, pushFoot([{ t: 0.7, d: 0.7, len: 66, from: 33 }, { t: 2.05, d: 0.75, len: 78, from: 36 }, { t: 3.45, d: 0.75, len: 78, from: 36 }])) } },
  };
  SCENES.straight = {
    named: true, slope: 5, dur: 8, loop: false, cam: [48, 14], thumb: 2.4, wide: 210,
    /* braking pushes the body back a little: the trunk stays upright against it */
    keys: { ...SKATER, sh: 22, hips: 14, v: [[0, 0], [0.8, 30], [3.4, 215], [4.2, 220], [6.5, 40], [7.1, 0], [8, 0]], w: [[0, 0.56], [3.6, 0.54], [7, 0.55]], knee: [[0, 40], [1, 54], [4, 54], [5.2, 64], [7.6, 44]], lean: 12, side: [[0, 0], [4, 0], [4.7, 12], [6.6, 12], [7.2, 0]] },
    rear: dragFoot(4.1, (t, b) => onPad(b)),
    beats: [{ t: 0, id: "point", still: 0.4 }, { t: 1, id: "glide", still: 2.8 }, { t: 4.1, id: "drag", still: 5.4 }, { t: 7, id: "stop", still: 7.6 }],
    mistakes: { back: { keys: { w: 0.18, side: -24, lean: 2, knee: 34, th: [[0, 0], [2, 5], [7, 5]], v: [[0, 0], [0.8, 30], [3.4, 270], [7, 420]], sh: 6 }, rear: (t, b) => onPad(b) }, waist: { keys: { lean: 50, knee: 14, down: 58, chin: 34 } } },
  };

  /* ── the lifts ── */
  /* a thing drawn with the scene: a straight tube, a flat panel */
  const tube = (a, b, w, fill) => rod(a, b, w, fill);
  const slab = (c, ax, ay, az, fill, op = 1) => solid([0, 1, 2, 3, 4, 5, 6, 7].map((i) => add(c, add(add(mul(ax, i & 4 ? 1 : -1), mul(ay, i & 2 ? 1 : -1)), mul(az, i & 1 ? 1 : -1)))), BOX_FACES, fill, op);
  /* T-bar: the rope hangs from a cable above, the bar lies behind the front thigh and across to the empty side */
  /* it comes from behind while one stands and looks at it, pulls, and at the top is drawn out to the side and let go */
  const TB = { come: 0.3, held: 1.9, out: 6.9, free: 7.7 };
  const between = (a, b, t) => ease(clamp01((t - a) / (b - a)));
  const ARM = { free: { out: 24, fwd: 18, down: 27 }, hold: { out: 6, fwd: 21, down: 16 }, away: { out: 4, fwd: 46, down: 26 } }, blend = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, lerp(a[n], b[n], k)]));
  SCENES.tbar = {
    slope: 8, dur: 10, loop: false, cam: [150, 18], sideYaw: 180, thumb: 3, wide: 220, noWeight: false,
    keys: { psi: [[0, 180], [8, 180], [10, 198]], go: [[0, 180], [8, 180], [10, 196]], v: [[0, 0], [2.3, 0], [3.4, 170], [4, 190], [7.6, 190], [10, 90]], phi: 0, w: [[0, 0.52], [3, 0.58], [6, 0.55]], knee: [[0, 30], [2, 44], [3, 52], [5, 42], [6.8, 50], [10, 44]], lean: 9,
      look: [[0, -12], [1.5, -12], [2.4, -176], [10, -180]], down: 2, sh: [[0, -2], [1.5, -2], [2.4, 34], [10, 34]], hips: [[0, 6], [1.5, 6], [2.4, 22], [10, 22]], offN: -3 },
    arms: (t) => ({ front: blend(blend(ARM.free, ARM.hold, between(1.2, TB.held, t)), blend(ARM.away, ARM.free, between(TB.free + 0.2, 9, t)), between(TB.out, TB.free - 0.1, t)), rear: { out: 22, fwd: 16, down: 30 } }), rear: (t, b) => onPad(b),
    props: (S) => { const { P, t } = S, f = S.b.f0, side = S.b.t0, Y = V(0, 1, 0), g = lv(P.L.hip, P.L.knee, 0.18), near = between(TB.come, TB.held, t), out = between(TB.out, TB.free, t), gone = clamp01((t - TB.free) / 1.5) ** 1.5;
      if (gone >= 1) return [];
      const shift = add(add(mul(f, -170 * (1 - near) + 330 * gone), mul(side, 16 * (1 - near) + 44 * out)), mul(Y, 26 * (1 - near) + 90 * gone)), at = add(add(add(g, mul(f, -9)), mul(side, 2)), shift);
      const loose = add(at, add(mul(f, 26), mul(Y, 44))), grip = lv(loose, add(P.L.hand, mul(f, -1)), t < TB.free ? between(1.5, TB.held, t) : 1 - clamp01((t - TB.free) / 0.12)), up = add(grip, add(mul(f, 150), mul(Y, 190)));
      return [tube(add(at, mul(side, -26)), add(at, mul(side, 62)), 6, "#e8455e"), tube(at, grip, 4.4, STEEL), tube(grip, up, 2.2, STEEL)]; },
    beats: [{ t: 0, id: "stand", still: 1.7 }, { t: 2.4, id: "pull", still: 4.6 }, { t: 6.2, id: "track", still: 7.5 }],
    mistakes: { sit: { dur: 6.5, begin: 2.4, keys: { knee: [[0, 30], [2.4, 50], [3.8, 94], [6.5, 98]], lean: [[0, 9], [2.4, 9], [3.8, 28]], offN: [[0, -3], [2.4, -3], [3.8, -16]], w: [[0, 0.52], [2.4, 0.5], [3.8, 0.28]], down: 14 } } },
  };
  /* chairlift: waiting at the line, sitting down, riding up, gliding off. The ground falls away under the chair and comes
     back as a ramp; the picture follows the chair. */
  const CH = { board: 2.2, sit: 3.1, up: 4.6, ramp: 8.4, stand: 9.2, off: 10 }, SEAT = 44;
  const chairHigh = track([[0, 0], [CH.sit, 0], [CH.up, 40], [6.4, 60], [CH.ramp - 0.4, 22], [CH.stand, 4], [CH.off + 0.6, 0], [13, 0]], 13, false);
  const chairRun = track([[0, -330], [CH.board, -70], [CH.sit, 0], [CH.stand, 0], [CH.off, -34], [11.4, -190], [13, -330]], 13, false);
  const seated = (h, more = {}) => ({ board: { p: 0, q: 0, h, turn: 0, phi: 0, th: 0 }, pel: [-4, -24, h + 53], sc: [-1, -27, h + 105], head: [1, -25, h + 124], hF: [24, 2, h + 72], hR: [20, -46, h + 66], eF: [-0.5, 0.4, -1], eR: [-0.5, -0.4, -1], kF: [0.3, 1, 0.9], kR: [0.3, 1, 0.9], gz: [0.1, 1, -0.1], ...more });
  SCENES.chair = {
    hide: ["mass"], slope: 0, dur: 12.5, loop: false, plain: false, noWeight: true, cam: [32, 14], thumb: 6, tall: 262, wide: 250, eye: 96, lineAt: 0,
    keys: { ...SKATER, sh: 26, hips: 18, v: [[0, 0], [0.6, 60], [1.4, 40], [1.9, 0], [2.6, 0], [CH.sit, 120], [CH.stand, 130], [CH.off, 150], [11.6, 90], [12.5, 30]], w: 0.6, knee: [[0, 44], [10, 52], [12.5, 44]], look: [[0, 0], [1.6, 0], [2, -150], [2.7, -150], [3.2, 0]], lean: 12 },
    rear: pushFoot([{ t: 0.5, d: 0.5, len: 30 }]),
    hand: [{ from: 2.5, keys: [
      { t: 2.95, ...seated(0, { board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0 }, pel: [-4, -30, 54], sc: [2, -18, 104], head: [6, -14, 122] }) }, { t: CH.sit + 0.4, ...seated(6) }, { t: CH.up, ...seated(40, { board: { p: 0, q: 0, h: 40, turn: 0, phi: 3, th: 4 } }) },
      { t: 6.4, ...seated(60, { board: { p: 0, q: 0, h: 60, turn: 0, phi: 3, th: 4 } }) }, { t: CH.ramp - 0.4, ...seated(22, { board: { p: 0, q: 0, h: 22, turn: 0, phi: 0, th: 9 }, hF: [20, 6, 90], hR: [14, -44, 74] }) }, { t: CH.stand, ...seated(1, { board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0 }, pel: [-4, -22, 55], sc: [2, -10, 105], head: [5, -5, 123], hF: [24, 20, 76], hR: [10, -48, 58] }) }, { t: CH.off + 0.4, ride: 1 }] }],
    props: (S, run) => { const t = S.t, h = chairHigh(Math.min(t, 12.4)), rel = chairRun(Math.min(t, 12.4)), o = add(run.sl.at(S.o.a, 0), V(rel - 20, 0, 0)), y = SEAT + h, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), at = (x, yy, z) => add(o, V(x, y + yy, z));
      const down = clamp01(Math.min((t - 3.7) / 0.7, (7.9 - t) / 0.6)), bar = (z) => { const w = lerp(118, 12, ease(clamp01(down))) * deg; return at(-14 + 46 * Math.cos(w), 26 + 34 * Math.sin(w) * 1, z); };
      return [slab(at(-4, -3, 14), mul(X, 21), mul(Y, 3), mul(Z, 56), SNOW.heel, 1), slab(at(-27, 24, 14), mul(X, 3), mul(Y, 22), mul(Z, 56), SNOW.heel, 1), tube(at(-30, 40, -44), at(-30, 120, -8), 5, STEEL), tube(at(-30, 40, 72), at(-30, 120, 36), 5, STEEL), tube(at(-30, 120, -8), at(-30, 120, 36), 5, STEEL), tube(at(-30, 120, 14), at(-30, 210, 14), 5, STEEL), ...(t > 3.4 && t < 8.6 ? [tube(bar(-40), bar(68), 4.4, ORG)] : [])]; },
    beats: [{ t: 0, id: "line", still: 1.2 }, { t: 1.7, id: "look", still: 2.3 }, { t: 2.7, id: "sit", still: 3.3 }, { t: 4.2, id: "ride", still: 6 }, { t: 7.6, id: "tips", still: 8.2 }, { t: 9, id: "off", still: 11 }],
    mistakes: {},
  };
  /* ── a run: one lesson's animation, right or with one of its mistakes ──
     A scene gives values over time (see scenes.js); this turns them into a path, a posture and a picture of any moment.
       slope      degrees            dur, loop     seconds; a loop goes on from where it ended, further down the hill
       psi        where the nose points      go    which way the rider moves      v    how fast, cm/s
       phi        the edge: + toe, − heel    and everything ride() takes (w, knee, lean, look, …)
       hand       stretches posed by hand: [{from, keys: [{t, …}]}]. The first key is the riding pose at that moment unless
                  the stretch is `fresh`; a key {t, ride: 1} goes back to riding
       glance     seconds in which the rider looks round, shoulders and all: no measure of the posture (tests/snow_rules.mjs)
       snow       what the hill is made of when it is not groomed: "ice", "slush" or "fresh" (see snow.js, types.js)
       corner     what the little window shows: the map from above when left out, "feet" (feetSvg in draw.js), or null
       named      the nose of the board has its name beside it      tailFirst   the tail leads: the front foot is the other one
       rear(t, b, sl, o)   the rear boot when it is out of its binding
     A mistake replaces some of the values and may add its own stretches. */
  const HZ = 60, TRAIL_HZ = 12;
  const RIDE = ["w", "knee", "lean", "side", "hips", "sh", "look", "down", "chin", "offT", "offN"];
  const BASE = { psi: 0, go: 0, v: 0, phi: 0, th: 0, lift: 0 };
  function makeRun(scene, wrong = null) {
    const x = { ...scene, ...(wrong || {}), keys: { ...scene.keys, ...((wrong && wrong.keys) || {}) } }, sl = slope(x.slope), T = x.dur, loop = !!x.loop;
    const ch = {};
    for (const [k, v] of Object.entries({ ...BASE, ...x.keys })) ch[k] = track(v, T, loop);
    const arms = x.arms || null, N = Math.round(T * HZ), pa = [0], pc = [0];
    for (let i = 0; i < N; i++) { const t = (i + 0.5) / HZ, v = ch.v(t), g = ch.go(t) * deg; pa.push(pa[i] + (v * Math.cos(g)) / HZ); pc.push(pc[i] + (v * Math.sin(g)) / HZ); }
    const da = pa[N], dc = pc[N];
    const where = (t) => { const n = loop ? Math.floor(t / T) : 0, u = clamp01((t - n * T) / T) * N, i = Math.min(N - 1, Math.floor(u)), f = u - i; return [n * da + lerp(pa[i], pa[i + 1], f), n * dc + lerp(pc[i], pc[i + 1], f)]; };
    const vel = (t) => { const v = ch.v(t), g = ch.go(t) * deg; return [v * Math.cos(g), v * Math.sin(g)]; };
    const clip = (t) => (loop ? t : Math.min(T, Math.max(0, t)));
    /* how hard and which way the snow pushes: against gravity, and into the bend of the path */
    function pushAt(t) {
      const h = 0.14, p = vel(clip(t + h)), q = vel(clip(t - h)), s = clip(t + h) - clip(t - h) || 1;
      return add(V(0, G, 0), add(mul(sl.A, (p[0] - q[0]) / s), mul(sl.Z, (p[1] - q[1]) / s)));
    }
    const values = (t) => { const [a, c] = where(t), o = { a, c, t }; for (const k in ch) o[k] = ch[k](t); o.off = [o.offT || 0, o.offN || 0]; if (arms) o.arms = typeof arms === "function" ? arms(t) : arms; return o; };
    function riding(t) {
      const o = values(t), b = boardAt(sl, o), boots = x.rear ? { R: x.rear(t, b, sl, o) } : {};
      return { o, b, P: ride(sl, b, pushAt(t), o, boots), boots };
    }
    const hand = (x.hand || []).map((h) => {
      const keys = h.keys.map((k) => { if (!k.ride) return k; const r = riding(k.t); return { ...keyOf(sl, r.o, r.P, r.b), t: k.t }; });
      if (!h.fresh) { const r = riding(h.from); keys.unshift({ ...keyOf(sl, r.o, r.P, r.b), t: h.from }); }
      return { fresh: h.fresh, from: h.from, to: keys[keys.length - 1].t, pose: poseKeys(keys), hold: h.hold };
    });
    function at(t) {
      t = clip(t);
      const u = loop ? ((t % T) + T) % T : t, h = hand.find((q) => u >= q.from && (u < q.to || q.hold));
      const r = riding(t);
      if (h) {
        const o = { ...values(t), rear: x.rear && ((b) => x.rear(t, b, sl, r.o)) }, q = posed(sl, o, h.pose(Math.min(u, h.to)));
        const phi = q.b.phi, free = phi === 0 || q.b.spun || h.pose(Math.min(u, h.to)).board.h > 2;
        q.P.foot = q.b.at(0, Math.sign(phi) * BOARD.waist, 0);
        return { t, u, sl, o, b: q.b, P: q.P, by: "hand", edge: free ? 0 : Math.abs(phi) < 3 ? 0 : Math.sign(phi), speed: o.v };
      }
      return { t, u, sl, o: r.o, b: r.b, P: r.P, by: "ride", edge: Math.abs(r.o.phi) < 3 ? 0 : Math.sign(r.o.phi), speed: r.o.v };
    }
    /* the board alone, cheap enough to ask for hundreds of moments: the track and the spray need it */
    const boardOnly = (t) => { const o = values(clip(t)), u = loop ? ((o.t % T) + T) % T : o.t, h = hand.find((q) => u >= q.from && (u < q.to || q.hold));
      if (!h) return { b: boardAt(sl, o), o, off: (o.lift || 0) > 2 };
      const k = h.pose(Math.min(u, h.to)).board; return { b: boardIn(sl, o, k), o, off: k.h > 2 || !!k.spin }; };
    /* the board's print on the snow, sampled once over the whole run: the stretch of edge that touches, tail to nose */
    const nTr = Math.round(T * TRAIL_HZ), prints = [...Array(nTr + 1)].map((_, i) => {
      const { b, o, off } = boardOnly((i / nTr) * T * (loop ? 0.999999 : 1)), g = Math.abs(o.phi) < 3 ? 0 : Math.sign(b.phi), q = g * BOARD.waist, lay = (p) => sub(p, mul(sl.N, sl.high(p)));
      return { g, off, tail: lay(b.at(-BOARD.eff, q)), nose: lay(b.at(BOARD.eff, q)), mid: lay(b.at(0, q)) };
    });
    const step = add(mul(sl.A, da), mul(sl.Z, dc));
    const print = (i) => { if (!loop) return prints[Math.min(nTr, Math.max(0, i))]; const n = Math.floor(i / nTr), p = prints[i - n * nTr], d = mul(step, n); return n ? { ...p, tail: add(p.tail, d), nose: add(p.nose, d), mid: add(p.mid, d) } : p; };
    /* where the picture looks: the rider's place, evened out over a second or so; in a fall it goes along with the hips */
    const lead = (u) => { const h = hand.find((q) => u >= q.from && (u < q.to || q.hold)); if (!h) return V(0, 0, 0); const o = values(u), k = h.pose(Math.min(u, h.to)), f0 = sl.dir(o.psi), w = Math.min(1, (u - h.from) * 2.4, h.hold ? 1 : (h.to - u) * 2.4 + (x.hand.length && h.fresh ? 1 : 0));
      return mul(add(mul(cross(f0, sl.N), k.pel[0]), mul(f0, k.pel[1])), 0.85 * Math.max(0, h.fresh && h.from === 0 ? Math.min(1, (h.to - u) * 2.4) : w)); };
    const eye = (t) => { let a = 0, c = 0, d = V(0, 0, 0); for (let i = -3; i <= 3; i++) { const s = clip(t + i * 0.22), q = where(s); a += q[0] / 7; c += q[1] / 7; if (hand.length) d = add(d, mul(lead(loop ? ((s % T) + T) % T : s), 1 / 7)); } return add(sl.at(a, c, x.eye || 74), d); };
    return { x, sl, T, loop, at, where, print, eye, boardOnly, nTr, vel, values, hand };
  }
  /* ── the picture ── */
  const EDGE = (g) => (g > 0 ? SNOW.toe : SNOW.heel);
  /* a goofy rider is the regular one in a mirror that stands along the fall line: only the camera is told */
  const mirrored = (cam) => ({ ...cam, R: mz(cam.R), U: mz(cam.U), C: mz(cam.C), H: mz(cam.H), p: (v) => cam.p(mz(v)), d: (v) => cam.d(mz(v)), flip: true });
  const halo = (x, y, text, size, fill = SNOW.deep, anchor = "middle") => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="800" fill="${fill}" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke" font-family="Bricolage Grotesque, Noto Sans SC, sans-serif">${text}</text>`;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* the board: a base, a top sheet a finger above it, turned-up ends, a dark nose so it is plain which end leads */
  const RIM = (() => { const s = []; for (let i = 0; i <= 26; i++) s.push(lerp(-BOARD.half, BOARD.half, i / 26)); return s; })();
  function boardPart(b) {
    const ring = (h, from = -99) => [...RIM.filter((s) => s >= from).map((s) => b.at(s, halfWidth(s), rocker(s) + h)), ...RIM.filter((s) => s >= from).reverse().map((s) => b.at(s, -halfWidth(s), rocker(s) + h))];
    const x = BOARD.half, y = BOARD.tip, pts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => b.at(i & 4 ? x : -x, i & 1 ? y : -y, i & 2 ? BOARD.thick : 0));
    const planes = [[b.n, pts[2]], [mul(b.n, -1), pts[0]], [b.f, pts[4]], [mul(b.f, -1), pts[0]], [b.t, pts[1]], [mul(b.t, -1), pts[0]]].map(([n, p]) => ({ n, k: dot(n, p) }));
    return { z: 0, pts, planes, draw(cam) {
      const up = dot(b.n, cam.C) > 0, pr = (h, from) => path2(ring(h, from).map(cam.p)), face = up ? BOARD.thick : 0, back = up ? 0 : BOARD.thick;
      const strip = path2([[-44, 4.5], [44, 4.5], [44, -4.5], [-44, -4.5]].map(([s, q]) => cam.p(b.at(s, q, face))));
      return `<path d="${pr(back)}" fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${pr(face)}" fill="${up ? LIME : LEG}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`
        + `<path d="${pr(face, 47)}" fill="${up ? INK : LIME}"/>` + (up ? `<path d="${strip}" fill="#fff" opacity=".55"/>` : "");
    } };
  }
  /* a binding: base plate, high back behind the calf, a strap over the instep. It stays on the board when the boot is out. */
  function bindingParts(b, sg, boot) {
    const beta = (sg > 0 ? BOARD.front : BOARD.rear) * deg, d = add(mul(b.t, Math.cos(beta)), mul(b.f, Math.sin(beta))), side = cross(d, b.n);
    const at = (x, y, z) => add(b.at(sg * BOARD.foot, 0, BOARD.thick), add(add(mul(d, x), mul(side, y)), mul(b.n, z)));
    const plate = { z: 0.4, caps: [[at(-9, 0, 1), at(8, 0, 1), 6]], draw: (cam) => `<path d="${path2([at(-11, -6, 1), at(9, -5.5, 1), at(9, 5.5, 1), at(-11, 6, 1)].map(cam.p))}" fill="#6d6790" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` };
    const tilt = boot && boot.on ? 0.18 : 0.75, hb = [[-13, -5.5, 1], [-13 - tilt * 6, -5, 14], [-11 - tilt * 13, -3, 24], [-11 - tilt * 13, 3, 24], [-13 - tilt * 6, 5, 14], [-13, 5.5, 1]].map((q) => at(...q));
    const high = { z: 0.6, caps: [[at(-13, 0, 3), at(-11 - tilt * 11, 0, 21), 4.5]], draw: (cam) => `<path d="${path2(hb.map(cam.p))}" fill="#8f88b8" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` };
    if (!boot || !boot.on) return [plate, high];
    const strap = (x, z) => ({ z: 1.35, over: (sg > 0 ? "L" : "R") + ".boot", caps: [[at(x, -4, z), at(x, 4, z), 2]], draw: (cam) => line2([at(x, -6, 3), at(x - 1, -4.6, z), at(x - 1, 4.6, z), at(x, 6, 3)].map(cam.p), INK, 4.6) + line2([at(x, -5.6, 4), at(x - 1, -4.6, z), at(x - 1, 4.6, z), at(x, 5.6, 4)].map(cam.p), SNOW.ice, 2.2) });
    return [plate, high, strap(8, 8.5), strap(-1, 14.5)];
  }

  /* ── the hill ── */
  /* a slice of the piste that travels with the rider: [up, down, side], centimetres from where the picture looks */
  const PATCH = { up: 250, down: 300, side: 320, deep: 30 };
  function hillSvg(cam, run, eye, more) {
    const sl = run.sl, a0 = dot(eye, sl.A), c0 = eye.z, p = { ...PATCH, ...(run.x.patch || {}) }, up = deepOf(run), K = KIND[run.x.snow] || SNOW, S = (a, c, h = 0) => cam.p(sl.at(a, c, h + up));
    const [a1, a2, c1, c2] = [a0 - p.up, a0 + p.down, c0 - p.side, c0 + p.side], down = V(0, -p.deep, 0), drop = (a, c) => cam.p(add(sl.at(a, c), down));
    let s = "";
    const wall = (n, A, B, fill) => { if (dot(n, cam.C) > 1e-3) s += `<path d="${path2([S(...A), S(...B), drop(...B), drop(...A)])}" class="h-${fill === (K.side || SNOW.side) ? "side" : "flank"}" fill="${fill}" stroke="${SNOW.deep}" stroke-width="2" stroke-linejoin="round"/>`; };
    wall(V(1, 0, 0), [a2, c1], [a2, c2], K.side || SNOW.side); wall(V(-1, 0, 0), [a1, c1], [a1, c2], K.side || SNOW.side); wall(V(0, 0, 1), [a1, c2], [a2, c2], K.side2 || SNOW.side2); wall(V(0, 0, -1), [a1, c1], [a2, c1], K.side2 || SNOW.side2);
    s += `<path d="${path2([S(a1, c1), S(a2, c1), S(a2, c2), S(a1, c2)])}" class="h-top h-${run.x.snow || "groomed"}" fill="${K.top}" stroke="${SNOW.deep}" stroke-width="2.2" stroke-linejoin="round"/>`;
    /* corduroy: the groomer drives up and down the hill, so its lines run along the fall line. They fade when seen flat. */
    const see = clamp01(dot(sl.N, cam.C) * 3.2);
    if (run.x.snow === "slush" || run.x.snow === "fresh") return s + surfaceSvg(cam, run, eye, S, see) + (more || "");
    let g = "";
    for (let c = Math.ceil((c1 + 2) / 30) * 30; c < c2; c += 30) { const u = S(a1 + 3, c), v = S(a2 - 3, c); g += `M${f1(u[0])} ${f1(u[1])}L${f1(v[0])} ${f1(v[1])}`; }
    s += `<path class="h-line" d="${g}" stroke="${SNOW.line}" stroke-width="1" opacity="${(0.4 * see).toFixed(2)}" fill="none"/>`;
    /* tufts of loose snow, always at the same places on the hill, so the ground is seen to move */
    let tuft = "";
    for (let i = Math.floor(a1 / 66); i <= a2 / 66; i++) for (let j = Math.floor(c1 / 74); j <= c2 / 74; j++) {
      const k = i * 131 + j * 17, a = (i + hash(k)) * 66, c = (j + hash(k + 5)) * 74, r = 3 + 5 * hash(k + 9);
      if (a < a1 + 8 || a > a2 - 8 || c < c1 + 8 || c > c2 - 8 || hash(k + 3) < 0.35) continue;
      const u = S(a, c - r), v = S(a, c + r), m = S(a - r * 0.5, c, 1.5); tuft += `M${f1(u[0])} ${f1(u[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(v[0])} ${f1(v[1])}`; }
    s += `<path class="h-tuft" d="${tuft}" stroke="#86b3e6" stroke-width="1.7" stroke-linecap="round" fill="none" opacity="${(0.75 * see + 0.15).toFixed(2)}"/>`;
    return s + (more || "");
  }
  /* where a word goes: the first of some places where it is wholly inside the picture and clear of what is in the way
     (`off`: boxes [x0, y0, x1, y1] and thick lines [p, q, r]), else the least covered one; null when `must` is not set */
  const wide = (text, size) => [...String(text)].reduce((w, ch) => w + (/[\u2e80-\uffff]/.test(ch) ? size : size * 0.6), 0) + 4;
  function placeWord(spots, w, h, area, off, must) {
    const hit = ([x, y]) => { const x0 = x - w / 2, x1 = x + w / 2, y0 = y - h * 0.8, y1 = y + h * 0.25; let c = 0;
      if (area) c += 3 * (Math.max(0, area[0] + 5 - x0) + Math.max(0, x1 - area[0] - area[2] + 5) + Math.max(0, area[1] + 5 - y0) + Math.max(0, y1 - area[1] - area[3] + 5));
      for (const o of off) if (o.length === 4) { const ox = Math.min(x1, o[2]) - Math.max(x0, o[0]), oy = Math.min(y1, o[3]) - Math.max(y0, o[1]); if (ox > 0 && oy > 0) c += 8 + Math.min(ox, oy); }
        else { const [p, q, rr] = o, n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6) || 1; for (let i = 0; i <= n; i++) { const X = lerp(p[0], q[0], i / n), Y = lerp(p[1], q[1], i / n); if (X > x0 - rr && X < x1 + rr && Y > y0 - rr && Y < y1 + rr) { c += 6; } } }
      return c; };
    let best = null, low = Infinity; spots.forEach((s, i) => { const c = hit(s) + i * 0.01; if (c < low) { low = c; best = i; } });
    return low < 1 || must ? best : null;
  }
  /* the fall line, an arrow lying on the snow beside the rider, with its name */
  function fallLineSvg(cam, run, eye, label, area, off) {
    const sl = run.sl, a0 = dot(eye, sl.A), c0 = eye.z + (run.x.lineAt || 0), S = (a, c) => cam.p(sl.at(a, c, 0.5 + deepOf(run))), p = [S(a0 - 150, c0), S(a0 + 104, c0)], q = S(a0 + 104, c0), l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
    if (l < 60 || run.sl.alpha < 1) return "";
    const h = [S(a0 + 90, c0 - 9), q, S(a0 + 90, c0 + 9)], spots = [122, 104, 84, 64].flatMap((d) => [0, 1, -1].map((k) => { const m = S(a0 + d, c0), v = S(a0 + d - 10, c0), ux = m[0] - v[0], uy = m[1] - v[1], u = Math.hypot(ux, uy) || 1; return [m[0] - (uy / u) * k * 17, m[1] + (ux / u) * k * 17 + 4]; })).filter((_, i) => i !== 3 && i !== 6 && i !== 9);
    const at = label ? placeWord(spots, wide(label, 10.5), 10.5, area, off) : null, half = wide(label || "", 10.5) / 2;
    if (at != null) off.push([spots[at][0] - half, spots[at][1] - 9, spots[at][0] + half, spots[at][1] + 3]);   /* the next word keeps clear of it */
    return line2(p, SNOW.deep, 2, 'stroke-dasharray="1 7" opacity=".65"') + line2(h, SNOW.deep, 3, 'opacity=".75"') + (at != null ? halo(spots[at][0], spots[at][1], label, 10.5) : "");
  }
  /* what the board left behind: a scraped band where it slid sideways, a thin line where it ran along its edge */
  function trailSvg(cam, run, t, secs = 7) {
    const last = Math.floor((t / run.T) * run.nTr + 1e-6), first = run.loop ? last - Math.round(secs * TRAIL_HZ) : Math.max(0, last - Math.round(secs * TRAIL_HZ)), d = { 1: "", "-1": "", 0: "" }, mid = { 1: "", "-1": "", 0: "" };
    for (let i = first; i < last; i++) {
      const p = run.print(i), q = run.print(i + 1); if (p.off || q.off) continue;
      const P4 = [p.tail, p.nose, q.nose, q.tail].map(cam.p); d[q.g] += path2(P4); const a = cam.p(p.mid), b = cam.p(q.mid); mid[q.g] += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`;
    }
    const band = (g, fill, op) => (d[g] ? `<path d="${d[g]}" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round" opacity="${op}"/>` : ""), thread = (g, col) => (mid[g] ? `<path d="${mid[g]}" stroke="${col}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>` : "");
    return band(0, "#cfe2f7", 0.9) + band(-1, "#a9ccff", 0.62) + band(1, "#ffcbaa", 0.62) + thread(0, SNOW.line) + thread(-1, SNOW.heel) + thread(1, SNOW.toe);
  }
  /* the shadow the low winter sun throws on the slope: every bone once more, flattened onto the snow */
  const SUN = norm(V(0.2, -1, -0.3));
  function shadowPath(cam, sl, P, b, up = 0) {
    const on = (v) => cam.p(sub(v, mul(SUN, (dot(sl.N, v) - up) / dot(sl.N, SUN)))), seg = (x, y) => { const p = on(x), q = on(y); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; };
    let thick = seg(P.pel, P.sc) + seg(P.L.sh, P.R.sh), thin = ""; const h = on(P.head);
    for (const k of ["L", "R"]) { const s = P[k]; thick += seg(s.hip, s.knee) + seg(s.knee, s.ankle); thin += seg(s.sh, s.elbow) + seg(s.elbow, s.hand); }
    const deck = path2([...RIM.map((s) => b.at(s, halfWidth(s), rocker(s))), ...[...RIM].reverse().map((s) => b.at(s, -halfWidth(s), rocker(s)))].map(on));
    return `<g opacity=".2" stroke="#1c3f7a" fill="none" stroke-linecap="round"><path d="${thick}" stroke-width="15"/><path d="${thin}" stroke-width="9"/><path d="M${f1(h[0])} ${f1(h[1])}h.1" stroke-width="22"/><path d="${deck}" fill="#1c3f7a" stroke-width="2"/></g>`;
  }
  /* snow thrown up by an edge that slides sideways: each flake is worked out from its number, so any moment can be drawn */
  function sprayParts(run, t) {
    if (run.x.snow) return flyParts(run, t);
    const out = [], RATE = 46, LIFE = 0.55;
    for (let k = Math.ceil((t - LIFE) * RATE); k <= t * RATE; k++) {
      const tb = k / RATE; if (tb < 0 && !run.loop) continue;
      const { b, o, off } = run.boardOnly(tb); if (off || o.v < 25 || Math.abs(o.phi) < 4) continue;
      const slip = Math.abs(o.v * Math.sin((o.go - o.psi) * deg)) * clamp01(Math.abs(o.phi) / 16); if (hash(k * 1.7) > clamp01(slip / 130) * 0.95) continue;
      const age = t - tb, g = Math.sign(o.phi), from = b.at(lerp(-BOARD.eff, BOARD.eff, hash(k)), g * BOARD.waist, 0), vv = run.sl.dir(o.go);
      const v0 = add(mul(vv, o.v * (0.35 + 0.4 * hash(k + 1))), add(mul(run.sl.N, 60 + (60 + slip * 0.35) * hash(k + 2)), mul(run.sl.Z, 50 * (hash(k + 3) - 0.5))));
      const p = add(add(from, mul(v0, age)), V(0, -0.5 * G * age * age, 0)); if (run.sl.high(p) < 0) continue;
      const r = (1.5 + 2.6 * hash(k + 4)) * (1 - 0.35 * (age / LIFE));
      out.push({ z: 0.2, caps: [[p, p, r]], draw: (cam) => { const q = cam.p(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="#fff" stroke="#7fb0e8" stroke-width="1"/>`; } });
    }
    return out;
  }
  /* piste markers and firs along the side, where a scene has them: `sides` [left, right] in centimetres across the hill */
  function sideParts(run, eye, cam) {
    const sl = run.sl, sides = run.x.sides; if (!sides) return [];
    const a0 = dot(eye, sl.A), c0 = eye.z, out = [], p = { ...PATCH, ...(run.x.patch || {}) }, inside = (a, c, m = 10) => a > a0 - p.up + m && a < a0 + p.down - m && c > c0 - p.side + m && c < c0 + p.side - m;
    for (const [i, c] of sides.entries()) for (let k = Math.floor((a0 - p.up) / 260); k <= (a0 + p.down) / 260; k++) {
      const a = k * 260 + 60; if (inside(a, c)) { const f = sl.at(a, c, deepOf(run)), top = add(f, V(0, 108, 0)), dim = clamp01((Math.abs(cam.p(f)[0] - cam.p(eye)[0]) - 40) / 14).toFixed(2);
        out.push({ z: 0, caps: [[f, top, 4]], draw: (cam) => { const x = cam.p(f), y = cam.p(top), m = lerp2(x, y, 0.72); return `<g opacity="${dim}">` + cap(x, y, 3.6, ORG) + cap(m, lerp2(x, y, 0.86), 3.6, "#fff") + `<circle cx="${f1(y[0])}" cy="${f1(y[1])}" r="5" fill="${ORG}" stroke="${INK}" stroke-width="1.8"/></g>`; } }); }
      const h = hash(k * 7 + i * 3), ta = k * 260 + 60 + 150 * h, tc = c + (i ? 1 : -1) * (70 + 90 * hash(k + i * 11)), R = 30 + 12 * h; if (inside(ta, tc, R)) out.push(fir(sl.at(ta, tc), 105 + 45 * h, R, inFront(cam, sl.at(ta, tc), eye, R)));
    }
    return out;
  }
  /* a tree between the eye and the rider turns see-through */
  const inFront = (cam, f, eye, R) => (cam.d(f) > cam.d(eye) ? clamp01((R + 75 - Math.abs(cam.p(f)[0] - cam.p(eye)[0])) / 30) : 0);
  const fir = (f, H, R, veil = 0) => { const top = add(f, V(0, H, 0)); return { z: 0, caps: [[add(f, V(0, H * 0.2, 0)), add(f, V(0, H * 0.8, 0)), R * 0.7]], draw: (cam) => {
    const at = (y) => cam.p(add(f, V(0, y * H, 0))), b = at(0); let s = cap(b, at(0.2), 5, "#7a5a48");
    for (const [y0, y1, r] of [[0.14, 0.56, 1], [0.38, 0.78, 0.78], [0.6, 1, 0.54]]) { const p = at(y0), q = at(y1), w = R * r, d = w * cam.C.y * 0.6;
      s += `<path d="M${f1(p[0] - w)} ${f1(p[1])}Q${f1(p[0])} ${f1(p[1] + d * 1.5 + 5)} ${f1(p[0] + w)} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}Z" fill="#2f6f68" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M${f1(p[0] - w * 0.42)} ${f1(lerp(p[1], q[1], 0.52))}L${f1(q[0])} ${f1(q[1])}L${f1(p[0] + w * 0.42)} ${f1(lerp(p[1], q[1], 0.52))}Q${f1(p[0])} ${f1(lerp(p[1], q[1], 0.36))} ${f1(p[0] - w * 0.42)} ${f1(lerp(p[1], q[1], 0.52))}Z" fill="#fff"/>`; }
    return veil ? `<g opacity="${lerp(1, 0.16, veil).toFixed(2)}">${s}</g>` : s; } }; };

  /* ── what the eye cannot see on a real slope ──
     edge: the edge that bites, in its colour, and the angle between base and snow; mass: the centre of mass and the line it
     presses down along; look: where the eyes and the shoulders point */
  function edgeSvg(cam, S) {
    const { b, edge, sl } = S; let s = "";
    const run = (q) => RIM.filter((x) => Math.abs(x) <= BOARD.eff + 4).map((x) => cam.p(b.at(x, q * halfWidth(x), 0.6)));
    if (edge) s += line2(run(edge), "#fff", 6.6) + line2(run(edge), EDGE(edge), 4.2);
    return s;
  }
  function wedge(cam, S, g) {
    const { b, edge, sl } = S, o = b.at(g * (BOARD.eff + 5), edge * BOARD.waist, 0), out = mul(b.t0, -edge), r = 42, up = Math.abs(b.phi), ring = [];
    for (let i = 0; i <= 8; i++) { const w = ((up * i) / 8) * deg; ring.push(add(o, add(mul(out, Math.cos(w) * r), mul(sl.N, Math.sin(w) * r)))); }
    const arc = ring.map(cam.p), O = cam.p(o), mx = arc[4][0] - O[0], my = arc[4][1] - O[1], l = Math.hypot(mx, my) || 1;
    return { arc, O, seen: Math.max(Math.hypot(arc[0][0] - O[0], arc[0][1] - O[1]) - 16, Math.hypot(arc[8][0] - arc[0][0], arc[8][1] - arc[0][1]) - 8),
      spots: [[1.36, 0], [1.3, 16], [1.3, -16], [1.75, 0], [0.7, 24], [0.7, -24], [0.3, 30], [0.3, -30], [2.2, 10], [2.2, -10]].map(([k, n]) => [O[0] + mx * k - (my / l) * n, O[1] + my * k + (mx / l) * n + 4]) };
  }
  /* what a number must not cover: the line the weight presses along, the rider, the words laid over the picture */
  const inTheWay = (cam, S, words = []) => { const { P, sl } = S, m = P.mass, at = sub(m, mul(P.push, dot(sl.N, m) / dot(sl.N, P.push)));
    return [...words, [cam.p(m), cam.p(at), 8], [cam.p(P.pel), cam.p(P.sc), 10], ...["L", "R"].flatMap((k) => [[cam.p(P[k].hip), cam.p(P[k].knee), 7], [cam.p(P[k].knee), cam.p(P[k].ankle), 6]])]; };
  /* the angle between the snow and the board, at whichever end of the board leaves room for its number. The choice is made
     four times a second, so the number does not hop about while the picture moves. */
  function angleSvg(cam, S, run, t, area, words) {
    const { b, edge } = S; if (!edge || Math.abs(b.phi) < 4 || Math.abs(b.phi) > 45) return "";
    const S0 = run.at(Math.floor(t * 4) / 4), Q = S0.edge ? S0 : S, near = dot(Q.b.f, cam.C) > 0 ? 1 : -1, size = 12.5, text = Math.round(Math.abs(b.phi)) + "°", off = inTheWay(cam, Q, words);
    const choices = (X) => [near, -near].flatMap((g) => { const w = wedge(cam, X, g); return w.seen > 0 ? w.spots.map((s, i) => ({ g, i, s })) : []; }), W = wide(text, size);
    let all = choices(Q); if (!all.length) return "";
    const choose = () => all[placeWord(all.map((x) => x.s), W, size, area, off, true)];
    let { g, i } = choose(), w = wedge(cam, S, g);
    /* a quick turn can run the place over before the next choice is due */
    if (placeWord([w.spots[i]], W, size, area, off) == null && choices(S).length) { all = choices(S); ({ g, i } = choose()); w = wedge(cam, S, g); }
    const at = w.spots[i];
    return `<path d="${path2([w.O, ...w.arc])}" fill="${EDGE(edge)}" fill-opacity=".34" stroke="${EDGE(edge)}" stroke-width="1.8" stroke-linejoin="round"/>` + halo(at[0], at[1], text, size, EDGE(edge));
  }
  function massSvg(cam, S) {
    const { P, sl } = S, m = P.mass, u = P.push, k = dot(sl.N, m) / dot(sl.N, u), at = sub(m, mul(u, k)), a = cam.p(m), z = cam.p(at);
    return `<ellipse cx="${f1(z[0])}" cy="${f1(z[1])}" rx="8" ry="${f1(Math.max(2.6, 8 * Math.abs(dot(sl.N, cam.C))))}" fill="none" stroke="${INK}" stroke-width="2.2"/>` + line2([a, z], "#fff", 4.2, 'opacity=".8"') + line2([a, z], INK, 1.9, 'stroke-dasharray="4 4"')
      + `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="6.4" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M${f1(a[0])} ${f1(a[1])}v-6.4a6.4 6.4 0 0 1 6.4 6.4zM${f1(a[0])} ${f1(a[1])}v6.4a6.4 6.4 0 0 1 -6.4 -6.4z" fill="${INK}"/>`;
  }
  function lookSvg(cam, S) {
    const { P } = S, h = add(P.head, mul(P.gaze, 13)), far = add(P.head, mul(P.gaze, 74)), side = norm(cross(P.gaze, P.headUp)), a = cam.p(h), l = cam.p(add(far, mul(side, 17))), r = cam.p(add(far, mul(side, -17))), f = cam.p(far);
    const s1 = cam.p(lv(P.L.sh, P.R.sh, -0.42)), s2 = cam.p(lv(P.L.sh, P.R.sh, 1.42)), col = "#7a35e8";
    return `<path d="${path2([a, l, r])}" fill="${col}" opacity=".16"/>` + line2([a, f], col, 2.4, 'stroke-dasharray="1 5.5"') + `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="3.4" fill="${col}" stroke="#fff" stroke-width="1.4"/>` + line2([s1, s2], "#fff", 4.6, 'opacity=".85"') + line2([s1, s2], col, 2.4);
  }

  /* a ring round the thing a step is about, breathing */
  const SPOTS = {
    boots: (S) => [[S.P.L.ankle, 15], [S.P.R.ankle, 15]], binding: (S) => [[S.b.at(BOARD.foot, 0, 9), 18], [S.b.at(-BOARD.foot, 0, 9), 18]], board: (S) => [[S.b.at(66, 0, 3), 15], [S.b.at(-66, 0, 3), 15]],
    helmet: (S) => [[add(S.P.head, V(0, 3, 0)), 18]], goggles: (S) => [[add(S.P.head, mul(S.P.gaze, 9)), 12]], wrists: (S) => [[lv(S.P.L.hand, S.P.L.elbow, 0.2), 11], [lv(S.P.R.hand, S.P.R.elbow, 0.2), 11]],
    hips: (S) => [[add(S.P.pel, mul(S.P.chest, -4)), 19]], knees: (S) => [[S.P.L.knee, 13], [S.P.R.knee, 13]],
  };
  function spotSvg(cam, S, name, t) {
    const k = 1 + 0.07 * Math.sin(t * 5);
    return SPOTS[name](S).map(([v, r]) => { const [x, y] = cam.p(v), c = `cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * k)}" fill="none"`; return `<circle ${c} stroke="#fff" stroke-width="6.5"/><circle ${c} stroke="${SNOW.toe}" stroke-width="3.6"/>`; }).join("");
  }
  /* where a bad fall hits */
  function alertSvg([x, y], k) {
    const n = 11, r = (i) => (i % 2 ? 8.5 : 14.5) * lerp(0.5, 1, k), ps = [...Array(n * 2)].map((_, i) => [x + r(i) * Math.cos((i * Math.PI) / n), y + r(i) * Math.sin((i * Math.PI) / n)]);
    return `<path d="${path2(ps)}" fill="#d92d4a" fill-opacity=".9" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M${f1(x)} ${f1(y - 5.5)}v5.5M${f1(x)} ${f1(y + 4.6)}v.1" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>`;
  }

  /* ── the whole picture at one moment ──
     o: {cam, layers: {edge, mass, look, trail}, t} → what goes into the svg, and the box it is seen in */
  function sceneSvg(run, t, o) {
    const S = run.at(t), cam = o.goofy ? mirrored(o.cam) : o.cam, eye = run.eye(t), L = run.x.hide ? { ...o.layers, ...Object.fromEntries(run.x.hide.map((k) => [k, 0])) } : o.layers, body = riderParts(S.P);
    const boots = { L: S.P.L.boot, R: S.P.R.boot };
    /* the picture's box and the page's own words on it, in the drawing's units */
    const area = o.area ? o.area(cam.p(eye)) : null, words = area && o.over ? o.over(area) : [], taken = [...words, ...inTheWay(cam, S), [cam.p(S.b.at(-BOARD.half, 0)), cam.p(S.b.at(BOARD.half, 0)), 13]];
    const parts = [boardPart(S.b), ...bindingParts(S.b, 1, boots.L), ...bindingParts(S.b, -1, boots.R), ...body, ...(L.trail ? sprayParts(run, t) : []), ...sideParts(run, eye, cam).map((p) => ({ ...p, side: true })), ...(run.x.props ? run.x.props(S, run) : [])];
    const kind = run.x.snow, line = L.line ? fallLineSvg(cam, run, eye, o.words && o.words.fall, area, taken) : "", trail = L.trail ? trailSvg(cam, run, t) : "", shadow = shadowPath(cam, run.sl, S.P, S.b, deepOf(run));
    /* ice lies over the track, the furrow of soft snow under it */
    let s = hillSvg(cam, run, eye, kind === "ice" ? trail + iceSvg(cam, run, eye, t, L.trail) + line + shadow : kind ? line + troughSvg(cam, run, t, trail) + shadow : line + trail + shadow);
    if (buried(run, S)) {
      /* board and boots go into the snow, then the snow in front of them, then the rest of the rider */
      const low = (p) => p.key === "L.boot" || p.key === "R.boot" || (!p.key && p.z !== 0.2 && (!p.side || cam.d(p.caps[0][0]) < cam.d(eye)));
      s += paint(cam, parts.filter(low)) + lipSvg(cam, run, t, S) + paint(cam, parts.filter((p) => !low(p)));
    } else s += paint(cam, parts);
    const beat = (run.x.beats || []).filter((b) => b.spot && b.t <= S.u + 1e-3).pop(); if (beat) s += spotSvg(cam, S, beat.spot, t);
    if (run.x.plain) return { svg: s, S, eye: cam.p(eye) };
    /* not when the nose points at the eye or away from it: the word would stand on the boots */
    const long = Math.hypot(...[0, 1].map((i) => cam.p(S.b.at(BOARD.half, 0))[i] - cam.p(S.b.at(-BOARD.half, 0))[i]));
    if (run.x.named && o.words && o.words.nose && S.by === "ride" && long > 70) { const [x, y] = cam.p(S.b.at(BOARD.half + 13, 0, 2)); s += halo(area ? Math.min(area[0] + area[2] - 14, Math.max(area[0] + 14, x)) : x, y + 3, o.words.nose, 10.5); }
    if (L.edge) s += edgeSvg(cam, S);
    if (L.mass) s += massSvg(cam, S);
    if (L.edge) s += angleSvg(cam, S, run, t, area, taken);
    if (L.look) s += lookSvg(cam, S);
    for (const a of run.x.alert || []) if (t >= a.t && t < a.t + 1.4) for (const w of a.at) s += alertSvg(cam.p(w.split(".").reduce((x, k) => x[k], S.P)), clamp01((t - a.t) / 0.14));
    return { svg: s, S, eye: cam.p(eye) };
  }
  /* the front foot from close by, seen along the board: how far the board stands on its edge, and that the edge on the
     downhill side keeps off the snow. The toes point right (left for a goofy rider), up is up. */
  function feetSvg(run, t, o = {}) {
    const S = run.at(t), { P, b, sl } = S, c = b.at(BOARD.foot, 0), u = norm(V(b.t0.x, 0, b.t0.z)), k = 2.45, at = (v) => { const d = sub(v, c); return [60 + (o.goofy ? -1 : 1) * dot(d, u) * k, 108 - d.y * k]; };
    const snow = (v) => sub(v, mul(sl.N, sl.high(v))), line = [-90, 90].map((s) => at(add(snow(c), mul(flat(u, sl.N), s)))), edge = (g) => b.at(BOARD.foot, g * BOARD.waist), down = Math.sign(dot(b.t0, sl.A)) || 1;
    const F = P.L, BOOTS = "#8d88a6", sole = [add(F.heel, mul(F.boot.n, 1)), add(F.toe, mul(F.boot.n, 1))];
    /* all outlines first, so the parts of the boot grow together */
    const boot = [[[F.ankle, lv(F.ankle, F.knee, 0.34)], BOOTS, 28], [[F.ankle, lv(...sole, 0.62)], BOOTS, 20], [sole, BOOTS, 13]], leg = [[[F.ankle, F.knee], "#3d2b66", 24]];
    const drawn = (list) => list.map(([pts, , w]) => line2(pts.map(at), INK, w + 5)).join("") + list.map(([pts, fill, w]) => line2(pts.map(at), fill, w)).join("");
    let s = `<path d="${path2([...line, [line[1][0], 190], [line[0][0], 190]])}" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`;
    s += drawn(leg) + drawn(boot);
    s += line2([edge(-1), edge(1)].map(at), INK, 11) + line2([edge(-1), edge(1)].map(at), LIME, 5.5);
    if (S.edge) s += line2([edge(S.edge), lv(edge(S.edge), edge(-S.edge), 0.3)].map(at), EDGE(S.edge), 8);
    if (sl.alpha) { const e = edge(down), gap = sl.high(e), ok = gap > 1.6, col = ok ? "#1f8a55" : "#d92d4a", [p, q] = [at(e), at(snow(e))];
      s += ok ? line2([p, q], col, 3.4) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.6" fill="${col}"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.6" fill="${col}"/>` : `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="9" fill="none" stroke="${col}" stroke-width="3.6"/>`; }
    return s;
  }
  /* the map: the same moment from straight above, uphill at the top. Edges in their colours, the way ahead dotted. */
  function mapSvg(run, t, o) {
    const m = o.goofy ? 1 : -1, sl = run.sl, S = run.at(t), n0 = run.loop ? Math.floor(t / run.T) * run.nTr : 0, W = o.w || 120, H = o.h || 150;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const flatP = (v) => [m * v.z, dot(v, sl.A)];
    for (let i = 0; i <= run.nTr; i += 2) { const p = flatP(run.print(n0 + i).mid); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const pad = 95, k = Math.min(W / (x1 - x0 + 2 * pad), H / (y1 - y0 + 2 * pad), 0.5), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, at = (v) => { const p = flatP(v); return [W / 2 + (p[0] - cx) * k, H / 2 + (p[1] - cy) * k]; };
    const now = n0 + ((run.loop ? t % run.T : t) / run.T) * run.nTr; let ahead = [], done = { 1: "", "-1": "", 0: "" };
    for (let i = 0; i < run.nTr; i++) { const a = at(run.print(n0 + i).mid), b = at(run.print(n0 + i + 1).mid); if (n0 + i + 1 <= now) done[run.print(n0 + i + 1).g] += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; else { if (!ahead.length) ahead.push(a); ahead.push(b); } }
    const b = S.b, big = Math.max(1, 0.24 / k), q = (s, w) => { const c = at(b.c), p = at(add(b.c, add(mul(b.spun ? b.f : b.f0, s), mul(b.spun ? b.t : b.t0, w)))); return [c[0] + (p[0] - c[0]) * big, c[1] + (p[1] - c[1]) * big]; }, box = [q(75, 13), q(75, -13), q(-75, -13), q(-75, 13)];
    let s = `<path d="M${W - 14} 14V${H - 22}m-4 -6l4 7l4 -7" stroke="${SNOW.deep}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
    s += ahead.length > 1 ? line2(ahead, "#7f9cc4", 2, 'stroke-dasharray="1 5"') : "";
    for (const [g, col] of [["0", "#7f9cc4"], ["-1", SNOW.heel], ["1", SNOW.toe]]) if (done[g]) s += `<path d="${done[g]}" stroke="${col}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    s += `<path d="${path2(box)}" fill="${LIME}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="${path2([q(75, 13), q(75, -13), q(48, -13), q(48, 13)])}" fill="${INK}"/>`;
    if (S.edge) s += line2([q(-66, 13 * S.edge), q(66, 13 * S.edge)], EDGE(S.edge), 4);
    return s;
  }
  /* ── kinds of snow ──
     A scene's `snow` is "ice", "slush" or "fresh"; without it the hill is groomed and nothing here is used. All of it lies at
     fixed places on the hill and passes by with it. */
  const KIND = {
    ice: { top: SNOW.top, fill: "#b9cbdc", rim: "#8fa9c2", sheen: "#dfeaf3", scratch: "#7c98b4" },
    slush: { top: "#f0eeea", side: "#d5d6d8", side2: "#c3c7cc", heap: "#fbfaf7", shade: "#d3d5d8", rim: "#a9afb8", track: "#d9dadc", clump: "#f6f4ef" },
    fresh: { top: "#fdfeff", wall: "#9dbfe6", floor: "#d9e8fa", rim: "#86aedb", wave: "#c3d9f2" },
  };
  /* boot-high snow gives way under the board until about this much of it stands above the track */
  const DEEP = 13;
  const deepOf = (run) => (run.x.snow === "fresh" ? DEEP : 0);

  /* where the things of a scene's list lie near the picture: once for every loop of the path */
  function placed(run, list, a0) {
    const [da, dc] = run.where(run.T), out = [];
    for (const [i, q] of (list || []).entries()) {
      const [a, c] = run.where(q.t), n0 = run.loop ? Math.round((a0 - a - q.a) / da) : 0;
      for (let n = n0 - (run.loop ? 1 : 0); n <= n0 + (run.loop ? 1 : 0); n++) out.push({ ...q, i, a: a + q.a + n * da, c: c + q.c + n * dc });
    }
    return out;
  }
  /* a patch of ice is an oval with a wavy outline */
  const wavy = (q, w) => 1 + 0.1 * Math.sin(2 * w + q.i * 1.9) + 0.07 * Math.sin(3 * w + 1 + q.i) + 0.04 * Math.sin(5 * w + 2 * q.i);
  const inPatch = (q, a, c, k = 1) => { const x = (a - q.a) / q.ra, y = (c - q.c) / q.rc, far = Math.hypot(x, y); return far < 1.22 * k && far < k * wavy(q, Math.atan2(y, x)); };
  const onIce = (run, a, c, near = placed(run, run.x.ice, a)) => near.some((q) => inPatch(q, a, c));

  /* the part of an outline [[a, c], …] inside the slice of hill in the picture */
  function within(poly, [a1, a2, c1, c2]) {
    for (const [k, lim, sg] of [[0, a1, 1], [0, a2, -1], [1, c1, 1], [1, c2, -1]]) {
      const inside = (p) => sg * (p[k] - lim) >= 0;
      poly = poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], u = (lim - p[k]) / (q[k] - p[k]), x = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; return inside(p) ? (inside(q) ? [p] : [p, x]) : inside(q) ? [x] : []; });
    }
    return poly;
  }
  const sliceOf = (run, eye, m = 0) => { const a = dot(eye, run.sl.A), p = { ...PATCH, ...(run.x.patch || {}) }; return [a - p.up + m, a + p.down - m, eye.z - p.side + m, eye.z + p.side - m]; };
  const ringOf = (n, f) => [...Array(n)].map((_, i) => f((i / n) * 2 * Math.PI));

  /* the board's print as a patch of ground, and the ground swept between two prints: the hull of both, always the same way round */
  const flatOf = (run, v) => [dot(v, run.sl.A), v.z];
  const footprint = (run, b, more = 0) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([s, q]) => flatOf(run, b.at(s * (BOARD.eff + 10 + more), q * (BOARD.waist + 1 + more), 0)));
  function hull(ps) {
    ps = [...ps].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const half = (list) => { const h = []; for (const p of list) { while (h.length > 1) { const [u, v] = h.slice(-2); if ((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]) > 0) break; h.pop(); } h.push(p); } h.pop(); return h; };
    return [...half(ps), ...half(ps.reverse())];
  }
  /* the board's way over the last seconds, as pieces of swept ground. The prints are kept: the next frame asks for the same. */
  const PRINTS = new WeakMap();
  function sweep(run, t, secs, more) {
    const dt = 1 / 12, out = [], from = Math.ceil((run.loop ? t - secs : Math.max(0, t - secs)) / dt), at = (s) => { const { b, off } = run.boardOnly(s); return off ? null : footprint(run, b, more); };
    if (!PRINTS.has(run)) PRINTS.set(run, new Map());
    const kept = PRINTS.get(run), print = (i) => { const k = i + "/" + more; if (!kept.has(k)) { if (kept.size > 4000) kept.clear(); kept.set(k, at(i * dt)); } return kept.get(k); };
    let last = null;
    for (let i = from; i * dt < t; i++) { const now = print(i); if (now && last) out.push(hull([...last, ...now])); last = now; }
    const now = at(Math.min(t, run.loop ? t : run.T)); if (now) out.push(hull(last ? [...last, ...now] : now));
    return out;
  }
  const textHash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

  /* the top of the hill: what stands in for the groomed lines and tufts */
  function surfaceSvg(cam, run, eye, S, see) {
    const K = KIND[run.x.snow], [a1, a2, c1, c2] = sliceOf(run, eye, 8); let d = "", s = "";
    const spots = (da, dc, f) => { for (let i = Math.floor(a1 / da); i <= a2 / da; i++) for (let j = Math.floor(c1 / dc); j <= c2 / dc; j++) { const k = i * 131 + j * 17; f(k, (i + hash(k)) * da, (j + hash(k + 5)) * dc); } };
    if (run.x.snow === "fresh") {
      /* untouched snow: long soft waves, no groomer's lines */
      spots(62, 118, (k, a, c) => { const r = 16 + 22 * hash(k + 9); if (a < a1 || a > a2 || c < c1 + r || c > c2 - r) return; const u = S(a, c - r), v = S(a + 5, c + r), m = S(a - 9, c, 2); d += `M${f1(u[0])} ${f1(u[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(v[0])} ${f1(v[1])}`; });
      return `<path d="${d}" stroke="${K.wave}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="${(0.7 * see + 0.2).toFixed(2)}"/>`;
    }
    /* slush: ruts other boards have left, and heaps between them */
    spots(150, 96, (k, a, c) => { if (hash(k + 2) < 0.3) return; const l = 50 + 50 * hash(k + 7), w = 34 * (hash(k + 8) - 0.5); if (a - l < a1 || a + l > a2 || Math.min(c, c + 2 * w) < c1 || Math.max(c, c + 2 * w) > c2) return;
      const u = S(a - l, c), m = S(a, c + 2 * w), v = S(a + l, c); d += `M${f1(u[0])} ${f1(u[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(v[0])} ${f1(v[1])}`; });
    s += `<path d="${d}" stroke="${K.shade}" stroke-width="7" stroke-linecap="round" fill="none" opacity="${(0.55 * see + 0.15).toFixed(2)}"/><path d="${d}" stroke="${K.rim}" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="${(0.5 * see).toFixed(2)}"/>`;
    const heaps = []; spots(70, 78, (k, a, c) => { if (hash(k + 3) > 0.45) heaps.push({ a, c, r: 6 + 8 * hash(k + 9), h: 2 + 3 * hash(k + 4), i: k }); });
    for (const q of [...heaps, ...placed(run, run.x.heaps, dot(eye, run.sl.A))]) { const m = q.r * 1.3; if (q.a < a1 + m || q.a > a2 - m || q.c < c1 + m || q.c > c2 - m) continue; s += heapSvg(S, q, K); }
    return s;
  }
  function heapSvg(S, q, K) {
    const at = (k, h, da = 0) => (w) => { const r = q.r * k * (1 + 0.12 * Math.sin(3 * w + q.i)); return S(q.a + da + r * Math.cos(w), q.c + 1.25 * r * Math.sin(w), h); };
    const body = hull([...ringOf(14, at(1, 0)), ...ringOf(10, at(0.55, q.h))]), lit = ringOf(12, at(0.8, q.h * 0.8, -q.r * 0.14));
    return `<path d="${path2(body)}" fill="${K.shade}"/><path d="${path2(lit)}" fill="${K.heap}"/>`;
  }

  /* patches of ice, lying over the track: an edge leaves no more than scratches on them */
  function iceSvg(cam, run, eye, t, trail) {
    const K = KIND.ice, sl = run.sl, box = sliceOf(run, eye, 2), S = (a, c) => cam.p(sl.at(a, c)), see = clamp01(dot(sl.N, cam.C) * 3.2), near = placed(run, run.x.ice, dot(eye, sl.A)); let s = "", d = "";
    for (const q of near) {
      const ring = (k) => within(ringOf(48, (w) => { const r = k * wavy(q, w); return [q.a + q.ra * r * Math.cos(w), q.c + q.rc * r * Math.sin(w)]; }), box), out = ring(1), inn = ring(0.8); if (out.length < 3) continue;
      s += `<path d="${path2(out.map((p) => S(...p)))}" fill="${K.fill}" stroke="${K.rim}" stroke-width="1.6" stroke-linejoin="round"/>`; if (inn.length > 2) s += `<path d="${path2(inn.map((p) => S(...p)))}" fill="${K.sheen}" opacity=".45"/>`;
      /* the shine: a few slanting glints */
      let g = ""; for (const [x, y, l] of [[-0.52, -0.3, 0.3], [-0.38, -0.16, 0.42], [0.2, 0.3, 0.34], [0.36, 0.42, 0.2], [0.05, -0.5, 0.2]]) { const u = [q.a + q.ra * (x - l / 2), q.c + q.rc * (y + l / 2)], v = [q.a + q.ra * (x + l / 2), q.c + q.rc * (y - l / 2)]; if ([u, v].every(([a, c]) => a > box[0] && a < box[1] && c > box[2] && c < box[3])) { const a = S(...u), b = S(...v); g += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } }
      s += `<path d="${g}" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none" opacity="${(0.25 + 0.7 * see).toFixed(2)}"/>`;
    }
    const last = Math.floor((t / run.T) * run.nTr + 1e-6), first = Math.max(run.loop ? -1e9 : 0, last - 7 * TRAIL_HZ), ok = (v) => onIce(run, ...flatOf(run, v), near);
    if (trail) for (let i = first; i < last; i++) { const p = run.print(i), q = run.print(i + 1); if (p.off || q.off) continue;
      for (const k of [0.04, 0.3, 0.52, 0.8, 0.97]) { const u = lv(p.tail, p.nose, k), v = lv(q.tail, q.nose, k); if (ok(u) && ok(v)) { const a = cam.p(u), b = cam.p(v); d += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } } }
    return s + (d ? `<path d="${d}" stroke="${K.scratch}" stroke-width="1" stroke-linecap="round" fill="none" opacity=".75"/>` : "");
  }

  /* the track in soft snow, under the coloured one: in slush wide, with a rim pushed up on both sides; in fresh snow a trough,
     its far wall in the shade and its floor as deep as the board went */
  function troughSvg(cam, run, t, trail) {
    const K = KIND[run.x.snow], sl = run.sl, draw = (list, h) => list.map((ps) => path2(ps.map(([a, c]) => cam.p(sl.at(a, c, h))))).join("");
    if (run.x.snow === "slush") { const wide = draw(sweep(run, t, 7, 6), 1.5); return `<path d="${wide}" fill="${K.heap}" stroke="${K.rim}" stroke-width="2.4" stroke-linejoin="round"/><path d="${wide}" fill="${K.heap}"/><path d="${draw(sweep(run, t, 7, 1), 0)}" fill="${K.track}"/>` + trail; }
    const way = sweep(run, t, 7, 2), open = draw(way, DEEP), id = "trough-" + textHash(open);
    return `<path d="${open}" fill="${K.wall}" stroke="${K.rim}" stroke-width="2.6" stroke-linejoin="round"/><path d="${open}" fill="${K.wall}"/><clipPath id="${id}"><path d="${open}"/></clipPath><g clip-path="url(#${id})"><path d="${draw(way, 0)}" fill="${K.floor}"/>${trail}</g>`;
  }
  /* is the board down in the fresh snow, or has it come out of it? */
  const buried = (run, S) => deepOf(run) > 0 && !S.b.spun && Math.max(...[-1, 1].flatMap((s) => [-1, 1].map((q) => run.sl.high(S.b.at(s * BOARD.foot, q * BOARD.waist, 0))))) < DEEP + 6;
  /* the untouched snow between the eye and the board: it hides whatever of the board lies lower */
  function lipSvg(cam, run, t, S) {
    const sl = run.sl, sin = dot(sl.N, cam.C); if (sin < 0.05) return "";
    const reach = Math.min(150, (DEEP * Math.sqrt(1 - sin * sin)) / sin + 2), out = flat(cam.C, sl.N), way = [dot(out, sl.A), out.z], ring = hull(footprint(run, S.b, 2)), old = sweep(run, t, 2.5, 2);
    const inside = (ps, p) => ps.every((u, i) => { const v = ps[(i + 1) % ps.length]; return (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]) >= 0; }), at = (p) => cam.p(sl.at(p[0], p[1], DEEP)); let d = "", rim = "";
    for (const [i, u] of ring.entries()) {
      const v = ring[(i + 1) % ring.length], n = [v[1] - u[1], u[0] - v[0]]; if (n[0] * way[0] + n[1] * way[1] <= 0) continue;
      const k = Math.ceil(Math.hypot(...n) / 5), go = ([a, c], r) => [a + way[0] * r, c + way[1] * r], mix = (j) => [lerp(u[0], v[0], j / k), lerp(u[1], v[1], j / k)];
      for (let j = 0; j < k; j++) { const p = mix(j), q = mix(j + 1), m = go(mix(j + 0.5), 5); if (old.some((ps) => inside(ps, m))) continue; d += path2([p, q, go(q, reach), go(p, reach)].map(at)); rim += path2([p, q].map(at), false); }
    }
    return d ? `<path class="h-top h-lip" d="${d}" fill="${KIND.fresh.top}" stroke="${KIND.fresh.top}" stroke-width=".8"/><path d="${rim}" stroke="${KIND.fresh.rim}" stroke-width="1.5" stroke-linecap="round" fill="none"/>` : "";
  }

  /* how the snow flies: how many flakes a second, how long, how big, how fast they fall, how much slide it takes; a `puff` flies from the speed alone. Slush comes off in lumps. */
  const FLY = { ice: { rate: 46, life: 0.55 }, slush: { rate: 80, life: 0.5, size: 1.7, up: 1.5, heavy: 1.2, fill: KIND.slush.clump, line: "#8e97a3", need: 42 }, fresh: { rate: 120, life: 0.95, size: 1.15, up: 1.05, heavy: 0.42, fill: "#fff", line: "#b5d2f0", need: 60, puff: 1 } };
  function flyParts(run, t) {
    const F = { size: 1, up: 1, heavy: 1, fill: "#fff", line: "#7fb0e8", need: 130, ...FLY[run.x.snow] }, out = [];
    for (let k = Math.ceil((t - F.life) * F.rate); k <= t * F.rate; k++) {
      const tb = k / F.rate; if (tb < 0 && !run.loop) continue;
      const { b, o, off } = run.boardOnly(tb); if (off || o.v < 25 || (!F.puff && Math.abs(o.phi) < 4)) continue;
      /* fresh snow flies from the speed alone, everything else from the slide */
      const slip = Math.abs(o.v * Math.sin((o.go - o.psi) * deg)) * clamp01(Math.abs(o.phi) / 16), drive = F.puff ? slip + o.v * 0.12 : slip; if (hash(k * 1.7) > clamp01(drive / F.need) * 0.95) continue;
      const age = t - tb, g = Math.sign(o.phi) || 1, from = add(b.at(lerp(-BOARD.eff, BOARD.eff, hash(k)), g * BOARD.waist, 0), mul(run.sl.N, deepOf(run)));
      if (run.x.snow === "ice" && onIce(run, ...flatOf(run, from)) && hash(k + 6) > 0.06) continue;
      const v0 = add(mul(run.sl.dir(o.go), o.v * (0.35 + 0.4 * hash(k + 1))), add(mul(run.sl.N, F.up * (60 + (60 + drive * 0.35) * hash(k + 2))), mul(run.sl.Z, 50 * (hash(k + 3) - 0.5))));
      const p = add(add(from, mul(v0, age)), V(0, -0.5 * G * F.heavy * age * age, 0)); if (run.sl.high(p) < deepOf(run)) continue;
      const big = F.puff && hash(k + 8) < 0.3, r = F.size * (1.5 + 2.6 * hash(k + 4)) * (big ? 1.9 : 1) * (1 - 0.35 * (age / F.life)), w = hash(k + 7) * 6;
      const lump = (q) => path2(ringOf(9, (x) => { const z = r * (1 + 0.16 * Math.sin(2 * x + k) + 0.08 * Math.sin(3 * x)); return [q[0] + z * Math.cos(x + w), q[1] + z * Math.sin(x + w)]; }));
      out.push({ z: 0.2, caps: [[p, p, r]], draw: (cam) => { const q = cam.p(p); return run.x.snow === "slush" ? `<path d="${lump(q)}" fill="${F.fill}" stroke="${F.line}" stroke-width="1.2" stroke-linejoin="round"/>` : `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="${F.fill}" stroke="${F.line}" stroke-width="${big ? 0.6 : 1}"${big ? ` opacity="${(0.75 * (1 - age / F.life) + 0.15).toFixed(2)}"` : ""}/>`; } });
    }
    return out;
  }
  /* ── the snow school on the lesson player (docs/app/lesson/player.js): the hill, the edge, the weight, the map ──
     In a text, {a|b} is a for a regular and b for a goofy rider. The rider rides with the page's front foot
     (html[data-stance], event "snow-stance"). A scene may be `plain` (no signs), have a `corner` ("feet" or null in place of
     the map) and say what is `good` about it; a mistake may `begin` later than its scene. */
  const COURSE = {
    name: "snow", css: "sn", words: {"play":["播放","Play","Abspielen"],"pause":["暂停","Pause","Pause"],"back":["退一格","Back a frame","Ein Bild zurück"],"next":["进一格","Forward a frame","Ein Bild vor"],"speed":["速度","Speed","Tempo"],"time":["进度","Position","Position"],"iso":["斜前方","Angle","Schräg"],"behind":["背后","Behind","Hinten"],"side":["侧面","Side","Seite"],"top":["俯视","Above","Oben"],"face":["正面","Front","Vorne"],"free":["自由视角","Free view","Freie Ansicht"],"views":["视角","View","Ansicht"],"layers":["标注","Overlays","Einblendungen"],"edge":["刃","Edge","Kante"],"mass":["重心","Balance","Schwerpunkt"],"look":["视线和肩","Eyes & shoulders","Blick & Schultern"],"trail":["走线","Track","Spur"],"map":["小地图","Map","Karte"],"feet":["脚下特写","Close-up of the foot","Fuß von nahem"],"nose":["板头","Nose","Nose"],"steps":["分解图","Stills","Einzelbilder"],"heel":["后刃","Heel edge","Fersenkante"],"toe":["前刃","Toe edge","Zehenkante"],"flat":["板放平","Flat base","Belag flach"],"air":["板离雪","Board off snow","Brett in der Luft"],"front":["前脚","Front","Vorne"],"rear":["后脚","Rear","Hinten"],"fall":["滚落线","Fall line","Falllinie"],"right":["正确动作","Done right","So ist es richtig"],"wrong":["错误示范","Mistake","Fehler"],"tries":["看看错的样子","See it go wrong","So sieht der Fehler aus"],"nextStep":["下一步","Next step","Nächster Schritt"],"fix":["改法","Fix","So geht’s"],"drag":["↔ 在画面上左右拖动，可以转着看","↔ Drag the picture sideways to look around","↔ Bild seitlich ziehen, um von allen Seiten zu schauen"],"goodFall":["该这样摔","Fall like this","So fällst du richtig"],"goodRise":["这样起来","Get up like this","So stehst du auf"],"stage":["动画：可以左右拖动换角度，方向键也行，空格播放或暂停","Animation: drag or use the arrow keys to turn it, space to play or pause","Animation: ziehen oder Pfeiltasten zum Drehen, Leertaste für Start und Pause"],"slope":["坡度","Slope","Neigung"],"uphill":["山上","uphill","bergauf"],"downhill":["山下","downhill","bergab"]}, layers: ["edge", "mass", "look", "trail", "map"], speeds: "bar",
    times: { step: 1.6, seam: 0.01, rest: [0.7, 1.3], stills: [0.245, 0.49, 0.735, 0.98] },
    views: (scene) => ({ behind: { yaw: 270, pitch: 26 }, side: { yaw: scene.sideYaw ?? 0, pitch: 5 }, top: { yaw: 90, pitch: 87 } }),
    stage: [`<div class="pl-sky" aria-hidden="true"></div>`, `
        <div class="pl-marks" aria-hidden="true"><span class="pl-edge"></span><span class="pl-slope"></span></div>
        <span class="pl-tag" hidden></span><svg class="pl-map" viewBox="0 0 120 150" aria-hidden="true"></svg>`],
    below: [`
      <div class="pl-weight" aria-hidden="true"><b></b><i><u></u></i><b></b></div>`, ""],
    own(p) {
      const { q, all, stage } = p, goofy = () => root.dataset.stance === "goofy";
      /* what the little window in the corner shows: the map, the front foot from close by, or nothing */
      const cornerOf = () => p.on.map && !p.scene.plain && (p.scene.corner === undefined ? "map" : p.scene.corner);
      /* the eye may not go under the snow: how low it can stand depends on where it stands */
      const held = ({ yaw, pitch }) => ({ yaw, pitch: Math.min(88, Math.max(0, Math.atan(0.07 - Math.tan(p.scene.slope * deg) * Math.sin(yaw * deg)) / deg, pitch)) });
      const camOf = (v) => { const h = held(v); return camera(goofy() ? 180 - h.yaw : h.yaw, h.pitch); };
      const areaOf = (eye, w, h) => { const tall = p.scene.tall || 258, H = Math.max(tall, (p.scene.wide || 190) * (h / w)), W = (H * w) / h;
        /* on a phone the little map takes a corner: the rider keeps a little to the other side */
        return [eye[0] - W * (w > 210 && w < 480 && cornerOf() ? 0.455 : 0.5), eye[1] - H * 0.48, W, H]; }, boxOf = (...a) => areaOf(...a).map(f1).join(" ");
      /* the page's words over the picture, in screen pixels from its corner; measured when they change, not in every frame */
      let over = [];
      const wordsOn = (a) => { const k = a[2] / p.box[0]; return over.map(([x0, y0, x1, y1]) => [a[0] + x0 * k - 7, a[1] + y0 * k - 9, a[0] + x1 * k + 7, a[1] + y1 * k + 9]); };
      const layers = () => ({ ...p.on, line: p.on.trail });
      window.addEventListener("snow-stance", p.marks);

      return {
        held, mirrored: goofy, tell: (s) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (goofy() ? b : a)),
        draw() {
          const { run, t, scene, look } = p, { svg, S, eye } = sceneSvg(run, t, { cam: camOf(look), goofy: goofy(), words: { fall: say("fall"), nose: say("nose") }, layers: layers(), area: (e) => areaOf(e, ...p.box), over: wordsOn });
          p.svg.setAttribute("viewBox", boxOf(eye, ...p.box)); p.svg.innerHTML = svg;
          const m = q("map"), map = cornerOf(); m.style.display = map ? "" : "none"; if (map) m.innerHTML = (map === "feet" ? feetSvg : mapSvg)(run, t, { goofy: goofy() });
          const e = q("edge"), key = S.b.phi && S.by === "hand" && !S.edge ? "air" : S.edge > 0 ? "toe" : S.edge < 0 ? "heel" : "flat"; e.dataset.edge = key; e.textContent = say(key) + (S.edge ? ` ${Math.round(Math.abs(S.b.phi))}°` : "");
          const w = q("weight"), share = Math.round((S.o.w ?? 0.5) * 100), f = scene.tailFirst ? 100 - share : share; w.hidden = !!(scene.noWeight || scene.plain); w.style.visibility = S.by === "ride" ? "" : "hidden"; w.children[0].textContent = `${say("front")} ${f}`; w.children[2].textContent = `${100 - f} ${say("rear")}`; w.querySelector("u").style.width = f + "%";
          q("sky").style.setProperty("--pan", `${f1((goofy() ? -1 : 1) * look.yaw * -2.2)}px`); q("sky").style.setProperty("--drop", `${f1(look.pitch * 1.6)}px`);
        },
        still(at, view) { const { svg, eye } = sceneSvg(p.run, at, { cam: camOf(view), goofy: goofy(), words: { fall: "", nose: "" }, layers: { ...layers(), look: 0 }, area: (e) => areaOf(e, 200, 210), over: null }); return { svg, box: boxOf(eye, 200, 210) }; },
        marks() {
          const { scene } = p, tag = q("tag"), good = !p.wrong && scene.good; tag.classList.toggle("good", !!good); if (good) { tag.hidden = false; tag.textContent = `✓ ${say(good)}`; }
          q("slope").innerHTML = scene.slope ? `<svg viewBox="0 0 22 12"><path d="M1 1.5L21 11H1z"/></svg>${say("slope")} ${scene.slope}°` : "";
          const map = q("[data-layer='map']"); map.hidden = scene.corner === null; if (scene.corner === "feet") map.textContent = say("feet");
          q("marks").hidden = q("[data-do='layers']").hidden = !!scene.plain; if (scene.plain) q("layers").hidden = true;
        },
        measure() { const o = stage.getBoundingClientRect(); over = all(".pl-marks, .pl-map, .pl-tag").map((e) => e.getBoundingClientRect()).filter((e) => e.width).map((e) => [e.left - o.left, e.top - o.top, e.right - o.left, e.bottom - o.top]); },
      };
    },
  };
  /* ── the lesson player: one lesson's animation on a page, for every course ──
     Mounts on every [data-<course>]. The element holds a JSON script with the lesson's scenes and the names of their steps
     and mistakes: [{"id", "name": [zh, en, de], "beats": {id: [zh, en, de]}, "mistakes": {id: [zh, en, de]}}]; with more
     than one scene it shows a tab for each. It speaks the page's language (html[data-train-lang], event "training-lang").
     Out: "<course>-scene" {scene}, "<course>-beat" {id|null, scene} when a step comes up, "<course>-hold" {id|null, scene}
     when one step is repeated or no longer, "<course>-mistake" {id|null, scene}.
     In: "<course>-show" {scene, beat} or {scene, mistake}, with `near` to bring the picture up. A beat is a step's id or its
     place, 0 for the first; null, or a mistake null, is the whole move. {} says again what is on show, for a page that
     began to listen late.
     With "caps" by step (one short sentence each) and "slips" by mistake (what is wrong, then the cure) the frame has a
     band of captions along its foot, and the player tells the lesson by itself: every step plays to its moment, stands
     there until its caption is read, and goes on to the next, through all scenes and round again. {walk: 0, "id" or true}
     goes to a step told that way. A thin line on the band has a piece for every step, a tap goes there; a tap on the
     picture is pause and play. The first scene may bring "asides", {key: {label, text, at}}: `say: key` beside a mistake or
     a beat puts that one on the band instead: its label at once, its text from the second `at` on, or when the mistake happens.
     On the element: data-start takes such a detail as JSON, {"mistake": "stick"}, and it is the first thing on show.
     data-tools names the rows that stand open, any of "bar speed views layers wrong hint", and only those: "bar"
     leaves the picture and the time. Speeds go with "bar". Without it all are there, and the overlays open with
     a button of their own. A page may change it at any time.

     This file holds what the courses share: the frame, the captions, playing, speeds, views, dragging, keys, stills and events.
     A course brings its picture and its own signs in COURSE (snow/src/player.js, climb/src/player.js):
       name, css      "snow", "sn": the names of its element and events, and the letters its classes start with
       words          what the player itself says, {key: [zh, en, de]}
       layers         the overlays one can switch
       views(scene)   the eyes to choose from besides the scene's own, {name: {yaw, pitch}}
       times          step: a step played shorter than this many seconds is slowed down to it; seam: how much of the end is
                      left out of the last step; rest: seconds of rest after [a repeated step, the whole]; stills: the
                      moments of a mistake shown as stills, in shares of it
       stage, below   its own elements in the picture, [behind the drawing, in front of it], and [above, under] the hint
       speeds         where the three speeds go: "bar", beside the time, or "layers", with the overlays
       own(p)         its side of one mounted player, given the state `p` below:
                        draw()     the picture of this moment; what it returns goes to whoever asked for it
                        still(at, eye)  a small picture of another moment, {svg, box, note}
                        held(v)    an eye moved to where it may stand
                      and where needed marks(), measure(), begin(), swing(degrees), mirrored(), tell(text), state(), and
                      tick(seconds) for what opens or shuts by itself: the time since the last picture, all of it also
                      where few are drawn, while the lesson itself then goes slower and skips nothing (true: another
                      frame, please)
     In every class here "pl" stands for the course's letters. */
  const LANGS = ["zh", "en", "de"], root = document.documentElement;
  const lang = () => Math.max(0, LANGS.indexOf(root.dataset.trainLang)), say = (w) => (Array.isArray(w) ? w : COURSE.words[w] || [w, w, w])[lang()];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SPEEDS = [[1, "1×"], [0.5, "½×"], [0.25, "¼×"]];
  const store = { get(k) { try { return localStorage.getItem(`${COURSE.name}-${k}`); } catch (_) { return null; } }, set(k, v) { try { localStorage.setItem(`${COURSE.name}-${k}`, v); } catch (_) {} } };
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLAY = "M7 4.5v15l12-7.5z", PAUSE = "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z", BACK = "M6 5h2.6v14H6zM19 5v14l-9.4-7z", NEXT = "M15.4 5H18v14h-2.6zM5 5v14l9.4-7z", RIGHT = "M8.4 3.6L6 6l6 6-6 6 2.4 2.4L16.8 12z";
  /* how long a caption stands, in signs a second. Someone who follows a film reads up to 9 Chinese signs or 17 to 20 letters a
     second (Netflix Timed Text Style Guides for Simplified Chinese, German and English), 160 to 180 words a minute (BBC
     Subtitle Guidelines). Here one also has to look at the picture and take it in, so it is slower than that; never under
     LEAST seconds, where Netflix asks for 5/6 */
  const READ = [4.5, 15, 15], LEAST = 1.5, PAUSE_ROUND = 1.2;
  /* the page moved by its reader: a player that is bringing itself up lets go */
  let moves = 0; for (const e of ["wheel", "touchmove"]) window.addEventListener(e, () => { moves++; }, { passive: true });

  function mount(el) {
    const list = JSON.parse(el.querySelector("script[type='application/json']")?.textContent || "[]").filter((x) => SCENES[x.id]); if (!list.length || el.dataset.ready) return; el.dataset.ready = "1";
    /* what is on show. given: the page's words for the scene; run: it put together, right or with the mistake `wrong`; t: the
       moment; kept: the step being repeated, and part: its [from, to, speed]; set: a value set by hand, in place of the time */
    const p = { el, ui: document.createElement("div"), id: null, scene: null, given: null, names: null, run: null, wrong: null, t: 0, kept: null, part: null, set: null, walk: false, said: null, playing: false, view: "iso", look: null, box: [320, 340], stills: calm.matches,
      on: { ...Object.fromEntries(COURSE.layers.map((k) => [k, 1])), ...JSON.parse(store.get("layers") || "{}") } };
    /* told: the steps with a caption, over all scenes. cue: the step (or side of a mistake) being told, see tellStep */
    const told = list.flatMap((x) => (SCENES[x.id].beats || []).filter((b) => x.caps?.[b.id]).map((b) => ({ s: x.id, beat: b.id }))), talks = told.length > 0, asides = list[0].asides || {};
    let cue = null, segs = "";
    let wrongs, runs, views, wanted = !calm.matches, speed = 1, seen = false, wait = 0, beat = null, last = 0, raf = 0, glide = null, dragged = store.get("dragged") === "1";
    const runOf = (k) => (runs[k || ""] ||= makeRun(p.scene, k ? p.scene.mistakes[k] : null));
    function load(x) { const scene = SCENES[x.id]; Object.assign(p, { given: x, id: x.id, scene, names: { beats: x.beats || {}, mistakes: x.mistakes || {} } }); wrongs = Object.keys(scene.mistakes || {}).filter((k) => p.names.mistakes[k]); runs = {};
      views = { iso: { yaw: scene.cam[0], pitch: scene.cam[1] }, ...COURSE.views(scene) }; p.view = "iso"; p.look = { ...views.iso }; glide = null; }
    load(list[0]); p.run = runOf(null);

    const { ui } = p, btn = (cls, attrs, html) => `<button type="button" class="${cls}" ${attrs}>${html}</button>`, letters = (s) => s.replace(/\bpl-/g, `${COURSE.css}-`);
    const speeds = (where) => (COURSE.speeds === where ? `<span class="pl-speed" role="group">${SPEEDS.map(([v, s]) => btn("", `data-speed="${v}"`, s)).join("")}</span>` : "");
    ui.className = COURSE.css;
    ui.innerHTML = letters(`<div class="pl-row pl-tabs" role="group" ${list.length > 1 && !talks ? "" : "hidden"}>${list.map((x) => btn("", `data-scene="${x.id}"`, "")).join("")}</div>
      <div class="pl-frame"><div class="pl-stage" tabindex="0" role="group">${COURSE.stage[0]}<svg class="pl-view" aria-hidden="true" preserveAspectRatio="xMidYMid slice"></svg>${COURSE.stage[1]}</div><div class="pl-band" ${talks ? "" : "hidden"}><div class="pl-segs" role="group"></div><div class="pl-caps"></div>${btn("pl-hold", "data-do='tap'", "")}</div></div>${COURSE.below[0]}${COURSE.below[1]}
      <p class="pl-hint"></p>
      <div class="pl-bar">${btn("pl-play", "data-do='play'", "")}${btn("pl-step", "data-do='back'", icon(BACK))}<span class="pl-track"><input type="range" min="0" max="1000" value="0" step="1"><span class="pl-ticks" aria-hidden="true"></span></span>${btn("pl-step", "data-do='next'", icon(NEXT))}${speeds("bar")}</div>
      <div class="pl-row pl-wrong" role="group"></div>
      <div class="pl-row pl-views" role="group">${Object.keys(views).map((k) => btn("", `data-view="${k}"`, "")).join("")}${btn("pl-more", "data-do='layers' aria-expanded='false'", "")}</div>
      <div class="pl-row pl-layers" role="group" hidden>${COURSE.layers.map((k) => btn("", `data-layer="${k}"`, "")).join("")}${btn("", "data-do='steps'", "")}${speeds("layers")}</div>
      <ol class="pl-strip" hidden></ol>`);
    el.prepend(ui);
    /* one element by the end of its class, or by any selector; and all of them */
    const q = (s) => ui.querySelector(/^[a-z]+$/.test(s) ? `.${COURSE.css}-${s}` : letters(s)), all = (s) => [...ui.querySelectorAll(letters(s))];
    const stage = q("stage"), framed = q("frame"), bar = q(".pl-track input"), strip = q("strip");
    const send = (what, detail) => el.dispatchEvent(new CustomEvent(`${COURSE.name}-${what}`, { bubbles: true, detail: { ...detail, scene: p.id } }));
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    /* the moment within the scene: a loop goes on from where it ended */
    const clock = () => (p.run.loop ? ((p.t % p.run.T) + p.run.T) % p.run.T : p.t), pace = (t) => (p.run.pace ? p.run.pace(t) : 1);
    const beatAt = (u) => (p.run.x.beats || []).filter((b) => b.t <= u + 1e-3).pop()?.id ?? null;
    Object.assign(p, { q, all, stage, svg: q("view"), bar, send, kick, marks, measure: () => own.measure?.(), setByHand });
    const own = COURSE.own(p), tell = (w) => { const s = String(say(w || "")); return own.tell ? own.tell(s) : s; };

    function draw() {
      const shown = own.draw(), u = clock();
      if (document.activeElement !== bar || p.playing) bar.value = String(Math.round((u / p.run.T) * 1000)); bar.setAttribute("aria-valuetext", `${u.toFixed(1)} s`);
      const now = p.wrong || p.set != null ? null : beatAt(u);
      if (now !== beat) { beat = now; send("beat", { id: now }); }
      if (talks) caption();
      return shown;
    }
    /* brings picture and captions onto the screen when they are not. It goes to a place on the page, not so far from here, so
       a second tap on the way there changes nothing. A second look a little later, in case something else moved the page
       meanwhile, unless the reader did */
    function bringUp(again = true) {
      const a = framed.getBoundingClientRect(), now = ++moves, free = innerHeight - a.height;
      if (again) setTimeout(() => { if (now === moves) bringUp(false); }, 700); if (a.top >= 0 && a.bottom <= innerHeight + 1) return;
      window.scrollTo({ top: scrollY + a.top - Math.min(8, Math.max(0, free)), behavior: calm.matches || !again ? "auto" : "smooth" });
    }

    function frame(ts) {
      raf = 0; const gone = last ? (ts - last) / 1000 : 0, dt = Math.min(0.05, gone), { part } = p; last = ts; let more = false;
      if (glide) { const k = Math.min(1, (ts - glide.at) / glide.ms), e = ease(k), { from, to } = glide; p.look = { yaw: from.yaw + (own.swing || turn)(to.yaw - from.yaw) * e, pitch: lerp(from.pitch, to.pitch, e) }; if (k >= 1) { p.look = { ...to }; glide = null; } more = true; }
      if (p.playing && seen) { more = true;
        if (cueNow()) tellOn(dt);
        else if (wait > 0) { wait -= dt; if (wait <= 0) p.t = part ? part[0] : 0; }
        else { p.t += dt * speed * pace(p.t) * (part ? part[2] : 1); const end = part ? part[1] : p.run.loop ? Infinity : p.run.T; if (p.t >= end) { p.t = end; wait = COURSE.times.rest[part ? 0 : 1]; } } }
      if (own.tick?.(gone)) more = true;
      draw(); if (more) kick(); else last = 0;
    }
    function setPlaying(v) { p.playing = v; if (v) p.set = null; const b = q("play"); b.innerHTML = icon(v ? PAUSE : PLAY); b.setAttribute("aria-label", say(v ? "pause" : "play")); tapMark(); last = 0; kick(); }
    /* it stops for a reader who looks closer, until they press play */
    const halt = () => { wanted = false; setPlaying(false); };
    const go = (to) => { p.set = null; p.t = p.t - clock() + Math.min(p.run.T - (p.run.loop ? 0.001 : 0), Math.max(0, to)); wait = 0; cue = null; kick(); };
    const release = () => { p.part = null; if (!p.kept) return; p.kept = null; send("hold", { id: null }); };
    function open(id) { const x = list.find((y) => y.id === id); if (!x || x === p.given) return; load(x); send("scene"); show(null); }
    function show(k) {
      const wrong = k && p.scene.mistakes[k] ? k : null, run = runOf(wrong), from = wrong && p.scene.mistakes[k].begin || 0;
      /* with no motion, a mistake at the moment it has gone wrong */
      cue = null; Object.assign(p, { wrong, run, set: null, walk: false, said: null, t: !wrong || !calm.matches ? from : run.x.alert ? run.x.alert[0].t + 0.1 : from + (run.T - from) * 0.6 }); wait = 0; release(); beat = undefined; ticks(); marks();
      if (!calm.matches || wrong) setPlaying(!calm.matches); send("mistake", { id: wrong });
    }
    /* a step in time: [from, to, speed, the seconds it takes]; and the moment that shows it best */
    const partOf = (i) => { const bs = p.run.x.beats, a = bs[i].t, z = bs[i + 1]?.t ?? p.run.T - COURSE.times.seam, long = p.run.pace ? [...Array(40)].reduce((s, _, k) => s + (z - a) / 40 / pace(lerp(a, z, (k + 0.5) / 40)), 0) : z - a, rate = Math.max(0.2, Math.min(1, long / COURSE.times.step)); return [a, z, rate, long / rate]; };
    const stillOf = (i, bs = p.run.x.beats, T = p.run.T) => bs[i].still ?? Math.min(T - 0.02, bs[i].t + ((bs[i + 1]?.t ?? T) - bs[i].t) * 0.55);
    function hold(id) {
      if (p.wrong) show(null); const bs = p.run.x.beats || [], i = bs.findIndex((x) => x.id === id); if (i < 0) return release();
      /* a step that is over in a blink is slowed down until one can see it */
      const [a, z, rate] = partOf(i); cue = null;
      Object.assign(p, { kept: id, part: [a, z, rate], set: null, walk: false, said: null, t: calm.matches ? stillOf(i) : a }); wait = 0; beat = undefined;
      send("hold", { id }); if (!calm.matches) setPlaying(true); else kick();
    }
    /* ── the lesson told: one caption at a time, and time for it ──
       cue: n its place among the pieces of the line; still, to: where the picture stands and where it ends; rate; moves, stands:
       the seconds it takes to play and to read, moved, stood: how much of them is over; next(): what comes after */
    const reading = (w) => Math.max(LEAST, tell(w).length / READ[lang()]);
    const slip = () => (p.wrong && !p.said && p.given.slips?.[p.wrong]) || null;
    function tellStep(n, at = null) {
      const { s, beat: id } = told[n]; if (s !== p.id) { load(list.find((x) => x.id === s)); send("scene"); }
      if (p.wrong || p.run !== runOf(null)) show(null); release();
      const i = p.run.x.beats.findIndex((b) => b.id === id), [from, to, rate, moves] = partOf(i), a = i ? from : 0, still = stillOf(i), stands = reading(p.given.caps[id]), t = calm.matches ? still : at ?? a;
      Object.assign(p, { walk: true, said: null, set: null, t }); wait = 0;
      cue = { n, still, to, rate, moves, stands, moved: (moves * (t - a)) / (to - a), stood: t > still ? stands : 0, next: () => (n + 1 < told.length ? tellStep(n + 1) : tellRest(() => tellStep(0))) };
      kick();
    }
    /* a mistake: it plays under what is wrong with it, then stands under the cure. A scene that never ends is cut */
    function tellSlip(side, at = null) {
      const w = slip(), from = p.scene.mistakes[p.wrong].begin || 0, end = p.run.loop ? Math.min(p.run.T, from + 6) : p.run.T, t = side ? end : at ?? from;
      if (!calm.matches) p.t = t; wait = 0;
      cue = { n: side, still: end, to: end, rate: 1, moves: side ? 0 : end - from, moved: side ? 0 : t - from, stands: reading(w[side]) + side * 0.5, stood: 0, next: () => (side ? tellSlip(0) : tellSlip(1)) }; kick();
    }
    const tellRest = (next) => { cue = { ...cue, still: p.t, to: p.t, stands: cue.stands + PAUSE_ROUND, stood: cue.stands, next, over: true }; };
    /* the step the picture stands in, also while a value is set by hand */
    const stepNow = () => beatAt(clock()) || told.find((x) => x.s === p.id)?.beat;
    /* what is being told; after the time was moved by hand, from where it is now */
    function cueNow() {
      if (cue || !talks || p.set != null) return cue;
      if (slip()) tellSlip(0, Math.min(p.t, p.run.T)); else if (p.walk) { const id = beatAt(clock()), n = told.findIndex((x) => x.s === p.id && x.beat === id); tellStep(Math.max(0, n < 0 ? told.findIndex((x) => x.s === p.id) : n), clock()); }
      return cue;
    }
    function tellOn(dt) {
      const c = cue;
      if (c.stood < c.stands && p.t >= c.still) c.stood += dt;
      else { c.moved += dt * speed; p.t += dt * speed * pace(p.t) * c.rate; if (c.stood < c.stands) p.t = Math.min(p.t, c.still); }
      if (c.stood >= c.stands && p.t >= c.to) { p.t = c.to; c.next(); }
    }
    /* on from here by hand, for those who asked for less motion */
    const tapOn = () => { if (slip()) tellSlip(cue?.n ? 0 : 1); else tellStep(((cue?.n ?? told.findIndex((x) => x.s === p.id && x.beat === stepNow())) + 1) % told.length); };
    const tapped = () => { if (calm.matches) return p.said ? undefined : tapOn(); wanted = !p.playing; setPlaying(wanted); };
    function tapMark() { const b = q("hold"), k = calm.matches ? "nextStep" : p.playing ? "pause" : "play"; b.innerHTML = icon(calm.matches ? RIGHT : p.playing ? PAUSE : PLAY); b.setAttribute("aria-label", say(k)); b.hidden = calm.matches && !!p.said; q("caps").setAttribute("aria-live", calm.matches ? "polite" : "off"); }

    /* every caption of the lesson stands in the same place and one is seen: the longest makes the room, so nothing jumps */
    function drawCaps() {
      const one = (k, label, text, bad) => `<p data-cap="${k}"${bad ? ' class="is-bad"' : ""}><b>${label}</b><span>${tell(text)}</span></p>`, part = (x) => (list.length > 1 ? `${tell(x.name)} ` : "");
      q("caps").innerHTML = Object.entries(asides).map(([k, a]) => one(`say:${k}`, tell(a.label), a.text, a.bad)).join("") + list.map((x) => {
        const bs = SCENES[x.id].beats?.filter((b) => x.caps?.[b.id]) || [];
        return bs.map((b, i) => one(`${x.id}:${b.id}`, `<i>${b.bad ? "✕ " : ""}${part(x)}${i + 1}/${bs.length}</i> ${tell(x.beats[b.id])}`, x.caps[b.id], b.bad)).join("") + Object.entries(x.slips || {}).map(([k, w]) => one(`${x.id}:${k}:0`, `✕ ${tell(x.mistakes[k])}`, w[0], true) + one(`${x.id}:${k}:1`, `✓ ${say("fix")}`, w[1])).join("");
      }).join(""); segs = "";
    }
    function caption() {
      const { said } = p; if (said && (calm.matches || p.t >= (asides[said.key].at ?? (p.wrong && p.run.x.alert?.[0].t) ?? 0))) said.on = true;
      const id = p.wrong ? `${p.wrong}:${cue?.n || 0}` : stepNow(), key = said ? `say:${said.key}` : `${p.id}:${id}`;
      all("[data-cap]").forEach((e) => { e.classList.toggle("on", e.dataset.cap === key); e.classList.toggle("soon", !!said && !said.on); });
      /* the line: a piece for each step; a scene that is not on show is one piece */
      const w = slip(), mode = said ? "none" : w ? `${p.id}:${p.wrong}` : `${p.id}:`, line = q("segs");
      if (segs !== mode) { const held = line.contains(document.activeElement); segs = mode; line.hidden = !!said; tapMark();
        line.innerHTML = said ? "" : w ? w.map((_, n) => btn("", `data-seg="${n}" aria-label="${n ? say("fix") : tell(p.names.mistakes[p.wrong])}"`, "<i><u></u></i>")).join("") : told.map((x, n) => { const g = list.find((y) => y.id === x.s), first = told[n - 1]?.s !== x.s; return x.s !== p.id && !first ? "" : btn(first && n ? "first" : "", `data-seg="${n}" aria-label="${x.s === p.id ? `${n - told.findIndex((y) => y.s === x.s) + 1}. ${tell(g.beats[x.beat])}` : tell(g.name)}"`, "<i><u></u></i>"); }).join("");
        /* the pieces are new, the keyboard stays on the line */
        if (held) (line.querySelector(`[data-seg="${cue?.n ?? 0}"]`) || line.querySelector("[data-seg]"))?.focus({ preventScroll: true }); }
      const n = w ? cue?.n || 0 : cue ? cue.n : told.findIndex((x) => x.s === p.id && x.beat === id), k = cue?.over ? 1 : cue && cue.moves + cue.stands ? Math.min(1, (cue.moved + cue.stood) / (cue.moves + cue.stands)) : 0;
      line.querySelectorAll("[data-seg]").forEach((e) => { const m = +e.dataset.seg, on = m === n; e.setAttribute("aria-current", on ? "step" : "false"); e.querySelector("u").style.width = `${m < n ? 100 : on ? (calm.matches ? 100 : f1(k * 100)) : 0}%`; });
    }
    /* a value set by hand: a mistake on show makes way for it, and time stands still */
    function setByHand(v) { if (p.wrong) show(null); halt(); release(); p.set = v; return draw(); }
    function ticks() { q("ticks").innerHTML = (p.wrong ? [] : p.run.x.beats || []).map((b) => `<i style="left:${f1((b.t / p.run.T) * 100)}%"></i>`).join(""); }
    function turnTo(v, key) { const to = own.held(v); p.view = key; if (calm.matches) { p.look = to; glide = null; } else glide = { from: { yaw: turn(p.look.yaw), pitch: p.look.pitch }, to, at: performance.now(), ms: 420 }; marks(); }

    /* names, pressed buttons and what is hidden */
    function marks() {
      const { wrong, names } = p, tag = q("tag"), press = (b, v) => b.setAttribute("aria-pressed", String(v)), name = (e, k) => e.setAttribute("aria-label", say(k));
      ui.classList.toggle("is-wrong", !!wrong); stage.classList.toggle("is-wrong", !!wrong); tag.hidden = !wrong; if (wrong) tag.textContent = `✕ ${say("wrong")} · ${say(names.mistakes[wrong])}`;
      q("wrong").innerHTML = wrongs.length ? letters(`<span class="pl-lead">${say("tries")}</span>`) + btn("ok", `data-wrong="" aria-pressed="${!wrong}"`, "✓ " + say("right")) + wrongs.map((k) => btn("", `data-wrong="${k}" aria-pressed="${wrong === k}"`, "✕ " + say(names.mistakes[k]))).join("") : ""; q("wrong").hidden = !wrongs.length;
      all("[data-scene]").forEach((b) => { b.textContent = say(list.find((x) => x.id === b.dataset.scene).name); press(b, b.dataset.scene === p.id); });
      all("[data-view]").forEach((b) => { b.textContent = say(b.dataset.view); });
      all("[data-layer]").forEach((b) => { b.textContent = say(b.dataset.layer); press(b, !!p.on[b.dataset.layer]); });
      all("[data-speed]").forEach((b) => press(b, +b.dataset.speed === speed));
      const st = q("[data-do='steps']"); st.textContent = say("steps"); press(st, p.stills); q("[data-do='layers']").textContent = say("layers"); q("hint").textContent = say("drag");
      for (const [k, w] of [["stage", "stage"], ["speed", "speed"], ["views", "views"], ["layers", "layers"], ["wrong", "tries"]]) name(q(k), w); name(bar, "time");
      for (const [k, w] of [["back", "back"], ["next", "next"], ["play", p.playing ? "pause" : "play"]]) name(q(`[data-do='${k}']`), w);
      if (talks) { drawCaps(); tapMark(); }
      turned(); own.marks?.(); drawStrip(); own.measure?.(); kick();
    }
    function turned() { all("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(p.view === b.dataset.view))); q("hint").hidden = dragged || !!p.scene.plate; }
    /* the animation as a row of stills, one per step: always there on request, and in place of motion for those who ask for none */
    function drawStrip() {
      strip.hidden = !p.stills; if (!p.stills) { strip.innerHTML = ""; return; }
      const { T } = p.run, bs = p.wrong ? COURSE.times.stills.map((k) => ({ still: k * T })) : p.run.x.beats || [];
      strip.innerHTML = bs.map((b, i) => { const at = stillOf(i, bs, T), { svg, box, note = "" } = own.still(at, views.iso);
        return `<li><button type="button" data-at="${at.toFixed(2)}"><svg viewBox="${box}" aria-hidden="true">${svg}</svg><span>${i + 1}. ${b.id && p.names.beats[b.id] ? say(p.names.beats[b.id]) : at.toFixed(1) + " s"}${note}</span></button></li>`; }).join("");
    }

    ui.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.do === "play") { if (wait > 0) { wait = 0; p.t = p.part ? p.part[0] : 0; } wanted = !p.playing; setPlaying(wanted); }
      else if (d.do === "tap") tapped();
      else if (d.seg) { if (slip()) tellSlip(+d.seg); else tellStep(+d.seg); if (!calm.matches) { wanted = true; setPlaying(true); } }
      else if (d.do === "back" || d.do === "next") { halt(); release(); go(clock() + (d.do === "next" ? 1 : -1) / 15); }
      else if (d.do === "layers") { const r = q("layers"); r.hidden = !r.hidden; b.setAttribute("aria-expanded", String(!r.hidden)); }
      else if (d.do === "steps") { p.stills = !p.stills; marks(); }
      else if (d.scene) open(d.scene);
      else if (d.speed) { speed = +d.speed; marks(); }
      else if (d.view) turnTo(views[d.view], d.view);
      else if (d.layer) { p.on[d.layer] = p.on[d.layer] ? 0 : 1; store.set("layers", JSON.stringify(p.on)); marks(); }
      else if (d.at) { halt(); go(+d.at); stage.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" }); }
      else if ("wrong" in d) { if (d.wrong || !talks) show(d.wrong || null); else tellStep(0); }
    });
    bar.addEventListener("input", () => { release(); setPlaying(false); go((+bar.value / 1000) * p.run.T); });
    bar.addEventListener("change", () => { if (wanted) setPlaying(true); });
    /* across turns the picture; up and down scrolls the page on a touch screen and tilts it with a mouse */
    let grab = null, swept = false; const near = (a, b) => Math.abs(turn(a - b)) < 0.6;
    stage.addEventListener("pointerdown", (e) => { swept = false; if (e.button || p.scene.plate || e.target.closest("button")) return; grab = { x: e.clientX, y: e.clientY, look: own.held(p.look), id: e.pointerId, moved: false }; glide = null; });
    stage.addEventListener("pointermove", (e) => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (!grab.moved) { if (Math.hypot(dx, dy) < 5) return; grab.moved = swept = true; stage.setPointerCapture(e.pointerId); }
      const look = (p.look = own.held({ yaw: grab.look.yaw - dx * 0.5 * (own.mirrored?.() ? -1 : 1), pitch: grab.look.pitch + dy * 0.35 })); p.view = Object.keys(views).find((k) => near(views[k].yaw, look.yaw) && Math.abs(views[k].pitch - look.pitch) < 2) || "free";
      if (!dragged) { dragged = true; store.set("dragged", "1"); } turned(); kick(); });
    if (talks) stage.addEventListener("click", (e) => { if (!swept && !e.target.closest("button")) tapped(); });
    const drop = () => { grab = null; }; stage.addEventListener("pointerup", drop); stage.addEventListener("pointercancel", drop);
    stage.addEventListener("keydown", (e) => { if (e.target !== stage) return; const m = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
      if (m) { e.preventDefault(); p.look = own.held({ yaw: p.look.yaw + m[0], pitch: p.look.pitch + m[1] }); p.view = "free"; glide = null; turned(); kick(); }
      else if (e.key === " ") { e.preventDefault(); if (talks) tapped(); else { wanted = !p.playing; setPlaying(wanted); } } else if (e.key === "Home") { e.preventDefault(); turnTo(views.iso, "iso"); } });
    function bring(d) {
      if (d.scene) open(d.scene);
      if ("walk" in d) { const n = typeof d.walk === "number" ? d.walk : told.findIndex((x) => x.beat === d.walk && (!d.scene || x.s === d.scene)); tellStep(Math.max(0, n)); if (!calm.matches) { wanted = true; setPlaying(true); } }
      else if ("mistake" in d) show(d.mistake);
      else if (d.beat != null) hold(typeof d.beat === "number" ? p.scene.beats?.[d.beat]?.id : d.beat);
      else if ("beat" in d) { release(); if (p.wrong || talks) show(null); }
      else { beat = undefined; if (p.wrong) send("mistake", { id: p.wrong }); if (p.kept) send("hold", { id: p.kept }); kick(); }
      if (d.say && asides[d.say]) { Object.assign(p, { said: { key: d.say }, walk: false }); cue = null; tapMark(); draw(); }
      if (d.near) bringUp();
    }
    el.addEventListener(`${COURSE.name}-show`, (e) => bring(e.detail || {}));
    window.addEventListener("training-lang", marks);
    calm.addEventListener?.("change", () => { p.stills = calm.matches; if (calm.matches) halt(); marks(); });
    const fit = (w, h) => { p.box = [Math.max(80, w), Math.max(80, h)]; };
    new ResizeObserver(([r]) => { fit(r.contentRect.width, r.contentRect.height); own.measure?.(); kick(); }).observe(stage);
    new IntersectionObserver(([r]) => { seen = r.isIntersecting; if (seen) { last = 0; kick(); } }, { rootMargin: "80px" }).observe(stage);
    /* the first picture already fits its frame, before the observer above has spoken */
    if (stage.clientWidth) fit(stage.clientWidth, stage.clientHeight);
    own.begin?.(); ticks(); marks(); setPlaying(wanted); if (el.dataset.start) bring(JSON.parse(el.dataset.start)); else if (talks) tellStep(0); draw();
    const seek = (s) => { release(); halt(); go(s); draw(); };
    el[COURSE.name] = { seek, step: (dt) => { seek(clock() + dt * pace(p.t)); return p.t; }, turn: (yaw, pitch) => { p.look = own.held({ yaw, pitch }); p.view = "free"; draw(); }, get state() { return { scene: p.id, t: p.t, T: p.run.T, wrong: p.wrong, held: p.kept, told: cue ? { n: cue.n, stands: cue.stands, stood: cue.stood } : null, view: p.view, playing: p.playing, look: p.look, ...own.state?.() }; } };
  }
  const mountAll = () => document.querySelectorAll(`[data-${COURSE.name}]`).forEach(mount);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll); else mountAll();
})();
