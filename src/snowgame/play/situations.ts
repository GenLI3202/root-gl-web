/**
 * The thirteen moves, each where one needs it: what one meets on the slope, how it goes without
 * the move, and what the body does, in the words of the course's own lessons.
 */
import { Body } from "../body/present";
import type { Skill } from "../sim/skills";
import { STEP } from "../sim/tuning";
import { CHAIR } from "./chair";
import type { Situation, Stage } from "./encounter";
import type { Text } from "./tips";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

const UPRIGHT = t("板没横住。飘的时候要一直按住", "Keep the board across the slope. Hold all through the drift", "Halte das Board quer. Lass beim Pendeln nicht los");

const PASSED = t("绕过去了，但没停下。看到人，就先停", "Round them, but you did not stop. See people: stop first", "Vorbei, aber nicht angehalten. Siehst du Leute: erst anhalten");
const ROUND = t("转弯也能停。这回练的是直接刹住", "Turning stops you too. This time, brake where you are", "Auch eine Kurve hält dich an. Diesmal direkt bremsen");
/** Whether the brake itself has been used */
function braked(s: Stage): void {
  if (s.own && s.controls.crouch > 0.6) s.n.braked = 1;
}

/** A short steep stretch, and people standing below it */
const slip: Situation = {
  at: { piste: "wide", s: 92, d: 2 },
  speed: 4,
  see: t("坡突然变陡，下面站着人。停不下来，就冲过去了", "It gets steeper, with people below. You cannot stop", "Es wird steiler, unten stehen Leute. Du kannst nicht bremsen"),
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
      body: t("板横过来，慢慢勾脚尖，往下坐一点", "Board across. Slowly lift your toes and sink a little", "Board quer, Zehen langsam hoch, etwas tiefer gehen"),
      press: { key: "slip", how: "hold" },
    },
  ],
  judge(s) {
    if (s.near < 2.4) return t("停晚了。一看到人，就把板横过来", "Too late. Turn the board across as soon as you see them", "Zu spät. Board quer, sobald du sie siehst");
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
  at: { piste: "wide", s: 58, d: 6 },
  speed: 5.5,
  see: t("越滑越靠边。再不转弯，就进树林了", "You are heading for the trees. Time to turn", "Der Pistenrand kommt näher. Gleich bist du im Wald"),
  seconds: 5.4,
  without: (s) => s.keep(-58),
  wreck(s) {
    if (s.past > 0.5) s.ride.topple("front", "edge");
  },
  lead: (s) => s.keep(-56),
  cues: [
    {
      when: (s) => s.past > -9,
      body: t("先看山上没人。放平，重心移到前脚", "Check uphill. Go flat and move onto your front foot", "Schau bergauf. Flach stellen, Gewicht auf den vorderen Fuß"),
      press: null,
    },
    {
      when: (s) => s.round > -14,
      body: t("板头朝正下方了：先勾前脚尖，再坐到后刃", "Nose straight downhill: front toes up first, then sit onto the heel edge", "Nose gerade talwärts: vorn die Zehen hoch, dann auf die Fersenkante setzen"),
      press: { key: "heel", how: "hold" },
    },
  ],
  judge(s) {
    if (s.ride.mode === "fall") return t("换早了，山下那条刃卡住了。等板头朝正下方", "Too early: the downhill edge caught. Wait until the nose points straight down", "Zu früh, du hast verkantet. Warte, bis die Nose gerade talwärts zeigt");
    if (s.past > 1.4) return t("出雪道了。早一点放平，让板头朝下", "Off the run. Go flat sooner and let the nose come down", "Neben der Piste. Früher flach stellen und die Nose sinken lassen");
    if (s.since > 5 && Math.abs(s.round) < 20) return t("直滑太久了。板头一朝下，就勾脚尖", "Straight for too long. Toes up as soon as the nose points down", "Zu lange geradeaus. Zehen hoch, sobald die Nose talwärts zeigt");
    return s.round > 48 ? "good" : null;
  },
  take: {
    when: t("斜着滑，雪道边越来越近", "You are heading for the edge of the run", "Du fährst auf den Pistenrand zu"),
    then: t("先看山上，放平，等板头过了滚落线再换刃", "Check uphill, go flat, change edges once the nose has passed the fall line", "Bergauf schauen, flach stellen, erst nach der Falllinie umkanten"),
  },
};

/** Freshly groomed, wide, nobody there */
const carve: Situation = {
  at: { piste: "wide", s: 14, d: -5 },
  speed: 7,
  see: t("雪道刚压过，又宽又空。板尾一甩，只留下宽印子", "Freshly groomed. The tail skids out and leaves a wide track", "Frisch präpariert. Das Tail bricht aus und zieht eine breite Spur"),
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
      body: t("用脚踝和膝盖把板立起来，别拧它", "Tip the board up with ankles and knees, never twist it", "Mit Sprunggelenken und Knien aufkanten, das Board nicht drehen"),
      press: { key: "carve", how: "tap" },
    },
    {
      when: (s) => s.ride.carving > 0,
      body: t("两脚一样重，站稳，板自己会转弯", "Weight evenly on both feet. Let the board turn", "Beide Füße gleich belasten. Lass das Board die Kurve fahren"),
      press: { key: "heel", how: "hold" },
    },
    {
      when: (s) => (s.n.heel ?? 0) > 0.5,
      body: t("板没横着蹭，就可以提前换：倒向另一条刃", "Not skidding? Then change early: tip onto the other edge", "Kein Driften? Dann früh umkanten: auf die andere Kante kippen"),
      press: { key: "toe", how: "hold" },
    },
  ],
  judge(s) {
    if (s.past > 2) return t("出雪道了。板没横着蹭时，早点换刃", "Off the run. When you are not skidding, change edges sooner", "Neben der Piste. Wenn du nicht driftest, kante früher um");
    if (s.since > 5 && s.ride.carving === 0) return t("还在搓雪。先把板立起来", "Still skidding. Tip the board up first", "Du driftest noch. Kante das Board zuerst auf");
    if (s.since > 12) return t("两边都要倒一次", "Once onto each edge", "Einmal auf jede Kante");
    return (s.n.heel ?? 0) > 0.45 && (s.n.toe ?? 0) > 0.6 ? "good" : null;
  },
  take: {
    when: t("雪道又宽又缓，刚压过，没有人", "A wide, gentle, freshly groomed run with nobody on it", "Breite, sanfte, frisch präparierte Piste ohne Leute"),
    then: t("只倒不拧。回头看，留下的是一条细线", "Tip, never twist. Look back: one thin line", "Kippen, nicht drehen. Schau zurück: eine dünne Linie"),
  },
};

/** Facing uphill on the toe edge, with somebody standing below whom one does not see */
const slipToe: Situation = {
  at: { piste: "wide", s: 96, d: 0 },
  speed: 0,
  leaf: "always",
  see: t("面朝山上，看不见身后。一弯腰，就刹不住了", "Facing uphill you bend at the waist, and the toe edge slips", "Blick zum Berg. Du beugst dich vor, und die Zehenkante verliert den Halt"),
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
      when: (s) => s.s > 100,
      body: t("先回头看一眼山下和两边", "First look back, down the hill and to both sides", "Erst zurückschauen, talwärts und zu beiden Seiten"),
      press: null,
    },
    {
      when: (s) => s.s > 101,
      body: t("膝盖往山上压，脚跟抬高，别弯腰", "Knees toward the hill, heels up, no bending at the waist", "Knie zum Berg drücken, Fersen hoch, nicht in der Hüfte knicken"),
      press: { key: "slip", how: "hold" },
    },
  ],
  judge(s) {
    if (s.near < 2.4) return t("刹晚了。早点压膝盖，抬脚跟", "Too late. Press your knees uphill and lift your heels sooner", "Zu spät. Drück die Knie früher zum Berg und heb die Fersen");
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
  at: { piste: "trees", s: 92, d: 0 },
  speed: 0,
  leaf: "held",
  see: t("窄道上站着人。直着往下滑，就撞上了", "People ahead on a narrow run. You slide straight into them", "Auf dem schmalen Weg stehen Leute. Du rutschst direkt auf sie zu"),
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
      body: t("板一直横着，只用后刃", "Keep the board across, on the heel edge only", "Das Board bleibt quer, nur auf der Fersenkante"),
      press: { key: "leaf", how: "hold" },
    },
    {
      when: (s) => s.s > 97,
      body: t("看向空的那边，重心移到那只脚上", "Look to the free side and move onto that foot", "Zur freien Seite schauen, Gewicht auf diesen Fuß"),
      press: { key: "heel", how: "hold" },
    },
    {
      when: (s) => s.s > 109.5,
      body: t("过去了。重心回中间，两脚勾脚尖，停稳", "Past them. Weight back to the middle, toes up on both feet, stop", "Vorbei. Gewicht zur Mitte, beide Zehen hoch, anhalten"),
      press: { key: "slip", how: "hold" },
    },
  ],
  judge(s) {
    const lets = !s.ride.leafing && s.controls.crouch < 0.3 && s.ride.speed > 1;
    if (lets && s.s < 109) return UPRIGHT;
    if (s.near < 1.3) return t("撞上了。早一点看向空的那边", "You ran into them. Look to the free side sooner", "Zusammengestoßen. Früher zur freien Seite schauen");
    if (s.past > 1.6) return t("飘出雪道了。两脚一起勾脚尖，先停稳", "Off the run. Toes up on both feet and stop first", "Neben der Piste. Beide Zehen hoch, erst anhalten");
    if (s.s > 122) return t("过去以后要停稳，再换方向", "Once past them, stop before you change direction", "Wenn du vorbei bist, erst anhalten, dann die Richtung wechseln");
    return s.s > 108.5 && s.ride.speed < 0.5 ? "good" : null;
  },
  take: {
    when: t("不敢转弯，前面又有人", "Someone ahead, and you are not ready to turn", "Vor dir ist jemand, und du fährst noch keine Kurven"),
    then: t("板横着，看向空处，重心移到那只脚。停稳再换边", "Board across, look at the gap, weight onto that foot. Stop before you change sides", "Board quer, zur Lücke schauen, Gewicht auf diesen Fuß. Anhalten, dann wechseln"),
  },
};

/** The same on the other edge: over onto the toes, and aside, with one's back to the valley */
const leafToe: Situation = {
  at: { piste: "wide", s: 26, d: 0 },
  speed: 0,
  leaf: "held",
  see: t("想往旁边挪。肩膀一甩，板就冲着山下去了", "You swing your shoulders to move aside. The board shoots downhill", "Du reißt die Schultern herum. Das Board schießt talwärts"),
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
      body: t("板横着，先慢慢往下滑", "Keep the board across and slide down slowly", "Halte das Board quer und rutsch langsam ab"),
      press: { key: "leaf", how: "hold" },
    },
    {
      when: (s) => s.ride.leafing,
      body: t("转过来面朝山上：小腿压鞋舌，髋往前送", "Now facing uphill: shins into the boot tongues, hips forward", "Jetzt Blick zum Berg: Schienbeine an die Schuhzungen, Hüfte vor"),
      press: { key: "turn", how: "tap" },
    },
    {
      when: (s) => s.ride.toes && s.since > 1,
      body: t("转头看去路，髋和膝移到那只脚上方", "Look where you want to go. Hips and knees over that foot", "Schau, wohin du willst. Hüfte und Knie über diesen Fuß"),
      press: { key: "toe", how: "hold" },
    },
  ],
  judge(s) {
    if (!s.ride.leafing) return UPRIGHT;
    if (s.near < 1.5) return t("撞上了。早一点回头看", "You ran into them. Look over your shoulder sooner", "Zusammengestoßen. Früher über die Schulter schauen");
    if (s.s < 55) return null;
    return s.ride.toes ? "good" : t("还在后刃上。这次要用前刃飘", "Still on the heel edge. Use the toe edge for this one", "Noch auf der Fersenkante. Diesmal auf der Zehenkante pendeln");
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
  seconds: 5.4,
  // Stops at last, far below
  without: (s) => (s.s > 46 ? { crouch: 1 } : {}),
  cues: [
    {
      when: (s) => s.t > 0.7,
      body: t("先看山上没人，再盯住对面，刃多立一点", "Check uphill, then look across to the lift. A little more edge", "Schau erst bergauf, dann zum Lift. Etwas mehr Kante"),
      press: { key: "right", how: "hold" },
    },
  ],
  judge(s) {
    if (s.d > 8.5) return "good";
    if (s.s > 52) return t("一路往下掉了。刃多立一点，眼睛看对面", "You slipped down on the way. More edge, eyes on the far side", "Dabei abgerutscht. Mehr Kante, Blick zur anderen Seite");
    if (s.since > 9) return t("半路停了。板头比板尾低一点，看着对面", "Stopped half way. Nose a little below the tail, eyes across", "Auf halbem Weg gestoppt. Nose etwas tiefer als das Tail, Blick hinüber");
    return null;
  },
  take: {
    when: t("要去雪道另一边", "You want to get to the other side", "Du willst auf die andere Seite"),
    then: t("先看山上有没有人，再盯着对面，横着滑过去", "Check uphill, then look across and glide to the other side", "Erst bergauf schauen, dann drüben anpeilen und hinübergleiten"),
  },
};

/** It gets steeper: only a finished turn takes the speed out */
const shape: Situation = {
  at: { piste: "wide", s: 122, d: -2 },
  speed: 6.5,
  see: t("坡变陡了。弯没转完就换，一个比一个快，收不住", "It gets steeper. Change before the turn is done and each one is faster", "Es wird steiler. Zu früh gewechselt, und jede Kurve wird schneller"),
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
      body: t("蹲低，看向弯里，让弯自己画圆", "Get low, look into the turn, let it draw itself round", "Tief gehen, in die Kurve schauen, sie rund werden lassen"),
      press: { key: "heel", how: "hold" },
    },
    {
      when: (s) => s.round > 60,
      body: t("板快横过来了。站高一点，放平", "Almost across the slope. Rise a little and go flat", "Fast quer zum Hang. Etwas aufrichten und flach stellen"),
      press: { key: "none", how: "free" },
    },
    {
      when: (s) => s.round < 14 && (s.n.most ?? 0) > 50,
      body: t("过了滚落线，压膝盖，转到板又横过来", "Past the fall line: press your knees and turn until you are across again", "Nach der Falllinie: Knie drücken und fahren, bis du wieder quer stehst"),
      press: { key: "toe", how: "hold" },
    },
  ],
  judge(s) {
    if (s.ride.mode === "fall") return t("板头还没朝下就换了。放平，等一等", "Changed before the nose was down. Go flat and wait", "Gewechselt, bevor die Nose unten war. Flach stellen und warten");
    if (s.since > 11) return t("两边各转一个弯，都转到头", "One turn to each side, both to the end", "Eine Kurve zu jeder Seite, beide zu Ende");
    if (s.round > -16) return null;
    if ((s.n.most ?? 0) < 50) return t("弯没转完。板快横过来时，再放平", "You cut the turn short. Go flat once the board is almost across", "Kurve zu früh beendet. Erst fast quer fahren, dann flach stellen");
    return s.round < -56 ? "good" : null;
  },
  take: {
    when: t("坡变陡，越滑越快", "It gets steeper and you get faster", "Es wird steiler, und du wirst schneller"),
    then: t("别急着换刃。把弯转到横着，速度就下来了", "Finish each turn right across the slope, and you slow down", "Fahr jede Kurve bis quer zum Hang, dann wirst du langsamer"),
  },
};

/** A shiny patch on the shady side */
const ice: Situation = {
  at: { piste: "wide", s: 24, d: 2 },
  speed: 0,
  leaf: "always",
  see: t("前面一片发灰发亮，是冰。一慌使劲刹，板就滑脱了", "Grey and shiny ahead: ice. Brake hard on it and the board shoots away", "Grau und glänzend voraus: Eis. Voll bremsen, und das Board rutscht weg"),
  seconds: 5.4,
  begin(s) {
    s.sheet = { from: 37, to: 45 };
  },
  without: (s) => (s.s > 39 ? { crouch: 1 } : {}),
  wreck(s) {
    if (s.s > 40) s.ride.topple("back", "edge");
  },
  cues: [
    {
      when: (s) => s.s > 34.5,
      body: t("蹲低，立刃角度不变，别转弯，让它滑", "Stay low, keep the same edge angle, no turning. Let it slide", "Bleib tief, halte den Kantwinkel, nicht drehen. Lass es rutschen"),
      press: null,
    },
    {
      when: (s) => s.s > 45.6,
      body: t("过了冰面：膝盖弯着，慢慢勾脚尖", "Off the ice. Knees bent, slowly lift your toes", "Vom Eis runter. Knie gebeugt lassen, Zehen langsam hoch"),
      press: { key: "slip", how: "hold" },
    },
  ],
  judge(s) {
    const on = s.s > 37 && s.s < 45;
    if (on && (s.controls.crouch > 0.3 || Math.abs(s.controls.steer) > 0.3)) {
      s.ride.topple("back", "edge");
      return t("冰上别猛刹，别转弯。滑过去再刹", "No hard braking and no turning on ice. Brake once you are across", "Auf Eis nicht stark bremsen und nicht drehen. Erst danach bremsen");
    }
    if (s.s > 60) return t("过了冰面就可以刹了", "Past the ice you can brake", "Nach dem Eis kannst du bremsen");
    return s.s > 45 && s.ride.speed < 0.4 ? "good" : null;
  },
  take: {
    when: t("前面的雪发灰发亮", "The snow ahead is grey and shiny", "Der Schnee voraus ist grau und glänzt"),
    then: t("提前减速，冰上保持原来的刃，过了再刹", "Slow down first, keep the same edge angle, brake after the ice", "Vorher Tempo rausnehmen, Kantwinkel halten, erst danach bremsen"),
  },
};

/** The other foot in front, all of a sudden */
const other: Situation = {
  at: { piste: "wide", s: 30, d: 0 },
  speed: 5.5,
  see: t("转过了头，板尾朝前。一慌就甩肩膀，摔了", "Spun too far, now the tail leads. Panic, fling the shoulders, fall", "Zu weit gedreht, jetzt führt das Tail. Panik, Schultern geschleudert, Sturz"),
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
      body: t("现在后脚带路：重心移过去，看向要去的方向", "Your back foot leads now. Move onto it and look where you are going", "Dein hinterer Fuß führt jetzt. Belaste ihn und schau in Fahrtrichtung"),
      press: { key: "switch", how: "tap" },
    },
    {
      when: (s) => (s.n.on ?? 0) > 0.8,
      body: t("过了滚落线，带路的脚先勾脚尖，再坐下去", "Past the fall line, the leading foot lifts its toes first, then sit", "Nach der Falllinie hebt der führende Fuß zuerst die Zehen, dann setzen"),
      press: { key: "toe", how: "hold" },
    },
    {
      when: (s) => (s.n.far ?? 0) > 48,
      body: t("放平，等板顺着山下直滑", "Go flat and wait until the board runs straight downhill", "Stell das Board flach und warte, bis es gerade bergab läuft"),
      press: { key: "none", how: "free" },
    },
    {
      when: (s) => s.round > -14 && (s.n.far ?? 0) > 40,
      body: t("另一边：前膝先压，髋跟着往前送", "The other side: front knee first, the hips follow", "Andere Seite: erst das vordere Knie, die Hüfte folgt"),
      press: { key: "heel", how: "hold" },
    },
  ],
  judge(s) {
    if (s.ride.mode === "fall") return t("换早了。放平，等板直着滑再换", "Too early. Go flat and wait until the board runs straight", "Zu früh. Flach stellen und warten, bis das Board gerade läuft");
    if (s.since > 4 && !s.ride.switched) return t("还是原来那只脚在前", "Still the old foot in front", "Noch der alte Fuß vorn");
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
      body: t("蹲低，握拳收在胸前，下巴贴住胸口", "Get low, fists to the chest, chin in", "Tief gehen, Fäuste vor die Brust, Kinn anziehen"),
      press: { key: "help", how: "tap" },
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
      when: (s) => s.t > 0.25,
      body: t("先看山上：现在没人下来，可以起身", "Look uphill first. Nobody coming: up you get", "Schau erst bergauf. Niemand kommt: Jetzt aufstehen"),
      press: null,
    },
    {
      when: (s) => s.t > 0.3,
      body: t("板横好，后刃磕进雪里，握拳一撑", "Board across, dig the heel edge in, push up with one fist", "Board quer, Fersenkante eingraben, mit der Faust abdrücken"),
      press: { key: "help", how: "often" },
    },
  ],
  judge(s) {
    if (s.ride.mode === "ride" || s.events.some((e) => e.kind === "up")) return "good";
    const [one] = s.people;
    if (s.near > 5.5 || !one) return null;
    one.ride.topple("front", "edge");
    return t("坐太久，上面有人下来了。没人的时候连按，起身", "Too long: somebody has come. While it is clear, tap again and again", "Zu lange, jetzt kommt jemand. Solange frei ist, mehrmals drücken");
  },
  take: {
    when: t("摔在雪道中间", "Down in the middle of the piste", "Mitten auf der Piste gestürzt"),
    then: t("先看山上，没人过来就起身，到雪道边再歇", "Look uphill. When it is clear get up, and rest at the side", "Schau bergauf. Wenn frei ist, steh auf und ruh dich am Rand aus"),
  },
};

/** Seconds before the chair touches one in which sitting down is right: more than on the way up */
const NEAR = 0.85;

/** The chair comes from behind; at the top one glides straight off */
const lift: Situation = {
  at: { piste: "home", s: 72, d: 6 },
  right: true,
  speed: 0,
  see: t("椅子从身后来，碰到腿了还站着，就被带倒了", "The chair comes from behind. Still standing as it touches your legs? Over you go", "Der Sessel kommt von hinten. Wer noch steht, wenn er die Beine berührt, fällt um"),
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
      body: t("站稳，回头看椅子，手准备扶", "Stand still, look back at the chair, hand ready", "Ruhig stehen, zum Sessel zurückschauen, Hand bereit"),
      press: null,
    },
    {
      when: (s) => (s.chair?.t ?? 0) > CHAIR.sit - NEAR + 0.08,
      body: t("碰到腿了：坐下去，往里坐到底", "It touches your legs: sit down, right to the back", "Er berührt die Beine: hinsetzen, ganz nach hinten"),
      press: { key: "slip", how: "tap" },
    },
    {
      when: (s) => s.n.top === 1 && (s.chair?.t ?? 0) > CHAIR.stand - 0.7,
      body: t("板碰到雪，后脚踩上板，站起来直着滑", "Board on the snow, back foot onto it, stand up and glide straight", "Board im Schnee, hinteren Fuß darauf, aufstehen und geradeaus gleiten"),
      press: null,
    },
  ],
  judge(s) {
    const { n, chair } = s;
    if (n.missed) return t("晚了。椅子碰到腿就坐下", "Too late. Sit down as the chair touches your legs", "Zu spät. Setzen, sobald der Sessel die Beine berührt");
    if (n.early && !n.sat) return t("早了，椅子还没到", "Too early, the chair is not there yet", "Zu früh, der Sessel ist noch nicht da");
    if (n.moved) return t("下车时别转弯、别刹车，直着滑远再停", "Glide straight off. No turning or braking until you are clear", "Fahr geradeaus raus. Erst weiter weg lenken oder bremsen");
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
