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

  /* the head: a ball with hair on it and the face left free, so that one sees which way somebody looks and tells their back from
     their front. The face is a round window on the ball, a little under the way they look; from behind only the nape shows of
     it. gaze: the way they look, up: out of the top of the head */
  const HAIR_TONE = "#3a2d5c", FACE_OF = { low: 0.5, wide: 76 };
  function headBall(cam, at, gaze, up, r = 9.5, op = 1) {
    const [x, y] = cam.p(at), g = norm(sub(gaze, mul(up, dot(gaze, up)))), axis = norm(sub(g, mul(up, FACE_OF.low))), u = norm(cross(axis, cross(g, up))), v = cross(axis, u), k = Math.cos(FACE_OF.wide * deg), h = Math.sin(FACE_OF.wide * deg), n = 40;
    const rim = [...Array(n)].map((_, i) => { const a = (i / n) * 2 * Math.PI; return add(mul(axis, k), mul(add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), h)); }), on = (d) => { const q = cam.p(d); return [x + q[0] * r, y + q[1] * r]; }, z = (d) => dot(d, cam.C);
    let ps = [];
    if (rim.every((d) => z(d) >= 0)) ps = rim.map(on);
    else if (rim.some((d) => z(d) >= 0)) {
      /* the window runs over the edge of the ball: along the edge, on the side that lies in the window */
      const first = rim.findIndex((d, i) => z(d) >= 0 && z(rim[(i + n - 1) % n]) < 0), seen = []; for (let i = 0; i < n && z(rim[(first + i) % n]) >= 0; i++) seen.push(rim[(first + i) % n]);
      const angle = (d) => { const q = cam.p(d); return Math.atan2(q[1], q[0]); }, a = angle(seen[seen.length - 1]), b = angle(seen[0]), edge = (w) => add(mul(cam.R, Math.cos(w)), mul(cam.U, -Math.sin(w))); let turnBy = b - a; while (turnBy < 0) turnBy += 2 * Math.PI; if (dot(edge(a + turnBy / 2), axis) < k) turnBy -= 2 * Math.PI;
      ps = seen.map(on); for (let i = 0; i <= 12; i++) { const w = a + (turnBy * i) / 12; ps.push([x + r * Math.cos(w), y + r * Math.sin(w)]); }
    } else if (z(axis) > 0) ps = null;
    const ball = (fill, line) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" stroke="${line}" stroke-width="1.8"/>`;
    return `<g opacity="${op.toFixed(2)}">${ball(HAIR_TONE, INK)}${ps && ps.length ? `<path d="${ps.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("")}Z" fill="${SKIN}"/>` : ""}${ball("none", INK)}</g>`;
  }

  /* an upper arm grows out of the trunk, so its depth alone does not say which of the two hides the other. What does is where it goes from the
     plate of the trunk, in front of the chest or behind the back, out to its side, up over the shoulders, and whether the eye is there too:
     from behind, what somebody does in front of their chest is done beyond their back. The painter asks for it before it sorts */
  const chestOf = (P) => P.chest || norm(cross(sub(P.sc, P.pel), sub(P.R.sh, P.L.sh)));
  function armsRound(P, parts) {
    const chest = chestOf(P), lat = norm(sub(P.R.sh, P.L.sh)), up = norm(sub(P.sc, P.pel)), over0 = (v) => Math.max(0, v), arms = [["L", -1], ["R", 1]].map(([k, sg]) => [parts.find((x) => x.key === k + ".upper"), sub(lv(P[k].sh, P[k].elbow, 0.75), P.sc), mul(lat, sg)]).filter(([x]) => x);
    return (cam) => arms.forEach(([x, d, side]) => { const near = 3 * dot(d, chest) * dot(cam.C, chest) + over0(dot(d, side) - 15) * dot(cam.C, side) + over0(dot(d, up) - 5) * dot(cam.C, up); x.over = near >= 0 ? "torso" : null; x.beyond = near < 0 ? "torso" : null; });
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
    if (!wear) out.push({ key: "head", limb: "head", z: 4, caps: [[P.head, P.head, 10.4]], draw: (cam) => headBall(cam, P.head, chestOf(P), norm(sub(P.head, P.sc)), 9.5, 1 - 0.5 * past3(-dot(h, cam.H)) * (1 - clamp01(cam.pitch / 20)))});
    if (!wear) out.find((x) => x.key === "torso").round = armsRound(P, out);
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
    if (a.part.beyond && a.part.beyond === b.part.limb) return -SURE;
    if (b.part.beyond && b.part.beyond === a.part.limb) return SURE;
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
    for (const part of parts) if (part.round) part.round(cam);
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

  const path2 = (ps, close = true) => "M" + ps.map((q) => f1(q[0]) + " " + f1(q[1])).join("L") + (close ? "Z" : "");
  const line2 = (ps, stroke, w, more = "") => `<path d="${path2(ps, false)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const G = 981;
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

  const bendOf = (s) => 180 - Math.acos(Math.min(1, Math.max(-1, dot(norm(sub(s.hip, s.knee)), norm(sub(s.ankle, s.knee)))))) / deg;
  const spin = (v, u, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c))); };
  const flat = (v, n) => norm(sub(v, mul(n, dot(v, n))));
  const halo = (x, y, text, size, fill = SNOW.deep, anchor = "middle") => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="800" fill="${fill}" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">${text}</text>`;
  /* ── the wall and its holds ──
     The climber faces +x, up is y, their right is +z (the follow-along figure's space). A wall is a profile: stretches from
     the ground up, each with an angle `over` in degrees from upright: below 0 a slab, 0 a vertical wall, above 0 an overhang,
     90 a roof. A place on it is (u, v, h): u to the right, v up along the wall, h off it, in centimetres. Every stretch has
     its own U (up along it) and N (out of it, toward the climber). */
  const UP = V(0, 1, 0), SIDE = V(0, 0, 1);
  function wallOf(profile) {
    const segs = []; let at = V(0, 0, 0), v0 = 0;
    for (const [over, l] of typeof profile === "number" ? [[profile, 480]] : profile) {
      const s = Math.sin(over * deg), c = Math.cos(over * deg), U = V(-s, c, 0), N = V(-c, -s, 0);
      segs.push({ over, U, N, Z: SIDE, at, v0, len: l }); at = add(at, mul(U, l)); v0 += l;
    }
    const seg = (v) => segs.find((s) => v < s.v0 + s.len) || segs[segs.length - 1];
    const spot = (u, v, h = 0) => { const s = seg(v); return add(add(s.at, mul(s.U, v - s.v0)), add(mul(SIDE, u), mul(s.N, h))); };
    /* how far a point stands off the wall: from the nearest stretch, below 0 inside the wood. Round an edge that sticks out it is
       the way to the edge itself */
    const bent = (i, y) => { const s = segs[i], o = y <= 0 ? segs[i - 1] : y >= s.len ? segs[i + 1] : null; return !o ? 0 : (y <= 0 ? s.over < o.over : o.over < s.over) ? 1 : -1; };
    const near = (p) => { let best = null; segs.forEach((s, i) => { const d = sub(p, s.at), y = Math.min(s.len, Math.max(0, dot(d, s.U))), q = add(s.at, mul(s.U, y)), l = Math.hypot(p.x - q.x, p.y - q.y), k = bent(i, y), h = k ? k * l : dot(d, s.N); if (!best || l < best.l - 1e-6) best = { l, h, s, v: s.v0 + y }; }); return best; };
    /* the same without the rest, for the search of a posture, which asks for it thousands of times */
    const high = (p) => { let l = Infinity, h = 0; for (let i = 0; i < segs.length; i++) { const s = segs[i], x = p.x - s.at.x, y = p.y - s.at.y, a = Math.min(s.len, Math.max(0, x * s.U.x + y * s.U.y)), d = Math.hypot(x - s.U.x * a, y - s.U.y * a); if (d < l - 1e-6) { l = d; const k = segs.length > 1 ? bent(i, a) : 0; h = k ? k * d : x * s.N.x + y * s.N.y; } } return h; };
    return { segs, height: v0, seg, at: spot, near, high };
  }

  /* ── holds ──
     `open` is the way the good edge faces on the wall, in degrees: 0 to the right, 90 up, 180 left, 270 down. A hold can only
     push the climber along `open` and in toward the wall, within a cone: `cut` tips the cone's middle from `open` toward the
     wall (a deep edge) or away from it (a round one, below 0), `grip` is its half-angle. w, d, deep: width along the edge,
     size across it, how far it stands out. A hold may differ from its kind: `like: {cut, grip}`. */
  const KINDS = {
    jug: { w: 23, d: 13, deep: 9, cut: 38, grip: 72 },
    edge: { w: 21, d: 6, deep: 5, cut: 22, grip: 52 },
    sloper: { w: 25, d: 18, deep: 10, cut: -12, grip: 42 },
    pinch: { w: 8, d: 20, deep: 9, cut: 40, grip: 58 },
    pocket: { w: 17, d: 14, deep: 8, cut: 34, grip: 60 },
    foot: { w: 13, d: 7, deep: 7, cut: -22, grip: 56 },
  };
  /* a foot stands on top of whatever it is given, so for a foot every hold faces up and leans out like a small ledge */
  const STAND = { cut: -24, grip: 58 };
  function holdOf(w, h) {
    const k = { ...KINDS[h.kind], ...h.like }, big = h.size || 1, s = w.seg(h.v), o = (h.open ?? 90) * deg, dir = add(mul(SIDE, Math.cos(o)), mul(s.U, Math.sin(o))), along = add(mul(SIDE, Math.sin(o)), mul(s.U, -Math.cos(o)));
    const c = w.at(h.u, h.v), at = (a, b, z) => add(c, add(add(mul(along, a * big), mul(dir, b * big)), mul(s.N, z * big)));
    const cone = (axis, tip, grip) => ({ axis: add(mul(axis, Math.cos(tip * deg)), mul(s.N, -Math.sin(tip * deg))), grip });
    const tall = Math.abs(Math.cos(o)) * (k.w / 2) + Math.abs(Math.sin(o)) * (k.d / 2);
    return { ...h, k, big, dir, along, N: s.N, U: s.U, at, c, hand: at(0, k.d / 2 - 1, 4 / big), foot: add(c, add(mul(s.U, tall * big), mul(s.N, 4))), under: add(c, add(mul(s.U, -tall * big), mul(s.N, 4))),
      cones: { hand: cone(dir, k.cut, k.grip), foot: cone(s.U, STAND.cut, STAND.grip) } };
  }
  /* a foot that pulls. The heel laid over a hold and drawn back to the body: the hold answers up, away to its side and into the
     wall. The top of the toes pressed up under one: it answers down, to its side and into the wall. sg: the foot, −1 left, 1 right */
  const HOOK_CONE = { heel: [0.42, 0.78, 0.46, 46], toe: [-0.55, 0.45, 0.65, 50] };
  const hookCone = (s, kind, sg) => { const [u, o, i, grip] = HOOK_CONE[kind]; return { axis: norm(add(mul(s.U, u), add(mul(SIDE, sg * o), mul(s.N, -i)))), grip }; };
  /* ── what every hand and foot has to hold ──
     Statics of a body with a given centre of mass, held at points. Each contact pushes the climber with a force inside its
     hold's cone (wall.js); together they carry the weight and do not turn the body. Usually many sharings do that. The one
     taken is the most economical for the hands:
         least  Σ |hand|² + EASY · Σ |foot|²
     so the feet take what they can, the hands only what has to be, evenly between them. It is the least a good climber
     needs on these holds in this posture; a tense one holds harder. Forces are shares of the body weight.
     A cone is written as a sum of rays with weights ≥ 0, so this is one non-negative least-squares problem. When nothing
     balances, `loose` says by how much: then the body slips or swings. */
  const EASY = 0.01, FIRM = 60, RAYS = 10;
  const raysOf = ({ axis, grip }) => { const a = norm(Math.abs(axis.y) < 0.9 ? cross(axis, UP) : cross(axis, SIDE)), b = cross(axis, a), c = Math.cos(grip * deg), s = Math.sin(grip * deg);
    return [...Array(RAYS)].map((_, i) => { const w = (i / RAYS) * 2 * Math.PI; return add(mul(axis, c), mul(add(mul(a, Math.cos(w)), mul(b, Math.sin(w))), s)); }); };
  /* G z = c for the indices in use, by elimination */
  function linear(G, c) {
    const n = c.length, A = G.map((r, i) => [...r, c[i]]);
    for (let i = 0; i < n; i++) {
      let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i] || 1e-12;
      for (let j = i + 1; j < n; j++) { const f = A[j][i] / d; if (f) for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; }
    }
    const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = s / (A[i][i] || 1e-12); }
    return x;
  }
  /* least |A x − b| with x ≥ 0 (Lawson and Hanson's active set); cols: the columns of A */
  function nnls(cols, b) {
    const n = cols.length, G = cols.map((p) => cols.map((q) => { let s = 0; for (let i = 0; i < b.length; i++) s += p[i] * q[i]; return s; })), c = cols.map((p) => p.reduce((s, v, i) => s + v * b[i], 0));
    let x = Array(n).fill(0); const used = Array(n).fill(false);
    for (let round = 0; round < 3 * n; round++) {
      let best = -1, top = 1e-7; for (let j = 0; j < n; j++) if (!used[j]) { let g = c[j]; for (let k = 0; k < n; k++) if (x[k]) g -= G[j][k] * x[k]; if (g > top) { top = g; best = j; } }
      if (best < 0) break;
      used[best] = true;
      for (;;) {
        const on = used.map((u, i) => (u ? i : -1)).filter((i) => i >= 0), z = linear(on.map((i) => on.map((j) => G[i][j] + (i === j ? 1e-9 : 0))), on.map((i) => c[i]));
        if (z.every((v) => v > 0)) { x = Array(n).fill(0); on.forEach((i, k) => (x[i] = z[k])); break; }
        let a = 1; on.forEach((i, k) => { if (z[k] <= 0) a = Math.min(a, x[i] / (x[i] - z[k] || 1e-12)); });
        on.forEach((i, k) => { x[i] += a * (z[k] - x[i]); if (z[k] <= 0 && x[i] <= 1e-12) { x[i] = 0; used[i] = false; } });
        if (on.every((i) => !used[i])) break;
      }
    }
    return x;
  }
  /* contacts: [{p, cone, hand, on, easy: for a foot that hooks, what its pull costs, want: the pull it aims at}]; `on` 0…1 fades a contact in and out as it is taken or left. load: what has to be
     carried, straight up when still, more or tilted while the body is pushed. → {F: a force per contact, hands, feet, loose} */
  function carry(contacts, mass, load = UP, easy = EASY) {
    const cs = contacts.filter((c) => c.on > 0.02), cols = [], own = [], rows = 6 + 3 * cs.length;
    cs.forEach((c, i) => { const r = mul(sub(c.p, mass), 0.01), k = Math.sqrt(c.hand ? 1 : c.easy ?? easy) / c.on;
      for (const g of raysOf(c.cone)) { const m = cross(r, g), col = Array(rows).fill(0); [g.x, g.y, g.z, m.x, m.y, m.z].forEach((v, j) => (col[j] = v * FIRM)); [g.x, g.y, g.z].forEach((v, j) => (col[6 + 3 * i + j] = v * k)); cols.push(col); own.push([i, g]); } });
    const b = Array(rows).fill(0); cs.forEach((c, i) => { if (c.want) { const k = Math.sqrt(c.hand ? 1 : c.easy ?? easy) / c.on; [c.want.x, c.want.y, c.want.z].forEach((v, j) => (b[6 + 3 * i + j] = v * k)); } }); [load.x, load.y, load.z].forEach((v, j) => (b[j] = v * FIRM));
    const x = cols.length ? nnls(cols, b) : [], F = cs.map(() => V(0, 0, 0)); x.forEach((v, j) => { if (v) { const [i, g] = own[j]; F[i] = add(F[i], mul(g, v)); } });
    let off = mul(load, -1), spinBy = V(0, 0, 0); cs.forEach((c, i) => { off = add(off, F[i]); spinBy = add(spinBy, cross(mul(sub(c.p, mass), 0.01), F[i])); });
    const sum = (hand) => cs.reduce((s, c, i) => s + (!!c.hand === hand ? len(F[i]) : 0), 0);
    return { at: cs.map((c, i) => ({ ...c, F: F[i] })), hands: sum(true), feet: sum(false), loose: len(off) + len(spinBy) };
  }
  /* ── the hand ──
     A palm, four fingers of three bones and a thumb. A grip says where the finger pads lie on the hold, which way the last
     bone points there and how far the joints bend; the palm and the wrist follow from the middle finger, the other fingers
     are bent until their own pads lie on the hold too. Lengths in centimetres, for a grown hand 18 long. */
  const BONES = [[4.3, 2.6, 2.1], [4.8, 2.9, 2.2], [4.4, 2.8, 2.2], [3.5, 2.1, 1.9]];
  const THICK = [[0.98, 0.88, 0.8], [1, 0.9, 0.82], [0.96, 0.86, 0.78], [0.84, 0.76, 0.7]];
  /* knuckles and the root of the thumb in the hand's own frame: [toward the thumb, toward the fingers, out of the palm] */
  const KNUCKLE = [[3, 9.2, 0], [1, 9.6, -0.25], [-1, 9.1, -0.15], [-2.85, 8.2, 0.15]];
  const THUMB = { root: [1.9, 1.7, 0.6], bones: [4.5, 3.5, 3], thick: [1.35, 1.12, 0.98] }, PAD = 0.55;

  /* ── the hold as a solid ── in its own frame: s along the edge, d toward the opening, h off the wall */
  const RIM = {};
  const rimOf = (kind, a) => { const t = (RIM[kind] ||= [...Array(72)].map((_, i) => { const w = (i / 72) * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), o = OUTLINE[kind]; let r = 0; for (let j = 0; j < o.length; j++) { const [x1, y1] = o[j], [x2, y2] = o[(j + 1) % o.length], den = c * (y2 - y1) - s * (x2 - x1); if (Math.abs(den) < 1e-9) continue; const l = (x1 * (y2 - y1) - y1 * (x2 - x1)) / den, k = (x1 * s - y1 * c) / den; if (l > 0 && k >= -1e-6 && k <= 1 + 1e-6) r = Math.max(r, l); } return r; })), x = ((((a / (2 * Math.PI)) % 1) + 1) % 1) * 72, i = Math.floor(x); return lerp(t[i % 72], t[(i + 1) % 72], x - i); };
  const PROFILE = { sloper: (x) => Math.sqrt(Math.max(0, 1 - x * x)), any: (x) => (x < 0.55 ? 1 - 0.03 * (x / 0.55) : 0.97 - 0.25 * ((x - 0.55) / 0.45)) };
  const profile = (kind, x) => (PROFILE[kind] || PROFILE.any)(clamp01(x));
  /* sizes in centimetres; for a jug also the lip the fingers go over and the hollow behind it; for a pocket its hole */
  function sizes(h) {
    const a = (h.k.w * h.big) / 2, b = (h.k.d * h.big) / 2, z = h.k.deep * h.big, m = { a, b, z };
    if (h.kind === "jug") { m.lip = 0.44 * b; m.thick = Math.min(2.9, Math.max(2, 0.27 * z)); m.back = Math.max(0.2 * z, z - m.thick - 3.6); m.floor = m.lip - 5; m.half = 0.68 * a; }
    if (h.kind === "pocket") { m.mid = 0.1 * b; m.ra = 0.46 * a; m.rb = 0.42 * b; m.back = 0.25 * z; }
    return m;
  }
  const inHold = (h, p) => { const q = sub(p, h.c); return { s: dot(q, h.along), d: dot(q, h.dir), h: dot(q, h.N) }; };
  /* which piece of the hold a point is in: 0 none, 1 the body, 2 the lip in front */
  function pieceAt(h, p, m = sizes(h)) {
    const q = inHold(h, p); if (q.h < 0 || q.h > m.z) return 0; const f = profile(h.kind, q.h / m.z); if (f <= 0) return 0;
    if (Math.hypot(q.s / m.a, q.d / m.b) > f * rimOf(h.kind, Math.atan2(q.d / m.b, q.s / m.a))) return 0;
    if (h.kind === "jug") { if (q.h > m.z - m.thick) return q.d > m.lip ? 0 : 2; if (q.h > m.back) return q.d > m.lip || (q.d > m.floor && Math.abs(q.s) < m.half) ? 0 : 2; }
    if (h.kind === "pocket" && q.h > m.back && Math.hypot(q.s / m.ra, (q.d - m.mid) / m.rb) < 1) return 0;
    return 1;
  }
  /* from a point inside, or outside, along a way to where the hold ends, or begins */
  function edgeAlong(h, p, way, far = 14) { const m = sizes(h), at = (l) => !!pieceAt(h, add(p, mul(way, l)), m), was = at(0); let l = 0; while (l < far && at(l) === was) l += 0.4; let lo = Math.max(0, l - 0.4), hi = l; for (let i = 0; i < 12; i++) { const c = (lo + hi) / 2; if (at(c) === was) lo = c; else hi = c; } return hi; }

  /* ── the grips ──
     over     the way the fingers go over the hold: "open", over its good edge, or "side", over the side away from the thumb
     pad      where on the hold the pads lie, from its sizes: {d, h, n: the way the surface faces: "in" to the wall, "up" to the opening}
     tip      which way the last bone points, in degrees: 0 along `over`, 90 into the wall, 180 back down
     bend     the middle finger's three joints; the palm follows from them
     uses     the fingers that work; the others are folded, or bent as `rest` says
     thumb    [toward the thumb, toward the fingers, out of the palm] where its tip is, or "index" on top of the index finger, or "across" from the fingers
     tilt     the hand turned on the wall, in degrees toward the thumb */
  const ALL = [1, 1, 1, 1];
  const GRIPS = {
    jug: { pad: (m) => ({ d: m.lip - 1.7, h: m.z - m.thick, n: "in" }), tip: 184, bend: [52, 88, 38], uses: ALL, thumb: [6.4, 10.8, 0.5], near: [4.8, 11.1, 0.6] },
    clench: { pad: (m) => ({ d: m.lip - 1.7, h: m.z - m.thick, n: "in" }), tip: 190, bend: [66, 88, 44], uses: ALL, thumb: [3.4, 11.4, 1.6] },
    under: { pad: (m) => ({ d: m.lip - 1.7, h: m.z - m.thick, n: "in" }), tip: 186, bend: [8, 24, 14], uses: [1, 1, 1, 0], rest: [10, 32, 18], thumb: [8.2, 9.6, 1] },
    open: { pad: (m) => ({ d: m.b, h: Math.min(2.3, 0.45 * m.z), n: "up" }), tip: 98, bend: [22, 34, 42], uses: ALL, thumb: [8.4, 9.6, 0.8] },
    half: { pad: (m) => ({ d: m.b, h: Math.min(2.3, 0.45 * m.z), n: "up" }), tip: 100, bend: [6, 92, 4], uses: ALL, thumb: [7.4, 10.1, 1.2] },
    full: { pad: (m) => ({ d: m.b, h: Math.min(2.2, 0.45 * m.z), n: "up" }), tip: 98, bend: [40, 112, -26], uses: ALL, thumb: "index" },
    pocket: { pad: (m) => ({ d: m.mid - m.rb, h: m.z - 2.6, n: "up" }), tip: 104, bend: [26, 42, 36], uses: [0, 1, 1, 0], thumb: [8, 9.7, 1.4] },
    pinch: { over: "side", pad: (m) => ({ d: m.a, h: 0.42 * m.z, n: "up" }), tip: 96, bend: [58, 26, 10], uses: ALL, thumb: "across", tilt: -28 },
    sloper: { wrap: { d: 0.16, turn: 20 }, uses: ALL, spread: 4.5, thumb: "wrap" },
    tips: { pad: (m) => ({ d: m.b, h: 0.66 * m.z, n: "up" }), tip: 84, bend: [12, 24, 18], uses: ALL, thumb: [7.6, 10, 1.2] },
    press: { press: 1, uses: ALL, thumb: [9.4, 8.2, 0.8] },
    loose: { bends: [[20, 34, 20], [28, 40, 24], [34, 46, 27], [40, 50, 28]], uses: [0, 0, 0, 0], thumb: [5.4, 11.2, 2.4] },
    fist: { bends: [[78, 98, 56], [80, 98, 56], [80, 98, 56], [76, 98, 56]], uses: [0, 0, 0, 0], thumb: [2.6, 9.6, 4.4] },
    ready: { bends: [[6, 22, 14], [8, 26, 16], [12, 28, 17], [18, 30, 18]], uses: [0, 0, 0, 0], thumb: [8.5, 9.9, 1.4] },
  };
  /* how much a grip asks of the pulley at the root of each finger, light 0 … 1 heavy: a sketch of the order, not a measurement */
  const PULLEY = { jug: 0.1, open: 0.2, clench: 0.5, half: 0.55, full: 1 };
  const FOLD = [[70, 96, 50], [74, 96, 50], [74, 96, 50], [66, 96, 50]];
  /* what a hand does on a hold nobody said anything about */
  const gripFor = (h) => h.grip || { jug: Math.sin((h.open ?? 90) * deg) < -0.72 ? "under" : "jug", edge: "half", sloper: "sloper", pinch: "pinch", pocket: "pocket", foot: "half" }[h.kind];

  /* a point of the hand's own frame in the room */
  const palmAt = (H, [t, f, p]) => add(H.W, add(add(mul(H.T, t), mul(H.F, f)), mul(H.P, p)));
  const palmed = (F, P, sg) => { const f = norm(F), p = flat(P, f); return { F: f, P: p, T: mul(cross(f, p), sg) }; };
  /* a finger bent by its three joints, [knuckle, middle, last] */
  function bent(H, i, [a, b, c], aside = 0) { const L = BONES[i], side = mul(H.T, Math.sin(aside * deg)), way = (x) => norm(add(add(mul(H.F, Math.cos(x * deg)), mul(H.P, Math.sin(x * deg))), side)), j = [palmAt(H, KNUCKLE[i])]; let x = 0; [a, b, c].forEach((v, k) => { x += v; j.push(add(j[k], mul(way(x), L[k]))); }); return j; }
  /* a finger whose pad lies at p on a surface that faces n, its last bone along way */
  function laid(H, i, p, n, way) { const L = BONES[i], root = palmAt(H, KNUCKLE[i]), end = add(add(p, mul(n, THICK[i][2])), mul(way, -L[2] * PAD)), r = ik(root, end, L[0], L[1], sub(H.F, mul(H.P, 0.6))); return [root, r.mid, r.end, add(r.end, mul(way, L[2]))]; }
  /* the same with some give: a finger that is too short for the place, or would go through the hold, takes it a little nearer
     the edge, or its last bone at another angle. put(shift) is the place, turned(x) the way of the last bone x degrees on */
  const jointsOf = (H, j) => { const a = [H.F, ...[0, 1, 2].map((k) => sub(j[k + 1], j[k]))].map((v) => Math.atan2(dot(v, H.P), dot(v, H.F)) / deg); return [0, 1, 2].map((k) => ((((a[k + 1] - a[k]) % 360) + 540) % 360) - 180); };
  const CAN = [[-30, 92], [0, 118], [-28, 80]];
  function fitted(H, i, h, put, n, turned) {
    let best = null; for (let s = 0; s < 3.3; s += 0.3) for (const x of [0, -12, 12, -24, 24, -36, 36, -48]) {
      const pad = put(s), j = laid(H, i, pad, n, turned(x)); let bad = 6 * past(len(sub(lv(j[2], j[3], PAD), add(pad, mul(n, THICK[i][2])))) - 0.05); jointsOf(H, j).forEach((v, k) => (bad += past(CAN[k][0] - v) / 10 + past(v - CAN[k][1]) / 10));
      for (let k = 0; k < 3; k++) for (const e of [0.12, 0.3, 0.45, 0.6, 0.75, 0.9]) if (pieceAt(h, lv(j[k], j[k + 1], e))) bad += 0.8;
      const cost = bad + s * 0.12 + Math.abs(x) * 0.006; if (!best || cost < best[0]) best = [cost, j]; if (bad < 0.01 && !x && !s) return j; }
    return best[1];
  }
  /* over: 0 … 1 how far the ball of the thumb comes forward and out, to lay the thumb over the fingers */
  function thumbTo(H, tip, out = 0.75, over = 0) { const root = palmAt(H, THUMB.root.map((v, i) => v + [1.7, 1.9, -1.2][i] * over)), [l1, l2, l3] = THUMB.bones.map((l) => l * (1 + 0.1 * over)), d = norm(sub(tip, root)), base = norm(add(add(d, mul(H.T, 0.16 * out + 0.12 * over)), mul(H.P, -0.32 * over))), j = add(root, mul(base, l1)), r = ik(j, tip, l2, l3, add(add(H.T, mul(H.F, 0.5)), mul(H.P, -1.6 * over))); return [root, j, r.mid, r.end]; }

  /* a thumb that holds nothing lies nearly straight, whichever way it points */
  const longThumb = (H, at) => { const root = palmAt(H, THUMB.root); return add(root, mul(norm(sub(palmAt(H, at), root)), 10.75)); };
  /* a hand on a hold: sg −1 the left, 1 the right; du: how far to the side on the hold; slip: so far it has slid, down over a round hold or out to the rim of an edge; → {W the wrist, F P T its frame, fingers, thumb, at: the middle of the pads} */
  function handOn(h, sg, du = 0, how = gripFor(h), slip = 0) {
    /* from pulling to pushing: the wrist goes up and over the edge while the hand turns */
    if (Array.isArray(how) && how[0] !== how[1] && how.includes("press")) { const [A, B] = how.slice(0, 2).map((k) => handOn(h, sg, du, k)), e = how[2], k = Math.sin(Math.PI * e), H = handBetween(A, B, e, add(lv(A.W, B.W, e), add(mul(h.N, 5 * k), mul(h.dir, 2 * k)))); return { ...H, load: 0, at: lv(A.at, B.at, e) }; }
    /* on its way from one grip to another on the same hold: [from, to, e]; the pads hardly move, the joints bend over */
    const [from, to, e] = Array.isArray(how) ? how : [how, how, 0], name = e < 0.5 ? from : to, g = from === to ? GRIPS[name] : { ...GRIPS[name], tip: lerp(GRIPS[from].tip, GRIPS[to].tip, e), bend: GRIPS[from].bend.map((v, i) => lerp(v, GRIPS[to].bend[i], e)) }, m = sizes(h), N = h.N, c = add(h.c, mul(SIDE, du)), thumbward = mul(cross(h.dir, mul(N, -1)), sg);
    const E = norm(spin(g.over === "side" ? mul(thumbward, -1) : h.dir, N, -(g.tilt || 0) * sg * deg)), way = (x) => add(mul(E, Math.cos(x * deg)), mul(N, -Math.sin(x * deg)));
    let H, fingers, thumb;
    if (g.wrap) {
      /* the whole hand laid on a round hold: palm and every bone follow the surface */
      const gap = (p) => { const q = inHold({ ...h, c }, p), v = Math.sqrt((q.s / m.a) ** 2 + (q.d / m.b) ** 2 + (q.h / m.z) ** 2) || 1e-6; return ((v - 1) * v) / Math.hypot(q.s / m.a ** 2, q.d / m.b ** 2, q.h / m.z ** 2); };
      const on = (d, r) => { let lo = 0, hi = m.z * 1.6 + 4; for (let i = 0; i < 20; i++) { const x = (lo + hi) / 2; if (gap(add(c, add(mul(h.dir, d), mul(N, x)))) < r) lo = x; else hi = x; } return add(c, add(mul(h.dir, d), mul(N, hi))); };
      const k0 = on(g.wrap.d * m.b - slip, 1.25), w0 = on(g.wrap.d * m.b - 8.4 - slip, 1.5), F = norm(sub(k0, w0)); H = { ...palmed(F, sub(way(90), mul(F, dot(way(90), F))), sg), sg }; H.W = sub(k0, add(mul(H.F, 9.4), mul(H.P, -0.25)));
      const crawl = (root, L, R, dir0, lat) => { const j = [root]; let x = -30; L.forEach((l, k) => { const at = (y) => add(j[k], mul(norm(add(add(mul(H.F, Math.cos(y * deg)), mul(H.P, Math.sin(y * deg))), lat)), l)); let lo = x, hi = x + 100; for (let i = 0; i < 14; i++) { const y = (lo + hi) / 2; if (gap(at(y)) > R[k]) lo = y; else hi = y; } x = lo; j.push(at(lo)); }); return j; };
      fingers = BONES.map((L, i) => crawl(palmAt(H, KNUCKLE[i]), L, THICK[i], 0, mul(H.T, Math.tan([1.4, 0.3, -0.8, -2][i] * g.spread * deg))));
      const root = palmAt(H, THUMB.root), tj = [root]; let dir = norm(add(mul(H.T, 0.9), mul(H.F, 0.75))); THUMB.bones.forEach((l, k) => { let p = add(tj[k], mul(dir, l)); for (let i = 0; i < 4; i++) { p = add(p, mul(H.P, gap(p) - THUMB.thick[k])); p = add(tj[k], mul(norm(sub(p, tj[k])), l)); } tj.push(p); }); thumb = tj;
    } else if (g.press) {
      /* the heel of the hand on top of the hold, fingers out to the side and over the front */
      const top = add(c, add(mul(h.dir, m.b), mul(N, 0.52 * m.z))); H = { ...palmed(add(mul(thumbward, -0.85), mul(N, 0.5)), mul(h.dir, -1), sg), sg }; H.W = add(top, add(mul(H.F, -3.6), mul(h.dir, 1.5)));
      fingers = BONES.map((_, i) => { let a = 0; const down = (x) => bent(H, i, [x, x * 0.7, x * 0.4], [6, 1, -4, -9][i]); for (let x = 0; x < 62; x += 2) { if (down(x).slice(1).some((p, k) => pieceAt({ ...h, c }, sub(p, mul(h.dir, THICK[i][k])), m))) break; a = x; } return down(Math.min(a, 34)); }); thumb = thumbTo(H, longThumb(H, g.thumb));
    } else if (g.bends) return null;
    else {
      const q0 = g.pad(m), q = slip && q0.n === "up" ? { ...q0, h: Math.min(q0.h + slip, m.z * 0.94) } : q0, n = q.n === "in" ? mul(N, -1) : E, last = way(g.tip), side = g.over === "side";
      /* the surface at the pads, looked for along its own normal */
      const base = (t, s = 0) => { const p = add(add(add(c, mul(E, (side ? 0 : q.d) + (q.n === "in" ? s : 0))), mul(N, q.h + (q.n === "in" ? 0 : s))), t); if (q.n === "in") return p; const start = h.kind === "pocket" ? add(p, mul(n, -0.8)) : add(add(c, mul(N, q.h + s)), t); return add(start, mul(n, edgeAlong({ ...h, c }, start, n, m.a + m.b + 6))); };
      const [a, b, d] = g.bend, L = BONES[1], phi = g.tip - a - b - d; H = { ...palmed(way(phi), way(phi + 90), sg), sg };
      const pads = KNUCKLE.map(([t]) => base(mul(H.T, t * 0.97)));
      const last2 = add(add(pads[1], mul(n, THICK[1][2])), mul(last, -L[2] * PAD)), root = sub(sub(last2, mul(way(phi + a + b), L[1])), mul(way(phi + a), L[0]));
      H.W = sub(root, add(add(mul(H.T, KNUCKLE[1][0]), mul(H.F, KNUCKLE[1][1])), mul(H.P, KNUCKLE[1][2])));
      if (from !== to) { const [A, B] = [from, to].map((k) => handOn(h, sg, du, k).fingers), pad = (j, i) => sub(lv(j[2], j[3], PAD), mul(n, THICK[i][2])); fingers = BONES.map((_, i) => laid(H, i, lv(pad(A[i], i), pad(B[i], i), e), n, norm(lv(sub(A[i][3], A[i][2]), sub(B[i][3], B[i][2]), e)))); }
      else fingers = BONES.map((_, i) => (g.uses[i] ? fitted(H, i, { ...h, c }, (s) => base(mul(H.T, KNUCKLE[i][0] * 0.97), s), n, (x) => way(g.tip + x)) : bent(H, i, g.rest || FOLD[i])));
      /* across the nail of the index finger and on to the middle one, pressing it down */
      const onIndex = () => { const [, , p, t] = fingers[0], q = fingers[1]; return add(lv(lv(p, t, 0.45), lv(q[2], q[3], 0.45), 0.3), mul(n, THICK[0][2] + THUMB.thick[2] * 0.7)); };
      if (from !== to) { const tip = (k) => (GRIPS[k].thumb === "index" ? onIndex() : longThumb(H, GRIPS[k].thumb)); const over = (k) => +(GRIPS[k].thumb === "index"); thumb = thumbTo(H, lv(tip(from), tip(to), e), 0.75, lerp(over(from), over(to), e)); }
      else if (g.thumb === "index") thumb = thumbTo(H, onIndex(), 0.75, 1);
      else if (g.thumb === "across") { const start = add(add(c, mul(N, 0.5 * m.z)), mul(H.T, 2.4)), f = mul(E, -1); thumb = thumbTo(H, add(add(start, mul(f, edgeAlong({ ...h, c }, start, f, m.a + 6) + THUMB.thick[2])), mul(N, -0.8)), 0.55); }
      else thumb = thumbTo(H, longThumb(H, (du && g.near) || g.thumb), du && g.near ? 0.25 : 0.75); /* beside another hand the thumb keeps close */
      H.at = lv(lv(pads[0], pads[3], 0.5), lv(pads[1], pads[2], 0.5), 0.5);
    }
    return { ...H, fingers, thumb, uses: g.uses, grip: name, load: lerp(PULLEY[from] ?? 0, PULLEY[to] ?? 0, e), at: H.at || palmAt(H, [0, 5, 1]) };
  }
  /* a hand on its own: fingers along F, the palm facing P */
  function handFree(W, F, P, sg, name = "loose") { const g = GRIPS[name], H = { ...palmed(F, P, sg), sg, W }; return { ...H, fingers: g.bends.map((b, i) => bent(H, i, b, [4, 1, -2, -6][i])), thumb: thumbTo(H, longThumb(H, g.thumb)), uses: g.uses, grip: name, at: palmAt(H, [0, 11, 1]) }; }
  const moved = (H, d) => ({ fingers: H.fingers.map((j) => j.map((p) => add(p, d))), thumb: H.thumb.map((p) => add(p, d)), at: add(H.at, d) });
  /* the same hand somewhere else, and between two hands: every joint crosses in the hand's own frame, the bones keep their length */
  const ownOf = (H, p) => { const q = sub(p, H.W); return [dot(q, H.T), dot(q, H.F), dot(q, H.P)]; };
  function handBetween(A, B, e, W = null, eF = e) {
    const F = add(mul(A.F, 1 - eF), mul(B.F, eF)), P = add(mul(A.P, 1 - eF), mul(B.P, eF)), H = { ...palmed(len(F) < 0.05 ? add(A.F, mul(A.P, 0.1)) : F, P, A.sg), sg: A.sg, W: W || lv(A.W, B.W, e) };
    const chain = (a, b, L) => { const j = []; a.forEach((p, k) => { const x = ownOf(A, p), y = ownOf(B, b[k]), q = palmAt(H, x.map((v, i) => lerp(v, y[i], e))); j.push(k ? add(j[k - 1], mul(norm(sub(q, j[k - 1])), L[k - 1])) : q); }); return j; };
    return { ...H, fingers: A.fingers.map((f, i) => chain(f, B.fingers[i], BONES[i])), thumb: chain(A.thumb, B.thumb, THUMB.bones), uses: e < 0.5 ? A.uses : B.uses, grip: e < 0.5 ? A.grip : B.grip, at: e < 0.5 ? A.at : B.at };
  }

  /* ── its picture from close by ──
     On the climber a hand is the round end of the arm (draw.js); the window draws it with its skin (skin.js). */
  const ROUND12 = [...Array(12)].map((_, i) => [Math.cos((i / 6) * Math.PI), Math.sin((i / 6) * Math.PI)]);
  const ballHull = (cam, balls) => path2(hull2(balls.flatMap(([p, r]) => { const [x, y] = cam.p(p); return ROUND12.map(([c, s]) => [x + r * c, y + r * s]); })));
  /* round two balls and the straight sides between them */
  function bonePath(cam, [p, r1], [q, r2]) {
    const [ax, ay] = cam.p(p), [bx, by] = cam.p(q), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), n = (v) => v.toFixed(2);
    if (l < Math.abs(r1 - r2) + 0.02) { const [x, y, r] = r1 > r2 ? [ax, ay, r1] : [bx, by, r2]; return `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`; }
    const w = Math.atan2(dy, dx), k = Math.acos((r1 - r2) / l), at = (x, y, r, a) => `${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}`;
    return `M${at(ax, ay, r1, w - k)}L${at(bx, by, r2, w - k)}A${n(r2)} ${n(r2)} 0 ${k > Math.PI / 2 ? 1 : 0} 1 ${at(bx, by, r2, w + k)}L${at(ax, ay, r1, w + k)}A${n(r1)} ${n(r1)} 0 ${k < Math.PI / 2 ? 1 : 0} 1 ${at(ax, ay, r1, w - k)}Z`;
  }
  function palmBalls(H) { return [[palmAt(H, [2, 0.4, 0]), 1.55], [palmAt(H, [-1.9, 0.4, 0]), 1.45], ...KNUCKLE.map((k, i) => [palmAt(H, k), THICK[i][0] * 1.06]), [palmAt(H, [2.6, 4.2, 0.6]), 1.3], [palmAt(H, [-2.7, 3.6, 0.4]), 1.25]]; }
  /* every finger on its own, with its joints, its nail and the folds over the knuckles */
  function nearHandSvg(cam, H, ink = 0.62, { crease = 0.42, rim = 0.5 } = {}) {
    const fillOf = (d, w) => `<path d="${d}" fill="${SKIN}" stroke="${INK}" stroke-width="${w * 2}" stroke-linejoin="round"/><path d="${d}" fill="${SKIN}"/>`, fold = (a, b, w = crease) => line2([a, b], "#b5654f", w), back = dot(H.P, cam.C) < 0;
    const digit = (j, R, up) => { const d = [0, 1, 2].map((k) => bonePath(cam, [j[k], R[k] * 1.03], [j[k + 1], R[Math.min(2, k + 1)] * (k === 2 ? 0.88 : 1)])).join(""), way = [0, 1, 2].map((k) => norm(sub(j[k + 1], j[k]))); let s = fillOf(d, ink);
      for (const k of [1, 2]) { const w = norm(add(way[k - 1], way[k])), side = norm(cross(w, up)), out = flat(up, w), see = dot(out, cam.C), at = (x, y) => cam.p(add(j[k], add(mul(w, x), add(mul(side, y), mul(out, R[k] * 0.5))))); if (see > 0.15) s += fold(at(-0.16, -R[k] * 0.5), at(-0.16, R[k] * 0.5)) + fold(at(0.2, -R[k] * 0.42), at(0.2, R[k] * 0.42)); else if (see < -0.3) { const q = (y) => cam.p(add(j[k], add(mul(side, y), mul(out, -R[k] * 0.6)))); s += fold(q(-R[k] * 0.7), q(R[k] * 0.7)); } }
      const out = flat(up, way[2]), side = norm(cross(way[2], out)); if (dot(out, cam.C) > 0.05) { const c = add(lv(j[2], j[3], 0.7), mul(out, R[2] * 0.62)), nail = ring(14, (a) => cam.p(add(c, add(mul(way[2], 0.62 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6), mul(side, R[2] * 0.62 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6))))); s += `<path d="${path2(nail)}" fill="#ffeee6" stroke="#b5654f" stroke-width="${crease === 0.42 ? ".4" : crease}"/>`; }
      return s; };
    const up = mul(H.P, -1), upAt = (j) => { const w = norm(sub(j[3], j[2])); return flat(norm(add(up, mul(H.F, 0.9 * past(-dot(w, H.F)) + 0.9 * past(dot(w, H.P))))), w); }, list = H.fingers.map((j, i) => [cam.d(lv(j[1], j[2], 0.5)), digit(j, THICK[i], upAt(j))]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("");
    const palm = fillOf(ballHull(cam, palmBalls(H)), ink * rim), roots = KNUCKLE.map((k, i) => { const p = cam.p(lv(palmAt(H, k), H.fingers[i][1], 0.12)), r = THICK[i][0] * 0.9; return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r.toFixed(2)}" fill="${SKIN}"/>`; }).join(""), knuckles = back ? KNUCKLE.map((k, i) => { const c = palmAt(H, [k[0], k[1] - 0.1, -THICK[i][0] * 0.7]), a = cam.p(add(c, mul(H.T, -0.45))), b = cam.p(add(c, mul(H.T, 0.45))); return fold(a, b); }).join("") : fold(cam.p(palmAt(H, [2.3, 6.4, 0.9])), cam.p(palmAt(H, [-2.2, 7.2, 0.9]))) + fold(cam.p(palmAt(H, [1.2, 6.6, 0.9])), cam.p(palmAt(H, [0.4, 1.4, 0.9])));
    const thumb = digit(H.thumb, THUMB.thick, flat(add(mul(H.T, 0.7), mul(H.P, -0.5)), norm(sub(H.thumb[3], H.thumb[2])))), ball = `<path d="${ballHull(cam, [[palmAt(H, [1.3, 3.6, 0.3]), 1.2], [lv(H.thumb[0], H.thumb[1], 0.5), 1.15]])}" fill="${SKIN}"/>`, thumbFirst = cam.d(H.thumb[2]) < cam.d(palmAt(H, [0, 5, 0]));
    return (thumbFirst ? thumb : "") + (back ? list + palm + roots + knuckles : palm + knuckles + list + roots) + (thumbFirst ? "" : thumb + ball);
  }
  /* ── the climber ──
     The follow-along figure's bones. What is given: where hands and feet touch, where the pelvis should be (to the side, up
     the wall, off the wall), how far it is turned, how straight the arms are. What follows: the trunk, the shoulders, elbows
     and knees. The trunk is found by least squares: arms as long as asked and never longer than an arm, legs never longer
     than a leg, nothing in the wood; the pelvis gives way when a limb would not reach. */
  const REACH = { arm: D.uarm + D.farm - 0.12, leg: D.thigh + D.shank - 0.5 };
  /* the share of the body weight in each part, and where along the bone its middle lies (de Leva's table, men) */
  const SHARE = { head: 0.0694, trunk: 0.4346, uarm: 0.0271, farm: 0.0162, hand: 0.0061, thigh: 0.1416, shank: 0.0433, foot: 0.0137 };
  function massOf(P) {
    let c = add(mul(P.head, SHARE.head), mul(lv(P.pel, P.sc, 0.55), SHARE.trunk));
    for (const k of ["L", "R"]) { const s = P[k]; for (const [p, m] of [[lv(s.sh, s.elbow, 0.577), SHARE.uarm], [lv(s.elbow, s.hand, 0.457), SHARE.farm], [s.hand, SHARE.hand], [lv(s.hip, s.knee, 0.41), SHARE.thigh], [lv(s.knee, s.ankle, 0.446), SHARE.shank], [lv(s.heel, s.toe, 0.442), SHARE.foot]]) c = add(c, mul(p, m)); }
    return c;
  }
  /* a climbing shoe: 15 from ankle to toe along the sole's line d, the ankle 6.5 above it; n is up out of the shoe */
  const SHOE_AT = { fore: 14, back: 6, high: 6.5, half: 3.6 };
  const footFrom = (tip, d, n, flat = 0, pole = null) => ({ tip, d, n, flat: +flat, pole, ankle: add(add(tip, mul(d, -SHOE_AT.fore)), mul(n, SHOE_AT.high)), toe: tip, heel: add(tip, mul(d, -SHOE_AT.fore - SHOE_AT.back)) });
  /* standing on a point c with the toes: `turn` 0 points straight at the wall, above 0 outward (the inside edge stands),
     below 0 inward (the outside edge stands). `drop` lowers the heel; `past`: so much of the shoe is beyond the point. */
  function footOn(s, c, sg, turnBy, drop = -6, past = 0) {
    const a = turnBy * deg, d0 = add(mul(s.N, -Math.cos(a)), mul(SIDE, sg * Math.sin(a))), n0 = flat(add(mul(s.U, 0.6), mul(UP, 0.4)), d0), p = drop * deg;
    const d = add(mul(d0, Math.cos(p)), mul(n0, Math.sin(p))), n = add(mul(n0, Math.cos(p)), mul(d0, -Math.sin(p)));
    return footFrom(add(add(c, mul(n0, SHOE_AT.half + 0.6)), mul(d0, past - 1.5)), d, n, past > 0);
  }
  /* a foot that hooks: `heel` lies over the hold with the back of the shoe, toes up and a little out; `toe` has the top of the toes under
     it. `pole`: where the knee goes; `at`: where the shoe touches */
  function footHook(s, h, sg, kind) {
    const out = mul(SIDE, sg), of = (o, u, n) => add(mul(out, o), add(mul(s.U, u), mul(s.N, n))), heel = kind === "heel";
    const n = norm(heel ? of(-0.66, 0.66, 0.24) : of(-0.6, 0.78, 0.2)), d = flat(heel ? of(0.66, 0.7, 0.28) : of(0.85, 0.5, -0.25), n), at = heel ? add(h.foot, mul(s.U, 0.4)) : add(h.under, add(mul(s.U, -0.4), mul(s.N, 1)));
    const ankle = heel ? add(at, add(mul(d, 6), mul(n, 3.4))) : add(at, add(mul(d, -9), mul(n, 1.5)));
    return { ...footFrom(add(ankle, add(mul(d, SHOE_AT.fore), mul(n, -SHOE_AT.high))), d, n, 1, heel ? of(0.6, 0.85, -0.35) : of(0, 1, 0.1)), at, hook: kind };
  }
  /* between two feet: the way the knee goes changes over with them */
  const poleOf = (A, B, e) => { const a = A.pole ? mul(A.pole, 1 - e) : null, b = B.pole ? mul(B.pole, e) : null; return a && b ? add(a, b) : a || b; };
  /* least squares by Levenberg's steps with a numerical slope */
  function settle(fn, x, rounds = 24) {
    let r = fn(x), c = r.reduce((s, v) => s + v * v, 0), damp = 1e-3; const n = x.length;
    for (let it = 0; it < rounds; it++) {
      const J = x.map((_, j) => { const y = [...x]; y[j] += 1e-4; return fn(y).map((v, i) => (v - r[i]) / 1e-4); });
      const H = J.map((a) => J.map((b) => a.reduce((s, v, i) => s + v * b[i], 0))), g = J.map((a) => -a.reduce((s, v, i) => s + v * r[i], 0));
      let better = false;
      for (let k = 0; k < 14 && !better; k++) { const dx = linear(H.map((row, i) => row.map((v, j) => (i === j ? v * (1 + damp) + 1e-9 : v))), g), y = x.map((v, i) => v + dx[i]), q = fn(y), e = q.reduce((s, v) => s + v * v, 0);
        if (e < c) { better = true; const small = c - e < 1e-7 * c + 1e-10; x = y; r = q; c = e; damp = Math.max(1e-7, damp / 5); if (small) return x; } else damp *= 8; }
      if (!better) break;
    }
    return x;
  }
  /* the bend that keeps a joint off the wall: its pole is swung away from the wood just as far as it has to be */
  function clearOf(w, N, root, end, a, b, pole, room) {
    const j = (k) => ik(root, end, a, b, add(pole, mul(N, k))); let q = j(0); if (w.high(q.mid) >= room) return q;
    let lo = 0, hi = 3; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (w.high(j(m).mid) >= room) hi = m; else lo = m; }
    return j(hi);
  }
  const past = (v) => Math.max(0, v);
  /* how far a point is from the bone between a and b */
  const offBone = (p, a, b) => { const d = sub(b, a), h = clamp01(dot(sub(p, a), d) / (dot(d, d) || 1)); return len(sub(p, add(a, mul(d, h)))); };
  /* o: {pel: [u, v, out], twist, lean, side, armL, armR, hands: {L, R}, feet: {L, R}, chin}
       twist   degrees, above 0 the right hip turns to the wall (the body looks left)
       lean    the trunk toward the wall, side: to the right, in degrees; both give way to the arms
       shrug   centimetres a raised arm takes its shoulder along: 6 at ease, less with the shoulders set, more hanging in them
       armL    how straight the arm is when it holds: 1 straight, 0.6 well bent; null leaves it free
     `prior`: what the search should stay close to, so that the trunk does not flip from one good posture to another.
     `reach` lists the places a limb has to reach and how much that counts: while a hand is on its way the body already
     goes along to where it is going.
     A hand is {p, on, free} with its elbow's pole, a foot {foot, on}; a limb that hangs from the body has `rel` instead: for
     a hand [out to its side, along the trunk, forward] from the shoulder, for a foot the same from the hip. */
  function climber(w, o) {
    const s = o.face == null ? w.seg(o.pel[1]) : w.segs[o.face], { U, N } = s, IN = mul(N, -1), want = add(add(s.at, mul(U, o.pel[1] - s.v0)), add(mul(SIDE, o.pel[0]), mul(N, o.pel[2]))), tw = o.twist || 0, ref = norm(add(mul(U, 0.65), mul(UP, 0.35)));
    const latOf = (a) => add(mul(SIDE, Math.cos(a)), mul(IN, Math.sin(a))), KEY = ["L", "R"], sgOf = { L: -1, R: 1 };
    const shape = (x) => {
      const pel = add(want, add(add(mul(SIDE, x[0]), mul(U, x[1])), mul(N, x[2]))), T = norm(add(ref, add(mul(SIDE, x[3]), mul(N, x[4])))), sc = add(pel, mul(T, D.torso));
      const hipLat = norm(add(mul(flat(latOf(tw * deg), T), 0.5), mul(latOf(tw * deg), 0.5))), shLat = flat(latOf((tw * 0.62 + (o.sho || 0)) * deg + x[5]), T);
      const out = { pel, T, sc, hipLat, shLat };
      for (const k of KEY) { const h = o.hands[k], b = add(sc, mul(shLat, sgOf[k] * D.shW)); let sh = b;
        /* a raised arm takes its shoulder along */
        if (h.p) { const e = norm(sub(h.p, b)); const up = clamp01(dot(e, T)); sh = add(add(b, mul(e, (o.shrug ?? 6) * up)), mul(shLat, -sgOf[k] * 3 * up)); }
        out[k] = { sh, hip: add(pel, mul(hipLat, sgOf[k] * D.hipW)) }; }
      return out;
    };
    const nape = add(mul(N, 0.12 + (o.chin || 0)), mul(SIDE, o.nod || 0)), lean0 = -Math.tan((o.lean || 0) * deg), side0 = Math.tan((o.side || 0) * deg);
    const miss = (x) => {
      const q = shape(x), r = [x[0] * 0.9, x[1] * 0.5, x[2] * 1.1, (x[3] - side0) * (o.stiff || 7), (x[4] - lean0) * (o.stiff || 7), x[5] * 9];
      for (const k of KEY) {
        const h = o.hands[k], f = o.feet[k], arm = o["arm" + k];
        /* a long arm goes up beside the head, and the hand of a bent one is on its own side of the breastbone: the trunk goes over for them */
        if (h.p) { const l = len(sub(h.p, q[k].sh)), on = (h.on || 0.4) * (1 - (h.free || 0)); r.push(1.4 * on * past(15 - offBone(add(q.sc, mul(norm(add(q.T, nape)), 19)), q[k].sh, h.p))); r.push(0.8 * on * clamp01((50 - l) / 16) * past(5 - sgOf[k] * dot(sub(h.p, q.sc), q.shLat))); }
        /* a hand in front of the chest needs its room between the chest and the wood */
        if (h.p) r.push(1.6 * (h.on || 0.4) * past(16 - offBone(h.p, q.pel, q.sc)));
        if (h.p) { const l = len(sub(h.p, q[k].sh)); r.push(6 * past(17 - l)); if (arm != null) r.push(1.3 * h.on * (l - arm * REACH.arm)); }
        if (f.foot) { const l = len(sub(f.foot.ankle, q[k].hip)); r.push(5 * past(26 - l)); }
        for (const [p, k2] of h.reach || []) r.push(30 * k2 * past(len(sub(p, q[k].sh)) - REACH.arm));
        for (const [p, k2] of f.reach || []) r.push(30 * k2 * past(len(sub(p, q[k].hip)) - REACH.leg));
        r.push(3 * past(8 - w.high(q[k].sh)), 3 * past(7.5 - w.high(q[k].hip)));
      }
      if (o.prior) o.prior.slice(0, 6).forEach((v, i) => r.push((x[i] - v) * (i < 3 ? 2.4 : i < 5 ? 60 : 40)));
      r.push(3 * past(13 - w.high(q.sc)), 3 * past(12.5 - w.high(q.pel)), 2 * past(13 - w.high(add(q.sc, mul(q.T, 19)))));
      return r;
    };
    let x = settle(miss, o.prior ? o.prior.slice(0, 6) : [0, 0, 0, side0, lean0, 0]), q = shape(x);
    const short = () => Math.max(0, ...KEY.flatMap((k) => [...(o.hands[k].reach || []).map(([p, j]) => (j > 0.9 ? len(sub(p, q[k].sh)) - REACH.arm : 0)), ...(o.feet[k].reach || []).map(([p, j]) => (j > 0.9 ? len(sub(p, q[k].hip)) - REACH.leg : 0))]));
    for (let i = 1; i < 4 && short() > 0.4; i++) { x = settle(miss, x.map((v, j) => v + [0.7, -1.1, 0.9, 0.03, -0.04, 0.02][j] * i), 40); q = shape(x); }
    const T = q.T, chest = cross(T, q.shLat), belly = cross(T, q.hipLat);
    let headDir = norm(add(T, nape)), head = add(q.sc, mul(headDir, 19));
    const P = { pel: q.pel, sc: q.sc, head, T, chest, belly, hipLat: q.hipLat, shLat: q.shLat };
    for (const k of KEY) {
      const sg = sgOf[k], h = o.hands[k], f = o.feet[k], sh = q[k].sh, hip = q[k].hip;
      const own = (r, lat, fwd, from) => add(from, add(add(mul(lat, sg * r[0]), mul(T, r[1])), mul(fwd, r[2])));
      let hand = h.p, pole = h.pole; if (h.rel) { const b = own(h.rel, q.shLat, chest, sh), pb = add(add(mul(T, -0.5), mul(q.shLat, sg * 0.45)), mul(chest, -0.9)); hand = hand ? add(lv(hand, b, h.free), add(mul(N, h.lift || 0), mul(SIDE, h.out || 0))) : b; pole = pole ? lv(pole, pb, h.free) : pb; hand = add(hand, mul(N, past(6.5 - w.high(hand)) * h.free)); }
      let foot = f.foot; if (f.rel) { const a = own(f.rel, q.hipLat, belly, hip), d = norm(add(mul(belly, 0.55), add(mul(UP, -0.75), mul(q.hipLat, sg * 0.25)))), n = flat(add(mul(UP, 0.5), mul(belly, 0.8)), d), b = footFrom(add(add(a, mul(d, SHOE_AT.fore)), mul(n, -SHOE_AT.high)), d, n);
        foot = foot ? footFrom(add(lv(foot.tip, b.tip, f.free), mul(N, f.lift || 0)), norm(lv(foot.d, b.d, f.free)), flat(norm(lv(foot.n, b.n, f.free)), norm(lv(foot.d, b.d, f.free))), foot.flat * (1 - f.free), poleOf(foot, b, f.free)) : b; const deep = past(5 - w.high(foot.tip)) * f.free; if (deep) foot = footFrom(add(foot.tip, mul(N, deep)), foot.d, foot.n, foot.flat, foot.pole); }
      /* a hand on its way does not go past the ear: it goes up beside the head and no further back than the shoulder, the elbow out to its side */
      if (h.by) { const k = ease(clamp01(Math.min(h.by, 1 - h.by) / 0.5)), d = sub(hand, P.head), most = (a, b, s = 3) => b + s * Math.log(1 + Math.exp((a - b) / s)), level = dot(d, T), wide = 20 * ease(clamp01((54 - Math.abs(level + 4)) / 40)), a = dot(d, q.shLat) * sg, f = dot(sub(hand, sh), chest);
        hand = add(hand, add(mul(q.shLat, sg * k * (wide ? most(a, wide) - a : 0)), mul(chest, k * ease(clamp01((level + 26) / 20)) * Math.min(past(w.high(hand) - 7), most(f, 3) - f))));
        pole = add(mul(norm(pole), 1 - 0.95 * k), mul(norm(add(mul(q.shLat, sg * 0.9), add(mul(T, -0.5), mul(chest, 0.1)))), 0.95 * k)); }
      /* and past the shoulder, not through it */
      if (!h.on) { const d = sub(hand, sh), l = len(d); if (l < 17) hand = add(sh, mul(norm(add(d, add(mul(q.shLat, sg * 6), mul(N, 4)))), 17)); }
      if (o.wing && h.on) pole = add(pole, mul(add(mul(q.shLat, sg * 2.4), mul(T, 0.7)), o.wing));
      const arm = clearOf(w, N, sh, hand, D.uarm, D.farm, pole, 5);
      /* the knee goes where the toes point, a little up, and out to the side rather than through the wall */
      let kp = add(foot.d, add(mul(UP, 0.35), mul(belly, 0.25))); if (foot.pole) kp = add(mul(norm(kp), past(1 - len(foot.pole))), foot.pole); let leg = clearOf(w, N, hip, foot.ankle, D.thigh, D.shank, kp, 7.5);
      /* an ankle bends so far; beyond that the heel comes up, unless the whole sole is on the hold */
      const shin = Math.acos(Math.min(1, Math.max(-1, dot(norm(sub(leg.mid, foot.ankle)), foot.n)))) / deg, more = past(shin - 58) * 0.62 * (1 - foot.flat);
      if (more && dot(sub(leg.mid, foot.ankle), foot.d) > 0) { const a = cross(foot.d, foot.n), r = -more * deg; foot = footFrom(foot.tip, spin(foot.d, a, r), spin(foot.n, a, r)); leg = clearOf(w, N, hip, foot.ankle, D.thigh, D.shank, kp, 7.5); }
      const gone = sub(leg.end, foot.ankle);
      P[k] = { sh, elbow: arm.mid, hand: arm.end, hip, knee: leg.mid, ankle: leg.end, toe: add(foot.toe, gone), heel: add(foot.heel, gone), foot: { ...foot, tip: add(foot.tip, gone) }, missH: len(sub(arm.end, hand)), missF: len(gone) };
    }
    { const deep = past(10.5 - w.high(P.head)); if (deep) P.head = add(q.sc, mul(norm(add(sub(P.head, q.sc), mul(N, deep * 1.2))), 19)); }
    const loose = Object.fromEntries(KEY.map((k) => { const h = o.hands[k], f = o.feet[k], on = (m) => (m.by ? Math.sin(Math.PI * m.by) ** 0.5 : 0); return [k, [Math.max(h.free ?? 0, on(h)), Math.max(f.free ?? 0, on(f))]]; }));
    for (const k of KEY) if (o.hands[k].palm) P[k].palm = o.hands[k].palm;
    if (o.plain) { P.mass = massOf(P); return P; } Object.assign(P, untangle(w, P, loose, o.inWay, o.prior ? o.prior.slice(6) : null)); x = [...x.slice(0, 6), ...P.way]; x.loose = [...loose.L, ...loose.R];
    P.mass = massOf(P); P.give = Math.hypot(x[0], x[1], x[2]); P.x = x;
    return P;
  }
  /* the whole figure moved, or turned about a line through c along the unit vector a */
  const POINTS = ["sh", "elbow", "hand", "hip", "knee", "ankle", "toe", "heel"], WAYS = ["T", "chest", "belly", "hipLat", "shLat"];
  function carried(P, on, way = (v) => v) {
    const out = { ...P, pel: on(P.pel), sc: on(P.sc), head: on(P.head), mass: on(P.mass) }; for (const k of WAYS) out[k] = way(P[k]);
    for (const k of ["L", "R"]) { const s = P[k]; out[k] = { ...s, foot: { ...s.foot, d: way(s.foot.d), n: way(s.foot.n), tip: on(s.foot.tip) } }; for (const j of POINTS) out[k][j] = on(s[j]); }
    return out;
  }
  /* a figure that was turned or blended may have a knee or an elbow in the wood: they give way, hands and feet stay */
  function cleared(w, P) {
    const out = { ...P }; let any = false;
    for (const k of ["L", "R"]) { const s = { ...P[k] }, q = { ...s }, N = w.near(s.knee).s.N, pole = (a, j, b) => sub(j, lv(a, b, 0.5));
      if (w.high(s.knee) < 7.5) { q.knee = clearOf(w, N, s.hip, s.ankle, D.thigh, D.shank, norm(pole(s.hip, s.knee, s.ankle)), 7.5).mid; any = true; }
      if (w.high(s.hand) < 2.5) { q.hand = add(s.hand, mul(N, 3 - w.high(s.hand))); const r = ik(s.sh, q.hand, D.uarm, D.farm, pole(s.sh, s.elbow, s.hand)); q.hand = r.end; q.elbow = s.elbow = r.mid; any = true; }
      if (w.high(s.elbow) < 5) { q.elbow = clearOf(w, N, s.sh, q.hand, D.uarm, D.farm, norm(pole(s.sh, s.elbow, q.hand)), 5).mid; any = true; } out[k] = q; }
    if (any) out.mass = massOf(out); return any ? out : P;
  }
  const shifted = (P, d) => carried(P, (v) => add(v, d));
  const turned = (P, c, a, w) => carried(P, (v) => add(c, spin(sub(v, c), a, w)), (v) => spin(v, a, w));
  /* between two postures: the ends of the limbs and the trunk go across, the bones keep their length. e: how far, one number or
     {body, leg} with the legs (or each of them: [left, right]) at a pace of their own */
  function between2(A, B, by) {
    const e = by.body ?? by, own = (k) => { const l = by.leg ?? e; return Array.isArray(l) ? l[k === "L" ? 0 : 1] : l; };
    const m = (f) => lv(f(A), f(B), e), pel = m((P) => P.pel), T = norm(m((P) => norm(sub(P.sc, P.pel)))), sc = add(pel, mul(T, D.torso)), hipLat = flat(m((P) => P.hipLat), T), shLat = flat(m((P) => P.shLat), T);
    const P = { pel, sc, head: add(sc, mul(norm(m((P) => norm(sub(P.head, P.sc)))), 19)), T, hipLat, shLat, chest: cross(T, shLat), belly: cross(T, hipLat) };
    for (const k of ["L", "R"]) {
      const f = (g) => lv(g(A[k]), g(B[k]), e), leg = own(k), low = (g) => lv(g(A[k]), g(B[k]), leg), tip = add(pel, lv(sub(A[k].foot.tip, A.pel), sub(B[k].foot.tip, B.pel), leg)), sh = add(sc, lv(sub(A[k].sh, A.sc), sub(B[k].sh, B.sc), e)), hip = add(pel, mul(hipLat, (k === "L" ? -1 : 1) * D.hipW));
      const out = (a, j, b) => sub(j, lv(a, b, 0.5)), d = norm(low((s) => s.foot.d)), n = flat(low((s) => s.foot.n), d), foot = footFrom(tip, d, n);
      const arm = ik(sh, f((s) => s.hand), D.uarm, D.farm, f((s) => out(s.sh, s.elbow, s.hand))), bone = ik(hip, foot.ankle, D.thigh, D.shank, low((s) => out(s.hip, s.knee, s.ankle))), gone = sub(bone.end, foot.ankle);
      P[k] = { sh, elbow: arm.mid, hand: arm.end, hip, knee: bone.mid, ankle: bone.end, toe: add(foot.toe, gone), heel: add(foot.heel, gone), foot: { ...foot, tip: add(foot.tip, gone) }, missH: len(sub(arm.end, f((s) => s.hand))), missF: len(gone) };
    }
    P.mass = massOf(P); P.give = 0; return P;
  }
  /* ── nobody goes through themselves ──
     A posture says where hands and feet are and where the trunk is; between them an elbow may lie anywhere on a circle round the
     line from shoulder to hand, a knee on one round the line from hip to ankle. Here they are swung on that circle, away from
     whatever they would run into: the head, the trunk, the other limbs, a hold, the wood. The head gives way as far as a neck
     bends, and a hand or a foot that is on its way or hangs goes round. All of it by least squares: no further from the posture
     asked for than it takes. The bars are as thick as the climber on the standing wall (tests/climb_clash.mjs measures the same). */
  const BULK = { head: 9.7, trunk: 6.1, uarm: [4.2, 3.8], farm: [3.8, 2.6], palm: 2.8, thigh: [6.2, 5.4], shank: [5, 4.3], shoe: 3.6 };
  /* how far apart two bones are, and where: [distance, along the first, along the second] */
  function bonesGap(a, b, c, d) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = d.x - c.x, vy = d.y - c.y, vz = d.z - c.z, wx = a.x - c.x, wy = a.y - c.y, wz = a.z - c.z;
    const A = ux * ux + uy * uy + uz * uz, B = ux * vx + uy * vy + uz * vz, C = vx * vx + vy * vy + vz * vz, E = ux * wx + uy * wy + uz * wz, F = vx * wx + vy * wy + vz * wz, den = A * C - B * B;
    let s = den > 1e-9 ? clamp01((B * F - C * E) / den) : 0, t = C > 1e-9 ? (B * s + F) / C : 0;
    if (t < 0) { t = 0; s = A > 1e-9 ? clamp01(-E / A) : 0; } else if (t > 1) { t = 1; s = A > 1e-9 ? clamp01((B - E) / A) : 0; }
    return [Math.hypot(wx + ux * s - vx * t, wy + uy * s - vy * t, wz + uz * s - vz * t), s, t];
  }
  const barsInto = (p, q) => { const [d, s, t] = bonesGap(p.a, p.b, q.a, q.b); return p.ra + (p.rb - p.ra) * s + q.ra + (q.rb - q.ra) * t - d; };
  /* the trunk is a plate: at any height a straight line from its left edge to its right one */
  function barIntoTrunk(p, q) {
    const at = (h) => { const [d, s] = bonesGap(p.a, p.b, lv(q.l0, q.l1, h), lv(q.r0, q.r1, h)); return p.ra + (p.rb - p.ra) * s + BULK.trunk - d; };
    let best = 0, deep = at(0); for (const h of [0.33, 0.67, 1]) { const v = at(h); if (v > deep) { deep = v; best = h; } }
    for (const k of [0.17, 0.08]) for (const h of [best - k, best + k]) if (h > 0 && h < 1) { const v = at(h); if (v > deep) { deep = v; best = h; } }
    return deep;
  }
  /* a hold is a block; a bar is looked at in seven places, in the block's own three ways */
  function barIntoHold(p, h) {
    const m = h.mid, on = (v, w) => (v.x - m.x) * w.x + (v.y - m.y) * w.y + (v.z - m.z) * w.z, ax = on(p.a, h.along), ay = on(p.a, h.dir), az = on(p.a, h.N), bx = on(p.b, h.along) - ax, by = on(p.b, h.dir) - ay, bz = on(p.b, h.N) - az;
    let deep = -99; for (let i = 0; i <= 6; i++) { const e = i / 6, x = Math.abs(ax + bx * e) - h.ha, y = Math.abs(ay + by * e) - h.hb, z = Math.abs(az + bz * e) - h.hc, u = x > 0 ? x : 0, v = y > 0 ? y : 0, w = z > 0 ? z : 0, out = Math.sqrt(u * u + v * v + w * w), d = p.ra + (p.rb - p.ra) * e - (out > 0 ? out : Math.max(x, y, z)); if (d > deep) deep = d; }
    return deep;
  }
  /* how far a point is from a bar: a hold that is far from it is left out before anything is worked out for the two */
  const farFrom = (q, { a, b }) => { const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, wx = q.x - a.x, wy = q.y - a.y, wz = q.z - a.z, l = ux * ux + uy * uy + uz * uz, e = l > 0 ? clamp01((ux * wx + uy * wy + uz * wz) / l) : 0; return Math.hypot(wx - ux * e, wy - uy * e, wz - uz * e); };
  const blockOf = (h) => (h.block ||= { mid: add(h.c, mul(h.N, h.k.deep * h.big * 0.42)), along: h.along, dir: h.dir, N: h.N, ha: h.k.w * 0.45 * h.big, hb: h.k.d * 0.45 * h.big, hc: h.k.deep * 0.42 * h.big });
  /* P: the figure; loose: {L: [hand, foot], R: …} how free each is to go elsewhere, 0 on its hold … 1; holds: those in the way, for
     each limb ("LH", …). was: the answer it should stay close to. → the figure, with `way`: the answer */
  const UNTANGLED = 18, ROOM = 1.3;
  function untangle(w, P, loose, holds = null, was = null) {
    const T = P.T, side = P.shLat, chest = P.chest, head0 = norm(sub(P.head, P.sc)), waist = (sg) => add(add(P.pel, mul(P.hipLat, sg * 6.6)), mul(T, 6)), neck = (k) => add(lv(P[k].sh, P.sc, 0.24), mul(T, -1.5)), plate = { l0: neck("L"), r0: neck("R"), l1: waist(-1), r1: waist(1) };
    const bent = (root, j, end) => { const u = norm(sub(end, root)), d = sub(j, root); return norm(sub(d, mul(u, dot(d, u)))); };
    const base = Object.fromEntries(["L", "R"].map((k) => { const s = P[k]; return [k, { arm: bent(s.sh, s.elbow, s.hand), leg: bent(s.hip, s.knee, s.ankle), palm: s.palm ? sub(s.palm, s.hand) : null }]; }));
    /* 0, 1 the head to the side and forward; then for each side [elbow, hand × 3, knee, foot × 3]. A figure is five pieces, each with
       numbers of its own: the head, then arm and leg, left and right */
    const PIECES = [[0, 1], [2, 3, 4, 5], [6, 7, 8, 9], [10, 11, 12, 13], [14, 15, 16, 17]], pieceOf = (n) => (n === "head" ? 0 : 1 + (n[0] === "R" ? 2 : 0) + ("tso".includes(n[1]) ? 1 : 0)), bar = (a, b, r) => ({ a, b, ra: r[0], rb: r[1] });
    const put = (c, d) => {
      if (!c) { const h = add(P.sc, mul(norm(add(head0, add(mul(side, d[0]), mul(chest, d[1])))), 19)); return { at: { head: h }, head: { a: h, b: h, ra: BULK.head, rb: BULK.head } }; }
      const k = c < 3 ? "L" : "R", sg = c < 3 ? -1 : 1, s = P[k], [n] = PIECES[c], [fh, ff] = loose[k], swung = (root, end, a, b, pole, x) => ik(root, end, a, b, spin(pole, norm(sub(end, root)), x * sg));
      if (c % 2) { const hand = fh ? add(s.hand, mul(add(add(mul(side, sg * d[n + 1]), mul(T, d[n + 2])), mul(chest, d[n + 3])), fh)) : s.hand, arm = swung(s.sh, hand, D.uarm, D.farm, base[k].arm, d[n]), palm = add(arm.end, base[k].palm || mul(norm(sub(arm.end, arm.mid)), 7));
        return { at: { elbow: arm.mid, hand: arm.end }, u: bar(s.sh, arm.mid, BULK.uarm), f: bar(arm.mid, arm.end, BULK.farm), p: bar(arm.end, palm, [BULK.palm, BULK.palm]) }; }
      const off = ff ? mul(add(add(mul(P.hipLat, sg * d[n + 1]), mul(T, d[n + 2])), mul(P.belly, d[n + 3])), ff) : null, leg = swung(s.hip, off ? add(s.ankle, off) : s.ankle, D.thigh, D.shank, base[k].leg, d[n]), F = (f, h) => add(add(leg.end, mul(s.foot.d, f)), mul(s.foot.n, h));
      return { at: { knee: leg.mid, ankle: leg.end, off: sub(leg.end, s.ankle) }, t: bar(s.hip, leg.mid, BULK.thigh), s: bar(leg.mid, leg.end, BULK.shank), o: bar(F(-4.5, -4.4), F(11, -5.4), [BULK.shoe, BULK.shoe]) };
    };
    const tail = (p, e) => (e ? { a: lv(p.a, p.b, e), b: p.b, ra: p.ra + (p.rb - p.ra) * e, rb: p.rb } : p), of = (B, n) => (n === "head" ? B[0].head : B[pieceOf(n)][n[1]]);
    const zero = Array(UNTANGLED).fill(0), d0 = was || zero, B0 = PIECES.map((_, c) => put(c, d0));
    /* what has to hold, each with the pieces it is about; only what is near enough to matter */
    const rules = TANGLES.map(([m, n, e]) => ({ on: n === "trunk" ? [pieceOf(m)] : [pieceOf(m), pieceOf(n)], f: n === "trunk" ? (B) => barIntoTrunk(tail(of(B, m), e), plate) : (B) => barsInto(tail(of(B, m), e), tail(of(B, n), e)), k: 2.6, room: ROOM }));
    if (holds) for (const l in holds) for (const h of holds[l]) { const c = pieceOf(l[0] + (l[1] === "H" ? "f" : "t")), q = blockOf(h), wide = Math.hypot(q.ha, q.hb, q.hc) + 20; for (const b of c % 2 ? ["f", "u"] : ["s", "t", "o"]) if (farFrom(q.mid, B0[c][b]) < wide) rules.push({ on: [c], f: (B) => barIntoHold(B[c][b], q), k: 2.6, room: ROOM }); }
    const near = rules.filter((r) => r.f(B0) > -16);
    /* the wood; and what joints do: an elbow does not cross far in front of the chest or behind the back, a knee does not bend back */
    for (const [k, sg, c] of [["L", -1, 1], ["R", 1, 3]]) { const s = P[k];
      near.push({ on: [c], f: (B) => 5.4 - w.high(B[c].at.elbow), k: 6, room: 0 }, { on: [c + 1], f: (B) => 7.8 - w.high(B[c + 1].at.knee), k: 6, room: 0 }, { on: [c], f: (B) => -sg * dot(sub(B[c].at.elbow, s.sh), side) - 6, k: 0.5, room: 0 }, { on: [c], f: (B) => -dot(sub(B[c].at.elbow, s.sh), chest) - 14, k: 0.4, room: 0 },
        { on: [c + 1], f: (B) => { const q = B[c + 1].at, m = sub(q.knee, lv(s.hip, q.ankle, 0.5)), b = dot(m, P.belly); return s.foot.pole ? 0 : 1.6 - Math.max(b, b + 0.9 * sg * dot(m, P.hipLat)); }, k: 1.2, room: 0 },
        /* an ankle bends so far */ { on: [c + 1], f: (B) => (s.foot.hook ? -0.16 : 0.09) - dot(norm(sub(B[c + 1].at.knee, B[c + 1].at.ankle)), s.foot.n), k: 40, room: 0 }); }
    ["L", "R"].forEach((k, i) => { const fh = loose[k][0], c = 1 + 2 * i; if (fh > 0.01) near.push({ on: [c], f: (B) => BULK.palm - w.high(B[c].p.b), k: 2.6 * fh, room: 0.5 }); });
    const worth = (r, B) => r.k * past(r.f(B) + r.room), kind = (i) => (i < 2 ? 2 : (i - 2) % 8 === 0 ? 0 : (i - 2) % 8 === 4 ? 1 : 3), REST = [2.2, 2.6, 5, 0.14], KEEP = [9, 9, 20, 0.6];
    const own = (x, i) => { const n = kind(i); return was ? (x * REST[n]) ** 2 + ((x - was[i]) * KEEP[n]) ** 2 : (x * REST[n]) ** 2; };
    let way = d0, B = B0, r = near.map((q) => worth(q, B));
    if (r.some((v) => v > 0.02)) {
      /* Levenberg's steps; a number is tried only where its own piece is in it, and only pieces that are in the way, or stand beside one, move */
      const busy = new Set(); near.forEach((q, i) => { if (r[i] > 0) q.on.forEach((c) => busy.add(c)); });
      for (let round = 0; round < 2; round++) near.forEach((q) => { if (q.on.some((c) => busy.has(c)) && q.f(B) > -6) q.on.forEach((c) => busy.add(c)); });
      const use = PIECES.flatMap((l, c) => (busy.has(c) ? l : [])).filter((i) => kind(i) !== 3 || loose[i < 10 ? "L" : "R"][(i - 2) % 8 < 4 ? 0 : 1] > 0.01), piece = (i) => PIECES.findIndex((l) => l.includes(i));
      const sum = (d, r) => r.reduce((s, v) => s + v * v, 0) + use.reduce((s, i) => s + own(d[i], i), 0); let cost = sum(way, r), damp = 1e-3;
      for (let it = 0; it < (was ? 5 : 14); it++) {
        const J = use.map((i) => { const c = piece(i), d = [...way], C = [...B]; d[i] += 1e-3; C[c] = put(c, d); return near.map((q, n) => (q.on.includes(c) ? (worth(q, C) - r[n]) / 1e-3 : 0)); });
        const H = J.map((a, m) => J.map((b, n) => { let s = 0; for (let q = 0; q < a.length; q++) if (a[q] && b[q]) s += a[q] * b[q]; return m === n ? s + REST[kind(use[m])] ** 2 + (was ? KEEP[kind(use[m])] ** 2 : 0) : s; }));
        const g = J.map((a, m) => { const i = use[m], n = kind(i); return -a.reduce((s, v, q) => s + v * r[q], 0) - way[i] * REST[n] ** 2 - (was ? (way[i] - was[i]) * KEEP[n] ** 2 : 0); });
        let better = false;
        for (let k = 0; k < 8 && !better; k++) { const dx = linear(H.map((row, i) => row.map((v, j) => (i === j ? v * (1 + damp) + 1e-9 : v))), g), d = [...way]; use.forEach((i, m) => (d[i] += Math.max(-0.7, Math.min(0.7, kind(i) === 3 ? dx[m] / 12 : dx[m])) * (kind(i) === 3 ? 12 : 1)));
          const C = PIECES.map((_, c) => (busy.has(c) ? put(c, d) : B[c])), q = near.map((n) => worth(n, C)), e = sum(d, q); if (e < cost) { const small = cost - e < 1e-3 * cost + 1e-4; better = true; way = d; B = C; r = q; cost = e; damp = Math.max(1e-6, damp / 5); if (small) it = 99; } else damp = damp * 8 + 1e-3; }
        if (!better) break;
      }
    }
    const out = { ...P, head: B[0].at.head, way }, Q = { L: { ...B[1].at, ...B[2].at }, R: { ...B[3].at, ...B[4].at } };
    for (const k of ["L", "R"]) { const s = P[k], q = Q[k]; out[k] = { ...s, elbow: q.elbow, hand: q.hand, knee: q.knee, ankle: q.ankle, toe: add(s.toe, q.off), heel: add(s.heel, q.off), foot: { ...s.foot, tip: add(s.foot.tip, q.off) } }; }
    return out;
  }
  /* what may run into what; the number leaves out the part of a bone next to its joint */
  const TANGLES = ["L", "R"].flatMap((k) => { const o = k === "L" ? "R" : "L", l = k === "L"; return [["head", k + "u"], ["head", k + "f"], ["head", k + "p"], [k + "u", "trunk", 0.6], [k + "f", "trunk"], [k + "p", "trunk"], [k + "t", "trunk", 0.55], [k + "s", "trunk"], [k + "o", "trunk"],
    ...["u", "f", "p"].flatMap((a) => ["t", "s", "o"].flatMap((b) => [[k + a, k + b], [k + a, o + b]])), ["head", k + "t"], ["head", k + "s"], [k + "t", o + "s"], [k + "t", o + "o"], [k + "s", o + "o"], [k + "u", o + "f"], [k + "u", o + "p"], [k + "f", o + "p"],
    ...(l ? [["Lu", "Ru"], ["Lf", "Rf"], ["Lp", "Rp"], ["Lt", "Rt", 0.35], ["Ls", "Rs"], ["Lo", "Ro"]] : [])]; });
  /* ── a jump ──
     fly: {low: when the body is lowest, off: when the feet leave, early: how long before that the hands let go, to: the hold,
     mid: the posture in the middle of the flight, hang: [u, below the hold, out, twist] and legs at the catch, tuck: the legs
     once the body is tense, over: how much higher than needed it goes, nod: the head to the right of the arms, power: less than 1 falls short, rest: when the feet go
     back to the wall, home: how long that takes}.
     The push speeds the centre of mass up evenly from its lowest point; in the air it goes along a parabola, and its speed at
     take-off follows from the height alone: v² = 2 g h. With `over` 0 the hands take the hold at the very top, where nothing
     moves up or down any more; with more they take it on the way up, and the body rises on under them while the arms give.
     Then it swings under the hold like a weight on a rope, out from the wall and to the side, until it is still.
     The hands go their own way from hold to hold, ahead of the body; the legs are the last to follow. */
  const PALM = 6.2;
  /* the same body with its hands somewhere else: the arms find their way. `loose` keeps an arm that cannot get there from
     snapping straight */
  function rearm(w, P, to, loose = 0) {
    const out = { ...P };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const s = P[k]; let d = sub(to[k], s.sh); if (loose && len(d) < 19) d = add(d, mul(norm(add(d, mul(P.shLat, sg * 9))), 19 - len(d))); /* past the shoulder, not through it */
      const l = len(d), soft = REACH.arm * 0.88, more = REACH.arm - soft, lim = l > soft ? soft + more * (1 - Math.exp((soft - l) / more)) : l;
      const r = clearOf(w, w.near(s.sh).s.N, s.sh, add(s.sh, mul(d, lerp(1, lim / (l || 1), loose))), D.uarm, D.farm, add(add(mul(P.shLat, sg * 0.5), mul(P.T, -1.1)), mul(P.chest, -0.3)), 5.5);
      out[k] = { ...s, elbow: r.mid, hand: r.end, missH: 0 };
    }
    const free = untangle(w, out, { L: [0, 0], R: [0, 0] }); free.mass = massOf(free); return free;
  }
  function leapOf({ w, T, holdsAt, posture, gripOn, starts }, f) {
    const g = G, hold = holdsAt(f.off)[f.to], N = hold.N, U = hold.U, KEYS = [["L", -1], ["R", 1]], both = (fn) => Object.fromEntries(KEYS.map(([k, sg]) => [k, fn(k, sg)]));
    const A0 = posture(f.low).P, B0 = posture(f.off).P, goal = both((_, sg) => { const at = gripOn(hold, sg, sg * PALM).W; return (f.power ?? 1) < 1 ? add(at, add(add(mul(U, -6), mul(N, 3)), mul(SIDE, 9 * sg))) : at; }) /* too short: the hands end up just under the hold */, from = both((k) => A0[k].hand);
    const hangs = (rel) => both((k) => ({ rel: rel[k === "L" ? 0 : 1], free: 1, on: 0 }));
    const held = both((k, sg) => ({ p: goal[k], on: 1, reach: [[goal[k], 1]], pole: add(mul(SIDE, sg), mul(UP, -0.6)) }));
    const hung = (legs, [u, below, out, tw, side]) => climber(w, { ...BASE, pel: [u, hold.v - below, out], twist: tw, side, armL: 1, armR: 1, chin: 0.1, nod: f.nod || 0, stiff: 3, hands: held, feet: hangs(legs) });
    const C0 = hung(f.legs, f.hang), F0 = climber(w, { ...BASE, nod: f.nod || 0, ...f.mid, stiff: 30, armL: null, armR: null, hands: hangs([[2, 40, 14], [2, 40, 14]]), feet: hangs(f.mid.legs) });

    /* the hands: off their hold a little before the feet, out past the face, and onto the lip from above */
    const let0 = f.off - (f.early || 0), c1 = rearm(w, between2(C0, C0, 0), goal).mass, power = f.power ?? 1, over = power < 1 ? 0 : f.over || 0;
    let t1 = f.off + 0.25;
    const reach = (t) => { const a = clamp01((t - let0) / (t1 - let0)), s = Math.sin((a * Math.PI) / 2) ** 1.35, q = 1 - s; return both((k) => { const p0 = from[k], p3 = goal[k], p1 = add(p0, add(mul(U, 26), add(mul(N, 9), mul(SIDE, k === "L" ? -14 : 14)))), p2 = add(p3, add(mul(U, -8), add(mul(N, 17), mul(SIDE, k === "L" ? -5 : 5)))); return add(add(mul(p0, q * q * q), mul(p1, 3 * q * q * s)), add(mul(p2, 3 * q * s * s), mul(p3, s * s * s))); }); };
    const armed = (P, t) => (t <= let0 ? rearm(w, P, from) : rearm(w, P, reach(t), 1 - ease(clamp01((t - t1 + 0.07) / 0.07))));

    /* how fast it has to leave, and how long it is in the air */
    let c0, rise, vy, vc, air, v0;
    for (let i = 0; i < 6; i++) { c0 = armed(B0, f.off).mass; rise = (c1.y - c0.y) * power + over; vy = Math.sqrt(2 * g * rise); vc = Math.sqrt(2 * g * over); air = (vy - vc) / g; t1 = f.off + air; v0 = V((c1.x - c0.x) / air, vy, (c1.z - c0.z) / air); }
    const S0 = A0.mass, push = (2 * (c0.y - S0.y)) / vy, t0 = f.off - push, path = (t) => { const s = t - f.off; return add(add(c0, mul(v0, s)), V(0, -0.5 * g * s * s, 0)); };
    /* pushing: as far from low to stretched as gives the centre of mass the height of an even acceleration; to the side and off
       the wall it goes smoothly over into the flight. `nudged`: the trunk a little aside, hands and feet where they are */
    const nudged = (P, d) => { const Q = shifted(P, d); for (const [k] of KEYS) { const o = P[k], hip = Q[k].hip, r = ik(hip, o.ankle, D.thigh, D.shank, sub(o.knee, lv(o.hip, o.ankle, 0.5))), gone = sub(r.end, o.ankle); Q[k] = { ...Q[k], knee: r.mid, ankle: r.end, toe: add(o.toe, gone), heel: add(o.heel, gone), foot: { ...o.foot, tip: add(o.foot.tip, gone) }, missF: len(gone) }; } return Q; };
    const pushing = (t) => { const s = clamp01((t - t0) / push), y = S0.y + (c0.y - S0.y) * s * s, along = (k) => lerp(S0[k], c0[k], 3 * s * s - 2 * s ** 3) + v0[k] * push * (s ** 3 - s * s), want = V(along("x"), y, along("z")); let d = V(0, 0, 0), k = clamp01(s * s), P, was = null, slope = B0.mass.y - A0.mass.y;
      /* how far and how much aside at once, by steps along the slope */
      for (let i = 0; i < 9; i++) { P = armed(cleared(w, nudged(between2(A0, B0, k), d)), t); const e = sub(want, P.mass); if (len(e) < 0.02) break; if (was && Math.abs(k - was[0]) > 1e-4) slope = Math.max(12, Math.min(160, (P.mass.y - was[1]) / (k - was[0]))); was = [k, P.mass.y]; k = clamp01(k + e.y / slope); d = add(d, V(e.x * 1.25, 0, e.z * 1.25)); } return P; };
    /* what the holds have to carry meanwhile: the weight, and what speeds the body up */
    const load = (t) => { const s = clamp01((t - t0) / push), a = (k) => ((c0[k] - S0[k]) * (6 - 12 * s) + v0[k] * push * (6 * s - 2)) / push ** 2 / g; return t < t0 ? UP : V(a("x"), 1 + vy / push / g, a("z")); };
    /* in the air the centre of mass keeps to its path whatever the limbs do */
    const flown = (P, c, arms) => { let Q = P; for (let i = 0; i < 5; i++) { Q = shifted(Q, sub(c, Q.mass)); if (arms) Q = arms(Q); Q = cleared(w, Q); } return shifted(Q, sub(c, Q.mass)); };
    const flying = (t) => { const a = clamp01((t - f.off) / air), e = { body: a, leg: a ** 1.25 }; return flown(between2(between2(B0, F0, e), between2(F0, C0, e), e), path(t), (Q) => armed(Q, t)); };
    /* where the hands are between the two holds, for the fingers */
    const REACHING = { at: [0, 0, 0] }, fingers = (l, t) => { const a = starts[l], b = { hold: f.to, du: (l === "L" ? -1 : 1) * PALM }, e = clamp01((t - let0) / (t1 - let0)); if (t < let0) return { a };
      if (power < 1) return t < t1 ? { a, b: REACHING, e } : { a: REACHING, b: { rel: 1 }, e: clamp01((t - t1) / 0.3) }; return t < t1 ? { a, b, e } : { a: b }; };
    const lowest = { t0, t1, air, vy, rise, push, path, load, top: vy / g, v0, early: let0, fingers };

    if (power < 1) {
      /* short of the hold: past the top it only goes down, onto bent legs on the mat */
      const stand = both((_, sg) => { const foot = footFrom(V(f.mat + 16, 4, 17 * sg + f.lands[1]), norm(V(1, 0, 0.3 * sg)), UP); return { foot, on: 1, reach: [[foot.ankle, 1]] }; });
      const mat = (v, out, arms) => climber(w, { ...BASE, pel: [f.lands[1], v, out], lean: 18, armL: null, armR: null, stiff: 12, hands: hangs([arms, arms]), feet: stand });
      const D0 = mat(84, f.lands[0], [10, -14, 34]), E0 = mat(48, f.lands[0] + 6, [8, -20, 38]), E1 = mat(76, f.lands[0] + 3, [6, -36, 20]), t2 = f.off + vy / g + Math.sqrt((2 * past(c0.y + rise - D0.mass.y)) / g), slack = 0.34, s2 = t2 - t1, p1 = path(t1);
      const fall = (t) => { if (t < t1) return path(t); const s = t - t1, k = s / s2; return V(lerp(p1.x, D0.mass.x, k), path(t).y, lerp(p1.z, D0.mass.z, k)); };
      const last = both((k) => sub(flying(t1)[k].hand, flying(t1)[k].sh));
      const falling = (t) => flown(between2(C0, D0, ease(clamp01((t - t1) / s2))), fall(t), (Q) => rearm(w, Q, both((k) => lv(add(Q[k].sh, last[k]), Q[k].hand, ease(clamp01((t - t1) / 0.3))))));
      const down = both((k) => sub(falling(t2 - 1e-4)[k].hand, D0[k].hand)), landed = (t) => { const P = t < t2 + slack ? between2(D0, E0, 1 - (1 - (t - t2) / slack) ** 2) : between2(E0, E1, ease(clamp01((t - t2 - slack - 0.25) / 0.7))); return rearm(w, P, both((k) => add(P[k].hand, mul(down[k], 1 - ease(clamp01((t - t2) / 0.3)))))); };
      return { ...lowest, t2, end: T + 1, path: fall, missed: true, pose: (t) => (t < f.off ? pushing(t) : t < t1 ? flying(t) : t < t2 ? falling(t) : landed(t)),
        phase: (t) => (t < f.off ? "push" : t < t1 ? "up" : t < t2 ? "down" : "mat"), on: (l, t) => (t < (l[1] === "H" ? let0 : f.off) ? 1 : 0) };
    }

    /* caught: two pendulums, out from the wall (the feet stop at it) and to the side; the legs trail behind a little */
    const pin = lv(gripOn(hold, -1, -PALM).at, gripOn(hold, 1, PALM).at, 0.5), r0 = sub(c1, pin), L2 = dot(r0, r0), HZ = 240, X = V(1, 0, 0), swing = [[0, 0, 0, 0]];
    const parts = [[C0.pel, 12], [C0.sc, 12], [C0.head, 12], [C0.L.toe, 5], [C0.R.toe, 5], [C0.L.knee, 8], [C0.R.knee, 8]], room = (a) => Math.min(...parts.map(([v, r]) => w.high(add(pin, spin(sub(v, pin), SIDE, a))) - r));
    { const drag = f.drag ?? 1.5, still = Math.atan2(r0.z, -r0.y); let a = 0, s = (v0.x * -r0.y) / L2, k = 0, ks = 0, b = 0, q = (v0.z * r0.y) / L2, m = 0, ms = 0;
      for (let i = 1; i <= (T - t1 + 1) * HZ; i++) { const h = room(a), r = spin(r0, SIDE, a); s += ((-g * r.x) / (L2 + 900) - drag * s - (h < 3 ? (3 - h) * 14 + 9 * s : 0)) / HZ; a += s / HZ; ks += (-(k - a) * 60 - 7 * ks) / HZ; k += ks / HZ;
        q += (-(g / Math.sqrt(L2 + 900)) * Math.sin(b - still) - drag * q) / HZ; b += q / HZ; ms += (-(m - b) * 60 - 7 * ms) / HZ; m += ms / HZ; swing.push([a, k - a, b, m - b]); } }
    const swung = (t) => { const x = past(t - t1) * HZ, i = Math.min(swing.length - 2, Math.floor(x)); return swing[i].map((v, j) => lerp(v, swing[i + 1][j], Math.min(1, x - i))); };
    /* the arms give while the body still rises, then let it down */
    const top = vc / g, high = (s) => (s < top ? vc * s - 0.5 * g * s * s : over * (1 - ease(clamp01((s - top) / 0.45)))), rope = norm(sub(pin, c1)), C1 = hung(f.tuck, f.hang);
    const hanging = (t) => { const s = t - t1, [a, k, b, m] = swung(t);
      let P = shifted(between2(C0, C1, ease(clamp01((s - 0.25) / 0.9))), mul(rope, high(s))); P = turned(P, pin, SIDE, a); P = turned(P, pin, X, b); P = limp(limp(P, k * 0.8, SIDE), m * 0.7, X); return cleared(w, rearm(w, P, goal)); };
    /* the legs alone, turned about the hips */
    const limp = (P, x, axis) => { x = Math.max(-0.5, Math.min(0.5, x)); const m = lv(P.L.hip, P.R.hip, 0.5), on = (v) => add(m, spin(sub(v, m), axis, x)), out = { ...P }; for (const [k] of KEYS) { const o = P[k], d = sub(o.hip, on(o.hip)), at = (v) => add(on(v), d); out[k] = { ...o, knee: at(o.knee), ankle: at(o.ankle), toe: at(o.toe), heel: at(o.heel), foot: { ...o.foot, tip: at(o.foot.tip), d: spin(o.foot.d, axis, x), n: spin(o.foot.n, axis, x) } }; } out.mass = massOf(out); return out; };
    /* one foot after the other goes back to the wall */
    const homing = (t) => { const s = (t - f.rest) / f.home, step = (d) => ease(clamp01((s - d) / (1 - 0.42))); return cleared(w, rearm(w, between2(hanging(t), posture(t).P, { body: ease(clamp01(s)), leg: [step(0), step(0.42)] }), goal)); };
    const jt = Math.sqrt((2 * (c1.y - c0.y)) / g), just = over ? (e) => { const s = e * jt; return add(c0, V(((c1.x - c0.x) / jt) * s, g * jt * s - 0.5 * g * s * s, ((c1.z - c0.z) / jt) * s)); } : null;
    return { ...lowest, t2: t1, end: f.rest + f.home, just, missed: false, hold: f.to, pin, pose: (t) => (t < f.off ? pushing(t) : t < t1 ? flying(t) : t < f.rest ? hanging(t) : homing(t)),
      phase: (t) => (t < f.off ? "push" : t < t1 ? "up" : t < f.rest ? "swing" : "hold"), on: (l, t) => (l[1] === "H" ? (t < let0 || t >= t1 ? 1 : 0) : t < f.off ? 1 : 0) };
  }
  /* ── off the wall and onto the mat ──
     mat: {from: when the hands are off, keys: {…}}. The body keeps the posture it had and goes over into this one, seen from the side:
       x, y       the hips: x toward the wall (its foot is at 0, the mat below 0), y above the mat
       back       how far the trunk leans back, in degrees: 0 upright, 90 lying, more when it rolls on to the shoulders
       chin       how far the chin is pulled in, in degrees
       fx, fy     the toes; toe: how far the shoes point up, in degrees; apart: half the way between the feet; lag: how much higher the left foot is
       hand       [out to its side, up the trunk, forward] from the shoulder, as three keys hu, hv, hf; fist: 0 open … 1 a fist
       prop       0 … 1 the hands on the mat behind, at px; with a fist they have hold of something there
       knee       how far the knees fall out to the sides; kneel: the left one, when it does something else
     till: from then on the wall's postures again, gone over to in `over` seconds; px, py, pc ± pz: where the hands go with `prop`
     Whoever writes the keys sees to it that nothing sinks into the mat (the tests look). */
  const ON_MAT = { x: -60, y: 90, back: 0, chin: 10, fx: -46, fy: 4, toe: 0, apart: 12, lag: 0, hu: 6, hv: -20, hf: 22, fist: 0, prop: 0, px: -130, py: 4, pz: 26, pc: 0, lagx: 0, toel: null, knee: 0.25, kneel: null, side: 0 };
  function bodyOnMat(o) {
      const a = o.back * deg, T3 = V(-Math.sin(a), Math.cos(a), 0), fwd = V(Math.cos(a), Math.sin(a), 0), pel = V(o.x, o.y, o.side), sc = add(pel, mul(T3, D.torso)), k = o.chin * deg;
      const P = { pel, sc, head: add(sc, mul(add(mul(T3, Math.cos(k)), mul(fwd, Math.sin(k))), 19)), T: T3, chest: fwd, belly: fwd, hipLat: SIDE, shLat: SIDE };
      for (const [n, sg] of [["L", -1], ["R", 1]]) {
        const sh = add(sc, mul(SIDE, sg * D.shW)), hip = add(pel, mul(SIDE, sg * D.hipW)), b = (sg < 0 ? o.toel ?? o.toe : o.toe) * deg, d = V(Math.cos(b), Math.sin(b), 0), foot = footFrom(V(o.fx + (sg < 0 ? o.lagx : 0), o.fy + (sg < 0 ? o.lag : 0), o.side + sg * o.apart), d, V(-d.y, d.x, 0)), leg = ik(hip, foot.ankle, D.thigh, D.shank, add(add(add(mul(fwd, 1), mul(T3, 0.25)), mul(UP, 1.6 * clamp01(-o.back / 40))), mul(SIDE, sg * (sg < 0 ? o.kneel ?? o.knee : o.knee)))), gone = sub(leg.end, foot.ankle);
        const free = add(sh, add(add(mul(SIDE, sg * o.hu), mul(T3, o.hv)), mul(fwd, o.hf))), hand = lv(free, V(o.px, o.py, o.side + o.pc + sg * o.pz), o.prop), arm = ik(sh, hand, D.uarm, D.farm, add(add(mul(T3, -0.6), mul(SIDE, sg * 0.7)), mul(fwd, -0.7)));
        P[n] = { sh, elbow: arm.mid, hand: arm.end, hip, knee: leg.mid, ankle: leg.end, toe: add(foot.toe, gone), heel: add(foot.heel, gone), foot: { ...foot, tip: add(foot.tip, gone) }, missH: 0, missF: 0 };
      }
      P.mass = massOf(P); P.give = 0; return P;
  }
  function tumbleOf(w, m, T, posture) {
    const ch = Object.fromEntries(Object.entries({ ...ON_MAT, ...m.keys }).map(([k, v]) => [k, v == null ? () => null : track(v, T, false)])), val = (t) => Object.fromEntries(Object.entries(ch).map(([k, f]) => [k, f(t)]));
    const lying = (t) => bodyOnMat(val(t));
    const gone = 0.3, start = () => (start.P ||= posture(m.from).P);
    /* on the way down the arms and legs go over from the wall's posture; the hips are where the keys say from the first moment */
    const pose = (t) => { const B = lying(t), e = m.from ? ease(clamp01((t - m.from) / (m.over || gone))) : 1, z = m.till ? ease(clamp01((t - m.till + (m.over || gone)) / (m.over || gone))) : 0; if (z) return between2(B, posture(m.till).P, z); if (e >= 1) return B; const A = start(); return cleared(w, between2(shifted(A, sub(B.pel, A.pel)), B, e)); };
    const hands = (P, t) => { const o = val(t); return Object.fromEntries([["L", -1], ["R", 1]].map(([k, sg]) => { const s = P[k], along = norm(sub(s.hand, s.elbow)), P0 = norm(add(mul(SIDE, -sg), mul(P.chest, 0.2)));
      const free = (g) => handFree(s.hand, along, P0, sg, g), H = o.fist > 0.99 ? free("fist") : handBetween(free("ready"), free("fist"), o.fist, s.hand), flat = handFree(s.hand, V(-1, 0.1, sg * 0.35), V(0, -1, 0), sg, "ready"); return [k, { ...(o.prop > 0.5 && !o.fist ? flat : H), look: norm(V(-0.6, 0.35, -0.5 * sg)) }]; })); };
    /* how far the centre of mass has sunk since the feet touched, at its lowest so far */
    const lows = []; const sink = (t) => { const i = Math.floor((t - m.touch) / 0.02); if (i < 0) return 0; if (!lows.length) lows.push(pose(m.touch).mass.y); while (lows.length <= i) lows.push(Math.min(lows[lows.length - 1], pose(m.touch + 0.02 * lows.length).mass.y)); return lows[0] - lows[i]; };
    return { from: m.from, till: m.till ?? 1e9, touch: m.touch, pose, hands, sink };
  }
  /* ── a run: one lesson's animation, right or with one of its mistakes ──
     A scene gives holds, where each hand and foot goes and when, and where the pelvis is over time (see scenes.js); this
     turns them into a posture, the forces in it and a picture of any moment.
       wall     degrees of overhang, or a profile [[degrees, length], …]          dur   seconds
       tilt     keys of the overhang, for a flat wall that leans over while the scene plays
       face     the stretch of a bent wall the hips are measured from, also where they are above its end
       holds    {name: {kind, u, v, open, size}}; `open` may be keys over time
       start    where LH, RH, LF, RF begin; moves: [{t, dur, limb, to, arc, up, swing}] where they go; arc, up, swing: how far off the wall, up, and out to the side they go on the way
                a place is a hold's name, {hold, turn, du (so far to the side on it), grip (the same hold with another grip: the hand stays on it), slip (centimetres the hand has slid down and out on it, still touching), past (so much of the shoe is beyond the hold), knee ([out to its side, up, off the wall]: where the knee goes, when not where the toes point)}, {at: [u, v, h]} on the bare wall, {hold, hook: heel | toe} for a foot that pulls, {floor: [x, z, y]} for a foot on the mat, or on something y high, or {rel: […]} hanging from the body
       keys     u, v, out (the pelvis), twist, sho (degrees the shoulders turn on their own), lean, side, armL, armR, shrug, chin, nod, frog (0 knees ahead, 1 out to the sides), toes (degrees up on tiptoe), wing (0 … 1 an elbow that sticks out to the side), pull (how hard a hooked foot is meant to pull, in body weights), shoe (0 … 1 how far the right shoe is on), count (a number to show), shake (0 still … 1: a hand that hangs is shaken out), and bal: how far the pelvis has moved to where the
                body does not turn about its `axis`
       tie      values that follow another one, which may be a key of the scene's own: {v: {by: "out", keys}}; what the scene's keys say is added
       dial     one value a reader can set by hand: {key, t, from, to, unit, also}
       look     [x, z] a place on the mat the eyes go to
       tall     centimetres from top to bottom, also as keys: close by, then further off
       lapse    [from, till]: time runs faster there than the clock
       still    in a mistake: the moment it waits at until the words about it are read, when that is not its end
       notes    a few words beside a joint or a hold (draw.js). In a beat: bad: 1 a step that shows what not to do; foot: L | R opens the window on that foot, in the lower corner with the scene's `footLow`;
                gaze: the hold the eyes are on
       props    what stands about, and who (props.js)
       dim      [from, till]: the holds that are not the route's fade, but for one with `keep`
       marks    what is drawn beside the holds: [{hold, from, till, kind: start | top | rest | hard | old | new, or hand with its number `n`, or foot; side: L | R; at: [right, up] of the hold}]
       lens     the window on the hands: {round: 0 … 1, how far its eye goes to the thumb's side, where the bend of the fingers shows; tall: centimetres it shows}
       trail    [from, till]: the way of the centre of mass between two moments is drawn
       hinge    the body swings about the line from one hand to one foot   fly: a jump (leap.js)   mat: off the wall and onto the mat (tumble.js)
       over     (cam, S) => what is drawn on top of the climber, before the lines and labels
     A mistake replaces some of this; a hold it calls null is gone. */
  const BASE = { u: 0, v: 130, out: 20, twist: 0, lean: 0, side: 0, armL: 1, armR: 1, chin: 0, nod: 0, bal: 0, stiff: 7, sho: 0, frog: null, toes: 0, shrug: 6, shake: 0, wing: 0, shoe: 1, count: 0, pull: 0 };
  const LIMBS = ["LH", "RH", "LF", "RF"];
  function makeRun(scene, wrong = null) {
    const x = { ...scene, ...(wrong || {}), keys: { ...scene.keys, ...((wrong && wrong.keys) || {}) }, start: { ...scene.start, ...((wrong && wrong.start) || {}) }, holds: Object.fromEntries(Object.entries({ ...scene.holds, ...((wrong && wrong.holds) || {}) }).filter(([, h]) => h)) };
    const w = wallOf(x.wall || 0), T = x.dur, ch = {}, ties = {};
    for (const [k, v] of Object.entries({ ...BASE, ...x.keys })) ch[k] = v == null ? () => null : track(v, T, false);
    /* a scene with one line to turn about, or one that changes over time */
    const axisAt = (t) => (x.axis && typeof x.axis[0] === "string" ? x.axis : x.axis && [...x.axis].reverse().find((a) => a[0] <= t)[1]);
    for (const [k, v] of Object.entries(x.tie || {})) ties[k] = { by: v.by, on: track(v.keys, 1, false) };
    /* a wall that leans over: one for every angle it comes by, each with the hands on its holds */
    const tilt = x.tilt ? track(x.tilt, T, false) : null, walls = {}, W = (t) => { if (!tilt) return w; const a = Math.round(tilt(t) * 50) / 50; return (walls[a] ||= wallOf(a)); };
    const opens = {}; for (const [k, h] of Object.entries(x.holds)) if (Array.isArray(h.open)) opens[k] = track(h.open, T, false);
    const fixedOn = (w) => (w.fixed ||= Object.fromEntries(Object.entries(x.holds).filter(([k]) => !opens[k]).map(([k, h]) => [k, holdOf(w, { ...h, id: k })])));
    const holdsAt = (t) => { const w = W(t), o = { ...fixedOn(w) }; for (const k in opens) o[k] = holdOf(w, { ...x.holds[k], id: k, open: opens[k](t) }); return o; };
    const values = (t, set) => { const o = { t, face: x.face }; for (const k in ch) o[k] = ch[k](t); Object.assign(o, set || {}); for (const k in ties) if (!set || set[k] == null) o[k] = ties[k].on(o[ties[k].by]) + (Array.isArray(x.keys[k]) || typeof x.keys[k] === "number" ? ch[k](t) : 0); return o; };
    /* where a limb is on its way: {a, b, e} between two places, or {a} on one; `on`: how much it holds */
    const way = Object.fromEntries(LIMBS.map((l) => { let at = x.start[l]; return [l, [...(x.moves || []), ...(x.mat && !x.mat.till ? [{ t: x.mat.from, dur: 0.2, limb: l, to: { rel: l[1] === "H" ? [10, -10, 20] : [5, -66, 8] } }] : [])].filter((m) => m.limb === l).sort((p, q) => p.t - q.t).map((m) => { const r = { ...m, from: at, end: m.t + (m.dur || 0.6) }; at = m.to; return r; })]; }));
    const place = (s) => (typeof s === "string" ? { hold: s } : s);
    function limb(l, t) {
      let at = place(x.start[l]), since = -9, next = null;
      for (const m of way[l]) {
        const p = place(m.from), q = place(m.to);
        /* another grip on the hold it is on: the hand never lets go */
        if (q.hold && q.hold === p.hold && l[1] === "H" && (p.grip || q.grip)) { if (t < m.t) continue; at = { ...q, grip: [p.grip || gripFor(holdsAt(t)[p.hold]), q.grip || gripFor(holdsAt(t)[q.hold]), ease(clamp01((t - m.t) / (m.end - m.t)))] }; if (at.grip[2] === 1) at = q; continue; }
        /* sliding on it, slowly at first */
        if (q.hold && q.hold === p.hold && l[1] === "H" && q.slip) { if (t < m.t) continue; at = { ...q, slip: lerp(p.slip || 0, q.slip, clamp01((t - m.t) / (m.end - m.t)) ** 2.4) }; continue; }
        if (t < m.t) { next = m; break; } if (t < m.end) return { a: place(m.from), b: place(m.to), e: ease(clamp01((t - m.t) / (m.end - m.t))), arc: m.arc ?? 9, up: m.up, swing: m.swing, on: 0 }; at = q; since = m.end; }
      const holds = at.hold || at.floor ? Math.min(1, (t - since) / 0.25 + 0.04, next ? (next.t - t) / 0.3 : 1) : 0;
      return { a: at, e: 0, arc: 0, on: clamp01(holds) };
    }
    /* the turn of a foot that nobody set: out like a frog's close to the wall, straighter further off; when a hip turns in,
       its own foot goes over onto the outside edge */
    /* two feet side by side on holds near each other point more straight at the wall, or their heels would cross */
    const heels = (t, hs) => { const spot = (p) => (p.hold && hs[p.hold] && !p.hook ? [hs[p.hold].u + (p.du || 0), hs[p.hold].v] : p.at ? p.at : p.floor ? [p.floor[1], 0] : null), at = ["LF", "RF"].map((l) => { const m = limb(l, t), a = spot(m.a), b = m.b ? spot(m.b) : null; return a && b ? [lerp(a[0], b[0], m.e), lerp(a[1], b[1], m.e), 0] : m.b ? (a ? [...a.slice(0, 2), m.e] : b ? [...b.slice(0, 2), 1 - m.e] : null) : a && [a[0], a[1], 0]; });
      if (!at[0] || !at[1]) return 82; const most = Math.asin(clamp01((at[1][0] - at[0][0] - 9) / 40)) / deg; return lerp(Math.max(4, most), 82, Math.max(at[0][2], at[1][2], ease(clamp01((Math.abs(at[1][1] - at[0][1]) - 22) / 18)))); };
    const footTurn = (o, sg, most = 82) => { const b = o.frog == null ? lerp(64, 32, clamp01((o.out - 15) / 38)) : lerp(12, 66, o.frog), k = sg * o.twist; return Math.max(-78, Math.min(most, b - (k > 0 ? 1.25 * k : 0.5 * k))); };
    /* the hand on a hold, once for every place it is asked for */
    const grips = {}, gripOn = (h, sg, du = 0, grip = undefined, slip = 0) => { const id = [h.id, f1(h.open ?? 90), sg, du, grip, slip.toFixed(2)].join(); if (!tilt) return (grips[id] ||= handOn(h, sg, du, grip, slip));
      /* the wall leans about its foot, and the hand on it with it */
      const H = (grips[id] ||= handOn(holdOf(wallOf(0), { ...x.holds[h.id], id: h.id }), sg, du, grip, slip)), on = (v) => add(add(mul(h.U, v.y), mul(h.N, -v.x)), mul(SIDE, v.z)); return { ...H, W: on(H.W), F: on(H.F), P: on(H.P), T: on(H.T), at: on(H.at), thumb: H.thumb.map(on), fingers: H.fingers.map((j) => j.map(on)) }; };
    /* a hand being shaken out: the arm swings a little, the hand flaps at the wrist a moment later */
    const wag = (t, late = 0) => Math.sin(2 * Math.PI * 2.6 * t - late), wagged = (r, t, o) => (o.shake ? [r[0] + 4.5 * o.shake + 2.2 * o.shake * wag(t), r[1], r[2] + 1.6 * o.shake * wag(t, 0.6)] : r);
    function handOf(l, sg, t, o, hs) {
      const w = W(t), m = limb(l, t), spot = (p) => { if (p.rel) return null; const h = p.hold && hs[p.hold], q = h ? gripOn(h, sg, p.du, p.grip, p.slip).W : w.at(...p.at), s = w.seg(h ? h.v : p.at[1]); const d = h ? h.dir : s.U, dv = dot(d, s.U), dz = d.z;
        /* the elbow lies the way the hand pulls: under a jug, out past a hold that is pushed away, and never above the hand */
        const press = p.grip === "press" ? 1 : Array.isArray(p.grip) ? (p.grip[0] === "press" ? 1 - p.grip[2] : p.grip[1] === "press" ? p.grip[2] : 0) : 0, over = (v) => (press ? lv(v, add(mul(s.U, 0.85), add(mul(s.N, 0.6), mul(SIDE, sg * 0.6))), press) : v); /* an arm that pushes has its elbow above and out */
        return { p: q, N: s.N, pole: over(add(add(mul(SIDE, -1.35 * dz * Math.min(1, 1.5 - Math.abs(dv)) + sg * 0.42 * (1 - Math.abs(dz))), mul(s.U, dv < 0 ? -0.75 : -0.25 - 0.7 * dv)), mul(s.N, 0.35 + 0.4 * past(-dv)))) }; };
      const A = spot(m.a), B = m.b ? spot(m.b) : null, lift = m.arc * Math.sin(Math.PI * m.e);
      if (!m.b) return A ? { p: A.p, pole: A.pole, on: m.on, reach: [[A.p, 1]] } : { rel: wagged(m.a.rel, t, o), free: 1, on: 0 };
      const by = m.e;
      if (A && B) return { by, p: add(add(lv(A.p, B.p, m.e), mul(A.N, lift)), mul(SIDE, sg * (m.swing || 0) * Math.sin(Math.PI * m.e))), pole: lv(A.pole, B.pole, m.e), on: 0, reach: [[A.p, past(1 - 2 * m.e) ** 2], [B.p, m.e ** 2]] };
      if (A) return { by, p: A.p, pole: A.pole, rel: m.b.rel, free: m.e, lift, out: sg * (m.swing || 0) * Math.sin(Math.PI * m.e), on: 0, reach: [[A.p, past(1 - 2 * m.e) ** 2]] };
      if (B) return { by, p: B.p, pole: B.pole, rel: m.a.rel, free: 1 - m.e, lift, out: sg * (m.swing || 0) * Math.sin(Math.PI * m.e), on: 0, reach: [[B.p, m.e ** 2]] };
      return { rel: m.a.rel.map((v, i) => lerp(v, m.b.rel[i], m.e) + (i || !m.swing ? 0 : m.swing * Math.sin(Math.PI * m.e))), free: 1, on: 0 }; /* out to the side, not past the face */
    }
    const stoodOn = (h, p) => (p.du ? add(h.foot, mul(SIDE, p.du)) : h.foot);
    function footOf(l, sg, t, o, hs) {
      const w = W(t), m = limb(l, t), auto = footTurn(o, sg, heels(t, hs)), spot = (p) => { if (p.rel) return null; if (p.floor) return footFrom(V(p.floor[0], 4 + (p.floor[2] || 0), p.floor[1]), norm(V(Math.cos((p.turn ?? 14) * deg), 0, sg * Math.sin((p.turn ?? 14) * deg))), UP, 0, p.knee && V(-p.knee[2], p.knee[1], sg * p.knee[0])); const h = p.hold && hs[p.hold], s = w.seg(h ? h.v : p.at[1]), knee = (f) => (p.knee ? { ...f, pole: add(mul(SIDE, sg * p.knee[0]), add(mul(s.U, p.knee[1]), mul(s.N, p.knee[2]))) } : f); if (p.hook) return knee(footHook(s, h, sg, p.hook)); return knee(footOn(s, h ? stoodOn(h, p) : w.at(p.at[0], p.at[1], p.at[2] ?? 1), sg, p.turn ?? auto, p.drop ?? -6 - o.toes, p.past)); };
      const A = spot(m.a), B = m.b ? spot(m.b) : null, lift = m.arc * Math.sin(Math.PI * m.e), N = (o.face == null ? w.seg(o.v) : w.segs[o.face]).N, must = (f, p, k) => (p.at ? [] : [[f.ankle, k]]);
      if (!m.b) return A ? { foot: A, on: m.on, reach: must(A, m.a, 1) } : { rel: m.a.rel, free: 1, on: 0 };
      const by = m.e; if (A && B) { const d = norm(lv(A.d, B.d, m.e)), n = flat(lv(A.n, B.n, m.e), d); return { by, foot: footFrom(add(add(lv(A.tip, B.tip, m.e), mul(N, lift)), mul(UP, (m.up || 0) * Math.sin(Math.PI * m.e))), d, n, lerp(A.flat, B.flat, m.e), poleOf(A, B, m.e)), on: 0, reach: [...must(A, m.a, past(1 - 2 * m.e) ** 2), ...must(B, m.b, m.e ** 2)] }; }
      if (A) return { by, foot: A, rel: m.b.rel, free: m.e, lift, on: 0, reach: must(A, m.a, past(1 - 2 * m.e) ** 2) };
      if (B) return { by, foot: B, rel: m.a.rel, free: 1 - m.e, lift, on: 0, reach: must(B, m.b, m.e ** 2) };
      return { rel: m.a.rel.map((v, i) => lerp(v, m.b.rel[i], m.e)), free: 1, on: 0 };
    }
    /* the hands of a posture: on their holds, on their way between two (the fingers open, let go, and close again at the end),
       or loose at the end of the arm */
    function handsIn(P, t, hs, o) {
      const w = W(t), flying = jump && t >= x.fly.low && t < jump.end;
      return Object.fromEntries([["L", -1], ["R", 1]].map(([k, sg]) => {
        const W = P[k].hand, N = w.near(W).s.N, along = norm(sub(W, P[k].elbow)), inward = mul(N, -1), to = (H) => ({ ...H, W, ...moved(H, sub(W, H.W)) });
        /* where the window's eye is for a hand on a hold, or in the air */
        const look = (p) => lensEye(p.hold && hs[p.hold] ? hs[p.hold] : { N, dir: UP }, sg, x.lens?.round, p.hold && hs[p.hold] && !p.grip ? gripFor(hs[p.hold]) : null);
        const on = (p) => (p.hold && hs[p.hold] ? gripOn(hs[p.hold], sg, p.du, p.grip, p.slip) : null), hang = () => handFree(W, o.shake && limb(k + "H", t).a.rel ? spin(along, P.shLat, 0.6 * o.shake * wag(t, 1.4)) : along, norm(add(mul(P.shLat, -sg), mul(P.chest, 0.35))), sg), open = () => handFree(W, add(along, mul(inward, 0.25)), inward, sg, "ready");
        const { a, b, e } = flying ? jump.fingers(k, t) : limb(k + "H", t); if (!b) { const H = on(a); return [k, { ...(H ? to({ ...H, hold: hs[a.hold], on: 1 }) : a.at ? open() : hang()), look: look(a) }]; }
        const A = on(a) || (a.at ? open() : hang()), B = on(b) || (b.at ? open() : hang()), O = open(), eye = { look: norm(lv(look(a), look(b), ease(e))), rests: !!b.rel && b.rel[1] < -40 }; /* on its way down to hang */
        return [k, e < 0.5 ? { ...handBetween(A, O, ease(clamp01(e / 0.34)), W, ease(clamp01(e / 0.5))), ...eye, hold: hs[a.hold] } : { ...handBetween(O, B, ease(clamp01((e - 0.66) / 0.34)), W, ease(clamp01((e - 0.5) / 0.44))), ...eye, hold: hs[b.hold] }];
      }));
    }
    /* the line a body turns about: from one hand to one foot. How hard its weight turns it, body weights times metres */
    const lineOf = (P, [h, f]) => { const p = P[f[0]].foot.tip, q = P[h[0]].hand; return { p, q, a: norm(sub(q, p)) }; };
    const moment = (P, ax) => { const { p, a } = lineOf(P, ax); return dot(a, cross(mul(sub(P.mass, p), 0.01), V(0, -1, 0))); };
    function posture(t, set, raw) {
      const w = W(t), o = values(t, set); if (raw) o.shake = 0; const hs = holdsAt(t), hands = { L: handOf("LH", -1, t, o, hs), R: handOf("RH", 1, t, o, hs) }, feet = { L: footOf("LF", -1, t, o, hs), R: footOf("RF", 1, t, o, hs) };
      /* the holds a limb may run into: not the one it is on or on its way to */
      const inWay = Object.fromEntries(LIMBS.map((l) => { const m = limb(l, t), own = [m.a, m.b].map((p) => p?.hold && hs[p.hold]); return [l, Object.values(hs).filter((h) => !own.some((p) => p && len(sub(p.c, h.c)) < 1))]; }));
      const at = (u, prior, plain) => climber(w, { ...o, pel: [u, o.v, o.out], hands, feet, prior, inWay, plain });
      if (raw) return { o, at };
      return { o, hs, P: at(o.u + (o.bal > 0.001 ? o.bal * poise(t) : 0), set ? null : drift(t)) };
    }
    /* where the trunk ends up, worked out ten times a second when first asked for and evened out over half a second: it moves
       like something heavy, whatever the hands and feet do */
    const seen = {}, TICK = 0.1, tick = (i) => (seen[i] ||= (() => { const t = Math.min(T, Math.max(0, i * TICK)), { o, at } = posture(t, null, true); return at(o.u + (o.bal > 0.001 ? o.bal * poise(t) : 0)).x; })());
    /* a hand or a foot that holds has nowhere to go to: only the moments when it is loose have a say in where it goes round */
    const HEAVY = [1, 2, 3, 2, 1], evened = {}, even5 = (i) => (evened[i] ||= (() => { const near = HEAVY.map((_, j) => tick(i - 2 + j)); return near[2].map((_, k) => { const m = k - 8, l = m < 0 || m % 4 === 0 ? null : m < 4 ? 0 : m < 8 ? 1 : m < 12 ? 2 : 3; let s = 0, n = 0; near.forEach((q, j) => { const h = HEAVY[j] * (l == null ? 1 : q.loose[l] + 1e-6); s += h * q[k]; n += h; }); return s / n; }); })());
    const drift = (t) => { const a = t / TICK, i = Math.floor(a), e = a - i, p = [-1, 0, 1, 2].map((k) => even5(i + k)); return p[1].map((_, k) => ((1 - e) ** 3 * p[0][k] + (3 * e ** 3 - 6 * e * e + 4) * p[1][k] + (-3 * e ** 3 + 3 * e * e + 3 * e + 1) * p[2][k] + e ** 3 * p[3][k]) / 6); };
    /* how far the pelvis has to go to the side for the body not to turn about its axis: worked out five times a second, when
       first asked for, and evened out in between */
    const found = {}, STEP = 0.2;
    function poiseAt(i) {
      if (found[i] != null) return found[i];
      const t = Math.min(T, Math.max(0, i * STEP)), { o, at } = posture(t, null, true), exact = (d) => moment(at(o.u + d), axisAt(t)), rough = (d) => moment(at(o.u + d, null, true), axisAt(t));
      /* the limbs that go round something weigh too, but they are dear to work out: the way there is found without them, then set right with them, as often as it takes */
      let best = [0, 0], aside = 0, off = 1;
      for (let round = 0; round < 4 && Math.abs(off) > 1.5e-3; round++) {
        if (round) aside = off - rough(best[0]); const f = (d) => rough(d) + aside; let a = best[0], ma = round ? off : f(a), b = a + (ma > 0 ? 8 : -8) * (round ? 0.25 : 1), mb = f(b); best = Math.abs(ma) < Math.abs(mb) ? [a, ma] : [b, mb];
        for (let k = 0; k < 7 && Math.abs(best[1]) > 2e-4; k++) { const step = Math.abs(mb - ma) < 1e-7 ? 0 : (-mb * (b - a)) / (mb - ma), c = Math.max(-34, Math.min(34, b + Math.max(-14, Math.min(14, step)))); if (Math.abs(c - b) < 1e-3) break; a = b; ma = mb; b = c; mb = f(b); if (Math.abs(mb) < Math.abs(best[1])) best = [b, mb]; }
        off = exact(best[0]);
      }
      return (found[i] = best[0]);
    }
    const poise = (t) => { const x0 = t / STEP, i = Math.floor(x0), e = x0 - i, even = (j) => (poiseAt(j - 1) + 2 * poiseAt(j) + poiseAt(j + 1)) / 4, p = [-1, 0, 1, 2].map((k) => even(i + k)), m = [(p[2] - p[0]) / 2, (p[3] - p[1]) / 2], e2 = e * e, e3 = e2 * e; return (2 * e3 - 3 * e2 + 1) * p[1] + (e3 - 2 * e2 + e) * m[0] + (3 * e2 - 2 * e3) * p[2] + (e3 - e2) * m[1]; };

    /* ── the open door ── the body turns about its axis like a heavy plate on a hinge, pushed by its own weight and slowed by
       hand and shoe. `from` a moment on, until it is pulled back between `back` and `shut`. */
    /* the foot it stands on turns half as far on its hold, and the knee finds its own way */
    const planted = (Q, P, k, p, a, f) => { const s = Q[k], N = w.near(s.hip).s.N, foot = turned(P, p, a, f * 0.5)[k].foot, leg = clearOf(w, N, s.hip, foot.ankle = add(add(foot.tip, mul(foot.d, -SHOE_AT.fore)), mul(foot.n, SHOE_AT.high)), D.thigh, D.shank, add(foot.d, mul(UP, 0.35)), 7.5);
      const out = { ...Q, [k]: { ...s, foot, knee: leg.mid, ankle: leg.end, toe: foot.tip, heel: add(foot.tip, mul(foot.d, -SHOE_AT.fore - SHOE_AT.back)), missF: len(sub(leg.end, foot.ankle)) } }; out.mass = massOf(out); return out; };
    let door = null;
    if (x.hinge) { const { from, back = T, shut = T } = x.hinge, P = posture(from + (x.hinge.after || 0)).P, { p, a } = lineOf(P, axisAt(from)), HZ = 240, arc = [0]; let f = 0, s = 0;
      const r0 = sub(P.mass, p), out = sub(r0, mul(a, dot(r0, a))), I = (len(out) ** 2 + 24 ** 2) / 1e4;
      for (let i = 1; i <= (back - from) * HZ; i++) { const r = spin(r0, a, f), tq = dot(a, cross(mul(r, 0.01), V(0, -9.81, 0))); s += (tq / I - (x.hinge.drag ?? 3) * s) / HZ; f += s / HZ; arc.push(f); }
      door = (t) => (t <= from ? 0 : t < back ? arc[Math.min(arc.length - 1, Math.round((t - from) * HZ))] : t < shut || shut === back ? arc[arc.length - 1] * (1 - ease(clamp01((t - back) / (shut - back || 1)))) : 0); }

    /* ── a jump ── pushed off, in the air, caught, swung out: leap.js */
    const jump = x.fly ? leapOf({ w, T, holdsAt, posture, gripOn, starts: { L: place(x.start.LH), R: place(x.start.RH) } }, x.fly) : null;

    const tumble = x.mat ? tumbleOf(w, x.mat, T, posture) : null;

    /* ── one moment ── */
    let last = null;
    const bare = (t, set) => {
      if (tumble && !set && t >= tumble.from && t < tumble.till) return { o: values(t), hs: holdsAt(t), P: tumble.pose(t), air: "off" };
      if (jump && !set && t >= x.fly.low && t < jump.end) return { o: values(t), hs: holdsAt(t), P: jump.pose(t), air: jump.phase(t) };
      const q = posture(t, set); if (door && !set) { const f = door(t); if (f) { const { p, a } = lineOf(q.P, axisAt(t)); q.P = cleared(W(t), planted(turned(q.P, p, a, f), q.P, axisAt(t)[1][0], p, a, f)); } q.open = f; } return q;
    };
    function at(t, set) {
      t = Math.min(T, Math.max(0, t)); const id = t + JSON.stringify(set || 0); if (last && last.id === id) return last.S;
      const q = bare(t, set), { hs, o } = q, cs = [], H = q.air === "off" ? tumble.hands(q.P, t) : handsIn(q.P, t, hs, o), P = { ...q.P, shoe: o.shoe, sock: x.sock, sway: q.air && q.air !== "hold" ? [0, 0] : ["u", "out"].map((k) => Math.max(-7, Math.min(7, 0.75 * (ch[k](Math.max(0, t - 0.16)) - ch[k](t))))), L: { ...q.P.L, H: H.L }, R: { ...q.P.R, H: H.R } };
      if (q.air !== "off") for (const l of LIMBS) {
        const k = l[0], hand = l[1] === "H", m = limb(l, t); let h = m.b ? null : hs[m.a.hold], on = m.on;
        if (jump && q.air) { on = jump.on(l, t); if (q.air !== "push" && hand) h = hs[jump.hold]; }
        if (m.a.floor && !m.b && on > 0.02) cs.push({ limb: l, hand, on, p: add(V(m.a.floor[0], m.a.floor[2] || 0, m.a.floor[1]), mul(P[k].foot.d, -7)), past: 7, cone: { axis: UP, grip: 35 } });
        if (h && on > 0.02 && m.a.hook) cs.push({ limb: l, on, hold: h, hook: m.a.hook, p: P[k].foot.at || stoodOn(h, m.a), past: 0, easy: 0.25, ...((c) => ({ cone: c, want: mul(c.axis, o.pull * on) }))(hookCone(W(t).seg(h.v), m.a.hook, k === "L" ? -1 : 1)) });
        else if (h && on > 0.02) cs.push({ limb: l, hand, on, hold: h, p: hand ? P[k].H.at : stoodOn(h, m.a), past: m.a.past || 0, cone: h.cones[hand ? "hand" : "foot"] });
      }
      /* pushed or swinging, the weight on the holds is more or less than the body's: gravity and what speeds it up */
      let load = UP; if (jump && q.air === "push") load = jump.load(t); else if (jump && q.air && cs.length) { const e = 0.02, m = (s) => bare(s).P.mass, c0 = Math.max(jump.t1 + e, t), acc = mul(add(add(m(c0 - e), m(c0 + e)), mul(m(c0), -2)), 1 / (e * e * G)); load = add(UP, mul(acc, Math.min(1, 3 / (len(acc) || 1)))); }
      const beat = (x.beats || []).filter((b) => b.t <= t + 1e-6).pop() || null;
      const S = { t, w: W(t), o, P, holds: hs, C: carry(cs, P.mass, load, jump && q.air === "push" ? x.fly.share : undefined), beat, show: (beat && beat.show) || x.show || [], open: q.open || 0, lens: x.lens, air: q.air || null, set: !!set };
      last = { id, S }; return S;
    }
    /* how far the centre of mass is beside the line it would turn about, as seen from above: 0 when it hangs right under it */
    const beside = (P, t) => { const { p, a } = lineOf(P, axisAt(t)); return Math.abs(dot(sub(P.mass, p), norm(cross(a, UP)))); };
    /* how fast the centre of mass moves up in a jump, in metres a second, and how far it still has to go */
    const climbing = (t) => { if (!jump || t < jump.t0 || t > jump.t1) return null; const off = x.fly.off; return t < off ? (jump.vy * (t - jump.t0)) / jump.push / 100 : (jump.vy - G * (t - off)) / 100; };
    /* the way of the centre of mass from one moment to another, and how fast the hips are going up, in metres a second */
    let way1 = null; const trail = () => (way1 ||= [...Array(33)].map((_, i) => at(lerp(x.trail[0], x.trail[1], i / 32)).P.mass)), rising = (t) => (ch.v(Math.min(T, t + 0.012)) - ch.v(Math.max(0, t - 0.012))) / 2.4;
    /* where the picture looks: at one place, or along with the climber */
    const eye = (t) => { if (x.eye) return typeof x.eye[0] === "number" ? W(t).at(...x.eye) : W(t).at(...[0, 1, 2].map((i) => track(x.eye.map((k) => [k[0], k[1 + i]]), T, false)(t))); return W(t).at(0, 130, 20); };
    const tall = Array.isArray(x.tall) ? track(x.tall, T, false) : () => x.tall || 262;
    const pace = x.pace ? track(x.pace, T, false) : () => 1;
    return { x, w, W, T, at, eye, tall, trail, rising, tumble, pace, jump, door, beside, climbing, axisAt, moment: (P, t) => moment(P, axisAt(t)), lineOf: (P, t) => lineOf(P, axisAt(t)), limb, dial: x.dial ? (v) => at(x.dial.t ?? 0, { [x.dial.key]: v, ...Object.fromEntries(Object.entries(x.dial.also || {}).map(([k, keys]) => [k, track(keys, 1, false)(v)])) }) : null };
  }
  /* ── the lessons' numbers ──
     Lengths in centimetres, angles in degrees, times in seconds; the names are explained in run.js. `show` says what is
     drawn over the picture from that step on: force, mass, gap (how far the hips are off the wall), axis, open (which way a
     hold faces), path (the way through the air). `cam` [yaw, pitch]: −90 is from behind, 0 from the climber's right. */

  /* ── holds-direction: one hold, turned on its bolt, and where the body has to be for each way it can face ──
     A station is a posture for one direction. The right hand is on the hold, the left holds a good one only while the
     right hand, the feet and the hips change over. */
  const FREE = { rel: [9, -46, 3] }, LET = { rel: [16, -24, 19] };
  const CHIPS = Object.fromEntries(Object.entries({ m0: [-50, 60], mm: [-5, 42], m1: [10, 42], m2: [36, 52], m3: [52, 40], h1: [-14, 70], h2: [27, 76] }).map(([k, [u, v]]) => [k, { kind: "foot", u, v }]));
  const STATION = {
    top: { open: 90, u: 26, v: 86, out: 21, twist: 0, side: 0, arm: 1, LF: "m1", RF: "m3" },
    side: { open: 0, u: -20, v: 128, out: 28, twist: 22, side: -13, arm: 1, LF: "m1", RF: "m2" },
    gaston: { open: 180, u: 4, v: 132, out: 19, twist: 0, side: 4, arm: 0.66, LF: "m0", RF: "mm" },
    under: { open: 270, u: 10, v: 153, out: 24, twist: 6, side: 0, arm: 0.6, LF: "h1", RF: "h2" },
  };
  /* stops: [{at: when the hand has the hold, st, till: when it starts to leave, lh: what the left hand holds on the way here,
     via: where the hips are while one foot is off, then the other}]. Nothing is hurried: the left hand takes its hold, the
     weight goes over, then the right hand lets go; the hips are over the foot that stands before the other one steps; and the
     right hand takes the turned hold last. */
  function stations(stops) {
    const keys = Object.fromEntries(["u", "v", "out", "twist", "side", "armR"].map((k) => [k, []])), open = [], moves = [], go = (t, dur, limb, to, arc, swing) => moves.push({ t, dur, limb, to, arc, swing }); let feet = null, held = null;
    const val = (p, k) => p[k === "armR" ? "arm" : k];
    stops.forEach((s, i) => { const p = STATION[s.st], next = stops[i + 1], from = s.at - 0.35;
      for (const k in keys) keys[k].push([i ? from : 0, val(p, k)], [s.till + 0.15, val(p, k)]);
      if (!feet) feet = { LF: p.LF, RF: p.RF };
      if (i) { go(s.at - 0.7, 0.7, "RH", "x", 5); if (!s.stay) { go(s.at + 0.25, 1.1, "LH", FREE, 22, 14); held = null; } }
      if (!i) open.push([0, p.open]);
      if (!next) { open.push([s.till, p.open]); return; }
      if (held !== next.lh) { go(s.till - 0.95, 0.85, "LH", next.lh, 15); held = next.lh; }
      const q = STATION[next.st], span = next.at - s.till, both = ["LF", "RF"].filter((l) => q[l] !== feet[l]), t = (x) => s.till + span * x;
      /* the foot on the side they go to steps first, so they do not cross */
      if (both.reduce((d, l) => d + CHIPS[q[l]].u - CHIPS[feet[l]].u, 0) > 0) both.reverse();
      go(t(0.18), 0.6, "RH", LET, 4); open.push([t(0.38), p.open], [t(0.74), q.open]);
      both.forEach((l, k) => { const x = both.length > 1 ? 0.24 + 0.36 * k : 0.42; go(t(x), span * 0.2, l, q[l], 8); feet[l] = q[l]; for (const n in keys) keys[n].push(...[0, 0.17].map((d) => [t(x + d), n === "u" ? next.via[k] : lerp(val(p, n), val(q, n), clamp01((x + d - 0.1) / 0.72))])); }); });
    return { keys, open, moves, end: stops[stops.length - 1].till, start: { LH: FREE, RH: "x", LF: STATION[stops[0].st].LF, RF: STATION[stops[0].st].RF } };
  }
  const ROUND = stations([{ st: "top", at: 0, till: 2.6 }, { st: "side", at: 5.6, till: 8, lh: "j", via: [4] }, { st: "gaston", at: 11.6, till: 14, lh: "k", via: [14, -24] }, { st: "under", at: 17.4, till: 20, lh: "k", via: [-4, -10] },
    { st: "gaston", at: 23, till: 23.8, stay: 1, lh: "k", via: [-10, -4] }, { st: "top", at: 26.8, till: 27.6, stay: 1, lh: "j", via: [-16, 34] }, { st: "side", at: 30, till: 31.6, stay: 1, lh: "j", via: [6] }]);
  const TURNED = { kind: "jug", u: 34, v: 192, size: 1.15, like: { cut: 24, grip: 50 } };

  /* the jump of top-dyno: up and to the right, both hands together */
  const JUMP = { low: 2.4, off: 2.9, early: 0.05, to: "z", hang: [30, 112, 34, 16, 18], legs: [[4, -64, -32], [3, -80, -14]], tuck: [[5, -60, 6], [4, -68, 4]],
    mid: { pel: [0, 200, 40], side: 20, lean: -6, twist: 10, legs: [[4, -78, -20], [3, -82, -10]] } };
  const JUMP_PACE = [[0, 1], [2.3, 1], [2.6, 0.35], [2.8, 0.15], [3.2, 0.15], [3.45, 0.6], [4.4, 0.9], [5, 1], [9, 1]];
  /* the hands' order beside the holds of the route, one after the other */
  const HAND_MARKS = (from, till, step = 0) => [["h1", "L", -23], ["h2", "R", 23], ["h3", "L", -36], ["h4", "R", 32], ["h5", "LR", 32]].map(([hold, side, x], i) => ({ hold, n: i + 1, side, kind: "hand", from: from + step * i, till, at: [x, 0] }));
  /* an arm raised to follow the holds from the ground */
  const POINT = { rel: [6, 18, 40] };
  /* a small edge, for the tips of the fingers */
  const CRIMP = { like: { w: 16, d: 5, deep: 3.4 } };
  /* a hand let down beside the hip */
  const DOWN = { rel: [9, -52, 3] };
  /* how straight an arm is with its elbow bent by so many degrees */
  const ARM_LONG = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150].map((b) => [b, Math.min(1, Math.hypot(D.uarm + D.farm * Math.cos(b * deg), D.farm * Math.sin(b * deg)) / REACH.arm)]);
  /* a fall of the hips from `from` to where the feet touch (`touch`) and on down to `low`, let go at t0: free fall, then an even
     braking. → {keys for v, hit: when the feet touch, still: when it has stopped} */
  function dropOf(t0, from, touch, low) {
    const fall = Math.sqrt((2 * (from - touch)) / G), fast = G * fall, soft = (2 * (touch - low)) / fast, n = 8, m = 6;
    return { hit: t0 + fall, still: t0 + fall + soft, keys: [...[...Array(n)].map((_, i) => [t0 + (fall * i) / n, from - (from - touch) * (i / n) ** 2]), ...[...Array(m + 1)].map((_, i) => [t0 + fall + (soft * i) / m, low + (touch - low) * (1 - i / m) ** 2])] };
  }
  /* the hips pushed up from `low` at t0, let go of at `off` and carried on to `top` by their own speed, then down again to `back`:
     an even push, then free fall upward. → {keys, off: when the push ends, top: when they stand still} */
  function popOf(t0, low, off, top, back, down = 0.4) {
    const fast = Math.sqrt(2 * G * (top - off)), push = (2 * (off - low)) / fast, up = fast / G, n = 7, m = 5, at = t0 + push + up;
    return { off: t0 + push, top: at, keys: [...[...Array(n)].map((_, i) => [t0 + (push * i) / n, low + (off - low) * (i / n) ** 2]), ...[...Array(m + 1)].map((_, i) => [t0 + push + (up * i) / m, top - (top - off) * (1 - i / m) ** 2]), [at + down, back]] };
  }
  const POP = popOf(2.3, 92, 118, 131, 126), LATE = { keys: [...popOf(2.3, 92, 118, 131, 126).keys.slice(0, -1), ...[1, 2, 3, 4].map((i) => [POP.top + 0.055 * i, 131 - 0.5 * G * (0.055 * i) ** 2])] };
  const OFF = dropOf(15.52, 143, 90, 60);
  /* the last bit down a wall, off it with both feet at once */
  const STEP = { at: 13.4, ...dropOf(13.4, 100, 88, 64) };
  /* off from a metre up: the hips fall from 184 to 84, where the feet touch. Everything after that is written in seconds from the touch */
  const DROP = (() => { const d = dropOf(1.6, 184, 84, 40), after = (ks) => ks.map(([t, v]) => [d.hit + t, v]); return { at: 1.6, hit: d.hit, y: (ks) => ({ y: [...d.keys.slice(0, 9), ...after(ks)] }), of: (a, b, ks) => [[1.6, a], [d.hit, b], ...after(ks)] }; })();
  const HARD = dropOf(1.6, 184, 95.4, 89);
  /* a wall full of holds in other colours round the ones of a route: one in every field of a grid, a little out of line, none
     too close to the route's */
  const crowdOf = (mine, tones) => Object.fromEntries([...Array(66)].flatMap((_, i) => { const r = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return x - Math.floor(x); }, u = -118 + (i % 6) * 47 + 26 * (r(1) - 0.5), v = 34 + Math.floor(i / 6) * 28 + 14 * (r(2) - 0.5), kind = v < 96 ? "foot" : ["jug", "edge", "sloper", "jug", "pinch", "jug"][Math.floor(r(3) * 6)];
    return mine.some((h) => Math.hypot(h.u - u, h.v - v) < 25) ? [] : [["z" + i, { kind, u, v, tone: tones[Math.floor(r(4) * tones.length)], size: 0.85 + 0.3 * r(5), open: 90 + (kind === "foot" ? 0 : 40 * (r(6) - 0.5)) }]]; }));
  const LINE = { s1: { kind: "jug", u: -17, v: 158 }, s2: { kind: "jug", u: 15, v: 164 }, h3: { kind: "jug", u: -10, v: 206 }, h4: { kind: "jug", u: 26, v: 232 }, top: { kind: "jug", u: 6, v: 280, size: 1.45 }, p: { kind: "foot", u: -20, v: 40 }, q: { kind: "foot", u: 18, v: 36 }, r: { kind: "foot", u: 24, v: 84 }, s: { kind: "foot", u: -18, v: 104 }, y: { kind: "foot", u: 20, v: 136 } };
  /* rungs of a ladder of easy holds, a hand or a foot at a time: up and down again. at: when the first one goes, each: how long one takes */
  const RUNG = 24, RUNGS = Object.fromEntries([0, 1, 2, 3].flatMap((i) => [["l" + i, { kind: "jug", u: -19 + 3 * (i % 2), v: 166 + 2 * RUNG * i }], ["r" + i, { kind: "jug", u: 19 - 3 * (i % 2), v: 166 + RUNG + 2 * RUNG * i }], ["f" + i, { kind: "foot", u: -21, v: 38 + 2 * RUNG * i }], ["g" + i, { kind: "foot", u: 21, v: 38 + RUNG + 2 * RUNG * i }]]));
  function ladder(at, each, steps, end = 0.86) {
    const spot = { LH: 0, RH: 0, LF: 0, RF: 0 }, name = { LH: "l", RH: "r", LF: "f", RF: "g" }, moves = [], v = [[at, 0]], u = [[at, 0]], order = ["LF", "LH", "RF", "RH"]; let t = at, h = 0;
    steps.forEach((dir, n) => order.forEach((_, k) => { const limb = dir > 0 ? order[k] : order[3 - k]; spot[limb] += dir; moves.push({ t, dur: each * end, limb, to: name[limb] + spot[limb], arc: limb[1] === "H" ? 11 : 8 }); u.push([t + each * 0.35, limb[0] === "L" ? 7 : -7]); t += each; h += (dir * RUNG) / 2; v.push([t, h]); }));
    u.push([t + 0.3, 0]); return { moves, v, u, end: t };
  }
  /* jumping jacks: feet out and arms up, feet in and arms down */
  const JACKS = (() => { const beat = 0.46, n = 8, moves = [], v = [[0, 94]]; for (let i = 0; i < n; i++) { const t = 0.25 + i * beat, out = i % 2 === 0; for (const [l, s] of [["L", -1], ["R", 1]]) moves.push({ t, dur: beat * 0.86, limb: l + "F", to: { floor: [-52, s * (out ? 32 : 10)] }, arc: 0, up: 6 }, { t: t - 0.02, dur: beat * 0.92, limb: l + "H", to: out ? { rel: [13, 47, 4] } : DOWN, swing: 34 }); v.push([t + 0.04, 92], [t + beat * 0.45, out ? 97 : 99], [t + beat * 0.9, 90]); } return { moves, v: [...v, [4.4, 95]] }; })();
  /* the arms round in wide circles, once forward and once back, then the wrists */
  const SWINGS = [["", 4.7], ["", 6]].flatMap(([, t0], k) => { const way = [[12, -20, 40], [10, 42, 22], [26, 30, -12], [22, -30, -20], [9, -46, 3]]; return (k ? [...way.slice(0, 4).reverse(), way[4]] : way).flatMap((rel, i) => ["LH", "RH"].map((limb) => ({ t: t0 + 0.26 * i, dur: 0.26, limb, to: { rel } }))); }).concat(["LH", "RH"].flatMap((limb) => [{ t: 7.8, dur: 0.6, limb, to: { rel: [-4, -14, 34] } }, { t: 9.7, dur: 0.6, limb, to: { rel: [8, -26, 26] } }]));
  const CLIMB = (() => { const at = 13.4, each = 0.62, l = ladder(at, each, [1, 1, -1, -1]); return { at, each, ...l, moves: [...["LF", "RF"].map((limb, i) => ({ t: 11.4 + 0.4 * i, dur: 0.4, limb, to: { floor: [-38, i ? 11 : -11] }, arc: 0, up: 4 })), { t: 11.6, dur: 0.8, limb: "LH", to: "l0", arc: 8 }, { t: 11.9, dur: 0.8, limb: "RH", to: "r0", arc: 8 }, { t: 12.5, dur: 0.45, limb: "LF", to: "f0" }, { t: 12.9, dur: 0.45, limb: "RF", to: "g0" }, ...l.moves] }; })();
  /* the last few, while the wall leans over */
  const HARDER = [{ t: 24.7, dur: 0.8, limb: "LH", to: "l1", arc: 12 }, { t: 25.5, dur: 0.7, limb: "LF", to: "f1", arc: 9 }, { t: 27.3, dur: 0.8, limb: "RH", to: "r1", arc: 12 }];
  /* two feet's width and a bench: where one sits to put on shoes, stands up in them and tries a hold */
  const SAT = 3.6, UPON = 5.2;
  /* a fingerboard: a deep edge for all four fingers' last bones and more, and the smallest one above it */
  const DEEP = { kind: "edge", tone: "plain", like: { w: 25, d: 9, deep: 5.4, grip: 60 } }, TINY = { kind: "edge", tone: "plain", like: { w: 22, d: 4.4, deep: 3.2 } }, SLIPPED = dropOf(4.72, 107, 101, 86);
  const SCENES = {
    /* feet-hips: the same holds; only the hips move. Hands and feet are 1.6 m apart. */
    hips: {
      wall: 0, dur: 13, cam: [-16, 5], tall: 250, eye: [0, 128, 34], read: "hands", panels: [[-150, 320]],
      holds: { a: { kind: "jug", u: -21, v: 208 }, b: { kind: "jug", u: 21, v: 208 }, c: { kind: "foot", u: -25, v: 46 }, d: { kind: "foot", u: 25, v: 46 }, e: { kind: "foot", u: 33, v: 66 }, n: { kind: "edge", u: -44, v: 150, tone: "other" }, m: { kind: "sloper", u: 92, v: 176, tone: "other" } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 7.9, dur: 0.9, limb: "RF", to: "e", arc: 8 }],
      keys: { out: [[0, 58], [2.2, 58], [3.8, 50], [4.4, 50], [6, 16], [6.6, 16], [7.7, 34], [9, 34], [10.4, 16], [13, 16]], frog: [[0, 0], [2.2, 0], [3.7, 1], [13, 1]], u: [[0, 0], [6.6, 0], [7.6, -17], [9, -17], [10.4, 0], [13, 0]],
        twist: [[0, 0], [6.6, 0], [7.6, -16], [9, -16], [10.4, 0], [13, 0]], chin: [[0, 0.2], [2, 0.2], [4, 0], [6.6, 0], [7.5, -0.2], [9, -0.2], [10.2, 0], [13, 0]], nod: [[0, 0], [6.6, 0], [7.5, 0.3], [9, 0.3], [10.2, 0], [13, 0]] },
      tie: { v: { by: "out", keys: [[12, 93], [20, 93], [40, 101], [64, 110]] }, armL: { by: "out", keys: [[12, 0.9], [20, 0.92], [36, 1], [64, 1]] }, armR: { by: "out", keys: [[12, 0.9], [20, 0.92], [36, 1], [64, 1]] } },
      dial: { key: "out", t: 5.9, from: 14, to: 60, start: 58, also: { frog: [[14, 1], [40, 0.7], [60, 0]], chin: [[14, 0], [60, 0.2]] } },
      beats: [{ id: "out", t: 0, still: 1, bad: 1 }, { id: "open", t: 2.2, still: 4.1 }, { id: "in", t: 4.4, still: 6.4 }, { id: "peek", t: 6.6, still: 8.3, gaze: "e" }, { id: "back", t: 9, still: 11.5 }].map((b) => ({ ...b, show: ["force", "mass", "gap", ...(b.gaze ? ["gaze"] : [])] })),
      mistakes: {
        stick: { dur: 5.5, moves: [], keys: { out: [[0, 17], [0.9, 17], [3, 60], [5.5, 60]], frog: [[0, 1], [0.9, 1], [3, 0], [5.5, 0]], u: 0, twist: 0, nod: 0, chin: [[0, 0], [0.9, 0], [2.4, -0.7], [5.5, -0.7]] }, beats: [{ t: 0, show: ["force", "mass", "gap"] }] },
        knees: { dur: 5.5, notes: [{ at: "R.knee", from: 0.6, say: "noteKneeWall", to: [26, 24], bad: 1 }], moves: [], keys: { out: [[0, 58], [1, 58], [2.4, 45], [3, 47], [3.6, 45], [4.3, 47], [5, 45], [5.5, 45]], frog: 0, u: 0, twist: 0, nod: 0, chin: 0.1 }, beats: [{ t: 0, show: ["force", "mass", "gap"] }] },
      },
    },

    /* feet-toes: from close by. The toe of the shoe goes on without a sound, takes the weight and stays while the hips turn
       about it; then the feet change on one hold. */
    toes: {
      wall: 0, dur: 18, cam: [-46, 16], tall: 126, wide: 112, eye: [6, 77, 16], gaze: "x", panels: [], notes: [{ at: "L.foot", from: 10.2, say: "markL", to: [-14, 22] }, { at: "R.foot", from: 10.2, say: "markR", to: [20, 20] }],
      holds: { a: { kind: "jug", u: -16, v: 226 }, b: { kind: "jug", u: 22, v: 226 }, c: { kind: "foot", u: -22, v: 42 }, o: { kind: "foot", u: 20, v: 24 }, x: { kind: "foot", u: 10, v: 58, size: 1.5 }, f: { kind: "foot", u: 42, v: 48 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "o" },
      moves: [{ t: 0.9, dur: 1, limb: "RF", to: { at: [18, 64, 17], turn: 38 }, arc: 6 }, { t: 2.6, dur: 1.1, limb: "RF", to: "x", arc: 1 }, { t: 11.2, dur: 0.6, limb: "RF", to: { hold: "x", du: 7.5, turn: 8 }, arc: 2.5 }, { t: 13.2, dur: 1.2, limb: "LF", to: { hold: "x", du: -6, turn: 6 }, arc: 14, up: 9 }, { t: 14.9, dur: 0.9, limb: "RF", to: "f", arc: 8 }],
      keys: { u: [[0, -14], [3.9, -14], [5.4, 10], [9.8, 10], [11, -10], [11.9, -10], [13.1, 14], [14.5, 14], [15.9, 8], [18, 10]], v: [[0, 120], [3.9, 120], [5.4, 127], [9.8, 127], [11, 122], [13.1, 130], [15.9, 132], [18, 132]], out: [[0, 28], [3.9, 28], [5.4, 22], [18, 23]], armL: null, armR: null, frog: [[0, 0.55], [3.9, 0.55], [5.6, 0.88], [9.8, 0.88], [11, 0.55], [18, 0.55]], twist: [[0, 0], [5.7, 0], [6.8, 35], [7.4, 35], [8.8, -32], [9.3, -32], [10.2, 0], [18, 0]] },
      beats: [{ id: "look", t: 0, still: 2.3, show: ["gaze"] }, { id: "place", t: 2.5, still: 3.8, show: ["gaze", "touch"] }, { id: "weight", t: 3.9, still: 5.5, show: ["force", "touch"] }, { id: "pivot", t: 5.7, still: 7.1, show: ["force", "touch"] }, { id: "clear", t: 10, still: 12 }, { id: "swap", t: 12.6, still: 16.5 }].map((b) => ({ show: ["force"], ...b })),
      mistakes: {
        /* the hold under the arch: the foot lies along the wall and blocks the hips; heel and toe run into the wood */
        arch: { dur: 7, sole: 1, notes: [], start: { RF: "o" }, moves: [{ t: 0.4, dur: 0.9, limb: "RF", to: { hold: "x", past: 12, turn: 78, drop: 0 }, arc: 12 }], keys: { u: [[0, -14], [1.4, -14], [2.6, 8], [7, 8]], v: 122, out: 26, frog: 0.8, twist: [[0, 0], [2.8, 0], [3.5, 16], [4, 5], [4.7, 17], [5.2, 6], [5.9, 16], [6.4, 4], [7, 4]] }, beats: [{ t: 0, show: ["force", "touch"] }] },
        /* the eyes elsewhere: the foot feels its way up the wall until it bumps into the hold */
        scrape: { dur: 7, notes: [], moves: [{ t: 0.4, dur: 0.6, limb: "RF", to: { at: [24, 34, 1], turn: 30 }, arc: 5 }, { t: 1, dur: 0.7, limb: "RF", to: { at: [28, 48, 1], turn: 34 }, arc: 0 }, { t: 1.9, dur: 0.5, limb: "RF", to: { at: [31, 44, 1], turn: 34 }, arc: 3 }, { t: 2.4, dur: 0.7, limb: "RF", to: { at: [30, 60, 1], turn: 30 }, arc: 0 }, { t: 3.4, dur: 0.4, limb: "RF", to: { hold: "x", du: 6, turn: 40 }, arc: 4 }, { t: 4.4, dur: 0.35, limb: "RF", to: { hold: "x", du: 1, turn: 60 }, arc: 3 }], keys: { u: [[0, -14], [5, -14], [6.2, 4], [7, 4]], v: 120, out: 28, twist: 0, chin: 0.4 }, beats: [{ t: 0, show: ["force"] }] },
      },
    },

    /* feet-arms: the same holds with long arms and with bent ones. `bend` is how far the right elbow is from straight, in
       degrees; how high the body hangs follows from it. */
    arms: {
      wall: 0, dur: 14.5, cam: [-28, 4], tall: 240, eye: [0, 142, 30], read: "lever", panels: [[-150, 320]],
      holds: { a: { kind: "jug", u: -20, v: 206 }, b: { kind: "jug", u: 20, v: 206 }, c: { kind: "foot", u: -24, v: 44 }, d: { kind: "foot", u: 24, v: 44 }, e: { kind: "jug", u: -16, v: 242 }, f: { kind: "jug", u: 20, v: 244 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      notes: [{ at: "R.sh", from: 4.3, till: 5.6, say: "noteLow", to: [-58, 14] }],
      moves: [{ t: 10.3, dur: 0.8, limb: "LH", to: "e", arc: 14 }, { t: 11.6, dur: 0.8, limb: "RH", to: "f", arc: 14 }],
      keys: { bend: [[0, 0], [5.6, 0], [7, 90], [8.6, 90], [9, 90], [10.2, 118], [11.6, 116], [12.4, 80], [13.6, 0], [14.5, 0]], armL: [[0, 0], [10.2, 0], [11.1, 0.44], [11.6, 0.44], [12.4, 0], [14.5, 0]], u: 0, v: [[0, 118], [1.6, 118], [3.3, 95], [4.2, 95], [4.9, 99], [5.6, 98], [8.8, 98], [10.2, 104], [11.6, 107], [12.4, 126], [13.6, 134], [14.5, 134]], out: [[0, 48], [1.6, 48], [3.3, 27], [14.5, 25]], frog: [[0, 0.2], [1.6, 0.2], [3.3, 1], [8.8, 1], [10.2, 0.7], [14.5, 0.7]],
        shrug: [[0, 9], [3.9, 9], [4.8, 2], [14.5, 2]], chin: [[0, 0.1], [8.8, 0.1], [9.8, 0.35], [11, 0.3], [14.5, 0.15]] },
      tie: { armR: { by: "bend", keys: ARM_LONG }, armL: { by: "bend", keys: ARM_LONG }, v: { by: "bend", keys: [[0, 0], [30, 2], [60, 8], [90, 17], [120, 29]] } },
      dial: { key: "bend", unit: "°", t: 5.2, from: 0, to: 120 },
      beats: [{ id: "set", t: 0, still: 1.4 }, { id: "sink", t: 1.6, still: 3.6 }, { id: "shoulder", t: 3.9, still: 5.2 }, { id: "bent", t: 5.6, still: 8, bad: 1 }, { id: "reach", t: 8.8, still: 11.1 }, { id: "long", t: 11.3, still: 14.2 }].map((b) => ({ ...b, show: ["lever"] })),
      mistakes: {
        /* looking for the next hold with the arms pulled in all the while */
        pull: { dur: 6.5, notes: [], moves: [], keys: { bend: [[0, 100], [3, 100], [6.5, 108]], armL: 0, v: 98, out: 26, frog: 1, shrug: 4, chin: [[0, 0.1], [1, 0.4], [3.2, 0.4], [4.2, 0.1], [6.5, 0.1]], nod: [[0, 0], [1, 0.3], [2.4, 0.3], [3.4, -0.3], [4.8, -0.3], [5.8, 0], [6.5, 0]] }, beats: [{ t: 0, show: ["lever"] }] },
        /* long arms, but nothing holds the shoulders: they slide up to the ears */
        slack: { dur: 5, notes: [{ at: "R.sh", from: 1.8, say: "noteEar", to: [-52, 18], bad: 1 }], moves: [], keys: { bend: 0, armL: 0, v: [[0, 99], [1, 99], [2.6, 86], [5, 86]], out: [[0, 27], [1, 27], [2.6, 33], [5, 33]], frog: 1, shrug: [[0, 2], [1, 2], [2.6, 15], [5, 15]], chin: [[0, 0.1], [1, 0.1], [2.6, -0.35], [5, -0.35]] }, beats: [{ t: 0, show: ["lever"] }] },
      },
    },

    /* feet-stand: a foot up, the hips over it, the leg straightens, and only then a hand goes up */
    stand: {
      wall: 0, dur: 13.5, cam: [-58, 5], tall: 276, eye: [8, 148, 24], read: "hands", panels: [[-150, 330]],
      holds: { a: { kind: "jug", u: -18, v: 210 }, b: { kind: "jug", u: 33, v: 208 }, c: { kind: "foot", u: -20, v: 36 }, d: { kind: "foot", u: 10, v: 32 }, e: { kind: "foot", u: 29, v: 66 }, f: { kind: "foot", u: 0, v: 62 }, g: { kind: "jug", u: 42, v: 258 }, h: { kind: "jug", u: 4, v: 254 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 1.4, dur: 1, limb: "RF", to: "e", arc: 14 }, { t: 5.5, dur: 1.3, limb: "LF", to: { at: [-16, 50, 3], turn: 40 }, arc: 8 }, { t: 7.8, dur: 0.9, limb: "RH", to: "g", arc: 6, swing: 24 }, { t: 9.7, dur: 0.6, limb: "LF", to: "f", arc: 5 }, { t: 10.8, dur: 0.9, limb: "LH", to: "h", arc: 22 }],
      keys: { u: [[0, -5], [0.4, -5], [1.4, -15], [2.5, -15], [4.2, 24], [5, 29], [7.4, 27], [9, 27], [10.6, 19], [13.5, 17]], v: [[0, 98], [2.6, 98], [4.2, 100], [5.2, 103], [7.4, 159], [9, 160], [10.8, 144], [13.5, 143]], out: [[0, 39], [2.6, 39], [4.2, 36], [5.2, 30], [7.4, 14], [9, 14], [10.6, 19], [13.5, 20]], armL: null, armR: null, chin: [[0, 0.1], [7, 0.1], [7.8, 0.25], [13.5, 0.2]] },
      beats: [{ id: "foot", t: 0, still: 2.5 }, { id: "shift", t: 2.6, still: 4.9 }, { id: "stand", t: 5.2, still: 7.4 }, { id: "reach", t: 7.6, still: 9 }, { id: "settle", t: 9.2, still: 13 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        /* the hand goes first: the arms drag the body up, the feet are left without a hold */
        hand: { dur: 7, moves: [{ t: 2.7, dur: 0.6, limb: "RF", to: { rel: [4, -78, 4] }, arc: 6 }, { t: 3, dur: 0.8, limb: "RH", to: "g", arc: 24 }, { t: 3.3, dur: 0.6, limb: "LF", to: { rel: [5, -80, -6] }, arc: 6 }], keys: { u: [[0, -5], [1.2, -5], [2.8, 0], [4, 14], [5, 18], [7, 17]], v: [[0, 98], [0.8, 98], [2.8, 128], [3.8, 143], [4.8, 138], [7, 138]], out: [[0, 39], [0.8, 39], [2.8, 34], [4, 28], [7, 27]], chin: [[0, 0.1], [1, 0.3], [3.8, 0.3], [4.8, -0.4], [7, -0.4]] }, beats: [{ t: 0, show: ["force", "mass"] }] },
        /* the leg pushes before the weight is over it: the body is pushed away to the side and off the wall */
        early: { dur: 7, notes: [{ at: "mass", from: 1.9, till: 3.5, say: "noteBeside", to: [-34, 20], bad: 1 }, { at: "R.foot", from: 3.5, say: "noteSlips", to: [26, -26], bad: 1 }], moves: [{ t: 0.6, dur: 0.9, limb: "RF", to: "e", arc: 14 }, { t: 3.5, dur: 0.35, limb: "RF", to: { rel: [8, -70, 14] }, arc: 10 }], keys: { u: [[0, -15], [2, -15], [3.4, -26], [4.2, -36], [5.2, -30], [7, -28]], v: [[0, 98], [2, 98], [3.4, 116], [4.1, 101], [5, 104], [7, 103]], out: [[0, 39], [2, 39], [3.4, 50], [4.2, 66], [5.2, 54], [7, 52]], twist: [[0, 0], [3.4, 0], [4.3, 26], [5.6, 12], [7, 12]] }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },

    /* holds-edges: the right hand goes from a jug to a small edge and stays there; only the grip changes. The eye of the
       window looks from the thumb's side. */
    edges: {
      wall: 0, dur: 14.5, cam: [-60, 4], tall: 224, eye: [6, 148, 24], read: "grip", lens: { round: 1.2, tall: 16.5 }, panels: [[-150, 330]],
      holds: { a: { kind: "jug", u: -20, v: 206 }, b: { kind: "jug", u: 7, v: 198 }, x: { kind: "edge", ...CRIMP, u: 26, v: 226 }, y: { kind: "edge", ...CRIMP, u: -14, v: 236 }, c: { kind: "foot", u: -20, v: 50 }, d: { kind: "foot", u: 22, v: 48 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 2.9, dur: 0.9, limb: "RH", to: { hold: "x", grip: "open" }, arc: 14 }, { t: 5.6, dur: 0.8, limb: "RH", to: { hold: "x", grip: "half" } }, { t: 8, dur: 0.9, limb: "RH", to: { hold: "x", grip: "full" } }, { t: 11.3, dur: 1, limb: "RH", to: { hold: "x", grip: "open" } }],
      keys: { u: [[0, 0], [1.8, 0], [2.8, -8], [3.8, -6], [5, 4], [14.5, 4]], v: [[0, 94], [1.8, 94], [2.9, 112], [3.8, 114], [5, 110], [8, 110], [9.2, 115], [11.2, 115], [12.6, 109], [14.5, 109]], out: [[0, 27], [2.8, 25], [14.5, 25]], armL: null, armR: null, shrug: 3, frog: 0.8, chin: [[0, 0.1], [1.8, 0.1], [2.8, 0.3], [5, 0.15], [14.5, 0.15]], nod: [[0, 0], [1.8, 0], [2.8, 0.15], [14.5, 0.12]] },
      beats: [{ id: "jug", t: 0, still: 1.4 }, { id: "open", t: 2, still: 4.9 }, { id: "half", t: 5.4, still: 7.2 }, { id: "full", t: 7.8, still: 10 }, { id: "ease", t: 11.1, still: 13.6 }].map((b) => ({ ...b, hands: 1, show: ["force", "pulley"] })),
      mistakes: {
        /* a full crimp on every hold, one after the other, and tight arms with it */
        crimp: { dur: 7, start: { LH: { hold: "p", grip: "full" }, RH: { hold: "q", grip: "full" } }, holds: { p: { kind: "edge", u: -20, v: 206 }, q: { kind: "edge", u: 18, v: 202 }, a: { kind: "jug", u: -66, v: 170, tone: "other" }, b: { kind: "jug", u: 62, v: 164, tone: "other" } }, moves: [{ t: 1.8, dur: 0.9, limb: "RH", to: { hold: "x", grip: "full" }, arc: 14 }, { t: 4, dur: 0.9, limb: "LH", to: { hold: "y", grip: "full" }, arc: 14 }],
          keys: { u: [[0, 0], [1.6, -7], [2.8, -5], [3.9, 8], [5, 6], [7, 4]], v: [[0, 116], [1.6, 120], [2.8, 126], [3.9, 130], [5, 136], [7, 136]], out: 25, nod: 0, chin: 0.2 }, beats: [{ t: 0, hands: 1, show: ["force", "pulley"] }] },
        /* a jug squeezed as if it were about to be lost: tight fingers, bent arms, shoulders up */
        squeeze: { dur: 5.5, start: { LH: "a", RH: "b" }, moves: [{ t: 0.8, dur: 0.9, limb: "RH", to: { hold: "b", grip: "clench" } }, { t: 0.9, dur: 0.9, limb: "LH", to: { hold: "a", grip: "clench" } }], keys: { u: 0, v: [[0, 94], [0.8, 94], [2.4, 121], [5.5, 121]], out: 26, shrug: [[0, 3], [0.8, 3], [2.4, 9], [5.5, 9]], chin: 0.1, nod: 0 }, beats: [{ t: 0, hands: 1, show: ["force", "pulley"] }] },
      },
    },

    /* holds-slopers: a round hold is held by friction, with the body low and under it; once the body comes up the pull points
       off the hold and the hand slides away. Then a hold to pinch. */
    slopers: {
      wall: 0, dur: 17, cam: [-56, 4], tall: 246, eye: [4, 138, 26], lens: { round: 0.45 }, panels: [[-150, 330]], tug: [9.4, 10.5],
      holds: { j: { kind: "jug", u: -26, v: 206 }, x: { kind: "sloper", u: 18, v: 200, size: 1.35 }, p: { kind: "pinch", u: 40, v: 222, size: 1.15 }, c: { kind: "foot", u: -22, v: 44 }, d: { kind: "foot", u: 26, v: 42 } },
      start: { LH: "j", RH: { rel: [10, 14, 26] }, LF: "c", RF: "d" },
      moves: [{ t: 0.5, dur: 0.9, limb: "RH", to: { hold: "x", du: 5 }, arc: 8 }, { t: 1.8, dur: 0.5, limb: "RH", to: { hold: "x", du: 0 }, arc: 1.2 }, { t: 6, dur: 0.9, limb: "LH", to: DOWN, arc: 14 }, { t: 7.9, dur: 0.8, limb: "LH", to: "j", arc: 12 }, { t: 9.5, dur: 1, limb: "RH", to: { hold: "x", slip: 7 } }, { t: 10.5, dur: 0.45, limb: "RH", to: { rel: [16, -26, 20] }, arc: 12 }, { t: 12.2, dur: 0.9, limb: "RH", to: "p", arc: 20 }],
      keys: { u: [[0, 0], [2.6, 0], [4, 2], [5.9, 14], [8, 14], [8.9, 6], [10.4, 8], [11.2, -10], [12.1, -8], [13.6, 14], [17, 16]], v: [[0, 112], [2.6, 112], [4.3, 90], [8.8, 90], [10.3, 124], [11.2, 114], [12.1, 116], [14.2, 106], [17, 106]], out: [[0, 25], [4.3, 24], [8.8, 24], [10.3, 40], [11.2, 34], [12.3, 26], [17, 24]], armL: null, armR: null, shrug: 3, chin: [[0, 0.1], [8.6, 0.1], [9.8, 0.35], [10.8, -0.1], [12, 0.2], [17, 0.1]] },
      beats: [{ id: "wrap", t: 0, still: 2.4, hands: 1 }, { id: "low", t: 2.6, still: 4.8 }, { id: "load", t: 5, still: 7.4 }, { id: "rise", t: 8.8, still: 10.2, bad: 1 }, { id: "pinch", t: 11.8, still: 15.5, hands: 1 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        /* held like an edge: only the fingertips touch, and they slide off as the weight comes on */
        tips: { dur: 4.6, still: 1.6, lens: { round: 0.75 }, start: { RH: { hold: "x", grip: "tips" } }, tug: [1.4, 2.9], moves: [{ t: 1.9, dur: 1, limb: "RH", to: { hold: "x", grip: "tips", slip: 3 } }, { t: 2.9, dur: 0.45, limb: "RH", to: { rel: [16, -26, 20] }, arc: 12 }], keys: { u: [[0, 0], [0.8, 0], [2.6, 11], [3.5, -8], [4.6, -8]], v: [[0, 106], [0.8, 106], [2.6, 98], [3.5, 100], [4.6, 100]], out: [[0, 26], [2.8, 27], [3.5, 34], [4.6, 31]], chin: [[0, 0.1], [2.8, 0.1], [3.5, -0.1], [4.6, 0]] }, beats: [{ t: 0, hands: 1, show: ["force", "mass"] }] },
        /* up too fast, the hips off the wall */
        stand: { dur: 5.5, start: { RH: "x" }, tug: [1.1, 2.2], moves: [{ t: 1.4, dur: 0.8, limb: "RH", to: { hold: "x", slip: 7 } }, { t: 2.2, dur: 0.4, limb: "RH", to: { rel: [16, -26, 20] }, arc: 14 }], keys: { u: [[0, 8], [0.8, 8], [2.2, 12], [3.1, -12], [5.5, -10]], v: [[0, 90], [0.8, 90], [2, 130], [3.1, 116], [5.5, 114]], out: [[0, 24], [0.8, 24], [2, 52], [3.1, 50], [5.5, 40]], chin: [[0, 0.1], [0.8, 0.4], [2.2, 0.4], [3, -0.2], [5.5, -0.1]] }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },

    direction: {
      wall: 0, dur: ROUND.end, cam: [-82, 3], tall: 262, eye: [6, 128, 30], read: "side", opens: ["x"], panels: [[-150, 250]],
      holds: { x: { ...TURNED, open: ROUND.open }, j: { kind: "jug", u: -18, v: 200 }, k: { kind: "jug", u: -38, v: 224 }, ...CHIPS },
      start: ROUND.start, moves: ROUND.moves, keys: { ...ROUND.keys, armL: 0.85 },
      beats: [{ id: "top", t: 0, still: 1.5 }, { id: "side", t: 2.6, still: 7.4, hands: 1 }, { id: "gaston", t: 8, still: 13.4, hands: 1 }, { id: "under", t: 14, still: 19.4, hands: 1 }, { id: "spin", t: 20, still: 23.4 }].map((b) => ({ ...b, show: ["open", "force", "mass"] })),
      mistakes: {
        below: { dur: 5, slips: 1.8, tug: 1.85, holds: { x: { ...TURNED, open: 0 } }, start: { LH: FREE, RH: "x", LF: "m1", RF: "m2" }, moves: [{ t: 1.85, dur: 0.45, limb: "RH", to: { rel: [18, -30, 22] }, arc: 22 }, { t: 1.75, dur: 0.55, limb: "LH", to: "j" }],
          keys: { u: [[0, 34], [1.7, 36], [2.4, 18], [5, 10]], v: [[0, 98], [1.7, 94], [2.5, 106], [5, 112]], out: [[0, 24], [1.7, 28], [2.4, 38], [3.4, 30], [5, 28]], twist: 0, side: 0, armR: 1, armL: 1 }, beats: [{ t: 0, show: ["open", "force", "mass"] }] },
        low: { dur: 5, slips: 2, tug: 2.05, holds: { x: { ...TURNED, open: 270 } }, start: { LH: "j", RH: "x", LF: "m1", RF: "m2" }, moves: [{ t: 2.05, dur: 0.5, limb: "RH", to: { rel: [12, -36, 14] }, arc: 12 }],
          keys: { u: [[0, 18], [2, 18], [2.8, 4], [5, 0]], v: [[0, 112], [2, 110], [5, 106]], out: [[0, 34], [2, 38], [2.8, 40], [5, 30]], twist: 0, side: 0, armR: 0.8, armL: 1 }, beats: [{ t: 0, show: ["open", "force", "mass"] }] },
      },
    },

    /* holds-route: read from the ground: start and top, the hands in their order, the feet, where to rest and what is hard.
       Then climbed as read. The fourth hold does not stay in the hand; one foot is changed, and it does. */
    route: {
      wall: 0, dur: 26.4, cam: [-62, -3], tall: 306, eye: [4, 148, 30], pace: [[0, 1], [7.7, 1], [8.3, 1.2], [14, 1.2], [14.6, 1], [18.3, 1], [18.9, 1.25], [21.4, 1.25], [22, 1], [26.4, 1]], panels: [],
      holds: { h1: { kind: "jug", u: -23, v: 160 }, h2: { kind: "jug", u: 18, v: 170 }, h3: { kind: "jug", u: -8, v: 203, size: 1.25 }, h4: { kind: "edge", u: 34, v: 237 }, h5: { kind: "jug", u: 10, v: 270, size: 1.35 },
        p: { kind: "foot", u: -16, v: 34 }, q: { kind: "foot", u: 14, v: 30 }, r: { kind: "foot", u: 14, v: 62 }, s: { kind: "foot", u: -20, v: 66 }, y: { kind: "foot", u: 40, v: 86 } },
      start: { LH: DOWN, RH: DOWN, LF: { floor: [-72, -61] }, RF: { floor: [-72, -39] } },
      moves: [{ t: 1.9, dur: 0.6, limb: "LH", to: POINT }, { t: 2.6, dur: 0.6, limb: "RH", to: POINT }, { t: 3.3, dur: 0.6, limb: "LH", to: DOWN }, { t: 4, dur: 0.7, limb: "RH", to: DOWN },
        /* up to the wall and on */
        ...[["LF", { floor: [-48, -20] }], ["RF", { floor: [-36, 12] }]].map(([limb, to], i) => ({ t: 7.8 + 0.55 * i, dur: 0.6, limb, to, arc: 0, up: 5 })), { t: 8.5, dur: 0.8, limb: "LH", to: "h1", arc: 8 }, { t: 8.9, dur: 0.8, limb: "RH", to: "h2", arc: 8 }, { t: 9.7, dur: 0.7, limb: "RF", to: "q" }, { t: 10.4, dur: 0.7, limb: "LF", to: "p" },
        { t: 11.3, dur: 0.7, limb: "RF", to: "r" }, { t: 12.3, dur: 0.8, limb: "LH", to: "h3", arc: 24 }, { t: 13.3, dur: 0.8, limb: "LF", to: "s" }, { t: 14.5, dur: 0.7, limb: "RH", to: "h4", arc: 14 },
        /* off */
        { t: 15.45, dur: 0.4, limb: "RH", to: { rel: [16, -6, 26] }, arc: 12 }, { t: 15.5, dur: 0.4, limb: "LH", to: { rel: [16, -8, 26] }, arc: 10 }, { t: 15.5, dur: OFF.hit - 15.5, limb: "LF", to: { floor: [-54, -15] }, arc: 10 }, { t: 15.5, dur: OFF.hit - 15.5, limb: "RF", to: { floor: [-50, 17] }, arc: 10 }, { t: 16.5, dur: 0.8, limb: "LH", to: DOWN }, { t: 16.5, dur: 0.8, limb: "RH", to: DOWN },
        /* the hard step again, from the hold that can be reached from the mat */
        { t: 18.6, dur: 0.8, limb: "LH", to: "h3", arc: 8 }, { t: 18.9, dur: 1.1, limb: "RH", to: "h2", arc: 8, swing: 16 }, { t: 19.7, dur: 0.8, limb: "LF", to: "s", arc: 14 }, { t: 20.6, dur: 0.9, limb: "RF", to: "y", arc: 12 }, { t: 22.3, dur: 0.9, limb: "RH", to: "h4", arc: 14 }, { t: 23.7, dur: 0.9, limb: "LH", to: { hold: "h5", du: -PALM }, arc: 26 }, { t: 25.1, dur: 0.8, limb: "RH", to: { hold: "h5", du: PALM }, arc: 14 }],
      keys: { u: [[0, -50], [7.7, -50], [9, -2], [10.3, -8], [11.2, -4], [12.2, 8], [13.2, 2], [14.3, 4], [15.4, 12], [16.1, 2], [18.4, 2], [19.6, 2], [20.5, -10], [22.1, 22], [23.2, 26], [24.1, 15], [25, 12], [26.4, 12]],
        v: [[0, 95], [8.8, 95], [9.8, 94], [10.6, 93], [11.2, 94], [12.4, 116], [13.4, 118], [14.6, 137], [15.4, 143], ...OFF.keys, [OFF.still + 0.2, 61], [17.3, 94.5], [18.5, 95], [19.6, 96], [20.5, 97], [21.7, 120], [22.5, 148], [23.6, 150], [24.6, 160], [26.4, 162]],
        out: [[0, 77], [7.7, 77], [9.2, 38], [10.3, 32], [11.2, 28], [14.5, 25], [15.4, 28], [OFF.hit, 58], [OFF.still, 66], [17.3, 54], [18.4, 52], [19.6, 32], [20.6, 30], [21.8, 26], [26.4, 22]], lean: 0, armL: null, armR: null, shrug: 4, chin: [[0, 0.15], [0.6, 0.5], [7.4, 0.5], [8.4, 0.2], [15.4, 0.3], [16, 0], [17, 0.45], [18.4, 0.4], [26.4, 0.2]], nod: [[0, 0.1], [7.6, 0.1], [8.8, 0], [26.4, 0]] },
      marks: [...["h1", "h2"].map((hold) => ({ hold, from: 0.3, till: 1.9, kind: "start", at: hold === "h1" ? [-25, 0] : [25, 0] })), { hold: "h5", from: 1, till: 1.9, kind: "top", at: [30, 0] },
        ...HAND_MARKS(1.9, undefined, 0.55),
        ...[["p", "L", -14], ["q", "R", 14], ["r", "R", 14], ["s", "L", -14]].map(([hold, side, x], i) => ({ hold, side, kind: "foot", from: 4.7 + 0.35 * i, at: [x, 0] })),
        { hold: "h3", from: 6.2, till: 7.8, kind: "rest", at: [0, 24] }, { hold: "h4", from: 6.8, till: 7.8, kind: "hard", at: [0, -22] }, { hold: "h4", from: 16.2, till: 23.4, kind: "hard", at: [0, -22] }, { hold: "r", from: 17.1, till: 20.6, kind: "old" }, { hold: "y", from: 17.6, side: "R", kind: "new", at: [21, 0] }],
      beats: [{ id: "ends", t: 0, still: 1.6 }, { id: "hands", t: 1.9, still: 4.3 }, { id: "feet", t: 4.6, still: 6 }, { id: "marks", t: 6.1, still: 7.4 }, { id: "climb", t: 7.7, still: 14 }, { id: "revise", t: 15.4, still: 21.9 }].map((b) => ({ ...b, show: ["marks"] })),
      mistakes: {
        /* only the hands were read: on the wall the feet have to be looked for, while the arms hold on */
        nofeet: { dur: 7.5, pace: null, marks: HAND_MARKS(0), start: { LH: "h1", RH: "h2", LF: "p", RF: "q" }, moves: [{ t: 0.8, dur: 1.1, limb: "LH", to: "h3", arc: 20 }, { t: 2.1, dur: 0.6, limb: "RF", to: { at: [30, 48, 2], turn: 40 } }, { t: 2.9, dur: 0.6, limb: "RF", to: { at: [37, 66, 2], turn: 40 } }, { t: 3.8, dur: 0.7, limb: "RF", to: { at: [7, 52, 2], turn: 20 } }, { t: 5, dur: 0.7, limb: "RF", to: "q" }],
          keys: { u: [[0, 0], [0.7, 6], [2, -6], [5, -6], [7.5, 0]], v: [[0, 112], [0.7, 112], [2, 116], [7.5, 112]], out: [[0, 28], [1.6, 28], [2.6, 44], [5.4, 44], [7.5, 38]], chin: [[0, 0.3], [1.4, 0.3], [2.2, -0.35], [7.5, -0.35]], nod: [[0, 0], [1.6, 0], [2.4, 0.3], [3.4, 0.3], [4.2, -0.1], [7.5, 0]] }, beats: [{ t: 0, show: ["marks"] }] },
        /* the plan is gone after two moves: a hand out, back again, the other one, and all the while the arms are bent */
        forget: { dur: 8, pace: null, marks: HAND_MARKS(0, 1.4), start: { LH: "h1", RH: "h2", LF: "p", RF: "r" }, moves: [{ t: 0.7, dur: 0.9, limb: "LH", to: "h3", arc: 26 }, { t: 2.6, dur: 0.8, limb: "RH", to: { at: [30, 212, 12] }, arc: 8 }, { t: 3.9, dur: 0.7, limb: "RH", to: "h2", arc: 8 }, { t: 5.1, dur: 0.8, limb: "LH", to: { at: [5, 226, 14] }, arc: 8 }, { t: 6.4, dur: 0.7, limb: "LH", to: "h3", arc: 8 }],
          keys: { u: [[0, 4], [2.4, 2], [3.4, 0], [4.8, 6], [6, 8], [8, 2]], v: [[0, 116], [2.4, 122], [3.4, 128], [4.6, 122], [5.9, 128], [7.2, 118], [8, 118]], out: 28, chin: 0.4, nod: [[0, 0], [1.6, 0], [2.4, 0.3], [3.6, 0.3], [4.6, -0.3], [5.8, 0.2], [6.8, -0.3], [8, 0]] }, beats: [{ t: 0, show: ["marks"] }] },
      },
    },

    /* holds-shake: a rest on two good holds. The body hangs under the hand that stays; the other one drops and is shaken out */
    shake: {
      wall: 0, dur: 17.5, cam: [-62, 5], tall: 264, eye: [2, 150, 26], panels: [[-150, 330]],
      holds: { a: { kind: "jug", u: -19, v: 217, size: 1.15 }, b: { kind: "jug", u: 19, v: 217, size: 1.15 }, c: { kind: "foot", u: -26, v: 44 }, d: { kind: "foot", u: 26, v: 44 }, e: { kind: "foot", u: 10, v: 30 }, n: { kind: "jug", u: -8, v: 256 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "e" },
      moves: [{ t: 0.5, dur: 0.8, limb: "RF", to: "d", arc: 7 }, { t: 3.9, dur: 0.9, limb: "LH", to: DOWN, arc: 14 }, { t: 7.6, dur: 0.8, limb: "LH", to: "a", arc: 12 }, { t: 9.5, dur: 0.9, limb: "RH", to: DOWN, arc: 14 }, { t: 12.9, dur: 0.8, limb: "RH", to: "b", arc: 12 }, { t: 16, dur: 0.8, limb: "LH", to: "n", arc: 14 }],
      keys: { u: [[0, -6], [0.4, -6], [1.6, 0], [2.4, 2], [3.7, 14], [7.7, 14], [9.3, -14], [13, -14], [14.4, 2], [17.5, 4]], v: [[0, 122], [2, 122], [3.6, 101], [13.6, 101], [14.6, 104], [15.9, 131], [17.5, 132]], out: [[0, 24], [2, 24], [3.6, 27], [14.4, 27], [15.9, 22], [17.5, 22]], armL: null, armR: null, shrug: 3, shake: [[0, 0], [4.9, 0], [5.3, 1], [7, 1], [7.4, 0], [10.6, 0], [11, 1], [12.3, 1], [12.7, 0], [17.5, 0]],
        chin: [[0, 0.1], [13.8, 0.1], [14.6, 0.42], [17.5, 0.3]], nod: [[0, 0], [3.9, 0], [5, -0.22], [7.4, -0.22], [8.4, 0], [9.6, 0], [10.6, 0.22], [12.6, 0.22], [13.6, 0], [17.5, 0]] },
      beats: [{ id: "park", t: 0, still: 1.8 }, { id: "long", t: 2, still: 3.8 }, { id: "drop", t: 3.9, still: 4.85 }, { id: "shake", t: 4.9, still: 6 }, { id: "switch", t: 7.5, still: 11.4 }, { id: "plan", t: 13.6, still: 15.2 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        /* rests with the arm that holds bent */
        bent: { dur: 7, moves: [{ t: 1, dur: 0.9, limb: "LH", to: DOWN, arc: 14 }], keys: { u: [[0, 8], [7, 8]], v: [[0, 124], [2.5, 124], [7, 120]], out: 25, shake: [[0, 0], [2, 0], [2.4, 1], [6, 1], [6.4, 0], [7, 0]], chin: 0.1, nod: 0 }, start: { RF: "d" }, beats: [{ t: 0, show: ["force", "mass"] }] },
        /* rests where there is nothing to rest on: small edges, the feet close together and low */
        poor: { dur: 7, holds: { a: { kind: "edge", u: -19, v: 210 }, b: { kind: "edge", u: 19, v: 210 }, c: { kind: "foot", u: -20, v: 34, size: 0.7 }, e: { kind: "foot", u: 6, v: 30, size: 0.7 }, d: { kind: "foot", u: 26, v: 44, tone: "other" } }, moves: [{ t: 0.9, dur: 0.8, limb: "LH", to: DOWN, arc: 14 }, { t: 4.3, dur: 0.45, limb: "LH", to: "a", arc: 10 }],
          keys: { u: [[0, 0], [0.8, 4], [2.4, 6], [4.2, 9], [5.2, 2], [7, 0]], v: [[0, 104], [1, 104], [4.2, 98], [5.2, 102], [7, 102]], out: [[0, 32], [1, 33], [4.2, 46], [5.2, 36], [7, 36]], shake: [[0, 0], [1.9, 0], [2.3, 1], [3.7, 1], [4.1, 0], [7, 0]], chin: 0.1, nod: 0 }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },

    /* balance-door: right hand and right foot are in one line; the left hand lets go */
    door: {
      wall: 14, dur: 19, cam: [-62, 18], tall: 268, eye: [6, 134, 40], read: "door", axis: [[0, ["RH", "RF"]], [13.4, ["RH", "LF"]]], panels: [[-140, 300], [170, 190, 40, 60]],
      holds: { a: { kind: "jug", u: -24, v: 209 }, b: { kind: "jug", u: 14, v: 215 }, c: { kind: "foot", u: 14, v: 48 }, e: { kind: "jug", u: -26, v: 247 }, f: { kind: "foot", u: -16, v: 58 }, g: { kind: "jug", u: -48, v: 231 } },
      start: { LH: "a", RH: "b", LF: { rel: [4, -66, 10] }, RF: { hold: "c", turn: 50 } },
      moves: [{ t: 2, dur: 0.5, limb: "LH", to: { rel: [16, -30, 16] } }, { t: 5.2, dur: 0.6, limb: "LH", to: "a" }, { t: 6.4, dur: 1.2, limb: "LF", to: { at: [62, 34, 26], turn: -60 }, arc: 46 }, { t: 9.1, dur: 1.1, limb: "LH", to: "e", arc: 10 },
        { t: 11.4, dur: 0.9, limb: "LH", to: "a", arc: 8 }, { t: 11.8, dur: 0.75, limb: "LF", to: { rel: [8, -56, -30] }, arc: 24 }, { t: 12.55, dur: 0.75, limb: "LF", to: "f", arc: 16 }, { t: 13.35, dur: 1, limb: "RF", to: { at: [106, 80, 4], turn: 74 }, arc: 10 }, { t: 15.4, dur: 1, limb: "LH", to: "g", arc: 10 }],
      keys: { u: [[0, -6], [6.2, -6], [7.6, 2], [11.6, 2], [13, 0], [14.4, -4], [16.4, -10], [19, -10]], v: [[0, 100], [6.4, 100], [8.2, 104], [9.4, 126], [11.4, 126], [12.4, 104], [15, 110], [16.4, 131], [19, 131]], out: 25, lean: [[0, 0], [8, 0], [9.2, -14], [11.4, -14], [12.8, 0], [19, 0]], twist: [[0, 0], [6, 0], [7.4, 44], [11.6, 44], [13, 0], [19, 0]], side: [[0, 0], [7.8, 0], [9, -10], [11.4, -10], [12.2, -3], [13.4, 0], [19, 0]], bal: [[0, 0], [6.4, 0], [8, 1], [12.2, 1], [12.7, 0], [13.4, 0], [14.9, 1], [19, 1]], armR: [[0, 1], [8.2, 1], [9.4, 0.66], [11.4, 0.66], [12.4, 1], [15.2, 1], [16.4, 0.62], [19, 0.62]] },
      hinge: { from: 2.1, back: 4.5, shut: 5.5 },
      beats: [{ id: "axis", t: 0, still: 1.2 }, { id: "swing", t: 2, still: 3.6, bad: 1 }, { id: "flag", t: 5.6, still: 8 }, { id: "reach", t: 8.2, still: 10.8 }, { id: "side", t: 11.6, still: 17.5 }].map((b) => ({ ...b, show: ["axis", "mass"] })),
      mistakes: {
        limp: { dur: 6, moves: [{ t: 0.8, dur: 0.8, limb: "LF", to: { at: [-10, 26, 20], turn: 10 }, arc: 14 }, { t: 2.4, dur: 0.9, limb: "LH", to: { rel: [16, 20, 14] } }], keys: { u: -6, v: 100, twist: 0, bal: 0, armR: 1 }, hinge: { from: 2.6 }, beats: [{ t: 0, show: ["axis", "mass"] }] },
        wrongway: { dur: 6, moves: [{ t: 0.8, dur: 1, limb: "LF", to: { at: [-66, 58, 6], turn: 60 }, arc: 10 }, { t: 2.4, dur: 0.9, limb: "LH", to: { rel: [16, 20, 14] } }], keys: { u: -6, v: 100, twist: 0, bal: 0, armR: 1 }, hinge: { from: 2.6 }, beats: [{ t: 0, show: ["axis", "mass"] }] },
      },
    },

    /* balance-turn: the same reach front on and with the right hip turned in; then a knee dropped between two footholds */
    turnin: {
      wall: 6, map: 1, dur: 21, cam: [-64, 8], tall: 286, eye: [[0, 0, 140, 28], [10.4, 0, 140, 28], [12.8, 4, 172, 28], [21, 4, 174, 28]], read: "reach", panels: [[-150, 340]],
      holds: { a: { kind: "jug", u: -26, v: 227 }, a2: { kind: "jug", u: -18, v: 254 }, b: { kind: "jug", u: 36, v: 190 }, g: { kind: "jug", u: 20, v: 246 }, h: { kind: "jug", u: 16, v: 284 }, c: { kind: "foot", u: -46, v: 42 }, d: { kind: "foot", u: 8, v: 56 }, e: { kind: "foot", u: -34, v: 90 }, f: { kind: "foot", u: 38, v: 92 }, i: { kind: "foot", u: 22, v: 72 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 0.9, dur: 0.9, limb: "RH", to: { at: [22, 228, 9] }, arc: 10 }, { t: 2.6, dur: 0.8, limb: "RH", to: "b", arc: 10 }, { t: 3.5, dur: 0.7, limb: "RF", to: { at: [15, 47, 22], turn: 0, drop: 0 }, arc: 2 }, { t: 4.2, dur: 0.8, limb: "RF", to: { hold: "d", turn: -50 }, arc: 2 }, { t: 7.3, dur: 0.9, limb: "RH", to: "g", arc: 14 },
        { t: 9.9, dur: 0.9, limb: "LH", to: "a2", arc: 12 }, { t: 10.8, dur: 0.9, limb: "LF", to: "e", arc: 12 }, { t: 12, dur: 1, limb: "RF", to: { hold: "f", turn: -62 }, arc: 14 }, { t: 15.4, dur: 0.9, limb: "RH", to: "h", arc: 12 }, { t: 18, dur: 1.2, limb: "RF", to: { hold: "i", turn: 40 }, arc: 18 }],
      keys: { u: [[0, -10], [0.8, -10], [1.8, -4], [3.4, -16], [4.8, -14], [6.4, -4], [8.4, 0], [10.6, -2], [12, -10], [13.4, 2], [15, 6], [17.4, 4], [19.4, -2], [21, -2]], v: [[0, 114], [0.8, 114], [1.8, 126], [2.5, 126], [3.6, 124], [4.8, 120], [6.4, 110], [8.2, 122], [10.4, 122], [11.6, 132], [13.4, 141], [14.8, 137], [16.4, 151], [17.8, 151], [19.4, 144], [21, 144]], out: [[0, 30], [2.6, 30], [3.7, 40], [4.8, 36], [6.4, 20], [8.4, 18], [10.4, 26], [11.8, 38], [13, 32], [14.8, 18], [17.6, 18], [18.6, 34], [19.6, 28], [21, 28]],
        twist: [[0, 0], [3.8, 0], [4.8, 18], [6.4, 64], [9.4, 64], [10.8, 20], [13, 26], [14.8, 60], [17.6, 60], [19.4, 0], [21, 0]], lean: [[0, 0], [5, 0], [6.4, 5], [9, 7], [11, 0], [13.4, 0], [15, 6], [17.6, 6], [19.4, 0], [21, 0]], side: [[0, 0], [4.8, 0], [6.4, -9], [9, -9], [10.4, 0], [21, 0]], armL: null, stiff: 16, armR: null, frog: [[0, 0.5], [21, 0.5]], chin: [[0, 0.2], [0.8, 0.4], [2.6, 0.4], [3.6, -0.3], [4.6, -0.3], [6.4, 0.3], [9, 0.3], [11, -0.2], [13, -0.1], [15, 0.35], [17, 0.3], [21, 0.1]] },
      beats: [{ id: "front", t: 0, still: 2.3 }, { id: "edge", t: 3.4, still: 4.9, foot: "R" }, { id: "turn", t: 5, still: 6.9 }, { id: "reach", t: 7.1, still: 9.2 }, { id: "knee", t: 10.4, still: 15.1, foot: "R" }, { id: "out", t: 17.6, still: 20.4 }].map((b) => ({ ...b, show: ["mass", "reach"] })),
      mistakes: {
        /* the shoulders turn, the hips stay as they were */
        shoulders: { dur: 5.5, notes: [{ at: "pel", from: 2, say: "noteHipStays", to: [-34, -34], bad: 1 }], eye: [0, 140, 28], moves: [{ t: 2, dur: 0.9, limb: "RH", to: { at: [22, 229, 9] }, arc: 10 }], keys: { u: [[0, -10], [2.8, -4], [5.5, -4]], v: [[0, 114], [1.6, 114], [2.8, 126], [5.5, 126]], out: [[0, 30], [5.5, 31]], twist: 0, side: 0, lean: 0, sho: [[0, 0], [0.6, 0], [1.8, 42], [5.5, 42]], armL: 0.8, chin: 0.3 }, beats: [{ t: 0, show: ["mass", "reach"] }] },
        /* the left hip goes in, and the hand that reaches ends up further away */
        wrongside: { dur: 6.5, eye: [0, 140, 28], start: { LF: "k", RF: "l" }, holds: { k: { kind: "foot", u: -12, v: 54 }, l: { kind: "foot", u: 40, v: 42 }, c: { kind: "foot", u: -46, v: 42, tone: "other" }, d: { kind: "foot", u: 20, v: 74, tone: "other" } }, moves: [{ t: 0.3, dur: 0.6, limb: "LF", to: { at: [-20, 45, 22], turn: 0, drop: 0 }, arc: 2 }, { t: 0.9, dur: 0.8, limb: "LF", to: { hold: "k", turn: -50 }, arc: 2 }, { t: 3.1, dur: 1.1, limb: "RH", to: { at: [20, 224, 14] }, arc: 10 }], keys: { u: [[0, 8], [1.4, 10], [3, 4], [6.5, 4]], v: [[0, 120], [2.8, 114], [4, 124], [6.5, 124]], out: [[0, 38], [1.6, 36], [3, 24], [6.5, 24]], twist: [[0, 0], [0.6, 0], [1.6, -18], [3, -60], [6.5, -60]], side: 0, lean: 0, armL: 0.8, chin: 0.3 }, beats: [{ t: 0, show: ["mass", "reach"] }] },
      },
    },

    /* balance-high: a foot as high as the waist, the hips over it, and up on one leg */
    high: {
      wall: 0, dur: 16, cam: [-62, 8], tall: 300, eye: [[0, 8, 142, 26], [8.6, 8, 142, 26], [11.8, 14, 204, 26], [16, 16, 208, 26]], read: "hands", panels: [[-150, 330]],
      holds: { a: { kind: "jug", u: -10, v: 214 }, b: { kind: "jug", u: 48, v: 216 }, c: { kind: "foot", u: -22, v: 30 }, d: { kind: "foot", u: 14, v: 28 }, e: { kind: "foot", u: -16, v: 48 }, h: { kind: "foot", u: 40, v: 97, size: 1.5 }, g: { kind: "jug", u: 46, v: 296 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 0.8, dur: 0.9, limb: "LF", to: { hold: "e", turn: 50 }, arc: 10 }, { t: 3.2, dur: 1.4, limb: "RF", to: { hold: "h", turn: 66, knee: [1, 0.5, -0.1] }, arc: 18 }, { t: 7.9, dur: 1.4, limb: "LF", to: { at: [4, 64, 7], turn: 40 }, arc: 8 }, { t: 12.6, dur: 0.9, limb: "RH", to: "g", arc: 6, swing: 20 }],
      keys: { u: [[0, -6], [0.7, 0], [1.9, -14], [3, -20], [4.8, -16], [6.8, 18], [8.2, 29], [11.4, 31], [16, 30]], v: [[0, 104], [0.7, 106], [2.4, 118], [4.8, 122], [6.8, 130], [8.4, 136], [9.2, 139], [10.4, 160], [11.8, 189], [16, 190]], out: [[0, 32], [2.4, 32], [3.4, 40], [4.8, 28], [6.8, 22], [8.4, 20], [10.4, 22], [11.6, 19], [16, 16]], armL: null, armR: null, frog: [[0, 0.5], [2.6, 0.5], [3.6, 1], [16, 1]], chin: [[0, -0.3], [4.6, -0.4], [6, 0.1], [11.4, 0.3], [16, 0.3]], nod: [[0, 0], [2.6, 0.1], [3.4, 0.2], [4.8, 0.2], [6.4, 0], [16, 0]] },
      beats: [{ id: "prep", t: 0, still: 2.4 }, { id: "lift", t: 2.8, still: 5 }, { id: "rock", t: 5.2, still: 6.9 }, { id: "over", t: 7.2, still: 9.3 }, { id: "stand", t: 9.4, still: 11.6 }, { id: "reach", t: 12.2, still: 14.6 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        /* the knee ahead: it meets the wall and pushes the body off it */
        knee: { dur: 6.5, eye: [8, 142, 26], start: { LF: { hold: "e", turn: 40 } }, moves: [{ t: 0.6, dur: 1.2, limb: "RF", to: { hold: "h", turn: 8, drop: 14, knee: [0.05, 0.6, -0.8] }, arc: 20 }], keys: { u: [[0, -8], [2, 0], [6.5, 10]], v: [[0, 114], [2, 118], [3.6, 126], [4.6, 122], [6.5, 122]], out: [[0, 34], [1.2, 50], [3.4, 60], [6.5, 62]], frog: 0, chin: -0.2, nod: 0 }, beats: [{ t: 0, show: ["force", "mass", "gap"] }] },
        /* the hips still beside the foot, and the arms haul */
        haul: { dur: 6.5, eye: [8, 142, 26], start: { LF: { hold: "e", turn: 50 }, RF: { hold: "h", turn: 66, knee: [1, 0.5, -0.1] } }, moves: [{ t: 1.8, dur: 0.7, limb: "LF", to: { rel: [6, -76, 2] }, arc: 6 }, { t: 4.4, dur: 0.7, limb: "LF", to: { hold: "e", turn: 50 }, arc: 6 }], keys: { u: [[0, -16], [1.8, -14], [3.4, -6], [4.4, -10], [6.5, -14]], v: [[0, 122], [1.2, 122], [3.4, 150], [3.9, 148], [5.2, 124], [6.5, 122]], out: [[0, 28], [3.4, 32], [6.5, 30]], frog: 1, chin: [[0, 0], [1.2, 0.4], [3.6, 0.4], [5, 0], [6.5, 0]], nod: 0 }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },

    /* steep-angle: the same holds on a wall that leans over further and further; then what keeps the feet on */
    steep: {
      wall: 0, tilt: [[0, -9], [2.6, -9], [4.2, 0], [5.8, 0], [7.8, 18], [21, 18]], dur: 21, cam: [-34, 4], tall: 268, eye: [0, 134, 34], read: "hands", angle: 1, panels: [[-160, 330]],
      holds: { a: { kind: "jug", u: -24, v: 206 }, b: { kind: "jug", u: 30, v: 208 }, c: { kind: "foot", u: -24, v: 50 }, d: { kind: "foot", u: 24, v: 50 }, n: { kind: "jug", u: -14, v: 244 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 12.7, dur: 0.9, limb: "LH", to: "n", arc: 14 }, { t: 15.7, dur: 0.35, limb: "RF", to: { rel: [10, -66, -10] }, arc: 4 }, { t: 17.7, dur: 0.9, limb: "RF", to: "d", arc: 6 }],
      keys: { u: [[0, 0], [11.4, 0], [12.4, 12], [13.8, 4], [15.6, 0], [16.3, 4], [17.4, 2], [19, -4], [21, -4]], v: [[0, 112], [2.6, 112], [4.2, 106], [5.8, 106], [7.8, 98], [9, 97], [11.4, 106], [12.4, 114], [13.8, 120], [15.6, 118], [16.3, 112], [17.4, 114], [19, 117], [21, 117]], out: [[0, 22], [2.6, 22], [4.2, 30], [5.8, 30], [7.8, 44], [9, 45], [10.6, 22], [15.6, 22], [16.3, 44], [17.1, 36], [18.4, 24], [21, 22]], armL: null, armR: null, shrug: 3, frog: [[0, 0.6], [21, 0.6]], twist: [[0, 0], [15.6, 0], [16.4, -16], [17.4, -8], [18.6, 0], [21, 0]], chin: [[0, 0.1], [11.6, 0.1], [12.4, 0.35], [14, 0.3], [15.6, 0.1], [16.6, -0.35], [18.6, -0.3], [21, 0]] },
      beats: [{ id: "slab", t: 0, still: 1.5 }, { id: "vert", t: 2.8, still: 5 }, { id: "steep", t: 6, still: 8.8, foot: "R" }, { id: "brace", t: 9.2, still: 11.2, foot: "R" }, { id: "move", t: 12, still: 14.6 }, { id: "recover", t: 15.4, still: 16.4 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        /* the middle lets go: the hips drop, the feet come off, first one, then the other */
        sag: { dur: 6.5, tilt: 18, moves: [{ t: 2.7, dur: 0.4, limb: "RF", to: { rel: [9, -58, 2] }, arc: 5 }, { t: 3.2, dur: 0.4, limb: "LF", to: { rel: [7, -62, -6] }, arc: 5 }], keys: { u: 0, v: [[0, 106], [0.8, 106], [2.6, 98], [3.6, 95], [6.5, 95]], out: [[0, 22], [0.8, 22], [2.6, 54], [3.5, 74], [4.4, 62], [5.2, 68], [6.5, 65]], twist: 0, chin: [[0, 0.1], [2.4, 0.1], [3.4, -0.4], [6.5, -0.3]] }, beats: [{ t: 0, show: ["force", "mass"] }] },
        /* pulled in tight all the while: the arms do what the feet should */
        arms: { dur: 6.5, tilt: 18, moves: [{ t: 2.4, dur: 0.9, limb: "LH", to: "n", arc: 12 }], keys: { u: [[0, 0], [2.2, 6], [3.6, 4], [6.5, 4]], v: [[0, 140], [2, 143], [3.4, 152], [5, 148], [6.5, 144]], out: [[0, 24], [6.5, 30]], twist: 0, shrug: 8, chin: 0.25 }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },

    /* steep-hooks: a heel that pulls like a third hand; then the top of the toes under a hold and the leg straight */
    hooks: {
      wall: 16, footLow: 1, dur: 19, cam: [-70, 6], tall: 256, wide: 230, eye: [18, 140, 34], panels: [[-150, 330]],
      holds: { a: { kind: "jug", u: -16, v: 204 }, b: { kind: "jug", u: 20, v: 208 }, c: { kind: "foot", u: -10, v: 46 }, d: { kind: "foot", u: 26, v: 48 }, h: { kind: "jug", u: 66, v: 102, size: 1.25 }, g: { kind: "jug", u: 50, v: 238 }, k: { kind: "jug", u: 96, v: 130, size: 1.25 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 0.8, dur: 1.4, limb: "RF", to: { hold: "h", hook: "heel" }, arc: 20 }, { t: 7.4, dur: 1, limb: "RH", to: "g", arc: 12 }, { t: 10.8, dur: 0.9, limb: "RF", to: { rel: [22, -58, 26] }, arc: 14 }, { t: 12.2, dur: 1.2, limb: "RF", to: { hold: "k", hook: "toe" }, arc: 6 }],
      keys: { u: [[0, 4], [0.7, -4], [2.4, 0], [3.4, 2], [5, 6], [6.6, 17], [9.6, 18], [11, 12], [12.2, 10], [14.4, -4], [19, -5]], v: [[0, 104], [2.4, 106], [5, 108], [6.6, 114], [8.4, 122], [10.4, 118], [12.2, 114], [14.4, 116], [19, 116]], out: [[0, 38], [0.8, 38], [2.4, 40], [3.2, 40], [4.8, 22], [9.8, 22], [11.2, 38], [13.4, 38], [14.8, 24], [19, 24]], armL: null, armR: null, shrug: 3, pull: [[0, 0.02], [3.1, 0.02], [4.6, 0.3], [10.4, 0.3], [13.4, 0.02], [14.6, 0.24], [19, 0.24]], twist: 0, chin: [[0, -0.2], [2.4, -0.2], [5, 0.1], [7.2, 0.35], [9.4, 0.3], [11, -0.1], [19, 0]], nod: [[0, 0.3], [2.4, 0.35], [4.6, 0.1], [7, 0.3], [9.6, 0.2], [12, 0.35], [14.6, 0.2], [19, 0]] },
      beats: [{ id: "set", t: 0, still: 2.8 }, { id: "pull", t: 3, still: 4.9 }, { id: "shift", t: 5.2, still: 6.8 }, { id: "reach", t: 7.1, still: 9.2 }, { id: "toe", t: 10.4, still: 15.4 }].map((b) => ({ ...b, foot: "R", show: ["force", "mass"] })),
      mistakes: {
        /* laid there and forgotten: the body swings off the wall as soon as a hand leaves, and the heel falls off */
        lazy: { dur: 7, start: { RF: { hold: "h", hook: "heel" } }, moves: [{ t: 2, dur: 1, limb: "RH", to: { at: [36, 221, 16] }, arc: 12 }, { t: 3, dur: 0.45, limb: "RF", to: { rel: [12, -62, 10] }, arc: 10 }, { t: 3.7, dur: 0.6, limb: "RH", to: "b", arc: 8 }], keys: { u: [[0, 0], [2, 4], [2.9, 8], [3.7, -10], [4.6, -4], [7, -4]], v: [[0, 104], [2, 106], [3, 108], [3.8, 104], [7, 104]], out: [[0, 40], [2, 42], [2.9, 50], [3.7, 64], [4.6, 54], [7, 52]], twist: [[0, -4], [2.8, 0], [3.7, 26], [4.8, 10], [7, 10]], chin: [[0, 0], [1.6, 0.3], [2.8, 0.3], [3.7, -0.3], [7, -0.2]], nod: 0.2, pull: 0.02 }, beats: [{ t: 0, show: ["force", "mass"] }] },
        /* the knee turned in while the foot stays, and yanked */
        twist: { dur: 6, start: { RF: { hold: "h", hook: "heel" } }, moves: [{ t: 1, dur: 0.9, limb: "RF", to: { hold: "h", hook: "heel", knee: [-0.5, -0.75, 0.75] }, arc: 0 }], keys: { u: [[0, 4], [1.8, 6], [2.4, 14], [3, 8], [3.6, 16], [4.2, 9], [4.8, 16], [6, 12]], v: 106, out: [[0, 38], [1.8, 36], [2.4, 26], [3, 33], [3.6, 25], [4.2, 32], [4.8, 25], [6, 28]], twist: [[0, 0], [1, 0], [2, 24], [6, 26]], chin: 0, nod: 0.3, pull: [[0, 0.05], [1.8, 0.05], [2.4, 0.4], [3, 0.1], [3.6, 0.4], [4.2, 0.1], [4.8, 0.4], [6, 0.2]] }, beats: [{ t: 0, show: ["force", "mass", "knee"] }] },
      },
    },

    /* steep-lock: no foot that helps any further, so one arm is bent and held while the other hand goes up */
    lock: {
      wall: 10, dur: 14.5, cam: [-46, 6], tall: 262, eye: [-2, 150, 30], read: "lever", panels: [[150, 330]],
      holds: { a: { kind: "jug", u: -22, v: 200 }, b: { kind: "jug", u: 18, v: 206 }, g: { kind: "jug", u: -14, v: 252, size: 1.4 }, c: { kind: "foot", u: -26, v: 48 }, d: { kind: "foot", u: 22, v: 52 }, e: { kind: "foot", u: -32, v: 72 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 1.3, dur: 0.9, limb: "LF", to: "e", arc: 9 }, { t: 7, dur: 1.2, limb: "LH", to: { hold: "g", du: -PALM }, arc: 14 }, { t: 9, dur: 0.9, limb: "RH", to: { hold: "g", du: PALM }, arc: 14 }],
      keys: { bend: [[0, 8], [3.2, 8], [5.2, 128], [9.1, 124], [10.2, 10], [14.5, 10]], u: [[0, 0], [1.2, 6], [2.4, 2], [5.2, 8], [8.6, 8], [10.8, -8], [14.5, -12]], v: [[0, 100], [3.2, 101], [5.2, 137], [9, 139], [10.8, 140], [12.4, 137], [14.5, 137]], out: [[0, 34], [3.2, 32], [5.2, 20], [8.8, 19], [10.8, 28], [14.5, 28]], armL: null, shrug: [[0, 5], [3.4, 5], [5, 1], [14.5, 2]], lean: [[0, 0], [3.4, 0], [5.4, 5], [8.8, 5], [10.6, 0], [14.5, 0]], chin: [[0, -0.5], [2.6, -0.5], [3.4, 0.35], [9, 0.35], [11, 0.1], [14.5, 0.1]], nod: [[0, 0], [0.6, -0.3], [2.4, -0.3], [3.6, 0], [14.5, 0]] },
      tie: { armR: { by: "bend", keys: ARM_LONG } },
      beats: [{ id: "feet", t: 0, still: 2.4, gaze: "e", show: ["lever", "gaze"] }, { id: "pull", t: 3, still: 4.4 }, { id: "hold", t: 5, still: 6.6 }, { id: "reach", t: 6.9, still: 7.7 }, { id: "catch", t: 8.1, still: 8.7 }, { id: "long", t: 9, still: 11 }].map((b) => ({ show: ["lever"], ...b })),
      mistakes: {
        /* a good high foothold under each foot, knees bent, and still the arms do the lifting */
        stand: { dur: 7, notes: [{ at: "k", from: 2.9, say: "noteUnused", to: [18, 34], bad: 1 }], start: { LF: "e", RF: "k" }, holds: { k: { kind: "foot", u: 24, v: 78, size: 1.4 }, e: { kind: "foot", u: -28, v: 80, size: 1.4 } }, moves: [{ t: 2.4, dur: 0.5, limb: "RF", to: { rel: [6, -64, 8] }, arc: 6 }, { t: 3.6, dur: 1, limb: "LH", to: "g", arc: 14 }], keys: { bend: [[0, 20], [0.8, 20], [2.8, 128], [5.6, 124], [7, 118]], u: [[0, 0], [2.6, 8], [7, 6]], v: [[0, 108], [0.8, 108], [2.8, 136], [5, 138], [7, 134]], out: [[0, 38], [0.8, 38], [2.8, 34], [7, 38]], shrug: 5, lean: 0, chin: 0.35, nod: 0 }, beats: [{ t: 0, show: ["lever"] }] },
        /* the elbow out like a wing and the shoulder up by the ear */
        wing: { dur: 6.5, start: { LF: "e" }, moves: [{ t: 3, dur: 1, limb: "LH", to: { at: [-16, 231, 15] }, arc: 12 }], keys: { bend: [[0, 20], [0.8, 20], [2.6, 116], [6.5, 112]], wing: [[0, 0], [0.8, 0], [2.4, 1], [6.5, 1]], u: [[0, 2], [2.6, 4], [6.5, 4]], v: [[0, 102], [0.8, 102], [2.6, 130], [6.5, 126]], out: [[0, 34], [2.6, 34], [6.5, 37]], shrug: [[0, 5], [0.8, 5], [2.6, 14], [6.5, 15]], lean: 0, chin: 0.3, nod: 0 }, beats: [{ t: 0, show: ["lever"] }] },
      },
    },

    /* top-deadpoint: the legs send the body up, the hand goes while it still rises and takes the hold where it stands still */
    deadpoint: {
      wall: 8, dur: 5.6, cam: [-38, 4], tall: 268, eye: [4, 144, 30], read: "pop", trail: [2.1, POP.top + 0.3], panels: [[-150, 330]],
      pace: [[0, 1], [2, 1], [2.3, 0.4], [POP.off, 0.16], [POP.top + 0.05, 0.16], [POP.top + 0.4, 0.5], [POP.top + 0.9, 1], [5.6, 1]],
      holds: { a: { kind: "jug", u: -18, v: 206 }, b: { kind: "jug", u: 24, v: 200 }, g: { kind: "jug", u: 26, v: 238 }, c: { kind: "foot", u: -20, v: 44 }, d: { kind: "foot", u: 20, v: 48 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: POP.top - 0.17, dur: 0.18, limb: "RH", to: "g", arc: 8 }],
      keys: { u: [[0, -2], [2.3, -4], [POP.off, 4], [POP.top, 7], [4, 6], [5.6, 4]], v: [[0, 106], [0.8, 106], [2.2, 92], ...POP.keys, [4.2, 126], [5.6, 127]], out: [[0, 30], [0.8, 30], [2.3, 44], [POP.off, 24], [POP.top, 18], [POP.top + 0.35, 23], [4.4, 19], [5.6, 19]], armL: null, armR: null, toes: [[0, 0], [2.3, 0], [POP.off, 22], [POP.top + 0.2, 22], [4, 4], [5.6, 0]], shrug: [[0, 6], [2.2, 9], [POP.top, 6], [3.8, 3], [5.6, 3]], chin: 0.35, nod: 0.1 },
      beats: [{ id: "sink", t: 0, still: 2.2 }, { id: "drive", t: 2.3, still: 2.52 }, { id: "float", t: POP.top - 0.2, still: POP.top - 0.09 }, { id: "catch", t: POP.top - 0.02, still: POP.top + 0.08 }, { id: "brace", t: POP.top + 0.25, still: 4.6 }].map((b) => ({ ...b, show: ["path", "mass"] })),
      mistakes: {
        /* pulled up on the arms, the legs stay bent: the body stops short of the hold */
        arms: { dur: 6, trail: [1, 2.6], pace: null, moves: [{ t: 2, dur: 0.3, limb: "RH", to: { at: [22, 222, 9] }, arc: 8 }, { t: 2.55, dur: 0.4, limb: "RH", to: "b", arc: 6 }], keys: { u: [[0, -2], [1, -4], [2.2, 4], [3, -2], [6, -2]], v: [[0, 104], [1, 96], [1.6, 106], [2.2, 116], [2.5, 114], [3.1, 96], [4, 100], [6, 100]], out: [[0, 32], [1, 42], [2.2, 34], [3.1, 46], [4, 36], [6, 34]], toes: 0, shrug: 6, nod: 0.1 }, beats: [{ t: 0, show: ["path", "mass"] }] },
        /* the hand leaves at the top, and has the hold when the body is already coming down */
        late: { dur: 6.5, notes: [{ at: "mass", from: POP.top + 0.06, till: POP.top + 1.5, say: "noteFalling", to: [30, -16], bad: 1 }], trail: [2.1, POP.top + 0.62], pace: [[0, 1], [2, 1], [2.3, 0.4], [POP.off, 0.15], [POP.top + 0.4, 0.17], [POP.top + 0.8, 0.6], [POP.top + 1.2, 1], [6.5, 1]], moves: [{ t: POP.top - 0.08, dur: 0.26, limb: "RH", to: "g", arc: 8 }, { t: POP.top + 0.24, dur: 0.25, limb: "RF", to: { rel: [9, -72, -4] }, arc: 6 }, { t: POP.top + 1.9, dur: 0.8, limb: "RF", to: "d", arc: 8 }],
          keys: { v: [[0, 106], [0.8, 106], [2.2, 92], ...LATE.keys, [POP.top + 0.45, 113], [POP.top + 0.8, 118], [POP.top + 1.3, 115], [6.5, 115]], out: [[0, 30], [0.8, 30], [2.3, 44], [POP.off, 24], [POP.top, 20], [POP.top + 0.5, 50], [POP.top + 0.95, 36], [POP.top + 1.5, 42], [6.5, 38]], shrug: [[0, 6], [2.2, 9], [POP.top + 0.2, 6], [POP.top + 0.55, 14], [6.5, 9]], u: [[0, -2], [2.3, -4], [POP.off, 4], [POP.top, 7], [POP.top + 0.6, 14], [6.5, 10]] }, beats: [{ t: 0, show: ["path", "mass"] }, { t: POP.top + 0.16, show: ["path", "mass", "jolt"] }, { t: POP.top + 1.3, show: ["path", "mass"] }] },
      },
    },

    /* top-mantle: from pulling to pushing over the edge of a wall one may climb out on */
    mantle: {
      wall: [[0, 196], [-90, 170]], face: 0, dur: 21, cam: [-34, 9], tall: [[0, 292], [10.5, 292], [11.7, 214], [13.8, 214], [15.2, 292], [21, 292]], notes: [{ at: "R.foot", from: 12.6, till: 14, say: "noteFootUp", to: [22, 26] }], eye: [[0, 0, 140, 20], [6, 0, 150, 20], [9.6, 0, 186, 12], [14, 0, 195.9, 0], [14.2, 0, 197, 0], [17, 0, 218, 50], [21, 0, 236, 56]], panels: [],
      holds: { a: { kind: "jug", u: -25, v: 188, size: 1.45 }, b: { kind: "jug", u: 26, v: 188, size: 1.45 }, c: { kind: "foot", u: -22, v: 36 }, d: { kind: "foot", u: 22, v: 40 }, e: { kind: "foot", u: -26, v: 84 }, f: { kind: "foot", u: 26, v: 94 }, i: { kind: "foot", u: -12, v: 124 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 0.8, dur: 0.9, limb: "LF", to: "e", arc: 12 }, { t: 8.9, dur: 0.9, limb: "LF", to: "i", arc: 12 }, { t: 1.9, dur: 0.9, limb: "RF", to: "f", arc: 12 }, { t: 5.6, dur: 1.1, limb: "RH", to: { hold: "b", grip: "press" } }, { t: 7.6, dur: 1, limb: "LH", to: { hold: "a", grip: "press" } },
        { t: 10.8, dur: 0.9, limb: "RF", to: { at: [58, 168, 38], turn: 50, knee: [0.9, 0.6, 0.1] }, arc: 6 }, { t: 11.7, dur: 1.1, limb: "RF", to: { floor: [26, 54, 196], turn: 40, knee: [1.3, 0.5, -0.4] }, arc: 4, up: 16 }, { t: 14.3, dur: 0.7, limb: "LH", to: { rel: [16, -30, 14] }, arc: 6 }, { t: 14.8, dur: 0.7, limb: "RH", to: { rel: [16, -30, 14] }, arc: 6 }, { t: 13.4, dur: 0.9, limb: "LF", to: { at: [-10, 184, 46], turn: 15 }, arc: 8 }, { t: 15.1, dur: 0.9, limb: "LF", to: { floor: [36, -10, 196] }, arc: 4, up: 20 }, { t: 16.4, dur: 0.8, limb: "LH", to: DOWN }, { t: 16.4, dur: 0.8, limb: "RH", to: DOWN }, { t: 17.9, dur: 0.8, limb: "RF", to: { floor: [62, 22, 196] }, arc: 0, up: 7 }, { t: 18.8, dur: 0.8, limb: "LF", to: { floor: [76, -10, 196] }, arc: 0, up: 7 }],
      keys: { u: [[0, 0], [0.7, 6], [1.8, -6], [2.9, 0], [5.4, -1], [7.4, 1], [9, 1], [10.8, -4], [12.6, 8], [14.4, 4], [16.4, 12], [21, 8]], v: [[0, 92], [2.9, 112], [3.4, 114], [5.2, 147], [6.8, 152], [8.6, 164], [10.4, 194], [10.9, 200], [12, 222], [13.4, 226], [14.1, 236], [14.8, 250], [15.6, 271], [16.4, 284], [17.2, 288], [21, 289]], out: [[0, 38], [2.9, 40], [5.2, 30], [8.6, 29], [10.4, 23], [11.6, 23], [12.6, 27], [13.3, 24], [14.1, 12], [14.8, 0], [15.6, -13], [16.6, -25], [17.7, -26], [19.6, -60], [21, -64]],
        lean: [[0, 0], [3.4, 0], [5.4, 8], [8.6, 26], [10.4, 24], [12, 60], [13.4, 66], [14.1, 54], [14.9, 38], [16.8, 4], [21, 2]], armL: null, armR: null, stiff: [[0, 7], [5, 9], [21, 14]], shrug: [[0, 5], [5, 4], [8, 0], [21, 0]], chin: [[0, 0.3], [5.4, 0.2], [8, 0.1], [21, 0.1]], frog: [[0, 0.8], [21, 0.8]] },
      beats: [{ id: "high", t: 0, still: 3 }, { id: "pull", t: 3.3, still: 5.2 }, { id: "turn", t: 5.5, still: 7, hands: 1 }, { id: "press", t: 7.5, still: 10.4, hands: 1 }, { id: "foot", t: 10.7, still: 13.2 }, { id: "stand", t: 14, still: 17.6 }].map((b) => ({ ...b, show: ["force", "mass"] })),
      mistakes: {
        /* straight to pressing with the feet still far below */
        lowfeet: { dur: 7, tall: 292, notes: [], eye: [0, 150, 20], moves: [{ t: 1.8, dur: 0.9, limb: "RH", to: { hold: "b", grip: "press" } }, { t: 2.2, dur: 0.5, limb: "LF", to: { rel: [4, -80, 0] }, arc: 4 }, { t: 2.3, dur: 0.5, limb: "RF", to: { rel: [4, -80, -4] }, arc: 4 }, { t: 5, dur: 0.6, limb: "RH", to: { hold: "b", grip: "jug" } }], keys: { u: 0, v: [[0, 96], [1.6, 128], [2.6, 140], [3.4, 144], [4, 141], [4.6, 143], [5.6, 122], [7, 116]], out: [[0, 38], [1.6, 28], [3.4, 26], [5.6, 32], [7, 34]], lean: 0, chin: 0.3 }, beats: [{ t: 0, show: ["force", "mass"] }] },
        /* leaning back: the chest off the wall, the weight behind the hands */
        leanback: { dur: 6.5, tall: 292, notes: [], eye: [0, 150, 20], start: { LF: "e", RF: "f" }, moves: [{ t: 2, dur: 0.9, limb: "RH", to: { hold: "b", grip: "press" } }, { t: 4.4, dur: 0.6, limb: "RH", to: { hold: "b", grip: "jug" } }], keys: { u: 0, v: [[0, 114], [1.8, 138], [3.4, 146], [4.2, 142], [5.4, 118], [6.5, 116]], out: [[0, 40], [1.8, 40], [3.4, 40], [5.4, 52], [6.5, 48]], lean: [[0, 0], [1.6, -6], [3, -24], [4.4, -26], [6.5, -8]], chin: -0.2, stiff: 16 }, beats: [{ t: 0, show: ["force", "mass"] }] },
      },
    },

    /* ground-down, first part: down again the way one came, feet first, and only the last bit off the wall */
    down: {
      wall: 0, dur: 17.5, cam: [-40, 7], tall: 290, eye: [[0, 0, 196, 30], [4.6, 0, 190, 30], [11, 0, 118, 34], [17.5, 0, 108, 44]], read: "drop", look: [-52, 4], panels: [[-150, 330]],
      holds: { a: { kind: "jug", u: -18, v: 292 }, b: { kind: "jug", u: 18, v: 288 }, a2: { kind: "jug", u: -17, v: 242 }, b2: { kind: "jug", u: 21, v: 237 }, a3: { kind: "jug", u: -19, v: 192 }, b3: { kind: "jug", u: 18, v: 187 }, c: { kind: "foot", u: -21, v: 152 }, d: { kind: "foot", u: 20, v: 146 }, c2: { kind: "foot", u: -23, v: 103 }, d2: { kind: "foot", u: 19, v: 98 }, c3: { kind: "foot", u: -20, v: 54 }, d3: { kind: "foot", u: 21, v: 49 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 2.9, dur: 0.9, limb: "RF", to: "d2" }, { t: 4, dur: 0.9, limb: "LF", to: "c2" }, { t: 5.4, dur: 0.9, limb: "RH", to: "b2", arc: 12 }, { t: 6.5, dur: 0.9, limb: "LH", to: "a2", arc: 12 }, { t: 7.8, dur: 0.8, limb: "RF", to: "d3" }, { t: 8.8, dur: 0.8, limb: "LF", to: "c3" }, { t: 9.9, dur: 0.8, limb: "RH", to: "b3", arc: 12 }, { t: 10.9, dur: 0.8, limb: "LH", to: "a3", arc: 12 },
        ...["LF", "RF"].map((limb, i) => ({ t: STEP.hit - 0.3, dur: 0.3, limb, to: { floor: [-54, i ? 16 : -16] }, arc: 6 })), ...["LH", "RH"].map((limb) => ({ t: STEP.hit - 0.34, dur: 0.5, limb, to: { rel: [14, -16, 26] }, arc: 8 })), ...["LH", "RH"].map((limb) => ({ t: 15.4, dur: 0.8, limb, to: DOWN }))],
      keys: { u: [[0, 0], [2.7, -6], [3.9, 6], [5.2, -6], [6.4, 6], [7.6, -6], [8.7, 6], [9.8, -5], [10.8, 5], [12, 0], [17.5, 0]], v: [[0, 190], [2.7, 188], [4.8, 184], [5.4, 180], [7.4, 141], [9.6, 135], [11.8, 101], [STEP.at, 100], ...STEP.keys, [STEP.still + 0.25, 72], [15.2, 94], [17.5, 95]], out: [[0, 34], [2.8, 38], [5.2, 34], [7.8, 38], [9.8, 34], [12, 34], [STEP.at, 40], [STEP.hit, 62], [STEP.still, 68], [15.2, 60], [17.5, 60]],
        lean: [[0, 0], [STEP.hit, 0], [STEP.still, 16], [15, 0], [17.5, 0]], armL: null, armR: null, shrug: 4, frog: 0.5, chin: [[0, -0.6], [2.4, -0.6], [5, -0.5], [11.6, -0.4], [12.4, -0.7], [13.4, -0.4], [15, 0], [17.5, 0]], nod: [[0, 0.4], [2.2, 0.3], [3, 0.35], [4, -0.35], [5.2, 0], [7.8, 0.35], [8.8, -0.35], [9.8, 0], [12.2, 0.4], [13.4, 0.2], [15, 0], [17.5, 0]] },
      beats: [{ id: "look", t: 0, still: 1.6, show: ["gaze"] }, { id: "feet", t: 2.7, still: 5 }, { id: "arms", t: 5.2, still: 7.5, gaze: "d3", show: ["gaze"] }, { id: "low", t: 7.7, still: 11.9 }, { id: "step", t: 12.2, still: 16.4, show: ["gaze"] }].map((b) => ({ show: [], ...b })),
    },

    /* ground-down, second part: off from a metre up; both feet, knees, seat, back, the fists at the chin */
    fall: {
      wall: 0, dur: 5.95, cam: [-24, 9], tall: 262, eye: [[0, 0, 160, 50], [1.6, 0, 150, 52], [2.2, 0, 96, 70], [5.95, 0, 88, 76]], read: "land", look: [-44, 0], panels: [[-150, 330]],
      pace: [[0, 1], [1.45, 1], [1.7, 0.2], [2.95, 0.22], [3.4, 0.6], [4, 1], [5.95, 1]],
      holds: { a: { kind: "jug", u: -18, v: 270 }, b: { kind: "jug", u: 20, v: 266 }, c: { kind: "foot", u: -20, v: 118 }, d: { kind: "foot", u: 20, v: 114 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" }, moves: [],
      keys: { v: 184, out: [[0, 34], [1.6, 40], [6.4, 40]], u: 0, chin: [[0, 0.2], [1.6, 0.2], [6.4, 0.2]] },
      mat: { from: DROP.at, touch: DROP.hit, keys: { ...DROP.y([[0.16, 34], [0.3, 14], [0.44, 11], [0.62, 11], [0.86, 20], [1.06, 27], [1.34, 14], [1.6, 11], [2.5, 12], [2.95, 34], [3.7, 92], [4.3, 95]]), x: DROP.of(-41, -60, [[0.16, -76], [0.3, -92], [0.62, -93], [0.86, -92], [1.06, -96], [1.34, -94], [1.6, -92], [2.5, -88], [2.95, -66], [3.7, -58], [4.3, -58]]),
        back: DROP.of(0, 4, [[0.16, 6], [0.3, 28], [0.44, 52], [0.62, 78], [0.86, 98], [1.06, 108], [1.34, 86], [1.6, 60], [2.5, 34], [2.95, -30], [3.7, 0], [4.3, 0]]), chin: DROP.of(6, 34, [[0.3, 50], [0.6, 70], [1.2, 70], [1.6, 52], [3.7, 8], [4.3, 6]]), fx: DROP.of(-32, -44, [[0.3, -44], [0.5, -42], [0.86, -58], [1.06, -78], [1.34, -52], [1.6, -44], [4.3, -44]]), fy: DROP.of(112, 4, [[0.36, 4], [0.5, 12], [0.86, 72], [1.06, 86], [1.34, 40], [1.62, 4], [4.3, 4]]), toe: DROP.of(0, 0, [[0.36, 0], [0.62, 30], [0.86, 60], [1.06, 74], [1.34, 40], [1.6, 0], [4.3, 0]]),
        apart: 9, hu: DROP.of(4, -5, [[1.6, -5], [2.5, -4], [3.7, 9], [4.3, 9]]), hv: DROP.of(40, -8, [[1.6, -8], [2.5, -10], [3.7, -48], [4.3, -50]]), hf: DROP.of(20, 27, [[1.6, 27], [2.5, 26], [3.7, 5], [4.3, 3]]), fist: DROP.of(0, 1, [[1.8, 1], [3, 0], [4.3, 0]]), knee: 0.2 } },
      beats: [{ id: "tuck", t: 0, still: DROP.at + 0.24, show: ["gaze", "chin"] }, { id: "feet", t: DROP.hit - 0.1, still: DROP.hit + 0.02 }, { id: "knees", t: DROP.hit + 0.06, still: DROP.hit + 0.2 }, { id: "roll", t: DROP.hit + 0.3, still: DROP.hit + 0.9, show: ["chin"] }, { id: "arms", t: DROP.hit + 1.1, still: DROP.hit + 1.7 }].map((b) => ({ show: [], ...b })),
      mistakes: {
        /* the arms go back for the mat and take the weight, straight */
        back: { dur: 5, beats: [{ t: 0, show: [] }, { t: DROP.hit + 0.27, show: ["wrists"] }], mat: { from: DROP.at, touch: DROP.hit, keys: { ...DROP.y([[0.16, 40], [0.3, 19], [0.42, 12], [0.7, 14], [1, 12], [3, 12]]), x: DROP.of(-41, -60, [[0.16, -76], [0.3, -90], [3, -90]]), back: DROP.of(0, 6, [[0.16, 12], [0.3, 24], [0.5, 34], [0.7, 30], [3, 30]]), chin: DROP.of(6, 6, [[0.3, -8], [3, 10]]), fx: DROP.of(-32, -44, [[3, -44]]), fy: DROP.of(112, 4, [[3, 4]]), toe: 0, apart: 11, hu: DROP.of(4, 14, [[3, 14]]), hv: DROP.of(40, -18, [[0.2, -40], [3, -40]]), hf: DROP.of(20, 0, [[0.2, -26], [3, -26]]), prop: DROP.of(0, 0, [[0.12, 0.25], [0.28, 1], [3, 1]]), px: -132, fist: 0 } } },
        /* the knees stay straight and one foot is down first */
        stiff: { dur: 5, beats: [{ t: 0, show: [] }, { t: HARD.hit + 0.02, show: ["legs"] }], mat: { from: DROP.at, touch: HARD.hit, keys: { y: [...HARD.keys, [2.4, 88], [3, 91], [5, 93]], x: DROP.of(-41, -56, [[0.09, -56], [0.4, -62], [0.9, -56], [3, -57]]), back: DROP.of(0, 0, [[0.09, -4], [0.3, -34], [0.7, -26], [1.4, -6], [3, 0]]), chin: DROP.of(6, 6, [[0.12, 26], [0.6, 20], [3, 6]]), fx: DROP.of(-32, -44, [[3, -44]]), fy: [[1.6, 112], [HARD.hit, 4], [5, 4]], lag: DROP.of(4, 5, [[0.05, 0], [3, 0]]), toe: 0, apart: 13, hu: DROP.of(4, 16, [[0.3, 20], [1.4, 10], [3, 9]]), hv: DROP.of(40, -10, [[0.3, -26], [1.4, -44], [3, -48]]), hf: DROP.of(20, 24, [[0.3, 30], [1.4, 10], [3, 5]]), fist: 0 } } },
      },
    },

    /* ground-map: every colour at once, then one, from its start to its top; and the place under it that stays free */
    map: {
      wall: 0, dur: 24, cam: [-66, 12], tall: 338, wide: 250, eye: [[0, 2, 138, 44], [18.4, 2, 138, 44], [20.4, 2, 122, 44], [24, 2, 122, 44]], read: "usable", panels: [], dim: [3.2, 4.4],
      pace: [[0, 1], [9.6, 1], [10.2, 1.35], [16.4, 1.35], [17, 1], [24, 1]],
      holds: { ...LINE, ...crowdOf(Object.values(LINE), ["blue", "green", "yellow", "other", "blue", "green"]) },
      start: { LH: DOWN, RH: DOWN, LF: { floor: [-104, -74] }, RF: { floor: [-104, -52] } },
      moves: [...[["LF", [-76, -40]], ["RF", [-56, -6]], ["LF", [-40, -20]], ["RF", [-36, 10]]].map(([limb, floor], i) => ({ t: 6 + 0.42 * i, dur: 0.42, limb, to: { floor }, arc: 0, up: 5 })), { t: 7.7, dur: 0.8, limb: "LH", to: "s1", arc: 8 }, { t: 8, dur: 0.8, limb: "RH", to: "s2", arc: 8 }, { t: 8.7, dur: 0.6, limb: "RF", to: "q" }, { t: 9.3, dur: 0.6, limb: "LF", to: "p" },
        { t: 10.6, dur: 0.8, limb: "RF", to: "r", arc: 10 }, { t: 11.6, dur: 0.8, limb: "LH", to: "h3", arc: 16 }, { t: 12.6, dur: 0.8, limb: "LF", to: "s", arc: 10 }, { t: 13.7, dur: 0.9, limb: "RH", to: "h4", arc: 10, swing: 8 }, { t: 14.8, dur: 0.8, limb: "RF", to: "y", arc: 15 }, { t: 16.2, dur: 0.9, limb: "LH", to: { hold: "top", du: -PALM }, arc: 16 }, { t: 17.3, dur: 0.8, limb: "RH", to: { hold: "top", du: PALM }, arc: 14 }],
      keys: { u: [[0, -63], [5.9, -63], [7.6, -4], [9.2, 0], [9.9, -4], [10.5, -8], [11.5, 8], [12.5, 0], [13.6, 0], [14.6, 14], [16.1, 6], [17.2, 4], [24, 4]], v: [[0, 95], [8.6, 95], [9.9, 98], [10.6, 100], [11.8, 118], [12.6, 122], [13.9, 146], [14.8, 150], [16.2, 170], [17.4, 180], [24, 180]], out: [[0, 109], [5.9, 109], [7.6, 41], [8.7, 38], [9.9, 32], [11, 27], [24, 26]], armL: null, armR: null, shrug: 4, chin: [[0, 0.45], [5.8, 0.4], [7.6, 0.25], [17.6, 0.25], [19, -0.4], [24, -0.4]], nod: [[0, 0.2], [2, -0.1], [3.6, 0.35], [5.6, 0.2], [7, 0], [18, 0], [19, 0.3], [24, 0.3]] },
      props: [{ kind: "zone", from: 19, x: [-190, -4], z: [-82, 84] }, { kind: "person", from: 0, body: { x: -96, y: 95, side: 138, fx: -86, apart: 11, hu: 9, hv: -50, hf: 2, chin: -14 }, yaw: 16 }],
      marks: [{ hold: "s1", from: 6.2, till: 10.4, kind: "start", at: [-26, 0] }, { hold: "s2", from: 6.2, till: 10.4, kind: "start", at: [27, 0] }, { hold: "top", from: 10.4, kind: "top", at: [34, 0] }],
      beats: [{ id: "all", t: 0, still: 2.4 }, { id: "one", t: 3, still: 5.4 }, { id: "start", t: 5.9, still: 10.1 }, { id: "top", t: 10.4, still: 18.4 }, { id: "zone", t: 18.9, still: 21.5 }].map((b) => ({ ...b, show: ["marks"] })),
      mistakes: {
        /* a hand and a foot go to whatever is nearest */
        mix: { dur: 8.5, pace: null, dim: null, start: { LH: "s1", RH: "s2", LF: "p", RF: "q" }, holds: { m1: { kind: "jug", u: 48, v: 196, tone: "blue" }, m2: { kind: "foot", u: 46, v: 66, tone: "green" }, m3: { kind: "jug", u: -44, v: 200, tone: "yellow" }, z22: null }, props: [], moves: [{ t: 0.9, dur: 0.9, limb: "RF", to: "m2", arc: 9 }, { t: 2.3, dur: 0.9, limb: "RH", to: "m1", arc: 14 }, { t: 4.5, dur: 0.9, limb: "LH", to: "m3", arc: 14 }],
          keys: { u: [[0, -2], [0.8, -8], [2.1, 10], [3.4, 16], [4.4, 14], [5.6, 2], [8.5, 0]], v: [[0, 100], [2, 104], [3.3, 116], [5.4, 122], [8.5, 122]], out: 30, chin: 0.3, nod: 0 }, marks: [{ hold: "m2", from: 1.9, kind: "old" }, { hold: "m1", from: 3.3, kind: "old" }, { hold: "m3", from: 5.5, kind: "old" }], beats: [{ t: 0, show: ["marks"] }] },
        /* a chat and a bottle, right under somebody */
        sit: { dur: 7, eye: [2, 116, 44], pace: null, dim: [-2, -1], start: { LH: "h3", RH: "h4", LF: "s", RF: "r" }, moves: [{ t: 1, dur: 0.9, limb: "RF", to: "y", arc: 10 }], keys: { u: [[0, 4], [1, -4], [2.4, 6], [7, 6]], v: [[0, 146], [1, 146], [2.6, 158], [7, 158]], out: 28, chin: 0.3, nod: 0 }, marks: [],
          props: [{ kind: "zone", from: 1.6, x: [-190, -4], z: [-82, 84] }, { kind: "person", body: { x: -104, y: 11, side: 22, back: 14, fx: -62, apart: 13, hu: 8, hv: -20, hf: 26, chin: 4, knee: 0.5 }, yaw: 158 }, { kind: "bottle", at: [-92, -26] }, { kind: "line", from: 2.6 }], beats: [{ t: 0, show: ["marks"] }] },
      },
    },

    /* ground-warmup: warm first, then the joints, then the easiest holds, counted; then a little harder and a little harder again */
    warmup: {
      wall: 0, tilt: [[0, 0], [22.6, 0], [24, 7], [25.4, 7], [26.8, 15], [30, 15]], lapse: [17.2, 22], dur: 30, cam: [-62, 6], tall: 300, wide: 214, eye: [[0, 4, 104, 50], [10.8, 4, 104, 50], [13, 0, 140, 34], [30, 0, 150, 34]], read: "moves", panels: [[-170, 330]],
      pace: [[0, 1], [17, 1], [17.4, 1.5], [22, 1.5], [22.6, 1], [30, 1]],
      holds: { ...RUNGS },
      start: { LH: DOWN, RH: DOWN, LF: { floor: [-52, -10] }, RF: { floor: [-52, 10] } },
      moves: [...JACKS.moves, ...SWINGS, ...CLIMB.moves, ...HARDER],
      keys: { u: [[0, 0], [CLIMB.at, 0], ...CLIMB.u, [23, 0], [24.6, 5], [26, -5], [27.4, 4], [30, 2]], v: [...JACKS.v, [7.7, 95], [8.4, 48], [9, 46], [9.6, 50], [10.4, 94], [11, 95], [CLIMB.at - 0.1, 96], ...CLIMB.v.map(([t, h]) => [t, 98 + h]), [24.4, 98], [26, 106], [27.6, 116], [30, 118]], out: [[0, 60], [7.7, 60], [8.4, 74], [9.6, 74], [10.4, 60], [11.2, 48], [12.4, 32], [22.4, 32], [30, 28]], frog: [[0, 0.3], [7.6, 0.3], [8.4, 1], [9.6, 1], [10.4, 0.4], [30, 0.6]], lean: [[0, 0], [7.7, 0], [8.5, 22], [9.6, 22], [10.4, 0], [30, 0]], armL: null, armR: null, shrug: 5, shake: [[0, 0], [10.4, 0], [10.6, 1], [11.3, 1], [11.5, 0], [30, 0]], chin: [[0, 0], [11.6, 0.1], [12.4, 0.3], [30, 0.3]],
        count: [[0, 0], [CLIMB.at, 0], [CLIMB.at + 4 * CLIMB.each, 4], [17, 12], [22, 88], [24.6, 92], [26, 96], [28.4, 100], [30, 100]] },
      beats: [{ id: "heat", t: 0, still: 0.7 }, { id: "joints", t: 4.6, still: 8.9 }, { id: "easy", t: 11.6, still: 15 }, { id: "count", t: 16.8, still: 20.4 }, { id: "ramp", t: 22.5, still: 28.6 }].map((b) => ({ ...b, show: [] })),
      mistakes: {
        /* cold hands on small edges, on a wall that leans over */
        cold: { dur: 7, bad: 1, pace: null, tilt: 20, eye: [0, 134, 40], start: { LH: { hold: "e1", grip: "full" }, RH: { hold: "e2", grip: "full" }, LF: "f0", RF: "g0" }, holds: { e1: { kind: "edge", ...CRIMP, u: -18, v: 196 }, e2: { kind: "edge", ...CRIMP, u: 17, v: 204 }, e3: { kind: "edge", ...CRIMP, u: 8, v: 236 }, f3: null, g3: null, l0: { kind: "jug", u: -60, v: 166, tone: "other" }, r0: { kind: "jug", u: 62, v: 190, tone: "other" }, l1: { kind: "jug", u: -66, v: 214, tone: "other" }, r1: { kind: "jug", u: 66, v: 238, tone: "other" }, l2: { kind: "jug", u: -58, v: 262, tone: "other" }, r2: { kind: "jug", u: 58, v: 286, tone: "other" } }, moves: [{ t: 1.6, dur: 0.8, limb: "RH", to: { hold: "e3", grip: "full" }, arc: 12 }],
          keys: { u: [[0, 0], [1.4, -7], [2.8, 0], [7, 0]], v: [[0, 112], [1.4, 118], [2.6, 128], [4, 122], [7, 120]], out: [[0, 36], [2.6, 34], [4, 42], [7, 42]], frog: 0.6, lean: 0, shake: 0, chin: 0.3, count: [[0, 0], [1.6, 0], [2.4, 1], [7, 1]] }, beats: [{ t: 0, show: [] }, { t: 2.6, show: ["jolt"] }] },
        /* a stretch to one side and to the other, and that was the warm-up */
        stretch: { dur: 7, bad: 1, pace: null, tilt: 0, eye: [4, 104, 50], moves: [{ t: 0.6, dur: 1, limb: "RH", to: { rel: [-8, 50, 2] }, swing: 30 }, { t: 3.4, dur: 0.9, limb: "RH", to: DOWN, swing: 30 }, { t: 3.7, dur: 1, limb: "LH", to: { rel: [-8, 50, 2] }, swing: 30 }], keys: { side: [[0, 0], [0.8, 0], [2, -26], [3.3, -26], [4.9, 26], [7, 26]], stiff: 40, u: [[0, 0], [2, 7], [3.3, 7], [4.9, -7], [7, -7]], v: 95, out: 62, frog: 0.3, lean: 0, shake: 0, chin: 0, count: 0 }, beats: [{ t: 0, show: [] }] },
      },
    },

    /* ground-gear: shoes on, up, a try on a low hold; chalk; and off with ring and watch */
    gear: {
      wall: 0, dur: 21.5, thumb: 1.7, cam: [-22, 12], tall: [[0, 122], [3, 122], [5.4, 84], [10.6, 84], [12, 236], [21.5, 236]], eye: [[0, 4, 57, 70], [3, 4, 57, 70], [5.4, 2, 16, 26], [8.4, 4, 17, 22], [10.6, 4, 17, 22], [12, 0, 104, 44], [21.5, 0, 104, 44]], panels: [],
      holds: { x: { kind: "foot", u: 13, v: 19, size: 1.5 }, j: { kind: "jug", u: -20, v: 178 }, k: { kind: "jug", u: 22, v: 192 } },
      props: [{ kind: "box", x: [-136, -61], y: [0, 40], z: [-60, 17] }, { kind: "dust", at: "hand", from: 14.5, till: 15.3 }, { kind: "dust", at: "hand", from: 15.1, till: 16 }, { kind: "dust", at: "hand", from: 15.7, till: 16.6 }],
      start: { LH: DOWN, RH: DOWN, LF: { floor: [-34, -11] }, RF: { floor: [-34, 11] } },
      moves: [{ t: 7.7, dur: 1, limb: "RF", to: { hold: "x", turn: 52 }, arc: 8 }, { t: 10.4, dur: 0.8, limb: "RF", to: { floor: [-34, 11] }, arc: 8 }, { t: 12.2, dur: 0.8, limb: "RH", to: { rel: [-13, -46, -18] }, swing: 8 }, { t: 13.6, dur: 0.8, limb: "RH", to: { rel: [-13, -20, 30] }, swing: 12 }, { t: 13.2, dur: 0.9, limb: "LH", to: { rel: [-13, -20, 30] } },
        ...[14.45, 15.05, 15.65].flatMap((t) => ["LH", "RH"].flatMap((limb) => [{ t: t - 0.16, dur: 0.16, limb, to: { rel: [-11.4, -20, 30] } }, { t: t + 0.04, dur: 0.24, limb, to: { rel: [-9, -20, 30] } }])), ...["LH", "RH"].map((limb) => ({ t: 16.7, dur: 0.8, limb, to: { rel: [2, -10, 34] } }))],
      keys: { u: [[0, 0], [7.4, 0], [8.9, 0.5], [10.2, 0.5], [11.4, 0], [21.5, 0]], v: [[0, 95], [5.4, 94], [6.2, 91], [7, 94], [21.5, 94]], out: [[0, 42], [7.4, 42], [8.9, 25], [10.2, 25], [11.6, 42.5], [21.5, 42.5]], armL: null, armR: null, frog: 0.35, shoe: [[0, 0.3], [0.8, 0.3], [2.6, 1], [21.5, 1]], chin: [[0, 0], [7.4, -0.35], [10.4, -0.35], [11.6, 0], [21.5, -0.1]] },
      /* on the bench with the right foot up on its edge: the hands have the shoe by its heel and pull it on; then the foot goes down and he slides forward and stands up */
      mat: { from: 0, till: UPON, over: 1.4, keys: { x: [[0, -98], [2.8, -98], [SAT, -84], [4.4, -66], [UPON, -43]], y: [[0, 50], [SAT, 50], [4.4, 62], [UPON, 93]], back: [[0, -36], [0.8, -36], [2.6, -25], [SAT, -44], [4.4, -44], [UPON, 0]], chin: [[0, 34], [2.6, 38], [SAT, 26], [UPON, 6]],
        fx: [[0, -47], [2.8, -47], [3.15, -34], [UPON, -34]], fy: [[0, 45], [0.8, 45], [2.6, 41], [2.8, 41], [3.1, 45], [3.6, 4], [UPON, 4]], toe: [[0, 12], [0.8, 12], [2.6, 0], [UPON, 0]], toel: 0, lag: [[0, -41], [0.8, -41], [2.6, -37], [2.8, -37], [3.1, -41], [3.6, 0], [UPON, 0]], lagx: [[0, 23], [2.8, 23], [3.15, 10], [3.6, 0], [UPON, 0]], apart: [[0, 12], [2.8, 12], [3.6, 11], [UPON, 11]], side: 0, kneel: 0.5, knee: [[0, 4.6], [2.9, 4.6], [3.6, 1], [4.1, 0.5], [UPON, 0.25]],
        prop: [[0, 1], [2.7, 1], [3.15, 0], [UPON, 0]], px: [[0, -55], [0.8, -55], [2.6, -72], [UPON, -72]], py: [[0, 60], [2.7, 60], [3.3, 72], [UPON, 72]], pz: 12, pc: 4, fist: [[0, 0.62], [2.8, 0.62], [3.6, 0], [UPON, 0]], hu: [[0, 8], [UPON, 9]], hv: [[0, 6], [3.7, 6], [UPON, -52]], hf: [[0, 30], [3.7, 32], [UPON, 3]] } },
      handSay: { from: 0, L: "handOff" }, trinkets: { from: 17.2, ring: 17.9, watch: 19.4 },
      beats: [{ id: "heel", t: 0, still: 2.2, show: [] }, { id: "stand", t: SAT, still: 6.9 }, { id: "toe", t: 7.4, still: 9.4 }, { id: "chalk", t: 10.8, still: 14.85, show: [] }, { id: "strip", t: 16.9, still: 18.4, show: [], hands: "L" }].map((b) => ({ show: ["force"], ...b })),
      mistakes: {
        /* a shoe so small that nobody wants to stand on it */
        small: { dur: 6, mat: null, props: [], tall: 84, eye: [2, 16, 26], moves: [{ t: 2.6, dur: 0.6, limb: "RF", to: { at: [16, 13, 26], turn: 20 }, arc: 3 }, { t: 4.4, dur: 0.6, limb: "RF", to: { floor: [-34, 11] }, arc: 3 }], keys: { u: [[0, 0], [1, 5], [2.4, -9], [4.4, -9], [5.4, 0], [6, 0]], v: [[0, 94], [6, 93]], out: 42, shoe: 1, chin: -0.35 }, beats: [{ t: 0, show: ["force", "toes"] }] },
        /* socks on a hold: no grip, the foot is off again */
        socks: { dur: 6, mat: null, props: [], sock: 1, tall: 84, eye: [2, 16, 26], moves: [{ t: 0.8, dur: 0.9, limb: "RF", to: { hold: "x", turn: 40 }, arc: 8 }, { t: 2.9, dur: 0.22, limb: "RF", to: { floor: [-24, 20] }, arc: 9 }, { t: 4.1, dur: 0.8, limb: "RF", to: { hold: "x", turn: 40 }, arc: 8 }, { t: 5.3, dur: 0.22, limb: "RF", to: { floor: [-24, 20] }, arc: 9 }], keys: { u: [[0, 0], [1.8, 3], [2.8, 8], [3.2, 2], [4.9, 4], [5.25, 8], [6, 2]], v: [[0, 94], [2.8, 95], [3.1, 90], [3.6, 93], [5.25, 95], [5.6, 90], [6, 92]], out: [[0, 42], [1.8, 32], [2.8, 27], [3.2, 36], [4.9, 32], [5.25, 27], [6, 36]], shoe: 1, chin: -0.35 }, beats: [{ t: 0, show: ["force"] }] },
      },
    },

    /* top-recovery: no climber: hours along a line, a hand that is looked over in the morning, and a week */
    recovery: {
      wall: 0, dur: 21, cam: [-60, 4], tall: 216, wide: 214, plate: { hours: [[0, 0], [2.6, 2.5], [3.4, 4], [5.4, 24], [6.6, 26], [8.8, 62], [10.4, 64], [21, 64]], check: [11, 1.5], places: ["spotRoot", "spotJoint", "spotPalm"], week: 16.2, each: 0.32, days: ["climb", "rest", "climb", "rest", "rest", "climb", "rest"], said: "weekGood" },
      holds: {}, start: { LH: { rel: [6, -16, 34] }, RH: { rel: [6, -16, 34] }, LF: { floor: [-52, -10] }, RF: { floor: [-52, 10] } }, moves: [],
      keys: { u: 0, v: 95, out: 62, armL: null, armR: null },
      handSay: { from: 10, R: "handProbe" }, probe: { from: 11.4, each: 0.6, at: [[0, 0, 0.5], [1, 0, 0.5], [2, 0, 0.5], [3, 0, 0.5], [0, 1, 0], [1, 1, 0], [2, 1, 0]] },
      beats: [{ id: "after", t: 0, still: 2 }, { id: "day1", t: 3, still: 6 }, { id: "day2", t: 6.8, still: 10 }, { id: "check", t: 10.9, still: 15.6, hands: 1 }, { id: "plan", t: 16, still: 20 }].map((b) => ({ ...b, show: [] })),
      mistakes: {
        /* climbing every day, and training on top of it */
        daily: { dur: 7, plate: { hours: 0, week: 0, each: 0.5, days: Array(7).fill("climb more"), said: "weekFull", bad: 1 }, beats: [{ t: 0, show: [] }] },
        /* a finger that hurts in the morning, and climbing on it day after day */
        pain: { dur: 7, ache: 0.3, handSay: { from: 0, R: "handAche" }, plate: { hours: 0, week: 0, each: 0.5, days: ["climb hurt1", "climb hurt1", "climb hurt2", "climb hurt2", "climb hurt3", "climb hurt3", "climb hurt4"], said: "weekPain", bad: 1 }, beats: [{ t: 0, show: [], hands: 1 }] },
      },
    },

    /* top-fingerboard: four conditions first; then a deep edge, a box to stand on, a short hang, and down when it hurts */
    board: {
      wall: 14, dur: 20, cam: [-58, 5], tall: [[0, 262], [20, 262]], eye: [[0, -48, 140, 40], [5.8, -48, 140, 40], [7.4, -2, 140, 40], [20, -2, 140, 40]], read: "timer", clock: [12, 16.2], panels: [], lens: { round: 1.2, tall: 18 },
      holds: { l: { ...DEEP, u: -20, v: 218 }, r: { ...DEEP, u: 20, v: 218 }, l2: { ...TINY, u: -20, v: 205 }, r2: { ...TINY, u: 20, v: 205 } },
      props: [{ kind: "box", x: [-92, -46], y: [0, 20], z: [-30, 30], fill: "crate" }, { kind: "board", u: 0, v: 213, w: 84, h: 34 }, { kind: "cards", from: 0.2, till: 6, every: 1.15, at: [-172, 180], gap: 23, list: ["gateYear", "gateAge", "gateFingers", "gateHang"], wide: 126 }],
      start: { LH: DOWN, RH: DOWN, LF: { floor: [-62, -11, 20] }, RF: { floor: [-62, 11, 20] } },
      moves: [...["LH", "RH"].flatMap((limb, i) => [{ t: 6.2 + 0.2 * i, dur: 0.6, limb, to: { rel: [8, 2, 32] } }, { t: 6.85 + 0.25 * i, dur: 0.8, limb, to: { hold: i ? "r" : "l", grip: "open" }, arc: 15 }]), { t: 9.4, dur: 0.8, limb: "RH", to: { hold: "r", grip: "half" } }, { t: 9.4, dur: 0.8, limb: "LH", to: { hold: "l", grip: "half" } },
        { t: 11.6, dur: 0.6, limb: "LF", to: { rel: [2, -60, -20] }, arc: 4 }, { t: 11.7, dur: 0.6, limb: "RF", to: { rel: [2, -60, -20] }, arc: 4 }, { t: 16.3, dur: 0.6, limb: "LF", to: { floor: [-62, -11, 20] }, arc: 4 }, { t: 16.4, dur: 0.6, limb: "RF", to: { floor: [-62, 11, 20] }, arc: 4 }, { t: 17.4, dur: 0.8, limb: "LH", to: DOWN, arc: 10 }, { t: 17.5, dur: 0.8, limb: "RH", to: DOWN, arc: 10 }],
      keys: { u: 0, v: [[0, 115], [6.6, 115], [8.2, 111], [10.8, 110], [12.2, 111], [16.2, 111], [17.2, 111], [18.6, 115], [20, 115]], out: [[0, 41], [6.6, 41], [8.2, 36], [12.4, 29], [16.2, 29], [17.2, 35], [18.6, 41], [20, 41]], armL: null, armR: null, shrug: [[0, 5], [8, 5], [11, 1], [20, 3]], frog: 0.35, chin: [[0, 0.3], [6.4, 0.3], [8, 0.2], [18.4, 0.2], [19, -0.2], [20, -0.2]] },
      beats: [{ id: "gate", t: 0, still: 5.4, show: [] }, { id: "support", t: 6.2, still: 8.6 }, { id: "grip", t: 9, still: 10.8, hands: 1 }, { id: "hang", t: 11.4, still: 14.4 }, { id: "stop", t: 16, still: 17.2, show: ["force", "fingers"] }].map((b) => ({ show: ["force"], ...b })),
      mistakes: {
        /* a month of climbing, and already on the smallest edge */
        early: { dur: 7, eye: [-46, 140, 40], clock: [1.6, 5], tall: 262, props: [{ kind: "box", x: [-92, -46], y: [0, 20], z: [-30, 30], fill: "crate" }, { kind: "board", u: 0, v: 213, w: 84, h: 34 }, { kind: "cards", from: -1.2, every: 0.6, at: [-172, 180], gap: 23, list: ["gateMonth"], miss: 0, wide: 116 }], start: { LH: { hold: "l2", grip: "full" }, RH: { hold: "r2", grip: "full" } }, moves: [{ t: 1.2, dur: 0.6, limb: "LF", to: { rel: [2, -46, -34] }, arc: 4 }, { t: 1.3, dur: 0.6, limb: "RF", to: { rel: [2, -46, -34] }, arc: 4 }, { t: 5, dur: 0.6, limb: "LF", to: { floor: [-62, -11, 20] }, arc: 4 }, { t: 5.1, dur: 0.6, limb: "RF", to: { floor: [-62, 11, 20] }, arc: 4 }], keys: { v: [[0, 97], [1.8, 100], [5, 100], [6, 97], [7, 97]], out: [[0, 36], [1.8, 28], [5, 28], [6, 36], [7, 36]], shrug: [[0, 5], [2, 9], [7, 9]], chin: 0.2 }, beats: [{ t: 0, show: ["force"] }, { t: 2.4, show: ["force", "fingers"] }] },
        /* thumbs over the fingers, and on until they open */
        failure: { dur: 7.5, eye: [-2, 140, 40], clock: [0.2, 4.6, 6], tall: 262, props: [{ kind: "box", x: [-92, -46], y: [0, 20], z: [-30, 30], fill: "crate" }, { kind: "board", u: 0, v: 213, w: 84, h: 34 }], start: { LH: { hold: "l", grip: "full" }, RH: { hold: "r", grip: "full" }, LF: { rel: [2, -58, -22] }, RF: { rel: [2, -58, -22] } }, lapse: [0.2, 4.6],
          moves: [{ t: 3.6, dur: 1, limb: "RH", to: { hold: "r", grip: "open", slip: 1.4 } }, { t: 4.6, dur: 0.35, limb: "RH", to: { rel: [10, 2, 26] }, arc: 10 }, { t: 4.72, dur: 0.35, limb: "LH", to: { rel: [10, 2, 26] }, arc: 18 }, ...["LF", "RF"].map((limb, i) => ({ t: SLIPPED.hit - 0.24, dur: 0.24, limb, to: { floor: [-62, i ? 13 : -13, 20] }, arc: 2 })), ...["LH", "RH"].map((limb) => ({ t: 5.7, dur: 0.8, limb, to: DOWN }))],
          keys: { v: [[0, 112], [2, 112], [4.4, 107], ...SLIPPED.keys, [6.2, 112], [7.5, 115]], out: [[0, 29], [4.6, 29], [SLIPPED.still, 44], [7.5, 41]], shrug: [[0, 4], [2.4, 8], [4.4, 14], [7.5, 5]], lean: [[0, 0], [SLIPPED.hit, 0], [SLIPPED.still, 14], [6.2, 0], [7.5, 0]], chin: [[0, 0.1], [4.5, 0.45], [5.4, -0.2], [7.5, -0.2]] }, beats: [{ t: 0, hands: 1, show: ["force", "pulley"] }] },
      },
    },

    /* top-dyno: sink, push, let go, take the hold while still rising, swing and be still again */
    dyno: {
      wall: 14, dur: 9, cam: [-66, -6], tall: 326, eye: [8, 170, 36], read: "fly", panels: [[-150, 250], [150, 120, 44, 60]],
      holds: { a: { kind: "jug", u: -52, v: 165, size: 1.1 }, b: { kind: "jug", u: -18, v: 169, size: 1.1 }, c: { kind: "foot", u: -44, v: 38 }, d: { kind: "foot", u: -8, v: 34 }, z: { kind: "jug", u: 60, v: 299, size: 1.7 }, f: { kind: "foot", u: 34, v: 120 }, g: { kind: "foot", u: 82, v: 114 } },
      start: { LH: "a", RH: "b", LF: "c", RF: "d" },
      moves: [{ t: 2.9, dur: 0.2, limb: "LH", to: { hold: "z", du: -PALM } }, { t: 2.9, dur: 0.2, limb: "RH", to: { hold: "z", du: PALM } }, { t: 5.6, dur: 0.8, limb: "LF", to: "f" }, { t: 5.6, dur: 0.8, limb: "RF", to: "g" }],
      keys: { u: [[0, -31], [1, -31], [2.4, -36], [2.9, -14], [4, 52], [9, 57]], v: [[0, 84], [1, 84], [1.6, 74], [1.95, 86], [2.4, 64], [2.9, 137], [5, 184], [9, 186]], out: [[0, 24], [1, 24], [2.4, 40], [2.9, 26], [5, 26], [9, 22]], toes: [[0, 0], [2.4, 0], [2.9, 34], [4, 0], [9, 0]], armL: [[0, 1], [2.4, 1], [2.9, 0.6], [5, 1], [9, 1]], armR: [[0, 1], [2.4, 1], [2.9, 0.6], [5, 1], [9, 1]], chin: 0.25 },
      fly: { ...JUMP, over: 10, share: 0.3, rest: 5.6, home: 1.4 },
      pace: JUMP_PACE,
      beats: [{ id: "aim", t: 0, still: 0.8, gaze: "z", show: ["path", "mass", "gaze"] }, { id: "load", t: 1.1, still: 2.4, show: ["path", "mass"] }, { id: "drive", t: 2.5, still: 2.78, show: ["path", "mass", "force"] }, { id: "catch", t: 2.88, still: 3.08, show: ["path", "mass"] }, { id: "swing", t: 3.3, still: 3.7, show: ["mass"] }, { id: "return", t: 5.5, still: 8, show: ["mass"] }],
      mistakes: {
        arms: { dur: 5.4, notes: [{ at: "R.knee", from: 2.3, till: 2.93, say: "noteLegs", to: [30, 10], bad: 1 }], fly: { ...JUMP, power: 0.45, lands: [66, 4], mat: -84 }, moves: [], pace: JUMP_PACE, beats: [{ t: 0, show: ["path", "mass"] }] },
        short: { dur: 5.4, fly: { ...JUMP, power: 0.86, nod: 0.4, lands: [66, 26], mat: -84 }, moves: [], pace: JUMP_PACE, beats: [{ t: 0, show: ["path", "mass"] }] },
      },
    },
  };
  /* ── the picture ── */
  const WALL = { face: "#fff3e0", side: "#e2c49a", rim: "#c9a877", shade: "#dcb98c", mat: "#5b479c", mat2: "#3b2f6b", vol: ["#cbbcff", LAV, "#8d79dc", "#6f5cc2"] };
  const TONE = { route: [ORG, "#d4531a", "#7e2809"], other: [PINK, "#dd6f9f", "#8a3059"], plain: ["#f0dcbd", "#d2b388", "#8c6a43"], blue: ["#7dbdff", "#3f86d8", "#1f4c86"], green: ["#86dba6", "#46a670", "#23603f"], yellow: ["#ffdc5e", "#dba920", "#80610c"] };
  const shape = (ps, fill, w = 2, more = "") => `<path d="${path2(ps)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" ${more}/>`;

  /* ── the wall: plywood in panels, a grid of bolt holes, a crash mat at its foot ── */
  const PATCH = { side: 270, back: 12, mat: 250 };
  function wallSvg(cam, run) {
    const { w } = run, u0 = -PATCH.side, u1 = PATCH.side; let s = "";
    for (const g of w.segs) {
      const a = g.v0, b = g.v0 + g.len, P = (u, v, h = 0) => cam.p(add(add(g.at, mul(g.U, v - g.v0)), add(mul(SIDE, u), mul(g.N, h)))), see = dot(g.N, cam.C);
      /* the end of the wood nearer the eye, seen from the side */
      for (const [u, n] of [[u1, 1], [u0, -1]]) if (n * cam.C.z > 1e-3) s += `<path class="w-side" d="${path2([P(u, a), P(u, b), P(u, b, -PATCH.back), P(u, a, -PATCH.back)])}" fill="${WALL.side}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
      if (see < 1e-3) { s += line2([P(u1, a), P(u1, b)], INK, 2.6); continue; }
      s += `<path class="w-face" d="${path2([P(u0, a), P(u1, a), P(u1, b), P(u0, b)])}" fill="${WALL.face}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
      let seams = "", bolts = ""; const line = (p, q) => { seams += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; };
      for (let v = a + 122; v < b - 4; v += 122) line(P(u0, v), P(u1, v));
      for (let i = 0, v = a; v < b; v += 122, i++) for (let u = u0 + (i % 2 ? 78 : 17); u < u1; u += 122) line(P(u, v), P(u, Math.min(b, v + 122)));
      for (let i = 0, v = a + 19; v < b; v += 30.5, i++) for (let u = u0 + (i % 2 ? 9 : 29); u < u1; u += 40.67) { const p = P(u, v); bolts += `M${f1(p[0])} ${f1(p[1])}h.1`; }
      const k = clamp01(see * 2.4);
      s += `<path class="w-line" d="${seams}" stroke="${INK}" stroke-width="1.3" fill="none" opacity="${(0.5 * k).toFixed(2)}"/><path class="w-dot" d="${bolts}" stroke="${INK}" stroke-width="2.7" stroke-linecap="round" fill="none" opacity="${(0.62 * k).toFixed(2)}"/>`;
    }
    return s;
  }
  function matSvg(cam, run) {
    const x1 = run.w.segs[0].over < 0 ? 0 : -1, x0 = -PATCH.mat, z0 = -PATCH.side, z1 = PATCH.side, P = (x, y, z) => cam.p(V(x, y, z)), up = cam.C.y; let s = "";
    if (up < -0.02) return "";
    const top = [P(x0, 0, z0), P(x0, 0, z1), P(x1, 0, z1), P(x1, 0, z0)], front = [P(x0, 0, z0), P(x0, 0, z1), P(x0, -26, z1), P(x0, -26, z0)], end = [P(x0, 0, z1), P(x1, 0, z1), P(x1, -26, z1), P(x0, -26, z1)];
    if (cam.C.x < -1e-3) s += shape(front, WALL.mat2, 2.4, 'class="w-mat2"'); if (cam.C.z > 1e-3) s += shape(end, WALL.mat2, 2.4, 'class="w-mat2"');
    return s + shape(top, WALL.mat, 2.4, 'class="w-mat"') + (up > 0.05 ? line2([P((x0 + x1) / 2, 0, z0), P((x0 + x1) / 2, 0, z1)], INK, 1.2, 'opacity=".5"') : "");
  }
  /* a body low over the mat darkens it */
  function groundSvg(cam, P) { if (cam.C.y < 0.03) return ""; const on = (v) => cam.p(V(v.x, 0, v.z)), k = clamp01((75 - P.pel.y) / 60); if (!k) return ""; const seg = (a, b) => path2([on(a), on(b)], false); return `<g class="w-under" stroke="${INK}" fill="none" stroke-linecap="round" opacity="${(0.32 * k).toFixed(2)}"><path d="${seg(P.pel, P.sc)}" stroke-width="20"/><path d="${seg(P.L.hip, P.L.knee)}${seg(P.L.knee, P.L.ankle)}${seg(P.R.hip, P.R.knee)}${seg(P.R.knee, P.R.ankle)}" stroke-width="9"/></g>`; }
  /* a volume: a low pyramid of wood screwed to the wall. [u, v, how big, how it is turned] */
  function volumeSvg(cam, run, [u, v, r = 46, a = 20]) {
    const { w } = run, g = w.seg(v); if (dot(g.N, cam.C) < 0) return ""; const c = [0, 1, 2].map((i) => { const k = (a + i * 120 + (i === 1 ? 18 : 0)) * deg, l = r * [1.25, 0.95, 1.05][i]; return w.at(u + Math.cos(k) * l, v + Math.sin(k) * l); }), tip = w.at(u + r * 0.12, v + r * 0.1, r * 0.55), LIGHT = norm(add(mul(g.N, 0.7), add(mul(UP, 0.8), mul(SIDE, -0.35))));
    const sh = (p) => cam.p(sub(p, mul(SUN, w.high(p) / dot(g.N, SUN)))); let s = `<path class="w-shade" d="${path2(hull2([...c.map(cam.p), sh(tip)]))}" fill="${WALL.shade}" opacity=".6"/>`;
    for (let i = 0; i < 3; i++) { const p = c[i], q = c[(i + 1) % 3]; let n = norm(cross(sub(q, p), sub(tip, p))); if (dot(n, g.N) < 0) n = mul(n, -1); if (dot(n, cam.C) <= 0) continue; const b = dot(n, LIGHT); s += shape([p, q, tip].map(cam.p), WALL.vol[b > 0.86 ? 0 : b > 0.6 ? 1 : b > 0.3 ? 2 : 3], 2.2, 'class="w-vol"'); }
    return s;
  }

  /* ── holds ── outlines [along the edge, toward the opening], in halves of the hold's width and size */
  const ring = (n, f) => [...Array(n)].map((_, i) => f((i / n) * 2 * Math.PI));
  const OUTLINE = {
    jug: ring(28, (a) => { const c = Math.cos(a), s = Math.sin(a); return [c * (1 - 0.06 * s), s > 0 ? 1 - 0.75 * Math.abs(c) ** 3.2 - 0.12 * (1 - c * c) : s * (1 - 0.12 * c)]; }),
    edge: ring(24, (a) => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6]),
    sloper: ring(28, (a) => [Math.cos(a), Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.9)]),
    pinch: ring(24, (a) => [Math.cos(a) * (0.8 + 0.2 * Math.cos(2 * a) ** 2 + 0.12 * Math.sin(a) ** 2), Math.sin(a)]),
    pocket: ring(26, (a) => [Math.cos(a) * (1 + 0.06 * Math.sin(3 * a)), Math.sin(a) * (1 + 0.08 * Math.cos(2 * a))]),
    foot: ring(20, (a) => { const s = Math.sin(a); return [Math.cos(a) * (1 - 0.1 * s), s > 0 ? Math.abs(s) ** 0.55 * 0.95 : s]; }),
  };
  /* a hold in two pieces, so that fingers can go between them: its body, and for a jug the lip they go over */
  function holdPieces(cam, h, tone = "route", ink = 2.6) {
    if (dot(h.N, cam.C) < -0.12) return { body: "", lip: "" }; const [light, dark, deep] = TONE[tone] || TONE.route, m = sizes(h), out = OUTLINE[h.kind], pt = (s, d, z) => cam.p(add(h.c, add(add(mul(h.along, s), mul(h.dir, d)), mul(h.N, z)))), N2 = dot(h.N, cam.C);
    const line = `stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"`, fill = (ps, c, more = "") => `<path d="${path2(ps)}" fill="${c}" ${more}/>`, at = (z, f = 1, cut = 9e9, shift = 0) => { const k = profile(h.kind, z / m.z) * f; return out.map(([s, d]) => pt(s * m.a * k, Math.min(cut, d * m.b * k + shift), z)); };
    const bolt = (s, d, z) => { if (N2 < 0.25 || tone === "plain") return ""; const c = pt(s, d, z), r = ink * 0.7; return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * (0.75 + 0.25 * N2))}" ry="${f1(r * 0.75)}" fill="${dark}" stroke="${INK}" stroke-width="${f1(ink * 0.38)}"/>`; };
    if (h.kind === "jug") {
      const zf = m.z - m.thick, body = fill(hull2([...at(0), ...at(0.5 * m.back), ...at(m.back)]), dark, line) + fill(hull2([...at(m.back, 0.93), ...at(m.back, 0.8, 9e9, 0.05 * m.b)]), light);
      const slot = [-1, -0.5, 0, 0.5, 1].map((u) => [u * m.half, 0.86 * m.b * Math.sqrt(1 - 0.5 * u * u)]), hollow = fill([...slot.map(([s, d]) => pt(s, d, m.back)), pt(m.half, m.lip - 0.5, m.back), pt(-m.half, m.lip - 0.5, m.back)], deep, `stroke="${INK}" stroke-width="${ink * 0.45}" stroke-linejoin="round"`);
      const front = [...at(m.back, 1, m.lip), ...at(zf, 1, m.lip), ...at(m.z, 1, m.lip)], mouth = [pt(-m.half, m.lip, m.back + 0.2), pt(m.half, m.lip, m.back + 0.2), pt(m.half * 0.96, m.lip, zf), pt(-m.half * 0.96, m.lip, zf)];
      return { body: body + hollow, lip: fill(hull2(front), dark, line) + (dot(h.dir, cam.C) > 0.02 ? fill(mouth, deep, `stroke="${INK}" stroke-width="${ink * 0.45}" stroke-linejoin="round"`) : "") + fill(hull2([...at(m.z, 0.97, m.lip - 0.25), ...at(m.z - 0.4 * m.thick, 0.9, m.lip - 0.25)]), light) + bolt(0.1 * m.a, -0.3 * m.b, m.z) };
    }
    const zs = h.kind === "sloper" ? [0, 0.25, 0.5, 0.7, 0.85, 0.95, 1] : [0, 0.55, 1], lit = h.kind === "sloper" ? hull2([...at(0.62 * m.z, 0.97, 9e9, 0.04 * m.b), ...at(0.8 * m.z), ...at(0.95 * m.z), ...at(m.z)]) : hull2([...at(0.5 * m.z, 0.9, 9e9, 0.06 * m.b * (dot(h.dir, UP) >= 0 ? 1 : 0.4)), ...at(m.z)]);
    let body = fill(hull2(zs.flatMap((z) => at(z * m.z))), dark, line) + fill(lit, light);
    if (h.kind === "pocket") body += fill(ring(20, (t) => pt(Math.cos(t) * m.ra, m.mid + Math.sin(t) * m.rb, m.z)), deep, `stroke="${INK}" stroke-width="${ink * 0.5}"`); else body += bolt(0, h.kind === "sloper" ? -0.35 * m.b : 0, h.kind === "sloper" ? 0.93 * m.z : m.z);
    return { body, lip: "" };
  }
  const holdSvg = (cam, h, tone, ink) => { const p = holdPieces(cam, h, tone, ink); return p.body + p.lip; };
  /* the open side of a hold in signal green, and an arrow for the pull it wants */
  function openSvg(cam, h, bad) {
    const a = h.k.w / 2, b = h.k.d / 2, z = h.k.deep * 0.8, rim = OUTLINE[h.kind].filter(([, d]) => d > 0.25).map(([s, d]) => cam.p(h.at(s * a * 1.08, d * b * 1.1 + 1.6, z))).sort((p, q) => dot2(p, cam.p(h.along)) - dot2(q, cam.p(h.along)));
    return line2(rim, INK, 7) + line2(rim, bad ? "#ff5d78" : LIME, 3.8);
  }
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1];

  /* ── the climber: the follow-along figure, with climbing shoes and a chalk bag ── */
  const SHOE = LIME, SOLE = "#33284f";
  /* a line of the figure as `cap` draws it, with a thinner edge for a picture from close by */
  const fineCap = (p, q, w, fill) => line2([p, q], INK, w + 2) + line2([p, q], fill, w);
  /* ── the shoe from close by ── cross-sections from the heel to the toe: [along the sole from the ankle, half its width, the
     sole's height, the top's height, how far toward the big toe]; the ankle is at 0, 0 */
  const LAST = [[-7.4, 1.5, -8, -4], [-6.2, 2.7, -9.2, -0.6], [-3.4, 3.2, -9.6, 2], [0, 3.2, -9.3, 2.2], [3, 3.3, -9, 0.6], [6.2, 3.9, -9.7, -1.8, 0.1], [9.2, 4.1, -10.1, -3.7, 0.4], [11.8, 3.4, -10.1, -5, 0.9], [13.8, 2.2, -9.8, -6.2, 1.4], [14.9, 1, -9.2, -7.5, 1.6]];
  function shoeSvg(cam, s, sg, how = {}) {
    const { on = 1, sock } = how, bare = sock || on < 1;
    if (bare && !how.skin) { const foot = shoeSvg(cam, s, sg, { skin: 1, sock }); return sock ? foot : foot + shoeSvg(cam, { ...s, ankle: add(s.ankle, add(mul(s.foot.d, 25 * (1 - on)), mul(s.foot.n, -5 * (1 - on)))) }, sg); }
    const { d, n } = s.foot, side = mul(cross(d, n), -sg), inner = dot(side, s.lat) * sg > 0 ? mul(side, -1) : side, at = (f, a, h) => add(add(s.ankle, mul(d, f)), add(mul(inner, a), mul(n, h - 1.3)));
    const ringAt = ([f, w, lo, hi, off = 0]) => ring(16, (a) => { const c = Math.cos(a), v = Math.sin(a); return cam.p(at(f, off + w * Math.sign(c) * Math.abs(c) ** 0.7, (lo + hi) / 2 + ((hi - lo) / 2) * Math.sign(v) * Math.abs(v) ** 0.7)); });
    const solid = (rows, fill, w = 2.2) => { const e = rows.slice(1).map((r, i) => path2(hull2([...ringAt(rows[i]), ...ringAt(r)]))).join(""); return `<path d="${e}" fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/><path d="${e}" fill="${fill}" stroke="${fill}" stroke-width=".3"/>`; };
    if (how.skin) { const f = solid(LAST.map(([f, w, lo, hi, off]) => [f * 0.97, w * 0.86, lo + 0.9, hi - 0.6, off]), sock ? "#fff" : SKIN); /* the big toe and the lines between the others */ const lines = sock ? line2([cam.p(at(12.4, -2.4, -5.6)), cam.p(at(12.6, 3.2, -6.2))], INK, 0.9) : [-0.4, 0.7, 1.7].map((a) => line2([cam.p(at(11.9, a, -4.9)), cam.p(at(14.2, a + 0.3, -7.2))], INK, 0.9)).join(""); return f + (dot(d, cam.C) > -0.8 ? lines : ""); }
    const sole = solid(LAST.map(([f, w, lo, , off]) => [f, w + 0.15, lo, lo + 2, off]), SOLE), body = solid(LAST.map(([f, w, lo, hi, off]) => [f, w, lo + 1.7, hi, off]), SHOE), toe = solid(LAST.slice(6).map(([f, w, lo, hi, off]) => [f + 0.15, w + 0.1, lo + 1.2, hi - 0.4, off]), SOLE, 1.4), heel = solid(LAST.slice(0, 2).map(([f, w, lo, hi]) => [f - 0.1, w + 0.1, lo + 1, hi - 2]), SOLE, 1.4);
    /* two straps over the instep, from side to side */
    const strap = [2.6, 5.4].map((f) => { const j = LAST.findIndex((r) => r[0] > f), p = LAST[j - 1], q = LAST[j], e = (f - p[0]) / (q[0] - p[0]), [w, lo, hi] = [1, 2, 3].map((i) => lerp(p[i], q[i], e)), ps = [...Array(9)].map((_, i) => { const a = (0.06 + 0.88 * (i / 8)) * Math.PI, c = Math.cos(a), v = Math.sin(a); return cam.p(at(f + 0.8 * v, w * 1.03 * Math.sign(c) * Math.abs(c) ** 0.7, (lo + hi) / 2 + ((hi - lo) / 2) * 1.03 * Math.abs(v) ** 0.7)); }); return line2(ps, INK, 2.5) + line2(ps, PINK, 1.4); }).join("");
    const fromBelow = dot(n, cam.C) < -0.1, front = dot(d, cam.C) > -0.8, tip = front ? toe : "", hind = dot(d, cam.C) < 0.8 ? heel : "";
    return fromBelow ? (front ? "" : toe) + body + tip + hind + sole : sole + (front ? "" : toe) + body + (dot(n, cam.C) > 0.02 ? strap : "") + hind + tip;
  }
  /* where a hand drawn as a limb ends: at the hold it is on, else most of a palm beyond the wrist */
  const mitt = (H) => { const to = H.hold ? H.at : palmAt(H, [0, 8, 0.8]), l = len(sub(to, H.W)); return l > 11 ? lv(H.W, to, 11 / l) : to; };
  function bodyParts(P, near) {
    const cap_ = near ? fineCap : cap, out = [], part = (key, limb, z, bones, extra, more) => out.push({ key, limb, z, caps: bones.map(([a, b, w]) => [a, b, w / 2 + 1.6]), draw: (cam) => bones.map(([a, b, w, fill]) => cap_(cam.p(a), cam.p(b), w, fill)).join("") + (extra ? extra(cam) : ""), ...more });
    for (const k of ["L", "R"]) {
      const s = P[k], { d, n } = s.foot, up = norm(sub(s.knee, s.ankle)), S = (f, h) => add(add(s.ankle, mul(d, f)), mul(n, h));
      /* rubber below, the shoe on it, a cuff round the ankle */
      if (near) out.push({ key: k + ".foot", limb: k + ".leg", z: 1.15, caps: [[S(-4.5, -5.4), S(12.2, -6.6), 4.1], [S(-1.5, -2), add(s.ankle, mul(up, 5)), 5]], draw: (cam) => cap_(cam.p(add(s.ankle, mul(up, -1))), cam.p(add(s.ankle, mul(up, 9))), 5.6, SKIN) + shoeSvg(cam, { ...s, lat: P.hipLat }, k === "L" ? -1 : 1, { on: k === "R" ? P.shoe ?? 1 : 1, sock: P.sock }) });
      else { const c = P.sock || (k === "R" && P.shoe < 0.5) ? (P.sock ? "#fff" : SKIN) : SHOE; part(k + ".foot", k + ".leg", 1.15, [[S(-4.5, -5.4), S(12.2, -6.6), 5, c === SHOE ? SOLE : c], [S(-3.5, -2.9), S(11, -4.6), 6, c], [S(-1.5, -2), add(s.ankle, mul(up, 5)), 7.6, c]]); }
      part(k + ".shank", k + ".leg", 1.1, [[add(s.ankle, mul(up, near ? 8 : 6)), s.knee, 8.5, LEG]]);
      part(k + ".thigh", k + ".leg", 1.2, [[s.knee, s.hip, 11.5, LEG]]);
      part(k + ".upper", k + ".arm", 3, [[s.sh, s.elbow, 6.5, LAV]]);
      /* a sleeve, the bare wrist, and the hand as one more round limb: fingers are drawn in the window on the hand only (lens.js) */
      const cuff = lv(s.elbow, s.hand, 0.62), sleeve = lv(s.elbow, s.hand, 0.3), bare = s.H ? [[cuff, s.hand, 4.6], [s.hand, mitt(s.H), 5.8]] : [[cuff, s.hand, 4.6]];
      out.push({ key: k + ".fore", limb: k + ".arm", z: 3.1, caps: [[s.elbow, s.hand, 4.9], ...bare.slice(1).map(([a, b, w]) => [a, b, w / 2 + 1.6])],
        draw: (cam) => cap_(cam.p(s.elbow), cam.p(sleeve), 6.5, LAV) + [near ? 2 : 3.2, 0].map((e) => bare.map(([a, b, w]) => line2([cam.p(a), cam.p(b)], e ? INK : SKIN, w + e)).join("")).join("") + cap_(cam.p(sleeve), cam.p(lv(s.elbow, s.hand, 0.66)), 6.5, LAV) });
    }
    /* the trunk: one shape from the shoulders to the waist, as thick as the follow-along figure's */
    const waist = (sg) => add(add(P.pel, mul(P.hipLat, sg * 7)), mul(P.T, 5)), neck = (k) => lv(P[k].sh, P.sc, 0.2), trunk = [neck("L"), neck("R"), waist(1), waist(-1)];
    out.push({ key: "torso", limb: "torso", z: 2, caps: [[P.L.hip, P.R.hip, 6.6], [P.L.sh, P.R.sh, 6.1], [P.pel, P.sc, 10.1]], draw: (cam) => { const d = path2(trunk.map(cam.p)), at = (w, c) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`; return cap(cam.p(P.L.hip), cam.p(P.R.hip), 10, LEG) + at(15.4, INK) + at(12.2, LAV); } });
    /* the chalk bag: on a belt at the small of the back, its mouth open and white with chalk; it lags behind when the body moves */
    const back = mul(P.belly, -1), at = add(add(P.pel, mul(back, 10.6)), mul(P.T, 4.6)), [su, so] = P.sway || [0, 0], lie = at.y < 16, plumb = norm(add(mul(UP, -15), add(mul(SIDE, su), mul(back, so + 1.5)))), axis = lie ? norm(add(mul(P.T, -1), mul(UP, 0.05))) : plumb, across = flat(P.hipLat, axis), deepWay = cross(axis, across);
    const mouth = (r, d) => ring(18, (a) => add(add(at, mul(axis, d)), add(mul(across, r * Math.cos(a)), mul(deepWay, r * 0.86 * Math.sin(a))))), flatOf = (...rs) => hull2(rs.flatMap(([r, d]) => mouth(r, d).map(cam0.p)));
    let cam0 = null; out.push({ key: "bag", limb: "bag", z: 2.3, caps: [[at, add(at, mul(axis, 11)), 5.6]], draw: (cam) => { cam0 = cam; const open = dot(axis, cam.C) < -0.04, seen = dot(back, cam.C) > 0.05, belt = [...Array(9)].map((_, i) => { const a = (i / 8) * Math.PI; return cam.p(add(add(P.pel, mul(P.T, 4.6)), add(mul(P.hipLat, 13.4 * Math.cos(a)), mul(back, 9.6 * Math.sin(a))))); });
      return (seen ? line2(belt, INK, 4.8) + line2(belt, "#5a4797", 1.9) : "") + shape(flatOf([5.7, 0.6], [5.4, 6], [4.9, 10.5], [3, 13.2]), PINK, 2) + shape(flatOf([6.2, -0.6], [6.1, 1.9]), "#ffd3e6", 1.8) + (open ? shape(mouth(5.6, -0.6).map(cam.p), "#c9588c", 1.5) + shape(flatOf([4.7, -0.7], [2.5, -2.2]), "#fff", 1.2) : ""); } });
    out.find((x) => x.key === "torso").round = armsRound(P, out);
    out.push({ key: "head", limb: "head", z: 4, caps: [[P.head, P.head, 10.4]], draw: (cam) => { const up = norm(sub(P.head, P.sc)); return headBall(cam, P.head, P.gaze || P.chest, up); } });
    return out;
  }
  /* light falls from the upper left in front of the wall: every bone once more, flattened onto the wood */
  const SUN = norm(V(0.8, -0.42, 0.3));
  let clips = 0;
  function shadeSvg(cam, run, P) {
    /* it falls on every stretch of the wall the eye sees, also on the top one, and ends where the wood ends */
    return run.w.segs.filter((g) => dot(g.N, cam.C) > 0.05 && dot(g.N, SUN) < -0.05).map((g) => {
      const id = `w-lit-${++clips}`, edge = [[-1, 0], [1, 0], [1, g.len], [-1, g.len]].map(([u, y]) => cam.p(add(g.at, add(mul(SIDE, u * PATCH.side), mul(g.U, y)))));
      return `<clipPath id="${id}"><path d="${path2(edge)}"/></clipPath><g clip-path="url(#${id})">${shadeOn(cam, g, P)}</g>`; }).join("");
  }
  function shadeOn(cam, g, P) {
    const on = (v) => cam.p(sub(v, mul(SUN, dot(sub(v, g.at), g.N) / dot(g.N, SUN)))), seg = (a, b) => { const p = on(a), q = on(b); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; };
    let thick = seg(P.pel, P.sc) + seg(P.L.sh, P.R.sh), mid = "", thin = ""; const h = on(P.head);
    for (const k of ["L", "R"]) { const s = P[k]; mid += seg(s.hip, s.knee) + seg(s.knee, s.ankle) + seg(s.ankle, s.toe); thin += seg(s.sh, s.elbow) + seg(s.elbow, s.hand); }
    return `<g class="w-shadow" stroke="${WALL.shade}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"><path d="${thick}" stroke-width="18"/><path d="${mid}" stroke-width="12"/><path d="${thin}" stroke-width="8"/><path d="M${f1(h[0])} ${f1(h[1])}h.1" stroke-width="20"/></g>`;
  }

  /* ── what the eye cannot see on a real wall ── */
  const CM = 0.62;                                                    /* centimetres of a foot's arrow for one per cent of the body weight; a hand's is longer (1.5), its number says how much */
  const HANDS = "#ff4f8b", FEET = LIME, RED = "#e02b4c";
  function arrow(a, b, fill, w = 5) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5) return ""; const x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, h = Math.min(11, l * 0.6), n = w / 2, m = w * 1.25, c = [b[0] - x * h, b[1] - y * h], P = (p, k) => [p[0] - y * k, p[1] + x * k];
    return `<path d="${path2([P(a, n), P(c, n), P(c, m), b, P(c, -m), P(c, -n), P(a, -n)])}" fill="${fill}" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>`;
  }
  /* what the climber does to each hold: pulls with the hands, presses with the feet. The arrows start at the hold. */
  function forceSvg(cam, S, near) {
    const by = near ? 0.6 : 1; let s = ""; for (const c of S.C.at) { const l = len(c.F) * 100; if (l < 2) continue; const v = mul(c.F, -(c.hand ? 1.5 : CM) / len(c.F)), from = cam.p(add(c.p, mul(v, 4))), to = cam.p(add(c.p, mul(v, l * by + 10))); s += arrow(from, to, c.hand ? HANDS : FEET, 5.2 * by); }
    return s;
  }
  /* the way the arm really pulls, straight down it, when the hold does not answer to that: until `tug`, or from … to */
  const tugs = ({ tug }, t) => (Array.isArray(tug) ? t >= tug[0] && t < tug[1] : tug > t);
  const tugSvg = (cam, S) => { const h = S.P.R.hand, d = norm(sub(S.P.R.elbow, h)); return arrow(cam.p(add(h, mul(d, 6))), cam.p(add(h, mul(d, 38))), RED, 5.6); };
  function massSvg(cam, S) {
    const m = S.P.mass, a = cam.p(m), low = Math.min(S.P.L.toe.y, S.P.R.toe.y) - 8, z = cam.p(V(m.x, Math.min(low, m.y - 30), m.z));
    return line2([a, z], "#fff", 4.4, 'opacity=".85"') + line2([a, z], INK, 2, 'stroke-dasharray="4.5 4.5"') + `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="6.6" fill="#fff" stroke="${INK}" stroke-width="1.9"/><path d="M${f1(a[0])} ${f1(a[1])}v-6.6a6.6 6.6 0 0 1 6.6 6.6zM${f1(a[0])} ${f1(a[1])}v6.6a6.6 6.6 0 0 1 -6.6 -6.6z" fill="${INK}"/>`;
  }
  /* how far the hips are off the wall: a measure from the wood to the pelvis, below the body where nothing is in the way */
  function gapSvg(cam, S, from = S.P.pel) {
    const { w } = S, n = w.near(from), N = n.s.N, foot = add(from, mul(N, -n.h)), a = cam.p(foot), b = cam.p(from), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 7) return "";
    const x = (b[1] - a[1]) / l, y = -(b[0] - a[0]) / l, tick = (p) => line2([[p[0] - x * 6, p[1] - y * 6], [p[0] + x * 6, p[1] + y * 6]], INK, 2.4), t = `${Math.round(n.h)} cm`, m = lerp2(a, b, 0.5);
    return line2([a, b], "#fff", 6, 'opacity=".9"') + line2([a, b], RED, 2.8) + tick(a) + tick(b) + halo(m[0], m[1] + 14, t, 11.5, RED);
  }
  /* the chin goes in: a small arrow round the front of the head, down toward the chest */
  function chinSvg(cam, P) { const at = (a) => cam.p(add(P.head, add(mul(P.chest, 15.5 * Math.cos(a * deg)), mul(P.T, 15.5 * Math.sin(a * deg))))), pts = [...Array(11)].map((_, i) => at(48 - i * 9.2)), e = pts[10], d = pts[8], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, x = (e[0] - d[0]) / l, y = (e[1] - d[1]) / l, tip = [[e[0] - x * 6 - y * 5.5, e[1] - y * 6 + x * 5.5], [e[0] + x * 2, e[1] + y * 2], [e[0] - x * 6 + y * 5.5, e[1] - y * 6 - x * 5.5]]; return line2(pts, INK, 6.4) + line2(tip, INK, 6.4) + line2(pts, LIME, 3.2) + line2(tip, LIME, 3.2); }
  /* the way the centre of mass goes while the feet stay on, its highest point marked */
  function trailSvg(cam, run) { const w = run.trail(), pts = w.map(cam.p), top = cam.p(w.reduce((a, b) => (b.y > a.y ? b : a))); return line2(pts, "#fff", 5.5, 'opacity=".9"') + line2(pts, INK, 2.4, 'stroke-dasharray="6 5"') + line2([[top[0] - 13, top[1]], [top[0] + 13, top[1]]], RED, 3); }
  /* a joint that takes what it should not */
  const soreSvg = (cam, p, k = 1) => { const [x, y] = cam.p(p), rays = [...Array(8)].map((_, i) => { const a = (i / 8) * 2 * Math.PI; return [[x + 12 * k * Math.cos(a), y + 12 * k * Math.sin(a)], [x + 18 * k * Math.cos(a), y + 18 * k * Math.sin(a)]]; }); return rays.map((r) => line2(r, INK, 5 * k)).join("") + rays.map((r) => line2(r, RED, 2.8 * k)).join(""); };
  /* a route read from the ground: numbers and letters beside the holds, rings round some of them. say: a word of words.json */
  const PLAIN = { markStart: "Start", markTop: "Top", markRest: "Rest", markHard: "Hard", markL: "L", markR: "R" };
  function marksSvg(cam, run, S, say = (k) => PLAIN[k]) {
    const card = (x, y, txt, fill, ink, size) => { const w = [...txt].reduce((s, c) => s + (c > "\u2e80" ? 1 : 0.6), 0) * size + size * 0.75, h = size * 1.45; return `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${fill}" stroke="${INK}" stroke-width="1.7"/><text x="${f1(x)}" y="${f1(y + size * 0.36)}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${ink}">${txt}</text>`; };
    return run.x.marks.filter((m) => S.t >= m.from && S.t < (m.till ?? 1e9)).map((m) => {
      const h = S.holds[m.hold], c = cam.p(h.at(0, 0, h.k.deep / 2)), side = m.side ? [...m.side].map((k) => say("mark" + k)).join("+") : "", [dx, dy] = m.at || [17, 4], x = c[0] + dx, y = c[1] - dy, r = Math.max(h.k.w, h.k.d) * h.big * 0.5 + 4.5;
      const round = (fill) => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="none" stroke="${fill}" stroke-width="2.6"/>`;
      if (m.kind === "hand") return card(x, y, `${m.n} ${side}`, INK, "#fff", 9.5);
      if (m.kind === "foot") return card(x, y, side, LAV, INK, 7.5);
      if (m.kind === "old") return line2([[c[0] - 7, c[1] - 7], [c[0] + 7, c[1] + 7]], INK, 5.4) + line2([[c[0] + 7, c[1] - 7], [c[0] - 7, c[1] + 7]], INK, 5.4) + line2([[c[0] - 7, c[1] - 7], [c[0] + 7, c[1] + 7]], RED, 2.8) + line2([[c[0] + 7, c[1] - 7], [c[0] - 7, c[1] + 7]], RED, 2.8);
      if (m.kind === "new") return round(LIME) + card(x, y, side, LIME, INK, 7.5);
      const hard = m.kind === "hard"; return round(hard ? RED : LIME) + card(x, y, say("mark" + m.kind[0].toUpperCase() + m.kind.slice(1)), hard ? RED : LIME, hard ? "#fff" : INK, 9.5);
    }).join("");
  }
  /* a few words beside the place they are about: notes: [{at: "R.knee" | a hold, from, till, say: a word of words.json, to: [right, up], bad}].
     `to` is where they would like to stand. They go to the nearest place around where they cover neither the head nor the mark of the
     centre of mass nor the hips' distance from the wall, as long as they are shown, nor one another: words are longer in one language than in another */
  const noteAt = (S, at) => { const [s, j] = at.split("."); return j ? (j === "foot" ? S.P[s].toe : j === "hand" ? S.P[s].H.at : S.P[s][j]) : S.P[s] || S.holds[s].c; };
  const NOTE_ROUND = [[1, 0], [1, 18], [1, -18], [1, 34], [1, -34], [-1, 0], [-1, 18], [-1, -18], [1, 52], [1, -52], [-1, 36], [-1, -36]];
  function notesSvg(cam, run, S, say = (k) => k, k = 1) {
    const into = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), boxes = [], size = 9.4 * k, kept = (run.kept ||= {});
    return run.x.notes.map((n, i0) => { const from = n.from ?? 0, till = Math.min(n.till ?? 1e9, run.T); if (S.t < from || S.t >= (n.till ?? 1e9)) return "";
      const lines = say(n.say).split("|"), wide = Math.max(...lines.map((l) => [...l].reduce((q, c) => q + (c > "\u2e80" ? 1 : 0.56), 0))) * size + 12 * k, high = lines.length * size * 1.3 + 8 * k;
      /* inside the picture also on a narrow screen */
      const place = (now, [side, up]) => { const tall = run.tall(now.t), half = Math.min(98, tall * 0.44), mid = cam.p(now.eye), p = cam.p(now.at), dx = side * n.to[0] * k, y = into(p[1] - (n.to[1] + up) * k, mid[1] - tall * 0.36, mid[1] + tall * 0.3), x = p[0] + dx; return { p, y, x0: into(dx < 0 ? x - wide : x, mid[0] - half, mid[0] + half - wide) }; };
      const shot = (t) => { const s = run.at(t); return { t, eye: run.eye(t), at: noteAt(s, n.at), head: s.P.head, mass: s.show.includes("mass") ? s.P.mass : null, gap: s.show.includes("gap") ? add(s.P.pel, mul(s.w.near(s.P.pel).s.N, -s.w.high(s.P.pel) / 2)) : null }; }, seen = (kept[i0] ||= [0.02, 0.35, 0.7, 0.98].map((e) => shot(lerp(from, till, e)))), here = shot(S.t);
      const over = (b, q, r) => { const [x, y] = cam.p(q); return Math.max(0, r + wide / 2 - Math.abs(b.x0 + wide / 2 - x)) * Math.max(0, r + high / 2 - Math.abs(b.y - y)); };
      const cost = (c, i) => seen.reduce((sum, now) => { const b = place(now, c); return sum + over(b, now.head, 12) + (now.mass ? over(b, now.mass, 8.5) : 0) + (now.gap ? over(b, now.gap, 19) : 0); }, 0) + boxes.reduce((sum, o) => { const b = place(here, c); return sum + Math.max(0, (o.w + wide) / 2 + 3 - Math.abs(o.x - b.x0 - wide / 2)) * Math.max(0, (o.h + high) / 2 + 3 - Math.abs(o.y - b.y)); }, 0) + i * 0.01;
      let best = 0, low = Infinity; NOTE_ROUND.forEach((c, i) => { const q = cost(c, i); if (q < low - 1e-9) { low = q; best = i; } });
      const { p, y, x0 } = place(here, NOTE_ROUND[best]), e = [into(p[0], x0, x0 + wide), y]; boxes.push({ x: x0 + wide / 2, y, w: wide, h: high });
      return line2([p, e], INK, 4.6 * k) + line2([p, e], n.bad ? RED : LIME, 2.4 * k) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(3.4 * k)}" fill="${n.bad ? RED : LIME}" stroke="${INK}" stroke-width="${f1(1.5 * k)}"/><rect class="w-label" x="${f1(x0)}" y="${f1(y - high / 2)}" width="${f1(wide)}" height="${f1(high)}" rx="${f1(7 * k)}" fill="${n.bad ? RED : "#fffdf8"}" stroke="${INK}" stroke-width="${f1(1.8 * k)}"/>${lines.map((l, i) => `<text x="${f1(x0 + wide / 2)}" y="${f1(y - high / 2 + 4 * k + size * (1.3 * i + 1))}" text-anchor="middle" font-size="${f1(size)}" font-weight="800" fill="${n.bad ? "#fff" : INK}">${l}</text>`).join("")}`; }).join("");
  }
  /* where the shoe touches its hold */
  const touchSvg = (cam, S, k, bad, r = 2.5) => { const c = S.C.at.find((x) => x.limb === k + "F" && x.on > 0.25); if (!c) return ""; const [x, y] = cam.p(c.p); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${r * 1.35}" ry="${r * 0.8}" fill="${bad ? RED : LIME}" stroke="${INK}" stroke-width=".9"/>`; };
  /* the window on a foot: the shoe on its hold from close by, and the part of the shoe that stands or pulls. side: L or R */
  function footSvg(run, t, side, say = (k) => k) {
    const S = run.at(t), s = S.P[side], sg = side === "R" ? 1 : -1, m = run.limb(side + "F", t), at = m.b && m.e > 0.5 ? m.b : m.a, hook = at.hook, cam = camera(-90 + sg * (hook ? 24 : 46), hook ? 8 : 26), mid = cam.p(add(lv(s.ankle, s.foot.tip, 0.5), mul(UP, 3))), k = 2.75, R = { x: run.x, w: S.w };
    const what = hook === "heel" ? "footHeel" : hook === "toe" ? "footTop" : (at.past || 0) > 4 ? "footArch" : (at.turn ?? 0) < -20 ? "footOuter" : "footInner", word = say(what), wide = [...word].reduce((q, c) => q + (c > "\u2e80" ? 1 : 0.58), 0) * 11 + 14;
    const parts = bodyParts(S.P, true).filter((p) => p.key[0] === side && p.limb === side + ".leg");
    return `<g transform="translate(${f1(60 - mid[0] * k)} ${f1(46 - mid[1] * k)}) scale(${k})">${wallSvg(cam, R)}${Object.entries(S.holds).filter(([, h]) => len(sub(h.c, s.ankle)) < 60).map(([n, h]) => holdSvg(cam, h, run.x.holds[n].tone, 1)).join("")}${paint(cam, parts)}${touchSvg(cam, S, side, what === "footArch", 2)}</g><rect x="0" y="86" width="120" height="18" fill="#fffdf8" stroke="${INK}" stroke-width="2"/><text x="60" y="99" text-anchor="middle" font-size="11" font-weight="800" fill="${INK}">${word}</text>`;
  }
  /* the eyes on a hold: a line of sight to the place where the foot will stand */
  function gazeSvg(cam, S, at3) {
    const p = cam.p(at3), e = cam.p(S.P.head), l = Math.hypot(e[0] - p[0], e[1] - p[1]), at = (d) => [p[0] + ((e[0] - p[0]) / l) * d, p[1] + ((e[1] - p[1]) / l) * d], eye = `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.2" fill="none" stroke="${INK}" stroke-width="3.2"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.2" fill="none" stroke="${LIME}" stroke-width="1.7"/>`;
    return line2([at(5.5), e], "#fff", 3.4, 'opacity=".9"') + line2([at(5.5), e], INK, 1.5, 'stroke-dasharray="4 3.4"') + eye;
  }
  /* how far a bent elbow is off the line from the shoulder to the hand, for an upper arm and a forearm of 30 cm each; `bend`: how far it is from straight, in degrees */
  const leverOf = (bend) => 30 * Math.sin((bend / 2) * deg);
  function leverSvg(cam, S) {
    const s = S.P.R; if (!S.C.at.some((c) => c.limb === "RH" && c.on > 0.6)) return ""; const ln = norm(sub(s.hand, s.sh)), foot = add(s.sh, mul(ln, dot(sub(s.elbow, s.sh), ln))), [a, b, p, q] = [foot, s.elbow, s.sh, add(s.hand, mul(ln, 7))].map(cam.p);
    const line = line2([p, q], "#fff", 5.5, 'opacity=".9"') + line2([p, q], INK, 2.2, 'stroke-dasharray="5 4.5"'); if (S.o.bend < 12) return line;
    return line + line2([a, b], "#fff", 6, 'opacity=".9"') + line2([a, b], RED, 3.2) + [a, b].map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4" fill="${RED}"/>`).join("") + halo(b[0] + Math.sign(b[0] - a[0] || 1) * 26, b[1] + 12, `${Math.round(leverOf(S.o.bend))} cm`, 11.5, RED);
  }
  function axisSvg(cam, run, S) {
    const { p, q, a } = run.lineOf(S.P, S.t), A = cam.p(add(p, mul(a, -26))), B = cam.p(add(q, mul(a, 30))); let s = line2([A, B], "#fff", 6, 'opacity=".85"') + line2([A, B], RED, 2.8, 'stroke-dasharray="11 5 2 5"');
    /* the way it wants to turn, or how far it has turned: an arc about the line at the height of the centre of mass */
    const m = run.moment(S.P, S.t), sweep = Math.abs(S.open) > 0.12; if (Math.abs(m) < 0.012 && !sweep) return s;
    const o = add(p, mul(a, dot(sub(S.P.mass, p), a))), r = sub(S.P.mass, o), l = len(r); if (l < 4) return s; const u = mul(r, Math.max(40, l * 1.35) / l), sg = Math.sign(m) || 1, arc = [...Array(13)].map((_, i) => cam.p(add(o, spin(u, a, sweep ? -S.open * (1 - i / 12) : sg * (i / 12) * 1.15)))), e = arc[12], d = arc[10], k = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, x = (e[0] - d[0]) / k, y = (e[1] - d[1]) / k;
    return s + line2(arc, "#fff", 7, 'opacity=".85"') + line2(arc, RED, 3.4) + line2([[e[0] - x * 9 - y * 6, e[1] - y * 9 + x * 6], [e[0] + x * 2, e[1] + y * 2], [e[0] - x * 9 + y * 6, e[1] - y * 9 - x * 6]], RED, 3.4);
  }
  /* the way of the centre of mass through the air, its top marked */
  function pathSvg(cam, run, S) {
    const j = run.jump, n = 22, end = j.missed ? j.t2 : run.x.fly.off + j.top, pts = [...Array(n + 1)].map((_, i) => cam.p(j.path(lerp(run.x.fly.off, end, i / n)))), top = cam.p(j.path(run.x.fly.off + j.top));
    const bare = j.just ? [...Array(n + 1)].map((_, i) => cam.p(j.just(i / n))) : null;
    return (bare ? line2(bare, "#fff", 4, 'opacity=".7"') + line2(bare, RED, 1.8, 'stroke-dasharray="2 4"') : "") + line2(pts, "#fff", 5.5, 'opacity=".9"') + line2(pts, INK, 2.4, 'stroke-dasharray="6 5"') + (S.t ? line2([[top[0] - 13, top[1]], [top[0] + 13, top[1]]], RED, 3) : "");
  }

  /* ── the whole picture at one moment ── o: {cam, layers: {force, mass, help}, set, say} */
  function sceneSvg(run, t, o) {
    if (run.x.plate) return plateSvg(run, t, o);
    const S = o.set ? run.dial(o.set.value) : run.at(t), cam = o.cam, L = o.layers || {}, show = new Set(S.show), near = run.tall(S.t) < 150, on = (k) => show.has(k) && L[k === "force" || k === "mass" ? k : "help"] !== 0;
    const on_ = { x: run.x, w: S.w }; let s = matSvg(cam, on_) + wallSvg(cam, on_) + (run.x.panels || []).map((v) => volumeSvg(cam, on_, v)).join("") + shadeSvg(cam, on_, S.P) + (S.air === "off" ? groundSvg(cam, S.P) : "") + propsSvg(cam, run, S);
    const gone = run.x.dim ? ease(clamp01((S.t - run.x.dim[0]) / (run.x.dim[1] - run.x.dim[0]))) : 0;
    for (const [k, h] of Object.entries(S.holds)) { const p = holdSvg(cam, h, run.x.holds[k].tone, near ? 1.5 : undefined); s += gone && (run.x.holds[k].tone || "route") !== "route" && !run.x.holds[k].keep ? `<g opacity="${(1 - 0.84 * gone).toFixed(2)}">${p}</g>` : p; }
    if (on("open")) for (const k of run.x.opens || []) s += openSvg(cam, S.holds[k], run.x.tug);
    if (on("marks")) s += marksSvg(cam, run, S, o.say);
    s += paint(cam, bodyParts(S.P, near)) + propsSvg(cam, run, S, false) + cardsSvg(cam, run, S, o.say);
    if (run.x.over) s += run.x.over(cam, S);
    if (on("gaze")) s += gazeSvg(cam, S, S.beat?.gaze ? S.holds[S.beat.gaze][S.beat.gaze === run.x.gaze || S.holds[S.beat.gaze].kind === "foot" ? "foot" : "c"] : run.x.look ? V(run.x.look[0], 0, run.x.look[1]) : S.holds[run.x.gaze].foot);
    if (on("touch")) s += touchSvg(cam, S, "R", !!run.x.sole);
    if (on("chin")) s += chinSvg(cam, S.P);
    if (on("path") && run.jump) s += pathSvg(cam, run, S);
    if (on("path") && run.x.trail) s += trailSvg(cam, run);
    if (on("axis")) s += axisSvg(cam, run, S);
    if (on("mass")) s += massSvg(cam, S);
    if (on("gap")) s += gapSvg(cam, S);
    if (on("reach")) s += gapSvg(cam, S, S.P.R.sh);
    if (on("wrists")) for (const k of ["L", "R"]) s += soreSvg(cam, S.P[k].hand);
    if (on("toes")) for (const k of ["L", "R"]) s += soreSvg(cam, S.P[k].toe, near ? 0.4 : 1);
    if (on("fingers")) for (const k of ["L", "R"]) s += soreSvg(cam, S.P[k].H.at);
    if (on("legs")) for (const k of ["L", "R"]) s += soreSvg(cam, S.P[k].ankle) + soreSvg(cam, S.P[k].knee);
    if (on("jolt")) s += soreSvg(cam, S.P.R.H.at);
    if (on("knee")) s += soreSvg(cam, S.P.R.knee);
    if (on("lever")) s += leverSvg(cam, S);
    if (on("force") && (!run.x.opens || run.x.tug || S.C.at.some((c) => c.limb === "RH" && c.hold.id === "x" && c.on > 0.6))) s += forceSvg(cam, S, near) + (tugs(run.x, t) ? tugSvg(cam, S) : "");
    if (run.x.notes && L.help !== 0) s += notesSvg(cam, run, S, o.say, near ? 0.46 : 1);
    return { svg: s, S, eye: cam.p(run.eye(S.t)) };
  }
  /* the climber from above: the wall along the top, the line of the shoulders and the line of the hips below it, and how far the
     right end of each is off the wall */
  function mapSvg(run, t, say = (k) => k) {
    const { P, w } = run.at(t), k = 1.12, top = 22, x0 = 72 - P.pel.z * k, at = (p) => [x0 + p.z * k, top + w.high(p) * k], bar = (a, b, wide, fill) => line2([at(a), at(b)], INK, wide + 3.6) + line2([at(a), at(b)], fill, wide), text = (x, y, s, size = 12.5) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="800" fill="${INK}">${s}</text>`;
    const far = (p, shift) => { const [x, y] = at(p); return line2([[x + shift, top], [x + shift, y]], "#fff", 5) + line2([[x + shift, top], [x + shift, y]], RED, 2.6) + `<circle cx="${f1(x + shift)}" cy="${f1(y)}" r="3.2" fill="${RED}" stroke="#fff" stroke-width="1.2"/>`; };
    const [hx, hy] = at(P.head), named = (y, fill, word, p) => `<circle cx="11" cy="${y - 4.4}" r="5.2" fill="${fill}" stroke="${INK}" stroke-width="1.7"/>` + text(21, y, `${say(word)} ${Math.round(w.high(p))} cm`, 11.2);
    return `<path d="M-2 -2H152V${top}H-2Z" fill="${WALL.face}" stroke="${INK}" stroke-width="2.4"/>${text(7, 15.4, say("mapWall"))}${bar(P.L.hip, P.R.hip, 14, LEG)}${bar(P.L.sh, P.R.sh, 10, LAV)}<circle cx="${f1(hx)}" cy="${f1(hy)}" r="8.6" fill="${SKIN}" stroke="${INK}" stroke-width="1.9"/>${far(P.R.sh, 2.5)}${far(P.R.hip, -2.5)}<path d="M-2 88H152V126H-2Z" fill="#fffdf8" stroke="${INK}" stroke-width="2"/>${named(102, LAV, "mapShoulder", P.R.sh)}${named(118, LEG, "mapHip", P.R.hip)}`;
  }
  /* ── what stands about ──
     props: [{kind, from, till, …}], drawn behind the climber:
       box     {x: [from, to], y: […], z: […], fill}: a bench, a crate to stand on
       board   {u, v, w, h}: a plank screwed to the wall
       bottle  {at: [x, z]}
       zone    {x: [from, to], z: [from, to]}: the place on the mat where a climber may land
       dust    {at: hand | [u, v, h]}: chalk that flies up between `from` and `till`
       cards   {list: [word, …], every}: conditions ticked one after the other; `miss`: the number that is not met; `wide`: how wide one may be
       person  {body: values as in tumble.js, yaw, shirt}: somebody else
       line    {fall: 1}: the way from the climber straight down
       ask     {tone}: a question over the climber's head: a foothold of that colour? */
  const SHIRT = "#7fd1c4";
  function box3(cam, [x0, x1], [y0, y1], [z0, z1], [top, side, dark], w = 2.2) {
    const p = (x, y, z) => cam.p(V(x, y, z)), out = [];
    if (cam.C.x < 0) out.push([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], dark]); else out.push([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], dark]);
    if (cam.C.z > 0) out.push([[x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y0, z1], side]); else out.push([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], side]);
    if (cam.C.y > 0) out.push([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], top]);
    return out.map((f) => shape(f.slice(0, 4).map((q) => p(...q)), f[4], w)).join("");
  }
  const WOOD3 = ["#ecc592", "#d3a56b", "#b98a52"], CRATE = ["#ffd9a8", "#eab272", "#d1955a"];
  const onNow = (m, t) => t >= (m.from ?? 0) && t < (m.till ?? 1e9);
  /* somebody else: the same figure in another shirt */
  const personSvg = (cam, m) => { const P = turned(bodyOnMat({ ...ON_MAT, ...m.body }), V(m.body.x, 0, m.body.side || 0), UP, (m.yaw || 0) * deg), free = (k, sg) => handFree(P[k].hand, norm(sub(P[k].hand, P[k].elbow)), norm(add(mul(P.shLat, -sg), mul(P.chest, 0.3))), sg); return paint(cam, bodyParts({ ...P, L: { ...P.L, H: free("L", -1) }, R: { ...P.R, H: free("R", 1) } })).replaceAll(LAV, m.shirt || SHIRT).replaceAll(SHOE, "#fff"); };
  function propsSvg(cam, run, S, back = true) {
    const { t, w, P } = S; let s = "";
    for (const m of run.x.props || []) { if (!onNow(m, t)) continue;
      if (back !== (m.kind !== "dust" && m.kind !== "line" && m.kind !== "ask" && !(m.kind === "person" && cam.d(V(m.body.x, m.body.y, m.body.side || 0)) > cam.d(P.pel)))) continue;
      if (m.kind === "box") s += box3(cam, m.x, m.y, m.z, m.fill === "crate" ? CRATE : WOOD3);
      if (m.kind === "board") { const q = (i, j, h) => cam.p(w.at(m.u + (i * m.w) / 2, m.v + (j * m.h) / 2, h)), h = 2.6, up = cam.C.y > -0.1 ? 1 : -1, r = cam.C.z > 0 ? 1 : -1; s += shape([q(-1, up, 0), q(1, up, 0), q(1, up, h), q(-1, up, h)], WOOD3[up > 0 ? 0 : 2], 2) + shape([q(r, -1, 0), q(r, 1, 0), q(r, 1, h), q(r, -1, h)], WOOD3[2], 2) + shape([q(-1, -1, h), q(1, -1, h), q(1, 1, h), q(-1, 1, h)], WOOD3[1], 2.2); }
      if (m.kind === "bottle") { const c = V(m.at[0], 0, m.at[1]); s += cap(cam.p(add(c, V(0, 4, 0))), cam.p(add(c, V(0, 16, 0))), 7, "#64d2ff") + cap(cam.p(add(c, V(0, 20, 0))), cam.p(add(c, V(0, 21, 0))), 4, "#fff"); }
      if (m.kind === "zone") { const q = [[m.x[0], m.z[0]], [m.x[0], m.z[1]], [m.x[1], m.z[1]], [m.x[1], m.z[0]]].map(([x, z]) => cam.p(V(x, 0, z))), k = ease(clamp01((t - m.from) / 0.7)), n = 9; let bars = ""; for (let i = 0; i < n; i++) { const z = lerp(m.z[0], m.z[1], i / n), z2 = z + (m.z[1] - m.z[0]) / n / 2; bars += path2([[m.x[0], z], [m.x[0], z2], [m.x[1], z2 + 14], [m.x[1], z + 14]].map(([x, y]) => cam.p(V(x, 0, Math.min(y, m.z[1]))))); }
        s += `<g opacity="${k.toFixed(2)}"><path d="${path2(q)}" fill="${RED}" opacity=".38"/><path d="${bars}" fill="${RED}" opacity=".5"/><path d="${path2(q)}" fill="none" stroke="#fff" stroke-width="5"/><path d="${path2(q)}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="9 6"/></g>`; }
      if (m.kind === "person") s += personSvg(cam, m);
      if (m.kind === "line") { const a = cam.p(add(P.mass, V(-6, -34, 0))), b = cam.p(V(P.mass.x - 12, 6, P.mass.z)); s += line2([a, b], "#fff", 7, 'opacity=".85"') + line2([a, b], RED, 3.4, 'stroke-dasharray="8 6"') + arrow([b[0], b[1] - 16], b, RED, 6); }
      if (m.kind === "ask") { const [x, y] = cam.p(P.head), k = ease(clamp01((t - m.from) / 0.3)), X = x + 6, Y = y - 40, [light, dark] = TONE[m.tone]; s += `<g opacity="${k.toFixed(2)}"><path d="M${f1(X - 34)} ${f1(Y - 17)}h68a9 9 0 0 1 9 9v16a9 9 0 0 1 -9 9h-52l-13 13l1 -13h-4a9 9 0 0 1 -9 -9v-16a9 9 0 0 1 9 -9z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${shape(OUTLINE.foot.map(([a, b]) => [X - 14 + a * 14, Y - b * 9]), dark, 2)}${shape(OUTLINE.foot.map(([a, b]) => [X - 14 + a * 10, Y - 1 - b * 5.6]), light, 0.8)}<text x="${f1(X + 20)}" y="${f1(Y + 9)}" text-anchor="middle" font-size="25" font-weight="900" fill="${INK}">?</text></g>`; }
      if (m.kind === "dust") { const c = m.at === "hand" ? lv(P.L.hand, P.R.hand, 0.5) : w.at(...m.at), e = (t - m.from) / (m.till - m.from); s += [...Array(11)].map((_, i) => { const a = i * 2.4, l = 4 + 17 * Math.sqrt(e) * (0.5 + 0.5 * Math.abs(Math.sin(i * 7.3))), [x, y] = cam.p(add(c, V(l * Math.cos(a) * 0.6 - 4, l * 0.8 * Math.sin(a) + 5 * e, l * Math.cos(a * 1.7)))); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1((3.4 + (i % 3)) * (0.5 + e))}" fill="#fff" stroke="${INK}" stroke-width=".9" opacity="${(0.95 * (1 - e) ** 0.8).toFixed(2)}"/>`; }).join(""); }
    }
    return s;
  }
  /* words on the picture: cards in the free upper part, at places of the wall. A line longer than `wide` centimetres goes on in a second one */
  const twoLines = (txt, most) => { const words = txt.split(" "); if (txt.length <= most || words.length < 2) return [txt]; let best = null; for (let i = 1; i < words.length; i++) { const l = [words.slice(0, i).join(" "), words.slice(i).join(" ")], m = Math.max(...l.map((x) => x.length)); if (!best || m <= best.m) best = { l, m }; } return best.l; };
  function cardsSvg(cam, run, S, say = (k) => k) {
    return (run.x.props || []).filter((m) => m.kind === "cards" && onNow(m, S.t)).map((m) => { let foot = null; return m.list.map((k, i) => { const at = m.from + 0.5 + m.every * i, [x, top] = cam.p(S.w.at(...m.at)), size = m.size || 9.6, lines = twoLines(say(k), m.wide ? (m.wide - 38) / (0.56 * size) : 99), w = Math.max(...lines.map((l) => [...l].reduce((s, c) => s + (c > "\u2e80" ? 1 : 0.56), 0))) * size + 38, h = size * (2.1 + 1.2 * (lines.length - 1)), done = S.t >= at + 0.35, miss = m.miss === i, y = foot == null ? top : foot + m.gap - size * 2.1 + h / 2; foot = y + h / 2; if (S.t < at - 0.3) return "";
      const mark = !done ? "" : miss ? line2([[x + 9, y - 4], [x + 17, y + 4]], "#fff", 3) + line2([[x + 17, y - 4], [x + 9, y + 4]], "#fff", 3) : line2([[x + 8.5, y], [x + 12, y + 4], [x + 18, y - 4.5]], INK, 3);
      return `<g opacity="${ease(clamp01((S.t - at + 0.3) / 0.3)).toFixed(2)}"><rect class="w-label" x="${f1(x)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(size * 1.05)}" fill="#fff" stroke="${INK}" stroke-width="2.2"/><circle cx="${f1(x + 13)}" cy="${f1(y)}" r="7.6" fill="${done ? (miss ? RED : LIME) : "#fff"}" stroke="${INK}" stroke-width="1.9"/>${mark}${lines.map((l, i) => `<text x="${f1(x + 26)}" y="${f1(y + size * (0.36 + 1.2 * (i - (lines.length - 1) / 2)))}" font-size="${size}" font-weight="800" fill="${INK}">${l}</text>`).join("")}</g>`; }).join(""); }).join("");
  }
  /* ── a picture without a climber ──
     plate: {hours: keys of the hour the marker stands at, week: from when the week is shown, days: what each day holds, ring: climb | rest, the days that carry a ring}. Three rows
     along one time line: grip strength as it was measured, when people felt ready again, and the tissue nobody measured; then a week.
     All of it lies round 0, 0 in a square of 200. */
  const plateText = (x, y, txt, size = 9, more = "") => `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="800" fill="${INK}" ${more}>${txt}</text>`, CLEAR = 'stroke="#fff8ec" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke"';
  const HOURS = 72, hourX = (h) => -88 + (176 * h) / HOURS;
  const pill = (x, y, txt, fill, ink = INK, size = 8.6) => { const w = [...txt].reduce((s, c) => s + (c > "\u2e80" ? 1 : 0.58), 0) * size + 11, x0 = Math.max(-97, Math.min(97 - w, x - w / 2)); return `<rect x="${f1(x0)}" y="${f1(y - 8)}" width="${f1(w)}" height="16" rx="8" fill="${fill}" stroke="${INK}" stroke-width="1.8"/><text x="${f1(x0 + w / 2)}" y="${f1(y + 3.2)}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${ink}">${txt}</text>`; };
  /* the part of a line up to x */
  const upTo = (ps, x) => { const out = []; for (let i = 0; i < ps.length; i++) { if (ps[i][0] <= x) out.push(ps[i]); else { if (i) out.push(lerp2(ps[i - 1], ps[i], (x - ps[i - 1][0]) / (ps[i][0] - ps[i - 1][0]))); break; } } return out; };
  function timeRows(hour, say) {
    const x = hourX(hour); let s = "", words = ""; /* the words lie over the line that says what hour it is */
    /* day and night along the top */
    for (let d = 0; d < 3; d++) { const a = hourX(24 * d), n = hourX(24 * d + 5), m = hourX(24 * d + 14); s += `<rect x="${f1(a)}" y="-91" width="${f1(hourX(24) - hourX(0))}" height="13" fill="#ffe08a"/><rect x="${f1(n)}" y="-91" width="${f1(m - n)}" height="13" fill="#4a3f86"/>`; const c = (n + m) / 2; s += `<path d="M${f1(c + 1.5)} -88.5a4 4 0 1 0 3 6.4a3.4 3.4 0 0 1 -3 -6.4z" fill="#fff3c4"/>`; }
    s += `<rect x="-88" y="-91" width="176" height="13" fill="none" stroke="${INK}" stroke-width="2"/>`;
    const row = (y, h = 30) => `<rect x="-88" y="${y}" width="176" height="${h}" rx="7" fill="#fffdf8" stroke="${INK}" stroke-width="2"/>`, title = (y, name) => { words += plateText(-81, y - 4, name, 8.8, CLEAR); };
    /* grip strength: 6 % down after 12 hours, back after 24; before that nobody measured */
    s += row(-58); title(-58, say("rowGrip")); const g = (h, v) => [hourX(h), -34 - 1.05 * (v - 82)], early = [g(0, 84), g(3, 86.5), g(7, 91), g(12, 94)], late = [g(12, 94), g(16, 97), g(20, 99.2), g(24, 100), g(72, 100)];
    s += line2([[-86, g(0, 100)[1]], [86, g(0, 100)[1]]], INK, 0.8, 'opacity=".35" stroke-dasharray="2 3"');
    const e = upTo(early, x), l = upTo(late, x); if (e.length > 1) s += line2(e, INK, 2.2, 'stroke-dasharray="3.5 3.5"'); if (l.length > 1 && hour > 12) s += line2(l, INK, 6.4) + line2(l, LIME, 3.4);
    for (const [h, v, w] of [[12, 94, "gripLow"], [24, 100, "gripBack"]]) if (hour >= h - 0.2) { const p = g(h, v); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.6" fill="${h === 12 ? ORG : LIME}" stroke="${INK}" stroke-width="1.8"/>`; words += pill(h === 12 ? -57 : 19, -37, say(w), h === 12 ? "#ffd9bf" : LIME, INK, 7.4); }
    /* felt ready */
    s += row(-6); title(-6, say("rowFeel")); const f = Math.min(1, hour / 60), w = 172 * (60 / HOURS) * f; s += `<rect x="-86" y="3" width="${f1(Math.max(4, w))}" height="12" rx="6" fill="${LAV}" stroke="${INK}" stroke-width="1.6"/>`; if (hour >= 59.5) { s += `<circle cx="${f1(hourX(60))}" cy="9" r="5" fill="${LIME}" stroke="${INK}" stroke-width="1.8"/>`; words += pill(hourX(60) - 44, 9, say("feelReady"), LIME, INK, 7.6); }
    /* what was not measured */
    s += row(46); title(46, say("rowTissue")); s += [...Array(14)].map((_, i) => line2([[-82 + i * 12.5, 72], [-74 + i * 12.5, 50]], INK, 1.1, 'opacity=".28"')).join(""); words += pill(0, 61, say("notMeasured"), "#fff", INK, 8);
    /* the hours, and where we are */
    for (const h of [0, 24, 48, 72]) s += line2([[hourX(h), 79], [hourX(h), 83]], INK, 1.8) + `<text x="${f1(Math.max(-90, Math.min(86, hourX(h))))}" y="92" text-anchor="${h === 0 ? "start" : h === 72 ? "end" : "middle"}" font-size="7.8" font-weight="800" fill="${INK}">${say("hoursAfter").replace("{n}", h)}</text>`;
    s += line2([[-88, 79], [88, 79]], INK, 1.8) + line2([[x, -94], [x, 80]], "#fff", 4.6) + line2([[x, -94], [x, 80]], RED, 2.4) + `<circle cx="${f1(x)}" cy="-95" r="4" fill="${RED}" stroke="${INK}" stroke-width="1.6"/>`;
    return s + words;
  }
  /* a week: days with climbing, with rest, with extra training on top, with pain */
  function weekRow(kinds, shown, say, y0 = -30, ring = null) {
    return kinds.map((k, i) => { if (i > shown) return ""; const x = -94 + i * 27, e = ease(clamp01(shown - i + 0.001)), climb = !k.startsWith("rest"), hurt = /hurt(\d)/.exec(k), more = k.includes("more");
      const cell = `<rect x="${x}" y="${y0}" width="24" height="46" rx="6" fill="${climb ? ORG : "#e8e1ff"}" stroke="${INK}" stroke-width="2"/>`, hold = `<g transform="translate(${x + 12} ${y0 + 26})"><path d="M-8 -3c0 -5 16 -5 16 0c0 6 -3 9 -8 9s-8 -3 -8 -9z" fill="#ffd2b3" stroke="${INK}" stroke-width="1.6"/><path d="M-5.5 -2.5h11" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>`, moon = `<path d="M${x + 13} ${y0 + 19}a7 7 0 1 0 5.4 11.4a6 6 0 0 1 -5.4 -11.4z" fill="${LAV}" stroke="${INK}" stroke-width="1.6"/>`;
      const extra = more ? `<rect x="${x + 1}" y="${y0 - 17}" width="22" height="14" rx="4" fill="${RED}" stroke="${INK}" stroke-width="1.8"/><path d="M${x + 6} ${y0 - 10}h12M${x + 7} ${y0 - 13.5}v7M${x + 17} ${y0 - 13.5}v7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>` : "", sore = hurt ? `<circle cx="${x + 12}" cy="${y0 + 58}" r="${2.6 + 1.5 * +hurt[1]}" fill="${RED}" stroke="${INK}" stroke-width="1.8"/>` : "";
      const round = ring === (climb ? "climb" : "rest") ? [[INK, 6.4], [LIME, 3.2]].map(([c, w]) => `<rect x="${x - 1.5}" y="${y0 - 1.5}" width="27" height="49" rx="7.5" fill="none" stroke="${c}" stroke-width="${w}"/>`).join("") : "";
      return `<g opacity="${e.toFixed(2)}">${cell}${round}<text x="${x + 12}" y="${y0 + 12}" text-anchor="middle" font-size="8" font-weight="800" fill="${INK}">${say("weekday").split(" ")[i]}</text>${climb ? hold : moon}${extra}${sore}</g>`; }).join("");
  }
  function plateSvg(run, t, o) {
    /* on a phone the window on the hand lies over the lower corner: what is said then stands above */
    const S = run.at(t), p = run.x.plate, say = o.say || ((k) => PLATE_PLAIN[k] || k); let s = `<g><rect x="-101" y="-101" width="202" height="200" rx="11" fill="#fff8ec" stroke="${INK}" stroke-width="2.4"/>`;
    if (p.week != null && t >= p.week) { const d = p.days, n = d.filter((k) => !k.startsWith("rest")).length, shown = (t - p.week) / (p.each || 0.35), all = shown > 7; s += weekRow(d, shown, say, undefined, p.ring) + (all ? pill(0, S.beat?.hands ? -68 : 54, say(p.said).replace("{n}", n).replace("{m}", 7 - n), p.bad ? RED : LIME, p.bad ? "#fff" : INK, 9.4) : "") + plateText(-94, p.days.some((k) => k.includes("more")) ? -56 : -40, say("week"), 9.6); }
    else if (p.check && t >= p.check[0]) { s += p.places.map((k, i) => { const at = p.check[0] + 0.5 + i * p.check[1], y = -44 + i * 30, done = t > at + 0.9; if (t < at - 0.2) return ""; return `<g opacity="${ease(clamp01((t - at + 0.2) / 0.3)).toFixed(2)}"><rect x="-90" y="${y - 12}" width="180" height="24" rx="12" fill="#fffdf8" stroke="${INK}" stroke-width="2.2"/><circle cx="-77" cy="${y}" r="7.6" fill="${done ? LIME : "#fff"}" stroke="${INK}" stroke-width="1.9"/>${done ? line2([[-81, y], [-78, y + 3.8], [-72.4, y - 4]], INK, 2.8) : ""}${plateText(-62, y + 3.4, say(k), 9.6)}</g>`; }).join(""); }
    else s += timeRows(track(p.hours, run.T, false)(t), say);
    return { svg: s + "</g>", S, eye: [0, 0] };
  }
  const PLATE_PLAIN = { weekday: "M T W T F S S" };
  /* ── the window on the hands ──
     The same hands at the same moment, larger, each in a picture of its own with an eye of its own: in front of the wall, on
     the open side of the hold and a little toward the middle of the body, where the fingers are seen going over the edge. Under a hold that opens
     downward it looks straighter at the wall, into the palm. */
  const lensEye = (h, sg, round = 0, grip = null) => { if (grip === "pinch") return norm(add(add(mul(h.N, 0.62), mul(h.dir, 0.95)), mul(SIDE, 0.18 * sg))); if (round > 1) return norm(add(add(mul(h.N, 0.3), mul(h.dir, 0.26)), mul(SIDE, -sg))); const low = clamp01(-1.6 * dot(h.dir, UP) - 0.5); if (round) return norm(lv(lensEye(h, sg), add(add(mul(h.N, 0.42), mul(h.dir, 0.42)), mul(SIDE, -0.85 * sg)), round)); return norm(add(add(mul(h.N, lerp(0.78, 0.86, low)), mul(h.dir, lerp(0.42, 0.3, low))), add(mul(SIDE, lerp(-0.36, -0.3, low) * sg), mul(UP, 0.1 * (1 - low))))); };
  const camOn = (c) => camera(Math.atan2(c.x, c.z) / deg, Math.asin(c.y) / deg), lensCam = (h, sg) => camOn(lensEye(h, sg));
  /* The eye never looks along the forearm, or the arm would hide the hand.
     What the window of hand k shows: the hand, its hold, the eye, and which way the hand pulls or pushes, as an arrow in
     centimetres from the middle of the window */
  function lensOf(S, k) {
    const { H, elbow } = S.P[k], back = norm(sub(elbow, H.W)), end = dot(H.look, back), cam = camOn(Math.abs(end) > 0.34 ? norm(add(H.look, mul(back, Math.sign(end) * 0.34 - end))) : H.look), g = S.w.near(H.W).s, hold = H.hold && len(sub(H.hold.c, H.at)) < 40 ? H.hold : null, mid = add(lv(H.at, H.W, 0.36), mul(H.T, 0.7)), c = S.C.at.find((x) => x.limb === k + "H"), pull = c && c.on > 0.6 && len(c.F) > 0.03 ? mul(norm(c.F), -1) : null;
    /* beside the hand, on the side of the little finger */
    const [mx, my] = cam.p(mid), from = pull && (S.lens?.round > 1 ? add(add(H.at, mul(g.N, 6.4)), mul(pull, -7)) : add(add(H.at, mul(H.T, -7.6)), mul(pull, -4.4))), ends = pull && [from, add(from, mul(pull, 9.6))].map((p) => { const [x, y] = cam.p(p); return [x - mx, y - my]; });
    return { H, hold, cam, mid, back, wall: g, tall: S.lens?.tall || 25, arrow: ends && !S.show.includes("pulley") && Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]) > 4 ? ends : null };
  }
  /* the pulleys at the roots of the fingers, as bands across them, and what the grip asks of them: light, medium, heavy */
  const loadOf = (H) => (H.on ? (H.load > 0.75 ? 2 : H.load > 0.35 ? 1 : 0) : null), LOADS = [LIME, ORG, RED];
  function pulleySvg(S, k, { H, cam, mid }) {
    const n = loadOf(H); if (n == null || !S.show.includes("pulley")) return ""; const [mx, my] = cam.p(mid), at = (p) => { const [x, y] = cam.p(p); return [x - mx, y - my]; };
    return H.fingers.map((f, i) => { const m = lv(f[0], f[1], 0.52), [x, y] = at(m), [u, v] = at(f[0]), [a, b] = at(f[1]), l = Math.hypot(a - u, b - v) || 1, r = THICK[i][0] * 0.62, p = [[x - ((b - v) / l) * r, y + ((a - u) / l) * r], [x + ((b - v) / l) * r, y - ((a - u) / l) * r]]; return [cam.d(m), l < 1.2 ? "" : line2(p, INK, 1.15) + line2(p, LOADS[n], 0.8)]; }).sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
  }
  /* what else is on a hand: a ring and a watch that come off, or a thumb's print that goes from joint to joint and presses */
  function lensMore(run, S, k, { H, cam, mid, back, tall }) {
    const { trinkets: tr, probe: pr } = run.x, [mx, my] = cam.p(mid), at = (p) => { const [x, y] = cam.p(p); return [x - mx, y - my]; }; let s = "";
    if (tr && k === "L" && S.t >= tr.from) { const off = (a, d) => ease(clamp01((S.t - a) / d)), r = off(tr.ring, 1.1), w = off(tr.watch, 1.1), band = (p, way, half, thick, fill) => { const [x, y] = at(p), [u, v] = at(add(p, way)), l = Math.hypot(u - x, v - y) || 1, n = [-(v - y) / l, (u - x) / l], q = [[x - n[0] * half, y - n[1] * half], [x + n[0] * half, y + n[1] * half]]; return line2(q, INK, thick + 0.36) + line2(q, fill, thick); };
      const f = H.fingers[2], d = norm(sub(f[1], f[0])); if (r < 1) s += `<g>${band(add(lv(f[0], f[1], 0.6), mul(d, 11 * r)), d, 0.86, 0.5, "#ffd84d")}</g>`;
      /* what is off lies in the corner of the window */
      const spot = [-tall * 0.32, tall * 0.33]; if (r >= 1) s += `<ellipse cx="${spot[0].toFixed(2)}" cy="${spot[1].toFixed(2)}" rx="1.15" ry=".75" fill="none" stroke="${INK}" stroke-width=".95"/><ellipse cx="${spot[0].toFixed(2)}" cy="${spot[1].toFixed(2)}" rx="1.15" ry=".75" fill="none" stroke="#ffd84d" stroke-width=".5"/>`;
      if (w >= 1) s += `<g transform="translate(${(spot[0] + 5).toFixed(2)} ${spot[1].toFixed(2)})">${line2([[-3.6, 0.4], [3.6, -0.3]], INK, 1.7)}${line2([[-3.6, 0.4], [3.6, -0.3]], "#4a3f86", 1.2)}<circle r="1.6" fill="#fff" stroke="${INK}" stroke-width=".3"/>${line2([[0, 0], [0, -0.95]], INK, 0.26)}${line2([[0, 0], [0.7, 0.2]], INK, 0.26)}</g>`;
      if (w < 1) { const c = add(H.W, mul(back, 2.4 + 6 * w)), [x, y] = at(c); s += `<g transform="translate(${(5 * w).toFixed(2)} ${(2 * w).toFixed(2)})">${band(c, back, 2.7, 1.5, "#4a3f86")}<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.75" fill="#fff" stroke="${INK}" stroke-width=".3"/>${line2([[x, y], [x, y - 1.05]], INK, 0.26)}${line2([[x, y], [x + 0.75, y + 0.2]], INK, 0.26)}</g>`; } }
    if (pr && k === "R" && S.t >= pr.from) { const n = pr.at.length, i = Math.floor((S.t - pr.from) / pr.each), a = (S.t - pr.from) / pr.each - i; if (i < n) { const [fi, j, e] = pr.at[i], f = H.fingers[fi], [x, y] = at(lv(f[j], f[j + 1], e)), q = Math.sin(Math.PI * a); s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(2.3 - 0.8 * q).toFixed(2)}" fill="${LIME}" fill-opacity=".35" stroke="${INK}" stroke-width=".55"/><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(2.3 - 0.8 * q).toFixed(2)}" fill="none" stroke="${LIME}" stroke-width=".28"/>`; } }
    if (run.x.ache && k === "R" && S.t >= run.x.ache) for (const [fi, e] of [[2, 0.45], [1, 0.45]]) { const f = H.fingers[fi], [x, y] = at(lv(f[0], f[1], e)), q = 0.8 + 0.2 * Math.sin(S.t * 5); s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(1.5 * q).toFixed(2)}" fill="${RED}" fill-opacity=".55" stroke="${INK}" stroke-width=".3"/>`; }
    return s;
  }
  /* in a word what this hand does: a key of words.json */
  function lensWord(S, k) {
    const sg = k === "L" ? -1 : 1, H = S.P[k].H, h = H.hold; if (!H.on || !h) return H.grip === "loose" || H.rests ? "handLoose" : "handGo";
    const o = S.P[k === "L" ? "R" : "L"].H; if (o.on && o.hold === h) return "handMatch"; if (H.grip !== "jug") return "hand-" + H.grip;
    const out = dot(h.dir, SIDE) * sg; return out > 0.75 ? "handSide" : out < -0.75 ? "handGaston" : "hand-jug";
  }
  /* ── the hand's skin ──
     The window's picture of a hand on its hold. The bones come from hand.js; round them lies a soft surface that runs without a
     break from the forearm through the wrist into the palm, the ball of the thumb, the web beside it and the fingers. It is
     found by marching rays into a distance field on the graphics card, then inked like the rest of the school: flat colours in
     two tones, a dark line round every shape and between the fingers, fine lines for nails, knuckles and the lines of the palm. */
  const SKIN_MAP = `
    uniform vec4 uJ[20]; uniform vec3 uW, uF, uP, uT, uArm, uNail[5]; uniform float uSg;
    uniform vec3 uC, uAlong, uDir, uN; uniform vec4 uS, uM; uniform float uKind, uRim[72], uWall; uniform vec3 uBand[5]; uniform float uBandOn, uPanel;
    float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
    float smax(float a, float b, float k) { return -smin(-a, -b, k); }
    float bone(vec3 p, vec3 a, vec3 b, float ra, float rb, float waist) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(ra, rb, h) + waist * 4. * h * (1. - h); }
    float finger(vec3 p, int i) { vec4 a = uJ[i * 4], b = uJ[i * 4 + 1], c = uJ[i * 4 + 2], d = uJ[i * 4 + 3];
      return smin(smin(bone(p, a.xyz, b.xyz, a.w, b.w, .045), bone(p, b.xyz, c.xyz, b.w, c.w, .04), .3), bone(p, c.xyz, mix(c.xyz, d.xyz, 1. - d.w * .55 / length(d.xyz - c.xyz)), c.w, d.w, .03), .2); }
    float palm(vec3 p) {
      float d = 1e3; vec3 base[4]; base[0] = uW + uT * 1.35 + uF * .9; base[1] = uW + uT * .5 + uF * 1.; base[2] = uW - uT * .45 + uF * .95; base[3] = uW - uT * 1.35 + uF * .8;
      for (int i = 0; i < 4; i++) { vec4 k = uJ[i * 4]; d = smin(d, bone(p, base[i], k.xyz, 1.3, k.w * 1.04, .0), 1.2); d = smin(d, length(p - k.xyz + uP * .3) - k.w * .84, .7); }
      vec3 th = uJ[17].xyz, t0 = uW + uT * 1.45 + uF * .9 + uP * .35;
      d = smin(d, bone(p, t0, th, 1.5, uJ[17].w * 1.02, 0.), 1.1); d = smin(d, length(p - mix(t0, th, .45) - uP * .45) - 1.55, 1.2);
      d = smin(d, bone(p, uW - uT * 1.75 + uF * 1.3 + uP * .4, uW - uT * 2.5 + uF * 6.2 + uP * .3, 1.35, 1.05, 0.), .9);
      d = smin(d, bone(p, mix(uW, th, .82), mix(uW, uJ[0].xyz, .74), .75, .7, 0.), 1.5);
      vec3 side = normalize(uT - uArm * dot(uT, uArm)), far = uW + uArm * 15.;
      float arm = smin(bone(p, uW + uT * 1.05 + uF * .4, far + side * 1.7, 1.62, 2.3, 0.), bone(p, uW - uT * 1.1 + uF * .3, far - side * 1.7, 1.6, 2.3, 0.), 1.6);
      arm = smin(arm, length(p - uW - uArm * 1.3 + side * 1.75 + uP * .75) - .95, .9);
      return smin(d, arm, 1.3);
    }
    float rim(float a) { float x = fract(a / 6.2831853) * 72.; int i = int(x); return mix(uRim[i], uRim[(i + 1) % 72], fract(x)); }
    vec3 own(vec3 p) { vec3 q = p - uC; return vec3(dot(q, uAlong), dot(q, uDir), dot(q, uN)); }
    float hollow(vec3 q) { float up = clamp((q.y - uM.x) / (uS.y - uM.x), 0., 1.), half_ = uM.w * sqrt(1. - .72 * up * up); vec2 c = vec2(max(abs(q.x) - half_ + 2.6, 0.), max(uM.z + 2.6 - q.y, 0.)); return uKind < 1.5 ? max(length(c) - 2.6, max(q.z - uS.z + uM.y, uS.w - q.z)) : max(length(vec2(q.x / uM.y, (q.y - uM.x) / uM.z)) * uM.z - uM.z, uS.w - q.z); }
    float hold(vec3 p) {
      if (uKind < .5) return 1e3; vec3 q = own(p);
      if (uKind > 2.5 && uKind < 3.5) { float k = length(q / uS.xyz); return max((k - 1.) * k / max(length(q / (uS.xyz * uS.xyz)), 1e-3), -q.z); }
      float x = clamp(q.z / uS.z, 0., 1.), f = x < .55 ? 1. - .03 * x / .55 : .97 - .25 * (x - .55) / .45, r = rim(atan(q.y / uS.y, q.x / uS.x)), l = length(q.xy / uS.xy), m = length(q.xy) / max(l, 1e-3);
      float d = smax((l - f * r) * m * .8, q.z - uS.z, 1.1);
      if (uKind < 1.5) { d = smax(d, -max(uS.w - q.z, uM.x - q.y), .7); d = smax(d, -hollow(q), .5); } else if (uKind < 2.5) d = smax(d, -hollow(q), .5);
      return max(d, -q.z);
    }
    /* distance and what it is: 1–4 fingers, 5 thumb, 6 palm and arm, 7 sleeve, 8 hold, 12 a rubber band round the fingers */
    vec2 map(vec3 p) {
      float away = min(length(p - uW - uF * 8.) - 13., bone(p, uW, uW + uArm * 24., 4., 5., 0.)); if (away > 2.) return vec2(min(away, hold(p)), 8.);
      float d = palm(p); vec2 r = vec2(d, 6.); for (int i = 0; i < 4; i++) { float f = finger(p, i), s = smin(d, f, .55); if (s < r.x) r = vec2(s, f < d + .05 ? float(i + 1) : 6.); }
      vec4 a = uJ[17], b = uJ[18], c = uJ[19]; vec3 q = p; float tip = bone(p, b.xyz, mix(b.xyz, c.xyz, .8), b.w, c.w, .02), t = smin(bone(p, a.xyz, b.xyz, a.w, b.w, .1), tip, .3), s = smin(d, t, .8); if (s < r.x) r = vec2(s, t < d + .05 ? 5. : 6.);
      vec3 e = uW + uArm * 7.4; vec3 v = p - e; float al = dot(v, uArm); vec3 w1 = normalize(uT - uArm * dot(uT, uArm)), w2 = cross(uArm, w1); float cuff = length(vec2(dot(v, w1) * .84, dot(v, w2))) - 3.25 - .045 * al; cuff = smax(cuff, -al, .5); if (cuff < r.x) r = vec2(cuff, 7.);
      float h = hold(p); if (h < r.x) r = vec2(h, 8.);
      if (uBandOn > .5) { float w = 1e3; for (int i = 0; i < 5; i++) w = min(w, bone(p, uBand[i], uBand[(i + 1) % 5], .24, .24, 0.)); if (w < r.x) r = vec2(w, 12.); }
      return r;
    }`;
  const SKIN_LOOK = `#version 300 es
    precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform vec3 uEye, uRight, uUp, uMid, uSun; uniform vec2 uSpan; uniform float uPx;
    ${SKIN_MAP}
    float stripe(float x, float w) { return 1. - smoothstep(w * .5, w * .5 + uPx, abs(x)); }
    void main() {
      vec3 at = uMid + uRight * vP.x * uSpan.x + uUp * vP.y * uSpan.y, dir = -uEye, ro = at + uEye * 34.; float t = 0., end = 80.; vec2 m = vec2(1.); float wall = dot(ro, uN) - uWall, slope = dot(dir, uN); if (slope < -1e-3) end = wall / -slope;
      bool hit = false; for (int i = 0; i < 84; i++) { m = map(ro + dir * t); if (m.x < .012) { hit = true; break; } t += m.x * .86; if (t > end) break; }
      vec3 light = normalize(uUp * .62 - uRight * .42 + uEye * .6); float id = 10., tone = 1., mark = 0.; vec3 p = ro + dir * min(t, end);
      if (hit) { vec2 e = vec2(.03, -.03); vec3 n = normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); id = m.y; vec3 broad = id > 5.5 && id < 6.5 ? normalize(n + uP * sign(dot(n, uP)) * 1.1 * smoothstep(-1., 2., dot(p - uW, uF))) : n; tone = smoothstep(.0, .08, dot(broad, light) + (id < 6.5 ? .1 : -.02));
        if (id < 5.5) { int i = int(id - .5); vec4 a = uJ[i * 4], b = uJ[i * 4 + 1], c = uJ[i * 4 + 2], d = uJ[i * 4 + 3]; vec3 way = normalize(d.xyz - c.xyz), up = uNail[i], side = cross(way, up); float l = length(d.xyz - c.xyz), r = d.w, u = dot(p - c.xyz, way), v = dot(p - c.xyz, side), top = dot(n, up);
          /* the nail: a rounded plate on the back of the last bone */
          vec2 q = abs(vec2(u - l * .72, v)) - vec2(l * .27, r * .62) + .38 * r; float plate = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .38 * r; if (top > .12) { if (plate < 0.) id = 11.; mark = max(mark, stripe(plate, .09)); }
          /* folds of the skin over the joints: on the back two short ones, on the inside one right across */
          for (int k = 0; k < 2; k++) { vec4 j = k == 0 ? b : c; vec3 w0 = normalize(j.xyz - (k == 0 ? a.xyz : b.xyz)), w1 = normalize((k == 0 ? c.xyz : d.xyz) - j.xyz), w = normalize(w0 + w1), s = side; vec3 back = cross(s, w) * sign(dot(cross(s, w), up) + 1e-3); float x = dot(p - j.xyz, w), y = dot(p - j.xyz, s), f = dot(n, back), open = smoothstep(.55, .85, dot(w0, w1));
            if (i < 4 || k == 0) { if (f > .3) mark = max(mark, open * stripe(abs(x + .12 * y * y) - .17, .07) * step(abs(y), j.w * .5) * .8); if (f < -.2) mark = max(mark, stripe(x, .08) * step(abs(y), j.w * .86) * .9); } }
          if (i < 4) { float x = dot(p - a.xyz, normalize(b.xyz - a.xyz)); if (dot(n, uP) > .3) mark = max(mark, stripe(x - 1.5, .08) * .9); }
        } else if (id < 6.5) { vec3 q = p - uW; float x = dot(q, uT), y = dot(q, uF), f = dot(n, uP);
          if (f > .45 && y > .8) { float life = length(vec2(x - 3.5, y - 2.4) * vec2(1., .8)) - 3.35; mark = max(mark, stripe(life, .09) * step(y, 7.4) * step(x, 2.7)); mark = max(mark, stripe(y - 6.5 - .22 * x - .03 * x * x, .08) * step(-2.3, x) * step(x, 2.2)); mark = max(mark, stripe(y - 7.9 + .13 * (x + .6) * (x + .6) - .1 * x, .08) * step(-3.1, x) * step(x, 1.3)); }
          mark = max(mark, stripe(y - .15, .07) * step(abs(x), 1.5) * step(.4, abs(f)) * step(0., f) * .8);
        } else if (id > 7.5 && uKind < 2.5) { if (hollow(own(p)) < .14) id = 9.; else { vec3 q = own(p); float bolt = length(q.xy - vec2(uS.x * .1, -uS.y * .3)); if (q.z > uS.z - .5 && uKind < 1.5 && bolt < .75) { tone = 0.; mark = max(mark, stripe(bolt - .7, .16)); } } }
      } else { t = end; if (uPanel > .5) { vec2 c = vec2(p.z, p.y) + vec2(4.3, 7.1), g = abs(mod(c, 15.) - 7.5); mark = max(1. - smoothstep(.34, .34 + uPx, length(g)), stripe(abs(mod(c.y, 60.) - 30.), .16) * .8) * smoothstep(.15, .45, abs(dot(uEye, uN))); } float s = .3; for (int i = 0; i < 26; i++) { float h = map(p + uN * .05 - uSun * s).x; if (h < .02) { tone = 0.; break; } s += max(h, .12); if (s > 24.) break; } }
      float depth = clamp(t / 80., 0., .9999) * 255.; o = vec4(floor(depth) / 255., fract(depth), (id * 16. + floor(mark * 15.)) / 255., tone);
    }`;
  const SKIN_INK = `#version 300 es
    precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uTex; uniform vec2 uSize; uniform float uInk, uCalm; uniform vec3 uLight, uDark, uDeep;
    vec4 at(vec2 p) { return texture(uTex, p / uSize); }
    void read(vec2 p, out float d, out float id, out float mark, out float tone) { vec4 c = at(p); d = (c.r * 255. + c.g) / 255. * 80.; float b = floor(c.b * 255. + .5); id = floor(b / 16.); mark = (b - id * 16.) / 15.; tone = c.a; }
    vec3 hue(float id, float tone) { vec3 a, b; if (id < 6.5) { a = vec3(1., .863, .784); b = vec3(.957, .725, .612); } else if (id < 7.5) { a = vec3(.714, .631, 1.); b = vec3(.561, .475, .871); } else if (id < 8.5) { a = uLight; b = uDark; } else if (id < 9.5) { a = uDeep; b = uDeep * .77; } else if (id < 10.5) { a = vec3(1., .953, .878); b = vec3(.906, .812, .663); } else if (id < 11.5) { a = vec3(1., .925, .886); b = vec3(.98, .82, .745); } else { a = vec3(.831, 1., .247); b = vec3(.62, .78, .16); } return mix(b, a, tone); }
    void main() {
      vec2 p = gl_FragCoord.xy; float d, id, mark, tone; read(p, d, id, mark, tone); vec3 col = vec3(0.); float line = 0., fold = 0.;
      for (int i = 0; i < 4; i++) { float a, b, c, e; read(p + vec2(i % 2 == 0 ? -.35 : .35, i < 2 ? -.35 : .35), a, b, c, e); col += hue(b, e) * .25; fold += c * .25; }
      /* a line where what lies there changes, or where one part stands clear in front of another */
      const int N = 16; for (int i = 0; i < N; i++) { float w = float(i) / float(N) * 6.2831853, r = uInk * (i % 2 == 0 ? 1. : .62); float d2, i2, m2, t2; read(p + vec2(cos(w), sin(w)) * r, d2, i2, m2, t2); bool nail = id > 10.5 && id < 11.5; if (i2 > 10.5 && i2 < 11.5) i2 = nail || id < 5.5 ? id : 1.; float i1 = nail ? i2 : id;
        bool skin = i1 < 6.5, skin2 = i2 < 6.5, two = i1 != i2 && (!skin || !skin2 || (i1 < 5.5 && i2 < 5.5)); if (i1 > 7.5 && i1 < 9.5 && i2 > 7.5 && i2 < 9.5) two = false; if (two || (i1 < 9.5 || i2 < 9.5 || i1 > 10.5 || i2 > 10.5) && abs(d - d2) > (skin && skin2 ? (uCalm > .5 && i1 != i2 ? 1.15 : .75) : 1.3)) line += 1.; }
      line = smoothstep(.12, .42, line / float(N)); vec3 ink = vec3(.106, .075, .188); col = mix(col, id > 7.5 && id < 9.5 ? ink : vec3(.62, .33, .27), fold * .85); o = vec4(mix(col, ink, line), 1.);
    }`;
  /* one small graphics context for every window on the page; without one there is no window */
  let skinGl = null;
  function skinOf() {
    /* a phone may take the card away, from a page left in the background for one: then a new one is asked for */
    if (skinGl && skinGl.gl.isContextLost()) skinGl = null;
    if (skinGl !== null) return skinGl; const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true }); if (!gl) return (skinGl = false);
    const VERT = `#version 300 es\nin vec2 a; out vec2 vP; void main() { vP = a; gl_Position = vec4(a, 0., 1.); }`;
    const make = (frag) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const at = {}; return { p, u: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) }; };
    const look = make(SKIN_LOOK), ink = make(SKIN_INK); if (!look || !ink) return (skinGl = false);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return (skinGl = { canvas, gl, look, ink, tex, fb, w: 0, h: 0 });
  }
  const GIRTH = [0.93, 0.84, 0.74, 0.97, 0.87, 0.76, 0.93, 0.83, 0.73, 0.82, 0.73, 0.64], KINDNO = { jug: 1, pocket: 2, sloper: 3 };
  /* draws hand H on its hold h (or in the air) into a canvas. band: five points a rubber band runs through; panel: the wall shows its bolt holes; calm: no line where the thumb runs out into the palm; cam: the eye, mid: the point in the middle, tall: centimetres from top to bottom */
  function paintHand(out, H, h, { cam, mid, tall, back, wall, band = null, panel = false, calm = false, scale = 2 }) {
    const g = skinOf(); if (!g) return false; const { gl, look, ink } = g, w = Math.round(out.clientWidth * scale) || out.width, ht = Math.round(out.clientHeight * scale) || out.height; if (out.width !== w || out.height !== ht) { out.width = w; out.height = ht; }
    if (g.w !== w || g.h !== ht) { g.canvas.width = g.w = w; g.canvas.height = g.h = ht; gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, ht, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.tex, 0); }
    const v3 = (n, v) => gl.uniform3f(look.u(n), v.x, v.y, v.z), joints = new Float32Array(80); gl.useProgram(look.p); gl.viewport(0, 0, w, ht); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb);
    H.fingers.forEach((j, i) => j.forEach((p, k) => joints.set([p.x, p.y, p.z, k ? GIRTH[i * 3 + k - 1] : THICK[i][0]], (i * 4 + k) * 4))); H.thumb.forEach((p, k) => joints.set([p.x, p.y, p.z, [1.4, 1.2, 1.05, 0.95][k]], (16 + k) * 4)); gl.uniform4fv(look.u("uJ"), joints);
    v3("uW", H.W); v3("uF", H.F); v3("uP", H.P); v3("uT", H.T); v3("uArm", back); gl.uniform1f(look.u("uSg"), H.sg);
    /* the way each nail faces */
    const nails = [...H.fingers.map((j) => { const d = norm(sub(j[3], j[2])); return norm(mul(cross(d, H.T), H.sg)); }), (() => { const d = norm(sub(H.thumb[3], H.thumb[2])); return flat(add(mul(H.T, 0.62), mul(H.P, -0.78)), d); })()]; gl.uniform3fv(look.u("uNail"), new Float32Array(nails.flatMap((v) => [v.x, v.y, v.z])));
    v3("uEye", cam.C); v3("uRight", cam.R); v3("uUp", cam.U); v3("uMid", mid); v3("uSun", SUN); gl.uniform2f(look.u("uSpan"), ((tall / 2) * w) / ht, tall / 2); gl.uniform1f(look.u("uPx"), tall / ht);
    v3("uN", wall.N); gl.uniform1f(look.u("uWall"), dot(wall.at, wall.N)); gl.uniform1f(look.u("uKind"), h ? KINDNO[h.kind] || 4 : 0);
    if (h) { const m = sizes(h); v3("uC", h.c); v3("uAlong", h.along); v3("uDir", h.dir); v3("uN", h.N); gl.uniform4f(look.u("uS"), m.a, m.b, m.z, m.back || 0); gl.uniform4f(look.u("uM"), ...(h.kind === "pocket" ? [m.mid, m.ra, m.rb, 0] : [m.lip || 0, m.thick || 0, m.floor || 0, m.half || 0])); gl.uniform1fv(look.u("uRim"), new Float32Array([...Array(72)].map((_, i) => rimOf(h.kind, (i / 72) * 2 * Math.PI)))); }
    if (panel || g.panel) { g.panel = panel; gl.uniform1f(look.u("uPanel"), panel ? 1 : 0); }
    if (band || g.band) { g.band = band; gl.uniform1f(look.u("uBandOn"), band ? 1 : 0); if (band) gl.uniform3fv(look.u("uBand"), new Float32Array(band.flatMap((v) => [v.x, v.y, v.z]))); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(ink.p); if (calm || g.calm) { g.calm = calm; gl.uniform1f(ink.u("uCalm"), calm ? 1 : 0); } gl.uniform2f(ink.u("uSize"), w, ht); gl.uniform1f(ink.u("uInk"), (0.17 * ht) / tall); (TONE[h?.tone] || TONE.route).forEach((c, i) => gl.uniform3f(ink.u(["uLight", "uDark", "uDeep"][i]), ...[1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16) / 255))); gl.drawArrays(gl.TRIANGLES, 0, 3);
    out.getContext("2d").drawImage(g.canvas, 0, 0); return true;
  }
  /* ── the climbing school's cures ── what the fields mean stands in cure.js; the values of `make` are those of climb/src/run.js */
  const ABOVE = (over) => ({ over });
  /* the fall of the lesson from another height: let go at t0 with the hips at `high` and the feet at `foot`; from the touch on it is the same */
  function dropBy(t0, high, foot) {
    const d = dropOf(t0, high, 84, 40), { keys } = SCENES.fall.mat, late = (t) => (t <= DROP.at ? t0 : t - DROP.hit + d.hit), moved = Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, Array.isArray(v) ? v.map(([t, x]) => [late(t), x]) : v]));
    return { hit: d.hit, mat: { from: t0, touch: d.hit, keys: { ...moved, y: [...d.keys.slice(0, 9), ...moved.y.filter(([t]) => t > d.hit)], fy: [[t0, foot], ...moved.fy.slice(1)] } } };
  }
  /* off from half as high as in the lesson: what one practises first */
  const STEP_OFF = dropBy(1, 128, 56);
  const CURES = {
    gear: {
      /* back on the bench: the shoe comes off by the heel, and the foot has room */
      small: { ring: "R.foot", make: { dur: 4.6, tall: 118, wide: 100, eye: [6, 50, 62], moves: [], beats: [{ t: 0, show: [] }], keys: { shoe: [[0, 1], [1, 1], [2.9, 0], [4.6, 0]] },
        mat: { from: 0, till: 99, keys: { x: -98, y: 50, back: [[0, -25], [1, -25], [2.8, -36], [4.6, -28]], chin: 36, fx: -47, fy: [[0, 41], [1, 41], [2.9, 45], [4.6, 45]], toe: [[0, 0], [1, 0], [2.9, 12], [4.6, 12]], toel: 0, lag: [[0, -37], [1, -37], [2.9, -41], [4.6, -41]], lagx: 23, apart: 12, side: 0, knee: 4.6, kneel: 0.5, prop: 1, px: [[0, -72], [1, -72], [2.9, -55], [4.6, -55]], py: 60, pz: 12, pc: 4, fist: 0.62, hu: 8, hv: -40, hf: 16 } } } },
      socks: { beat: "toe", from: 7.5, to: 9.8, ring: "R.foot" },
    },
    map: {
      /* down on the ground he asks the one beside him about the blue foothold */
      mix: { ring: "hold:m2", make: { dur: 4.4, pace: null, dim: [-2, -1], start: { LH: DOWN, RH: DOWN, LF: { floor: [-84, -34] }, RF: { floor: [-84, -12] } }, moves: [{ t: 0.8, dur: 0.7, limb: "RH", to: { rel: [12, -14, 36] } }], keys: { u: -23, v: 95, out: 89, chin: [[0, 0.2], [0.8, -0.25], [4.4, -0.25]], nod: [[0, 0], [0.8, 0.3], [2, 0.3], [2.6, 1.1], [4.4, 1.1]] },
        holds: { m2: { kind: "foot", u: 46, v: 66, tone: "blue", size: 1.4, keep: 1 } }, props: [{ kind: "person", body: { x: -96, y: 95, side: -96, fx: -86, apart: 11, hu: 9, hv: -50, hf: 2, chin: 4 }, yaw: -100 }, { kind: "ask", from: 1.2, tone: "blue" }], marks: [], beats: [{ t: 0, show: ["marks"] }] } },
      sit: { make: { dur: 4.2, eye: [2, 98, 44], pace: null, dim: [-2, -1], start: { LH: "h3", RH: "h4", LF: "s", RF: "r" }, moves: [{ t: 1, dur: 0.9, limb: "RF", to: "y", arc: 10 }], keys: { u: [[0, 4], [1, -4], [2.4, 6], [4.2, 6]], v: [[0, 146], [1, 146], [2.6, 158], [4.2, 158]], out: 28, chin: 0.3, nod: 0 }, marks: [],
        props: [{ kind: "zone", from: -1, x: [-190, -4], z: [-82, 84] }, { kind: "person", body: { x: -258, y: 95, side: 172, fx: -248, apart: 11, hu: 9, hv: -50, hf: 2, chin: -14 }, yaw: 16 }, { kind: "bottle", at: [-250, 200] }], beats: [{ t: 0, show: ["marks"] }] } },
    },
    fall: {
      back: { beat: "roll", from: DROP.hit + 0.14, to: DROP.hit + 0.98, ring: "hands" },
      stiff: { to: STEP_OFF.hit + 0.2, ring: "knees", make: { dur: STEP_OFF.hit + 0.5, eye: [[0, 0, 140, 50], [1, 0, 136, 52], [1.35, 0, 96, 66], [2, 0, 92, 70]], holds: { a: { kind: "jug", u: -18, v: 214 }, b: { kind: "jug", u: 20, v: 210 }, c: { kind: "foot", u: -20, v: 62 }, d: { kind: "foot", u: 20, v: 58 } }, pace: [[0, 1], [0.8, 1], [1.05, 0.25], [STEP_OFF.hit + 0.5, 0.25]], keys: { v: 128, out: [[0, 34], [1, 40], [6, 40]] }, mat: STEP_OFF.mat, beats: [{ t: 0, show: [] }] } },
    },
    warmup: {
      /* the counting goes on to a hundred on the easy wall; only then it leans over */
      cold: { ring: ["read"], make: { dur: 5.4, tilt: 0, lapse: [0, 4.4], pace: null, eye: [0, 140, 34], start: { LH: "l0", RH: "r0", LF: "f0", RF: "g0" }, moves: ladder(0.1, 0.55, [1, 1, -1]).moves.filter((m) => m.t + m.dur < 5.3), keys: { u: ladder(0.1, 0.55, [1, 1, -1]).u, v: ladder(0.1, 0.55, [1, 1, -1]).v.map(([t, h]) => [t, 98 + h]), out: 32, frog: 0.6, lean: 0, shake: 0, chin: 0.3, count: [[0, 34], [4.4, 100], [5.4, 100]] }, beats: [{ t: 0, show: [] }] } },
      stretch: { beat: "easy", from: 12.6, to: 16.6, ring: "hands" },
    },
    toes: {
      arch: { beat: "place", from: 0.9, to: 3.9, ring: [[0, "hold:x"], [2.6, "R.foot"]] },
      scrape: { beat: "place", from: 1.6, to: 5, ring: "R.foot" },
    },
    arms: {
      /* from the bent arms of the mistake down onto long ones, and then the eyes go up */
      pull: { ring: [[0, "elbows"], [2.6, "head"]], make: { dur: 4.6, notes: [], moves: [], keys: { bend: [[0, 100], [0.4, 100], [2, 0], [4.6, 0]], armL: 0, v: [[0, 98], [4.6, 98]], out: [[0, 26], [2, 27], [4.6, 27]], frog: 1, shrug: 2, chin: [[0, 0.1], [2.2, 0.1], [3.2, 0.5], [4.6, 0.5]], nod: [[0, 0], [2.4, 0], [3.4, 0.25], [4.6, 0.25]] }, beats: [{ t: 0, show: ["lever"] }] } },
      slack: { beat: "shoulder", from: 3.9, to: 5.4, ring: "shoulders", rate: 0.7 },
    },
    hips: {
      stick: { beat: "back", from: 8.4, to: 11.4, ring: "pel" },
      knees: { beat: "in", from: 2.2, to: 6.5, ring: [[0, "knees"], [4.6, "pel"]] },
    },
    stand: {
      hand: { beat: "reach", from: 1.2, to: 9, rate: 1.6, ring: [[0, "R.foot"], [2.7, "pel"], [5.2, "R.knee"], [7.7, "R.hand"]] },
      early: { beat: "shift", from: 3, to: 7.5, ring: [[0, "pel"], [5.1, "L.foot"]] },
    },
    edges: {
      crimp: { beat: "open", from: 2.5, to: 5.2, ring: "R.hand" },
      squeeze: { ring: "hands", make: { dur: 3.8, start: { LH: { hold: "a", grip: "clench" }, RH: { hold: "b", grip: "clench" } }, moves: [{ t: 0.6, dur: 1.3, limb: "RH", to: { hold: "b", grip: "jug" } }, { t: 0.7, dur: 1.3, limb: "LH", to: { hold: "a", grip: "jug" } }], keys: { u: 0, v: [[0, 121], [0.6, 121], [2.4, 94], [3.8, 94]], out: 26, shrug: [[0, 9], [0.6, 9], [2.4, 3], [3.8, 3]], chin: 0.1, nod: 0 }, beats: [{ t: 0, hands: 1, show: ["force", "pulley"] }] } },
    },
    slopers: {
      tips: { beat: "wrap", from: 0.6, to: 2.5, ring: "R.hand" },
      stand: { beat: "load", from: 5, to: 8.7, ring: "pel" },
    },
    direction: {
      below: { beat: "side", from: 4.4, to: 7.4, ring: ["pel", "R.elbow"] },
      low: { beat: "under", from: 14.4, to: 18.9, rate: 1.2, ring: [[0, "feet"], [17, "R.hand"]] },
    },
    route: {
      nofeet: { beat: "feet", from: 4.5, to: 6.05, rate: 0.6, ring: [[0, "hold:p"], [5.05, "hold:q"], [5.4, "hold:r"], [5.75, "hold:s"]] },
      /* of the whole line only three numbers stay */
      forget: { ring: "hold:h4", make: { dur: 3.6, pace: null, marks: [...HAND_MARKS(0).slice(0, 2).map((m) => ({ ...m, till: 0.9 })), ...HAND_MARKS(0).slice(2), { hold: "h4", from: 0.9, kind: "hard", at: [0, -22] }], moves: [{ t: 0.9, dur: 0.6, limb: "RH", to: POINT }], beats: [{ t: 0, show: ["marks"] }] } },
    },
    shake: {
      bent: { beat: "drop", from: 2, to: 4.9, ring: [[0, "R.elbow"], [3.9, "L.hand"]] },
      /* from the small holds on to the big ones above, and the arm goes down there */
      poor: { ring: [[0, "hold:n"], [2.9, "L.hand"]], make: { dur: 6.4, holds: { a: { kind: "edge", u: -19, v: 192 }, b: { kind: "edge", u: 19, v: 196 }, n: { kind: "jug", u: -14, v: 226, size: 1.3 }, o: { kind: "jug", u: 22, v: 228, size: 1.3 }, c: { kind: "foot", u: -24, v: 44 }, d: { kind: "foot", u: 26, v: 46 }, e: null }, start: { LH: "a", RH: "b", LF: "c", RF: "d" }, moves: [{ t: 0.4, dur: 0.7, limb: "LH", to: "n", arc: 12 }, { t: 1.4, dur: 0.7, limb: "RH", to: "o", arc: 12 }, { t: 3.4, dur: 0.8, limb: "LH", to: DOWN, arc: 14 }],
        keys: { u: [[0, 0], [1.2, 0], [3.2, 12], [6.4, 13]], v: [[0, 104], [0.4, 110], [1.3, 120], [2.2, 122], [3.4, 112], [6.4, 112]], out: 27, shake: [[0, 0], [4.4, 0], [4.7, 1], [6, 1], [6.4, 0]], chin: [[0, 0.3], [2, 0.3], [3.4, 0.1], [6.4, 0.1]], nod: 0 }, beats: [{ t: 0, show: ["force", "mass"] }] } },
    },
    door: {
      limp: { beat: "reach", from: 6.6, to: 10.6, ring: "L.foot" },
      wrongway: { beat: "flag", from: 6.2, to: 8.2, ring: "L.foot" },
    },
    turnin: {
      shoulders: { beat: "turn", from: 4.9, to: 7, ring: "R.hip" },
      wrongside: { beat: "reach", from: 5, to: 9.2, ring: [[0, "R.hip"], [7.2, "R.hand"]] },
    },
    high: {
      knee: { beat: "rock", from: 3.2, to: 7, ring: "R.knee" },
      haul: { beat: "stand", from: 7.2, to: 11.8, rate: 1.1, ring: [[0, "L.foot"], [9.4, "pel"]] },
    },
    steep: {
      sag: { beat: "brace", from: 8.8, to: 11.3, ring: "feet" },
      /* down from the bent arms onto long ones, the feet and the middle hold on */
      arms: { ring: [[0, "elbows"], [2.6, ["feet", "pel"]]], make: { dur: 4.4, tilt: 18, start: { LH: "a", RH: "b" }, moves: [], keys: { u: 0, v: [[0, 142], [0.5, 142], [2.6, 95], [4.4, 94]], out: [[0, 24], [2.6, 32], [4.4, 32]], twist: 0, shrug: [[0, 8], [2.4, 3], [4.4, 3]], chin: 0.1 }, beats: [{ t: 0, show: ["force", "mass"] }] } },
    },
    hooks: {
      lazy: { beat: "reach", from: 3, to: 8.8, rate: 1.3, ring: [[0, "R.foot"], [7, "R.hand"]] },
      twist: { beat: "pull", from: 2.4, to: 5.2, ring: ["R.knee", "R.foot"] },
    },
    lock: {
      /* the same two high footholds: now the legs do it, and the arms stay long */
      stand: { ring: [[0, "L.foot"], [1.4, "knees"]], make: { dur: 5.4, notes: [], start: { LF: "c", RF: "k" }, holds: { k: { kind: "foot", u: 24, v: 78, size: 1.4 }, e: { kind: "foot", u: -28, v: 80, size: 1.4 } }, moves: [{ t: 0.3, dur: 0.8, limb: "LF", to: "e", arc: 10 }, { t: 3.6, dur: 0.9, limb: "LH", to: "g", arc: 14 }], keys: { bend: null, armR: null, u: [[0, 0], [1.4, 0], [3.4, -5], [5.4, -5]], v: [[0, 110], [1.4, 112], [3.3, 165], [5.4, 166]], out: [[0, 36], [1.4, 36], [3.3, 20], [5.4, 20]], frog: [[0, 0.7], [1.4, 0.7], [3.3, 0.2], [5.4, 0.2]], shrug: 4, lean: 0, chin: 0.35, nod: 0 }, tie: {}, beats: [{ t: 0, show: ["force"] }] } },
      wing: { beat: "hold", from: 3.2, to: 6.7, ring: "R.elbow" },
    },
    deadpoint: {
      arms: { beat: "drive", from: 1.6, to: POP.top + 0.1, ring: [[0, "knees"], [POP.top - 0.18, "R.hand"]] },
      late: { beat: "catch", from: 2.35, to: POP.top + 0.12, ring: "R.hand" },
    },
    mantle: {
      lowfeet: { beat: "turn", from: 0.6, to: 7.2, rate: 1.6, ring: [[0, "feet"], [5.4, "R.hand"]] },
      leanback: { beat: "press", from: 7.4, to: 10.6, ring: "shoulders" },
    },
    recovery: {
      daily: { beat: "plan", from: 16.2, to: 19.4, make: { plate: { ...SCENES.recovery.plate, ring: "climb" } } },
      /* pain, so rest; less, still rest; gone: climb again */
      pain: { make: { dur: 5, handSay: null, plate: { ring: "rest", hours: 0, week: 0, each: 0.5, days: ["rest hurt3", "rest hurt2", "rest hurt1", "rest", "climb", "rest", "climb"], said: "weekGood" }, beats: [{ t: 0, show: [] }] } },
    },
    board: {
      /* no board: an easy wall, and the year is full */
      early: { make: { dur: 5, wall: 0, read: null, eye: [-20, 144, 40], tall: 262, holds: { ...RUNGS, l: null, r: null }, props: [{ kind: "cards", from: 1.4, every: 1, at: [-172, 236], gap: 23, list: ["gateYear"] }], start: { LH: "l0", RH: "r0", LF: "f0", RF: "g0" }, moves: ladder(0.2, 0.55, [1, -1]).moves, keys: { u: ladder(0.2, 0.55, [1, -1]).u, v: ladder(0.2, 0.55, [1, -1]).v.map(([t, h]) => [t, 98 + h]), out: 30, frog: 0.6, chin: 0.3, shrug: 4 }, beats: [{ t: 0, show: ["force"] }] } },
      failure: { beat: "stop", from: 13.6, to: 17.3, ring: [[0, "hands"], [16.3, "feet"]], make: { beats: [{ t: 0, hands: 1, show: ["force", "pulley"] }] } },
    },
    dyno: {
      /* the push alone, on the spot: the hands never let go */
      arms: { ring: [[0, "knees"], [3.4, "hands"]], make: { dur: 4.6, fly: null, trail: [0.4, 1.5], read: null, moves: [], pace: null, keys: { u: [[0, -28], [4.6, -28]], v: [[0, 70], [0.5, 66], [1.3, 130], [1.7, 130], [2.4, 66], [2.7, 66], [3.5, 133], [4.6, 133]], out: [[0, 40], [0.5, 42], [1.3, 24], [1.7, 24], [2.4, 42], [2.7, 42], [3.5, 24], [4.6, 24]], toes: [[0, 0], [0.6, 0], [1.3, 30], [1.7, 30], [2.4, 0], [2.7, 0], [3.5, 32], [4.6, 32]], armL: null, armR: null, chin: 0.25 }, beats: [{ t: 0, show: ["path", "mass"] }] } },
      short: { beat: "catch", from: 2.3, to: 3.25, ring: ["hold:z"] },
    },
  };
  /* ── the cure of a mistake, as a picture ──
     CURES (cures/<course>.js) has one for every mistake: {scene: {mistake: {…}}}. Seconds are those of the lesson done right.
       beat       the step of the lesson that shows it      scene   another lesson of the course, when the words send one there
       from, to   the stretch that is played, to end where the difference is plainest; left out: from the step to its own best moment
       ring       what the words speak of: names of places, "L.hand", "pel", "hands", "hold:x", "nose" (of the board), …, or keys [[second, names], …]
                  when it goes from one to the next
       sign       one of the signs of tale.js beside the ring, for what a ring cannot say
       rate       played this much faster or slower, for a stretch that is long or short
       make       values of the scene put otherwise: with a `dur` of its own it is a short picture drawn for this cure, played whole
       size       how much of the scene is seen, when it is not what the mistake shows
     A lesson that tells the same mistake with another cure asks for it by its name (the page's "cures", {mistake: name}). */
  const LIMB_ENDS = { hands: ["L.hand", "R.hand"], feet: ["L.foot", "R.foot"], knees: ["L.knee", "R.knee"], elbows: ["L.elbow", "R.elbow"], shoulders: ["L.sh", "R.sh"], forearms: ["L.fore", "R.fore"] };
  const RING_WIDE = { hand: 11, foot: 12, knee: 13, elbow: 11, sh: 11, hip: 14, head: 15, pel: 19, chest: 17, mass: 12, shin: 12, cuff: 12 };
  /* a place on the body or on the wall: [where, how wide a ring goes round it] */
  function placeOf(S, name) {
    if (name.startsWith("hold:")) { const h = S.holds[name.slice(5)]; return [h.c, Math.max(h.k.w, h.k.d) * h.big * 0.5 + 5]; }
    if (name === "nose" || name === "tail") return [S.b.at((name === "nose" ? 1 : -1) * (BOARD.half - 4), 0), 13];
    if (name === "toeedge" || name === "heeledge") return [S.b.at(0, (name === "toeedge" ? 1 : -1) * BOARD.waist), 11];
    const { P } = S, [side, joint] = name.includes(".") ? name.split(".") : [null, name], limb = side && P[side], r = RING_WIDE[joint];
    if (joint === "hand") return [limb.H ? mitt(limb.H) : limb.hand, r]; if (joint === "foot") return [lv(limb.ankle, limb.toe, 0.62), r]; if (joint === "fore") return [lv(limb.elbow, limb.hand, 0.45), 13]; if (joint === "chest") return [lv(P.sc, P.pel, 0.3), r]; if (joint === "shin") return [lv(limb.ankle, limb.knee, 0.8), r]; if (joint === "cuff") return [lv(limb.ankle, limb.knee, 0.38), r];
    return [limb ? limb[joint] : P[joint], r];
  }
  const ringAt = (ring, t) => { const now = !ring ? [] : !Array.isArray(ring) ? [ring] : Array.isArray(ring[0]) ? [ring.filter((k) => k[0] <= t + 1e-6).pop()?.[1] || []].flat() : ring; return now.flatMap((n) => LIMB_ENDS[n] || [n]).filter((n) => n !== "read"); };
  /* the ring round it; two that would lie over each other are one. k: how thick, for a picture from close by */
  function ringSvg(cam, S, names, k = 1, col = LIME, wide = 1) {
    const all = []; for (const n of names) { const [v, r] = placeOf(S, n), [x, y] = cam.p(v), by = all.find((c) => Math.hypot(c.x - x, c.y - y) < 0.8 * Math.max(c.r, r)); if (by) { const d = Math.hypot(by.x - x, by.y - y) / 2; by.x = (by.x + x) / 2; by.y = (by.y + y) / 2; by.r = Math.max(by.r, r) + d; } else all.push({ x, y, r }); }
    return `<g class="cure-ring">${all.map(({ x, y, r }) => [[INK, 7.4], ["#fff", 5], [col, 3.4]].map(([c, w]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * wide)}" fill="none" stroke="${c}" stroke-width="${f1(w * k)}"/>`).join("")).join("")}</g>`;
  }
  /* ── when a mistake has been seen ── worked out from the run: the last moment anybody or the board moves faster than a hair,
     HAIR centimetres in a second as one sees it; null when it goes on to the end */
  const HAIR = 5, paceOf = (run, t) => (run.pace ? run.pace(t) : 1), lastsOf = (run, a, z) => (run.pace ? [...Array(40)].reduce((s, _, k) => s + (z - a) / 40 / run.pace(lerp(a, z, (k + 0.5) / 40)), 0) : z - a);
  const pointsAt = (run, t) => { const { P, b } = run.at(t); return [P.head, P.pel, P.sc, ...["L", "R"].flatMap((k) => [P[k].hand, P[k].elbow, P[k].knee, P[k].ankle]), ...(b ? [b.at(BOARD.half, 0), b.at(-BOARD.half, 0)] : [])]; };
  const farOf = (a, b, by = V(0, 0, 0)) => Math.max(...a.map((v, i) => len(sub(sub(v, b[i]), by))));
  function restOf(run) {
    const step = 0.04, flat = run.x.plate, look = (t) => (flat ? plateSvg(run, t, {}).svg : pointsAt(run, t)); let t = run.T, now = look(t);
    while (t > step) { const w = look(t - step); if (flat ? w !== now : farOf(w, now) * paceOf(run, t - step / 2) > HAIR * step) break; t -= step; now = w; }
    return t > run.T - 0.1 ? null : t <= step ? 0 : run.loop ? null : t;
  }
  /* a mistake that goes round and round has shown itself a second after it is three quarters as far from the right way as it ever gets */
  function shownBy(run, right, from) {
    const step = 0.2, off = [...Array(Math.ceil((run.T - from) / step))].map((_, i) => { const t = from + i * step, a = pointsAt(run, t), b = pointsAt(right, t); return farOf(a, b, sub(a[1], b[1])); }), most = Math.max(...off);
    return Math.min(run.T, from + 6, from + off.findIndex((d) => d >= 0.75 * most) * step + 1);
  }
  /* how a mistake is told; read: how many seconds its words take. They count from `still` on, while the run goes on up to `cap`; from
     the first moment for one that never comes to rest. With a `still` of its own it waits there and then plays on until it rests (halts).
       moves, stands   seconds until then, and seconds after it      to   where it has to be before its cure comes */
  function slipTime(run, m, right, read) {
    const from = m.begin || 0, rest = restOf(run), { T, loop } = run;
    if (m.still != null) { const to = Math.min(T, (rest ?? T) + 0.4 * paceOf(run, rest ?? T)); return { from, still: m.still, to, cap: to, halts: true, moves: lastsOf(run, from, to), stands: read }; }
    if (rest != null) { const still = Math.max(from, rest); return { from, still, to: still, cap: loop ? Infinity : T, moves: lastsOf(run, from, still), stands: read }; }
    const to = loop ? shownBy(run, right(), from) : T; return { from, still: from, to, cap: loop ? Infinity : T, moves: 0, stands: Math.max(read, lastsOf(run, from, to) + (loop ? 0 : 0.5)) };
  }
  /* how it is told: played at an easy pace, `step` seconds at least, while its words are read, and then held, for `hold` seconds at
     least. long: how many seconds the stretch takes by the lesson's own clock; read: how many its words take */
  function cureTime(c, long, read, step, hold) { const rate = c.rate * Math.min(1, long / step), moves = long / rate; return { rate, moves, stands: Math.max(hold, read + 0.5 - moves) }; }
  /* → {run, from, to, long: seconds of the lesson it takes, rate, ring, own: drawn for this cure}, or null */
  function cureOf(id, wrong, name = null) {
    const all = CURES[id] || {}, c = all[name ? `${wrong}@${name}` : wrong]; if (!c) return null;
    const m = SCENES[id].mistakes[wrong], scene = SCENES[c.scene || id], own = !!c.make?.dur, bs = scene.beats || [], i = bs.findIndex((b) => b.id === c.beat), step = bs[i];
    /* from where the mistake is seen in its last picture, and as large */
    const last = (v) => (Array.isArray(v) ? v[v.length - 1][1] : v), seen = Object.fromEntries(["tall", "wide", "cam", "sway", "rise"].filter((k) => m[k] != null).map((k) => [k, k === "sway" || k === "rise" ? last(m[k]) : m[k]]));
    const x = { ...seen, ...c.make, ...(c.size && { tall: c.size }) }, tall = x.tall ?? scene.tall, thin = Math.min(1, (typeof tall === "number" ? tall : 262) / 230);
    const over = (cam, S) => { const names = ringAt(c.ring, S.u ?? S.t); return (c.sign ? signSvg(cam, S, run, c.sign, 1, thin, false) : "") + (names.length ? ringSvg(cam, S, names, thin) : ""); }, run = makeRun(scene, { ...x, ...ABOVE(over, x.props ?? scene.props) });
    const from = c.from ?? (own ? 0 : step.t), to = c.to ?? (own ? run.T : step.still ?? lerp(step.t, bs[i + 1]?.t ?? run.T, 0.55));
    return { run, from, to, rate: c.rate || 1, ring: c.ring, own, beat: c.beat || null };
  }
  /* ── the climbing school's whys ── what the fields mean stands in tale.js; the lessons go by their ids on the site */
  const WHYS = {
    "ground-gear": [
      { scene: "gear", from: 0.4, to: 2.2, signs: [{ ring: "R.foot" }] },
      { mistake: "small", scene: "gear", from: 0.6, to: 3.4, bad: 1, signs: [{ ring: "R.foot", at: 2.4 }] },
      { scene: "gear", from: 5.6, to: 7.2, good: 1, signs: [{ ring: "feet" }] },
      { to: 9.4, good: 1, signs: [{ ring: "R.foot", at: 8.8 }] },
      { from: 16.9, to: 19.8, rate: 1.4, good: 1, hands: "L", signs: [{ ring: "L.hand" }] },
    ],
    "ground-map": [
      { scene: "map", from: 0.4, to: 2.4 },
      { scene: "map", mistake: "mix", from: 0.7, to: 3.6, rate: 1.2, bad: 1, show: ["marks"] },
      { scene: "map", from: 3, to: 5, good: 1 },
      { from: 5.9, to: 9.9, rate: 1.6, good: 1, show: ["marks"] },
      { from: 13.4, to: 18.3, rate: 1.6, good: 1, show: ["marks"] },
    ],
    "ground-down": [
      { scene: "down", from: 0.4, to: 2, signs: [{ arrow: "pel", to: "down", long: 60, skip: 20 }] },
      { scene: "fall", mistake: "stiff", from: 1.2, to: 2.3, rate: 2, bad: 1, signs: [{ ring: "knees", at: 2.03 }] },
      { scene: "fall", mistake: "back", from: 1.7, to: 2.6, rate: 2.4, bad: 1, signs: [{ ring: "hands", at: 2.35 }] },
      { scene: "down", from: 2.9, to: 6.4, rate: 1.5, good: 1, signs: [{ arrow: "feet", to: "down", long: 34, skip: 10 }] },
      { scene: "fall", from: 1.6, to: 3, rate: 2.6, good: 1 },
    ],
    "ground-warmup": [
      { scene: "warmup", mistake: "cold", from: 0, to: 1.5, signs: [{ ring: "hold:e3" }] },
      { to: 3, bad: 1, near: ["R.hand", 170], signs: [{ ring: "R.hand", at: 2.4 }] },
      { scene: "warmup", from: 0.6, to: 2.55, good: 1 },
      { from: 5.8, to: 9, rate: 1.4, good: 1, signs: [{ ring: "shoulders" }, { ring: "pel", at: 8 }] },
      { from: 13.4, to: 16, rate: 1.5, good: 1, signs: [{ arrow: "head", to: "up", long: 40 }] },
    ],
    "feet-toes": [
      { scene: "toes", from: 0, to: 0.9, signs: [{ ring: "hold:x" }] },
      { scene: "toes", mistake: "arch", from: 0.3, to: 1.7, bad: 1, signs: [{ ring: "R.foot", at: 1.3 }] },
      { to: 4.7, rate: 1.4, bad: 1, signs: [{ ring: "pel", at: 3.2 }] },
      { scene: "toes", from: 2.5, to: 4.4, good: 1, signs: [{ ring: "R.foot", at: 3.7 }] },
      { from: 5.6, to: 7.1, good: 1, near: [["pel", "R.foot"], 150], signs: [{ ring: ["pel", "R.foot"] }] },
    ],
    "feet-arms": [
      { scene: "arms", mistake: "pull", from: 0.6, to: 2, signs: [{ ring: "hold:e" }] },
      { to: 4.4, bad: 1, signs: [{ ring: "elbows" }] },
      { scene: "arms", from: 1.4, to: 3.4, good: 1, signs: [{ arrow: "pel", to: "down", long: 40, skip: 20 }] },
      { from: 3.9, to: 5.4, good: 1, signs: [{ ring: "elbows" }] },
    ],
    "feet-hips": [
      { scene: "hips", mistake: "stick", from: 0, to: 0.9, signs: [{ ring: "hands" }] },
      { to: 3.1, bad: 1, signs: [{ arrow: "pel", to: "out", long: 34, skip: 20, at: 2.2 }] },
      { scene: "hips", from: 2.2, to: 3.8, good: 1, signs: [{ ring: "knees" }] },
      { from: 4.4, to: 6.2, good: 1, signs: [{ arrow: "pel", to: "in", into: 1, long: 40, skip: 18 }] },
    ],
    "feet-stand": [
      { scene: "stand", mistake: "hand", from: 0, to: 1, signs: [{ ring: "hold:g" }] },
      { to: 4.6, rate: 1.3, bad: 1, signs: [{ ring: "feet", at: 3.4 }] },
      { scene: "stand", from: 0.8, to: 2.6, good: 1, signs: [{ ring: "hold:e" }] },
      { to: 5, good: 1, signs: [{ way: "pel", since: 2.6 }, { ring: "R.foot" }] },
      { to: 8.7, rate: 1.4, good: 1, signs: [{ way: "pel", since: 5.2 }] },
    ],
    "holds-edges": [
      { scene: "edges", mistake: "crimp", from: 0.2, to: 1.7, hands: "R", signs: [{ ring: "hold:x" }] },
      { to: 3.4, bad: 1, hands: "R", signs: [{ ring: "R.hand", at: 2.7 }] },
      { scene: "edges", from: 2.7, to: 4.9, good: 1, hands: "R", signs: [{ ring: "R.hand", at: 3.8 }] },
      { to: 7, good: 1, hands: "R", signs: [{ ring: "R.hand" }] },
      { from: 11.2, to: 13, good: 1, hands: "R" },
    ],
    "holds-slopers": [
      { scene: "slopers", from: 0, to: 0.5, near: [["head", "hold:x"], 180], signs: [{ ring: "hold:x" }] },
      { scene: "slopers", mistake: "tips", from: 0.6, to: 3.2, bad: 1, hands: "R", signs: [{ ring: "R.hand" }] },
      { scene: "slopers", from: 0.6, to: 2.4, good: 1, hands: "R", signs: [{ ring: "R.hand", at: 1.4 }] },
      { to: 4.6, good: 1, signs: [{ arrow: "pel", to: "down", long: 40, skip: 20 }] },
    ],
    "holds-direction": [
      { scene: "direction", mistake: "below", from: 0, to: 0.9, show: ["open"], signs: [{ ring: "hold:x" }] },
      { to: 2.4, bad: 1, show: ["open"], signs: [{ arrow: "hold:x", to: "down", long: 40 }] },
      { scene: "direction", from: 4.4, to: 5.9, good: 1, show: ["open"], signs: [{ ring: "hold:x" }] },
      { to: 7.6, good: 1, show: ["open"], signs: [{ arrow: "R.hand", to: "left", long: 40 }] },
    ],
    "holds-route": [
      { scene: "route", mistake: "forget", from: 0, to: 1.8, show: ["marks"] },
      { to: 5.4, rate: 1.3, bad: 1, signs: [{ ring: "forearms", at: 3 }] },
      { scene: "route", from: 0, to: 1.8, good: 1, show: ["marks"] },
      { to: 5.9, rate: 1.7, good: 1, show: ["marks"] },
      { to: 7.6, good: 1, show: ["marks"] },
    ],
    "holds-shake": [
      { scene: "shake", from: 0.2, to: 1.8, signs: [{ ring: "forearms" }] },
      { to: 3.8, signs: [{ ring: "hands", bad: 1, at: 2.8 }] },
      { to: 6.4, good: 1, signs: [{ ring: "L.hand", at: 4.7 }] },
      { from: 9.3, to: 11.8, good: 1, signs: [{ ring: "R.hand", at: 10.3 }] },
    ],
    "balance-door": [
      { scene: "door", from: 0, to: 1.4, near: [["pel", "hold:e"], 270], signs: [{ ring: "hold:e" }] },
      { to: 2.4, bad: 1, signs: [{ line: ["R.hand", "R.foot"] }] },
      { to: 4.2, bad: 1, signs: [{ line: ["R.hand", "R.foot"] }, { turn: "pel", about: "R.foot", axis: "hinge", by: 58, start: -58, wide: 2, at: 2.8 }] },
      { from: 6.2, to: 7.9, good: 1, signs: [{ way: "L.foot", since: 6.4 }] },
      { from: 8.2, to: 10.3, good: 1, show: ["mass"], signs: [{ ring: "mass" }] },
    ],
    "balance-turn": [
      { scene: "turnin", from: 0.5, to: 2.4, near: [["head", "hold:g"], 230], signs: [{ gap: ["R.hand", "hold:g"], bad: 1, at: 1.9 }] },
      { scene: "turnin", mistake: "shoulders", from: 0.4, to: 3.2, rate: 1.2, bad: 1, signs: [{ ring: "pel", at: 1.4 }] },
      { scene: "turnin", from: 4.6, to: 6.6, good: 1, signs: [{ ring: "R.hip" }] },
      { to: 8.5, good: 1, signs: [{ ring: "R.hand", at: 8.1 }] },
    ],
    "balance-high": [
      { scene: "high", from: 0.6, to: 2.4, signs: [{ ring: "hold:h" }] },
      { scene: "high", mistake: "haul", from: 0.6, to: 3.6, rate: 1.2, bad: 1, signs: [{ ring: "elbows", at: 1.6 }] },
      { scene: "high", from: 3, to: 5, good: 1, signs: [{ ring: "R.knee", at: 3.8 }] },
      { to: 7, good: 1, signs: [{ way: "pel", since: 5.1 }, { ring: "R.foot" }] },
      { from: 9, to: 11.6, rate: 1.2, good: 1, signs: [{ way: "pel", since: 9 }] },
    ],
    "steep-angle": [
      { scene: "steep", from: 3.4, to: 5.6, signs: [{ ring: "pel" }] },
      { to: 8.6, rate: 1.2, bad: 1, signs: [{ arrow: "pel", to: "down", long: 40, skip: 20, at: 7 }] },
      { scene: "steep", mistake: "sag", from: 1.8, to: 4, bad: 1, signs: [{ ring: "feet", at: 2.7 }] },
      { scene: "steep", from: 9, to: 11.2, good: 1, signs: [{ ring: "pel", at: 9.6 }, { arrow: "feet", to: "in", into: 1, long: 26, skip: 10, at: 10.4 }] },
    ],
    "steep-hooks": [
      { scene: "hooks", from: 0, to: 0.7, signs: [{ ring: "feet" }] },
      { scene: "hooks", mistake: "lazy", from: 1.8, to: 4, bad: 1, signs: [{ arrow: "pel", to: "out", long: 70, skip: 20, at: 3.2 }] },
      { scene: "hooks", from: 0.8, to: 2.7, good: 1, signs: [{ ring: "R.foot", at: 2.2 }] },
      { from: 3, to: 4.9, good: 1, signs: [{ arrow: "R.foot", to: "pel", short: 22 }] },
      { from: 7.1, to: 9, good: 1, signs: [{ ring: "R.hand", at: 8.4 }] },
    ],
    "steep-lock": [
      { scene: "lock", from: 0.8, to: 2.6, signs: [{ ring: "hold:g" }] },
      { scene: "lock", mistake: "wing", from: 0.8, to: 4, rate: 1.2, bad: 1, signs: [{ ring: "R.elbow", at: 2.4 }] },
      { scene: "lock", from: 3.1, to: 5.3, good: 1, signs: [{ ring: "R.elbow", at: 4.6 }] },
      { to: 8.2, rate: 1.1, good: 1, signs: [{ ring: "L.hand", at: 7.8 }] },
    ],
    "top-deadpoint": [
      { scene: "deadpoint", mistake: "arms", from: 0, to: 0.9, near: [["head", "hold:g"], 215], signs: [{ ring: "hold:g" }] },
      { to: 2.3, bad: 1, rate: 0.7, near: [["R.hand", "hold:g"], 150], signs: [{ gap: ["R.hand", "hold:g"], at: 2.2 }] },
      { scene: "deadpoint", mistake: "late", from: 1.8, to: 3.5, rate: 2, bad: 1, signs: [{ arrow: "pel", to: "down", at: 3.2 }] },
      { scene: "deadpoint", from: 1.2, to: 2.55, rate: 1.2, good: 1, signs: [{ arrow: "pel", to: "up", at: 2.4, skip: 20 }] },
      { to: 2.95, rate: 1.3, good: 1, near: [["head", "R.hand"], 215], signs: [{ ring: "R.hand", at: 2.85 }] },
    ],
    "top-dyno": [
      { scene: "dyno", from: 0, to: 1.4, signs: [{ ring: "hold:z" }] },
      { scene: "dyno", mistake: "arms", from: 1.6, to: 3.3, rate: 2.6, bad: 1, signs: [{ ring: "elbows" }] },
      { scene: "dyno", from: 1.4, to: 2.6, rate: 1.2, good: 1, signs: [{ ring: "knees" }] },
      { to: 3.1, rate: 1.7, good: 1, signs: [{ way: "pel", since: 2.5 }] },
      { to: 3.5, good: 1, signs: [{ ring: "hands", at: 3.35 }] },
    ],
    "top-mantle": [
      { scene: "mantle", mistake: "lowfeet", from: 0, to: 1.6, signs: [{ ring: "hands" }] },
      { to: 4.6, rate: 1.3, bad: 1, signs: [{ ring: "feet", at: 2.8 }] },
      { scene: "mantle", from: 0.7, to: 3, rate: 1.1, good: 1, signs: [{ ring: "feet" }] },
      { from: 5.4, to: 9, rate: 1.7, good: 1, signs: [{ arrow: "hands", to: "down", long: 34, skip: 14 }] },
      { from: 11.6, to: 17, rate: 2.6, good: 1 },
    ],
    "top-recovery": [
      { scene: "recovery", from: 0.8, to: 2.6 },
      { scene: "recovery", mistake: "pain", from: 0, to: 3.8, rate: 1.7, bad: 1 },
      { scene: "recovery", from: 3.8, to: 6.4, rate: 1.4 },
      { from: 10.9, to: 15.4, rate: 1.9, good: 1, hands: 1 },
      { from: 16, to: 19.4, rate: 1.5, good: 1 },
    ],
    "top-fingerboard": [
      { scene: "board", mistake: "early", from: 0, to: 1.3, signs: [{ ring: ["hold:l2", "hold:r2"] }] },
      { to: 3.6, bad: 1, signs: [{ ring: "hands" }] },
      { scene: "board", from: 0.6, to: 5, rate: 2, good: 1 },
      { scene: "board", make: CURES.board.early.make, from: 0.4, to: 3, rate: 1.4, good: 1 },
      { scene: "board", from: 10.6, to: 13.4, rate: 1.2, good: 1, signs: [{ ring: "hands" }] },
    ],
  };
  /* ── why a lesson is there, told in the picture ──
     WHYS (whys/<course>.js) has a list of shots for a lesson, by its id on the site; the page brings one sentence for each. A shot
     plays a stretch of a scene, right, with one of its mistakes or made otherwise, while its sentence is read, and stands at its end
     until it has been. Seconds are those of the scene.
       scene, mistake, make   what is on show, `make` as in cure.js. Without any of them the picture before goes on
       from, to     the stretch; from: left out, where the shot before ended, or 0
       rate         played this much faster or slower
       bad, good    framed in red: this is what goes wrong; in green: this is what the lesson brings
       near         [names of places, centimetres from top to bottom]: the picture goes up to them and stays with them
       show         signs of the course's own that belong to it ("mass", "edge", …); there are none otherwise
       hands        the window on the hands (climb)
       signs        what the sentence points at, two at most. Each comes once, at the second `at` (left out: with the shot), and stays:
         {ring: names}                      round a place
         {arrow: name, to: way, long}       from a place some way off; `into: 1`: up to the place
         {arrow: name, to: name}            from a place to another
         {turn: name, about: name, by}      the bent way of a place round another, `by` degrees about `axis`
         {way: name, since}                 the way a place has gone since a second, with the arrow's head on it
         {line: [name, name]}               the axle through two places        {gap: [name, name]}   what is missing between them
         {stand: 1}                         how the trunk stands to the board, seen along it: both lines and the right angle between them,
                                            or the angle that is off (snow)
       bad: 1 on a sign makes it red, 0 not, also in a shot that is bad.
     A place is a name of cure.js ("L.shin" under the knee, "L.cuff" where the leg meets the top of the boot, …), "tail" or "board" (snow), {mid: [names]}, {at: [u, v, h]} on the wall, {by: name, off: [right, up, out]}.
     A way is "down", "up", "left", "right", "in", "out" (the wall), "fall", "uphill", "nose", "toes", "heels" (the hill and the board). */
  const SIGN_RED = "#e02b4c", SIGN_IN = 0.35, NEAR_IN = 0.75;
  function spotOf(S, p) {
    if (typeof p === "string") {
      if (p === "board" || p === "tail") return S.b.at(p === "tail" ? 4 - BOARD.half : 0, 0, 2);
      if (p === "toeedge" || p === "heeledge") return S.b.at(0, (p === "toeedge" ? 1 : -1) * BOARD.waist, 0);
      return LIMB_ENDS[p] ? spotOf(S, { mid: LIMB_ENDS[p] }) : placeOf(S, p)[0];
    }
    if (p.mid) return mul(p.mid.map((q) => spotOf(S, q)).reduce(add), 1 / p.mid.length);
    if (p.at) return S.w.at(...p.at);
    const c = spotOf(S, p.by), [r, u, o] = p.off; return add(add(add(c, mul(wayOf(S, "right", c), r)), mul(wayOf(S, "up", c), u)), mul(wayOf(S, "out", c), o));
  }
  /* on the hill left and right are those of the picture's rider, facing down it; `out` is off the snow */
  function wayOf(S, name, at) {
    if (Array.isArray(name)) return norm(name.map((n) => wayOf(S, n, at)).reduce(add));
    const N = S.sl ? S.sl.N : S.w.near(at).s.N, all = { up: () => V(0, 1, 0), down: () => V(0, -1, 0), left: () => V(0, 0, S.sl ? 1 : -1), right: () => V(0, 0, S.sl ? -1 : 1), out: () => N, in: () => mul(N, -1), fall: () => S.sl.A, uphill: () => mul(S.sl.A, -1), nose: () => S.b.f0, toes: () => S.b.t0, heels: () => mul(S.b.t0, -1) };
    return all[name] ? all[name]() : null;
  }
  const isWay = (w) => Array.isArray(w) || ["up", "down", "left", "right", "out", "in", "fall", "uphill", "nose", "toes", "heels"].includes(w);
  /* a sign is ink outside, white, then its colour, as the ring round a cure */
  const strokes = (ps, col, k, head) => [[INK, 7.4], ["#fff", 5], [col, 3.4]].map(([c, w]) => line2(ps, c, w * k) + (head ? line2(head, c, w * k) : "")).join("");
  /* the head of an arrow along the last bit of its way */
  function headOf(ps, k) { const e = ps[ps.length - 1]; let i = ps.length - 2; while (i > 0 && Math.hypot(e[0] - ps[i][0], e[1] - ps[i][1]) < 5 * k) i--; const d = ps[i], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, x = (e[0] - d[0]) / l, y = (e[1] - d[1]) / l, a = 10 * k, b = 7.5 * k; return [[e[0] - x * a - y * b, e[1] - y * a + x * b], e, [e[0] - x * a + y * b, e[1] - y * a - x * b]]; }
  /* the first share `g` of a way */
  function partWay(ps, g) { if (g >= 1) return ps; const ls = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1])); let left = ls.reduce((a, b) => a + b, 0) * g; const out = [ps[0]]; for (let i = 0; i < ls.length; i++) { if (left <= ls[i]) { out.push(lerp2(ps[i], ps[i + 1], ls[i] ? left / ls[i] : 0)); break; } out.push(ps[i + 1]); left -= ls[i]; } return out; }
  /* where a place has been since a second, up to now: looked up at fixed moments, each once for a run, since a posture takes a while to work out */
  const WAY_STEP = 0.1;
  function wayTo(run, s, now) { const a = s.since ?? 0, seen = ((run.ways ||= {})[`${JSON.stringify(s.way)} ${a}`] ||= []), out = []; for (let i = 0; a + i * WAY_STEP < now - WAY_STEP / 4; i++) out.push((seen[i] ||= spotOf(run.at(a + i * WAY_STEP), s.way))); return out.length ? out : [spotOf(run.at(a), s.way)]; }
  /* the trunk against the board, without its lean toward toes or heels: where its line meets the board, both directions and the angle that is off */
  function standOf(S) { const { P, b } = S, T = norm(sub(P.sc, P.pel)), off = Math.atan2(dot(T, b.f), dot(T, b.n)), m = sub(lv(P.pel, P.sc, 0.5), b.c), h = dot(m, b.n); return { foot: b.at(dot(m, b.f) - h * Math.tan(off), 0, 3), line: add(mul(b.f, Math.sin(off)), mul(b.n, Math.cos(off))), off, high: h + 30 }; }
  function standSvg(cam, S, k, bad, g) {
    const { foot, line, off, high } = standOf(S), { b } = S, col = bad ? SIGN_RED : LIME, on = (f, n) => cam.p(add(foot, add(mul(b.f, f), mul(b.n, n)))), top = cam.p(add(foot, mul(line, high))), deck = [b.at(-BOARD.eff, 0, 3), b.at(BOARD.eff, 0, 3)].map(cam.p), side = off > 0 ? -1 : 1;
    const wide = Math.abs(off) > 6 * deg, arc = [...Array(9)].map((_, i) => cam.p(add(foot, mul(add(mul(b.f, Math.sin((off * i) / 8)), mul(b.n, Math.cos((off * i) / 8))), high * 0.62)))), cut = partWay([cam.p(foot), top], Math.max(0.05, g));
    return strokes(deck, col, k) + (wide ? line2([on(0, 0), on(0, high * 1.15)], "#fff", 5 * k) + line2([on(0, 0), on(0, high * 1.15)], INK, 2.2 * k, `stroke-dasharray="${f1(7 * k)} ${f1(6 * k)}"`) : strokes([on(side * 17, 0), on(side * 17, 17), on(0, 17)], col, k * 0.8)) + strokes(cut, col, k) + (wide && g > 0.9 ? strokes(arc, col, k * 0.8) : "");
  }
  /* the points of a sign in the picture, for the drawing and for the rules it is tested by. run: for the way a place has gone */
  function signPath(cam, S, run, s) {
    if (s.arrow) {
      const a = spotOf(S, s.arrow), skip = s.skip ?? 13; if (!isWay(s.to)) { const b = spotOf(S, s.to), u = norm(sub(b, a)); return [add(a, mul(u, skip)), sub(b, mul(u, s.short ?? 12))].map(cam.p); }
      const u = wayOf(S, s.to, a), long = s.long ?? 46; return (s.into ? [sub(a, mul(u, skip + long)), sub(a, mul(u, skip))] : [add(a, mul(u, skip)), add(a, mul(u, skip + long))]).map(cam.p);
    }
    if (s.turn) {
      const c = spotOf(S, s.about), from = spotOf(S, s.turn), ax = s.axis === "up" ? V(0, 1, 0) : S.sl ? S.sl.N : s.axis === "hinge" ? run.lineOf(S.P, S.t).a : wayOf(S, "out", c), far = mul(sub(from, c), s.wide ?? 1), o = mul(ax, dot(far, ax)), r = sub(far, o);
      return [...Array(17)].map((_, i) => cam.p(add(add(c, o), spinBy(r, ax, ((s.start ?? 0) + (s.by * i) / 16) * deg))));
    }
    if (s.way) return [...wayTo(run, s, S.t), spotOf(S, s.way)].map(cam.p);
    if (s.stand) { const { foot, line, high } = standOf(S); return [foot, add(foot, mul(line, high))].map(cam.p); }
    if (s.line) { const [a, b] = s.line.map((p) => spotOf(S, p)), u = norm(sub(b, a)), e = s.over ?? 24; return [sub(a, mul(u, e)), add(b, mul(u, e))].map(cam.p); }
    if (s.gap) return s.gap.map((p) => cam.p(spotOf(S, p)));
    return ringAt(s.ring, S.t).map((n) => cam.p(placeOf(S, n)[0]));
  }
  const spinBy = (v, u, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c))); };
  /* one sign, `g` of it there; k: how thick, for a picture from close by */
  function signSvg(cam, S, run, s, g, k, bad) {
    const col = (s.bad ?? bad) ? SIGN_RED : LIME;
    if (s.ring) return `<g opacity="${g.toFixed(2)}">${ringSvg(cam, S, ringAt(s.ring, S.t), k, col, (s.wide ?? 1) * lerp(1.3, 1, g))}</g>`;
    if (s.stand) return `<g class="why-stand" opacity="${clamp01(g * 2.5).toFixed(2)}">${standSvg(cam, S, k, s.bad ?? bad, g)}</g>`;
    const ps = signPath(cam, S, run, s);
    if (s.line) { const cut = partWay(ps, g); return line2(cut, "#fff", 6 * k, 'opacity=".9"') + line2(cut, SIGN_RED, 3 * k, `stroke-dasharray="${[11, 5, 2, 5].map((n) => f1(n * k)).join(" ")}"`); }
    if (s.gap) { const [a, b] = ps, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * 7 * k, y = ((b[0] - a[0]) / l) * 7 * k; return `<g opacity="${g.toFixed(2)}">${[[INK, 7.4], ["#fff", 5], [col, 3.4]].map(([c, w]) => [[a, b], [[a[0] - x, a[1] - y], [a[0] + x, a[1] + y]], [[b[0] - x, b[1] - y], [b[0] + x, b[1] + y]]].map((q) => line2(q, c, w * k)).join("")).join("")}</g>`; }
    const cut = partWay(ps, s.way ? 1 : Math.max(0.05, g)), long = cut.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - cut[i][0], p[1] - cut[i][1]), 0); if (long < 9 * k) return "";
    return `<g class="why-arrow" opacity="${clamp01(g * 2.5).toFixed(2)}">${strokes(cut, col, k, headOf(cut, k * Math.min(1, long / 26)))}</g>`;
  }
  /* the shots of a lesson, each with its run; shots of one picture share it. shown(shot, sign) → [how much of a sign is there, how thick] */
  function taleOf(id, shown = () => [1, 1]) {
    const list = WHYS[id]; if (!list) return null; const runs = {}; let was = null;
    return list.map((s, n) => {
      const on = s.scene || "mistake" in s || s.make, what = on ? { scene: s.scene || was.what.scene, mistake: s.mistake, make: s.make } : was.what, key = JSON.stringify([what.scene, what.mistake, what.make, s.show, s.hands], (_, v) => (typeof v === "function" ? String(v) : v));
      const run = (runs[key] ||= (() => {
        const scene = SCENES[what.scene], m = what.mistake ? scene.mistakes[what.mistake] : {}, quiet = { notes: null, read: null, map: null, dial: null, corner: null, good: null, noWeight: true, beats: [{ t: 0, show: s.show || [], hands: s.hands }] }, x = { ...m, ...quiet, ...what.make, beats: quiet.beats, keys: { ...(m.keys || {}), ...(what.make?.keys || {}) } }; let r = null;
        const over = (cam, S) => { const c = r.shot; return c ? c.signs.map((q) => { const [g, k] = shown(c, q, S.t); return g > 0 ? signSvg(cam, S, r, q, g, k, c.bad) : ""; }).join("") : ""; };
        r = makeRun(scene, { ...x, ...ABOVE(over, x.props ?? scene.props) }); return r;
      })());
      const from = s.from ?? (on ? 0 : was.to), to = s.to ?? run.T, rate = s.rate || 1;
      return (was = { n, run, what, joins: !on && from === was.to, from, to, rate, moves: lastsOf(run, from, to) / rate, bad: !!s.bad, good: !!s.good, near: s.near || null, show: s.show || [], signs: s.signs || [] });
    });
  }
  /* what the eye is close up to: the middle of the places, and how much it holds from top to bottom of a stage of w by h, all of the
     course's picture being `area` */
  function nearOf(cam, S, [names, tall], area) { const at = [names].flat().map((p) => cam.p(spotOf(S, p))), n = at.length, h = tall * Math.max(1, area[3] / area[2]); return [at.reduce((a, p) => a + p[0], 0) / n, at.reduce((a, p) => a + p[1], 0) / n, h]; }
  /* ── the climbing school on the lesson player (docs/app/lesson/player.js): the wall, the pull on the hands, the hands ──
     A scene with a `dial` gets a slider that sets its one value by hand: posture and forces follow at once. The page's words
     for it come with the scene, "dial": {"name", "low"}; `low` is said when it is pushed all the way down. Out, besides the
     player's own events: "climb-dial" {scene, value, hands}. A scene's `read` is the one number it is about; a step's
     `hands` opens the window on the hands ("L" where a phone, with room for one, shows the left), its `foot` the one on a foot, and `bad` frames it in red for comparison. */
  const KILOS = 70;
  /* the readout is a line over the whole picture and the window shows one hand: as in climb.css */
  const small = matchMedia("(max-width: 619px), (max-width: 779px) and (max-height: 500px)");
  const COURSE = {
    name: "climb", css: "cl", words: {"play":["播放","Play","Abspielen"],"pause":["暂停","Pause","Pause"],"back":["退一格","Back a frame","Ein Bild zurück"],"next":["进一格","Forward a frame","Ein Bild vor"],"speed":["速度","Speed","Tempo"],"time":["进度","Position","Position"],"iso":["斜着看","Angle","Schräg"],"behind":["背后","Behind","Hinten"],"side":["侧面","Side","Seite"],"above":["上方","Above","Oben"],"views":["视角","View","Ansicht"],"layers":["标注","Overlays","Einblendungen"],"force":["用力","Forces","Kräfte"],"mass":["重心","Centre of mass","Schwerpunkt"],"help":["尺寸和线","Lines & sizes","Linien & Maße"],"steps":["分解图","Stills","Einzelbilder"],"right":["正确动作","Done right","So ist es richtig"],"wrong":["错误示范","Mistake","Fehler"],"tries":["看看错的样子","See it go wrong","So sieht der Fehler aus"],"drag":["↔ 在画面上左右拖动，可以转着看","↔ Drag sideways to look around","↔ Seitlich wischen zum Drehen"],"stage":["动画：可以左右拖动换角度，方向键也行，空格播放或暂停","Animation: drag or use the arrow keys to turn it, space to play or pause","Animation: ziehen oder Pfeiltasten zum Drehen, Leertaste für Start und Pause"],"hands":["手上要拉住","Hands hold","Hände halten"],"kg":["约 {n} 公斤","about {n} kg","etwa {n} kg"],"who":["70 公斤的人","for a 70 kg climber","bei 70 kg"],"model":["模型","model","Modell"],"modelNote":["用简单受力算的示意值，不是测量","Worked out from simple statics, not measured","Statik-Rechnung, nicht gemessen"],"pull90":["往下拉","Pull down","Nach unten ziehen"],"pull0":["往左拉，脚往右蹬","Pull left, push the feet right","Nach links ziehen, Füße nach rechts"],"pull180":["往右推，脚顶住左边","Push right, feet brace left","Nach rechts drücken, Füße dagegen"],"pull270":["往上提，腿往上蹬","Pull up, legs push","Nach oben ziehen, Beine drücken"],"slip":["扣不住，手滑了","No hold on it: the hand slips","Kein Halt: die Hand rutscht ab"],"lever":["肘离受力线","Elbow off the line of pull","Ellbogen neben der Zuglinie"],"arm30":["上臂、前臂各 30 cm","upper arm, forearm: 30 cm each","Ober- und Unterarm je 30 cm"],"shrug":["肩吊到了耳朵边","Shoulders up by the ears","Schultern an den Ohren"],"pulley":["指根滑车（A2）受力","Load on the finger pulley (A2)","Last am Ringband (A2)"],"light":["轻","light","leicht"],"medium":["中","medium","mittel"],"heavy":["重","heavy","schwer"],"sketch":["示意","sketch","Skizze"],"hand-tips":["只搭了指尖，要滑","Fingertips only: it will slip","Nur Fingerkuppen: rutscht"],"hand-clench":["大把手也捏死了","Squeezing a jug","Henkel viel zu fest gepackt"],"markStart":["起步","Start","Start"],"markTop":["顶","Top","Top"],"markRest":["能歇","Rest","Pause"],"markHard":["最难","Hardest","Crux"],"markL":["左","L","L"],"markR":["右","R","R"],"beside":["重心偏出门轴","Weight beside the hinge","Schwerpunkt neben der Achse"],"under":["重心在门轴下，不转","Weight under hinge: no swing","Unter der Achse: keine Drehung"],"open":["门转开","Swung open","Aufgeklappt"],"up":["重心往上","Rising at","Nach oben mit"],"slow":["慢放","slow motion","Zeitlupe"],"hang":["挂住，收腹","Hold on, brace","Festhalten, Spannung"],"fell":["没够到","Out of reach","Nicht erreicht"],"ready":["手臂直，胯下沉","Arms long, hips low","Arme lang, Hüfte tief"],"shoulder":["伸手侧的肩离墙","Reaching shoulder off the wall","Abstand Greifschulter–Wand"],"canReach":["往上能够约 {n} cm（臂长 65）","about {n} cm up (65 cm arm)","nach oben etwa {n} cm (Arm 65 cm)"],"mapWall":["墙 · 从上往下看","Wall, from above","Wand, von oben"],"mapShoulder":["右肩","Right shoulder","R. Schulter"],"mapHip":["右胯","Right hip","R. Hüfte"],"slab":["斜板","Slab","Platte"],"upright":["直壁","Vertical","Senkrecht"],"steep":["仰角","Overhang","Überhang"],"down":["往下掉","Falling at","Nach unten mit"],"still":["几乎不动","Hardly moving","Fast in Ruhe"],"feetUp":["脚离垫子","Feet above the mat","Füße über der Matte"],"wouldLand":["现在松手，落地约 {n} 米每秒","let go now: about {n} m/s","jetzt loslassen: etwa {n} m/s"],"landed":["站稳了","Down and steady","Unten und stabil"],"falling":["往下落","Falling at","Im Fall mit"],"holding":["还抓着","Still on","Noch an der Wand"],"sank":["着地后重心下沉","Body sinks on landing","Schwerpunkt sackt noch ab um"],"timesW":["平均约 {n} 倍体重（从 1 米落下）","1 m drop: average {n}× weight","1 m: im Mittel etwa {n}× Gewicht"],"moves":["热身动作","Warm-up moves","Züge zum Aufwärmen"],"ofHundred":["参考：一百个左右","aim for about a hundred","Richtwert: etwa hundert"],"usable":["能用的点","Holds to use","Nutzbare Griffe"],"hung":["挂了","Hanging for","Hängt seit"],"gateYear":["攀岩满 1 年","1 year of climbing","1 Jahr geklettert"],"gateAge":["满 18 岁","18 or older","18 oder älter"],"gateFingers":["1 个月手指没伤","No finger injury for a month","1 Monat Finger unverletzt"],"gateHang":["大把手 3 组 × 20 秒","Jugs: 3 × 20 s","Henkel: 3 × 20 s"],"gateMonth":["才爬了 1 个月","1 month of climbing","Erst 1 Monat geklettert"],"rowGrip":["握力","Grip strength","Griffkraft"],"gripLow":["12 小时：−6%","12 h: −6%","12 h: −6 %"],"gripBack":["24 小时：和平时一样","24 h: back to normal","24 h: wie vorher"],"rowFeel":["自己觉得缓过来了","Feeling recovered","Fühlt sich erholt an"],"feelReady":["约 60 小时","about 60 h","etwa 60 h"],"rowTissue":["手指的肌腱和关节","Finger tendons and joints","Sehnen und Gelenke der Finger"],"notMeasured":["没有测过","not measured","nicht gemessen"],"hoursAfter":["{n} 小时","{n} h","{n} h"],"week":["这一周","This week","Diese Woche"],"weekday":["一 二 三 四 五 六 日","M T W T F S S","M D M D F S S"],"weekGood":["爬 {n} 天，歇 {m} 天","{n} days on, {m} days off","{n} Tage klettern, {m} Tage Pause"],"weekFull":["{n} 天都在练，一天没歇","{n} days of load, no rest","{n} Tage Belastung, keine Pause"],"weekPain":["越疼越爬，越爬越疼","Climbing on it makes it worse","Weiterklettern macht es schlimmer"],"spotRoot":["指根：按着不疼","Finger bases: no pain","Fingeransätze: kein Schmerz"],"spotJoint":["指节：不肿，能弯到底","Joints: no swelling, full bend","Gelenke: nicht dick, beugbar"],"spotPalm":["手掌：没有痛点","Palm: no sore spot","Handfläche: keine Druckstelle"],"fast":["快进","time-lapse","Zeitraffer"],"handOff":["戒指、手表都摘掉","Ring and watch off","Ring und Uhr ab"],"handProbe":["按一按：指根，再指节","Press the base, then joints","Drücken: Ansätze, dann Gelenke"],"handAche":["指根还在疼","The finger base still hurts","Der Fingeransatz tut noch weh"],"nextStep":["下一步","Next step","Nächster Schritt"],"again":["再看一遍","Play again","Noch einmal ansehen"],"fix":["改法","Fix","So geht’s"],"contrast":["对比：别这样","For comparison: not like this","Zum Vergleich: so nicht"],"keyHand":["手在拉","a hand pulls","Hand zieht"],"keyFoot":["脚在踩","a foot presses","Fuß drückt"],"keyMass":["重心","centre of mass","Schwerpunkt"],"keyPath":["重心走的路","its path","Weg des Schwerpunkts"],"keyTop":["最高处","highest point","höchster Punkt"],"keyAxis":["门轴","the hinge","die Achse"],"keyLever":["肘离受力线多远","elbow off the line of pull","Ellbogen neben der Zuglinie"],"keyPulley":["指根受力：轻、中、重","finger base: low, mid, high","Fingeransatz: leicht, mittel, schwer"],"keyGaze":["眼睛看的地方","where the eyes look","wohin die Augen schauen"],"keyChin":["下巴收向胸口","chin to the chest","Kinn zur Brust"],"keyOpen":["开口：手指扣得进去的那一面","open side: fingers go behind","Griffkante für die Finger"],"footHeel":["脚跟挂住","Heel","Ferse"],"footTop":["脚背勾住","Top of the foot","Fußrücken"],"footArch":["足弓踩：转不动","Arch: stuck","Fußmitte: dreht nicht"],"footOuter":["鞋的外侧","Outside edge","Außenrist"],"footInner":["鞋尖内侧","Inside of the toe","Spitze innen"],"noteLegs":["腿还弯着，|手已经在拽","legs still bent,|arms already pull","Beine noch gebeugt,|Arme ziehen schon"],"noteUnused":["这么高的脚点|没有踩","this high foothold|is not used","dieser hohe Tritt|bleibt ungenutzt"],"noteBeside":["重心还在脚外面","weight still|beside the foot","Gewicht noch|neben dem Fuß"],"noteFalling":["身体已经在往下掉","already falling","schon im Fallen"],"noteSlips":["脚被蹬滑了","the foot slips","der Fuß rutscht"],"noteEar":["肩顶到耳朵","shoulder at the ear","Schulter am Ohr"],"noteLow":["肩往下收住","shoulder|kept down","Schulter|bleibt tief"],"noteHipStays":["胯没跟着转","the hips|did not turn","Hüfte dreht|nicht mit"],"noteKneeWall":["膝盖朝前，|胯进不来","knee ahead:|the hips stay out","Knie nach vorn:|Hüfte bleibt draußen"],"noteFootUp":["右脚踩上来了","right foot|is up","rechter Fuß|ist oben"],"hands2":["手","Hands","Hände"],"handL":["左手","Left hand","Linke Hand"],"handR":["右手","Right hand","Rechte Hand"],"lens":["手的特写：手指怎么放","Close-up: where fingers go","Hände groß: wo die Finger liegen"],"handLoose":["松开，歇着","Off, resting","Gelöst, ruht"],"handGo":["伸向下一个点","On its way","Unterwegs"],"handMatch":["两手并在一个点上","Both hands on one hold","Beide Hände am selben Griff"],"handSide":["侧拉：拇指朝上，往身体拉","Sidepull: thumb up, pull in","Seitgriff: Daumen oben, zu dir ziehen"],"handGaston":["反撑：拇指朝下，往外推","Gaston: thumb down, push out","Gaston: Daumen unten, rausdrücken"],"hand-jug":["大把手：四指扣到沿后面","Jug: fingers behind the lip","Henkel: Finger ganz hinter die Kante"],"hand-under":["反提：手心朝上，往上提","Undercling: palm up, pull up","Untergriff: Handfläche oben, hochziehen"],"hand-open":["开手：指节自然弯","Open hand: fingers gently bent","Offen: Finger leicht gebeugt"],"hand-half":["半抠：中间指节约 90°","Half crimp: middle joint ~90°","Halb aufgestellt: Mittelgelenk etwa 90°"],"hand-full":["全抠：拇指压上，指根最吃力","Full crimp: thumb on, hardest","Aufgestellt: hart fürs Ringband"],"hand-pocket":["指洞：两根手指","Pocket: two fingers","Fingerloch: zwei Finger"],"hand-pinch":["捏点：拇指对着四指夹","Pinch: thumb against fingers","Zange: Daumen gegen die Finger"],"hand-sloper":["圆点：整只手贴上","Sloper: the whole hand on it","Sloper: ganze Hand aufgelegt"],"hand-press":["下撑：掌根往下推","Press: heel of hand, push down","Stützen: mit dem Handballen drücken"]}, layers: ["force", "mass", "help", "hands2"], speeds: "layers",
    times: { step: 2, seam: 0, rest: [0.6, 1.4], stills: [0.1, 0.4, 0.6, 0.95] },
    views: () => ({ behind: { yaw: -90, pitch: 0 }, side: { yaw: 0, pitch: 0 }, above: { yaw: -90, pitch: 62 } }),
    stage: [`<div class="pl-hall" aria-hidden="true"></div>`, `
        <div class="pl-read" aria-hidden="true"><b></b><span class="pl-num"></span><i><u></u></i><div class="pl-under"><small></small><span class="pl-slow" hidden></span></div></div><div class="pl-lens" aria-hidden="true">${["L", "R"].map((k) => `<figure data-hand="${k}"><canvas></canvas><svg></svg><figcaption><b></b> <span></span></figcaption></figure>`).join("")}</div><svg class="pl-map" viewBox="0 0 150 124" aria-hidden="true"></svg><svg class="pl-foot" viewBox="0 0 120 104" aria-hidden="true"></svg><span class="pl-tag" hidden></span>`],
    below: ["", `
      <div class="pl-dial" hidden><label><span class="pl-dial-name"></span><output></output><input type="range" step="0.5"></label><p class="pl-low" role="status" hidden></p></div>
      <p class="pl-key"></p>`],
    own(p) {
      const { q, all, stage, ui } = p, knob = q(".pl-dial input");
      /* the eye stays on the climbers' side of the wall, and in front of its slant */
      const held = (v) => { const yaw = Math.max(-180, Math.min(0, v.yaw)), sa = Math.abs(Math.sin(yaw * deg)); let lo = -28, hi = 78;
        for (const s of p.run.W(p.t).segs) { const k = Math.tan(s.over * deg); if (k > 0.01) hi = Math.min(hi, Math.max(0, Math.atan(sa / k) / deg - 2)); if (k < -0.01) lo = Math.max(lo, Math.min(0, -Math.atan(sa / -k) / deg + 2)); } return { yaw, pitch: Math.max(lo, Math.min(hi, v.pitch)) }; };
      const camOf = (v) => { const h = held(v); return camera(h.yaw, h.pitch); };
      /* the climber fills what the readout and the window on the hands leave free. room: [top, right] in pixels, how many
         centimetres have to fit across, and what he keeps free on the left. On a phone, beside a small picture that is always there, he moves over, as far as he loses nothing */
      const wideOf = (tall) => p.scene.wide || Math.min(200, tall * 0.9);
      const areaOf = (eye, w, h, [top, right, need, left = 0] = [0, 0, 0]) => { const tall = p.run.tall(p.t), fh = h - top, wide = need || wideOf(tall), by = p.scene.map && narrow() ? Math.max(0, Math.min(w * 0.4, w - (wide * fh) / tall)) : 0, fw = w - left - Math.max(right, by), k = Math.min(fh / tall, fw / wide), up = p.scene.plate && narrow() ? Math.max(0, h / 2 - 101 * k - 14) : 0; return [eye[0] - (left + fw / 2) / k, eye[1] - (top + fh / 2 - up) / k, w / k, h / k]; }, boxOf = (...a) => areaOf(...a).map(f1).join(" ");
      /* the window: there while a step is about the hands; 0 shut … 1 open */
      let lens = 0, odd = false; const lensOn = () => (skinOf() && p.set == null && p.on.hands2 && p.run.at(p.t).beat?.hands ? 1 : 0), narrow = () => small.matches;
      const low = () => p.box[1] < 360;
      /* a small window that hangs under the readout is no higher than the picture has room for: measured when its place or the picture changes */
      const fits = (win, shape) => { const place = `${p.box} ${win.style.top}`; if (win.dataset.fits === place) return; win.dataset.fits = place; win.style.maxWidth = ""; const room = (p.box[1] - (parseFloat(win.style.top) || 9) - 9) * shape; if (win.offsetWidth > room) win.style.maxWidth = `${Math.max(40, room)}px`; };
      /* on a phone there is room for one hand beside the climber: the one the step is about */
      let one = "R"; const handNow = () => (p.run.at(p.t).beat?.hands === "L" ? "L" : "R");
      /* the readout keeps its room while it has nothing to say, so that the picture stays where it is */
      let head = 52;
      /* in a low, wide picture he stands beside the readout, as far as he stays as large as he is; seen: how wide it has been */
      let seen = { id: null, w: 0 }; const besideOf = (right) => { const { run, box: [w, h] } = p, tall = run.tall(p.t), r = q("read"); if (narrow() || h > 420 || !run.x.read || p.scene.plate || p.scene.map || run.x.beats.some((b) => b.foot)) return null; if (seen.id !== p.id) seen = { id: p.id, w: 0 }; seen.w = Math.max(seen.w, r.hidden ? 0 : r.offsetWidth + 18); const need = Math.min(wideOf(tall), tall * 0.6); return [0, right, need, Math.max(0, Math.min(seen.w, w - right - (need * h) / tall))]; };
      const roomOf = () => { const r = q("read"), l = q("lens"), k = ease(lens), n = narrow(), tall = p.run.tall(p.t); if (!r.hidden) head = r.offsetHeight + 14; if (p.scene.plate) return [0, n ? 0 : k * (l.offsetWidth + 14), 0]; const side = besideOf(k * (l.offsetWidth + 14)); if (side) return side; return [n && p.run.x.read ? head : 0, k * (l.offsetWidth + (n ? 2 : 14)), n && k ? lerp(wideOf(tall), Math.min(wideOf(tall), tall * 0.6), k) : 0]; };
      function drawLens(S) {
        const { run, t } = p, l = q("lens"), k = ease(lens); stage.classList.toggle("is-low", low()); stage.classList.toggle("is-tight", p.box[1] < 230); l.style.setProperty("--k", k.toFixed(3)); if (lensOn()) l.dataset.one = one = handNow(); l.style.visibility = lens ? "" : "hidden"; if (!lens) return;
        /* on a phone every second picture is enough while it plays */
        if (narrow() && p.playing && lens === 1 && (odd = !odd)) return;
        l.querySelectorAll("figure").forEach((f) => { if (narrow() && f.dataset.hand !== one) return; const key = f.dataset.hand, x = lensOf(S, key), v = f.querySelector("canvas"), a = v.clientWidth / (v.clientHeight || 1), tall = Math.max(x.tall, (0.92 * x.tall) / a), wide = tall * a, z = 0.3, hs = run.x.handSay, word = say(hs && t >= hs.from && hs[key] ? hs[key] : lensWord(S, key));
          paintHand(v, x.H, x.hold, { ...x, tall, scale: Math.min(2, devicePixelRatio || 1) }); const s = f.querySelector("svg"); s.setAttribute("viewBox", [-wide / 2, -tall / 2, wide, tall].map((n) => n.toFixed(2)).join(" ")); s.innerHTML = pulleySvg(S, key, x) + lensMore(run, S, key, x) + (x.arrow ? `<g transform="scale(${z})">${arrow(...x.arrow.map((p) => p.map((n) => n / z)), HANDS, 7.5)}</g>` : "");
          const c = f.querySelector("span"); if (c.textContent !== word) c.textContent = word; });
      }

      /* the one number a scene is about, in words */
      function readout(S) {
        const { run, t, scene } = p, wrong = p.wrong && !p.cure;
        const r = q("read"), put = (a, b, bar2, c) => { r.children[0].textContent = a; r.children[1].textContent = b; r.children[2].hidden = bar2 == null; if (bar2 != null) r.querySelector("u").style.width = `${Math.min(100, bar2)}%`; const more = r.querySelector("small"); more.innerHTML = c || ""; more.hidden = !c; };
        const model = `<em title="${say("modelNote")}">${say("model")}</em>`, k = run.x.read; r.dataset.state = "";
        if (!k) { r.hidden = true; return; }
        if (k === "hands") { const p = Math.round(S.C.hands * 100), over = Math.round(S.w.segs[0].over), lean = scene.angle ? `${say(over < 0 ? "slab" : over > 0 ? "steep" : "upright")}${over ? ` ${Math.abs(over)}°` : ""} · ` : ""; r.dataset.state = p > 18 ? "bad" : p > 12 ? "mid" : "good"; put(say("hands"), `${p}%`, p * 3.2, `${lean}${say("kg").replace("{n}", Math.round((S.C.hands * KILOS)))} · ${say("who")} ${model}`); }
        else if (k === "reach") { const d = Math.round(S.w.high(S.P.R.sh)); r.dataset.state = d > 24 ? "bad" : d > 16 ? "mid" : "good"; put(say("shoulder"), `${d} cm`, null, `${say("canReach").replace("{n}", Math.round(Math.sqrt(65 ** 2 - Math.min(64, d) ** 2)))} ${model}`); }
        else if (k === "moves") { const n = Math.round(S.o.count); r.dataset.state = n >= 95 ? "good" : wrong && run.x.bad ? "bad" : "mid"; put(say("moves"), `${n}`, n, say("ofHundred")); }
        else if (k === "usable") { const all = Object.values(run.x.holds), mine = all.filter((h) => (h.tone || "route") === "route"), one = !run.x.dim || t > run.x.dim[0] + 0.4; r.dataset.state = one ? "good" : ""; put(say("usable"), `${one ? mine.length : all.length}`, one ? (100 * mine.length) / all.length : 100, ""); }
        else if (k === "timer") { const c = run.x.clock, s = Math.max(0, Math.min(t, c[1]) - c[0]) * (c[2] || 1); r.hidden = t < c[0] - 0.2; r.dataset.state = wrong ? "bad" : "good"; put(say("hung"), `${s.toFixed(0)} s`, null, ""); if (t < c[0] - 0.2) { r.hidden = true; return; } }
        else if (k === "drop") { const h = Math.max(0, Math.min(S.P.L.toe.y, S.P.R.toe.y) - 4), off = S.C.at.some((c) => c.hand || c.p.y > 5); r.hidden = false; r.dataset.state = !off ? "good" : h > 100 ? "bad" : h > 55 ? "mid" : "good"; put(say(off ? "feetUp" : "landed"), off ? `${Math.round(h / 5) * 5} cm` : "", null, off ? `${say("wouldLand").replace("{n}", Math.sqrt(2 * 9.81 * (h / 100)).toFixed(1))} ${model}` : ""); }
        else if (k === "land") { const m = run.tumble, d = m && t >= m.touch ? m.sink(t) : 0; if (d < 3) { r.dataset.state = ""; const v = m && t > m.from ? (Math.min(t, m.touch) - m.from) * 9.81 : 0; put(say(v ? "falling" : "holding"), v ? `${v.toFixed(1)} m/s` : "", v ? v * 20 : null, v ? model : ""); } else { /* the force is told once the body has stopped sinking */ const f = 1 + 100 / d, done = d > 0.93 * m.sink(run.T); r.dataset.state = !done ? "" : f > 5 ? "bad" : f > 3 ? "mid" : "good"; put(say("sank"), `${Math.round(d)} cm`, done ? Math.min(100, f * 12) : null, done ? `${say("timesW").replace("{n}", f.toFixed(1))} ${model}` : ""); } }
        else if (k === "pop" && (t < run.x.trail[0] + 0.1 || t > run.x.trail[1] + 0.9)) { r.hidden = true; return; }
        else if (k === "pop") { const v = run.rising(t), up = Math.abs(v) >= 0.35; r.dataset.state = v < -0.6 && wrong ? "bad" : !up && t > (scene.trail || [0])[0] ? "good" : ""; put(say(v >= 0.35 ? "up" : v <= -0.35 ? "down" : "still"), up ? `${Math.abs(v).toFixed(1)} m/s` : "", up ? Math.abs(v) * 45 : 0, model); }
        else if (k === "side") { const c = S.C.at.find((x) => x.limb === "RH" && x.on > 0.5), h = S.holds.x, o = ((Math.round(Math.atan2(h.dir.y, h.dir.z) / deg / 90) * 90) + 360) % 360, gone = run.x.slips && t > run.x.slips; r.hidden = !(c || gone); if (gone) r.dataset.state = "bad"; put(gone ? say("slip") : say("pull" + o), "", null, ""); return; }
        else if (k === "door") { const d = Math.round(run.beside(S.P, S.t)), a = Math.round(Math.abs(S.open) / deg); if (a > 6) { r.dataset.state = "bad"; put(say("open"), `${a}°`, null, ""); } else if (d < 3) { r.dataset.state = "good"; put(say("under"), "", null, model); } else { r.dataset.state = "mid"; put(say("beside"), `${d} cm`, null, model); } }
        else if (k === "fly") { const v = run.climbing(S.t); if (v != null) put(say("up"), `${Math.max(0, v).toFixed(1)} m/s`, v * 26, model); else if (run.jump?.missed && S.t > run.jump.t1) { r.dataset.state = "bad"; put(say("fell"), "", null, ""); } else put(say(run.jump && S.t < run.jump.t0 ? "ready" : "hang"), "", null, ""); }
        else if (k === "grip") { const n = loadOf(S.P.R.H); r.dataset.state = ["good", "mid", "bad"][n ?? 0]; put(say("pulley"), n == null ? "–" : say(["light", "medium", "heavy"][n]), n == null ? 0 : [18, 55, 100][n], `<em>${say("sketch")}</em>`); }
        else if (k === "lever" && S.o.shrug > 9) { r.dataset.state = "bad"; put(say("shrug"), "", null, ""); }
        else if (k === "lever") { const d = Math.round(leverOf(S.o.bend)); r.dataset.state = d > 14 ? "bad" : d > 5 ? "mid" : "good"; put(say("lever"), `${d} cm`, d * 3.6, `${say("arm30")} ${model}`); }
        r.hidden = false;
      }

      knob.addEventListener("input", () => { const S = p.setByHand(+knob.value); p.send("dial", { value: p.set, hands: S.C.hands }); });

      return {
        held, swing: (d) => d,
        begin() { if (calm.matches) p.t = p.run.x.beats[0].still; lens = lensOn(); },
        tick(gone) { const to = lensOn(); if (lens === to) return false; lens = calm.matches ? to : to > lens ? Math.min(to, lens + gone / 0.35) : Math.max(to, lens - gone / 0.35); return lens !== to; },
        draw() {
          const { run, t, scene, look, set } = p, byHand = set != null, { svg, S, eye } = sceneSvg(run, t, { cam: camOf(look), layers: p.on, say, set: byHand ? { value: set } : null });
          p.svg.innerHTML = svg; readout(S); drawLens(S); const area = p.closer(areaOf(eye, ...p.box, roomOf()), camOf(look));
          /* before the sheet is there the signs may take more than the whole picture: it keeps the frame it had */
          if (area.every(Number.isFinite) && area[2] > 0 && area[3] > 0) p.svg.setAttribute("viewBox", area.map(f1).join(" "));
          /* what not to do is framed in red, also where a step only shows it for comparison */
          const beat = byHand ? null : S.beat, off = p.shot ? p.shot.bad : p.wrong ? !p.cure : !!beat?.bad, tag = q("tag"); stage.classList.toggle("is-wrong", off); if (!p.wrong) { tag.hidden = !off || !!p.shot; if (off) tag.textContent = `✕ ${say("contrast")}`; } const rd = q("read"); rd.classList.toggle("is-ringed", !!p.cure?.ring?.includes("read")); if (!off && rd.dataset.state === "bad") rd.dataset.state = "mid";
          const fw = q("foot"), side = p.on.help && beat?.foot; fw.style.display = side ? "" : "none"; fw.classList.toggle("is-low", !!run.x.footLow); if (side) { fw.innerHTML = footSvg(run, t, side, say); fw.style.top = narrow() && !rd.hidden && !run.x.footLow ? `${rd.offsetHeight + 16}px` : ""; fits(fw, 120 / 104); }
          const m = q("map"), map = scene.map && p.on.help && !side; m.style.display = map ? "" : "none"; m.style.top = map && narrow() ? `${rd.offsetHeight + 16}px` : ""; if (map) fits(m, 150 / 124); if (map) m.innerHTML = mapSvg(run, t, say);
          q("hall").style.setProperty("--pan", `${f1(look.yaw * -2)}px`); q("hall").style.setProperty("--drop", `${f1(look.pitch * 1.3)}px`);
          const fast = run.x.lapse && t > run.x.lapse[0] && t < run.x.lapse[1], slow = (run.pace(t) * (p.part ? p.part[2] : 1) < 0.6 || fast) && !byHand, sl = q("slow"); if (sl.hidden === slow) { sl.hidden = !slow; sl.textContent = say(fast ? "fast" : "slow"); }
          if (scene.dial) { const d = scene.dial, v = set ?? (d.key === "out" ? S.w.high(S.P.pel) : S.o[d.key]), txt = `${Math.round(v)}${d.unit || " cm"}`; if (!byHand) knob.value = String(v); q(".pl-dial output").textContent = txt; knob.setAttribute("aria-valuetext", `${txt}, ${scene.read === "lever" ? `${say("lever")} ${Math.round(leverOf(v))} cm` : `${say("hands")} ${Math.round(S.C.hands * 100)}%`}`);
            const low = q("low"), said = p.given.dial?.low, near = byHand && !!said && set <= d.from + 3; if (low.hidden === near) { low.hidden = !near; low.textContent = near ? say(said) : ""; } }
          return S;
        },
        still(at, view) { const { svg, S, eye } = sceneSvg(p.run, at, { cam: camOf(view), layers: p.on, say }); return { svg, box: boxOf(eye, 200, 210), note: p.scene.read === "hands" ? ` · ${Math.round(S.C.hands * 100)}%` : "" }; },
        marks() {
          all(".pl-lens b").forEach((b) => (b.textContent = say("hand" + b.closest("figure").dataset.hand))); ui.classList.toggle("is-flat", !!p.scene.plate); ui.classList.toggle("has-lens", (p.scene.beats || []).some((b) => b.hands)); q("slow").textContent = say("slow");
          /* the signs in this animation, and what they stand for */
          const shown = new Set([...(p.run.x.beats || []), ...Object.values(p.scene.mistakes || {}).flatMap((m) => m.beats || [])].flatMap((b) => b.show || [])), KEY = { force: [["keyHand", arrow([1, 7], [21, 7], HANDS, 4)], ["keyFoot", arrow([11, 0], [11, 14], FEET, 4)]], mass: [["keyMass", `<circle cx="11" cy="7" r="5.4" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M11 7V1.6A5.4 5.4 0 0 1 16.4 7zM11 7v5.4A5.4 5.4 0 0 1 5.6 7z" fill="${INK}"/>`]], path: [["keyPath", line2([[1, 12], [8, 4], [21, 3]], INK, 2, 'stroke-dasharray="4 3"')], ["keyTop", line2([[3, 7], [19, 7]], RED, 3)]], axis: [["keyAxis", line2([[1, 12], [21, 2]], RED, 2.6, 'stroke-dasharray="7 3 2 3"')]], lever: [["keyLever", line2([[3, 7], [19, 7]], RED, 3)]], pulley: [["keyPulley", line2([[2, 7], [7, 7]], LIME, 5) + line2([[9.5, 7], [13, 7]], ORG, 5) + line2([[16, 7], [20, 7]], RED, 5)]], chin: [["keyChin", line2([[8, 2], [14, 5], [13, 11]], INK, 4) + line2([[8, 2], [14, 5], [13, 11]], LIME, 2)]], gaze: [["keyGaze", line2([[1, 12], [21, 2]], INK, 1.6, 'stroke-dasharray="4 3"')]], open: [["keyOpen", line2([[2, 9], [11, 5], [20, 9]], INK, 6) + line2([[2, 9], [11, 5], [20, 9]], LIME, 3.4)]] };
          q("key").innerHTML = Object.keys(KEY).filter((k) => shown.has(k)).flatMap((k) => KEY[k]).map(([w, d]) => `<span><svg viewBox="0 0 22 14" aria-hidden="true">${d}</svg>${say(w)}</span>`).join(""); q("key").hidden = !q("key").innerHTML;
          const d = q("dial"), { dial } = p.scene, said = p.given.dial; d.hidden = !dial || !said; if (!d.hidden) { q(".pl-dial-name").textContent = say(said.name); knob.min = dial.from; knob.max = dial.to; const low = q("low"); if (!low.hidden) low.textContent = say(said.low); }
        },
        state: () => ({ dial: p.set, lens, hands: (p.set == null ? p.run.at(p.t) : p.run.dial(p.set)).C.hands }),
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
     A mistake is told in two sides. It plays under what is wrong with it, framed in red. Then the picture goes over softly to its
     cure (cure.js), framed in green and seen from the same side: a moment of the lesson done right, played once at an easy pace
     and held at its end, with a ring round what the words speak of. "cures" by mistake names another cure than the usual one.
     The lesson the page tells may bring "why", {id, caps: [one sentence for each shot]}: {why: 0} tells from that shot on why the lesson
     is there (tale.js, whys/<course>.js). It plays once and stands at its end; a tap on the picture is the next sentence.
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
  const PLAY = "M7 4.5v15l12-7.5z", PAUSE = "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z", BACK = "M6 5h2.6v14H6zM19 5v14l-9.4-7z", NEXT = "M15.4 5H18v14h-2.6zM5 5v14l9.4-7z", RIGHT = "M8.4 3.6L6 6l6 6-6 6 2.4 2.4L16.8 12z", AGAIN = "M12 4.5V1L6 6.2l6 5.2V7.6a5.2 5.2 0 1 1-5.2 5.2H3.6A8.4 8.4 0 1 0 12 4.5z";
  /* how long a caption stands, in signs a second. Someone who follows a film reads up to 9 Chinese signs or 17 to 20 letters a
     second (Netflix Timed Text Style Guides for Simplified Chinese, German and English), 160 to 180 words a minute (BBC
     Subtitle Guidelines). Here one also has to look at the picture and take it in, so it is slower than that; never under
     LEAST seconds, where Netflix asks for 5/6 */
  const READ = [4.5, 15, 15], LEAST = 1.5, PAUSE_ROUND = 1.2, HOLD = 1.6, HOLD_WHY = 0.25;
  /* the page moved by its reader: a player that is bringing itself up lets go */
  let moves = 0; for (const e of ["wheel", "touchmove"]) window.addEventListener(e, () => { moves++; }, { passive: true });

  function mount(el) {
    const list = JSON.parse(el.querySelector("script[type='application/json']")?.textContent || "[]").filter((x) => SCENES[x.id]); if (!list.length || el.dataset.ready) return; el.dataset.ready = "1";
    /* what is on show. given: the page's words for the scene; run: it put together, right or with the mistake `wrong`; t: the
       moment; cure: what shows how to do it right, while that is told (cure.js); kept: the step being repeated, and part: its [from, to, speed]; set: a value set by hand, in place of the time */
    const p = { el, ui: document.createElement("div"), id: null, scene: null, given: null, names: null, run: null, wrong: null, cure: null, shot: null, t: 0, kept: null, part: null, set: null, walk: false, said: null, playing: false, view: "iso", look: null, box: [320, 340], stills: calm.matches,
      on: { ...Object.fromEntries(COURSE.layers.map((k) => [k, 1])), ...JSON.parse(store.get("layers") || "{}") } };
    /* told: the steps with a caption, over all scenes. cue: the step (or side of a mistake) being told, see tellStep */
    const told = list.flatMap((x) => (SCENES[x.id].beats || []).filter((b) => x.caps?.[b.id]).map((b) => ({ s: x.id, beat: b.id }))), talks = told.length > 0, asides = list[0].asides || {};
    let cue = null, segs = "";
    /* why the lesson is there: the page's sentences, and the shots of tale.js that go with them, put together when first asked for */
    const why = list.find((x) => x.why && WHYS[x.why.id])?.why || null; let shots = null, ended = false, near0 = [0, 0, 0], near1 = [0, 0, 0], born = {};
    const tale = () => (shots ||= taleOf(why.id, (c, s, t) => { if (t < (s.at ?? c.from) - 1e-6) return [0, 1]; if (calm.matches || !cue?.shot) return [1, thick()]; const key = c.signs.indexOf(s), from = (born[key] ??= cue.age); return [ease(clamp01((cue.age - from) / SIGN_IN)), thick()]; }).slice(0, why.caps.length));
    const thick = () => Math.max(0.3, Math.min(1.15, Math.exp(near1[2]) * (p.scene.plate ? 1 : (p.high || 262) / 262)));
    let wrongs, runs, cures, times, views, wanted = !calm.matches, speed = 1, seen = false, wait = 0, beat = null, last = 0, raf = 0, glide = null, dragged = store.get("dragged") === "1";
    /* the lesson's scene; p.scene is the one on show, which for a cure may be another */
    const home = () => SCENES[p.id], runOf = (k) => (runs[k || ""] ||= makeRun(home(), k ? home().mistakes[k] : null)), healed = (k) => (cures[k] ??= cureOf(p.id, k, p.given.cures?.[k]) || false);
    function load(x) { const scene = SCENES[x.id]; Object.assign(p, { given: x, id: x.id, scene, names: { beats: x.beats || {}, mistakes: x.mistakes || {} } }); wrongs = Object.keys(scene.mistakes || {}).filter((k) => p.names.mistakes[k]); runs = {}; cures = {}; times = {}; p.cure = null;
      views = { iso: { yaw: scene.cam[0], pitch: scene.cam[1] }, ...COURSE.views(scene) }; p.view = "iso"; p.look = { ...views.iso }; glide = null; }
    load(list[0]); p.run = runOf(null);

    const { ui } = p, btn = (cls, attrs, html) => `<button type="button" class="${cls}" ${attrs}>${html}</button>`, letters = (s) => s.replace(/\bpl-/g, `${COURSE.css}-`);
    const speeds = (where) => (COURSE.speeds === where ? `<span class="pl-speed" role="group">${SPEEDS.map(([v, s]) => btn("", `data-speed="${v}"`, s)).join("")}</span>` : "");
    ui.className = COURSE.css;
    ui.innerHTML = letters(`<div class="pl-row pl-tabs" role="group" ${list.length > 1 && !talks ? "" : "hidden"}>${list.map((x) => btn("", `data-scene="${x.id}"`, "")).join("")}</div>
      <div class="pl-frame"><div class="pl-stage" tabindex="0" role="group">${COURSE.stage[0]}<svg class="pl-view" aria-hidden="true" preserveAspectRatio="xMidYMid slice"></svg><svg class="pl-gone" aria-hidden="true" preserveAspectRatio="xMidYMid slice"></svg>${COURSE.stage[1]}</div><div class="pl-band" ${talks ? "" : "hidden"}><div class="pl-segs" role="group"></div><div class="pl-caps"></div>${btn("pl-hold", "data-do='tap'", "")}</div></div>${COURSE.below[0]}${COURSE.below[1]}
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
    /* the seconds the time line stands for: all of them, or the stretch that shows the cure */
    const span = () => (p.shot ? [p.shot.from, p.shot.to] : p.cure ? [p.cure.from, p.cure.to] : [0, p.run.T]);
    const beatAt = (u) => (p.run.x.beats || []).filter((b) => b.t <= u + 1e-3).pop()?.id ?? null;
    const gone = q("gone"); gone.addEventListener("animationend", () => { gone.classList.remove("on"); gone.innerHTML = ""; });
    Object.assign(p, { q, all, stage, svg: q("view"), bar, send, kick, marks, measure: () => own.measure?.(), setByHand });
    /* the picture of a course, or closer up where a sentence is about one place (tale.js): it goes there softly and stays with it */
    p.closer = (area, cam) => {
      p.high = area[3]; const c = p.shot; if (!c) return area; const [x, y, w, h] = area, mid = [x + w / 2, y + h / 2]; let to = [0, 0, 0];
      if (c.near) { const n = nearOf(cam, p.run.at(p.t), c.near, area); to = [(n[0] - mid[0]) / h, (n[1] - mid[1]) / h, Math.log(n[2] / h)]; }
      const e = calm.matches || !cue ? 1 : ease(clamp01(cue.age / NEAR_IN)); near1 = to.map((v, i) => lerp(near0[i], v, e)); const k = Math.exp(near1[2]), H = h * k, W = w * k; return [mid[0] + near1[0] * h - W / 2, mid[1] + near1[1] * h - H / 2, W, H];
    };
    const own = COURSE.own(p), tell = (w) => { const s = String(say(w || "")); return own.tell ? own.tell(s) : s; };

    function draw() {
      if (p.shot && calm.matches) own.draw(); /* a still is drawn once: the first look tells how close it is, which the signs go by */ const shown = own.draw(), u = p.shot ? p.t : clock();
      const [lo, hi] = span(); if (document.activeElement !== bar || p.playing) bar.value = String(Math.round(((u - lo) / (hi - lo)) * 1000)); bar.setAttribute("aria-valuetext", `${u.toFixed(1)} s`);
      const now = p.wrong || p.shot || p.set != null ? null : beatAt(u);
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
        else { p.t += dt * speed * pace(p.t) * (part ? part[2] : 1); /* a repeated step ends just before the next one, which has its own words and signs */ const end = part ? Math.max(part[0], part[1] - 0.02) : p.run.loop ? Infinity : p.run.T; if (p.t >= end) { p.t = end; wait = COURSE.times.rest[part ? 0 : 1]; } } }
      if (own.tick?.(gone)) more = true;
      draw(); if (more) kick(); else last = 0;
    }
    function setPlaying(v) { p.playing = v; if (v) p.set = null; const b = q("play"); b.innerHTML = icon(v ? PAUSE : PLAY); b.setAttribute("aria-label", say(v ? "pause" : "play")); tapMark(); last = 0; kick(); }
    /* it stops for a reader who looks closer, until they press play */
    const halt = () => { wanted = false; setPlaying(false); };
    const go = (to) => { const [lo, hi] = span(); p.set = null; if (p.shot) { p.t = Math.min(hi, Math.max(lo, to)); if (ended) { ended = false; tapMark(); } } else p.t = p.t - clock() + Math.min(hi - (p.run.loop && !p.cure ? 0.001 : 0), Math.max(lo, to)); wait = 0; cue = null; kick(); };
    const release = () => { p.part = null; if (!p.kept) return; p.kept = null; send("hold", { id: null }); };
    function open(id) { const x = list.find((y) => y.id === id); if (!x || x === p.given) return; load(x); send("scene"); show(null); }
    /* where a mistake begins; and with no motion, the moment it has gone wrong: a fall is shown as it ends */
    const begins = () => home().mistakes[p.wrong].begin || 0, wrongStill = () => { const { T, x } = p.run, from = begins(); return home().mistakes[p.wrong].still ?? (x.alert ? T - 0.02 : from + (T - from) * 0.6); };
    function show(k) {
      if (p.cure || p.shot) leave(); const wrong = k && home().mistakes[k] ? k : null, run = runOf(wrong);
      cue = null; Object.assign(p, { wrong, run, set: null, walk: false, said: null }); p.t = wrong ? calm.matches ? wrongStill() : begins() : 0; wait = 0; release(); beat = undefined; ticks(); marks();
      if (!calm.matches || wrong) setPlaying(!calm.matches); send("mistake", { id: wrong });
    }
    /* a step in time: [from, to, speed, the seconds it takes]; and the moment that shows it best */
    const lasts = (a, z) => lastsOf(p.run, a, z);
    const partOf = (i) => { const bs = p.run.x.beats, a = bs[i].t, z = bs[i + 1]?.t ?? p.run.T - COURSE.times.seam, long = lasts(a, z), rate = Math.max(0.2, Math.min(1, long / COURSE.times.step)); return [a, z, rate, long / rate]; };
    const stillOf = (i, bs = p.run.x.beats, T = p.run.T) => bs[i].still ?? Math.min(T - 0.02, bs[i].t + ((bs[i + 1]?.t ?? T) - bs[i].t) * 0.55);
    function hold(id) {
      if (p.wrong || p.shot) show(null); const bs = p.run.x.beats || [], i = bs.findIndex((x) => x.id === id); if (i < 0) return release();
      /* a step that is over in a blink is slowed down until one can see it */
      const [a, z, rate] = partOf(i); cue = null;
      Object.assign(p, { kept: id, part: [a, z, rate], set: null, walk: false, said: null, t: calm.matches ? stillOf(i) : a }); wait = 0; beat = undefined;
      send("hold", { id }); if (!calm.matches) setPlaying(true); else kick();
    }
    /* ── the lesson told: one caption at a time, and time for it ──
       cue: n its place among the pieces of the line; still, to: where the picture stands and where it ends; rate; moves, stands:
       the seconds it takes to play and to read, moved, stood: how much of them is over; next(): what comes after */
    const reading = (w) => Math.max(LEAST, tell(w).length / READ[lang()]);
    const sideNow = () => (p.cure ? 1 : cue?.n || 0);
    const slip = () => (p.wrong && !p.said && p.given.slips?.[p.wrong]) || null;
    function tellStep(n, at = null) {
      const { s, beat: id } = told[n]; if (s !== p.id) { load(list.find((x) => x.id === s)); send("scene"); }
      if (p.wrong || p.run !== runOf(null)) show(null); release();
      const i = p.run.x.beats.findIndex((b) => b.id === id), [from, to, rate, moves] = partOf(i), a = i ? from : 0, still = stillOf(i), stands = reading(p.given.caps[id]), t = calm.matches ? still : at ?? a;
      Object.assign(p, { walk: true, said: null, set: null, t }); wait = 0;
      cue = { n, still, to, rate, moves, stands, moved: (moves * (t - a)) / (to - a), stood: t > still ? stands : 0, next: () => (n + 1 < told.length ? tellStep(n + 1) : tellRest(() => tellStep(0))) };
      kick();
    }
    /* the picture that was there fades over the new one */
    function fade() { if (calm.matches || !p.svg.innerHTML) return; gone.setAttribute("viewBox", p.svg.getAttribute("viewBox") || "0 0 1 1"); gone.innerHTML = p.svg.innerHTML; gone.classList.remove("on"); void gone.clientWidth; gone.classList.add("on"); }
    /* from the mistake to its cure and back */
    function turnSide(cure) {
      if (p.cure === cure) return;
      fade(); showing(cure); Object.assign(p, { run: cure ? cure.run : runOf(p.wrong), set: null }); beat = undefined; framing(); own.marks?.(); drawStrip();
    }
    /* the scene of a cure, seen by its own eye unless the reader has turned the picture */
    function showing(cure) { p.cure = cure; p.scene = cure ? cure.run.x : home(); views.iso = { yaw: p.scene.cam[0], pitch: p.scene.cam[1] }; if (p.view === "iso") { p.look = { ...views.iso }; glide = null; } }
    function leave() { p.shot = null; ended = false; near0 = near1 = [0, 0, 0]; showing(null); own.marks?.(); own.measure?.(); }
    /* ── why the lesson is there ── shot by shot under the page's sentences, once through; then its last picture stays until one asks
       for it again. A tap on the picture goes on to the next sentence */
    function tellWhy(n, at = null) {
      const c = tale()[n], was = p.shot, cut = !was || !c.joins || was.n !== n - 1 || p.t < c.from - 0.05; if (!was) { if (p.wrong || p.cure) send("mistake", { id: null }); release(); }
      if (at == null) { if (cut && (was || p.wrong)) fade(); near0 = cut ? [0, 0, 0] : near1; born = {}; } else /* from a moment set by hand: what is there already stays */ born = Object.fromEntries(c.signs.flatMap((s, i) => ((s.at ?? c.from) <= at + 1e-6 ? [[i, 0]] : [])));
      Object.assign(p, { shot: c, run: c.run, scene: c.run.x, cure: null, wrong: null, walk: false, said: null, set: null }); c.run.shot = c; ended = false; wait = 0;
      p.t = calm.matches ? c.to : at ?? (cut ? c.from : p.t);
      if (!was || cut) { views.iso = { yaw: p.scene.cam[0], pitch: p.scene.cam[1] }; if (p.view === "iso") { p.look = { ...views.iso }; glide = null; } own.marks?.(); own.measure?.(); drawStrip(); }
      const gone = lasts(c.from, Math.max(c.from, Math.min(p.t, c.to))) / c.rate, stands = Math.max(HOLD_WHY, reading(why.caps[n]) + 0.1 - c.moves);
      cue = { n, shot: c, still: c.to, to: c.to, rate: c.rate, moves: c.moves, moved: gone, stands, stood: 0, age: at == null ? 0 : gone + 1, next: () => { if (n + 1 < tale().length) return tellWhy(n + 1); cue = { ...cue, over: true }; ended = true; setPlaying(false); } };
      beat = undefined; framing(); if (!was) { ticks(); tapMark(); } kick();
    }
    /* a mistake plays under what is wrong with it until that is seen and read (slipTime in cure.js); its cure plays while it is
       read and then stands, for HOLD seconds at least */
    function tellSlip(side, at = null) {
      const w = slip(), cure = (side && healed(p.wrong)) || null; turnSide(cure); wait = 0; const read = reading(w[side]), next = () => tellSlip(side ? 0 : 1); kick();
      if (!side || !cure) {
        const c = (times[p.wrong + lang()] ||= slipTime(p.run, home().mistakes[p.wrong], () => runOf(null), reading(w[0]))), t = side ? c.to : at ?? c.from, gone = lasts(c.from, Math.max(c.from, Math.min(t, c.to))); if (!calm.matches) p.t = t; else if (!side) p.t = wrongStill();
        cue = { ...c, n: side, rate: 1, along: !c.halts, moved: Math.min(c.moves, gone), stood: side || c.moves ? 0 : gone, ...(side && { moves: 0, stands: read + 0.5 }), next }; return;
      }
      const t = at ?? cure.from, { rate, moves, stands } = cureTime(cure, lasts(cure.from, cure.to), read, COURSE.times.step, HOLD); p.t = calm.matches ? cure.to : t;
      cue = { n: side, still: cure.to, to: cure.to, rate, moves, moved: (moves * (t - cure.from)) / (cure.to - cure.from), stands, stood: 0, next };
    }
    const tellRest = (next) => { cue = { ...cue, still: p.t, to: p.t, stands: cue.stands + PAUSE_ROUND, stood: cue.stands, next, over: true }; };
    /* the step the picture stands in, also while a value is set by hand */
    const stepNow = () => beatAt(clock()) || told.find((x) => x.s === p.id)?.beat;
    /* what is being told; after the time was moved by hand, from where it is now */
    function cueNow() {
      if (cue || !talks || p.set != null) return cue;
      if (p.shot) tellWhy(p.shot.n, p.t); else if (slip()) tellSlip(p.cure ? 1 : 0, Math.min(p.t, p.run.T)); else if (p.walk) { const id = beatAt(clock()), n = told.findIndex((x) => x.s === p.id && x.beat === id); tellStep(Math.max(0, n < 0 ? told.findIndex((x) => x.s === p.id) : n), clock()); }
      return cue;
    }
    function tellOn(dt) {
      const c = cue; if (c.shot) c.age += dt * speed;
      /* once the mistake is plain to see, its cure is worked out, so that it comes without a halt */
      if (!c.ready && p.wrong && !p.cure && p.t >= c.still) { c.ready = true; const next = healed(p.wrong); if (next) next.run.at(next.from); }
      /* the words are read while the mistake still goes on */
      if (c.along) { if (p.t >= c.still) c.stood += dt; else c.moved += dt * speed; p.t = Math.min(c.cap, p.t + dt * speed * pace(p.t)); if (c.stood >= c.stands && p.t >= c.to) c.next(); return; }
      if (c.stood < c.stands && p.t >= c.still) c.stood += dt;
      else { /* where it will stand it comes to rest softly */ const soft = c.shot && c.stood + 0.3 < c.stands ? Math.max(0.35, Math.min(1, (c.moves - c.moved) / 0.3)) : 1, step = dt * speed * soft; c.moved += step; p.t += step * pace(p.t) * c.rate; if (c.stood < c.stands) p.t = Math.min(p.t, c.still); }
      if (c.stood >= c.stands && p.t >= c.to) { p.t = c.to; c.next(); }
    }
    /* on from here by hand, for those who asked for less motion */
    const tapOn = () => { if (p.shot) tellWhy((p.shot.n + 1) % tale().length); else if (slip()) tellSlip(sideNow() ? 0 : 1); else tellStep(((cue?.n ?? told.findIndex((x) => x.s === p.id && x.beat === stepNow())) + 1) % told.length); };
    const tapped = (picture = false) => { if (calm.matches) return p.said ? undefined : tapOn(); if (p.shot && (picture || ended)) { tapOn(); wanted = true; return setPlaying(true); } wanted = !p.playing; setPlaying(wanted); };
    function tapMark() { const b = q("hold"), k = calm.matches ? "nextStep" : ended ? "again" : p.playing ? "pause" : "play"; b.innerHTML = icon(calm.matches ? RIGHT : ended ? AGAIN : p.playing ? PAUSE : PLAY); b.setAttribute("aria-label", say(k)); b.hidden = calm.matches && !!p.said; q("caps").setAttribute("aria-live", calm.matches ? "polite" : "off"); }

    /* every caption of the lesson stands in the same place and one is seen: the longest makes the room, so nothing jumps */
    function drawCaps() {
      const one = (k, label, text, bad, good) => `<p data-cap="${k}"${bad ? ' class="is-bad"' : good ? ' class="is-good"' : ""}><b>${label}</b><span>${tell(text)}</span></p>`, part = (x) => (list.length > 1 ? `${tell(x.name)} ` : "");
      q("caps").innerHTML = Object.entries(asides).map(([k, a]) => one(`say:${k}`, tell(a.label), a.text, a.bad)).join("") + (why ? why.caps.map((w, n) => { const { bad, good } = WHYS[why.id][n] || {}; return one(`why:${n}`, `<i>${bad ? "✕ " : good ? "✓ " : ""}${n + 1}/${why.caps.length}</i>`, w, bad, good); }).join("") : "") + list.map((x) => {
        const bs = SCENES[x.id].beats?.filter((b) => x.caps?.[b.id]) || [];
        return bs.map((b, i) => one(`${x.id}:${b.id}`, `<i>${b.bad ? "✕ " : ""}${part(x)}${i + 1}/${bs.length}</i> ${tell(x.beats[b.id])}`, x.caps[b.id], b.bad)).join("") + Object.entries(x.slips || {}).map(([k, w]) => one(`${x.id}:${k}:0`, `✕ ${tell(x.mistakes[k])}`, w[0], true) + one(`${x.id}:${k}:1`, `✓ ${say("fix")}`, w[1], false, true)).join("");
      }).join(""); segs = "";
    }
    function caption() {
      const { said } = p; if (said && (calm.matches || p.t >= (asides[said.key].at ?? (p.wrong && p.run.x.alert?.[0].t) ?? 0))) said.on = true;
      const id = p.wrong ? `${p.wrong}:${sideNow()}` : stepNow(), key = p.shot ? `why:${p.shot.n}` : said ? `say:${said.key}` : `${p.id}:${id}`;
      all("[data-cap]").forEach((e) => { e.classList.toggle("on", e.dataset.cap === key); e.classList.toggle("soon", !!said && !said.on); });
      /* the line: a piece for each step; a scene that is not on show is one piece */
      const w = p.shot ? why.caps : slip(), mode = p.shot ? "why" : said ? "none" : w ? `${p.id}:${p.wrong}` : `${p.id}:`, line = q("segs");
      if (segs !== mode) { const held = line.contains(document.activeElement); segs = mode; line.hidden = !!said; tapMark();
        line.innerHTML = said ? "" : w ? w.map((_, n) => btn("", `data-seg="${n}" aria-label="${p.shot ? `${n + 1}. ${tell(w[n])}` : n ? say("fix") : tell(p.names.mistakes[p.wrong])}"`, "<i><u></u></i>")).join("") : told.map((x, n) => { const g = list.find((y) => y.id === x.s), first = told[n - 1]?.s !== x.s; return x.s !== p.id && !first ? "" : btn(first && n ? "first" : "", `data-seg="${n}" aria-label="${x.s === p.id ? `${n - told.findIndex((y) => y.s === x.s) + 1}. ${tell(g.beats[x.beat])}` : tell(g.name)}"`, "<i><u></u></i>"); }).join("");
        /* the pieces are new, the keyboard stays on the line */
        if (held) (line.querySelector(`[data-seg="${p.shot ? p.shot.n : w ? sideNow() : cue?.n ?? 0}"]`) || line.querySelector("[data-seg]"))?.focus({ preventScroll: true }); }
      const n = p.shot ? p.shot.n : w ? sideNow() : cue ? cue.n : told.findIndex((x) => x.s === p.id && x.beat === id), k = cue?.over ? 1 : cue && cue.moves + cue.stands ? Math.min(1, (cue.moved + cue.stood) / (cue.moves + cue.stands)) : 0;
      line.querySelectorAll("[data-seg]").forEach((e) => { const m = +e.dataset.seg, on = m === n; e.setAttribute("aria-current", on ? "step" : "false"); e.querySelector("u").style.width = `${m < n ? 100 : on ? (calm.matches ? 100 : f1(k * 100)) : 0}%`; });
    }
    /* a value set by hand: a mistake on show makes way for it, and time stands still */
    function setByHand(v) { if (p.wrong) show(null); halt(); release(); p.set = v; return draw(); }
    function ticks() { q("ticks").innerHTML = (p.wrong ? [] : p.run.x.beats || []).map((b) => `<i style="left:${f1((b.t / p.run.T) * 100)}%"></i>`).join(""); }
    function turnTo(v, key) { const to = own.held(v); p.view = key; if (calm.matches) { p.look = to; glide = null; } else glide = { from: { yaw: turn(p.look.yaw), pitch: p.look.pitch }, to, at: performance.now(), ms: 420 }; marks(); }

    /* red round a mistake, green round its cure */
    function framing() { const { wrong, cure, shot } = p; ui.classList.toggle("is-why", !!shot); const off = !!((wrong && !cure) || shot?.bad); ui.classList.toggle("is-wrong", off); stage.classList.toggle("is-wrong", off); stage.classList.toggle("is-right", !!(cure || shot?.good)); }
    /* names, pressed buttons and what is hidden */
    function marks() {
      const { wrong, names } = p, tag = q("tag"), press = (b, v) => b.setAttribute("aria-pressed", String(v)), name = (e, k) => e.setAttribute("aria-label", say(k));
      framing(); tag.hidden = !wrong; if (wrong) tag.textContent = `✕ ${say("wrong")} · ${say(names.mistakes[wrong])}`;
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
      strip.hidden = !p.stills || !!p.shot; if (strip.hidden) { strip.innerHTML = ""; return; }
      const { T } = p.run, bs = p.cure ? [{ still: p.cure.to }] : p.wrong ? COURSE.times.stills.map((k) => ({ still: k * T })) : p.run.x.beats || [];
      strip.innerHTML = bs.map((b, i) => { const at = stillOf(i, bs, T), { svg, box, note = "" } = own.still(at, views.iso);
        return `<li><button type="button" data-at="${at.toFixed(2)}"><svg viewBox="${box}" aria-hidden="true">${svg}</svg><span>${i + 1}. ${b.id && p.names.beats[b.id] ? say(p.names.beats[b.id]) : at.toFixed(1) + " s"}${note}</span></button></li>`; }).join("");
    }

    ui.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.do === "play") { if (ended) return tapped(); if (wait > 0) { wait = 0; p.t = p.part ? p.part[0] : 0; } wanted = !p.playing; setPlaying(wanted); }
      else if (d.do === "tap") tapped();
      else if (d.seg) { if (p.shot) tellWhy(+d.seg); else if (slip()) tellSlip(+d.seg); else tellStep(+d.seg); if (!calm.matches) { wanted = true; setPlaying(true); } }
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
    bar.addEventListener("input", () => { release(); setPlaying(false); const [lo, hi] = span(); go(lo + (+bar.value / 1000) * (hi - lo)); });
    bar.addEventListener("change", () => { if (wanted) setPlaying(true); });
    /* across turns the picture; up and down scrolls the page on a touch screen and tilts it with a mouse */
    let grab = null, swept = false; const near = (a, b) => Math.abs(turn(a - b)) < 0.6;
    stage.addEventListener("pointerdown", (e) => { swept = false; if (e.button || p.scene.plate || e.target.closest("button")) return; grab = { x: e.clientX, y: e.clientY, look: own.held(p.look), id: e.pointerId, moved: false }; glide = null; });
    stage.addEventListener("pointermove", (e) => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (!grab.moved) { if (Math.hypot(dx, dy) < 5) return; grab.moved = swept = true; stage.setPointerCapture(e.pointerId); }
      const look = (p.look = own.held({ yaw: grab.look.yaw - dx * 0.5 * (own.mirrored?.() ? -1 : 1), pitch: grab.look.pitch + dy * 0.35 })); p.view = Object.keys(views).find((k) => near(views[k].yaw, look.yaw) && Math.abs(views[k].pitch - look.pitch) < 2) || "free";
      if (!dragged) { dragged = true; store.set("dragged", "1"); } turned(); kick(); });
    if (talks) stage.addEventListener("click", (e) => { if (!swept && !e.target.closest("button")) tapped(true); });
    const drop = () => { grab = null; }; stage.addEventListener("pointerup", drop); stage.addEventListener("pointercancel", drop);
    stage.addEventListener("keydown", (e) => { if (e.target !== stage) return; const m = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
      if (m) { e.preventDefault(); p.look = own.held({ yaw: p.look.yaw + m[0], pitch: p.look.pitch + m[1] }); p.view = "free"; glide = null; turned(); kick(); }
      else if (e.key === " ") { e.preventDefault(); if (talks) tapped(); else { wanted = !p.playing; setPlaying(wanted); } } else if (e.key === "Home") { e.preventDefault(); turnTo(views.iso, "iso"); } });
    function bring(d) {
      if (d.scene) open(d.scene);
      if ("why" in d && why) { tellWhy(Math.min(d.why, tale().length - 1)); if (!calm.matches) { wanted = true; setPlaying(true); } }
      else if ("walk" in d || ("why" in d && talks)) { const n = typeof d.walk === "number" ? d.walk : told.findIndex((x) => x.beat === d.walk && (!d.scene || x.s === d.scene)); tellStep(Math.max(0, n)); if (!calm.matches) { wanted = true; setPlaying(true); } }
      else if ("mistake" in d) show(d.mistake);
      else if (d.beat != null) hold(typeof d.beat === "number" ? home().beats?.[d.beat]?.id : d.beat);
      else if ("beat" in d) { release(); if (p.wrong || talks) show(null); }
      else { beat = undefined; if (p.wrong) send("mistake", { id: p.wrong }); if (p.kept) send("hold", { id: p.kept }); kick(); }
      if (d.say && asides[d.say]) { Object.assign(p, { said: { key: d.say }, walk: false }); cue = null; tapMark(); draw(); }
      if (d.near) bringUp();
    }
    el.addEventListener(`${COURSE.name}-show`, (e) => bring(e.detail || {}));
    window.addEventListener("training-lang", () => { gone.classList.remove("on"); gone.innerHTML = ""; marks(); });
    calm.addEventListener?.("change", () => { p.stills = calm.matches; if (calm.matches) halt(); marks(); });
    const fit = (w, h) => { p.box = [Math.max(80, w), Math.max(80, h)]; };
    new ResizeObserver(([r]) => { fit(r.contentRect.width, r.contentRect.height); own.measure?.(); kick(); }).observe(stage);
    new IntersectionObserver(([r]) => { seen = r.isIntersecting; if (seen) { last = 0; kick(); } }, { rootMargin: "80px" }).observe(stage);
    /* the first picture already fits its frame, before the observer above has spoken */
    if (stage.clientWidth) fit(stage.clientWidth, stage.clientHeight);
    own.begin?.(); ticks(); marks(); setPlaying(wanted); if (el.dataset.start) bring(JSON.parse(el.dataset.start)); else if (talks) tellStep(0); draw();
    const seek = (s) => { release(); halt(); go(s); draw(); };
    el[COURSE.name] = { seek, step: (dt) => { seek(clock() + dt * pace(p.t)); return p.t; }, turn: (yaw, pitch) => { p.look = own.held({ yaw, pitch }); p.view = "free"; draw(); }, get state() { return { scene: p.id, t: p.t, T: p.run.T, wrong: p.wrong, cure: p.cure && { from: p.cure.from, to: p.cure.to, beat: p.cure.beat, own: p.cure.own }, held: p.kept, told: cue ? { n: cue.n, stands: cue.stands, stood: cue.stood } : null, why: p.shot ? { n: p.shot.n, of: tale().length, scene: p.shot.what.scene, ended } : null, view: p.view, playing: p.playing, look: p.look, ...own.state?.() }; } };
  }
  const mountAll = () => document.querySelectorAll(`[data-${COURSE.name}]`).forEach(mount);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll); else mountAll();
})();
