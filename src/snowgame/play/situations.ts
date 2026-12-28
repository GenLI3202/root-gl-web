/**
 * The moves, each where one needs it. Every one says in a line what it is about and what
 * one gains by it; then, step by step, what one sees and what the hands do, or that everything
 * is let go; and what went wrong, with the way to do better. What the body does for it on a real
 * slope stands at the end, in the sentence to take along.
 */
import { Body } from "../body/present";
import type { Skill } from "../sim/skills";
import { LOG, logAhead } from "../sim/logs";
import { FLAT, STEP } from "../sim/tuning";
import { CHAIR } from "./chair";
import type { Miss, Press, Situation, Stage } from "./encounter";
import { FREE, SEE, UP } from "./moments";
import type { MomentId } from "./moments";
import type { Text } from "./tips";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

const HOLD = (key: Press["key"]): Press => ({ key, how: "hold" });
const TAP: Press = { key: "low", how: "tap" };

/** The signs on the snow that belong to an exercise; others would only draw one's eye away */
const TURNS: readonly MomentId[] = ["change", "early", "flat", "tree"];
const PEOPLE: readonly MomentId[] = ["people"];

const PASSED = t("绕过去了，没停下。看到人就按住{across}", "Round them, but you did not stop. See people: hold {across}", "Vorbei, aber nicht angehalten. Siehst du Leute: {across} halten");
const ROUND = t("转弯也能停，这回练刹车：按住{across}", "Turning slows you too, but this is the brake: hold {across}", "Kurven bremsen auch, aber hier geht es ums Bremsen: {across} halten");
const LATE = t("停晚了。一看到人，就按住{across}", "Too late. Hold {across} as soon as you see them", "Zu spät. {across} halten, sobald du sie siehst");
const SOON = t("松早了。按住{across}，直到停稳", "Let go too soon. Hold {across} until you stand", "Zu früh losgelassen. {across} halten, bis du stehst");
const STRAIGHT = t("转晚了，直冲太久。地上一变绿就转另一边", "Too late, straight too long. Turn the other way as soon as the snow is green", "Zu spät, zu lange geradeaus. Auf die andere Seite, sobald der Schnee grün wird");
const EARLY = t("转早了，地上还发红。等变绿再转另一边", "Too early, the snow was still red. Wait for green", "Zu früh, der Schnee war noch rot. Warte auf Grün");
const LATE_CHANGE = t("转晚了。地上一变绿就转另一边", "Too late. Turn the other way as soon as the snow is green", "Zu spät. Auf die andere Seite, sobald der Schnee grün wird");
const GREEN = t("地上变绿了，转另一边", "The snow turns green: the other way now", "Der Schnee wird grün: jetzt die andere Seite");
const CHANGE_NAME = t("变绿换边", "On green", "Bei Grün");
const HIT = t("撞上了。早一点往空的那边飘", "You ran into them. Drift to the free side sooner", "Zusammengestoßen. Pendle früher zur freien Seite");
const LET_GO = t("板没横住：按住{across}别松", "The board swung downhill: keep holding {across}", "Das Board hat sich gedreht: halte {across} durchgehend");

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
  if (!s.own) return;
  if (s.controls.crouch > 0.6) s.n.braked = 1;
  else if (s.n.braked && s.ride.speed > 1) s.n.lets = 1;
}
/** Slow enough to look on */
function steady(s: Stage, speed: number): void {
  const { ride } = s;
  if (ride.mode === "ride" && ride.speed > speed) for (const v of ["vx", "vz"] as const) ride[v] *= speed / ride.speed;
}

/** A short steep stretch, and people standing below it */
const slip: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 92, d: 2 },
  speed: 4,
  see: t("坡突然变陡，下面站着人。停不下来，就冲过去了", "It gets steeper, with people below. You cannot stop", "Es wird steiler, unten stehen Leute. Du kannst nicht bremsen"),
  about: t("学停下：按住{across}，板横过来刮住雪", "Stopping: hold {across}, the board turns across and scrapes", "Anhalten: {across} halten, das Board stellt sich quer und bremst"),
  seconds: 5.6,
  begin(s) {
    for (const [at, d] of [[137, -5], [139.5, -1.5], [137.5, 2.5], [141, 6]]) s.put(at, d);
  },
  without: () => ({}),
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
      press: HOLD("across"),
      until: (s) => s.ride.speed < 0.5,
    },
  ],
  judge(s) {
    if (s.near < 2.4) return LATE;
    if (s.n.lets) return SOON;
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
  about: t("转弯：往一边转，松手，地上变绿再换另一边", "Turning: steer one way, let go, the other way on green", "Kurven: zu einer Seite lenken, loslassen, bei Grün zur anderen"),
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
      press: HOLD("heel"),
    },
  ],
  judge(s) {
    const miss = missed(s, 1);
    if (miss) return miss;
    if (s.past > 1.4) return { step: s.n.freed ? 1 : 0, text: t("出雪道了。早点松手，等地上变绿", "Off the run. Let go sooner and wait for green", "Neben der Piste. Früher loslassen und auf Grün warten") };
    if (s.since > 5 && Math.abs(s.round) < 20) return { step: 1, text: STRAIGHT };
    return s.round > 40 ? "good" : null;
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
  about: t("刻滑：转弯时按住{low}，压到底，板就沿着刃走", "Carving: hold {low} in a turn, all the way down, and the board runs along its edge", "Carven: in der Kurve {low} halten, ganz tief, dann läuft das Board auf der Kante"),
  wrong: { step: 1, name: t("甩了板尾", "Kicked the tail", "Tail geschoben") },
  seconds: 5.4,
  // The tail kicked round, again and again
  without: (s) => (s.t % 1.8 < 0.85 ? { steer: Math.floor(s.t / 1.8) % 2 ? 1 : -1, crouch: 1 } : {}),
  lead: () => ({}),
  goes: (s) => steady(s, 10),
  cues: [
    {
      when: (s) => s.t > 1,
      name: t("转", "Turn", "Kurve"),
      body: t("雪道又宽又空，先转起来", "Wide and empty: begin a turn", "Breit und leer: fang eine Kurve an"),
      press: HOLD("heel"),
    },
    {
      when: (s) => s.ride.edge * s.heel > 0.5,
      name: t("压到底", "All the way", "Ganz tief"),
      body: t("继续转，同时压低，别松", "Keep turning, get low and stay there", "Weiterlenken, tief gehen und so bleiben"),
      press: HOLD("low"),
      with: "heel",
      until: (s) => s.rode.has("carve"),
    },
  ],
  judge(s) {
    if (s.rode.has("carve")) return "good";
    if (s.past > 2) return { step: 0, text: t("出雪道了。往空的那边转", "Off the run. Turn to the free side", "Neben der Piste. Lenk zur freien Seite") };
    return s.since > 6 ? { step: 1, text: t("没压到底。一边转弯，一边按住{low}", "Not all the way down. Keep turning and hold {low}", "Nicht ganz tief. Weiterlenken und {low} halten") } : null;
  },
  take: {
    when: t("雪道又宽又缓，刚压过，没有人", "A wide, gentle, freshly groomed run with nobody on it", "Breite, sanfte, frisch präparierte Piste ohne Leute"),
    then: t("往弯里倒，膝盖压低，不甩板尾。雪上只留一条细线", "Lean into the turn, knees low, never kick the tail. Look back: one thin line", "In die Kurve lehnen, Knie tief, nie das Tail schieben. Schau zurück: eine dünne Linie"),
  },
};

/** Facing uphill on the toe edge, with somebody standing below whom one does not see */
const slipToe: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 92, d: 6 },
  speed: 4.5,
  see: t("面朝山上，看不见身后。一弯腰，就刹不住了", "Facing uphill you bend at the waist, and the toe edge slips", "Blick zum Berg. Du beugst dich vor, und die Zehenkante verliert den Halt"),
  about: t("学前刃停下：面朝山上，也是按住{across}", "Stopping on your toes: facing uphill it is {across} as well", "Anhalten auf den Zehen: auch mit Blick zum Berg {across} halten"),
  seconds: 4.6,
  begin(s) {
    s.ride.side = s.toe;
    s.put(107, -5.5);
    s.put(109, -2.5);
  },
  without: (s) => s.keep(-52),
  wreck(s) {
    if (s.near < 3 || s.t > 3.6) s.ride.topple("back", "edge");
  },
  lead: (s) => s.keep(-52),
  wrong: { step: 0, name: t("弯了腰", "Bent over", "Vorgebeugt") },
  cues: [
    {
      when: (s) => s.round < -36 && s.t > 1,
      name: t("刹住", "Brake", "Bremsen"),
      body: t("身后山下有人，一直按到停稳", "Somebody is behind you, downhill: hold it until you stand", "Hinter dir, talwärts, ist jemand: halten, bis du stehst"),
      press: HOLD("across"),
      until: (s) => s.ride.speed < 0.4,
    },
  ],
  judge(s) {
    if (s.near < 2.2) return LATE;
    if (s.n.lets) return SOON;
    if (s.s > 116 || s.past > 2) return PASSED;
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
  at: { piste: "trees", s: 92, d: -1 },
  speed: 2,
  see: t("窄道上站着人。直着滑下去，就撞上了", "People ahead on a narrow run. Straight on, and you hit them", "Leute auf dem schmalen Weg. Geradeaus fährst du in sie hinein"),
  about: t("学飘着走：板横着往旁边飘，不转弯也能让开人", "Drifting: board across, slide sideways past people without a turn", "Pendeln: Board quer, seitlich an Leuten vorbei, ohne Kurve"),
  wrong: { step: 1, name: t("没让开", "Did not move", "Nicht ausgewichen") },
  seconds: 6,
  begin(s) {
    s.put(106, -1.6);
    s.put(107.5, -3.4);
  },
  without: (s) => s.keep(-7),
  wreck(s) {
    if (s.near < 2.3) s.ride.topple("front", "edge");
  },
  cues: [
    {
      when: (s) => s.t > 0.7,
      name: t("横住", "Across", "Quer"),
      body: t("路窄有人。先让板横过来，一直别松", "Narrow, and people ahead. Board across, and keep holding", "Eng, und Leute voraus. Board quer, und weiter halten"),
      press: HOLD("across"),
      until: (s) => s.ride.speed < 1.5,
    },
    {
      when: (s) => s.ride.speed < 1.5,
      name: t("让开", "Aside", "Ausweichen"),
      body: t("刹车别松，往空的那边飘", "Keep braking and steer to the free side", "Weiterbremsen und zur freien Seite lenken"),
      press: HOLD("heel"),
      with: "across",
      until: (s) => s.d > 1.9,
    },
    {
      when: (s) => s.d > 1.9,
      name: t("停稳", "Stop", "Anhalten"),
      body: t("让开了。松开方向，刹车别松，停住", "Clear of them. Stop steering, keep braking", "Vorbei. Nicht mehr lenken, weiterbremsen"),
      press: HOLD("across"),
      until: (s) => s.ride.speed < 0.4,
    },
  ],
  judge(s) {
    if (s.near < 1.3) return { step: 1, text: HIT };
    if (s.n.across && s.controls.crouch < 0.3 && s.ride.speed > 2) return { step: 0, text: LET_GO };
    if (s.past > 1) return { step: 1, text: t("飘出雪道了。让开人就松开方向", "Off the run. Stop steering once you are clear of them", "Neben der Piste. Nicht mehr lenken, sobald du frei bist") };
    if (s.s > 112) return { step: 0, text: LET_GO };
    return s.rode.has("leaf") && s.d > 1.6 && s.ride.speed < 0.5 ? "good" : null;
  },
  goes(s) {
    if (s.own && s.ride.stance.across > 0.9) s.n.across = 1;
  },
  take: {
    when: t("不敢转弯，前面又有人", "Someone ahead, and you are not ready to turn", "Vor dir ist jemand, und du fährst noch keine Kurven"),
    then: t("板横着，看向空处，重心移到那只脚。停稳再换边", "Board across, look at the gap, weight onto that foot. Stop before you change sides", "Board quer, zur Lücke schauen, Gewicht auf diesen Fuß. Anhalten, dann wechseln"),
  },
};

/** The same on the other edge: aside with one's back to the valley */
const leafToe: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 26, d: 5 },
  speed: 4,
  see: t("想往旁边挪。肩膀一甩，板就冲着山下去了", "You swing your shoulders to move aside. The board shoots downhill", "Du reißt die Schultern herum. Das Board schießt talwärts"),
  about: t("学前刃飘：面朝山上停住，也能往旁边飘", "Drifting on your toes: facing uphill you can move aside as well", "Pendeln auf den Zehen: auch mit Blick zum Berg geht es zur Seite"),
  seconds: 4.8,
  begin(s) {
    s.ride.side = s.toe;
    s.put(42, -5);
    s.put(43.5, -7);
  },
  without: (s) => (s.t < 1.8 ? s.keep(-52) : { steer: s.heel }),
  wreck(s) {
    if (s.t > 3.2) s.ride.topple("back", "edge");
  },
  lead: (s) => s.keep(-52),
  wrong: { step: 1, name: t("甩了肩膀", "Flung shoulders", "Schultern gerissen") },
  cues: [
    {
      when: (s) => s.round < -36 && s.t > 0.9,
      name: t("停住", "Stop", "Anhalten"),
      body: t("面朝山上，先让板横过来停住", "Facing uphill, first put the board across and stop", "Blick zum Berg, erst das Board quer und anhalten"),
      press: HOLD("across"),
      until: (s) => s.ride.speed < 1.2,
    },
    {
      when: (s) => s.ride.speed < 1.2,
      name: t("让开", "Aside", "Ausweichen"),
      body: t("身后有人。刹车别松，往空的那边飘", "Somebody is behind you. Keep braking, steer to the free side", "Hinter dir ist jemand. Weiterbremsen, zur freien Seite lenken"),
      press: HOLD("heel"),
      with: "across",
      until: (s) => s.rode.has("leaf"),
    },
  ],
  judge(s) {
    if (s.near < 1.5) return { step: 1, text: HIT };
    if (s.rode.has("leaf")) return s.ride.side === s.toe ? "good" : { step: 0, text: t("板转过来了。面朝山上的时候就按住{across}", "The board came round. Hold {across} while you still face uphill", "Das Board hat sich gedreht. {across} halten, solange du bergauf schaust") };
    if (s.n.across && s.controls.crouch < 0.3 && s.ride.speed > 2) return { step: 0, text: LET_GO };
    return s.s > 52 || s.past > 2 ? { step: 0, text: LET_GO } : null;
  },
  goes(s) {
    if (s.own && s.ride.stance.across > 0.9) s.n.across = 1;
  },
  take: {
    when: t("面朝山上，要让开别人", "Facing uphill, and somebody is in the way", "Blick zum Berg, und jemand ist im Weg"),
    then: t("先回头看，再移髋和膝盖，不甩肩膀", "Look back, then move hips and knees, never the shoulders", "Zurückschauen, dann Hüfte und Knie bewegen, nicht die Schultern"),
  },
};

/** Fast, and all at once people stand there: no room for a turn any more */
const drift: Situation = {
  shows: PEOPLE,
  at: { piste: "wide", s: 46, d: -1 },
  speed: 9,
  see: t("滑得快，前面突然站着人。转弯来不及了", "Fast, and all at once people stand there. Too late for a turn", "Schnell, und plötzlich stehen da Leute. Zu spät für eine Kurve"),
  about: t("甩尾：按住{across}再加方向，一边减速一边让开", "Skidding aside: {across} with a direction, you slow down and move over at once", "Driften: {across} und eine Richtung, du bremst und weichst zugleich aus"),
  wrong: { step: 0, name: t("没减速", "Did not slow", "Nicht gebremst") },
  seconds: 3.6,
  begin(s) {
    s.put(84, -1.5);
    s.put(85.5, -3.6);
    s.put(84.5, 0.6);
  },
  without: (s) => s.keep(0),
  lead: (s) => s.keep(0),
  wreck(s) {
    if (s.near < 2.4) s.ride.topple("front", "edge");
  },
  cues: [
    {
      when: (s) => s.s > 61,
      name: t("横过来", "Across", "Quer"),
      body: t("前面有人，先把板横过来", "People ahead: board across first", "Leute voraus: erst das Board quer"),
      press: HOLD("across"),
    },
    {
      when: (s) => s.ride.stance.across > 0.7,
      name: t("甩向空处", "To the gap", "Zur Lücke"),
      body: t("刹车别松，往空的那边转", "Keep braking and steer to the free side", "Weiterbremsen und zur freien Seite lenken"),
      press: HOLD("heel"),
      with: "across",
      until: (s) => s.rode.has("drift"),
    },
  ],
  judge(s) {
    if (s.near < 1.5) return { step: 0, text: t("晚了。一看到人就刹车，往空的那边转", "Too late. Brake and steer clear as soon as you see them", "Zu spät. Bremsen und ausweichen, sobald du sie siehst") };
    if (s.past > 2) return { step: 1, text: t("甩出雪道了。让开人就松手", "Off the run. Let go once you are clear", "Neben der Piste. Loslassen, sobald du frei bist") };
    if (s.rode.has("drift")) return "good";
    return s.s > 88 || (s.since > 1.5 && s.ride.speed < 1) ? { step: 1, text: t("只刹了车。趁还快，再加上一个方向", "That only braked. Add a direction while you are still fast", "Nur gebremst. Nimm eine Richtung dazu, solange du schnell bist") } : null;
  },
  take: {
    when: t("滑得快，前面突然有人", "Fast, and somebody is suddenly there", "Schnell, und plötzlich ist da jemand"),
    then: t("先看要去的空处，髋和膝盖带着板横过去，两脚都压住", "Look at the gap, hips and knees bring the board across, weight on both feet", "Zur Lücke schauen, Hüfte und Knie stellen das Board quer, Gewicht auf beiden Füßen"),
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
    if (s.since > 14) return t("半路停了。快停时松一下，再按住", "Stopped half way. Let go for a moment as you slow down, then hold again", "Auf halbem Weg gestoppt. Kurz loslassen, wenn du langsam wirst, dann weiter");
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
  without: (s) => ({ steer: Math.floor(s.t / 0.42) % 2 ? s.heel * 0.5 : s.toe * 0.5 }),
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
      until: (s) => s.round > 46,
    },
    {
      when: (s) => s.round > 47,
      name: t("松手", "Let go", "Loslassen"),
      body: t("板横过来了。松开，等地上变绿", "Across. Let go and wait for green", "Quer. Loslassen und auf Grün warten"),
      press: FREE,
      until: (s) => s.round < 14,
    },
    {
      when: (s) => s.round < 14 && (s.n.most ?? 0) > 42,
      name: CHANGE_NAME,
      body: GREEN,
      press: HOLD("toe"),
    },
    {
      when: (s) => s.ride.side === s.toe && s.round < 6,
      name: t("也转到底", "All round too", "Auch zu Ende"),
      body: t("这边也按住，转到板横过来", "Hold this side too, until the board is across", "Auch hier halten, bis das Board quer steht"),
      press: HOLD("toe"),
      until: (s) => s.round < -45,
    },
  ],
  judge(s) {
    const miss = missed(s, 2);
    if (miss) return miss;
    if (s.since > 12) return { step: 3, text: t("两边各转一个弯，都转到板横过来", "One turn to each side, both until the board is across", "Eine Kurve zu jeder Seite, beide bis das Board quer steht") };
    if (s.round > -16) return null;
    if ((s.n.most ?? 0) < 42) return { step: 0, text: t("弯没转完。按住，到板横过来再松手", "You cut the turn short. Hold until the board is across, then let go", "Kurve abgekürzt. Halten, bis das Board quer steht, dann loslassen") };
    return s.round < -46 ? "good" : null;
  },
  take: {
    when: t("坡变陡，越滑越快", "It gets steeper and you get faster", "Es wird steiler, und du wirst schneller"),
    then: t("别急着换刃。把弯转到横着，速度就下来了", "Finish each turn right across the slope, and you slow down", "Fahr jede Kurve bis quer zum Hang, dann wirst du langsamer"),
  },
};

/** Metres down the run where the ice lies, and how fast one comes, m/s */
const ICED = { from: 40, to: 52, comes: 8 } as const;

/** A shiny patch on the shady side: flat over it, and only then on an edge again */
const ice: Situation = {
  shows: ["ice"],
  at: { piste: "wide", s: 19, d: 0 },
  speed: ICED.comes,
  about: t("学过冰：上冰前全松开，直着滑过去，回到雪上再刹停", "Crossing ice: let go before it, straight over, brake once you are back on snow", "Über Eis: vorher loslassen, gerade darüber, erst im Schnee bremsen"),
  see: t("前面发蓝发亮的一片是冰。在冰上还压着刃，板就滑脱了", "The blue, shiny patch is ice. Press an edge on it, and the board shoots away", "Der blaue, glänzende Fleck ist Eis. Wer darauf die Kante drückt, rutscht weg"),
  wrong: { step: 0, name: t("冰上压刃", "Pressed on it", "Darauf gedrückt") },
  seconds: 5.2,
  begin(s) {
    s.sheet = { from: ICED.from, to: ICED.to };
  },
  without: (s) => (s.s > ICED.from - 2 ? { steer: 0.5 * s.heel, low: 1 } : s.keep(0)),
  lead: (s) => s.keep(0),
  cues: [
    {
      when: (s) => s.s > ICED.from - SEE.brakes - 2,
      name: t("全松开", "Let go", "Loslassen"),
      body: t("前面是冰。什么都别按，直着滑过去", "Ice ahead. Press nothing and glide straight over", "Eis voraus. Nichts drücken, gerade darüber gleiten"),
      press: FREE,
      until: (s) => s.s > ICED.to,
      left: (s) => (s.s > ICED.from ? ICED.to - s.s : null),
    },
    {
      when: (s) => s.s > ICED.to + 0.5,
      name: t("过冰刹停", "Stop", "Anhalten"),
      body: t("回到雪上了，刹到停稳", "Back on snow. Brake until you stand", "Wieder auf Schnee. Bremsen, bis du stehst"),
      press: HOLD("across"),
      until: (s) => s.ride.speed < 0.5,
    },
  ],
  judge(s) {
    const { ride, n } = s;
    if (ride.mode === "fall") return { step: 0, text: t("在冰上还压着刃。下次上冰前就全松开", "You pressed the edge on the ice. Let go before it next time", "Auf dem Eis gedrückt. Lass nächstes Mal vorher los") };
    if (ride.icy !== null) {
      n.iced = 1;
      if (s.own && (s.controls.crouch > 0.3 || s.controls.low > 0.5)) return { step: 0, text: t("冰上别刹也别压，全松开滑过去", "No braking and no pressing on ice: let go of everything", "Auf Eis nicht bremsen und nicht drücken: alles loslassen") };
    }
    if (s.s > ICED.to + 2 && !n.iced) return { step: 0, text: t("从旁边绕过去了。这回从冰上滑过去", "You went round it. This time glide across the ice", "Du bist außen herum. Diesmal über das Eis gleiten") };
    if (s.s > ICED.to + 16) return { step: 1, text: t("过了冰没停下。一离开冰就按住{across}", "You did not stop after the ice. Hold {across} once you are off it", "Nach dem Eis nicht angehalten. {across} halten, sobald du runter bist") };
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
  about: t("反脚：另一只脚在前接着滑，金币翻倍", "Switch: riding on with the other foot first, coins count double", "Switch: mit dem anderen Fuß vorn weiter, Münzen zählen doppelt."),
  wrong: { step: 0, name: t("甩了肩膀", "Flung shoulders", "Schultern gerissen") },
  seconds: 4.4,
  begin(s) {
    s.ride.switched = true;
  },
  without: (s) => (s.t < 1.2 ? {} : { steer: Math.floor(s.t / 0.35) % 2 ? 0.8 : -0.8 }),
  wreck(s) {
    if (s.t > 2.6) s.ride.topple("back", "edge");
  },
  lead: (s) => s.keep(0),
  goes(s) {
    s.n.far = Math.max(s.n.far ?? 0, -s.round);
  },
  cues: [
    {
      when: (s) => s.t > 1.2,
      name: t("转一弯", "One turn", "Eine Kurve"),
      body: t("换了脚在前，转弯和平时一样：按住，转圆", "Other foot first, and turning stays the same: hold until it is round", "Anderer Fuß vorn, Kurven wie immer: halten, bis sie rund ist"),
      press: HOLD("toe"),
      until: (s) => (s.n.far ?? 0) > 42,
    },
    {
      when: (s) => (s.n.far ?? 0) > 43,
      name: t("松手", "Let go", "Loslassen"),
      body: t("松开，等地上变绿", "Let go and wait for green", "Loslassen und auf Grün warten"),
      press: FREE,
      until: (s) => s.round > -14,
    },
    {
      when: (s) => s.round > -11 && (s.n.far ?? 0) > 38,
      name: CHANGE_NAME,
      body: GREEN,
      press: HOLD("heel"),
    },
  ],
  judge(s) {
    const miss = missed(s, 2);
    if (miss) return miss;
    if (s.since > 13) return t("反着滑，也要两边各转一次", "That way round too: once to each side", "Auch so herum: einmal zu jeder Seite");
    return (s.n.far ?? 0) > 36 && s.round > 24 ? "good" : null;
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
  about: t("学摔：身子一歪就点{low}，滚过去，♥ 保住", "Falling: tap {low} as you tip over: you roll, and keep your ♥", "Fallen: {low} tippen, sobald du kippst: Du rollst ab und behältst dein ♥"),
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
      press: TAP,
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
      press: { key: "low", how: "often" },
    },
  ],
  judge(s) {
    if (s.ride.mode === "ride" || s.events.some((e) => e.kind === "up")) return "good";
    const [one] = s.people;
    if (s.near > 5.5 || !one) return null;
    one.ride.topple("front", "edge");
    return t("起身晚了。下次趁上面没人，连按{low}", "Up too late. While nobody is coming, tap {low} again and again", "Zu spät auf den Beinen. Solange niemand kommt, mehrmals {low}");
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
    if (n.top && chair.t > CHAIR.stand && Math.abs(s.played.steer) + s.played.crouch + s.played.low > 0.3) n.moved = 1;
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
      press: TAP,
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

/** One carve after the other, down the same empty run */
const carveLink: Situation = {
  shows: ["link"],
  at: { piste: "bowl", s: 120, d: -4 },
  speed: 7,
  see: t("一条弯刻到底，不换边。板往山上拐，停住了", "One carve and no change of sides. The board climbs back uphill and stops", "Ein Bogen, kein Wechsel. Das Board zieht bergauf und bleibt stehen"),
  about: t("走刃大回转：弯走圆松开{low}弹起来，再压另一边", "Long carves: when it is round let go of {low}, spring up, and press into the other side", "Lange Carves: Ist der Bogen rund, {low} los, hochfedern und gleich in die andere Seite"),
  wrong: { step: 1, name: t("没换边", "No change", "Kein Wechsel") },
  seconds: 5.4,
  without: (s) => (s.t > 0.6 ? { steer: s.heel, low: 1 } : {}),
  goes: (s) => steady(s, 10),
  cues: [
    {
      when: (s) => s.t > 0.8,
      name: t("刻一个弯", "Carve", "Carven"),
      body: t("雪道又宽又空，边转弯边压低", "Wide and empty: turn and get low", "Breit und leer: lenken und tief gehen"),
      press: HOLD("low"),
      with: "heel",
      until: (s) => s.rode.has("carve"),
    },
    {
      when: (s) => s.ride.linkable && s.rode.has("carve"),
      name: t("弹起来", "Spring up", "Hochfedern"),
      body: t("弯走圆了，松开，让板把你弹起来", "It is round: let go, the board springs you up", "Der Bogen ist rund: loslassen, das Board federt dich hoch"),
      press: UP,
    },
    {
      when: (s) => s.ride.springing > 0,
      name: t("压另一边", "Other side", "Andere Seite"),
      body: t("不用等变绿，马上换边，再压低", "No need for green: other side at once, and low again", "Nicht auf Grün warten: gleich umlenken und wieder tief"),
      press: HOLD("toe"),
      with: "low",
      until: (s) => s.rode.has("slalom"),
    },
  ],
  judge(s) {
    if (s.rode.has("slalom")) return "good";
    if (s.past > 2) return { step: 1, text: t("出雪道了。弯走圆就换边", "Off the run. Change sides as soon as it is round", "Neben der Piste. Wechsle, sobald der Bogen rund ist") };
    return s.since > 12 ? { step: 2, text: t("没接上。松开以后，一秒内压住另一边", "Not linked. Within a second of letting go press into the other side", "Nicht verbunden. Drück dich innerhalb einer Sekunde in die andere Seite") } : null;
  },
  take: {
    when: t("一个刻弯走圆了，还想接着刻", "One carve is round and you want the next", "Ein Carve ist rund, und du willst den nächsten"),
    then: t("先看下一个弯，再把板从这条刃滚到另一条，不甩板尾", "Look into the next turn, then roll from edge to edge, tail quiet", "In die nächste Kurve schauen, dann von Kante zu Kante rollen, Tail ruhig"),
  },
};

const crooked = (s: Stage): boolean => s.own && s.events.some((e) => e.kind === "waver");

/** Something low lies across the way */
const ollie: Situation = {
  shows: ["log", "landing"],
  at: { piste: "wide", s: 18, d: 0 },
  speed: 6,
  see: t("一根横木拦在前面。直着冲上去，绊倒了", "A log across the run. Straight into it, and over you go", "Ein Stamm quer über der Piste. Geradeaus hinein, und du fliegst hin"),
  about: t("豚跳：按住{low}蓄力，条带变绿就松开，弹过去", "Ollie: hold {low}, let go when the strip turns green, and spring over", "Ollie: {low} halten, loslassen, wenn der Streifen grün wird, und drüberspringen"),
  wrong: { step: 1, name: t("没跳", "No jump", "Kein Sprung") },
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
    const { ride, n } = s;
    if (ride.jumped && !n.up) [n.up, n.deep] = [1, (n.low ?? 0) > 0.3 ? 1 : 0];
    n.low = ride.stance.low > 0.5 ? (n.low ?? 0) + STEP : 0;
  },
  cues: [
    {
      when: (s) => s.t > 0.9,
      name: t("蓄力", "Get low", "Tief gehen"),
      body: t("前面有横木。直着滑，先压低蓄力", "A log ahead. Go straight, and get low first", "Ein Stamm voraus. Geradeaus, und erst tief gehen"),
      press: HOLD("low"),
    },
    {
      when: (s) => (logAhead(s.items, s.ride)?.seconds ?? 9) < LOG.jump[1] - 0.12,
      name: t("松开跳", "Let go", "Loslassen"),
      body: t("条带绿了，松开，弹起来", "The strip is green: let go and spring up", "Der Streifen ist grün: loslassen und hochfedern"),
      press: UP,
      until: (s) => s.ride.mode === "air",
    },
  ],
  judge(s) {
    if (s.events.some((e) => e.kind === "stumble")) {
      return s.n.up
        ? { step: 1, text: t("跳早了。等条带变绿再松开", "Too early. Let go when the strip is green", "Zu früh. Loslassen, wenn der Streifen grün ist") }
        : { step: 1, text: t("松晚了。条带一变绿就松开{low}", "Too late. Let go of {low} as soon as the strip turns green", "Zu spät. {low} loslassen, sobald der Streifen grün wird") };
    }
    if (crooked(s)) return { step: 1, text: t("落地时板歪了。空中别碰方向", "The board landed crooked. Do not steer in the air", "Schief gelandet. In der Luft nicht lenken") };
    if (s.n.up && !s.n.deep) return { step: 0, text: t("没蓄力。先按住{low}，再松开", "No spring in it. Hold {low} first, then let go", "Ohne Spannung. Erst {low} halten, dann loslassen") };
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
  at: { piste: "wide", s: 20, d: 0 },
  speed: 5.5,
  see: t("跳起来，转到一半就落地。板横着砸在雪上", "Up in the air, and only a quarter round. The board lands across", "In der Luft, und nur ein Viertel gedreht. Das Board landet quer"),
  about: t("跳转180：跳起来，空中按住一边，转够半圈就松手", "Ollie 180: jump, hold one side in the air, let go half round", "Ollie 180: springen, in der Luft eine Seite halten, nach halber Drehung los"),
  wrong: { step: 2, name: t("没转够", "Not round", "Nicht herum") },
  seconds: 4.4,
  without: (s) => (s.t > 0.7 && s.t < 1.4 ? { low: 1 } : s.keep(0)),
  lead: (s) => s.keep(0),
  wreck(s) {
    if (s.ride.jumped && s.ride.t > 0.45) s.ride.yaw += STEP * 6;
    if (s.t > 1.4 && s.events.some((e) => e.kind === "land")) s.ride.topple("back", "landing");
  },
  goes(s) {
    steady(s, 8);
    const { ride, n } = s;
    if (ride.stance.low > 0.9) n.low = (n.low ?? 0) + STEP;
    if (ride.jumped) {
      n.up = 1;
      n.turned = (n.turned ?? 0) + Math.abs(ride.yawRate) * STEP;
    }
  },
  cues: [
    {
      when: (s) => s.t > 0.8,
      name: t("蓄力", "Get low", "Tief gehen"),
      body: t("路宽没人，直着滑，先压低蓄力", "Wide and empty: go straight, get low first", "Breit und leer: geradeaus, erst tief gehen"),
      press: HOLD("low"),
      until: (s) => (s.n.low ?? 0) > 0.6,
    },
    {
      when: (s) => (s.n.low ?? 0) > 0.6,
      name: t("松开跳", "Let go", "Loslassen"),
      body: t("压够了，松开，弹起来", "Low enough: let go and spring up", "Tief genug: loslassen und hochfedern"),
      press: UP,
      until: (s) => s.ride.mode === "air",
    },
    {
      when: (s) => s.ride.jumped && s.ride.t > 0.04,
      name: t("转", "Turn", "Drehen"),
      body: t("在空中了，按住任意一边", "You are in the air: hold either side", "Du bist in der Luft: halte eine Seite"),
      press: HOLD("steer"),
      until: (s) => (s.n.turned ?? 0) > 2.5,
    },
    {
      when: (s) => (s.n.turned ?? 0) > 2.5,
      name: t("松手落地", "Let go", "Loslassen"),
      body: t("快半圈了，松开方向，板自己会摆正", "Almost half round: stop steering, the board lines up", "Fast halb herum: nicht mehr lenken, das Board richtet sich aus"),
      press: FREE,
    },
  ],
  judge(s) {
    if (s.rode.has("half")) return "good";
    const landed = s.n.up && s.ride.mode === "ride";
    if (landed) {
      return (s.n.turned ?? 0) < 1
        ? { step: 2, text: t("只跳没转。一离开雪就按住一边", "A jump without a turn. Hold one side as soon as you are off the snow", "Sprung ohne Drehung. Halte eine Seite, sobald du abhebst") }
        : { step: 3, text: t("没转正。转够半圈就松手", "Not lined up. Let go once you are half round", "Nicht ausgerichtet. Lass nach der halben Drehung los") };
    }
    return s.since > 7 ? { step: 0, text: t("直着滑，按住{low}再松开，才跳得起来", "Go straight, hold {low} and let go: that is the jump", "Geradeaus, {low} halten und loslassen: So springst du") } : null;
  },
  take: {
    when: t("豚跳和反脚都稳了，路宽没人", "Ollies and switch are steady, the run wide and empty", "Ollies und Switch sitzen, die Piste ist breit und leer"),
    then: t("起跳前先转头和肩，板跟着转半圈，落地放平、屈膝", "Head and shoulders lead, the board follows. Land flat, knees soft", "Kopf und Schultern führen, das Board folgt. Flach landen, Knie weich"),
  },
};

export const SITUATIONS: Record<Skill, Situation> = {
  ...{ slip, slipToe, leaf, leafToe, traverse, drift },
  ...{ turn, shape, ice, switch: other, carve },
  ...{ fall, rise, lift },
  ...{ "carve-link": carveLink, ollie, "hop-half": hopHalf },
};
