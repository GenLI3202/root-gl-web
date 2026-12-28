/**
 * The moves, each where one needs it. Every one says in a line what it is about and what
 * one gains by it; then, step by step, what one sees and which key goes with it, or that everything
 * is let go; and what went wrong, with the way to do better. What the body does for it on a real
 * slope stands at the end, in the sentence to take along.
 */
import { Body } from "../body/present";
import type { Skill } from "../sim/skills";
import { LOG, logAhead } from "../sim/logs";
import { follows } from "../sim/tricks";
import type { Trick } from "../sim/tricks";
import { FLAT, STEP } from "../sim/tuning";
import { CHAIR } from "./chair";
import type { Miss, Press, Situation, Stage } from "./encounter";
import { FREE, SEE } from "./moments";
import type { MomentId } from "./moments";
import type { Text } from "./tips";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

const HOLD = (key: Press["key"]): Press => ({ key, how: "hold" });
const TAP = (key: Press["key"]): Press => ({ key, how: "tap" });

/** The signs on the snow that belong to an exercise; others would only draw one's eye away */
const TURNS: readonly MomentId[] = ["change", "early", "flat", "tree"];
const PEOPLE: readonly MomentId[] = ["people"];

const UPRIGHT = t("板没横住：按住{leaf}别松", "The board swung downhill: keep holding {leaf}", "Das Board hat sich gedreht: halte {leaf} durchgehend");
const PASSED = t("绕过去了，没停下。看到人就按住{slip}", "Round them, but you did not stop. See people: hold {slip}", "Vorbei, aber nicht angehalten. Siehst du Leute: {slip} halten");
const ROUND = t("转弯也能停，这回练刹车：按住{slip}", "Turning stops you too, but this is the brake: hold {slip}", "Kurven bremsen auch, aber hier geht es ums Bremsen: {slip} halten");
const LATE = t("停晚了。一看到人，就按住{slip}", "Too late. Hold {slip} as soon as you see them", "Zu spät. {slip} halten, sobald du sie siehst");
const STRAIGHT = t("按晚了，直冲太久。地上一变绿就按{turn}", "Too late, straight too long. Press {turn} as soon as the snow turns green", "Zu spät, zu lange geradeaus. {turn}, sobald der Schnee grün wird");
const EARLY = t("按早了，地上还发红。等变绿再按{turn}", "Too early, the snow was still red. Wait for green, then {turn}", "Zu früh, der Schnee war noch rot. Warte auf Grün, dann {turn}");
const LATE_CHANGE = t("按晚了。地上一变绿就按{turn}", "Too late. Press {turn} as soon as the snow turns green", "Zu spät. {turn}, sobald der Schnee grün wird");
const GREEN = t("地上变绿了，就是现在", "The snow turns green: now", "Der Schnee wird grün: jetzt");
const CHANGE_NAME = t("变绿换刃", "On green", "Bei Grün");
const HIT = t("撞上了。早一点往空的那边飘", "You ran into them. Drift to the free side sooner", "Zusammengestoßen. Pendle früher zur freien Seite");

/** A change of edges that was not made on green: straight too long, or under a red sign */
function missed(s: Stage, step: number): Miss | null {
  if (!s.own) return null;
  for (const e of s.events) {
    if (e.kind === "fall") return { step, text: e.why === "flat" ? STRAIGHT : EARLY };
    if (e.kind !== "change") continue;
    if (e.verdict === "shaky" || e.verdict === "early") return { step, text: EARLY };
    // A little late is no harm; once the orange ring has come it is one
    if (e.verdict === "late" && s.ride.wavers * FLAT.trips >= FLAT.shakes * 0.98) return { step, text: LATE_CHANGE };
  }
  return null;
}
/** Whether the brake itself has been used */
function braked(s: Stage): void {
  if (s.own && s.controls.crouch > 0.6) s.n.braked = 1;
}

/** A short steep stretch, and people standing below it */
const slip: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 92, d: 2 },
  speed: 4,
  see: t("坡突然变陡，下面站着人。停不下来，就冲过去了", "It gets steeper, with people below. You cannot stop", "Es wird steiler, unten stehen Leute. Du kannst nicht bremsen"),
  about: t("学停下：按住{slip}，板横过来刮住雪", "Stopping: hold {slip}, the board turns across and scrapes", "Anhalten: {slip} halten, das Board stellt sich quer und bremst"),
  seconds: 5.6,
  begin(s) {
    for (const [at, d] of [[137, -5], [139.5, -1.5], [137.5, 2.5], [141, 6]]) s.put(at, d);
  },
  without: () => ({ tall: 1 }),
  wreck(s) {
    if (s.near < 8) s.ride.topple("front", "edge");
  },
  lead: () => ({}),
  wrong: { step: 0, name: t("没刹车", "No brake", "Nicht gebremst") },
  cues: [
    {
      when: (s) => s.s > 110,
      name: t("刹住", "Brake", "Bremsen"),
      body: t("下面有人，一直按到停稳", "People below: hold it until you stand", "Unten sind Leute: halten, bis du stehst"),
      press: HOLD("slip"),
      until: (s) => s.ride.speed < 0.5,
    },
  ],
  judge(s) {
    if (s.near < 2.4) return LATE;
    if (s.s > 143 || s.past > 2) return PASSED;
    if (s.ride.speed > 0.5 || s.since < 0.5) return null;
    return s.n.braked ? "good" : ROUND;
  },
  goes: braked,
  take: {
    when: t("前面太陡，或者站着人", "Too steep ahead, or people standing there", "Zu steil voraus, oder da stehen Leute"),
    then: t("把板横过来，脚尖勾紧，停在雪道边", "Board across, toes up, stop at the side", "Board quer, Zehen hoch, am Rand anhalten"),
  },
};

/** Along the hill toward the trees beside the piste */
const turn: Situation = {
  shows: TURNS,
  at: { piste: "wide", s: 58, d: 1 },
  speed: 5.5,
  see: t("越滑越靠边。再不转弯，就进树林了", "You are heading for the trees. Time to turn", "Der Pistenrand kommt näher. Gleich bist du im Wald"),
  about: t("刃是板的两条长边。地上变绿，按{turn}换一条", "Edges are the board's two long sides. On green press {turn} to change them and turn", "Kanten sind die zwei langen Seiten. Bei Grün {turn}: Kante wechseln und Kurve fahren"),
  seconds: 5.4,
  without: (s) => s.keep(-58),
  wreck(s) {
    if (s.past > 0.5) s.ride.topple("front", "edge");
  },
  lead: (s) => s.keep(-56),
  wrong: { step: 0, name: t("没松手", "Held on", "Festgehalten") },
  cues: [
    {
      when: (s) => s.round < -40 && s.d < -5.5,
      name: t("松手", "Let go", "Loslassen"),
      body: t("快出雪道了。松开，等地上变绿", "Near the edge. Let go and wait for green", "Nah am Rand. Loslassen und auf Grün warten"),
      press: FREE,
    },
    {
      when: (s) => s.round > -14,
      name: CHANGE_NAME,
      body: GREEN,
      press: TAP("turn"),
    },
  ],
  judge(s) {
    const miss = missed(s, 1);
    if (miss) return miss;
    if (s.past > 1.4) return { step: s.n.freed ? 1 : 0, text: t("出雪道了。早点松手，等地上变绿", "Off the run. Let go sooner and wait for green", "Neben der Piste. Früher loslassen und auf Grün warten") };
    if (s.since > 5 && Math.abs(s.round) < 20) return { step: 1, text: STRAIGHT };
    return s.round > 44 ? "good" : null;
  },
  goes(s) {
    if (s.own && s.round > -30) s.n.freed = 1;
  },
  take: {
    when: t("斜着滑，雪道边越来越近", "You are heading for the edge of the run", "Du fährst auf den Pistenrand zu"),
    then: t("先看山上有没有人，放平雪板，等板头朝山下再换刃", "Check uphill, go flat, change edges once the nose points downhill", "Bergauf schauen, flach stellen, umkanten, wenn die Nose talwärts zeigt"),
  },
};

/** Freshly groomed, wide, nobody there */
const carve: Situation = {
  at: { piste: "wide", s: 14, d: -5 },
  speed: 7,
  see: t("雪道刚压过，又宽又空。板尾一甩，只留下宽印子", "Freshly groomed. The tail skids out and leaves a wide track", "Frisch präpariert. Das Tail bricht aus und zieht eine breite Spur"),
  about: t("刻滑：沿着板刃滑，又快又能吸金币", "Carving: on the edge alone you are fast, and coins come to you", "Carven: nur auf der Kante bist du schnell und ziehst Münzen an"),
  wrong: { step: 0, name: t("甩了板尾", "Kicked the tail", "Tail geschoben") },
  seconds: 5.4,
  // The tail kicked round, again and again
  without: (s) => (s.t % 1.8 < 0.85 ? { steer: Math.floor(s.t / 1.8) % 2 ? 1 : -1, crouch: 1 } : {}),
  lead: () => ({}),
  goes(s) {
    // It lasts as long as one needs here, and never gets too fast
    if (s.ride.carving > 0) s.ride.carving = Math.max(s.ride.carving, 1);
    if (s.ride.speed > 9) for (const v of ["vx", "vz"] as const) s.ride[v] *= 9 / s.ride.speed;
    const on = s.ride.carving > 0 && Math.abs(s.ride.edge) > 0.6 ? Math.sign(s.ride.edge) : 0;
    if (on === s.heel) s.n.heel = (s.n.heel ?? 0) + 1 / 120;
    if (on === s.toe) s.n.toe = (s.n.toe ?? 0) + 1 / 120;
  },
  cues: [
    {
      when: (s) => s.t > 1,
      name: t("开始", "Start", "Los"),
      body: t("雪道又宽又空，可以刻滑了", "Wide and empty: time to carve", "Breit und leer: Zeit zum Carven"),
      press: TAP("carve"),
    },
    {
      when: (s) => s.ride.carving > 0,
      name: t("这边", "One side", "Eine Seite"),
      body: t("按住往这边倒，板自己会转弯", "Hold to lean this way: the board turns by itself", "Halten und hierhin lehnen: Das Board dreht von selbst"),
      press: HOLD("heel"),
    },
    {
      when: (s) => (s.n.heel ?? 0) > 0.5,
      name: t("另一边", "Other side", "Andere Seite"),
      body: t("不用等变绿，直接倒向另一边", "No need to wait for green: lean straight over", "Nicht auf Grün warten: gleich auf die andere Seite"),
      press: HOLD("toe"),
    },
  ],
  judge(s) {
    if (s.past > 2) return t("出雪道了。早一点倒向另一边", "Off the run. Tip over to the other side sooner", "Neben der Piste. Kipp früher auf die andere Seite");
    if (s.since > 5 && s.ride.carving === 0) return { step: 0, text: t("板尾还在甩。先按{carve}", "The tail still skids. Press {carve} first", "Das Tail rutscht noch. Erst {carve}") };
    if (s.since > 12) return { step: (s.n.heel ?? 0) > 0.45 ? 2 : 1, text: t("两边都要倒一次，每边按住久一点", "Once to each side, and hold a little longer", "Einmal auf jede Seite, und etwas länger halten") };
    return (s.n.heel ?? 0) > 0.45 && (s.n.toe ?? 0) > 0.6 ? "good" : null;
  },
  take: {
    when: t("雪道又宽又缓，刚压过，没有人", "A wide, gentle, freshly groomed run with nobody on it", "Breite, sanfte, frisch präparierte Piste ohne Leute"),
    then: t("只往两边倒，不甩板尾。回头看，雪上是一条细线", "Lean from side to side, never kick the tail. Look back: one thin line", "Von Seite zu Seite lehnen, nie das Tail schieben. Schau zurück: eine dünne Linie"),
  },
};

/** Facing uphill on the toe edge, with somebody standing below whom one does not see */
const slipToe: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 96, d: 0 },
  speed: 0,
  leaf: "always",
  see: t("面朝山上，看不见身后。一弯腰，就刹不住了", "Facing uphill you bend at the waist, and the toe edge slips", "Blick zum Berg. Du beugst dich vor, und die Zehenkante verliert den Halt"),
  about: t("学前刃停下：面朝山上，也是按住{slip}", "Stopping on your toes: facing uphill it is {slip} as well", "Anhalten auf den Zehen: auch mit Blick zum Berg {slip} halten"),
  seconds: 5,
  begin(s) {
    s.ride.toes = true;
    s.ride.yaw += Math.PI;
    s.put(116, 0.6);
    s.put(117.5, -3);
  },
  without: () => ({ tall: 0.6 }),
  wreck(s) {
    if (s.near < 3) s.ride.topple("back", "edge");
  },
  wrong: { step: 0, name: t("弯了腰", "Bent over", "Vorgebeugt") },
  cues: [
    {
      when: (s) => s.s > 101,
      name: t("刹住", "Brake", "Bremsen"),
      body: t("身后山下有人，一直按到停稳", "Somebody is behind you, downhill: hold it until you stand", "Hinter dir, talwärts, ist jemand: halten, bis du stehst"),
      press: HOLD("slip"),
      until: (s) => s.ride.speed < 0.4,
    },
  ],
  judge(s) {
    if (s.near < 2.4) return LATE;
    if (s.s > 119 || s.past > 2) return PASSED;
    if (s.ride.speed > 0.4 || s.since < 0.5) return null;
    return s.n.braked ? "good" : ROUND;
  },
  goes: braked,
  take: {
    when: t("面朝山上，要停下来", "Facing uphill and you want to stop", "Blick zum Berg, und du willst anhalten"),
    then: t("膝盖往山上压，抬脚跟。再滑之前，回头看", "Knees uphill, heels up. Look back before you set off again", "Knie zum Berg, Fersen hoch. Vor dem Weiterfahren zurückschauen"),
  },
};

/** A narrow way through the wood, and people standing in it */
const leaf: Situation = {
  shows: PEOPLE,
  at: { piste: "trees", s: 92, d: 0 },
  speed: 0,
  leaf: "held",
  see: t("窄道上站着人。只往下滑，不往旁边飘，就撞上了", "People ahead on a narrow run. Slide only down and you hit them", "Leute auf dem schmalen Weg. Wer nur abrutscht, fährt in sie hinein"),
  about: t("学飘着走：板横着往旁边飘，不转弯也能让开人", "Drifting: board across, slide sideways past people without a turn", "Pendeln: Board quer, seitlich an Leuten vorbei, ohne Kurve"),
  wrong: { step: 1, name: t("没让开", "Did not move", "Nicht ausgewichen") },
  seconds: 5,
  begin(s) {
    s.put(108, -0.5);
    s.put(109.5, -2.6);
  },
  without: () => ({}),
  wreck(s) {
    if (s.near < 1.9) s.ride.topple("front", "edge");
  },
  cues: [
    {
      when: (s) => s.s > 95.5,
      name: t("横住", "Across", "Quer"),
      body: t("路窄有人。先让板横着，一直别松", "Narrow, and people ahead. Board across, and keep holding", "Eng, und Leute voraus. Board quer, und weiter halten"),
      press: HOLD("leaf"),
    },
    {
      when: (s) => s.s > 97,
      name: t("让开", "Aside", "Ausweichen"),
      body: t("往空的那边飘，两个键一起按", "Drift to the free side, both keys together", "Zur freien Seite pendeln, beide Tasten zusammen"),
      press: HOLD("heel"),
      with: "leaf",
    },
    {
      when: (s) => s.s > 109.5,
      name: t("停稳", "Stop", "Anhalten"),
      body: t("过去了。松开{steer}，刹住", "Past them. Let go of {steer} and brake", "Vorbei. {steer} loslassen und bremsen"),
      press: HOLD("slip"),
    },
  ],
  judge(s) {
    const lets = !s.ride.leafing && s.controls.crouch < 0.3 && s.ride.speed > 1;
    if (lets && s.s < 109) return { step: 0, text: UPRIGHT };
    if (s.near < 1.3) return { step: 1, text: HIT };
    if (s.past > 1.6) return { step: 1, text: t("飘出雪道了。过了人就松开方向", "Off the run. Stop steering once you are past them", "Neben der Piste. Nicht mehr lenken, sobald du vorbei bist") };
    if (s.s > 122) return { step: 2, text: t("过去以后，按住{slip}停稳", "Once past them, hold {slip} and stop", "Wenn du vorbei bist, {slip} halten und anhalten") };
    return s.s > 108.5 && s.ride.speed < 0.5 ? "good" : null;
  },
  take: {
    when: t("不敢转弯，前面又有人", "Someone ahead, and you are not ready to turn", "Vor dir ist jemand, und du fährst noch keine Kurven"),
    then: t("板横着，看向空处，重心移到那只脚。停稳再换边", "Board across, look at the gap, weight onto that foot. Stop before you change sides", "Board quer, zur Lücke schauen, Gewicht auf diesen Fuß. Anhalten, dann wechseln"),
  },
};

/** The same on the other edge: over onto the toes, and aside, with one's back to the valley */
const leafToe: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 26, d: 0 },
  speed: 0,
  leaf: "held",
  see: t("想往旁边挪。肩膀一甩，板就冲着山下去了", "You swing your shoulders to move aside. The board shoots downhill", "Du reißt die Schultern herum. Das Board schießt talwärts"),
  about: t("学前刃飘：飘着时按{turn}，就面朝山上飘", "Drifting on your toes: press {turn} while drifting, then you face uphill", "Pendeln auf den Zehen: beim Pendeln {turn}, dann schaust du bergauf"),
  seconds: 5,
  begin(s) {
    s.put(52, 0.4);
    s.put(53.5, 3.4);
  },
  without: (s) => (s.t < 1.4 ? {} : { steer: s.toe, tall: 0.5 }),
  wreck(s) {
    if (s.t > 0.5) s.ride.toes = true;
    if (s.t > 3.1) s.ride.topple("back", "edge");
  },
  wrong: { step: 2, name: t("甩了肩膀", "Flung shoulders", "Schultern gerissen") },
  cues: [
    {
      when: (s) => s.t > 0.9,
      name: t("横住", "Across", "Quer"),
      body: t("先让板横着，一直别松", "Board across first, and keep holding", "Erst das Board quer, und weiter halten"),
      press: HOLD("leaf"),
    },
    {
      when: (s) => s.ride.leafing,
      name: t("换前刃", "Toe edge", "Zehenkante"),
      body: t("换到前刃，面朝山上", "Change to the toe edge and face uphill", "Auf die Zehenkante, Blick zum Berg"),
      press: TAP("turn"),
      with: "leaf",
    },
    {
      when: (s) => s.ride.toes && s.since > 1,
      name: t("让开", "Aside", "Ausweichen"),
      body: t("往空的那边飘，两个键一起按", "Drift to the free side, both keys together", "Zur freien Seite pendeln, beide Tasten zusammen"),
      press: HOLD("toe"),
      with: "leaf",
    },
  ],
  judge(s) {
    if (!s.ride.leafing) return { step: 0, text: UPRIGHT };
    if (s.near < 1.5) return { step: 2, text: HIT };
    if (s.s < 55) return null;
    return s.ride.toes ? "good" : { step: 1, text: t("还在后刃上。飘着时按一下{turn}", "Still on the heel edge. Press {turn} while drifting", "Noch auf der Fersenkante. Beim Pendeln einmal {turn}") };
  },
  take: {
    when: t("面朝山上，要让开别人", "Facing uphill, and somebody is in the way", "Blick zum Berg, und jemand ist im Weg"),
    then: t("先回头看，再移髋和膝盖，不甩肩膀", "Look back, then move hips and knees, never the shoulders", "Zurückschauen, dann Hüfte und Knie bewegen, nicht die Schultern"),
  },
};

/** The chairlift stands on the other side of the piste */
const traverse: Situation = {
  at: { piste: "home", s: 14, d: -11 },
  right: true,
  speed: 6,
  see: t("缆车站在对面。板太平，一路往下掉，过不去", "The lift is across the slope. Your board lies flat and you slip downhill", "Der Lift ist drüben. Mit flachem Board rutschst du zu weit bergab"),
  about: t("学横穿：一直按住一边，就能滑到对面", "Crossing: keep holding one side and you glide right across", "Queren: eine Seite halten, dann gleitest du hinüber"),
  seconds: 5.4,
  // Stops at last, far below
  without: (s) => (s.s > 46 ? { crouch: 1 } : {}),
  wrong: { step: 0, name: t("没按住", "Let it slip", "Abgerutscht") },
  cues: [
    {
      when: (s) => s.t > 0.7,
      name: t("横着滑", "Across", "Queren"),
      body: t("缆车站在对面，一直按到那边", "The lift is over there: hold it until you arrive", "Der Lift ist drüben: halten, bis du dort bist"),
      press: HOLD("right"),
      until: (s) => s.d > 8.5,
    },
  ],
  judge(s) {
    if (s.d > 8.5) return "good";
    if (s.s > 52) return t("一路往下掉了。早点按住，中间别松", "You slipped down. Hold sooner, and do not let go on the way", "Abgerutscht. Früher drücken und unterwegs nicht loslassen");
    if (s.since > 9) return t("半路停了。快停时松一下，再按住", "Stopped half way. Let go for a moment as you slow down, then hold again", "Auf halbem Weg gestoppt. Kurz loslassen, wenn du langsam wirst, dann weiter");
    return null;
  },
  take: {
    when: t("要去雪道另一边", "You want to get to the other side", "Du willst auf die andere Seite"),
    then: t("先看山上有没有人，再盯着对面，横着滑过去", "Check uphill, then look across and glide to the other side", "Erst bergauf schauen, dann drüben anpeilen und hinübergleiten"),
  },
};

/** It gets steeper: only a finished turn takes the speed out */
const shape: Situation = {
  shows: TURNS,
  at: { piste: "wide", s: 122, d: -2 },
  speed: 6.5,
  see: t("坡变陡了。弯没转完就换，一个比一个快，收不住", "It gets steeper. Change before the turn is done and each one is faster", "Es wird steiler. Zu früh gewechselt, und jede Kurve wird schneller"),
  about: t("学弯形：转到板横过来，速度才降得下来", "Turn shape: go round until the board is across, that takes the speed out", "Kurvenform: fahren, bis das Board quer steht, das nimmt Tempo raus"),
  seconds: 5.4,
  without: (s) => ({ steer: Math.floor(s.t / 0.42) % 2 ? s.heel * 0.5 : s.toe * 0.5, tall: 1 }),
  wreck(s) {
    if (s.t > 4.1) s.ride.topple("front", "flat");
  },
  goes(s) {
    s.n.most = Math.max(s.n.most ?? 0, s.round);
  },
  wrong: { step: 0, name: t("没转完", "Cut short", "Abgekürzt") },
  cues: [
    {
      when: (s) => s.t > 0.6,
      name: t("转到底", "Finish it", "Zu Ende"),
      body: t("坡陡了。按住别松，转到板横过来", "Steep now. Keep holding until the board is across", "Jetzt steil. Halten, bis das Board quer steht"),
      press: HOLD("heel"),
      until: (s) => s.round > 58,
    },
    {
      when: (s) => s.round > 60,
      name: t("松手", "Let go", "Loslassen"),
      body: t("板横过来了。松开，等地上变绿", "Across. Let go and wait for green", "Quer. Loslassen und auf Grün warten"),
      press: FREE,
      until: (s) => s.round < 14,
    },
    {
      when: (s) => s.round < 14 && (s.n.most ?? 0) > 50,
      name: CHANGE_NAME,
      body: GREEN,
      press: TAP("turn"),
    },
    {
      when: (s) => s.ride.side === s.toe && s.round < 6,
      name: t("也转到底", "All round too", "Auch zu Ende"),
      body: t("这边也按住，转到板横过来", "Hold this side too, until the board is across", "Auch hier halten, bis das Board quer steht"),
      press: HOLD("toe"),
      until: (s) => s.round < -55,
    },
  ],
  judge(s) {
    const miss = missed(s, 2);
    if (miss) return miss;
    if (s.since > 12) return { step: 3, text: t("两边各转一个弯，都转到板横过来", "One turn to each side, both until the board is across", "Eine Kurve zu jeder Seite, beide bis das Board quer steht") };
    if (s.round > -16) return null;
    if ((s.n.most ?? 0) < 50) return { step: 0, text: t("弯没转完。按住，到板横过来再松手", "You cut the turn short. Hold until the board is across, then let go", "Kurve abgekürzt. Halten, bis das Board quer steht, dann loslassen") };
    return s.round < -56 ? "good" : null;
  },
  take: {
    when: t("坡变陡，越滑越快", "It gets steeper and you get faster", "Es wird steiler, und du wirst schneller"),
    then: t("别急着换刃。把弯转到横着，速度就下来了", "Finish each turn right across the slope, and you slow down", "Fahr jede Kurve bis quer zum Hang, dann wirst du langsamer"),
  },
};

/** Metres down the run where the ice lies, and how fast one comes, m/s */
const ICED = { from: 40, to: 49, comes: 8 } as const;

/** A shiny patch on the shady side. Three places, three things to do */
const ice: Situation = {
  shows: ["ice"],
  at: { piste: "wide", s: 19, d: 0 },
  speed: ICED.comes,
  leaf: "always",
  // Everybody can cross ice by letting go: here nothing makes it easier
  ride: { ice: false },
  about: t("学过冰：冰前刹慢，冰上全松开，回到雪上再刹停", "Crossing ice: brake before it, let go on it, stop back on snow", "Über Eis: vorher bremsen, auf dem Eis loslassen, im Schnee anhalten"),
  see: t("前面发蓝发亮的一片是冰。上了冰才刹，板就滑脱了", "The blue, shiny patch is ice. Brake on it, and the board shoots away", "Der blaue, glänzende Fleck ist Eis. Wer darauf bremst, rutscht weg"),
  wrong: { step: 1, name: t("冰上刹车", "Braked on it", "Darauf gebremst") },
  seconds: 5.4,
  begin(s) {
    s.sheet = { from: ICED.from, to: ICED.to };
  },
  without: (s) => (s.s > ICED.from + 0.5 ? { crouch: 1 } : { tall: 1 }),
  lead: () => ({ tall: 1 }),
  goes(s) {
    // It is steep there: nobody gets slower who does not brake
    const { ride, n } = s;
    n.fast ??= ICED.comes;
    if (s.controls.crouch > 0.3) n.fast = Math.min(n.fast, Math.max(ride.speed, 4));
    else if (s.s < ICED.from && ride.mode === "ride" && ride.speed > 3.5 && ride.speed < n.fast) for (const v of ["vx", "vz"] as const) ride[v] *= n.fast / ride.speed;
  },
  cues: [
    {
      when: (s) => s.s > ICED.from - SEE.brakes - 1,
      name: t("冰前减速", "Slow down", "Bremsen"),
      body: t("前面是冰，刹到地上的条带变绿", "Ice ahead. Brake until the strip on the snow turns green", "Eis voraus. Bremsen, bis der Streifen im Schnee grün wird"),
      press: HOLD("slip"),
      until: (s) => s.ride.speed < SEE.ice || s.s > ICED.from - 0.4,
      done: t("够慢了，可以松开", "Slow enough, you may let go", "Langsam genug, du darfst loslassen"),
    },
    {
      when: (s) => s.s > ICED.from - 1.2 || s.ride.speed < 1,
      name: t("冰上松手", "Let go", "Loslassen"),
      body: t("冰上别刹也别转，滑回雪上再说", "On ice do not brake or steer until you are back on snow", "Auf dem Eis nicht bremsen, nicht lenken, bis du auf Schnee bist"),
      press: FREE,
      until: (s) => s.s > ICED.to,
      left: (s) => (s.s > ICED.from ? ICED.to - s.s : null),
    },
    {
      when: (s) => s.s > ICED.to + 0.5,
      name: t("过冰刹停", "Stop", "Anhalten"),
      body: t("回到雪上了，刹到停稳", "Back on snow. Brake until you stand", "Wieder auf Schnee. Bremsen, bis du stehst"),
      press: HOLD("slip"),
      until: (s) => s.ride.speed < 0.5,
    },
  ],
  judge(s) {
    const { ride, n } = s;
    if (ride.mode === "fall") return { step: 1, text: t("冰上刹车或转向了。下次一上冰就全松开", "You braked or steered on the ice. Next time let go of everything on it", "Auf dem Eis gebremst oder gelenkt. Lass dort nächstes Mal alles los") };
    if (s.s > ICED.from && !n.on) {
      n.on = 1;
      if (ride.speed > SEE.ice + 0.3) return { step: 0, text: t("上冰太快。冰前就按住{slip}", "Too fast onto the ice. Hold {slip} before it", "Zu schnell aufs Eis. Schon vorher {slip} halten") };
    }
    if (ride.icy !== null) n.iced = 1;
    if (s.s > ICED.to + 2 && !n.iced) return { step: 1, text: t("从旁边绕过去了。这回从冰上滑过去", "You went round it. This time glide across the ice", "Du bist außen herum. Diesmal über das Eis gleiten") };
    if (s.s > ICED.to + 13) return { step: 2, text: t("过了冰没停下。一离开冰就按住{slip}", "You did not stop after the ice. Hold {slip} once you are off it", "Nach dem Eis nicht angehalten. {slip} halten, sobald du runter bist") };
    return s.s > ICED.to && n.iced && ride.speed < 0.4 ? "good" : null;
  },
  take: {
    when: t("前面的雪发蓝发亮：那是冰", "The snow ahead is blue and shiny: that is ice", "Der Schnee voraus ist blau und glänzt: Das ist Eis"),
    then: t("提前减速。冰上别刹也别转，滑过去再刹", "Slow down before it. No braking, no turning on it, brake once you are across", "Vorher Tempo raus. Auf dem Eis nicht bremsen, nicht drehen, erst danach"),
  },
};

/** The other foot in front, all of a sudden */
const other: Situation = {
  shows: TURNS,
  at: { piste: "wide", s: 30, d: 0 },
  speed: 5.5,
  see: t("转过了头，板尾朝前。一慌就甩肩膀，摔了", "Spun too far, now the tail leads. Panic, fling the shoulders, fall", "Zu weit gedreht, jetzt führt das Tail. Panik, Schultern geschleudert, Sturz"),
  about: t("反脚：换只脚在前，金币翻倍。路又宽又直时用", "Switch: other foot first, coins count double. For wide, straight runs", "Switch: anderer Fuß vorn, Münzen zählen doppelt. Für breite, gerade Pisten"),
  wrong: { step: 1, name: t("甩了肩膀", "Flung shoulders", "Schultern gerissen") },
  seconds: 5.2,
  without: (s) => (s.t < 1.6 ? {} : { steer: Math.floor(s.t / 0.35) % 2 ? 0.8 : -0.8 }),
  wreck(s) {
    if (s.t > 0.9 && !s.n.swapped) s.n.swapped = s.ride.swap() ? 1 : 0;
    if (s.t > 3.2) s.ride.topple("back", "edge");
  },
  goes(s) {
    s.n.far = Math.max(s.n.far ?? 0, -s.round);
    if (s.ride.switched && s.since > 0) s.n.on = (s.n.on ?? 0) + STEP;
  },
  cues: [
    {
      when: (s) => s.t > 0.8,
      name: t("换脚", "Swap", "Wechseln"),
      body: t("路宽，板正直着滑，可以换脚了", "Wide run, board straight: time to swap feet", "Breite Piste, Board gerade: Zeit zum Wechseln"),
      press: TAP("switch"),
    },
    {
      when: (s) => (s.n.on ?? 0) > 0.8,
      name: t("转一弯", "One turn", "Eine Kurve"),
      body: t("转弯和平时一样：按住，转到板横过来", "Turning stays the same: hold until the board is across", "Kurven wie immer: halten, bis das Board quer steht"),
      press: HOLD("toe"),
      until: (s) => (s.n.far ?? 0) > 46,
    },
    {
      when: (s) => (s.n.far ?? 0) > 48,
      name: t("松手", "Let go", "Loslassen"),
      body: t("松开，等地上变绿", "Let go and wait for green", "Loslassen und auf Grün warten"),
      press: FREE,
      until: (s) => s.round > -14,
    },
    {
      when: (s) => s.round > -11 && (s.n.far ?? 0) > 40,
      name: CHANGE_NAME,
      body: GREEN,
      press: TAP("turn"),
    },
  ],
  judge(s) {
    const miss = missed(s, 3);
    if (miss) return miss;
    if (s.since > 4 && !s.ride.switched) return { step: 0, text: t("还是原来那只脚在前。先按{switch}", "Still the old foot in front. Press {switch} first", "Noch der alte Fuß vorn. Erst {switch}") };
    if (s.since > 13) return t("反着滑，也要两边各转一次", "That way round too: once to each side", "Auch so herum: einmal zu jeder Seite");
    return s.ride.switched && (s.n.far ?? 0) > 38 && s.round > 24 ? "good" : null;
  },
  take: {
    when: t("板尾转到了前面", "Your tail has come round to the front", "Dein Tail ist nach vorn gekommen"),
    then: t("别甩肩膀。重心移到前面这只脚，照样转弯", "No flinging. Move onto the foot that leads, and turn as always", "Nicht schleudern. Gewicht auf den führenden Fuß, Kurven wie immer"),
  },
};

/** An edge catches */
const fall: Situation = {
  at: { piste: "wide", s: 30, d: 0 },
  speed: 5,
  see: t("一下子往后倒。伸手去撑，全身砸在手腕上", "Down you go, backwards. Put out a hand and all your weight lands on the wrist", "Plötzlich nach hinten. Mit der Hand abgestützt, landet alles auf dem Handgelenk"),
  about: t("学摔：身子一歪就按{fall}，滚过去，♥ 保住", "Falling: press {fall} as you tip over: you roll, and keep your ♥", "Fallen: {fall}, sobald du kippst: Du rollst ab und behältst dein ♥"),
  ready: t("先什么都别按，等身子歪了再按", "Press nothing yet. Wait until you tip over", "Noch nichts drücken. Warte, bis du kippst"),
  seconds: 4.4,
  begin(s) {
    s.n.at = 1.5;
  },
  without: () => ({}),
  goes(s) {
    if (s.n.fell || s.t < s.n.at) return;
    s.n.fell = 1;
    s.ride.topple("back", "edge");
  },
  wrong: { step: 0, name: t("伸手去撑", "Put a hand out", "Hand ausgestreckt") },
  cues: [
    {
      when: (s) => s.ride.saving > 0,
      name: t("滚过去", "Roll", "Abrollen"),
      body: t("身子歪了，快按", "You are tipping over: quick", "Du kippst: schnell"),
      press: TAP("help"),
    },
  ],
  judge(s) {
    if (s.hasty > s.n.at - 0.6) return t("按早了。身子一歪，就按", "Pressed too soon. Press as you start to fall", "Zu früh gedrückt. Drück, sobald du kippst");
    if (s.events.some((e) => e.kind === "saved")) return "good";
    return s.events.some((e) => e.kind === "hurt") ? t("晚了。身子一歪就按", "Too late. Press the moment you tip over", "Zu spät. Drücken, sobald du kippst") : null;
  },
  take: {
    when: t("感觉要往后倒", "You feel yourself falling backwards", "Du merkst, dass du nach hinten kippst"),
    then: t("马上蹲低，握拳，收下巴，不用手去撑", "Get low at once, fists closed, chin in, never a hand out", "Sofort tief gehen, Fäuste, Kinn anziehen, nie abstützen"),
  },
};

/** Down in the middle of the piste. Nobody comes just now: the time to get up, not to sit */
const rise: Situation = {
  at: { piste: "wide", s: 70, d: 0 },
  speed: 0,
  see: t("摔在雪道中间，一直坐着。上面有人下来，躲不开", "Down in the middle, and you just sit there. Somebody comes and cannot avoid you", "Mitten auf der Piste sitzen geblieben. Von oben kommt jemand und kann nicht ausweichen"),
  about: t("学起身：摔在雪道中间，没人下来就赶紧站起来", "Getting up: down in the middle, stand up while nobody is coming", "Aufstehen: mitten auf der Piste, steh auf, solange niemand kommt"),
  seconds: 5.6,
  begin(s) {
    s.ride.topple("back", "edge");
    s.ride.saving = 0;
    s.ride.t = 0.2;
    s.put(24, 2.2, 9, { tall: 1 });
  },
  without: () => ({}),
  goes(s) {
    // Whoever just sits there does not get up
    if (s.ride.mode === "rise" && !s.tapped) s.ride.t = 0;
  },
  wreck(s) {
    const [one] = s.people;
    if (one && s.near < 5.5) one.ride.topple("front", "edge");
  },
  wrong: { step: 0, name: t("坐着不动", "Just sat there", "Sitzen geblieben") },
  cues: [
    {
      when: (s) => s.t > 0.3,
      name: t("站起来", "Up", "Aufstehen"),
      body: t("山上现在没人下来，快起身", "Nobody is coming from above: up you get", "Von oben kommt gerade niemand: steh auf"),
      press: { key: "help", how: "often" },
    },
  ],
  judge(s) {
    if (s.ride.mode === "ride" || s.events.some((e) => e.kind === "up")) return "good";
    const [one] = s.people;
    if (s.near > 5.5 || !one) return null;
    one.ride.topple("front", "edge");
    return t("起身晚了。下次趁上面没人，连按{rise}", "Up too late. While nobody is coming, tap {rise} again and again", "Zu spät auf den Beinen. Solange niemand kommt, mehrmals {rise}");
  },
  take: {
    when: t("摔在雪道中间", "Down in the middle of the piste", "Mitten auf der Piste gestürzt"),
    then: t("先看山上，没人过来就起身，到雪道边再歇", "Look uphill. When it is clear get up, and rest at the side", "Schau bergauf. Wenn frei ist, steh auf und ruh dich am Rand aus"),
  },
};

/** Seconds before the chair touches one in which sitting down is right, and the ring green: more than
 *  on the way up */
export const NEAR = 0.65;

/** The chair comes from behind; at the top one glides straight off */
const lift: Situation = {
  at: { piste: "home", s: 72, d: 6 },
  right: true,
  speed: 0,
  see: t("椅子从身后来，碰到腿了还站着，就被带倒了", "The chair comes from behind. Still standing as it touches your legs? Over you go", "Der Sessel kommt von hinten. Wer noch steht, wenn er die Beine berührt, fällt um"),
  about: t("学坐缆车：圆圈变绿就{press}，下车时全松开", "The chairlift: ring turns green, {press}. Getting off, let go of everything", "Sessellift: Ring grün, {press}. Beim Aussteigen alles loslassen"),
  wrong: { step: 1, name: t("没坐下", "Did not sit", "Nicht gesetzt") },
  seconds: 4.4,
  begin(s) {
    if (!s.chair) return;
    s.chair.begin(s.ride.x, s.ride.z, Math.PI);
    s.chair.t = CHAIR.line - 0.5;
  },
  without: () => ({}),
  goes(s) {
    const { chair, ride, n } = s;
    if (!chair) return;
    if (chair.missed) {
      chair.t += STEP;
      return;
    }
    const before = chair.t;
    if (s.own && s.tapped && before < CHAIR.sit) {
      if (CHAIR.sit - before < NEAR) {
        n.sat = 1;
        chair.t = CHAIR.sit;
      } else n.early = 1;
    }
    chair.step(STEP);
    if (before < CHAIR.sit && chair.t >= CHAIR.sit && !n.sat) {
      // Knocked over where one stood
      chair.t = CHAIR.sit - STEP;
      const stood = chair.figure();
      ride.put(stood.x, stood.z, 0.6);
      ride.yaw = Math.PI;
      ride.topple("front", "edge");
      const body = new Body();
      chair.missed = () => ({ figure: body.figure(ride, 0, STEP), x: ride.x, y: ride.y, z: ride.z });
      chair.t = CHAIR.sit;
      n.missed = 1;
    }
    // The way up is left out: the next picture is the top
    if (n.sat && chair.t > CHAIR.sit + 1.1 && chair.t < CHAIR.stand - 1.3) {
      chair.t = CHAIR.stand - 1.2;
      n.top = 1;
    }
    if (n.top && chair.t > CHAIR.stand && Math.abs(s.played.steer) + s.played.crouch > 0.3) n.moved = 1;
  },
  cues: [
    {
      when: (s) => (s.chair?.t ?? 0) > CHAIR.line - 0.2,
      name: t("站稳", "Stand", "Stehen"),
      body: t("椅子从身后来，先别按", "The chair comes from behind: do not press yet", "Der Sessel kommt von hinten: noch nicht drücken"),
      press: FREE,
    },
    {
      when: (s) => (s.chair?.t ?? 0) > CHAIR.sit - NEAR + 0.02,
      name: t("坐下", "Sit", "Setzen"),
      body: t("圆圈绿了，马上坐下", "The ring is green: sit down now", "Der Ring ist grün: jetzt hinsetzen"),
      press: TAP("slip"),
    },
    {
      when: (s) => s.n.top === 1 && (s.chair?.t ?? 0) > CHAIR.stand - 0.7,
      name: t("滑出去", "Glide off", "Aussteigen"),
      body: t("到山顶了。别转也别刹，直着滑出去", "At the top. No steering, no braking, glide straight off", "Oben. Nicht lenken, nicht bremsen, geradeaus raus"),
      press: FREE,
    },
  ],
  judge(s) {
    const { n, chair } = s;
    if (n.missed) return { step: 1, text: t("晚了。圆圈一变绿就{press}", "Too late. As the ring turns green, {press}", "Zu spät. Sobald der Ring grün wird: {press}") };
    if (n.early && !n.sat) return { step: 0, text: t("早了，椅子还没到。等圆圈变绿", "Too early, the chair is not there yet. Wait for the green ring", "Zu früh, der Sessel ist noch nicht da. Warte auf den grünen Ring") };
    if (n.moved) return { step: 2, text: t("下车时全松开，直着滑出去", "Getting off, let go of everything and glide straight", "Beim Aussteigen alles loslassen und geradeaus gleiten") };
    return n.top && chair && chair.t > CHAIR.done - 0.1 ? "good" : null;
  },
  take: {
    when: t("椅子碰到腿", "The chair touches your legs", "Der Sessel berührt deine Beine"),
    then: t("坐到底。下车时站起来看前面，直着滑远再停", "Sit right back. Getting off, stand, look ahead, glide well clear", "Ganz nach hinten setzen. Oben aufstehen, nach vorn schauen, weit hinausgleiten"),
  },
};

/** The keys of a trick were pressed too late, or it was landed crooked */
function crooked(s: Stage, step: number, text: Text): Miss | null {
  return s.own && s.events.some((e) => e.kind === "waver" || e.kind === "stumble") ? { step, text } : null;
}
const ON_EDGE = t("板没放平。先松开方向，再按", "The board was not flat. Stop steering, then press", "Das Board lag nicht flach. Erst nicht mehr lenken, dann drücken");
const tricked = (s: Stage, trick: Trick): boolean => s.events.some((e) => e.kind === "trick" && e.trick === trick);
/** Slow enough to look on, and never standing there */
function steady(s: Stage, speed: number): void {
  const { ride } = s;
  if (ride.mode === "ride" && ride.speed > speed) for (const v of ["vx", "vz"] as const) ride[v] *= speed / ride.speed;
}

/** One carve after the other, down the same empty run */
const carveLink: Situation = {
  shows: ["link"],
  at: { piste: "wide", s: 12, d: 0 },
  speed: 7,
  see: t("一条弯刻到底，不换边。板往山上拐，停住了", "One carve and no change of sides. The board climbs back uphill and stops", "Ein Bogen, kein Wechsel. Das Board zieht bergauf und bleibt stehen"),
  about: t("走刃大回转：按{carve}刻滑，键变绿再按", "Long carves: once the carve is round, {carve} again takes you to the other side", "Lange Carves: Ist der Bogen rund, bringt dich {carve} auf die andere Seite"),
  wrong: { step: 1, name: t("没换边", "No change", "Kein Wechsel") },
  seconds: 5.4,
  without: (s) => ({ steer: s.heel }),
  wreck(s) {
    if (s.t > 0.5 && !s.n.on) s.n.on = s.ride.tip() ? 1 : 0;
    if (s.n.on) s.ride.carving = Math.max(s.ride.carving, 1);
  },
  goes(s) {
    if (s.ride.carving > 0) s.ride.carving = Math.max(s.ride.carving, 1);
    if (s.own) steady(s, 10);
    s.n.links = Math.max(s.n.links ?? 0, s.ride.links);
  },
  cues: [
    {
      when: (s) => s.t > 0.8,
      name: t("开始刻", "Carve", "Carven"),
      body: t("雪道又宽又空，先立刃", "Wide and empty: onto the edge", "Breit und leer: auf die Kante"),
      press: TAP("carve"),
    },
    {
      when: (s) => s.ride.linkable,
      name: t("换边", "Over", "Rüber"),
      body: t("弯走圆了，倒向另一边", "The carve is round: tip over to the other side", "Der Bogen ist rund: rüber auf die andere Seite"),
      press: TAP("carve"),
    },
    {
      when: (s) => (s.n.links ?? 0) > 0 && s.ride.linkable,
      name: t("再换回来", "And back", "Und zurück"),
      body: t("又走圆了，再倒回来", "Round again: tip back", "Wieder rund: zurückkippen"),
      press: TAP("carve"),
    },
  ],
  judge(s) {
    if (s.past > 2) return t("出雪道了。弯走圆就换边", "Off the run. Change sides as soon as it is round", "Neben der Piste. Wechsle, sobald der Bogen rund ist");
    if (s.since > 14) return { step: 1, text: t("没接上。等弯走圆、键变绿再按", "Not linked. Wait until the carve is round and the key green", "Nicht verbunden. Warte, bis der Bogen rund und die Taste grün ist") };
    return (s.n.links ?? 0) >= 2 ? "good" : null;
  },
  take: {
    when: t("一个刻弯走圆了，还想接着刻", "One carve is round and you want the next", "Ein Carve ist rund, und du willst den nächsten"),
    then: t("先看下一个弯，再把板从这条刃滚到另一条，不甩板尾", "Look into the next turn, then roll from edge to edge, tail quiet", "In die nächste Kurve schauen, dann von Kante zu Kante rollen, Tail ruhig"),
  },
};

/** Something low lies across the way */
const ollie: Situation = {
  shows: ["log", "landing"],
  at: { piste: "wide", s: 20, d: 0 },
  speed: 6.5,
  see: t("一根横木拦在前面。直着冲上去，绊倒了", "A log across the run. Straight into it, and over you go", "Ein Stamm quer über der Piste. Geradeaus hinein, und du fliegst hin"),
  about: t("豚跳：横木前的条带变绿，就按{ollie}起跳", "Ollie: press {ollie} when the strip before the log turns green", "Ollie: {ollie} drücken, wenn der Streifen vor dem Stamm grün wird"),
  wrong: { step: 0, name: t("没跳", "No jump", "Kein Sprung") },
  seconds: 4.6,
  begin(s) {
    const { x, z, yaw } = s.at(38, 0);
    s.items.push({ kind: "log", x, y: s.mountain.height(x, z) + LOG.high / 2, z, yaw, taken: false });
  },
  without: (s) => s.keep(0),
  lead: (s) => s.keep(0),
  wreck(s) {
    if (s.events.some((e) => e.kind === "stumble")) s.ride.topple("front", "edge");
  },
  goes(s) {
    if (s.ride.jumped) s.n.up = 1;
  },
  cues: [
    {
      when: (s) => (logAhead(s.items, s.ride)?.seconds ?? 9) < LOG.jump[1],
      name: t("跳", "Jump", "Springen"),
      body: t("横木就在前面，起跳", "The log is right there: jump", "Der Stamm ist direkt vor dir: spring"),
      press: TAP("help"),
    },
    {
      when: (s) => s.ride.mode === "air" && s.ride.jumped && s.ride.t > 0.25,
      name: t("落平", "Land flat", "Flach landen"),
      body: t("空中别转，让板平着落地", "Do not steer in the air: land with the board flat", "In der Luft nicht lenken: flach landen"),
      press: FREE,
      until: (s) => s.ride.mode === "ride",
    },
  ],
  judge(s) {
    const miss = crooked(s, s.n.up ? 1 : 0, s.n.up ? t("落地时板歪了。在空中别碰方向", "The board landed crooked. Do not steer in the air", "Schief gelandet. In der Luft nicht lenken") : t("按晚了。条带变绿就按{ollie}", "Too late. Press {ollie} when the strip turns green", "Zu spät. {ollie}, wenn der Streifen grün wird"));
    if (miss) return miss;
    if (s.s < 40) return null;
    return s.n.up && s.ride.mode === "ride" ? "good" : s.n.up ? null : { step: 0, text: t("从旁边绕过去了。这回跳过去", "You went round it. This time jump over", "Du bist außen herum. Diesmal drüberspringen") };
  },
  take: {
    when: t("前面有小树枝、小雪坎", "A branch or a small ridge ahead", "Ein Ast oder eine kleine Kante voraus"),
    then: t("板放平，蹲低，重心移到后脚，压着板尾弹起。落地屈膝", "Board flat, crouch, weight onto the back foot, spring off the tail. Land with soft knees", "Board flach, tief gehen, Gewicht nach hinten, vom Tail abspringen, weich landen"),
  },
};

/** The jump, and half a turn before it comes down */
const hopHalf: Situation = {
  shows: ["half"],
  at: { piste: "wide", s: 22, d: 0 },
  speed: 5.5,
  see: t("跳起来，快落地才想起转。板横着砸在雪上", "Up in the air, and the turn comes too late. The board lands across", "In der Luft, und die Drehung kommt zu spät. Das Board landet quer"),
  about: t("跳转180：按{ollie}起跳，马上再按一下", "Ollie 180: {ollie} to jump, and at once again", "Ollie 180: {ollie} zum Springen, und gleich nochmal"),
  wrong: { step: 1, name: t("转晚了", "Too late", "Zu spät") },
  seconds: 4.4,
  without: (s) => s.keep(0),
  lead: (s) => s.keep(0),
  wreck(s) {
    if (s.t > 1.4 && !s.n.up) s.n.up = s.ride.pop() ? 1 : 0;
    if (s.n.up && s.ride.jumped && s.ride.t > 0.45) s.ride.yaw += STEP * 6;
    if (s.n.up && s.events.some((e) => e.kind === "land")) s.ride.topple("back", "landing");
  },
  goes(s) {
    steady(s, 8);
    if (s.own && s.ride.load > 0 && (Math.abs(s.ride.edge) > 0.25 || s.ride.braking)) s.n.edge = 1;
    if (s.ride.jumped) s.n.up = 1;
    if (tricked(s, "half")) s.n.done = 1;
  },
  cues: [
    {
      when: (s) => s.t > 1,
      name: t("跳", "Jump", "Springen"),
      body: t("路宽，板正直着滑，先起跳", "Wide run, board straight: jump first", "Breite Piste, Board gerade: erst springen"),
      press: TAP("help"),
    },
    {
      when: (s) => s.ride.jumped && s.ride.t > 0.06,
      name: t("转", "Turn", "Drehen"),
      body: t("还在往上，现在转半圈", "Still going up: now half a turn", "Noch im Steigen: jetzt die halbe Drehung"),
      press: TAP("help"),
    },
  ],
  judge(s) {
    if (s.n.edge) return { step: 0, text: t("板还立着刃就跳了。先松开方向", "You jumped off an edge. Stop steering first", "Von der Kante abgesprungen. Erst nicht mehr lenken") };
    if (s.n.done || tricked(s, "half")) return "good";
    const miss = crooked(s, 1, t("转晚了。按{ollie}跳起来，马上再按一下", "Too late. {ollie} to jump, and again as you rise", "Zu spät. {ollie} zum Springen, noch im Steigen nochmal"));
    if (miss) return miss;
    if (s.events.some((e) => e.kind === "land" && e.hopped)) return { step: 1, text: t("只跳没转。跳起来后，同一个键再按一下", "A jump without a turn. In the air press the same key again", "Sprung ohne Drehung. In der Luft dieselbe Taste nochmal") };
    return s.since > 6 ? { step: 0, text: t("先按{ollie}跳起来", "Press {ollie} to jump first", "Erst {ollie} zum Springen") } : null;
  },
  take: {
    when: t("豚跳和反脚都稳了，路宽没人", "Ollies and switch are steady, the run wide and empty", "Ollies und Switch sitzen, die Piste ist breit und leer"),
    then: t("起跳前先转头和肩，板跟着转半圈，落地放平、屈膝", "Head and shoulders lead, the board follows. Land flat, knees soft", "Kopf und Schultern führen, das Board folgt. Flach landen, Knie weich"),
  },
};

/** The board slides round under one, the base flat on the snow */
const slideHalf: Situation = {
  shows: ["slide"],
  at: { piste: "wide", s: 24, d: 0 },
  speed: 5,
  see: t("板还立着刃就硬转。边卡进雪里，摔了", "Still on an edge and forced round. It catches in the snow, and down you go", "Noch auf der Kante und herumgerissen. Sie verkantet, und du stürzt"),
  about: t("平地180：按{switch}反脚，键变绿再按", "Flat 180: swap feet, then {switch} again, and the flat board slides round", "Flat 180: Fuß wechseln, dann nochmal {switch}, und das flache Board dreht sich"),
  wrong: { step: 1, name: t("没放平", "On edge", "Auf der Kante") },
  seconds: 4.4,
  without: (s) => (s.t < 1.2 ? s.keep(0) : { steer: s.heel }),
  lead: (s) => s.keep(0),
  wreck(s) {
    if (s.t > 2.1) s.ride.topple("back", "edge");
  },
  goes(s) {
    steady(s, 7);
    if (tricked(s, "slide")) s.n.done = 1;
  },
  cues: [
    {
      when: (s) => s.t > 1,
      name: t("换脚", "Swap", "Wechseln"),
      body: t("路又宽又缓，先换脚", "Wide and gentle: swap feet first", "Breit und sanft: erst den Fuß wechseln"),
      press: TAP("switch"),
    },
    {
      when: (s) => follows(s.ride, "switch") === "slide",
      name: t("再转", "Again", "Nochmal"),
      body: t("板放平了，贴着雪再转半圈", "The board is flat: half a turn on the snow", "Das Board ist flach: halbe Drehung auf dem Schnee"),
      press: TAP("switch"),
    },
  ],
  judge(s) {
    if (s.n.done || tricked(s, "slide")) return "good";
    const miss = crooked(s, 1, ON_EDGE);
    if (miss) return miss;
    return s.since > 6 ? { step: 1, text: t("没接上。换完脚，同一个键变绿就再按", "Not in time. After the swap press the same key again on green", "Nicht verbunden. Nach dem Wechsel dieselbe Taste bei Grün nochmal") } : null;
  },
  take: {
    when: t("缓坡，前面没人，反脚已经会滑", "A gentle slope, nobody ahead, and you can ride switch", "Sanfter Hang, niemand voraus, und Switch klappt"),
    then: t("板底放平，重心在中间，先转肩，板跟着滑过去", "Base flat, weight in the middle, shoulders first, the board slides after", "Belag flach, Gewicht mittig, Schultern zuerst, das Board gleitet nach"),
  },
};

/** And on over the tail, the nose in the air */
const butter: Situation = {
  shows: ["slide", "butter"],
  at: { piste: "wide", s: 24, d: 0 },
  speed: 5,
  see: t("想翘起板头，整个人往后坐。重心跑出了板尾", "To lift the nose you sit right back. Your weight leaves the tail behind", "Um die Nose zu heben, setzt du dich nach hinten. Das Gewicht rutscht übers Tail hinaus"),
  about: t("黄油转：按{switch}反脚，变绿再按，再绿再按", "Butters: press {switch}, then twice more, each time it turns green", "Butter: {switch} drücken, dann noch zweimal, jeweils bei Grün"),
  wrong: { step: 2, name: t("往后坐", "Sat back", "Hingesetzt") },
  seconds: 4.6,
  without: (s) => s.keep(0),
  lead: (s) => s.keep(0),
  wreck(s) {
    if (s.t > 0.9 && !s.n.one) s.n.one = s.ride.swap() ? 1 : 0;
    if (s.t > 2.2) s.ride.topple("back", "edge");
  },
  goes(s) {
    steady(s, 7);
    if (tricked(s, "butter")) s.n.done = 1;
  },
  cues: [
    {
      when: (s) => s.t > 1,
      name: t("换脚", "Swap", "Wechseln"),
      body: t("路又宽又缓，先换脚", "Wide and gentle: swap feet first", "Breit und sanft: erst den Fuß wechseln"),
      press: TAP("switch"),
    },
    {
      when: (s) => follows(s.ride, "switch") === "slide",
      name: t("平转", "Slide", "Drehen"),
      body: t("贴着雪转半圈", "Half a turn on the snow", "Halbe Drehung auf dem Schnee"),
      press: TAP("switch"),
    },
    {
      when: (s) => follows(s.ride, "switch") === "butter",
      name: t("压板尾", "Press", "Tail drücken"),
      body: t("重心压到板尾，翘着板头再转半圈", "Weight on the tail, nose up, and round once more", "Gewicht aufs Tail, Nose hoch, und noch einmal herum"),
      press: TAP("switch"),
    },
  ],
  judge(s) {
    if (s.n.done || tricked(s, "butter")) return "good";
    const miss = crooked(s, tricked(s, "slide") ? 2 : 1, ON_EDGE);
    if (miss) return miss;
    return s.since > 9 ? { step: 2, text: t("没接上。同一个键一变绿就再按", "Not in time. Press the same key again as it turns green", "Nicht verbunden. Dieselbe Taste nochmal, sobald sie grün wird") } : null;
  },
  take: {
    when: t("平地180稳了，坡很缓，滑得不快", "Flat 180s are steady, the slope gentle, the pace low", "Flat 180 sitzt, der Hang ist sanft, das Tempo niedrig"),
    then: t("后腿弯、前腿伸，髋移到后脚上方，板头翘一点就够", "Back knee bent, front leg long, hips over the back foot. A little lift is enough", "Hinteres Knie beugen, vorderes strecken, Hüfte über den hinteren Fuß. Etwas Lift genügt"),
  },
};

export const SITUATIONS: Record<Skill, Situation> = {
  ...{ slip, slipToe, leaf, leafToe, traverse },
  ...{ turn, shape, ice, switch: other, carve },
  ...{ fall, rise, lift },
  ...{ "carve-link": carveLink, ollie, "hop-half": hopHalf, "slide-half": slideHalf, butter },
};
