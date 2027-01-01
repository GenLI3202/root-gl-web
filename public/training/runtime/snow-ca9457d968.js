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
      const b = o[k].boot, hip = add(o.pel, mul(o.hipLat, sg * D.hipW)), sh = add(add(o.sc, mul(o.shLat, sg * D.shW)), o[k].slide || V(0, 0, 0));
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
       square 1: seen along the board the trunk stands square to it, whatever the slope, and `side` counts from there; 0: from
              the push of the snow
       touch  the front hand goes down to the front leg, just under the knee: 1 it lies on the front of the shin, −1 round
              behind on the top of the calf, 0 it is where the arms have it
       arms   the hands from the shoulders: {out, fwd, down}, `front` and `rear` may differ */
  const REST = { w: 0.5, knee: 62, lean: 14, side: 0, hips: 8, sh: 12, look: null, down: 6, off: [0, 0], chin: 0, square: 0, touch: 0 };
  /* where on the shin a hand lies: how high, as a share of the way from ankle to knee, and how far round to the outside of the leg, in
     degrees from straight in front or straight behind (behind a bent knee the thigh is in the way); and how far its middle is from the
     middle of the leg: as thick as both are drawn (coat.js), a little pressed in. slide: the shoulder blade goes along with an arm that
     reaches far, so many centimetres */
  const ON_SHIN = { front: [0.84, 30], back: [0.62, 16], apart: 9.5, slide: 8 };
  /* the way of the hand there, k of it done: from beside the body round the outside of the leg, never through it. side: 1 front, −1 back */
  function handToShin(from, leg, boot, b, side, k) {
    const [high, round] = side > 0 ? ON_SHIN.front : ON_SHIN.back, u = norm(sub(leg.mid, boot.ankle)), at = lv(boot.ankle, leg.mid, high), ahead = flat(boot.d, u), out = flat(add(b.f, mul(ahead, -dot(b.f, ahead))), u);
    const way = add(mul(ahead, side * Math.cos(round * deg)), mul(out, Math.sin(round * deg))), goal = add(at, mul(way, ON_SHIN.apart)), by = add(add(at, mul(out, 26)), add(mul(ahead, side * 8), mul(u, 8)));
    return lv(lv(from, by, k), lv(by, goal, k), k);
  }
  function ride(sl, b, push, o, boots = {}) {
    const p = { ...REST, ...o }, e = norm(push), bite = Math.sin(Math.min(1, Math.abs(b.phi) / 7) * 90 * deg) * Math.sign(b.phi);
    const base = b.at(lerp(-BOARD.foot, BOARD.foot, p.w), bite * BOARD.waist, 0);
    const foot = add(base, add(mul(b.t0, p.off[0]), mul(b.f0, p.off[1])));
    const F = boots.F || bootOn(b, 1), Rr = boots.R || bootOn(b, -1);
    const fw = flat(b.f, e), tw = flat(b.t0, e);
    const T0 = add(mul(e, Math.cos(p.lean * deg)), mul(tw, Math.sin(p.lean * deg))), T = norm(add(T0, mul(fw, Math.sin(p.side * deg) - (p.square * dot(T0, b.f)) / dot(fw, b.f))));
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
      const there = Math.abs(p.touch), kL = add(F.d, mul(e, 0.15)), rest = hand(-1, af), free = add(mul(front, -0.7), mul(T, -1));
      const down = there ? handToShin(rest, ik(add(pel, mul(hipLat, -D.hipW)), F.ankle, D.thigh, D.shank, kL), F, b, Math.sign(p.touch), there) : rest;
      const from = add(sc, mul(shLat, -D.shW)), slide = there ? mul(norm(sub(down, from)), ON_SHIN.slide * clamp01((len(sub(down, from)) - 40) / 20)) : null;
      P = figure({ pel, sc, head: add(sc, mul(headDir, 19)), gaze, headUp: headDir, hipLat, shLat,
        L: { boot: F, kp: kL, hand: down, slide, ep: there ? lv(free, add(mul(b.f0, 1), mul(front, -0.25)), there) : free },
        R: { boot: Rr, kp: add(Rr.d, mul(e, 0.15)), hand: hand(1, ar), ep: add(mul(front, -0.7), mul(T, -1)) } });
      const m = sub(massOf(P), foot), miss = sub(m, mul(e, dot(m, e)));
      const both = [P.L, P.R], on = both.filter((s) => s.boot.on), legs = (on.length ? on : both).map((s) => len(sub(s.hip, s.ankle))), got = legs.reduce((x, y) => x + y, 0) / legs.length;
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
       roll   the shoulders' turn about the spine, for rolling over      face   how far hips and chest turn from the toes toward the nose, for sitting      pel, sc, head   hF, hR (hands)   eF, eR (which way the elbows point)
       kF, kR (which way the knees point)   gz (where the eyes go) */
  const KEY0 = { roll: 0, board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0, spin: 0 } };
  const TRIPLES = ["pel", "sc", "head", "hF", "hR", "eF", "eR", "kF", "kR", "gz"], TURNS = ["p", "q", "h", "turn", "phi", "th", "spin"];
  function poseKeys(keys) {
    const T = keys[keys.length - 1].t, full = keys.reduce((out, k) => [...out, { ...(out[out.length - 1] || KEY0), ...k, board: { ...(out.length ? out[out.length - 1].board : KEY0.board), ...(k.board || {}) } }], []);
    const curve = (get) => track(full.map((k) => [k.t, get(k)]), T, false);
    const tri = Object.fromEntries(TRIPLES.map((n) => [n, [0, 1, 2].map((i) => curve((k) => (k[n] || [0, 0, 0])[i]))]));
    const roll = curve((k) => k.roll || 0), face = curve((k) => k.face || 0), bd = Object.fromEntries(TURNS.map((n) => [n, curve((k) => k.board[n] || 0)]));
    return (t) => ({ ...Object.fromEntries(TRIPLES.map((n) => [n, tri[n].map((f) => f(t))])), roll: roll(t), face: face(t), board: Object.fromEntries(TURNS.map((n) => [n, bd[n](t)])) });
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
    const face = (v, k) => (key.face ? spin(v, sl.N, key.face * k * deg) : v), hipLat = flat(face(mul(b.f, -1), 0.8), T), shLat = key.roll ? flat(spin(mul(f0, -1), t0, key.roll * deg), T) : flat(face(add(mul(f0, -1), mul(b.f, -0.4)), 1), T);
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
      { t: t0 + 0.95, board: { phi: -48, h: 15, p: 3 }, pel: [-55, 0, 13], sc: [-97, 0, 34], head: [-105, 0, 51], hF: [-79, 7, 48], hR: [-79, -7, 48], ...FISTS, kF: [0.2, 0.2, 1], kR: [0.2, -0.2, 1], gz: [0.75, 0, 0.62] },
      { t: t0 + 1.4, board: { phi: -52, h: 21, p: 2 }, pel: [-57, 0, 15], sc: [-103, 0, 22], head: [-114, 0, 37], hF: [-87, 7, 38], hR: [-87, -7, 38], ...FISTS, gz: [0.7, 0, 0.7] },
      { t: t0 + 2.3, board: { phi: -44, h: 9, p: 0 }, pel: [-56, 0, 13], sc: [-101, 0, 25], head: [-111, 0, 41], hF: [-85, 7, 40], hR: [-85, -7, 40], ...FISTS, gz: [0.75, 0, 0.62] },
      { t: t0 + 3.1, board: { phi: -34, h: 0 }, pel: [-50, 0, 12], sc: [-52, 0, 63], head: [-44, 0, 80], hF: [-28, 10, 52], hR: [-28, -10, 52], ...FISTS, ...KNEES_UP, gz: [1, 0.1, -0.12] },
    ],
    /* forwards onto knees, then forearms and front, from the toe edge */
    front: (t0) => [
      { t: t0 + 0.3, board: { phi: 34 }, pel: [18, 0, 60], sc: [44, 0, 104], head: [56, 0, 118], hF: [68, 12, 88], hR: [68, -12, 88], ...FISTS, kF: [1, 0.2, 0], kR: [1, -0.2, 0], gz: [0.9, 0, -0.42] },
      { t: t0 + 0.56, board: { phi: 72 }, pel: [44, 0, 44], sc: [80, 0, 80], head: [95, 0, 91], hF: [104, 12, 58], hR: [104, -12, 58], ...FISTS, ...KNEES_ON, gz: [0.95, 0, -0.3] },
      { t: t0 + 0.86, board: { phi: 86, h: 4, p: -3 }, pel: [82, 0, 30], sc: [130, 0, 31], head: [147, 0, 42], hF: [156, 11, 8], hR: [156, -11, 8], eF: [0, 0.8, -0.8], eR: [0, -0.8, -0.8], kF: [0, 0.1, -1], kR: [0, -0.1, -1], gz: [0.96, 0, 0.1] },
      { t: t0 + 1.3, board: { phi: 106, h: 11, p: 2 }, pel: [92, 0, 14], sc: [141, 0, 23], head: [158, 0, 35], hF: [168, 12, 7], hR: [168, -12, 7], eF: [-0.4, 1, -0.15], eR: [-0.4, -1, -0.15], kF: [-0.4, 0.1, -1], kR: [-0.4, -0.1, -1], gz: [0.96, 0, 0.18] },
      { t: t0 + 2.1, board: { phi: 108, h: 13, p: 5 }, pel: [94, 0, 14], sc: [143, 0, 22], head: [160, 0, 34], hF: [170, 12, 7], hR: [170, -12, 7], gz: [0.96, 0, 0.18] },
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
        dur: 7, loop: false, wide: 258, sway: [[0, 0], [1.6, 0], [3.4, -39]],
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
    corner: null, slope: 9, good: "goodFall", dur: 5, loop: false, cam: [38, 14], sides: [-225, null], noWeight: true, tall: 214, wide: 236,
    keys: { ...HEEL_SLIP, v: stopAt(70, 1.3) }, hand: [{ from: 1.3, hold: true, keys: FALLS.back(1.3) }],
    beats: [{ t: 0, id: "low", still: 1.6 }, { t: 1.72, id: "sit", still: 1.9 }, { t: 2.05, id: "roll", still: 2.45 }, { t: 3, id: "wait", still: 4.4 }],
    mistakes: { hands: { hand: [{ from: 1.3, hold: true, keys: FALLS.backHands(1.3) }], alert: [{ t: 1.82, at: ["L.hand", "R.hand"] }], dur: 4 }, stiff: { hand: [{ from: 1.3, hold: true, keys: FALLS.backStiff(1.3) }], alert: [{ t: 1.78, at: ["head"] }], dur: 4 } },
  };
  SCENES.fall_front = {
    corner: null, slope: 9, good: "goodFall", dur: 4.6, loop: false, cam: [142, 14], sideYaw: 180, sides: [-225, null], noWeight: true, tall: 214, wide: 236,
    keys: { ...TOE_SLIP, v: stopAt(70, 1.3) }, hand: [{ from: 1.3, hold: true, keys: FALLS.front(1.3) }],
    beats: [{ t: 0, id: "low", still: 1.6 }, { t: 1.7, id: "knees", still: 1.86 }, { t: 2, id: "arms", still: 2.16 }, { t: 2.35, id: "lift", still: 3.2 }],
    mistakes: { hands: { hand: [{ from: 1.3, hold: true, keys: FALLS.frontHands(1.3) }], alert: [{ t: 1.84, at: ["L.hand", "R.hand"] }], dur: 4 } },
  };
  /* ── getting up ── */
  SCENES.up_heel = {
    corner: "feet", slope: 9, dur: 8, loop: false, cam: [38, 14], sides: [-225, null], noWeight: true, tall: 214, wide: 236,
    keys: { ...HEEL_SLIP, phi: -20, v: [[0, 0], [6.6, 0], [8, 30]] }, hand: [{ from: 0, fresh: true, keys: RISE.heel }],
    beats: [{ t: 0, id: "dig", still: 0.6 }, { t: 1.3, id: "close", still: 2.4 }, { t: 2.8, id: "hands", still: 3.3 }, { t: 3.6, id: "rock", still: 4.3 }, { t: 4.8, id: "stand", still: 7 }],
    mistakes: {},
  };
  SCENES.up_toe = {
    corner: "feet", slope: 9, dur: 7.8, loop: false, cam: [142, 14], sideYaw: 180, sides: [-225, null], noWeight: true, tall: 214, wide: 236,
    keys: { ...TOE_SLIP, phi: 20, v: [[0, 0], [6.5, 0], [7.8, 30]] }, hand: [{ from: 0, fresh: true, keys: RISE.toe }],
    beats: [{ t: 0, id: "dig", still: 0.6 }, { t: 1.2, id: "hands", still: 2.3 }, { t: 2.6, id: "push", still: 3.9 }, { t: 4.4, id: "stand", still: 6.8 }],
    mistakes: {},
  };

  const NOW = 6;   /* the rider faces up the hill from here on */
  SCENES.up_roll = {
    corner: null, slope: 9, dur: 12, loop: false, cam: [58, 24], sides: [-225, null], noWeight: true, tall: 236, wide: 262, thumb: 3,
    keys: { ...TOE_SLIP, psi: [[0, -90], [NOW - 0.0002, -90], [NOW - 0.0001, 90], [12, 90]], phi: 20, v: [[0, 0], [11, 0], [12, 20]] },
    hand: [{ from: 0, fresh: true, keys: ROLL }, { from: NOW, fresh: true, keys: RISE.toe.slice(1).map((k) => ({ ...k, t: k.t - 1.2 + NOW })) }],
    beats: [{ t: 0, id: "lie", still: 1.6 }, { t: 1.8, id: "swing", still: 3.05 }, { t: 3.4, id: "front", still: 4.3 }, { t: 4.5, id: "knees", still: 5.9 }, { t: 6.2, id: "stand", still: 11 }],
    mistakes: {},
  };
  /* ── standing on the board, on the flat ── */
  SCENES.stance = {
    corner: "feet", named: true, slope: 0, dur: 14, loop: true, cam: [48, 14], tall: 226, wide: 200,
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
      flat: { dur: 6, loop: false, wide: 258, sway: [[0, 0], [1, 0], [2.8, -24]], keys: { psi: -90, v: [[0, 0], [1, 20], [2.2, 120], [2.42, 80], [2.9, 20], [3.4, 0]], phi: [[0, -22], [1.2, -14], [2, -3], [2.25, 5]], knee: [[0, 64], [2.2, 40]] }, hand: [{ from: 2.25, hold: true, keys: FALLS.front(2.25) }], alert: [{ t: 2.25, at: ["foot"] }] },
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
      flat: { dur: 6, loop: false, wide: 258, sway: [[0, 0], [1, 0], [2.8, 24]], keys: { psi: 90, v: [[0, 0], [1, 20], [2.2, 120], [2.42, 80], [2.9, 20], [3.4, 0]], phi: [[0, 22], [1.2, 14], [2, 3], [2.25, -5]], knee: [[0, 54], [2.2, 30]] }, hand: [{ from: 2.25, hold: true, keys: FALLS.slam(2.25) }], alert: [{ t: 2.25, at: ["foot"] }, { t: 2.73, at: ["head"] }] },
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
      swing: { dur: 13, sway: [[0, 0], [5.4, 0], [7.8, -34], [10.6, -30], [12.6, 0]], keys: { sh: [[0, 0], [1.6, 74], [4.4, 70], [6.5, 0], [8.2, -74], [10.6, -70], [12.4, 0]], hips: [[0, 0], [1.6, 30], [4.4, 30], [6.5, 0], [8.2, -30], [10.6, -30], [12.4, 0]], psi: [[0, 90], [2.4, 46], [4.4, 58], [6, 90], [8.4, 134], [10.6, 122], [12, 92]], look: [[0, 160], [1, 70], [4.4, 70], [6.2, 165], [7.2, 290], [10.6, 290], [12.2, 190]] } },
      flat: { dur: 6.5, loop: false, wide: 258, sway: [[0, 0], [1.6, 0], [3.4, 39]], keys: { psi: [[0, 90], [1.4, 80], [2.8, 78]], go: [[0, 0], [1.2, 30], [2.8, 46], [4, 20]], v: [[0, 30], [1.4, 120], [2.8, 170], [3.05, 110], [3.5, 30], [4.2, 0]], phi: [[0, 20], [1.4, 10], [2.5, 3], [2.8, -5]], w: [[0, 0.5], [2.8, 0.6]], knee: [[0, 56], [2.8, 32]], look: 110, sh: 16, hips: 6, lean: 4 },
        hand: [{ from: 2.8, hold: true, keys: FALLS.slam(2.8) }], alert: [{ t: 2.8, at: ["foot"] }, { t: 3.28, at: ["head"] }] },
    },
  };

  /* ── what protects: a rider standing still while one thing after another is pointed out (boots, board and bindings: gear.js) ── */
  const SHOWN = { psi: -90, knee: 34, lean: 9, look: -30, sh: 4, hips: 2, down: 2 };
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
  /* A turn is seen from beside the hill, downhill to the right: the eye goes along with a quarter of the board's turning, so
     the board shows its length and the rider the front of the body from the first moment to the last */
  const BESIDE = { cam: [0, 25], pan: 0.3, patch: { up: 330, down: 380, left: 262, right: 400 } };
  const TO_TOE = {
    psi: wait([[0, -84], [1.2, -80], [2.3, -68], [3.2, -34], [3.9, 0], [4.9, 40], [6, 74], [7.2, 88], [8.6, 90]]),
    go: wait([[0, -58], [1.2, -64], [2.3, -58], [3.2, -36], [3.9, -14], [4.9, 18], [6, 46], [7.2, 42], [8.2, 10], [8.6, 5]]),
    v: wait([[0, 70], [1.2, 105], [2.3, 140], [3.2, 200], [3.9, 245], [4.9, 240], [6, 180], [7.2, 70], [8.1, 0], [8.6, 0]]),
    phi: wait([[0, -17], [1.4, -13], [2.4, -8], [3.15, 0], [3.8, 2], [4.4, 7], [5.2, 13], [6.2, 19], [7.4, 24], [8.6, 22]]),
    w: wait([[0, 0.5], [1.4, 0.54], [2.4, 0.62], [3.9, 0.62], [5.4, 0.54], [7, 0.5]]),
  };
  SCENES.turn_toe = {
    ...BESIDE, slope: 9, dur: 9.8, loop: false, thumb: 5.4,
    keys: { ...TO_TOE, square: 1, knee: wait([[0, 68], [2, 60], [3.3, 46], [4.6, 56], [6.2, 66], [8.6, 58]]), lean: wait([[0, 17], [2.4, 15], [4.4, 6], [8.6, 4]]),
      look: [[0, -72], [0.7, -76], [1.3, -138], [1.9, -138], [2.7, -40], [3.1, -8], [4.2, 34], [5.6, 66], [7.2, 88], [8.4, 110], [9.4, 150]], sh: [[0, 10], [0.7, 12], [1.3, 38], [1.9, 38], [2.8, 20], [3.8, 24], [5.8, 22], [7.8, 10], [9.4, 4]], hips: [[0, 6], [1.3, 16], [1.9, 16], [3.8, 14], [5.8, 12], [7.8, 4]], down: 4 },
    beats: [{ t: 0, id: "cross", still: 0.5 }, { t: 0.8, id: "look", still: 1.6 }, { t: 3.3, id: "flat", still: 4 }, { t: 4.3, id: "wait", still: 4.7 }, { t: 5.1, id: "edge", still: 5.8 }, { t: 6.8, id: "finish", still: 7.6 }],
    mistakes: {
      rush: { wide: 258, sway: [[0, 0], [1.6, 0], [3.4, -22]], dur: 6, loop: false, keys: { phi: [[0, -17], [1.4, -12], [2.1, -4], [2.45, 6]], v: [[0, 70], [1.2, 105], [2.45, 150], [2.7, 100], [3.2, 20], [3.8, 0]], psi: [[0, -84], [1.2, -80], [2.45, -62], [6, -58]], look: -60, sh: [[0, 10], [2.4, 40]] },
        hand: [{ from: 2.45, hold: true, keys: FALLS.front(2.45) }], alert: [{ t: 2.45, at: ["foot"] }] },
      back: { dur: 7, loop: false, keys: { w: [[0, 0.46], [1.6, 0.26], [7, 0.2]], psi: [[0, -84], [1.4, -78], [3, -44], [4.4, -18], [7, -8]], go: [[0, -58], [1.4, -62], [3, -40], [4.4, -18], [7, -8]], phi: [[0, -16], [2, -9], [4, -5], [7, -4]], v: [[0, 70], [1.4, 110], [3, 220], [4.4, 360], [7, 520]], side: [[0, 0], [1.6, -27], [7, -33]], knee: [[0, 60], [2, 34], [7, 30]], th: [[0, 0], [2, 3], [7, 5]], look: -20, sh: 6 } },
      /* folded at the hips with the legs long, eyes on the snow: the chest goes down for the edge, the knees do not */
      waist: { sway: [[0, 0], [5.8, 0], [7.8, -10], [9.4, -10], [10.6, 0]], keys: { phi: wait([[0, -17], [1.4, -13], [2.4, -8], [3.15, 0], [3.8, 2], [4.4, 6], [5.2, 8], [6.2, 10], [7.4, 11], [8.6, 10]]), v: wait([[0, 70], [1.2, 105], [2.3, 140], [3.2, 200], [3.9, 245], [4.9, 250], [6, 215], [7.2, 140], [8.6, 90]]),
        lean: wait([[0, 17], [2.4, 15], [3.6, 24], [5, 58], [8.6, 62]]), knee: wait([[0, 68], [2, 60], [3.3, 42], [4.8, 18], [8.6, 12]]), down: wait([[0, 4], [3.6, 12], [4.8, 52], [8.6, 58]]), chin: wait([[0, 0], [3.6, 4], [4.8, 30], [8.6, 34]]), offT: wait([[0, 0], [3.6, 0], [5, -10], [8.6, -12]]) } },
      /* he only sinks, his hips stay behind over the old edge; the board does not come round, so the shoulders are to do it */
      twist: { dur: 7.5, still: 1.7, loop: false, pan: 0.38, beats: [{ t: 0 }, { t: 0.9, spot: "hips" }, { t: 2.1, spot: null }], keys: { knee: [[0, 68], [1, 104], [2.3, 100], [3.2, 62], [4.6, 54], [7.5, 56]], lean: [[0, 17], [1, 16], [2.6, 14], [4.4, 6], [7.5, 4]], offT: [[0, 0], [1, -6], [2.5, -6], [3.2, 0], [7.5, 0]], w: [[0, 0.5], [1, 0.44], [2.6, 0.44], [3.8, 0.52]], sh: [[0, 0], [1.4, -30], [2, 78], [3.4, 84], [4.4, 30], [7.5, 0]], hips: [[0, 0], [2, 30], [3.4, 36], [7.5, 0]], psi: [[0, -84], [2, -80], [2.9, -70], [3.6, 30], [4.4, 96], [7.5, 92]], go: [[0, -58], [2, -56], [3.4, -30], [4.4, -4], [7.5, 0]], phi: [[0, -16], [2.4, -12], [3.1, 0], [3.8, 14], [4.6, 26], [7.5, 24]], v: [[0, 70], [2, 130], [3.4, 190], [4.6, 130], [6, 10], [7.5, 0]], look: [[0, -70], [2, 10], [4, 60], [7.5, 120]] } },
    },
  };
  SCENES.turn_heel = {
    ...BESIDE, slope: 9, dur: 9.8, loop: false, thumb: 5.6,
    keys: { ...neg(TO_TOE, ["psi", "go", "phi"]), square: 1, knee: wait([[0, 58], [2, 52], [3.3, 42], [4.6, 60], [6.2, 78], [8.6, 70]]), lean: wait([[0, 4], [2.4, 6], [4.4, 13], [6, 17]]),
      look: [[0, 100], [0.7, 104], [1.3, 176], [1.9, 176], [2.7, 92], [3.1, 56], [4, 6], [4.8, -28], [5.6, -58], [7.2, -76], [8.4, -50], [9.4, -20]], sh: [[0, 24], [0.7, 22], [1.3, 6], [1.9, 6], [2.8, 34], [3.8, 34], [5.8, 20], [7.8, 8], [9.4, 4]], hips: wait([[0, 8], [2.6, 18], [5, 10], [7, 4]]), down: 4 },
    beats: SCENES.turn_toe.beats,
    mistakes: {
      rush: { wide: 266, dur: 6, loop: false, keys: { phi: [[0, 17], [1.4, 12], [2.1, 4], [2.45, -6]], v: [[0, 70], [1.2, 105], [2.45, 150], [2.7, 100], [3.2, 20], [3.8, 0]], psi: [[0, 84], [1.2, 80], [2.45, 62], [6, 58]], look: 80, sh: 20 },
        hand: [{ from: 2.45, hold: true, keys: FALLS.slam(2.45) }], alert: [{ t: 2.45, at: ["foot"] }, { t: 2.93, at: ["head"] }] },
      back: { dur: 7, loop: false, keys: { w: [[0, 0.46], [1.6, 0.26], [7, 0.2]], psi: [[0, 84], [1.4, 78], [3, 44], [4.4, 18], [7, 8]], go: [[0, 58], [1.4, 62], [3, 40], [4.4, 18], [7, 8]], phi: [[0, 16], [2, 9], [4, 5], [7, 4]], v: [[0, 70], [1.4, 110], [3, 220], [4.4, 360], [7, 520]], side: [[0, 0], [1.6, -27], [7, -33]], knee: [[0, 52], [2, 30], [7, 26]], th: [[0, 0], [2, 3], [7, 5]], look: [[0, 88], [2, 60], [3.6, 24], [7, 14]], sh: 20 } },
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
    ...BESIDE, slope: 9, dur: 8, loop: true, thumb: 2.8, keys: { ...LINK, ...LINK_BODY }, beats: LINK_BEATS,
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
  SCENES.round = { ...BESIDE, slope: 10, dur: 10, loop: true, thumb: 3.4, wide: 214,
    keys: { psi: [[0, -88], [1, -78], [2.5, 0], [4, 74], [5, 88], [6, 78], [7.5, 0], [9, -74]], go: [[0, -66], [1, -72], [2.5, -16], [4, 42], [5, 66], [6, 72], [7.5, 16], [9, -42]], v: [[0, 120], [2.5, 270], [4, 220], [5, 120], [7.5, 270], [9, 220]],
      phi: [[0, -23], [0.8, -15], [1.6, 0], [2.5, 2], [3, 9], [4, 21], [5, 23], [5.8, 15], [6.6, 0], [7.5, -2], [8, -9], [9, -21]], w: [[0, 0.5], [1.7, 0.6], [3.4, 0.53], [5, 0.5], [6.7, 0.6], [8.4, 0.53]],
      knee: [[0, 82], [1.6, 46], [3.8, 68], [5, 68], [6.6, 46], [9, 82]], lean: [[0, 17], [1.6, 12], [3, 5], [5, 4], [6.6, 9], [8.2, 16]], look: [[0, -60], [1, -4], [2.5, 50], [4, 88], [5.4, 74], [6.4, 26], [7.6, -34], [9, -84]], sh: [[0, 10], [2, 20], [4, 20], [5.4, 26], [7, 32], [8.2, 22], [9.4, 10]], hips: 10, down: 4 },
    beats: [{ t: 0, id: "high", still: 1.2 }, { t: 1.6, id: "fall", still: 2.4 }, { t: 3.2, id: "close", still: 4.4 }, { t: 5, id: "again", still: 6 }], mistakes: { straight: { ...SCENES.link.mistakes.straight, dur: 8 } } };
  SCENES.steep = { ...BESIDE, slope: 18, dur: 7.2, loop: true, thumb: 5.6, wide: 214,
    keys: { psi: [[0, -90], [0.8, -76], [1.7, 0], [2.6, 74], [3.6, 90], [4.4, 76], [5.3, 0], [6.2, -74]], go: [[0, -48], [0.8, -62], [1.7, -14], [2.6, 34], [3.6, 48], [4.4, 62], [5.3, 14], [6.2, -34]], v: [[0, 110], [1.7, 230], [2.6, 212], [3.6, 110], [5.3, 230], [6.2, 212]],
      phi: [[0, -36], [0.7, -20], [1.15, 0], [1.75, 2], [2.25, 14], [2.85, 32], [3.6, 36], [4.3, 20], [4.75, 0], [5.35, -2], [5.85, -14], [6.45, -32]], w: [[0, 0.5], [1.2, 0.62], [2.4, 0.54], [3.6, 0.5], [4.8, 0.62], [6, 0.54]],
      square: 1, knee: [[0, 82], [0.75, 102], [1.15, 98], [1.6, 74], [2, 54], [2.9, 56], [3.6, 64], [4.4, 94], [5, 102], [5.9, 86], [6.5, 76]], lean: [[0, 19], [1.1, 22], [2.1, 14], [2.9, 5], [3.6, 5], [4.7, 18], [5.6, 20], [6.4, 19]], look: [[0, -40], [0.8, 0], [1.8, 50], [2.8, 80], [3.8, 66], [4.4, 36], [5.2, -14], [6.4, -76]], sh: [[0, 10], [1.4, 22], [3, 22], [4.6, 34], [5.6, 24], [6.6, 10]], hips: 12, down: 8 },
    beats: [{ t: 0, id: "slow", still: 0.2 }, { t: 0.8, id: "commit", still: 1.5 }, { t: 1.75, id: "brake", still: 3 }, { t: 3.8, id: "again", still: 4.8 }],
    /* leaning back up the hill: the board will not come round and runs straight down */
    mistakes: { back: { dur: 5.4, loop: false, keys: { w: [[0, 0.44], [0.8, 0.26], [5.4, 0.18]], side: [[0, 0], [0.9, -30], [5.4, -36]], knee: [[0, 74], [1.2, 34], [5.4, 26]], th: [[0, 0], [1.6, 3], [5.4, 6]], psi: [[0, -90], [0.8, -78], [2, -34], [3, -14], [5.4, -6]], go: [[0, -48], [0.8, -60], [2, -30], [3, -13], [5.4, -6]],
      phi: [[0, -34], [0.9, -14], [2, -5], [5.4, -4]], v: [[0, 110], [0.8, 150], [2, 320], [5.4, 760]], look: [[0, -40], [2, -14]], sh: 8, lean: [[0, 18], [2, 8]] } } } };
  /* ── the shin tap ──
     A drill for steeper ground: low at the edge change, the legs grow long again in the turn. Going onto the toes the front hand lies
     on the front of the front shin, going onto the heels it reaches round to the top of the calf; the third change shows why it works,
     with the way of the force from the shin to the edge; the fourth is small, the hand no longer goes all the way. One turn is TAP_ONE
     seconds, and every other one is the first in a mirror. */
  const TAP_ONE = 4.2, chain = (...turns) => turns.flatMap((keys, n) => keys.filter((_, i) => i || !n).map(([t, v]) => [t + n * TAP_ONE, v]));
  const TAP_TO_TOE = {
    psi: [[0, -84], [0.6, -80], [1.5, -58], [2.5, 0], [3.4, 60], [4.2, 84]], go: [[0, -56], [0.6, -62], [1.5, -48], [2.5, -14], [3.4, 26], [4.2, 56]],
    phi: [[0, -26], [0.6, -22], [1.4, -8], [1.95, 0], [2.5, 2], [2.9, 9], [3.5, 22], [4.2, 26]], v: [[0, 110], [0.6, 120], [1.5, 185], [2.5, 235], [3.4, 205], [4.2, 110]],
  };
  const TAP_TO_HEEL = neg(TAP_TO_TOE, ["psi", "go", "phi"]), tapped = (k) => chain(TAP_TO_TOE[k], TAP_TO_HEEL[k], TAP_TO_TOE[k], TAP_TO_HEEL[k]);
  const TAP_KNEE = [[0, 62], [0.5, 66], [1.5, 118], [2.2, 115], [2.45, 101], [2.75, 82], [3.5, 64], [4.2, 56]], TAP_LEAN = [[0, 17], [0.5, 18], [1.5, 26], [2.6, 26], [3.5, 9], [4.2, 4]], TAP_SIDE = [[0, 0], [0.5, 0], [1.5, 30], [2.3, 30], [3.5, 0], [4.2, 0]], TAP_W = [[0, 0.5], [0.9, 0.58], [1.6, 0.67], [2.5, 0.66], [3.4, 0.56], [4.2, 0.5]];
  SCENES.tap = {
    ...BESIDE, corner: "leg", slope: 14, dur: 4 * TAP_ONE, loop: false, thumb: 2.05, tall: 280,
    keys: { psi: tapped("psi"), go: tapped("go"), phi: tapped("phi"), v: tapped("v"), square: 1,
      w: chain(TAP_W, TAP_W, TAP_W, [[0, 0.5], [1.6, 0.62], [2.5, 0.62], [4.2, 0.5]]),
      knee: chain(TAP_KNEE, [[0, 56], [0.5, 60], [1.5, 114], [2.6, 112], [3.6, 78], [4.2, 64]], TAP_KNEE, [[0, 56], [0.5, 60], [1.5, 84], [2.4, 82], [3.5, 70], [4.2, 64]]),
      lean: chain(TAP_LEAN, [[0, 4], [0.5, 5], [1.5, 22], [2.6, 21], [3.5, 18], [4.2, 17]], TAP_LEAN, [[0, 4], [1.5, 13], [2.5, 15], [4.2, 17]]),
      side: chain(TAP_SIDE, [[0, 0], [0.5, 0], [1.5, 24], [2.6, 21], [3.5, 0], [4.2, 0]], TAP_SIDE, [[0, 0], [1.5, 6], [2.5, 4], [3.5, 0], [4.2, 0]]),
      offT: [[0, 0], [1, 0], [1.7, 6], [2.4, 0], [5.2, 0], [5.9, -6], [6.8, -8], [7.6, 0], [9.4, 0], [10.1, 6], [10.8, 0], [16.8, 0]],
      touch: [[0, 0], [0.6, 0], [1.6, 1], [2.25, 1], [3.3, 0], [4.8, 0], [5.85, -1], [6.8, -1], [7.7, 0], [9, 0], [10, 1], [10.65, 1], [11.7, 0], [13.4, 0], [14.1, -0.3], [15.1, -0.3], [15.9, 0]],
      look: [[0, -60], [0.8, -30], [1.6, 10], [2.5, 46], [3.4, 74], [4.2, 84], [5, 30], [5.8, -10], [6.7, -46], [7.6, -74], [8.4, -60], [9.2, -30], [10, 10], [10.9, 46], [11.8, 74], [12.6, 84], [13.4, 30], [14.2, -10], [15.1, -46], [16, -74], [16.8, -60]],
      sh: [[0, 10], [1.5, 20], [2.5, 20], [4.2, 16], [5.7, 24], [6.7, 20], [8.4, 10], [9.9, 20], [10.9, 20], [12.6, 16], [14.1, 22], [15.1, 18], [16.8, 10]], hips: 10, down: 6 },
    beats: [{ t: 0, id: "front", still: 2.05, spot: "shin" }, { t: 2.8, id: "rise", still: 3.9, spot: null }, { t: 4.7, id: "back", still: 6.3, spot: "shin" }, { t: 8.5, id: "works", still: 11.3, spot: null }, { t: 12.3, id: "small", still: 14.8, spot: null }],
    /* the force goes its way while the third turn begins: down the shin, through the boot to the toe edge, along it to the nose */
    marks: (cam, S, t) => { const u = t - 2 * TAP_ONE; return u < 1.7 || u > 3.9 ? "" : forceSvg(cam, [lv(S.P.L.ankle, S.P.L.knee, 0.92), lv(S.P.L.ankle, S.P.L.knee, 0.3), S.b.at(BOARD.foot, BOARD.waist, 1), S.b.at(BOARD.eff + 6, BOARD.tip, 2)], clamp01((u - 1.7) / 0.9), SNOW.toe); },
    mistakes: {
      /* the hand is there, the hips are not: they stay behind the heel edge, and the board slides on across */
      squat: { dur: 5.2, beats: [{ t: 0 }, { t: 1.4, spot: "hips" }], keys: { psi: [[0, -84], [0.6, -80], [1.6, -64], [2.6, -58], [3.8, -62], [5.2, -70]], go: [[0, -56], [0.6, -60], [1.6, -44], [2.6, -30], [5.2, -20]], phi: [[0, -26], [0.6, -22], [1.6, -11], [3.8, -12], [5.2, -16]], v: [[0, 110], [1.6, 160], [3, 170], [5.2, 120]],
        w: [[0, 0.5], [1.6, 0.42], [5.2, 0.42]], knee: [[0, 62], [0.5, 66], [1.5, 122], [5.2, 122]], lean: [[0, 17], [1.5, 11], [5.2, 11]], side: [[0, 0], [0.5, 0], [1.5, 10], [5.2, 10]], offT: [[0, 0], [1.5, -6], [5.2, -6]], touch: [[0, 0], [0.6, 0], [1.6, 1], [5.2, 1]], look: [[0, -60], [1.6, -20], [5.2, -20]], sh: [[0, 10], [1.6, 14]], hips: 8 } },
      /* legs straight, only the trunk tips toward the nose: the hips go back to make up for it, and the front foot has no more to carry */
      fold: { dur: 5, tall: 290, beats: [{ t: 0 }, { t: 1.4, spot: "hips" }], keys: { psi: [[0, -84], [0.6, -80], [1.6, -52], [2.6, -24], [3.8, -13], [5, -9]], go: [[0, -56], [0.6, -60], [1.6, -44], [2.6, -22], [3.8, -12], [5, -9]], phi: [[0, -26], [0.6, -20], [1.6, -6], [2.6, -4], [5, -4]], v: [[0, 110], [1.6, 190], [2.6, 280], [5, 520]],
        w: [[0, 0.5], [1.5, 0.3], [5, 0.3]], knee: [[0, 62], [0.5, 60], [1.5, 20], [5, 18]], lean: [[0, 17], [1.5, 20], [5, 20]], side: [[0, 0], [0.5, 0], [1.5, 66], [5, 66]], offT: 0, touch: [[0, 0], [0.5, 0], [1.6, 1], [5, 1]], look: [[0, -60], [1.6, -10], [5, 0]], sh: [[0, 10], [1.6, 14]], hips: 8 } },
    },
  };
  /* switch: the same turns with the tail leading */
  const tail = (keys) => keys.map(([t, v]) => [t, v + 180]);
  SCENES.switch_link = { ...BESIDE, cam: [180, 25], patch: { ...BESIDE.patch, left: BESIDE.patch.right, right: BESIDE.patch.left }, slope: 8, tailFirst: true, dur: 8, loop: true, thumb: 2.8,
    keys: { ...LINK, psi: tail(LINK.psi), phi: flip(LINK.phi), w: LINK.w.map(([t, v]) => [t, 1 - v]), knee: [[0, 64], [1.3, 46], [2.9, 78], [4, 76], [5.3, 46], [6.9, 64]], lean: [[0, 4], [1.3, 9], [2.4, 16], [4, 17], [5.3, 12], [6.6, 5]], look: LINK_BODY.look, sh: flip(LINK_BODY.sh), hips: -10, down: 4 },
    beats: SCENES.link.beats, mistakes: { twist: { keys: { sh: 60, hips: 30, w: 0.66 } } } };
  /* a carve: the board runs along its own edge, so the path and the nose point the same way and the track is one thin line */
  const CARVE = [[0, -48], [0.7, -40], [2, 0], [3.3, 40], [4, 48], [4.7, 40], [6, 0], [7.3, -40]];
  SCENES.carve = { ...BESIDE, slope: 9, dur: 8, loop: true, thumb: 3.2, wide: 220,
    keys: { psi: CARVE, go: CARVE, v: [[0, 520], [2, 600], [4, 520], [6, 600]], phi: [[0, -30], [0.5, -18], [0.95, 0], [1.5, 20], [2.4, 38], [3.4, 38], [4.4, 20], [4.95, 0], [5.5, -20], [6.4, -38], [7.4, -38]], w: [[0, 0.5], [1, 0.54], [3, 0.5], [5, 0.54], [7, 0.5]],
      knee: [[0, 74], [0.95, 44], [2.6, 78], [3.6, 76], [4.95, 44], [6.6, 92], [7.6, 86]], lean: [[0, 14], [0.95, 10], [2.2, 5], [4, 5], [4.95, 9], [6.2, 16]], look: [[0, -40], [0.8, 0], [2, 44], [3.4, 58], [4.4, 10], [5.2, -30], [6.4, -56], [7.4, -58]], sh: 16, hips: 10, down: 3 },
    beats: [{ t: 0, id: "change", still: 0.95 }, { t: 1.4, id: "tip", still: 2.4 }, { t: 3, id: "ride", still: 3.6 }, { t: 5, id: "heel", still: 6.8 }], mistakes: { skid: { keys: { go: LINK.go, v: 230, psi: LINK.psi, phi: LINK.phi } } } };
  /* flats: the nose straight down, rocking very slightly from edge to edge */
  SCENES.flats = { slope: 2, dur: 8, loop: true, cam: [36, 18], thumb: 1.5,
    keys: { psi: [[0, 0], [2, 5], [4, 0], [6, -5]], go: [[0, 0], [2, 4], [4, 0], [6, -4]], v: 330, phi: [[0, 0], [1, 3.4], [2, 4.5], [3, 3.4], [4, 0], [5, -3.4], [6, -4.5], [7, -3.4]], w: 0.52, knee: 48, lean: [[0, 9], [2, 6], [4, 9], [6, 13]], look: 0, sh: 20, hips: 12, down: 2 },
    beats: [{ t: 0, id: "plan", still: 0.4 }, { t: 1, id: "toe", still: 2 }, { t: 5, id: "heel", still: 6 }],
    mistakes: { sideways: { wide: 258, sway: [[0, 0], [1.4, 0], [3, -38]], dur: 6, loop: false, keys: { psi: [[0, 0], [1.4, -20], [2.6, -58], [6, -60]], go: 0, phi: [[0, 0], [2, 0], [2.6, 5]], v: [[0, 330], [2.6, 290], [2.9, 160], [3.4, 40], [4, 0]], look: -20, knee: 24 }, hand: [{ from: 2.6, hold: true, keys: FALLS.front(2.6) }], alert: [{ t: 2.6, at: ["foot"] }] } } };
  /* ── the same two turns on other kinds of snow ──
     `snow` tells the picture what the hill is made of (see snow.js). Things on the hill that the ride has to meet stand
     where the path is at a given second, `a` and `c` centimetres further down and across, so every loop meets them again:
       ice     [{t, a, c, ra, rc}]     patches, with their half lengths down and across the hill
       heaps   [{t, a, c, r, h}]       heaps of wet snow, with their radius and height */
  const later = (keys, d) => keys.map(([t, v]) => [t + d, v]), slower = (keys, k) => keys.map(([t, v]) => [t * k, v]);

  /* ice: the first seconds go straight on across a patch on a quiet heel edge, then the pair of turns as on groomed snow */
  const ICE_AT = 3.2, afterIce = (keys, first) => [...first, ...later(keys.filter(([t]) => t >= 0.8), ICE_AT)];
  SCENES.snow_ice = {
    ...BESIDE, snow: "ice", slope: 9, dur: 11.2, loop: true, thumb: 1.8,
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
    beats: [{ t: 0, id: "see", still: 0.72 }, { t: 1.1, id: "quiet", still: 1.8 }, { t: 2.8, id: "grip", still: 3.6 }, { t: 3.9, id: "turn", still: 6.1 }],
    mistakes: {
      edge: { wide: 258, dur: 5.4, loop: false,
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
    ...BESIDE, snow: "slush", slope: 9, dur: HEAVY, loop: true, thumb: 3.4,
    heaps: BUMPS.map((t) => ({ t, a: 0, c: 0, r: 21, h: BUMP })),
    keys: {
      psi: [[0, -78], [0.9, -66], [2.25, 0], [3.6, 64], [4.5, 78], [5.4, 66], [6.75, 0], [8.1, -64]], go: [[0, -58], [0.9, -62], [2.25, -14], [3.6, 36], [4.5, 58], [5.4, 62], [6.75, 14], [8.1, -36]],
      v: [[0, 120], [2.25, 195], [3.6, 168], [4.5, 120], [6.75, 195], [8.1, 168]], phi: [[0, -20], [0.7, -13], [1.4, 0], [2.25, 2], [2.7, 8], [3.6, 18], [4.5, 20], [5.2, 13], [5.9, 0], [6.75, -2], [7.2, -8], [8.1, -18]],
      w: [[0, 0.5], [1.5, 0.56], [3, 0.52], [4.5, 0.5], [6, 0.56], [7.5, 0.52]], bump: every(bumpAt, HEAVY), knee: every((t) => foldFor(legFor(SLUSH_KNEE(t)) - bumpAt(t)), HEAVY),
      lean: slower(LINK_BODY.lean, HEAVY / 8), look: slower(LINK_BODY.look, HEAVY / 8), sh: slower(LINK_BODY.sh, HEAVY / 8), hips: 10, down: 4,
    },
    beats: [{ t: 0, id: "bend", still: 0.5 }, { t: 1.4, id: "round", still: 2.6 }, { t: 3.6, id: "bumps", still: 4.2 }, { t: 5.4, id: "speed", still: 6.9 }],
    mistakes: {
      slow: { wide: 258, eye: 87, dur: 5, loop: false, heaps: [{ t: 1.95, a: 24, c: -4, r: 34, h: 9 }],
        keys: { psi: [[0, -78], [1, -70], [1.45, -58], [1.85, -88]], go: [[0, -58], [1, -52], [1.5, -34], [1.9, -8]], v: [[0, 105], [1, 92], [1.5, 84], [1.75, 34], [1.95, 0], [5, 0]],
          phi: [[0, -20], [1, -12], [1.5, -8], [1.8, -20]], bump: 0, knee: [[0, 60], [1.4, 34]], w: 0.5, lean: 15, look: [[0, -46], [1.8, -14]], sh: 10 },
        hand: [{ from: 1.8, hold: true, keys: FALLS.front(1.8) }], alert: [{ t: 1.8, at: ["foot"] }] },
    },
  };

  /* fresh snow: the same pair of turns, slower to come round, faster along, flatter on the edge, the nose up through the snow */
  const SOFT = 1.2;
  SCENES.snow_fresh = {
    ...BESIDE, snow: "fresh", slope: 9, dur: 8 * SOFT, loop: true, thumb: 3.4,
    keys: {
      psi: slower(LINK.psi, SOFT).map(([t, x]) => [t, x * 0.86]), go: slower(LINK.go, SOFT).map(([t, x]) => [t, x * 0.86]), v: [[0, 235], [2.4, 320], [3.84, 300], [4.8, 235], [7.2, 320], [8.64, 300]],
      phi: slower(LINK.phi, SOFT).map(([t, x]) => [t, x * 0.76]), th: 5.2, w: [[0, 0.46], [1.7, 0.5], [3.4, 0.47], [4.8, 0.46], [6.5, 0.5], [8.2, 0.47]],
      knee: [[0, 68], [1.5, 54], [3.6, 62], [4.8, 63], [6.2, 54], [8.6, 68]], lean: slower(LINK_BODY.lean, SOFT), look: slower(LINK_BODY.look, SOFT), sh: slower(LINK_BODY.sh, SOFT), hips: 10, down: 4,
    },
    beats: [{ t: 0, id: "sink", still: 0.4 }, { t: 1.5, id: "even", still: 2.4 }, { t: 3.6, id: "calm", still: 4.4 }, { t: 6, id: "speed", still: 7.4 }],
    mistakes: {
      front: { wide: 258, eye: 104, dur: 5, loop: false,
        keys: { psi: [[0, -55], [1, -44], [2, -16], [2.5, -12]], go: [[0, -34], [1, -38], [2, -16], [2.5, -12]], v: [[0, 235], [1.5, 290], [1.9, 250], [2.15, 90], [2.45, 0], [5, 0]], phi: [[0, -16], [0.8, -9], [1.5, -3], [2, 2]],
          th: [[0, 4], [1, 0], [1.9, -7]], w: [[0, 0.6], [1, 0.84], [2, 0.92]], side: [[0, 4], [1, 20], [2, 26]], knee: [[0, 60], [2, 42]], look: [[0, -40], [2, -14]], sh: [[0, 14], [2, 34]], lean: 10 },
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
  /* both feet in: from the heel edge the nose is let down, the board runs flat down the fall line, tall and small on it, then
     the eyes go across and it comes round onto the heel edge */
  SCENES.glide = {
    named: true, slope: 5, dur: 11.4, loop: false, cam: [48, 14], thumb: 4, wide: 214,
    keys: {
      psi: [[0, -88], [0.8, -84], [1.6, -56], [2.3, -20], [2.9, -2], [3.4, 0], [7.9, 0], [8.5, -16], [9.2, -56], [9.9, -82], [11, -88]],
      go: [[0, -20], [0.8, -34], [1.6, -36], [2.3, -14], [2.9, -2], [3.4, 0], [7.9, 0], [8.5, -8], [9.2, -32], [9.9, -38], [10.5, -14]],
      v: [[0, 0], [0.5, 8], [1.2, 50], [2.3, 135], [3.4, 195], [5.6, 260], [7.9, 290], [8.6, 270], [9.3, 175], [10, 55], [10.5, 0], [11.4, 0]],
      phi: [[0, -22], [0.6, -18], [1.3, -10], [2, -4], [2.6, 0], [8.1, 0], [8.6, -5], [9.2, -15], [9.9, -25], [10.6, -22]],
      w: [[0, 0.5], [0.8, 0.62], [2, 0.64], [3.2, 0.52], [7.7, 0.52], [8.4, 0.62], [9.4, 0.53], [10.4, 0.5]],
      knee: [[0, 66], [1.6, 56], [3, 54], [4.4, 54], [5.3, 20], [5.7, 20], [6.7, 88], [7.1, 88], [7.9, 58], [8.8, 66], [9.8, 84], [10.8, 68]],
      lean: [[0, 17], [2, 14], [3, 12], [5.4, 7], [6.8, 18], [7.9, 12], [9.4, 17]],
      look: [[0, -60], [1.2, -30], [2.4, 0], [7.5, 0], [8.2, -54], [9.2, -84], [10.6, -60]],
      sh: [[0, 8], [1.4, 20], [3, 16], [7.5, 16], [8.3, 40], [9.3, 26], [10.4, 8]], hips: [[0, 4], [1.4, 12], [3, 10], [7.6, 10], [8.5, 24], [9.4, 14], [10.4, 4]], down: 3,
    },
    beats: [{ t: 0, id: "drop", still: 1.6 }, { t: 2.6, id: "flat", still: 4 }, { t: 4.4, id: "play", still: 6.9 }, { t: 7.5, id: "brake", still: 9.6 }],
    mistakes: {
      /* flat, tall, eyes on the board: it swings aside unnoticed, still flat, and the edge down the hill bites */
      drift: { dur: 6, loop: false, wide: 300, eye: 95, sway: [[0, 0], [0.8, 0], [2.8, -36]], keys: { psi: [[0, 0], [0.8, 4], [1.9, 24], [2.8, 44], [6, 46]], go: 0, phi: [[0, 0], [2.4, 0], [2.8, -5]], v: [[0, 230], [2.4, 260], [2.8, 250], [3, 130], [3.5, 25], [4.1, 0]], w: [[0, 0.5], [1.4, 0.38], [2.8, 0.34]], knee: [[0, 40], [1.2, 18], [2.8, 12]],
          lean: [[0, 12], [1.4, 20], [2.8, 18]], look: [[0, 0], [2.8, 20]], down: [[0, 10], [1, 56], [2.8, 60]], chin: [[0, 0], [1, 30], [2.8, 32]], sh: 6, hips: 4 },
        hand: [{ from: 2.8, hold: true, keys: FALLS.slam(2.8) }], alert: [{ t: 2.8, at: ["foot"] }, { t: 3.28, at: ["head"] }] },
      /* afraid of the speed: away from it, onto the rear foot, on stiff legs. The nose has no weight and wanders; it will not brake */
      back: { dur: 6.4, loop: false, keys: { psi: [[0, 0], [1.4, -7], [2.6, 7], [3.8, -8], [5, 7], [6.4, -4]], go: [[0, 0], [1.6, -3], [2.8, 3], [4, -3], [5.2, 3], [6.4, 0]], phi: 0, v: [[0, 180], [2, 290], [6.4, 560]], w: [[0, 0.46], [1, 0.24], [6.4, 0.18]], side: [[0, 0], [1, -20], [6.4, -26]],
          knee: [[0, 44], [1, 22], [6.4, 18]], th: [[0, 0], [1.4, 3], [6.4, 5]], lean: 4, look: 0, down: 12, sh: 4, hips: 2 } },
    },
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
  const tbar = (T) => (S) => { const { P, t } = S, f = S.b.f0, side = S.b.t0, Y = V(0, 1, 0), g = lv(P.L.hip, P.L.knee, 0.18), near = between(T.come, T.held, t), out = between(T.out, T.free, t), gone = clamp01((t - T.free) / 1.5) ** 1.5;
      if (gone >= 1) return [];
      const shift = add(add(mul(f, -170 * (1 - near) + 330 * gone), mul(side, 16 * (1 - near) + 44 * out)), mul(Y, 26 * (1 - near) + 90 * gone)), at = add(add(add(g, mul(f, -9)), mul(side, 2)), shift);
      const loose = add(at, add(mul(f, 26), mul(Y, 44))), grip = lv(loose, add(P.L.hand, mul(f, -1)), t < T.free ? between(1.5, T.held, t) : 1 - clamp01((t - T.free) / 0.12)), up = add(grip, add(mul(f, 150), mul(Y, 190)));
      return [tube(add(at, mul(side, -26)), add(at, mul(side, 62)), 6, "#e8455e"), tube(at, grip, 4.4, STEEL), tube(grip, up, 2.2, STEEL)]; };
  const LANDED = { board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0 }, pel: [-3, -46, 12], sc: [1, -56, 62], head: [3, -52, 80], hF: [14, -12, 48], hR: [-12, -78, 10], eF: [0.6, 0.2, -1], eR: [-0.6, -0.6, 0.4], kF: [0.35, 0.3, 1], kR: [0.35, -0.1, 1], gz: [0.1, 1, 0.05], face: 40 };
  SCENES.tbar = {
    slope: 8, dur: 10, loop: false, cam: [150, 18], sideYaw: 180, thumb: 3, wide: 220, noWeight: false,
    keys: { psi: [[0, 180], [8, 180], [10, 198]], go: [[0, 180], [8, 180], [10, 196]], v: [[0, 0], [2.3, 0], [3.4, 170], [4, 190], [7.6, 190], [10, 90]], phi: 0, w: [[0, 0.52], [3, 0.58], [6, 0.55]], knee: [[0, 30], [2, 44], [3, 52], [5, 42], [6.8, 50], [10, 44]], lean: 9,
      look: [[0, -12], [1.5, -12], [2.4, -176], [10, -180]], down: 2, sh: [[0, -2], [1.5, -2], [2.4, 34], [10, 34]], hips: [[0, 6], [1.5, 6], [2.4, 22], [10, 22]], offN: -3 },
    arms: (t) => ({ front: blend(blend(ARM.free, ARM.hold, between(1.2, TB.held, t)), blend(ARM.away, ARM.free, between(TB.free + 0.2, 9, t)), between(TB.out, TB.free - 0.1, t)), rear: { out: 22, fwd: 16, down: 30 } }), rear: (t, b) => onPad(b),
    props: tbar(TB),
    beats: [{ t: 0, id: "stand", still: 1.7 }, { t: 2.4, id: "pull", still: 4.6 }, { t: 6.2, id: "track", still: 7.5 }],
    /* sat back on: the rope runs out, the bar slips away up the hill and the seat lands in the snow behind the board */
    mistakes: { sit: { dur: 6.5, begin: 2.4, wide: 250, props: tbar({ ...TB, out: 4.5, free: 4.85 }), hand: [{ from: 4.35, hold: true, keys: [
      { t: 4.7, ...LANDED, pel: [-3, -36, 30], sc: [2, -34, 81], head: [4, -28, 98] }, { t: 4.98, ...LANDED }, { t: 5.3, ...LANDED, pel: [-3, -48, 12], sc: [1, -62, 61], head: [3, -60, 79] }, { t: 6.4, ...LANDED, pel: [-3, -48, 12], sc: [1, -60, 61], head: [3, -57, 79] }] }], alert: [{ t: 4.98, at: ["pel"] }], keys: { v: [[0, 0], [2.3, 0], [3.4, 170], [4, 185], [4.4, 150], [5.1, 0], [6.5, 0]], knee: [[0, 30], [2.4, 50], [3.8, 94], [6.5, 98]], lean: [[0, 9], [2.4, 9], [3.8, 28]], offN: [[0, -3], [2.4, -3], [3.8, -16]], w: [[0, 0.52], [2.4, 0.5], [3.8, 0.28]], down: 14 } } },
  };
  /* chairlift: waiting at the line, sitting down, riding up, gliding off. The ground falls away under the chair and comes
     back as a ramp; the picture follows the chair. */
  const CH = { board: 2.2, sit: 3.1, up: 4.6, ramp: 8.4, stand: 9.2, off: 10 }, SEAT = 44;
  const chairHigh = track([[0, 0], [CH.sit, 0], [CH.up, 40], [6.4, 60], [CH.ramp - 0.4, 22], [CH.stand, 4], [CH.off + 0.6, 0], [13, 0]], 13, false);
  const chairRun = track([[0, -330], [CH.board, -70], [CH.sit, 0], [CH.stand, 0], [CH.off, -34], [11.4, -190], [13, -330]], 13, false);
  /* sitting on it: the back against the chair's back, the hands on the thighs, or on the bar while it is down */
  const ONBAR = (h) => ({ hF: [16, 13, h + 78], hR: [-12, 13, h + 78] });
  const seated = (h, more = {}) => ({ board: { p: 0, q: 0, h, turn: 0, phi: 0, th: 0 }, pel: [-4, -24, h + 53], sc: [-1, -27, h + 105], head: [1, -25, h + 124], hF: [13, 6, h + 71], hR: [-13, 4, h + 71], eF: [0.7, -0.3, -1], eR: [-0.7, -0.3, -1], face: 64, kF: [0.3, 1, 0.9], kR: [0.3, 1, 0.9], gz: [0.1, 1, -0.1], ...more });
  SCENES.chair = {
    hide: ["mass"], slope: 0, dur: 12.5, loop: false, plain: false, noWeight: true, cam: [32, 14], thumb: 6, tall: 262, wide: 250, eye: 96, lineAt: 0,
    keys: { ...SKATER, sh: 26, hips: 18, v: [[0, 0], [0.6, 60], [1.4, 40], [1.9, 0], [2.6, 0], [CH.sit, 120], [CH.stand, 130], [CH.off, 150], [11.6, 90], [12.5, 30]], w: 0.6, knee: [[0, 44], [10, 52], [12.5, 44]], look: [[0, 0], [1.6, 0], [2, -150], [2.7, -150], [3.2, 0]], lean: 12 },
    rear: pushFoot([{ t: 0.5, d: 0.5, len: 30 }]),
    hand: [{ from: 2.5, keys: [
      { t: 2.95, ...seated(0, { board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0 }, pel: [-4, -30, 54], sc: [2, -18, 104], head: [6, -14, 122] }) }, { t: CH.sit + 0.4, ...seated(6) }, { t: CH.up, ...seated(40, { board: { p: 0, q: 0, h: 40, turn: 0, phi: 3, th: 4 }, ...ONBAR(40) }) },
      { t: 6.4, ...seated(60, { board: { p: 0, q: 0, h: 60, turn: 0, phi: 3, th: 4 }, ...ONBAR(60) }) }, { t: CH.ramp - 0.4, ...seated(22, { board: { p: 0, q: 0, h: 22, turn: 0, phi: 0, th: 9 }, hF: [16, 8, 95], hR: [-13, 2, 92] }) }, { t: CH.stand, ...seated(1, { board: { p: 0, q: 0, h: 0, turn: 0, phi: 0, th: 0 }, pel: [-4, -22, 55], sc: [2, -10, 105], head: [5, -5, 123], hF: [22, 14, 78], hR: [-14, -14, 60] }) }, { t: CH.off + 0.4, ride: 1 }] }],
    props: (S, run) => { const t = S.t, h = chairHigh(Math.min(t, 12.4)), rel = chairRun(Math.min(t, 12.4)), o = add(run.sl.at(S.o.a, 0), V(rel - 20, 0, 0)), y = SEAT + h, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), at = (x, yy, z) => add(o, V(x, y + yy, z));
      const down = clamp01(Math.min((t - 3.7) / 0.7, (7.9 - t) / 0.6)), bar = (z) => { const w = lerp(118, 12, ease(clamp01(down))) * deg; return at(-14 + 46 * Math.cos(w), 26 + 34 * Math.sin(w) * 1, z); };
      return [slab(at(-4, -3, 14), mul(X, 21), mul(Y, 3), mul(Z, 56), SNOW.heel, 1), slab(at(-27, 24, 14), mul(X, 3), mul(Y, 22), mul(Z, 56), SNOW.heel, 1), tube(at(-30, 40, -44), at(-30, 120, -8), 5, STEEL), tube(at(-30, 40, 72), at(-30, 120, 36), 5, STEEL), tube(at(-30, 120, -8), at(-30, 120, 36), 5, STEEL), tube(at(-30, 120, 14), at(-30, 210, 14), 5, STEEL), ...(t > 3.4 && t < 8.6 ? [tube(bar(-40), bar(68), 4.4, ORG)] : [])]; },
    beats: [{ t: 0, id: "line", still: 1.2 }, { t: 1.7, id: "look", still: 2.3 }, { t: 2.7, id: "sit", still: 3.3 }, { t: 4.2, id: "ride", still: 6 }, { t: 7.6, id: "tips", still: 8.2 }, { t: 9, id: "off", still: 11 }],
    mistakes: {},
  };
  /* ── the gear, on level snow ──
     Boots: a step seen from the side, both boots cut open: the rear one is a size too big and the heel runs up in it, the
     front one holds the heel.
     Board: the rider beside it, the board on its tail. Bindings: strapped in, seen from the front and above. */
  const GEAR = { boots: 0, board: 3, binding: 6, end: 9 }, HELD = 0.95;   /* HELD: the board on show is a shorter one */
  /* a value that is one thing in each part and goes over in half a second */
  const partly = (a, b, c) => [[0, a], [GEAR.board - 0.1, a], [GEAR.board + 0.4, b], [GEAR.binding - 0.01, b], [GEAR.binding, c], [GEAR.end - 0.001, c]];
  const own = (a, b, c) => track(partly(a, b, c), GEAR.end, false);
  const afoot = (sg) => (t, b, sl) => (t % GEAR.end < GEAR.binding ? bootFree(sl, add(b.c, add(mul(b.f0, sg * 12), add(mul(b.t0, t % GEAR.end < GEAR.board ? sg * 20 - 2 : -4), mul(sl.N, 8)))), norm(add(b.t0, mul(b.f0, 0.14 * sg)))) : bootOn(b, sg));
  /* the board on its tail beside the rider, its top toward the eye */
  const onEnd = (b, sl) => { const f = norm(add(sl.N, mul(b.f0, -0.05))), n = b.t0, t = cross(f, n), c = add(b.c, add(mul(b.f0, 47), mul(sl.N, BOARD.half * HELD))); return { ...b, f, n, t, c, ends: true, at: (s, q, h = 0) => add(add(c, mul(f, s * HELD)), add(mul(t, q), mul(n, h))) }; };
  /* the heel runs up twice in the boot that is too big, and only just stirs in the one that fits */
  const heelUp = (t, good) => { const u = t % GEAR.end; return u < GEAR.board ? (good ? 0.5 : 6.2) * Math.sin(((u - 0.05) / 1.45) * Math.PI) ** 2 : 0; };
  const GOOD = "#1f8a55", BAD = "#d92d4a";
  const badge = ([x, y], good, r = 6) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${good ? GOOD : BAD}" stroke="#fff" stroke-width="1.4"/><path d="${good ? `M${f1(x - r * 0.45)} ${f1(y + r * 0.05)}l${f1(r * 0.32)} ${f1(r * 0.36)}l${f1(r * 0.6)} ${f1(-r * 0.78)}` : `M${f1(x - r * 0.38)} ${f1(y - r * 0.38)}l${f1(r * 0.76)} ${f1(r * 0.76)}m0 ${f1(-r * 0.76)}l${f1(-r * 0.76)} ${f1(r * 0.76)}`}" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  function cutBoot(cam, S, t, side) {
    const { P, sl } = S, s = P[side], d = s.boot.d, good = side === "L", k = good ? 1 : 1.17, up = heelUp(t, good), base = sub(s.ankle, mul(sl.N, 8)), at = (x, y) => cam.p(add(base, add(mul(d, x), mul(sl.N, y))));
    const shell = [[-9.5, 0], [-9.7, 6], [-8.4, 14], [-8.2, 27], [12.4, 27], [12.4, 17.5], [14.6, 12], [18.5, 9.6], [21, 6], [20.6, 0]].map(([x, y]) => at((x + 9.5) * k - 9.5 - (good ? 0 : 1.6), y * (good ? 1 : 1.06)));
    /* the foot turns about its ball: toes stay, heel and ankle go up */
    const ball = [12, 4], a = Math.atan2(up, 17), turned = ([x, y]) => { const u = x - ball[0], v = y - ball[1]; return at(ball[0] + u * Math.cos(a) + v * Math.sin(a), ball[1] - u * Math.sin(a) + v * Math.cos(a)); };
    const heel = turned([-3.6, 5]), ankle = turned([-0.6, 10.5]), knee = cam.p(s.knee), cuff = lerp2(ankle, knee, 0.42), SOCK = "#ffc9a3", foot = [[[ankle, cuff], 11], [[ankle, heel], 9.5], [[turned([-2, 6]), turned(ball)], 8], [[ankle, turned([9, 6])], 7.5], [[turned(ball), at(17.6, 3.6)], 6]];
    const arrow = up > 0.9 ? (() => { const x = at(-17.5, 3)[0], y0 = at(0, 2.5)[1], y1 = at(0, 4 + up * 1.7)[1]; return line2([[x, y0], [x, y1]], BAD, 2.6) + line2([[x - 3, y1 + 3.4], [x, y1], [x + 3, y1 + 3.4]], BAD, 2.6); })() : "";
    return line2([knee, lerp2(knee, ankle, 0.42)], INK, BULK.shank + 4) + line2([knee, lerp2(knee, ankle, 0.42)], PANTS, BULK.shank)
      + `<path d="${path2(shell)}" fill="#eceaf8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + foot.map(([ps, w]) => line2(ps, "#a8623a", w + 1.8)).join("") + foot.map(([ps, w]) => line2(ps, SOCK, w)).join("")
      /* the sole, and the gap that opens under the heel */
      + line2([at(good ? -9 : -10.6, 0.6), at(good ? 20.4 : 24, 0.6)], INK, 3.4) + (up > 0.9 ? line2([heel, [heel[0], at(0, 2)[1]]], BAD, 1.5, 'stroke-dasharray="1.6 2.6"') : "") + arrow
      + (good ? [at(-9.6, 5), at(20.8, 5)].map((q) => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.6" fill="${GOOD}" stroke="#fff" stroke-width="1"/>`).join("") : "") + badge(at(good ? 5.5 : 6.5, -11), good, 6.5);
  }
  /* breastbone and chin as two levels, and the tip of the board between them */
  function heights(cam, S) {
    const { P, b } = S, chin = P.head.y - 11, bone = P.sc.y - 17, tip = b.at(BOARD.half, 0, 2), lvl = (y) => { const p = (z) => cam.p(V(P.sc.x + 16, y, z)); return line2([p(P.sc.z + 14), p(tip.z - 20)], "#fff", 4, 'opacity=".9"') + line2([p(P.sc.z + 14), p(tip.z - 20)], SNOW.toe, 2, 'stroke-dasharray="5 4"'); };
    const [x, y] = cam.p(tip), c = `cx="${f1(x)}" cy="${f1(y + 3)}" r="13" fill="none"`; return lvl(chin) + lvl(bone) + `<circle ${c} stroke="#fff" stroke-width="6"/><circle ${c} stroke="${SNOW.toe}" stroke-width="3.4"/>`;
  }
  /* as wide as the shoulders, and each foot turned out a little from straight ahead */
  function angles(cam, S) {
    const { P, b } = S; let s = "";
    for (const [k, sg] of [["L", 1], ["R", -1]]) {
      const o = b.at(sg * BOARD.foot, -13, BOARD.thick), to = (v, l) => cam.p(add(o, mul(v, l))), F = P[k].boot.d, a = cam.p(o), e = to(F, 54), u = [e[0] - a[0], e[1] - a[1]], l = Math.hypot(...u) || 1, x = u[0] / l, y = u[1] / l, sh = cam.p(add(P[k].sh, mul(b.f0, sg * 5)));
      s += line2([sh, [sh[0], cam.p(b.at(sg * BOARD.foot, 0, 14))[1]]], SNOW.deep, 1.8, 'stroke-dasharray="1 5" opacity=".75"');
      s += `<path d="${path2([to(b.t0, 24), to(F, 50), to(b.t0, 52)])}" fill="${SNOW.toe}" opacity=".3"/>` + line2([to(b.t0, 24), to(b.t0, 54)], SNOW.deep, 1.6, 'stroke-dasharray="3 3"');
      s += line2([to(F, 27), e], "#fff", 6) + line2([[e[0] - 6 * x - 4.5 * y, e[1] - 6 * y + 4.5 * x], e, [e[0] - 6 * x + 4.5 * y, e[1] - 6 * y - 4.5 * x]], "#fff", 6) + line2([to(F, 27), e], SNOW.toe, 3) + line2([[e[0] - 6 * x - 4.5 * y, e[1] - 6 * y + 4.5 * x], e, [e[0] - 6 * x + 4.5 * y, e[1] - 6 * y - 4.5 * x]], SNOW.toe, 3);
    }
    return s;
  }
  SCENES.kit = {
    slope: 0, dur: GEAR.end, loop: true, plain: true, cam: [62, 8], sway: partly(-62, 0, 28), rise: partly(-4, 0, 32), eye: own(26, 82, 78), tall: own(102, 206, 196), wide: 60, thumb: 4.4,
    keys: { psi: -90, knee: partly(16, 6, 24), lean: partly(3, 1, 7), look: partly(0, -20, 0), sh: 2, hips: 0, down: 2 },
    arms: (t) => { const k = clamp01((t % GEAR.end - GEAR.board) / 0.4), held = { out: 14, fwd: 10, down: 40 }, loose = { out: 12, fwd: 8, down: 42 }; return t % GEAR.end < GEAR.binding ? { front: blend(loose, held, k), rear: loose } : { out: 14, fwd: 10, down: 40 }; },
    front: afoot(1), rear: afoot(-1), stood: (t, b, sl) => (t % GEAR.end < GEAR.binding ? onEnd(b, sl) : b),
    without: (t) => (t % GEAR.end < GEAR.board ? ["L.boot", "L.shank", "R.boot", "R.shank", "board"] : []),
    marks: (cam, S, t) => { const u = t % GEAR.end; return u < GEAR.board ? cutBoot(cam, S, t, "L") + cutBoot(cam, S, t, "R") : u < GEAR.binding ? heights(cam, S) : angles(cam, S); },
    beats: [{ t: GEAR.boots, id: "boots", still: 2.25 }, { t: GEAR.board, id: "board", still: 4.4 }, { t: GEAR.binding, id: "binding", still: 7.4 }], mistakes: {},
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
       corner     what the little window shows: the map from above when left out, "feet" or "leg" (feetSvg and
                  legSvg in draw.js), or null
       named      the nose of the board has its name beside it      tailFirst   the tail leads: the front foot is the other one
       rear(t, b, sl, o)   the rear boot when it is out of its binding      front   the same for the front boot
       cam        [yaw, pitch], where the eye stands      pan   how much of the board's turning the eye goes along with
       sway, rise   degrees the eye goes further round and up over time      eye, tall, wide   how high the middle of the picture is and how much it holds, in cm, a number or a function of time
       stood(t, b, sl)   another place for the board than under the rider      without(t)   parts of the rider not drawn
       marks(cam, S, t)   signs of the scene's own, over the picture
     A mistake replaces some of the values and may add its own stretches. */
  /* the moment on show while one step is repeated: at its end the next step's picture and rings are not up yet */
  const shownAt = (t, part) => (part ? Math.min(t, part[1] - 0.02) : t);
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
      const o = values(t), b = boardAt(sl, o), boots = { ...(x.rear && { R: x.rear(t, b, sl, o) }), ...(x.front && { F: x.front(t, b, sl, o) }) };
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
      return { t, u, sl, o: r.o, b: x.stood ? x.stood(t, r.b, sl) : r.b, P: r.P, by: "ride", edge: Math.abs(r.o.phi) < 3 ? 0 : Math.sign(r.o.phi), speed: r.o.v };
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
    /* where the picture looks: the rider's place, evened out over a second or so. A run
       that ends in full flight goes on in thought, or the picture would fall behind at its end */
    const beyond = (t) => { const s = clip(t), p = where(s), q = vel(s); return [p[0] + q[0] * (t - s), p[1] + q[1] * (t - s)]; };
    /* how far the middle between head and board is from that place, down the hill and across: worked out ten times a second, once */
    const MID = 10, mids = new Map(), midAt = (i) => { if (loop) i = ((i % Math.round(T * MID)) + Math.round(T * MID)) % Math.round(T * MID); else i = Math.min(Math.round(T * MID), Math.max(0, i));
      if (!mids.has(i)) { const s = Math.min(i / MID, T), S = at(s), q = where(s), d = sub(lv(S.P.head, S.b.c, 0.5), sl.at(q[0], q[1])); mids.set(i, [dot(d, sl.A), d.z]); } return mids.get(i); };
    const middle = (t) => { const i = Math.floor(t * MID), f = t * MID - i, p = midAt(i), q = midAt(i + 1); return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; };
    /* way: the evened-out place itself, for a picture that sets the rider down somewhere else (gen-web's standing run) */
    const even = (t, more) => { let a = 0, c = 0; for (let i = -3; i <= 3; i++) { const s = t + i * 0.22, q = beyond(s), m = more ? middle(s) : [0, 0]; a += (q[0] + m[0]) / 7; c += (q[1] + m[1]) / 7; } return sl.at(a, c, (typeof x.eye === "function" ? x.eye(clip(t) % (loop ? T : Infinity)) : x.eye) || 74); };
    const eye = (t) => even(t, true), way = (t) => even(t, false);
    /* where the eye stands: in a turn it goes a little way round with the board, evened out over a second and a half, so that
       it never looks along the board and the way down the hill stays on the same side of the picture */
    const sway = track(x.sway || 0, T, loop), rise = track(x.rise || 0, T, loop), lead0 = x.tailFirst ? 180 : 0;
    const view = (t) => { let psi = 0, all = 0; if (x.pan) for (let i = -4; i <= 4; i++) { const k = 5 - Math.abs(i); psi += k * (ch.psi(clip(t + i * 0.18)) - lead0); all += k; }
      const s = clip(t); return { yaw: x.cam[0] - (x.pan ? (x.pan * psi) / all : 0) + sway(s), pitch: x.cam[1] + rise(s) }; };
    return { x, sl, T, loop, at, where, print, eye, way, view, boardOnly, nTr, vel, values, hand };
  }
  /* ── the picture ── */
  const EDGE = (g) => (g > 0 ? SNOW.toe : SNOW.heel);
  /* a goofy rider is the regular one in a mirror that stands along the fall line: only the camera is told */
  const mirrored = (cam) => ({ ...cam, R: mz(cam.R), U: mz(cam.U), C: mz(cam.C), H: mz(cam.H), p: (v) => cam.p(mz(v)), d: (v) => cam.d(mz(v)), flip: true });
  const halo = (x, y, text, size, fill = SNOW.deep, anchor = "middle") => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="800" fill="${fill}" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">${text}</text>`;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* the picture's box round the point it looks at, for a stage of w by h pixels: never less than the scene's `tall` and `wide`.
     On a phone the little window takes a corner: the rider keeps a little to the other side */
  function frameOf(run, t, eye, w, h, corner) {
    const tall = run.x.tall || 258, H = Math.max(typeof tall === "function" ? tall(run.loop ? t % run.T : t) : tall, (run.x.wide || 190) * (h / w)), W = (H * w) / h;
    return [eye[0] - W * (w > 210 && w < 480 && corner ? (corner === "leg" ? 0.44 : 0.455) : 0.5), eye[1] - H * 0.48, W, H];
  }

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
  /* a slice of the piste that travels with the rider: {up, down, left, right}, centimetres from where the picture looks */
  const PATCH = { up: 250, down: 300, left: 320, right: 320, deep: 30 };
  const FOOT = 45;   /* how much snow there is round the foot of a marker */
  const patchOf = (run) => ({ ...PATCH, ...(run.x.patch || {}) });
  function hillSvg(cam, run, eye, more) {
    const sl = run.sl, a0 = dot(eye, sl.A), c0 = eye.z, p = patchOf(run), up = deepOf(run), K = KIND[run.x.snow] || SNOW, S = (a, c, h = 0) => cam.p(sl.at(a, c, h + up));
    const [a1, a2, c1, c2] = [a0 - p.up, a0 + p.down, c0 - p.left, c0 + p.right], down = V(0, -p.deep, 0), drop = (a, c) => cam.p(add(sl.at(a, c), down));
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
  const wide = (text, size) => [...String(text)].reduce((w, ch) => w + (/[\u2e80-\uffff]/.test(ch) ? size : size * 0.64), 0) + 4;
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
    /* while the why is told, the name stays where it first found room */
    const kept = run.shot, find = () => placeWord(spots, wide(label, 10.5), 10.5, area, off), at = !label ? null : !kept ? find() : kept.name === undefined ? (kept.name = find()) : kept.name, half = wide(label || "", 10.5) / 2;
    if (at != null) off.push([spots[at][0] - half, spots[at][1] - 9, spots[at][0] + half, spots[at][1] + 3]);   /* the next word keeps clear of it */
    return line2(p, SNOW.deep, 2, 'stroke-dasharray="1 7" opacity=".65"') + line2(h, SNOW.deep, 3, 'opacity=".75"') + (at != null ? halo(spots[at][0], spots[at][1], label, 10.5) : "");
  }
  /* what the board left behind: a scraped band where it slid sideways, a thin line where it ran along its edge */
  function trailSvg(cam, run, t, eye, secs = 7) {
    const sl = run.sl, box = sliceOf(run, eye, 2), on = (v) => { const [a, c] = flatOf(run, v); return a > box[0] && a < box[1] && c > box[2] && c < box[3]; };
    const last = Math.floor((t / run.T) * run.nTr + 1e-6), first = run.loop ? last - Math.round(secs * TRAIL_HZ) : Math.max(0, last - Math.round(secs * TRAIL_HZ)), d = { 1: "", "-1": "", 0: "" }, mid = { 1: "", "-1": "", 0: "" };
    for (let i = first; i < last; i++) {
      const p = run.print(i), q = run.print(i + 1); if (p.off || q.off) continue;
      /* it ends where the hill in the picture does */
      const P4 = [p.tail, p.nose, q.nose, q.tail], all = P4.every(on), cut = all ? P4 : within(P4.map((v) => flatOf(run, v)), box).map(([a, c]) => sl.at(a, c)); if (cut.length > 2) d[q.g] += path2(cut.map(cam.p));
      if (!all && !(on(p.mid) && on(q.mid))) continue; const a = cam.p(p.mid), b = cam.p(q.mid); mid[q.g] += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`;
    }
    const band = (g, fill, op) => (d[g] ? `<path d="${d[g]}" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round" opacity="${op}"/>` : ""), thread = (g, col) => (mid[g] ? `<path d="${mid[g]}" stroke="${col}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>` : "");
    return band(0, "#cfe2f7", 0.9) + band(-1, "#a9ccff", 0.62) + band(1, "#ffcbaa", 0.62) + thread(0, SNOW.line) + thread(-1, SNOW.heel) + thread(1, SNOW.toe);
  }
  /* the shadow the low winter sun throws on the slope: every bone once more, flattened onto the snow */
  const SUN = norm(V(0.2, -1, -0.3));
  function shadowPath(cam, sl, P, b, up = 0, bare = false) {
    const on = (v) => cam.p(sub(v, mul(SUN, (dot(sl.N, v) - up) / dot(sl.N, SUN)))), seg = (x, y) => { const p = on(x), q = on(y); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; };
    let thick = seg(P.pel, P.sc) + seg(P.L.sh, P.R.sh), thin = ""; const h = on(P.head);
    for (const k of ["L", "R"]) { const s = P[k]; thick += seg(s.hip, s.knee) + seg(s.knee, s.ankle); thin += seg(s.sh, s.elbow) + seg(s.elbow, s.hand); }
    const deck = path2([...RIM.map((s) => b.at(s, halfWidth(s), rocker(s))), ...[...RIM].reverse().map((s) => b.at(s, -halfWidth(s), rocker(s)))].map(on));
    return `<g opacity=".2" stroke="#1c3f7a" fill="none" stroke-linecap="round"><path d="${thick}" stroke-width="15"/><path d="${thin}" stroke-width="9"/><path d="M${f1(h[0])} ${f1(h[1])}h.1" stroke-width="22"/>${bare ? "" : `<path d="${deck}" fill="#1c3f7a" stroke-width="2"/>`}</g>`;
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
  /* piste markers and firs along the side, where a scene has them: `sides` [left, right] in centimetres across the hill,
     null where a side has none. A marker stands on snow one can see round its foot and is seen up to its top, clear of the page's words, or not at all. */
  function sideParts(run, eye, cam, area, words = []) {
    const sl = run.sl, sides = run.x.sides; if (!sides) return [];
    const a0 = dot(eye, sl.A), c0 = eye.z, out = [], p = patchOf(run), inside = (a, c, m = 10) => a > a0 - p.up + m && a < a0 + p.down - m && c > c0 - p.left + m && c < c0 + p.right - m, [ex] = cam.p(eye);
    for (const [i, c] of sides.entries()) if (c != null) for (let k = Math.floor((a0 - p.up) / 260); k <= (a0 + p.down) / 260; k++) {
      const a = k * 260 + 60; if (inside(a, c, FOOT)) { const f = sl.at(a, c, deepOf(run)), top = add(f, V(0, 108, 0)), [x0, y0] = cam.p(f), y1 = cam.p(top)[1];
        const edge = Math.min(a - a0 + p.up, a0 + p.down - a, c - c0 + p.left, c0 + p.right - c) - FOOT, room = area ? Math.min(y1 - area[1] - 9, area[1] + area[3] - y0 - 8, x0 - area[0] - 8, area[0] + area[2] - x0 - 8, ...words.map((w) => (y0 > w[1] && y1 < w[3] ? Math.max(w[0] - x0, x0 - w[2]) : 99))) : 99;
        const dim = Math.min(clamp01((Math.abs(x0 - ex) - 58) / 14), clamp01(room / 2), clamp01(edge / 8)).toFixed(2); if (+dim) out.push({ z: 0, caps: [[f, top, 4]], pole: true, draw: (cam) => { const x = cam.p(f), y = cam.p(top), m = lerp2(x, y, 0.72); return `<g class="h-pole" opacity="${dim}"><ellipse cx="${f1(x[0])}" cy="${f1(x[1])}" rx="11" ry="${f1(3 + 7 * cam.C.y)}" fill="#fff" stroke="${SNOW.line}" stroke-width="1.4"/>` + cap(x, y, 3.6, ORG) + cap(m, lerp2(x, y, 0.86), 3.6, "#fff") + `<circle cx="${f1(y[0])}" cy="${f1(y[1])}" r="5" fill="${ORG}" stroke="${INK}" stroke-width="1.8"/></g>`; } }); }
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
  function edgeSvg(cam, S, veiled) {
    const { b, edge, sl } = S; let s = "";
    const run = (q) => RIM.filter((x) => Math.abs(x) <= BOARD.eff + 4).map((x) => cam.p(b.at(x, q * halfWidth(x), 0.6)));
    /* one sees it through snow that lies over it */
    if (edge) s += veiled ? line2(run(edge), EDGE(edge), 3.4, 'stroke-dasharray="7 6" opacity=".8"') : line2(run(edge), "#fff", 6.6) + line2(run(edge), EDGE(edge), 4.2);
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
    /* a number that would still be cut, or lie on a word, is left out: the wedge stays */
    const at = w.spots[i], free = placeWord([at], W, size, area, words.filter((o) => o.length === 4)) != null;
    if (free) words.push([at[0] - W / 2, at[1] - size * 0.8, at[0] + W / 2, at[1] + size * 0.25]);
    return `<path d="${path2([w.O, ...w.arc])}" fill="${EDGE(edge)}" fill-opacity=".34" stroke="${EDGE(edge)}" stroke-width="1.8" stroke-linejoin="round"/>` + (free ? halo(at[0], at[1], text, size, EDGE(edge)) : "");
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
    hips: (S) => [[add(S.P.pel, mul(S.P.chest, -4)), 19]], shin: (S) => [[lv(S.P.L.ankle, S.P.L.knee, 0.8), 15]], knees: (S) => [[S.P.L.knee, 13], [S.P.R.knee, 13]],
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
    const S = run.at(t), cam = o.goofy ? mirrored(o.cam) : o.cam, eye = run.eye(t), L = run.x.hide ? { ...o.layers, ...Object.fromEntries(run.x.hide.map((k) => [k, 0])) } : o.layers, gone = run.x.without ? run.x.without(S.t) : [], body = riderParts(S.P).filter((p) => !gone.includes(p.key));
    const boots = { L: S.P.L.boot, R: S.P.R.boot };
    /* the picture's box and the page's own words on it, in the drawing's units */
    const area = o.area ? o.area(cam.p(eye)) : null, words = area && o.over ? o.over(area) : [], taken = [...words, ...inTheWay(cam, S), [cam.p(S.b.at(-BOARD.half, 0)), cam.p(S.b.at(BOARD.half, 0)), 13]];
    /* the nose's name, not when the nose points at the eye or away from it: the word would stand on the boots */
    const [n0, n1, n2] = [-BOARD.half, BOARD.half, BOARD.half + 13].map((q) => cam.p(S.b.at(q, 0, q > BOARD.half ? 2 : 0))), nose = run.x.named && !run.shot?.signs.some((s) => [s.ring, s.arrow, s.turn, s.way].flat().includes("nose")) && !run.x.plain && o.words && o.words.nose && S.by === "ride" && Math.hypot(n1[0] - n0[0], n1[1] - n0[1]) > 70 && { x: area ? Math.min(area[0] + area[2] - 14, Math.max(area[0] + 14, n2[0])) : n2[0], y: n2[1] + 3 };
    if (nose) { const half = wide(o.words.nose, 10.5) / 2; nose.word = halo(nose.x, nose.y, o.words.nose, 10.5); taken.push([nose.x - half, nose.y - 10, nose.x + half, nose.y + 3]); }
    const parts = [...(gone.includes("board") ? [] : [boardPart(S.b), ...bindingParts(S.b, 1, S.b.ends ? null : boots.L), ...bindingParts(S.b, -1, S.b.ends ? null : boots.R)]), ...body, ...(L.trail ? sprayParts(run, t) : []), ...sideParts(run, eye, cam, area, words || []).map((p) => ({ ...p, side: true })), ...(run.x.props ? run.x.props(S, run) : [])];
    /* the angle has its place first; the name of the fall line finds one of the others */
    const angle = L.edge && !run.x.plain ? angleSvg(cam, S, run, t, area, taken) : "";
    const kind = run.x.snow, line = L.line ? fallLineSvg(cam, run, eye, o.words && o.words.fall, area, taken) : "", trail = L.trail ? trailSvg(cam, run, t, eye) : "", shadow = shadowPath(cam, run.sl, S.P, S.b, deepOf(run), gone.includes("board"));
    /* ice lies over the track, the furrow of soft snow under it */
    let s = hillSvg(cam, run, eye, kind === "ice" ? trail + iceSvg(cam, run, eye, t, L.trail) + line + shadow : kind ? line + troughSvg(cam, run, t, eye, trail) + shadow : line + trail + shadow);
    if (buried(run, S)) {
      /* the board lies in the snow, the snow closes over it, and the rider stands out of it */
      const low = (p) => !p.key && p.z !== 0.2 && (!p.side || cam.d(p.caps[0][0]) < cam.d(eye)), boot = (p) => (/boot$/.test(p.key || "") ? bootTop(run, S.P[p.key[0]], p.key) : p);
      s += paint(cam, parts.filter(low)) + lipSvg(cam, run, S) + paint(cam, parts.filter((p) => !low(p)).map(boot));
    } else s += paint(cam, parts);
    const beat = (run.x.beats || []).filter((b) => b.spot !== undefined && b.t <= S.u + 1e-3).pop(); if (beat?.spot) s += spotSvg(cam, S, beat.spot, t); if (run.x.marks) s += run.x.marks(cam, S, t);
    if (run.x.plain) return { svg: s, S, eye: cam.p(eye) };
    if (nose) s += nose.word;
    if (L.edge) s += edgeSvg(cam, S, buried(run, S));
    if (L.mass) s += massSvg(cam, S);
    s += angle;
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
  /* the way a force takes through the body into the board: one line from place to place with an arrow's head, `g` of it there */
  function forceSvg(cam, places, g, col) {
    const ps = places.map(cam.p), long = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1])); let left = g * long.reduce((a, b) => a + b, 0); const on = [ps[0]];
    for (let i = 0; i < long.length && left > 0; i++) { on.push(lerp2(ps[i], ps[i + 1], Math.min(1, left / (long[i] || 1)))); left -= long[i]; } if (on.length < 2) return "";
    const e = on[on.length - 1], d = on[on.length - 2], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, x = (e[0] - d[0]) / l, y = (e[1] - d[1]) / l, head = [[e[0] - x * 11 - y * 8, e[1] - y * 11 + x * 8], e, [e[0] - x * 11 + y * 8, e[1] - y * 11 - x * 8]];
    return [[INK, 7.8], ["#fff", 5.4], [col, 3.6]].map(([c, w]) => line2(on, c, w) + (l > 6 ? line2(head, c, w) : "")).join("");
  }
  /* the front leg from close by, seen from the nose along the board: which side of the shin the hand touches, and where the leg then
     presses in the boot, on its tongue or on the highback, once the old edge is off. While the hand lies there a ring stands round it */
  const LEG_BOX = { w: 80, h: 100, up: 33 };
  function legSvg(run, t, o = {}) {
    const S = run.at(t), { P, b, sl } = S, yaw = Math.atan2(b.f0.x, b.f0.z) / deg, pitch = Math.asin(b.f0.y) / deg + 9, cam = o.goofy ? mirrored(camera(180 - yaw, pitch)) : camera(yaw, pitch);
    const c = cam.p(add(b.at(BOARD.foot, 0), mul(b.n, LEG_BOX.up))), k = 120 / LEG_BOX.w, lay = (f, w) => cam.p(sl.at(dot(b.c, sl.A) + b.f0.x * f / Math.cos(sl.alpha * deg) + dot(b.t0, sl.A) * w, b.c.z + b.f0.z * f + b.t0.z * w));
    const boots = { L: P.L.boot, R: P.R.boot }, parts = [boardPart(b), ...bindingParts(b, 1, boots.L), ...bindingParts(b, -1, boots.R), ...riderParts(P)], on = clamp01((Math.abs(S.o.touch || 0) - 0.85) / 0.12), side = Math.sign(S.o.touch || 0);
    let s = `<path d="${path2([lay(-400, -400), lay(-400, 400), lay(300, 400), lay(300, -400)])}" fill="#fff" stroke="${SNOW.deep}" stroke-width="1.6"/>` + paint(cam, parts);
    if (on) {
      const s1 = P.L, up = norm(sub(s1.knee, s1.ankle)), cuff = add(s1.ankle, mul(up, 15)), ahead = mul(flat(s1.boot.d, up), side), [x, y] = cam.p(s1.hand), press = [add(cuff, mul(ahead, -19)), add(cuff, mul(ahead, 1))].map(cam.p);
      s += `<g opacity="${on.toFixed(2)}">${[["#fff", 6.4], [SNOW.toe, 3.6]].map(([col, w]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="10.5" fill="none" stroke="${col}" stroke-width="${w}"/>`).join("")}${S.edge && S.edge !== side ? "" : [[INK, 7], ["#fff", 4.8], [EDGE(side), 3.2]].map(([col, w]) => line2(press, col, w) + line2(headOf(press, 0.8), col, w)).join("")}</g>`;
    }
    return `<svg x="0" y="0" width="120" height="150" viewBox="${[c[0] - LEG_BOX.w / 2, c[1] - LEG_BOX.h / 2, LEG_BOX.w, LEG_BOX.h].map(f1).join(" ")}">${s}</svg>`;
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
    fresh: { top: "#fdfeff", wall: "#c9dcf3", floor: "#e9f1fb", rim: "#b4cdea", wave: "#c3d9f2", shade: "#8fb4de" },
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
  const sliceOf = (run, eye, m = 0) => { const a = dot(eye, run.sl.A), p = patchOf(run); return [a - p.up + m, a + p.down - m, eye.z - p.left + m, eye.z + p.right - m]; };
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
  function troughSvg(cam, run, t, eye, trail) {
    const K = KIND[run.x.snow], sl = run.sl, box = sliceOf(run, eye, 2), draw = (list, h) => list.map((ps) => within(ps, box)).filter((ps) => ps.length > 2).map((ps) => path2(ps.map(([a, c]) => cam.p(sl.at(a, c, h))))).join("");
    if (run.x.snow === "slush") { const wide = draw(sweep(run, t, 7, 6), 1.5); return `<path d="${wide}" fill="${K.heap}" stroke="${K.rim}" stroke-width="2.4" stroke-linejoin="round"/><path d="${wide}" fill="${K.heap}"/><path d="${draw(sweep(run, t, 7, 1), 0)}" fill="${K.track}"/>` + trail; }
    /* the way behind the tail: snow falls back into it, so it is soft and shallow */
    const way = sweep(run, t, 7, 2), open = draw(way, DEEP), id = "trough-" + textHash(open);
    return `<path d="${open}" fill="${K.rim}" stroke="${K.rim}" stroke-width="5" stroke-linejoin="round" opacity=".55"/><path d="${open}" fill="${K.wall}"/><clipPath id="${id}"><path d="${open}"/></clipPath><g clip-path="url(#${id})"><path d="${draw(way, 5)}" fill="${K.floor}" stroke="${K.floor}" stroke-width="3" stroke-linejoin="round"/><g opacity=".55">${trail}</g></g>`;
  }
  /* is the board down in the fresh snow, or has it come out of it? */
  const buried = (run, S) => deepOf(run) > 0 && !S.b.spun && Math.max(...[-1, 1].flatMap((s) => [-1, 1].map((q) => run.sl.high(S.b.at(s * BOARD.foot, q * BOARD.waist, 0))))) < DEEP + 6;
  /* the untouched snow between the eye and the board, which hides whatever of the board lies lower, and the snow over it */
  function lipSvg(cam, run, S) {
    const sl = run.sl, sin = dot(sl.N, cam.C); if (sin < 0.05) return coverSvg(cam, run, S);
    const nose = outAt(run, S.b), end = nose ?? BOARD.half, reach = Math.min(150, (DEEP * Math.sqrt(1 - sin * sin)) / sin + 2), out = flat(cam.C, sl.N), way = [dot(out, sl.A), out.z], at = (p) => cam.p(sl.at(p[0], p[1], DEEP));
    const ring = hull([[end, 1], [end, -1], [-BOARD.half - 3, -1], [-BOARD.half - 3, 1]].map(([s, q]) => flatOf(run, S.b.at(s, q * (BOARD.tip + 2), 0)))), far = ring.map(([a, c]) => [a + way[0] * reach, c + way[1] * reach]), d = path2(hull([...ring, ...far]).map(at));
    return `<path class="h-top h-lip" d="${d}" fill="${KIND.fresh.top}" stroke="${KIND.fresh.top}" stroke-width=".8"/>` + coverSvg(cam, run, S);
  }
  /* the snow over the board: it closes from the tail to where the nose comes up through it, and piles up a little there */
  const outAt = (run, b) => { const up = (s) => run.sl.high(b.at(s, 0, rocker(s) + BOARD.thick)) > DEEP; for (let s = 0; s <= BOARD.half; s += 1.5) if (up(s)) return s; return null; };
  function coverSvg(cam, run, S) {
    const { b, sl } = S, K = KIND.fresh, nose = outAt(run, b), end = nose ?? BOARD.half + 6, w = (s) => halfWidth(Math.max(-BOARD.half, Math.min(BOARD.half - 4, s))) + 5 + 1.2 * Math.sin(s * 0.19);
    const on = (s, q, h = DEEP) => { const v = b.at(s, q, 0); return cam.p(add(v, mul(sl.N, h - sl.high(v)))); }, side = (g) => { const ps = []; for (let s = -BOARD.half - 5; s <= end; s += 6) ps.push(on(s, g * w(s))); return ps; };
    const wave = [...Array(9)].map((_, i) => { const x = i / 4 - 1; return on(end + 5 - 11 * x * x, x * w(end) * 1.12, DEEP + 2.5 * (1 - x * x)); });
    let s = `<path class="h-top h-cover" d="${path2([...side(1), ...(nose == null ? [] : wave.slice().reverse()), ...side(-1).reverse()])}" fill="${K.top}" stroke="${K.top}" stroke-width="3" stroke-linejoin="round"/>`;
    if (nose != null) s += line2(wave, K.shade, 2.2);
    /* a soft shade along both sides says how the board lies under there */
    for (const g of [1, -1]) s += line2(side(g).slice(2, -1), K.rim, 1.6, 'opacity=".75"');
    return s;
  }
  /* what is left of a boot above the snow */
  const bootTop = (run, s, key) => { const up = norm(sub(s.knee, s.ankle)), h = run.sl.high(s.ankle), low = h > DEEP + 3 ? add(s.ankle, mul(run.sl.N, DEEP + 3 - h)) : add(s.ankle, mul(up, (DEEP + 3 - h) / Math.max(0.3, dot(up, run.sl.N)))), top = add(s.ankle, mul(up, 14));
    return { key, limb: key, z: 1, caps: [[low, top, 7]], draw: (cam) => { const [x, y] = cam.p(add(low, mul(run.sl.N, -2))); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="10" ry="${f1(2 + 8 * cam.C.y)}" fill="#dbe8f7"/>` + cap(cam.p(low), cam.p(top), 11, SHOE); } }; };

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
  /* ── the snow school's cures ── what the fields mean stands in cure.js */
  const ABOVE = (over, props) => ({ props: (S, run) => [...(props ? props(S, run) : []), { key: "ring", top: true, draw: (cam) => over(cam, S) }] });
  /* thrown on the back over the heel edge, as in FALLS.slam, but rounded: chin in, fists at the chest, and the head stays off the snow */
  const TUCKED = (t0) => { const [a, b] = FALLS.slam(t0), small = { ...FISTS, kF: [0.4, 0.1, 1], kR: [0.4, -0.1, 1] }; return [
    { ...a, sc: [-42, 0, 128], head: [-38, 0, 147], hF: [-16, 14, 116], hR: [-16, -14, 116], ...FISTS },
    { ...b, sc: [-103, 0, 77], head: [-105, 0, 97], hF: [-82, 8, 88], hR: [-82, -8, 88], ...small, gz: [0.85, 0, 0.5] },
    { t: t0 + 0.6, board: { phi: -50, h: 6 }, pel: [-76, 0, 13], sc: [-117, 0, 35], head: [-124, 0, 53], hF: [-98, 7, 50], hR: [-98, -7, 50], ...small, gz: [0.8, 0, 0.6] },
    { t: t0 + 1.1, board: { phi: -52, h: 14 }, pel: [-79, 0, 15], sc: [-125, 0, 23], head: [-136, 0, 38], hF: [-109, 7, 39], hR: [-109, -7, 39], ...small, gz: [0.72, 0, 0.68] }]; };
  const CURES = {
    stance: {
      waist: { beat: "bend", from: 1.4, to: 4, ring: [[0, "chest"], [2.4, "knees"]] },
      /* down and up twice, and it stays down */
      stiff: { ring: "knees", make: { dur: 3.8, loop: false, beats: [{ t: 0 }], keys: { psi: -90, knee: [[0, 8], [0.6, 62], [1.1, 34], [1.7, 66], [2.2, 60], [3.8, 60]], lean: [[0, 4], [0.6, 12], [1.1, 8], [1.7, 13], [2.2, 12], [3.8, 12]], phi: 0, look: -40, sh: 4, hips: 3, down: 3 } } },
      twist: { beat: "look", from: 6.2, to: 8.8, ring: "head" },
    },
    fall_back: {
      hands: { beat: "sit", from: 0.9, to: 2.45, ring: "hands" },
      stiff: { beat: "roll", from: 0.9, to: 2.45, ring: [[0, "pel"], [1.6, ["hands", "head"]]] },
    },
    fall_front: { hands: { beat: "knees", from: 0.6, to: 1.86, ring: [[0, "knees"], [1.5, "hands"]] } },
    skate: { reach: { beat: "push", from: 0.6, to: 2.6, ring: "L.foot" } },
    straight: {
      back: { beat: "glide", from: 1, to: 3.2, ring: ["L.hand", "L.foot"] },
      waist: { beat: "glide", from: 1, to: 3.2, ring: "head" },
    },
    glide: {
      drift: { beat: "flat", from: 2.4, to: 4.3, ring: [[0, "nose"], [3.6, "head"]] },
      back: { beat: "flat", from: 2.4, to: 4.3, ring: [[0, "knees"], [3.6, "L.foot"]] },
    },
    slip_heel: {
      look: { beat: "ease", from: 1.4, to: 3.8, ring: "head" },
      uneven: { beat: "press", from: 4, to: 6.2, ring: "feet" },
      flat: { beat: "press", from: 2.6, to: 6.2, ring: "feet" },
      /* the edge is kept up; and if it catches after all, the fall that goes well */
      "flat@fall": { from: 0.8, to: 3.12, ring: [[0, "feet"], [2.3, "hands"]], make: { ...SCENES.slip_heel.mistakes.flat, alert: [], dur: 4, sway: -24 } },
    },
    slip_toe: {
      waist: { beat: "stand", from: 0, to: 2.4, ring: [[0, "pel"], [1.4, "head"]] },
      flat: { beat: "press", from: 2.6, to: 6.2, ring: [[0, "feet"], [4.6, "knees"]] },
      "flat@fall": { from: 0.8, to: 3.35, ring: [[0, "feet"], [2.3, ["head", "hands"]]], make: { ...SCENES.slip_toe.mistakes.flat, alert: [], dur: 4, sway: 24, hand: [{ from: 2.25, hold: true, keys: TUCKED(2.25) }] } },
    },
    leaf_heel: {
      look: { beat: "front", from: 1.2, to: 3.6, ring: [[0, "knees"], [2.4, "head"]] },
      still: { beat: "front", from: 1.2, to: 3.6, ring: "pel" },
      flat: { beat: "front", from: 1.2, to: 4, ring: "L.foot" },
    },
    leaf_toe: {
      waist: { beat: "front", from: 1.2, to: 3.6, ring: "pel" },
      swing: { beat: "front", from: 1.2, to: 4.2, ring: "knees" },
      flat: { beat: "brake", from: 2.4, to: 6, ring: [[0, "feet"], [4.4, "knees"]] },
    },
    dip_heel: {
      slide: { beat: "across", from: 4.6, to: 6.3, ring: [[0, "feet"], [5.6, "head"]] },
      late: { beat: "up", from: 1.4, to: 4.8, ring: "L.foot" },
    },
    tbar: { sit: { beat: "pull", from: 2.4, to: 4.8, ring: "knees" } },
    turn_heel: {
      rush: { beat: "wait", from: 3.3, to: 6, ring: [[0, "L.foot"], [5.1, "pel"]] },
      back: { beat: "wait", from: 2.6, to: 4.7, ring: "L.foot", sign: { stand: 1 } },
      waist: { beat: "finish", from: 5.1, to: 7.6, ring: [[0, "chest"], [6.4, "knees"]] },
    },
    turn_toe: {
      rush: { beat: "wait", from: 3.3, to: 6, ring: "L.foot" },
      back: { beat: "flat", from: 1.4, to: 4.4, ring: "pel" },
      waist: { beat: "edge", from: 5.1, to: 7.6, ring: [[0, "knees"], [6.4, "chest"]] },
      twist: { beat: "edge", from: 3.2, to: 6, ring: [[0, "L.knee"], [4.4, "pel"]] },
    },
    link: {
      straight: { beat: "heel", from: 5.9, to: 7.7, ring: "nose" },
      stiff: { beat: "heel", from: 5, to: 7, ring: "knees" },
      twist: { beat: "toe", from: 1.2, to: 3.7, ring: "hands" },
    },
    round: { straight: { beat: "close", from: 2.5, to: 5, ring: "nose" } },
    steep: { back: { beat: "commit", from: 0.7, to: 1.6, rate: 0.6, ring: "L.knee", sign: { stand: 1 } } },
    /* without the scene's own ring round the shin */
    tap: {
      squat: { beat: "front", from: 1, to: 2.9, ring: "pel", make: { beats: [{ t: 0 }] } },
      fold: { beat: "front", from: 0.6, to: 2.05, ring: [[0, "pel"], [1.5, "L.foot"]], make: { beats: [{ t: 0 }] } },
    },
    snow_ice: { edge: { beat: "grip", from: 1, to: 3.7, ring: "feet" } },
    snow_slush: { slow: { beat: "bumps", from: 3.3, to: 5, ring: "knees" } },
    snow_fresh: { front: { beat: "calm", from: 3, to: 4.7, ring: ["pel", "R.knee"] } },
    flats: { sideways: { beat: "toe", from: 0, to: 2.6, ring: "nose" } },
    /* the falling leaf toward the rear foot */
    switch_link: { twist: { scene: "leaf_heel", beat: "back", from: 6.8, to: 9.8, ring: "R.foot" } },
    carve: { skid: { beat: "ride", from: 1.4, to: 3.8, ring: "R.foot", make: { slope: 5 } } },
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
  /* ── the snow school's whys ── what the fields mean stands in tale.js; the lessons go by their ids on the site */
  /* sitting too far from the board: he rocks forward, does not get over it, and sits again */
  const STUCK = (() => { const up = { board: { phi: -28 }, pel: [-49, 0, 17], sc: [-24, 0, 62], head: [-10, 0, 75], hF: [6, 18, 44], hR: [-6, -20, 40], eF: [0, 1, 0], eR: [0, -1, 0], ...KNEES_UP, gz: [1, 0.1, -0.3] }; return { dur: 3.6, hand: [{ from: 0, fresh: true, keys: [{ t: 0, ...SIT }, { t: 0.4, ...SIT }, { t: 1.1, ...up }, { t: 1.8, ...SIT }, { t: 2.5, ...up }, { t: 3.2, ...SIT }, { t: 3.6, ...SIT }] }] }; })();
  const WHYS = {
    gear: [
      { scene: "kit", from: 0.2, to: 1.4 },
      { to: 2.4, bad: 1, near: ["R.foot", 88] },
      { from: 1.2, to: 2.4, good: 1, near: ["L.foot", 88] },
      { from: 3.6, to: 5, good: 1 },
      { from: 6, to: 7.6, good: 1 },
    ],
    protection: [
      { scene: "fall_back", mistake: "hands", from: 0.4, to: 1.5 },
      { to: 2.2, rate: 0.6, bad: 1 },
      { scene: "guards", from: 5.2, to: 6.2, good: 1, near: ["hands", 130], signs: [{ ring: "hands" }] },
      { from: 6.2, to: 7.2, good: 1, near: ["head", 120], signs: [{ ring: "head" }] },
    ],
    stance: [
      { scene: "stance", mistake: "stiff", from: 0, to: 1.9 },
      { to: 4.3, bad: 1, signs: [{ ring: "knees" }] },
      { scene: "stance", from: 2, to: 4, good: 1, signs: [{ ring: "knees" }] },
      { from: 9.8, to: 12, good: 1, signs: [{ ring: "pel" }] },
    ],
    fall: [
      { scene: "fall_back", mistake: "hands", from: 0.2, to: 1.5 },
      { to: 2.2, rate: 0.6, bad: 1 },
      { scene: "fall_back", from: 0.6, to: 1.7, good: 1, signs: [{ ring: "hands" }] },
      { to: 3, rate: 0.8, good: 1, signs: [{ ring: "head" }] },
    ],
    "get-up": [
      { scene: "up_heel", from: 0, to: 1, signs: [{ ring: "feet" }] },
      { scene: "up_heel", make: STUCK, from: 0.3, to: 3.3, rate: 1.2, bad: 1, signs: [{ gap: ["pel", "feet"], at: 1.8 }] },
      { scene: "up_heel", from: 1.2, to: 2.6, good: 1, signs: [{ arrow: "pel", to: "toes", into: 1, long: 30, skip: 16 }] },
      { from: 2.6, to: 3.5, good: 1, signs: [{ ring: "hands" }] },
      { to: 6.6, rate: 1.4, good: 1, signs: [{ way: "pel", since: 3.6 }] },
    ],
    skate: [
      { scene: "skate", from: 0, to: 0.5, signs: [{ ring: "R.foot" }] },
      { scene: "skate", mistake: "reach", from: 0.4, to: 3.4, rate: 1.2, bad: 1, signs: [{ ring: "nose", at: 1 }] },
      { scene: "skate", from: 0, to: 0.7, good: 1, signs: [{ ring: "L.foot" }] },
      { to: 3.8, rate: 1.2, good: 1 },
    ],
    straight: [
      { scene: "straight", mistake: "back", from: 0, to: 1.3, signs: [{ arrow: "nose", to: "fall", long: 40 }] },
      { to: 3.6, bad: 1, signs: [{ arrow: "chest", to: "uphill", long: 36, skip: 20, at: 1.8 }] },
      { scene: "straight", from: 1, to: 3, good: 1, signs: [{ ring: "L.foot" }] },
      { from: 4.1, to: 6.8, rate: 1.2, good: 1, signs: [{ ring: "R.foot", at: 4.7 }] },
    ],
    "slip-heel": [
      { scene: "slip_heel", from: 0, to: 0.8, signs: [{ ring: "feet" }] },
      { scene: "slip_heel", mistake: "uneven", from: 0.6, to: 3.4, rate: 1.1, bad: 1, signs: [{ way: "nose", since: 0.6 }] },
      { scene: "slip_heel", from: 1.2, to: 3.4, good: 1, signs: [{ arrow: "board", to: "fall", long: 44, skip: 20, at: 2 }] },
      { from: 4.4, to: 6.8, rate: 1.1, good: 1, signs: [{ ring: "feet", at: 5 }] },
    ],
    "slip-toe": [
      { scene: "slip_toe", from: 0, to: 1.2, signs: [{ ring: "toeedge" }] },
      { scene: "slip_toe", mistake: "waist", from: 1, to: 3.4, bad: 1, signs: [{ ring: "pel" }] },
      { scene: "slip_toe", from: 1.6, to: 3.6, good: 1, signs: [{ ring: "pel" }] },
      { from: 4.4, to: 6.8, rate: 1.1, good: 1, signs: [{ ring: "knees", at: 5 }] },
    ],
    "leaf-heel": [
      { scene: "leaf_heel", mistake: "still", from: 0.2, to: 1.4, signs: [{ arrow: "nose", to: "nose", long: 36, skip: 14 }] },
      { to: 3.8, bad: 1, signs: [{ arrow: "board", to: "fall", long: 50, skip: 20 }] },
      { scene: "leaf_heel", from: 0.4, to: 2, good: 1, signs: [{ ring: "L.foot" }] },
      { to: 4.4, rate: 1.1, good: 1, signs: [{ way: "board", since: 2 }] },
      { to: 6.3, good: 1, signs: [{ ring: "feet", at: 5 }] },
    ],
    "leaf-toe": [
      { scene: "leaf_toe", from: 0, to: 1.2, signs: [{ arrow: "nose", to: "nose", long: 36, skip: 14 }] },
      { scene: "leaf_toe", mistake: "swing", from: 0.8, to: 3, bad: 1, signs: [{ ring: "shoulders" }, { way: "nose", since: 1.4 }] },
      { scene: "leaf_toe", from: 1, to: 2.8, good: 1, signs: [{ ring: "L.knee" }] },
      { to: 6.2, rate: 1.4, good: 1, signs: [{ way: "board", since: 2.8 }] },
    ],
    traverse: [
      { scene: "dip_heel", from: 0.6, to: 2.2, signs: [{ turn: "nose", about: "board", by: -46, wide: 1.12 }] },
      { scene: "dip_heel", mistake: "late", from: 1, to: 3.6, rate: 1.1, bad: 1, signs: [{ arrow: "nose", to: "fall", long: 50, at: 2.6 }] },
      { scene: "dip_heel", from: 1.2, to: 3, good: 1, signs: [{ ring: "nose" }] },
      { to: 5.2, good: 1, signs: [{ way: "nose", since: 3 }] },
    ],
    chairlift: [
      { scene: "chair", from: 6.2, to: 7.6, signs: [{ ring: "R.foot" }] },
      { scene: "straight", mistake: "back", from: 1.2, to: 3.4, bad: 1, signs: [{ arrow: "chest", to: "uphill", long: 36, skip: 20, at: 2 }] },
      { scene: "chair", from: 7.4, to: 8.5, good: 1, signs: [{ ring: "nose" }] },
      { to: 9.6, good: 1, signs: [{ arrow: "pel", to: "up", long: 30, skip: 24, at: 9.2 }] },
      { to: 11.4, good: 1, signs: [{ arrow: "nose", to: "nose", long: 40, at: 10.2 }] },
    ],
    draglift: [
      { scene: "tbar", from: 0.4, to: 2.2, signs: [{ ring: "L.hand", at: 1.8 }] },
      { scene: "tbar", mistake: "sit", from: 2.6, to: 5.2, bad: 1, signs: [{ ring: "pel" }] },
      { scene: "tbar", from: 2.2, to: 3.6, good: 1, signs: [{ ring: "knees" }] },
      { to: 5.8, good: 1, signs: [{ arrow: "nose", to: "uphill", long: 44 }] },
    ],
    glide: [
      { scene: "glide", mistake: "drift", from: 0, to: 0.9, signs: [{ arrow: "nose", to: "fall", long: 44 }] },
      { to: 2.4, bad: 1, signs: [{ ring: "head" }, { ring: "nose", at: 1.6 }] },
      { to: 3.6, bad: 1 },
      { scene: "glide", from: 2.7, to: 4.4, good: 1, signs: [{ ring: "head" }, { ring: "feet" }] },
      { from: 8, to: 10.4, rate: 1.2, good: 1, signs: [{ way: "nose", since: 8 }] },
    ],
    "turn-heel": [
      { scene: "turn_heel", from: 0.6, to: 2.2, signs: [{ turn: "nose", about: "board", by: 76, wide: 1.12 }] },
      { scene: "turn_heel", mistake: "back", from: 1, to: 3.2, rate: 1.1, bad: 1, signs: [{ stand: 1, at: 2.1 }] },
      { to: 5, bad: 1, near: [["pel", "nose"], 262], signs: [{ arrow: "nose", to: "fall", long: 60, skip: 14 }] },
      { scene: "turn_heel", from: 2.8, to: 4.6, good: 1, signs: [{ stand: 1, at: 3.6 }] },
      { to: 7.2, rate: 1.4, good: 1, near: ["L.knee", 150], signs: [{ ring: "L.cuff", at: 5.6 }, { arrow: "L.cuff", to: "heels", into: 1, long: 30, skip: 14, at: 6 }] },
    ],
    "turn-toe": [
      { scene: "turn_toe", from: 0.8, to: 2.4, signs: [{ arrow: "pel", to: "toes", long: 52, skip: 20 }] },
      { scene: "turn_toe", mistake: "twist", from: 0, to: 1.8, bad: 1, signs: [{ ring: "pel", at: 1 }] },
      { to: 4.4, bad: 1, signs: [{ ring: "shoulders", at: 2 }, { way: "nose", since: 2.6 }] },
      { scene: "turn_toe", from: 3, to: 5.2, rate: 1.1, good: 1, signs: [{ ring: "L.knee" }, { way: "pel", since: 3 }] },
      { to: 7.4, rate: 1.3, good: 1, near: ["L.knee", 150], signs: [{ ring: "L.cuff", at: 5.8 }, { arrow: "L.cuff", to: "toes", into: 1, long: 30, skip: 14, at: 6.2 }] },
    ],
    "edge-catch": [
      { scene: "slip_toe", mistake: "flat", from: 0.4, to: 1.7, signs: [{ arrow: "board", to: "fall", long: 44, skip: 20 }] },
      { to: 2.3, rate: 0.5, bad: 1, near: ["heeledge", 130], signs: [{ ring: "heeledge" }] },
      { to: 3.2, bad: 1 },
      { scene: "slip_toe", from: 2.2, to: 4.4, good: 1, near: ["heeledge", 150], show: ["edge"], signs: [{ ring: "heeledge" }] },
    ],
    link: [
      { scene: "turn_toe", from: 6.2, to: 8.4, rate: 1.1 },
      { scene: "link", mistake: "straight", from: 0, to: 2.6, bad: 1, near: [["pel", "nose"], 262], signs: [{ arrow: "nose", to: "fall", long: 40 }] },
      { scene: "link", from: 2.2, to: 4, good: 1, signs: [{ way: "nose", since: 2.2 }] },
      { to: 6.6, good: 1, signs: [{ way: "nose", since: 4 }] },
    ],
    shape: [
      { scene: "round", mistake: "straight", from: 0, to: 2.2, near: [["pel", "nose"], 262], signs: [{ arrow: "nose", to: "fall", long: 40 }] },
      { to: 4.4, bad: 1, signs: [{ ring: "nose" }] },
      { scene: "round", from: 1.8, to: 4.2, good: 1, signs: [{ way: "nose", since: 1.8 }] },
      { to: 6.4, good: 1, signs: [{ ring: "nose" }] },
    ],
    steeper: [
      { scene: "steep", from: 0, to: 0.9, signs: [{ arrow: "board", to: "fall", long: 50, skip: 20 }] },
      { scene: "steep", mistake: "back", from: 0.4, to: 2.8, rate: 1.1, bad: 1, signs: [{ stand: 1, at: 1.4 }] },
      { scene: "tap", from: 0.5, to: 2.05, good: 1, near: [["chest", "L.foot"], 190], signs: [{ ring: "L.hand", at: 1.5 }] },
      { to: 3.3, good: 1, signs: [{ ring: "nose" }] },
      { to: 4.2, good: 1, signs: [{ arrow: "pel", to: "up", long: 30, skip: 24 }] },
    ],
    snow: [
      { scene: "snow_ice", mistake: "edge", from: 0, to: 1 },
      { to: 3, bad: 1 },
      { scene: "snow_ice", from: 1, to: 2.8, good: 1, signs: [{ ring: "feet" }] },
      { from: 4, to: 6.2, rate: 1.1, good: 1, signs: [{ way: "nose", since: 4 }] },
      { scene: "snow_fresh", from: 2.4, to: 4.4, good: 1 },
    ],
    flats: [
      { scene: "flats", from: 0.2, to: 1.6 },
      { scene: "flats", mistake: "sideways", from: 0.8, to: 2.55, bad: 1, signs: [{ turn: "nose", about: "board", by: 50, start: -50, wide: 1.12, at: 2 }] },
      { to: 3.6, bad: 1 },
      { scene: "flats", from: 0, to: 1, good: 1, signs: [{ arrow: "nose", to: "fall", long: 44 }] },
      { to: 2.8, good: 1, near: ["toeedge", 150], signs: [{ ring: "toeedge" }] },
    ],
    switch: [
      { scene: "switch_link", from: 0.2, to: 1.8, signs: [{ ring: "R.foot" }] },
      { scene: "switch_link", mistake: "twist", from: 1, to: 3.4, bad: 1, signs: [{ ring: "shoulders" }] },
      { scene: "leaf_heel", from: 6.8, to: 9.2, good: 1, signs: [{ ring: "R.foot" }] },
      { scene: "switch_link", from: 2.2, to: 5, rate: 1.1, good: 1, signs: [{ way: "tail", since: 2.2 }] },
    ],
    carve: [
      { scene: "carve", mistake: "skid", from: 1.4, to: 3.2 },
      { to: 4.6, signs: [{ ring: "tail", bad: 1 }] },
      { scene: "carve", from: 0.9, to: 2.6, good: 1, show: ["edge"], signs: [{ ring: "feet" }] },
      { to: 4.6, good: 1, signs: [{ ring: "tail" }] },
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
  /* ── the snow school on the lesson player (docs/app/lesson/player.js): the hill, the edge, the weight, the map ──
     In a text, {a|b} is a for a regular and b for a goofy rider. The rider rides with the page's front foot
     (html[data-stance], event "snow-stance"). A scene may be `plain` (no signs), have a `corner` ("feet", "leg" or null in place of
     the map) and say what is `good` about it; a mistake may `begin` later than its scene. */
  const COURSE = {
    name: "snow", css: "sn", words: {"play":["播放","Play","Abspielen"],"pause":["暂停","Pause","Pause"],"back":["退一格","Back a frame","Ein Bild zurück"],"next":["进一格","Forward a frame","Ein Bild vor"],"speed":["速度","Speed","Tempo"],"time":["进度","Position","Position"],"iso":["斜前方","Angle","Schräg"],"behind":["背后","Behind","Hinten"],"side":["侧面","Side","Seite"],"top":["俯视","Above","Oben"],"face":["正面","Front","Vorne"],"free":["自由视角","Free view","Freie Ansicht"],"views":["视角","View","Ansicht"],"layers":["标注","Overlays","Einblendungen"],"edge":["刃","Edge","Kante"],"mass":["重心","Balance","Schwerpunkt"],"look":["视线和肩","Eyes & shoulders","Blick & Schultern"],"trail":["走线","Track","Spur"],"map":["小地图","Map","Karte"],"feet":["脚下特写","Close-up of the foot","Fuß von nahem"],"leg":["前腿特写","Close-up of the front leg","Vorderes Bein von nahem"],"nose":["板头","Nose","Nose"],"steps":["分解图","Stills","Einzelbilder"],"heel":["后刃","Heel edge","Fersenkante"],"toe":["前刃","Toe edge","Zehenkante"],"flat":["板放平","Flat base","Belag flach"],"air":["板离雪","Board off snow","Brett in der Luft"],"front":["前脚","Front","Vorne"],"rear":["后脚","Rear","Hinten"],"fall":["滚落线","Fall line","Falllinie"],"right":["正确动作","Done right","So ist es richtig"],"wrong":["错误示范","Mistake","Fehler"],"tries":["看看错的样子","See it go wrong","So sieht der Fehler aus"],"nextStep":["下一步","Next step","Nächster Schritt"],"again":["再看一遍","Play again","Noch einmal ansehen"],"fix":["改法","Fix","So geht’s"],"drag":["↔ 在画面上左右拖动，可以转着看","↔ Drag the picture sideways to look around","↔ Bild seitlich ziehen, um von allen Seiten zu schauen"],"goodFall":["该这样摔","Fall like this","So fällst du richtig"],"goodRise":["这样起来","Get up like this","So stehst du auf"],"stage":["动画：可以左右拖动换角度，方向键也行，空格播放或暂停","Animation: drag or use the arrow keys to turn it, space to play or pause","Animation: ziehen oder Pfeiltasten zum Drehen, Leertaste für Start und Pause"],"slope":["坡度","Slope","Neigung"],"uphill":["山上","uphill","bergauf"],"downhill":["山下","downhill","bergab"]}, layers: ["edge", "mass", "look", "trail", "map"], speeds: "bar",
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
      const cornerOf = () => !p.shot && p.on.map && !p.scene.plain && (p.scene.corner === undefined ? "map" : p.scene.corner);
      /* the eye may not go under the snow: how low it can stand depends on where it stands */
      const held = ({ yaw, pitch }) => ({ yaw, pitch: Math.min(88, Math.max(0, Math.atan(0.07 - Math.tan(p.scene.slope * deg) * Math.sin(yaw * deg)) / deg, pitch)) });
      /* the scene's own eye may move (run.js: view); it does under the angle chosen by hand too, but not under a named view */
      const now = () => shownAt(p.t, p.kept ? p.part : null); let along = 1; const moved = () => { const { run, scene } = p, t = now(); if (!along) return { yaw: 0, pitch: 0 }; const v = run.view(t); return { yaw: (v.yaw - scene.cam[0]) * along, pitch: (v.pitch - scene.cam[1]) * along }; };
      const camOf = (v) => { const h = held(v); return camera(goofy() ? 180 - h.yaw : h.yaw, h.pitch); };
      const areaOf = (eye, w, h, t = now()) => frameOf(p.run, t, eye, w, h, cornerOf()), boxOf = (...a) => areaOf(...a).map(f1).join(" ");
      /* the page's words over the picture, in screen pixels from its corner; measured when they change, not in every frame */
      let over = [];
      const wordsOn = (a) => { const k = a[2] / p.box[0]; return over.map(([x0, y0, x1, y1]) => [a[0] + x0 * k - 7, a[1] + y0 * k - 9, a[0] + x1 * k + 7, a[1] + y1 * k + 9]); };
      const layers = () => (p.shot ? Object.fromEntries([...COURSE.layers.map((k) => [k, p.shot.show.includes(k) ? 1 : 0]), ["trail", 1], ["line", p.shot.signs.some((s) => s.to === "fall") ? 0 : 1]]) : { ...p.on, line: p.on.trail });
      /* a word keeps clear of what the why points with */
      const signBoxes = (cam, run, t) => (p.shot?.signs || []).filter((s) => !s.ring).flatMap((s) => { const ps = signPath(cam, run.at(t), run, s); return ps.slice(1).map((b, i) => [Math.min(b[0], ps[i][0]) - 8, Math.min(b[1], ps[i][1]) - 8, Math.max(b[0], ps[i][0]) + 8, Math.max(b[1], ps[i][1]) + 8]); });
      const picture = (cam) => (e) => p.closer(areaOf(e, ...p.box), goofy() ? mirrored(cam) : cam);
      window.addEventListener("snow-stance", p.marks);

      return {
        held, mirrored: goofy, tell: (s) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (goofy() ? b : a)),
        draw() {
          const { run, scene, look } = p, t = now(), cam = camOf({ yaw: look.yaw + moved().yaw, pitch: look.pitch + moved().pitch }), box = picture(cam), { svg, S, eye } = sceneSvg(run, t, { cam, goofy: goofy(), words: { fall: say(p.shot ? "downhill" : "fall"), nose: say("nose") }, layers: layers(), area: box, over: (a) => [...wordsOn(a), ...signBoxes(goofy() ? mirrored(cam) : cam, run, t)] });
          p.svg.setAttribute("viewBox", box(eye).map(f1).join(" ")); p.svg.innerHTML = svg;
          const m = q("map"), map = cornerOf(); m.style.display = map ? "" : "none"; m.classList.toggle("big", map === "leg"); if (map) m.innerHTML = ({ feet: feetSvg, leg: legSvg }[map] || mapSvg)(run, t, { goofy: goofy() });
          const e = q("edge"), key = S.b.phi && S.by === "hand" && !S.edge ? "air" : S.edge > 0 ? "toe" : S.edge < 0 ? "heel" : "flat"; e.dataset.edge = key; e.textContent = say(key) + (S.edge ? ` ${Math.round(Math.abs(S.b.phi))}°` : "");
          const w = q("weight"), share = Math.round((S.o.w ?? 0.5) * 100), f = scene.tailFirst ? 100 - share : share; w.hidden = !!(p.shot || scene.noWeight || scene.plain); w.style.visibility = S.by === "ride" ? "" : "hidden"; w.children[0].textContent = `${say("front")} ${f}`; w.children[2].textContent = `${100 - f} ${say("rear")}`; w.querySelector("u").style.width = f + "%";
          q("sky").style.setProperty("--pan", `${f1((goofy() ? -1 : 1) * look.yaw * -2.2)}px`); q("sky").style.setProperty("--drop", `${f1(look.pitch * 1.6)}px`);
        },
        still(at) { const { svg, eye } = sceneSvg(p.run, at, { cam: camOf(p.run.view(at)), goofy: goofy(), words: { fall: "", nose: "" }, layers: { ...layers(), look: 0 }, area: (e) => areaOf(e, 200, 210, at), over: null }); return { svg, box: boxOf(eye, 200, 210, at) }; },
        /* to a named view and back, as long as the glide there takes */
        tick(gone) { const to = p.view === "iso" ? 1 : p.view === "free" ? along : 0; if (along === to) return false; along = calm.matches ? to : to > along ? Math.min(to, along + gone / 0.42) : Math.max(to, along - gone / 0.42); return along !== to; },
        marks() {
          const { scene } = p, tag = q("tag"), good = !p.wrong && !p.shot && scene.good; tag.classList.toggle("good", !!good); if (good) { tag.hidden = false; tag.textContent = `✓ ${say(good)}`; }
          q("slope").innerHTML = scene.slope ? `<svg viewBox="0 0 22 12"><path d="M1 1.5L21 11H1z"/></svg>${say("slope")} ${scene.slope}°` : "";
          const map = q("[data-layer='map']"); map.hidden = scene.corner === null; if (scene.corner) map.textContent = say(scene.corner);
          q("[data-do='layers']").hidden = !!scene.plain; q("marks").hidden = !!(p.shot || scene.plain); if (scene.plain) q("layers").hidden = true;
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
