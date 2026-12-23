/** What the training grounds say, step by step, in the words of the course. */
import type { Lang } from "./words";
import type { Skill } from "../sim/skills";

export type Text = Record<Lang, string>;
/** A key drawn beside a step; `edge` keys are named for the edge they press */
export type Cap =
  | "A" | "D" | "W" | "S" | "left" | "right"
  | "Q" | "E" | "F" | "C" | "X" | "space" | "none";

export interface StepText {
  id: string;
  /** What to do; `{tap}` and `{hold}` stand for doing so with the first key */
  say: Text;
  caps: Cap[];
  /** What each of these keys does to the body, in the same order */
  does: Text[];
  /** How often it has to be done */
  reps: number;
  /** The key that eases the edge one stands on, where the first key is another one */
  own?: "A" | "D";
}

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

export const STEPS: Record<Skill, StepText[]> = {
  slip: [
    {
      id: "ease",
      say: t("{tap}，后刃松一点，慢慢往下滑", "{tap}: ease the heel edge and slip down slowly", "{tap}: Fersenkante etwas lösen und langsam rutschen"),
      caps: ["D"],
      does: [t("放松后刃", "ease the edge", "Kante lösen")],
      reps: 1,
    },
    {
      id: "stop",
      say: t("滑到橙线跟前再停住", "Slip down and stop just before the orange line", "Hinunterrutschen und kurz vor der orangen Linie anhalten"),
      caps: ["D", "A"],
      does: [t("放松后刃", "ease the edge", "Kante lösen"), t("压住后刃", "press the edge", "Kante setzen")],
      reps: 3,
    },
  ],
  leaf: [
    {
      id: "left",
      say: t("后刃松一点，看向左边，重心就跟过去", "Ease the heel edge and look left: the weight follows the eyes", "Fersenkante lösen und nach links schauen: Das Gewicht folgt den Augen"),
      caps: ["D", "left"],
      does: [t("放松后刃", "ease the edge", "Kante lösen"), t("看左边", "look left", "links schauen")],
      reps: 1,
    },
    {
      id: "right",
      say: t("看向右边，像叶子一样荡回来", "Look right and drift back like a leaf", "Nach rechts schauen und wie ein Blatt zurückpendeln"),
      caps: ["right"],
      does: [t("看右边", "look right", "rechts schauen")],
      reps: 1,
    },
    {
      id: "both",
      say: t("先左后右，来两轮", "Left, then right, twice over", "Erst links, dann rechts, zweimal"),
      caps: ["left", "right"],
      does: [t("看左边", "look left", "links schauen"), t("看右边", "look right", "rechts schauen")],
      reps: 2,
    },
  ],
  turn: [
    {
      id: "toe",
      say: t("{hold}，标记到正中就松手：板底放平", "{hold} until the marker is in the middle, then let go: base flat", "{hold}, bis der Zeiger in der Mitte steht, dann loslassen: Board flach"),
      caps: ["D"],
      does: [t("往前刃", "toward the toe edge", "zur Zehenkante")],
      reps: 2,
    },
    {
      id: "heel",
      say: t("现在反过来：{hold}，标记到正中就松手", "The other way round: {hold} until the marker is in the middle, then let go", "Jetzt andersherum: {hold}, bis der Zeiger in der Mitte steht, dann loslassen"),
      caps: ["A"],
      does: [t("往后刃", "toward the heel edge", "zur Fersenkante")],
      reps: 2,
    },
    {
      id: "link",
      say: t("现在一只手就够：按住一边，转过去", "Now one hand does it all: hold one side and turn", "Jetzt macht es eine Hand: eine Seite halten und drehen"),
      caps: ["left", "right"],
      does: [t("左转", "turn left", "nach links"), t("右转", "turn right", "nach rechts")],
      reps: 4,
    },
  ],
  fall: [
    {
      id: "beats",
      say: t("往后摔：哪个亮就按哪个", "Falling backwards: press whatever lights up", "Nach hinten fallen: drücken, was aufleuchtet"),
      caps: ["S", "F", "W"],
      does: [t("蹲低", "get low", "tief gehen"), t("收拳", "close fists", "Fäuste ballen"), t("收下巴", "chin in", "Kinn zur Brust")],
      reps: 2,
    },
    {
      id: "save",
      say: t("到了雪道上，按一下就够：身子一歪就按", "Out on the piste one press is enough: the moment you tip over", "Auf der Piste reicht ein Druck: sobald du kippst"),
      caps: ["F"],
      does: [t("翻过去", "roll off", "abrollen")],
      reps: 2,
    },
  ],
  rise: [
    {
      id: "order",
      say: t("按顺序来，哪个亮就按哪个", "One after the other: press whatever lights up", "Der Reihe nach: drücken, was aufleuchtet"),
      caps: ["A", "S", "W"],
      does: [t("踩实后刃", "dig the heel edge in", "Fersenkante eingraben"), t("坐近板子", "sit close", "nah ans Brett"), t("站起来", "stand up", "aufstehen")],
      reps: 2,
    },
    {
      id: "quick",
      say: t("到了雪道上：躺着时连按，起得更快", "Out on the piste: keep pressing while you lie there and you are up sooner", "Auf der Piste: im Liegen mehrmals drücken, dann stehst du schneller"),
      caps: ["F"],
      does: [t("快点起来", "up you get", "schneller hoch")],
      reps: 1,
    },
  ],
  lift: [
    {
      id: "sit",
      say: t("椅子从身后来，碰到腿的那一刻坐下", "The chair comes from behind: sit as it touches your legs", "Der Sessel kommt von hinten: setzen, wenn er die Beine berührt"),
      caps: ["space"],
      does: [t("坐下", "sit down", "hinsetzen")],
      reps: 3,
    },
    {
      id: "off",
      say: t("下车：站直，看前面，什么都别按", "Getting off: stand up, look ahead, press nothing", "Aussteigen: aufstehen, nach vorn schauen, nichts drücken"),
      caps: ["none"],
      does: [t("手别动", "hands still", "Hände ruhig")],
      reps: 2,
    },
  ],
  slipToe: [
    {
      id: "ease",
      say: t("面朝山上。{tap}，前刃松一点，往身后滑", "Facing uphill. {tap}: ease the toe edge and slip down behind you", "Blick zum Berg. {tap}: Zehenkante etwas lösen und nach hinten rutschen"),
      caps: ["A"],
      does: [t("放松前刃", "ease the edge", "Kante lösen")],
      reps: 1,
    },
    {
      id: "stop",
      say: t("滑到橙线跟前，压膝盖停住", "Slip to just before the orange line, press the knees and stop", "Bis kurz vor die orange Linie rutschen, Knie drücken, anhalten"),
      caps: ["A", "D"],
      does: [t("放松前刃", "ease the edge", "Kante lösen"), t("压膝盖", "press the knees", "Knie drücken")],
      reps: 3,
    },
  ],
  leafToe: [
    {
      id: "left",
      say: t("前刃松一点，头转向左边", "Ease the toe edge and turn your head to the left", "Zehenkante lösen und den Kopf nach links drehen"),
      caps: ["A", "left"],
      does: [t("放松前刃", "ease the edge", "Kante lösen"), t("看左边", "look left", "links schauen")],
      reps: 1,
    },
    {
      id: "right",
      say: t("头转向右边，荡回来", "Turn your head to the right and drift back", "Kopf nach rechts drehen und zurückpendeln"),
      caps: ["right"],
      does: [t("看右边", "look right", "rechts schauen")],
      reps: 1,
      own: "A",
    },
    {
      id: "both",
      say: t("先左后右，来两轮", "Left, then right, twice over", "Erst links, dann rechts, zweimal"),
      caps: ["left", "right"],
      does: [t("看左边", "look left", "links schauen"), t("看右边", "look right", "rechts schauen")],
      reps: 2,
      own: "A",
    },
  ],
  traverse: [
    {
      id: "cross",
      say: t("标记放进黄框，看左边，横着穿过去；再看右边穿回来", "Marker into the yellow frame, look left and glide across; then look right and back again", "Zeiger in den gelben Rahmen, nach links schauen und hinübergleiten; dann nach rechts und zurück"),
      caps: ["A", "D", "left", "right"],
      does: [t("多一点刃", "more edge", "mehr Kante"), t("少一点刃", "less edge", "weniger Kante"), t("看左边", "look left", "links schauen"), t("看右边", "look right", "rechts schauen")],
      reps: 2,
      own: "D",
    },
    {
      id: "dip",
      say: t("{hold}，直到板头往下探，再用 A 拉回来", "{hold} until the nose dips downhill, then bring it back with A", "{hold}, bis die Nose talwärts sinkt, dann mit A zurückholen"),
      caps: ["D", "A"],
      does: [t("放平", "go flat", "flach stellen"), t("拉回来", "bring it back", "zurückholen")],
      reps: 3,
    },
  ],
  shape: [
    {
      id: "halt",
      say: t("按住一边别松手，一直转到停", "Hold one side and keep turning until you stop", "Eine Seite halten und drehen, bis du stehst"),
      caps: ["left", "right"],
      does: [t("左转", "turn left", "nach links"), t("右转", "turn right", "nach rechts")],
      reps: 2,
    },
    {
      id: "close",
      say: t("连着转。每个弯都走完：板头指到雪道边再松手", "Link the turns and finish each one: let go when the nose points at the side", "Kurven verbinden und jede beenden: erst loslassen, wenn die Nose zum Rand zeigt"),
      caps: ["left", "right"],
      does: [t("左转", "turn left", "nach links"), t("右转", "turn right", "nach rechts")],
      reps: 5,
    },
  ],
  ice: [
    {
      id: "quiet",
      say: t("{tap}，慢慢往下滑。发亮的那片是冰", "{tap} and slip down slowly. The shiny patch is ice", "{tap} und langsam rutschen. Der glänzende Fleck ist Eis"),
      caps: ["D", "A"],
      does: [t("放松后刃", "ease the edge", "Kante lösen"), t("压住后刃", "press the edge", "Kante setzen")],
      reps: 3,
    },
  ],
  carve: [
    {
      id: "rail",
      say: t("先松手，让板子自己滑起来", "Hands off: let the board run by itself", "Hände weg: Das Board fährt von selbst los"),
      caps: ["C", "left", "right"],
      does: [t("立起来", "onto the edge", "auf die Kante"), t("往左倒", "tip left", "nach links kippen"), t("往右倒", "tip right", "nach rechts kippen")],
      reps: 2,
    },
    {
      id: "line",
      say: t("早换刃：不等板头朝下，直接倒向另一边", "Change early: do not wait for the fall line, tip straight over to the other side", "Früh umkanten: nicht auf die Falllinie warten, gleich zur anderen Seite kippen"),
      caps: ["C", "left", "right"],
      does: [t("立起来", "onto the edge", "auf die Kante"), t("往左倒", "tip left", "nach links kippen"), t("往右倒", "tip right", "nach rechts kippen")],
      reps: 3,
    },
  ],
  switch: [
    {
      id: "swap",
      say: t("先松手，板头自己会朝下；X 亮了就按", "Hands off, the nose comes down by itself; press X when it lights up", "Hände weg, die Nose kommt von selbst herunter; X drücken, wenn es leuchtet"),
      caps: ["X"],
      does: [t("换只脚在前", "other foot first", "anderer Fuß vorn")],
      reps: 2,
    },
    {
      id: "other",
      say: t("就这么反着，连转四个弯", "Stay that way round and link four turns", "So herum bleiben und vier Kurven verbinden"),
      caps: ["left", "right"],
      does: [t("左转", "turn left", "nach links"), t("右转", "turn right", "nach rechts")],
      reps: 4,
    },
  ],
};

/** What to do right now, while a step is under way */
export const LIVE = {
  back: t("太平了。{tapB}，压回去", "Too flat. {tapB}, back onto the edge", "Zu flach. {tapB}, zurück auf die Kante"),
  hold: t("就是现在，{holdB}，停住", "Now {holdB} and stop", "Jetzt {holdB} und anhalten"),
  firm: t("在往下掉。{holdB}，标记进黄框", "You are slipping. {holdB}: marker into the frame", "Du rutschst ab. {holdB}: Zeiger in den Rahmen"),
  loose: t("刃立太多，走不动。{tap}", "Too much edge, you are stuck. {tap}", "Zu viel Kante, es geht nicht weiter. {tap}"),
  far: t("对，看着对面", "That is it, eyes on the far side", "Genau, Blick zur anderen Seite"),
  pull: t("拉回来，{holdB}", "Bring it back: {holdB}", "Zurückholen: {holdB}"),
  still: t("冰上什么都别做，让它滑", "On the ice do nothing, let it slide", "Auf dem Eis nichts tun, rutschen lassen"),
  more: t("还没走完，继续按", "Not finished yet, keep holding", "Noch nicht fertig, weiter halten"),
  tip: t("按 C，只倒，不拧", "Press C: tip the board, never twist it", "C drücken: kippen, nicht drehen"),
  lean: t("按住一边，让板自己画弯", "Hold one side and let the board draw the bend", "Eine Seite halten, das Board zieht die Kurve"),
  over: t("直接倒向另一边", "Straight over to the other side", "Gleich zur anderen Seite"),
  swap: t("就是现在，按 X", "Now press X", "Jetzt X drücken"),
  level: t("等板头朝山下", "Wait for the nose to point downhill", "Warten, bis die Nose talwärts zeigt"),
  wait: t("手松开，等板头自己转向山下", "Hands off: the nose turns downhill by itself", "Loslassen: Die Nose dreht von selbst nach unten"),
  now: t("就是现在，{hold}", "Now {hold}", "Jetzt {hold}"),
  round: t("对，保持住", "That is it, keep it like that", "Genau, so halten"),
  free: t("松手，等板头朝山下", "Let go and wait for the nose to point downhill", "Loslassen und warten, bis die Nose nach unten zeigt"),
  other: t("现在按另一边", "Now press the other side", "Jetzt die andere Seite drücken"),
} as const satisfies Record<string, Text>;
export type Live = keyof typeof LIVE;

const LEFT = t("左拇指", "left thumb", "linker Daumen");
const RIGHT = t("右拇指", "right thumb", "rechter Daumen");
const same = (sign: string): Text => t(sign, sign, sign);

/** The same keys for two thumbs: the left one tips and bends, the right one turns the eyes */
export const THUMBS: Record<Cap, { sign: Text; thumb?: Text }> = {
  A: { sign: same("←"), thumb: LEFT },
  D: { sign: same("→"), thumb: LEFT },
  W: { sign: same("↑"), thumb: LEFT },
  S: { sign: same("↓"), thumb: LEFT },
  left: { sign: same("←"), thumb: RIGHT },
  right: { sign: same("→"), thumb: RIGHT },
  Q: { sign: t("飘着走", "Drift", "Pendeln") },
  E: { sign: t("换刃", "Edge", "Kante") },
  F: { sign: t("翻滚", "Roll", "Abrollen") },
  C: { sign: t("刻滑", "Carve", "Carven") },
  X: { sign: t("反脚", "Switch", "Switch") },
  space: { sign: t("点一下", "tap", "tippen") },
  none: { sign: t("不按", "nothing", "nichts") },
};

/** How one says to tap or hold a key that tips the board, with keys and with the left thumb */
export const PRESS: Record<"tap" | "hold", Record<"keys" | "thumbs", Record<"A" | "D", Text>>> = {
  tap: {
    keys: {
      A: t("点按几下 A", "Tap A a few times", "A ein paarmal antippen"),
      D: t("点按几下 D", "Tap D a few times", "D ein paarmal antippen"),
    },
    thumbs: {
      A: t("左拇指往左轻推几下", "Nudge your left thumb to the left", "Linken Daumen kurz nach links schieben"),
      D: t("左拇指往右轻推几下", "Nudge your left thumb to the right", "Linken Daumen kurz nach rechts schieben"),
    },
  },
  hold: {
    keys: {
      A: t("按住 A", "hold A", "A halten"),
      D: t("按住 D", "hold D", "D halten"),
    },
    thumbs: {
      A: t("左拇指往左推住", "hold your left thumb to the left", "linken Daumen links halten"),
      D: t("左拇指往右推住", "hold your left thumb to the right", "linken Daumen rechts halten"),
    },
  },
};

/** Said when a move has been learned: how it is used out on the piste */
export const USE: Record<Skill | "drift", Text> = {
  slip: t("按住{slip}停下", "Hold {slip} to stop", "{slip} halten: stehen"),
  leaf: t("按住{leaf}再按左右，荡着走", "Hold {leaf} and steer to drift", "{leaf} halten und lenken: pendeln"),
  /** The leaf of somebody who does nothing but drift as yet */
  drift: t("现在荡得更远", "You drift further now", "Du pendelst jetzt weiter"),
  turn: t("{turn}亮了就按", "Press {turn} as it lights up", "{turn} drücken, wenn es leuchtet"),
  fall: t("摔的时候{fall}会亮，按它", "{fall} lights up as you fall: press it", "{fall} leuchtet beim Sturz: drücken"),
  rise: t("躺着连按{rise}", "Lying down, keep pressing {rise}", "Im Liegen {rise} mehrmals drücken"),
  lift: t("圆圈变绿时{press}；下车时松手", "Ring turns green: {press}. Getting off: let go", "Ring grün: {press}. Beim Aussteigen loslassen"),
  slipToe: t("前刃上刹车更稳", "Braking on the toe edge holds better", "Bremsen auf der Zehenkante hält besser"),
  leafToe: t("飘的时候按{turn}，换到前刃", "While drifting, {turn} takes you onto the toe edge", "Beim Pendeln wechselt {turn} auf die Zehenkante"),
  traverse: t("横着走，速度留得住", "Going across you keep your speed", "Quer behältst du dein Tempo"),
  shape: t("弯走圆了，换刃多一枚金币", "Finish the turn round: one more coin", "Runde Kurve beendet: eine Münze mehr"),
  ice: t("冰面不那么滑了", "Ice is less slippery now", "Eis ist jetzt weniger glatt"),
  carve: t("到雪道上：转五个漂亮弯，{carve}亮了就按", "Out on the piste: after five clean turns {carve} lights up, press it", "Auf der Piste: Nach fünf sauberen Schwüngen leuchtet {carve}, dann drücken"),
  switch: t("{switch}换脚，反着滑金币翻倍", "{switch} swaps feet: coins ×2 that way round", "{switch} wechselt den Fuß: so herum Münzen ×2"),
};

/** What went wrong, and what to do about it, as the lessons put it */
export const FIXES = {
  caught: t("板头还没朝下，山下那条刃咬住了雪。先放平，等一等", "The nose was not down yet, so the downhill edge caught. Go flat and wait", "Die Nose war noch nicht unten, die Talkante hat gegriffen. Erst flach, dann warten"),
  straight: t("直冲太久，板子会抖，再久就反刃。早点按另一边", "Straight for too long: the board shakes and then catches. Press the other side sooner", "Zu lange geradeaus: Das Board flattert und verkantet. Früher die andere Seite drücken"),
  flat: t("刃放得太平了。留一点后刃在雪里", "The edge went too flat. Keep a little of it in the snow", "Die Kante war zu flach. Etwas davon muss im Schnee bleiben"),
  over: t("过线了。早一点压刃", "Past the line. Press the edge earlier", "Über die Linie. Kante früher setzen"),
  early: t("早了一点，等它亮起来", "A little early: wait until it lights up", "Etwas zu früh: warte, bis es aufleuchtet"),
  late: t("晚了一点，再来一次", "A little late: once more", "Etwas zu spät: noch einmal"),
  order: t("顺序反了。先踩实后刃，再坐近，最后站起来", "Wrong order: heel edge first, then sit close, then stand", "Falsche Reihenfolge: erst die Fersenkante, dann nah ans Brett, dann aufstehen"),
  alone: t("这次是自己慢慢起来的。躺着时按那个键，起得更快", "You got up by yourself, slowly. Press the key while you lie there", "Du bist langsam von selbst aufgestanden. Drück die Taste, solange du liegst"),
  drop: t("一边走一边往下掉。刃再立一点", "You slipped down on the way. A little more edge", "Du bist dabei abgerutscht. Etwas mehr Kante"),
  changed: t("这次不换刃，用原来那条拉回来", "No edge change this time: come back on the same edge", "Diesmal kein Kantenwechsel: auf derselben Kante zurück"),
  deep: t("探过头了。早一点拉回来", "Dipped too far. Bring it back sooner", "Zu weit gesenkt. Früher zurückholen"),
  icy: t("冰上加刃，板会一下滑脱。保持原样，过去了再刹", "More edge on ice and the board shoots away. Keep still and brake after it", "Mehr Kante auf Eis, und das Board rutscht weg. Ruhig bleiben, danach bremsen"),
  shallow: t("再多探一点，板头往山下去", "Dip a little further: the nose goes downhill", "Etwas weiter senken: Die Nose geht talwärts"),
  wide: t("出雪道了。早一点倒向另一边", "Off the piste. Tip over to the other side sooner", "Neben der Piste. Früher zur anderen Seite kippen"),
  open: t("弯没走完就换了，会越滑越快", "Changed before the turn was finished: you only get faster", "Zu früh gewechselt: So wirst du nur schneller"),
  bent: t("板还斜着。先放平，再换脚", "The board is still turned. Go flat first, then swap", "Das Board steht noch schräg. Erst flach, dann wechseln"),
  moved: t("手和脚都别动，让板自己滑出去", "Keep hands and feet still and let the board glide", "Hände und Füße ruhig, lass das Brett gleiten"),
} as const satisfies Record<string, Text>;
export type Fix = keyof typeof FIXES;

export const PRAISE: Text = t("对了", "That is it", "Genau so");
