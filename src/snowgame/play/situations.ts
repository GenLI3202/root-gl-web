/**
 * The thirteen moves, each where one needs it. Every one says in a line what it is about; then,
 * step by step, when which key is pressed or that everything is let go, and what the body does for
 * it in the words of the course's own lessons; and what went wrong, with the way to do better.
 */
import { Body } from "../body/present";
import type { Skill } from "../sim/skills";
import { STEP } from "../sim/tuning";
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
const STRAIGHT = t("直冲太久，板刃卡住了。板头一朝山下就换刃", "Straight too long, an edge caught. Change as soon as the nose points downhill", "Zu lange geradeaus, verkantet. Kante wechseln, sobald die Nose talwärts zeigt");
const HIT = t("撞上了。早一点往空的那边飘", "You ran into them. Drift to the free side sooner", "Zusammengestoßen. Pendle früher zur freien Seite");

/** What a fall in a turn came from: straight too long, or an edge set too early */
function tripped(s: Stage, step: number, early: Text): Miss {
  const flat = s.events.some((e) => e.kind === "fall" && e.why === "flat");
  return { step, text: flat ? STRAIGHT : early };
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
  cues: [
    {
      when: (s) => s.s > 110,
      name: t("刹住", "Brake", "Bremsen"),
      body: t("下面有人，一直按到停稳", "People below: hold it until you stand", "Unten sind Leute: halten, bis du stehst"),
      press: HOLD("slip"),
      does: t("抬起脚尖，坐低", "toes up, sit low", "Zehen hoch, tief sitzen"),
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
  about: t("学转弯：板头朝山下的那一刻才换刃", "Turning: change edges only as the nose points downhill", "Kurven: erst umkanten, wenn die Nose talwärts zeigt"),
  seconds: 5.4,
  without: (s) => s.keep(-58),
  wreck(s) {
    if (s.past > 0.5) s.ride.topple("front", "edge");
  },
  lead: (s) => s.keep(-56),
  cues: [
    {
      when: (s) => s.round < -40 && s.d < -5.5,
      name: t("松手", "Let go", "Loslassen"),
      body: t("快到边了。松开，板头自己转向山下", "Near the edge. Let go and the nose swings downhill", "Nah am Rand. Lass los, die Nose dreht talwärts"),
      press: FREE,
      does: t("板放平，重心到前脚", "board flat, weight on the front foot", "Board flach, Gewicht nach vorn"),
    },
    {
      when: (s) => s.round > -14,
      name: t("换刃", "Change", "Umkanten"),
      body: t("板头朝山下了，就是现在", "The nose points downhill: now", "Die Nose zeigt talwärts: jetzt"),
      press: TAP("turn"),
      does: t("前脚先抬脚尖，再坐到后刃", "front toes up, then sit onto the heel edge", "vorn Zehen hoch, dann auf die Fersenkante"),
    },
  ],
  judge(s) {
    if (s.ride.mode === "fall") return tripped(s, 1, t("换刃早了，板还横着。等板头朝山下再按", "Too early, still sideways. Wait until the nose points downhill", "Zu früh, noch quer. Warte, bis die Nose talwärts zeigt"));
    if (s.past > 1.4) return { step: s.n.freed ? 1 : 0, text: t("出雪道了。早点松手，等板头朝山下", "Off the run. Let go sooner and wait for the nose to point downhill", "Neben der Piste. Früher loslassen, bis die Nose talwärts zeigt") };
    if (s.since > 5 && Math.abs(s.round) < 20) return { step: 1, text: t("直滑太久。板头一朝山下就按{turn}", "Straight for too long. Press {turn} as soon as the nose points downhill", "Zu lange geradeaus. {turn}, sobald die Nose talwärts zeigt") };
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
  about: t("学刻滑：只立刃，不甩板尾，留下细线", "Carving: only tip the board, never kick the tail; it leaves a thin line", "Carven: nur kippen, nie das Tail schieben; es bleibt eine dünne Linie"),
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
      name: t("立刃", "Tip", "Aufkanten"),
      body: t("雪道又宽又空，可以刻滑了", "Wide and empty: time to carve", "Breit und leer: Zeit zum Carven"),
      press: TAP("carve"),
      does: t("用脚踝和膝盖把板立起来", "tip the board up with ankles and knees", "mit Knöcheln und Knien aufkanten"),
    },
    {
      when: (s) => s.ride.carving > 0,
      name: t("这边", "One side", "Eine Seite"),
      body: t("往这边倒，板沿着刃自己转", "Lean this way, the board turns along its edge", "Hierhin lehnen, das Board dreht auf der Kante"),
      press: HOLD("heel"),
      does: t("两脚一样重", "even weight on both feet", "beide Füße gleich belasten"),
    },
    {
      when: (s) => (s.n.heel ?? 0) > 0.5,
      name: t("另一边", "Other side", "Andere Seite"),
      body: t("刻滑时不用等，直接倒向另一边", "Carving, you need not wait: tip straight over", "Beim Carven musst du nicht warten: gleich umkippen"),
      press: HOLD("toe"),
      does: t("膝盖倒过去", "knees over to the other side", "Knie auf die andere Seite"),
    },
  ],
  judge(s) {
    if (s.past > 2) return t("出雪道了。早一点倒向另一边", "Off the run. Tip over to the other side sooner", "Neben der Piste. Kipp früher auf die andere Seite");
    if (s.since > 5 && s.ride.carving === 0) return { step: 0, text: t("板尾还在甩。先按{carve}立刃", "The tail still skids. Press {carve} first", "Das Tail rutscht noch. Erst {carve}") };
    if (s.since > 12) return { step: (s.n.heel ?? 0) > 0.45 ? 2 : 1, text: t("两边都要倒一次，每边按住久一点", "Once to each side, and hold a little longer", "Einmal auf jede Seite, und etwas länger halten") };
    return (s.n.heel ?? 0) > 0.45 && (s.n.toe ?? 0) > 0.6 ? "good" : null;
  },
  take: {
    when: t("雪道又宽又缓，刚压过，没有人", "A wide, gentle, freshly groomed run with nobody on it", "Breite, sanfte, frisch präparierte Piste ohne Leute"),
    then: t("只倒不拧。回头看，留下的是一条细线", "Tip, never twist. Look back: one thin line", "Kippen, nicht drehen. Schau zurück: eine dünne Linie"),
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
  cues: [
    {
      when: (s) => s.s > 101,
      name: t("刹住", "Brake", "Bremsen"),
      body: t("身后山下有人，一直按到停稳", "Somebody is behind you, downhill: hold it until you stand", "Hinter dir, talwärts, ist jemand: halten, bis du stehst"),
      press: HOLD("slip"),
      does: t("膝盖压向山上，脚跟抬高", "knees uphill, heels up", "Knie zum Berg, Fersen hoch"),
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
  wrong: 1,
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
      does: t("只用后刃，两脚一样重", "heel edge only, even weight", "nur Fersenkante, beide Füße gleich"),
    },
    {
      when: (s) => s.s > 97,
      name: t("让开", "Aside", "Ausweichen"),
      body: t("往空的那边飘，两个键一起按", "Drift to the free side, both keys together", "Zur freien Seite pendeln, beide Tasten zusammen"),
      press: HOLD("heel"),
      with: "leaf",
      does: t("重心移到要去的那一边", "weight toward that side", "Gewicht auf diese Seite"),
    },
    {
      when: (s) => s.s > 109.5,
      name: t("停稳", "Stop", "Anhalten"),
      body: t("过去了。松开{steer}，刹住", "Past them. Let go of {steer} and brake", "Vorbei. {steer} loslassen und bremsen"),
      press: HOLD("slip"),
      does: t("两脚一起抬脚尖", "toes up on both feet", "beide Zehen hoch"),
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
      does: t("小腿压鞋舌，髋往前送", "shins into the boots, hips forward", "Schienbeine an die Schuhe, Hüfte vor"),
    },
    {
      when: (s) => s.ride.toes && s.since > 1,
      name: t("让开", "Aside", "Ausweichen"),
      body: t("往空的那边飘，两个键一起按", "Drift to the free side, both keys together", "Zur freien Seite pendeln, beide Tasten zusammen"),
      press: HOLD("toe"),
      with: "leaf",
      does: t("髋和膝移到要去的那一边", "hips and knees toward that side", "Hüfte und Knie auf diese Seite"),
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
  about: t("学横穿：一直按住一边，板立着刃就不往下掉", "Crossing: keep holding one side, on its edge the board does not slip down", "Queren: eine Seite halten, auf der Kante rutscht das Board nicht ab"),
  seconds: 5.4,
  // Stops at last, far below
  without: (s) => (s.s > 46 ? { crouch: 1 } : {}),
  cues: [
    {
      when: (s) => s.t > 0.7,
      name: t("横着滑", "Across", "Queren"),
      body: t("缆车站在对面，一直按到那边", "The lift is over there: hold it until you arrive", "Der Lift ist drüben: halten, bis du dort bist"),
      press: HOLD("right"),
      does: t("刃多立一点，眼睛看对面", "a little more edge, eyes across", "etwas mehr Kante, Blick hinüber"),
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
  cues: [
    {
      when: (s) => s.t > 0.6,
      name: t("转到底", "Finish it", "Zu Ende"),
      body: t("坡陡了。按着别松，转到板横过来", "Steep now. Keep holding until the board is across", "Jetzt steil. Halten, bis das Board quer steht"),
      press: HOLD("heel"),
      does: t("坐低，看向弯里", "sit low, look into the turn", "tief sitzen, in die Kurve schauen"),
      until: (s) => s.round > 58,
    },
    {
      when: (s) => s.round > 60,
      name: t("松手", "Let go", "Loslassen"),
      body: t("板横过来了。松开，等板头朝山下", "Across. Let go and wait for the nose to point downhill", "Quer. Loslassen und warten, bis die Nose talwärts zeigt"),
      press: FREE,
      does: t("站高一点，板放平", "rise a little, board flat", "etwas aufrichten, Board flach"),
      until: (s) => s.round < 14,
    },
    {
      when: (s) => s.round < 14 && (s.n.most ?? 0) > 50,
      name: t("另一边", "Other side", "Andere Seite"),
      body: t("板头朝山下了。换另一边，也转到底", "Nose downhill. Now the other side, to the end as well", "Nose talwärts. Jetzt die andere Seite, auch zu Ende"),
      press: HOLD("toe"),
      does: t("膝盖压向山上", "press your knees uphill", "Knie zum Berg drücken"),
    },
  ],
  judge(s) {
    if (s.ride.mode === "fall") return tripped(s, 1, t("换早了。先松手，等板头朝山下", "Too early. Let go first and wait for the nose to point downhill", "Zu früh. Erst loslassen und warten, bis die Nose talwärts zeigt"));
    if (s.since > 11) return t("两边各转一个弯，都转到头", "One turn to each side, both to the end", "Eine Kurve zu jeder Seite, beide zu Ende");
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
  wrong: 1,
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
      when: (s) => s.s > ICED.from - SEE.before - 1,
      name: t("冰前减速", "Slow down", "Bremsen"),
      body: t("前面是冰，按住刹车，等地上的条带变绿", "Ice ahead. Hold the brake until the strip on the snow turns green", "Eis voraus. Bremse halten, bis der Streifen im Schnee grün wird"),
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
      body: t("回到雪上了，按住刹车直到停稳", "Back on snow. Hold the brake until you stand", "Wieder auf Schnee. Bremse halten, bis du stehst"),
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
    when: t("前面的雪发灰发亮", "The snow ahead is grey and shiny", "Der Schnee voraus ist grau und glänzt"),
    then: t("提前减速。冰上别刹也别转，滑过去再刹", "Slow down before it. No braking, no turning on it, brake once you are across", "Vorher Tempo raus. Auf dem Eis nicht bremsen, nicht drehen, erst danach"),
  },
};

/** The other foot in front, all of a sudden */
const other: Situation = {
  shows: TURNS,
  at: { piste: "wide", s: 30, d: 0 },
  speed: 5.5,
  see: t("转过了头，板尾朝前。一慌就甩肩膀，摔了", "Spun too far, now the tail leads. Panic, fling the shoulders, fall", "Zu weit gedreht, jetzt führt das Tail. Panik, Schultern geschleudert, Sturz"),
  about: t("学反脚：换一只脚带路，转弯的规矩不变", "Switch: the other foot leads, the turns stay the same", "Switch: der andere Fuß führt, die Kurven bleiben gleich"),
  wrong: 1,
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
      does: t("跳转半圈，后脚带路", "a hop half round, the back foot leads", "halbe Drehung im Sprung, der hintere Fuß führt"),
    },
    {
      when: (s) => (s.n.on ?? 0) > 0.8,
      name: t("转一弯", "One turn", "Eine Kurve"),
      body: t("照样转弯，按到板横过来", "Turn as always, hold until the board is across", "Kurve wie immer, halten, bis das Board quer steht"),
      press: HOLD("toe"),
      does: t("带路的脚先抬脚尖", "the leading foot lifts its toes first", "der führende Fuß hebt zuerst die Zehen"),
      until: (s) => (s.n.far ?? 0) > 46,
    },
    {
      when: (s) => (s.n.far ?? 0) > 48,
      name: t("松手", "Let go", "Loslassen"),
      body: t("松开，等板头朝山下", "Let go and wait for the nose to point downhill", "Loslassen und warten, bis die Nose talwärts zeigt"),
      press: FREE,
      does: t("板放平", "board flat", "Board flach"),
      until: (s) => s.round > -14,
    },
    {
      when: (s) => s.round > -14 && (s.n.far ?? 0) > 40,
      name: t("另一边", "Other side", "Andere Seite"),
      body: t("板头朝山下了，换另一边", "The nose points downhill: now the other side", "Die Nose zeigt talwärts: jetzt die andere Seite"),
      press: HOLD("heel"),
      does: t("前膝先压，髋跟上", "front knee first, the hips follow", "erst das vordere Knie, dann die Hüfte"),
    },
  ],
  judge(s) {
    if (s.ride.mode === "fall") return tripped(s, 2, t("换刃早了。先松手，等板头朝山下", "Too early. Let go first and wait for the nose to point downhill", "Zu früh. Erst loslassen und warten, bis die Nose talwärts zeigt"));
    if (s.since > 4 && !s.ride.switched) return { step: 0, text: t("还是原来那只脚在前。先按{switch}", "Still the old foot in front. Press {switch} first", "Noch der alte Fuß vorn. Erst {switch}") };
    if (s.since > 13) return t("反着滑，也要两边各转一次", "That way round too: once to each side", "Auch so herum: einmal zu jeder Seite");
    return s.ride.switched && (s.n.far ?? 0) > 38 && s.round > 40 ? "good" : null;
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
  about: t("学摔：身子一歪就按{fall}，滚过去不受伤", "Falling: press {fall} as you tip over, and you roll it off", "Fallen: {fall}, sobald du kippst, dann rollst du ab"),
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
  cues: [
    {
      when: (s) => s.ride.saving > 0,
      name: t("滚过去", "Roll", "Abrollen"),
      body: t("身子歪了，快按", "You are tipping over: quick", "Du kippst: schnell"),
      press: TAP("help"),
      does: t("握拳收胸前，下巴贴胸，不伸手撑", "fists to the chest, chin in, no hand out", "Fäuste vor die Brust, Kinn an, nicht abstützen"),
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
  cues: [
    {
      when: (s) => s.t > 0.3,
      name: t("站起来", "Up", "Aufstehen"),
      body: t("山上现在没人下来，快起身", "Nobody is coming from above: up you get", "Von oben kommt gerade niemand: steh auf"),
      press: { key: "help", how: "often" },
      does: t("后刃磕进雪里，握拳一撑", "heel edge in, push up with one fist", "Fersenkante eingraben, mit der Faust abdrücken"),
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
  wrong: 1,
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
      does: t("站稳，回头看椅子", "stand still, look back at it", "ruhig stehen, zurückschauen"),
    },
    {
      when: (s) => (s.chair?.t ?? 0) > CHAIR.sit - NEAR + 0.02,
      name: t("坐下", "Sit", "Setzen"),
      body: t("圆圈绿了，马上坐下", "The ring is green: sit down now", "Der Ring ist grün: jetzt hinsetzen"),
      press: TAP("slip"),
      does: t("坐下，往里坐到底", "sit down, right to the back", "hinsetzen, ganz nach hinten"),
    },
    {
      when: (s) => s.n.top === 1 && (s.chair?.t ?? 0) > CHAIR.stand - 0.7,
      name: t("滑出去", "Glide off", "Aussteigen"),
      body: t("到山顶了。别转也别刹，直着滑出去", "At the top. No steering, no braking, glide straight off", "Oben. Nicht lenken, nicht bremsen, geradeaus raus"),
      press: FREE,
      does: t("后脚踩上板，站起来", "back foot on the board, stand up", "hinteren Fuß aufs Board, aufstehen"),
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

export const SITUATIONS: Record<Skill, Situation> = {
  ...{ slip, slipToe, leaf, leafToe, traverse },
  ...{ turn, shape, ice, switch: other, carve },
  ...{ fall, rise, lift },
};
