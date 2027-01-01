/** Tension Board 2, mirror layout, 12 by 12 ft */
import { go, lit, mirrored, t } from "./say";
import { FREE } from "./types";
import type { Beta, Problem, Source } from "./types";

const READ = "2026-12-31";
const [START, HAND, FOOT, FINISH] = [lit("start"), lit("hand"), lit("foot"), lit("finish")];
/* two holds nearer to each other than a hand is wide */

const VERSION = "Tension Board 2, mirror, 12 × 12 ft";
/** one long film climbs a problem of every grade, the lit board from the front */
const FILM = "https://www.youtube.com/watch?v=IWB_Rb4TWkk";
const READ_AGAIN = "2027-01-01";
const film = (at: number): Source => ({ url: `${FILM}&t=${at}s`, shows: "every lit hold, from the front, with name and grade", read: READ_AGAIN });
/** the same problem on another board, climbed by somebody else */
const also = (id: string): Source => ({ url: `https://www.youtube.com/shorts/${id}`, shows: "the same holds, lit, on another board", read: READ_AGAIN });
const UNSIGNED = "neither film names who set it, and no other public page we found does";
const FILMS = "two films by different people agree on every hold; both happen to be on one site";

const thunderstruck: Problem = {
  id: "thunderstruck",
  board: "tension",
  group: "middle",
  name: "Thunderstruck",
  setter: "iansutherland",
  grade: { font: "6B", v: "V4" },
  angle: 40,
  version: VERSION,
  trains: t("左右各爬一遍，看哪边弱", "Climbed on both sides it shows which one is weaker", "Auf beiden Seiten geklettert zeigt er die schwächere"),
  holds: { c4r6: START, c6r9: HAND, "c6.5r9.5": HAND, c9r13: HAND, c6r16: HAND, c9r18: FINISH, c6r1: FOOT, c5r4: FOOT, c8r4: FOOT },
  link: "https://gripped.com/indoor-climbing/how-to-use-a-tension-board/",
  sources: [{ url: "https://gripped.com/indoor-climbing/how-to-use-a-tension-board/", shows: "the app's picture with every lit hold, setter and grade", read: READ }, also("_8aO1aTy9TU")],
};
const up: Beta = {
  start: { LH: "c4r6", RH: "c4r6", LF: FREE, RF: "c6r1" },
  steps: [
    { say: t("右手先走，身体往右倒过去。", "Right hand first; let the body tip to the right.", "Zuerst die rechte Hand, der Körper kippt nach rechts."), go: [go("RH", "c6.5r9.5")] },
    { say: t("左脚踩稳，左手跟到旁边，右脚再上去。", "Left foot set, left hand in beside it, then the right foot.", "Linker Fuß steht, linke Hand daneben, dann der rechte Fuß."), go: [go("LF", "c5r4"), go("LH", "c6r9"), go("RF", "c8r4")] },
    { say: t("右手去右上方，屁股贴近墙。", "Right hand up and right, hips close to the wall.", "Rechte Hand nach rechts oben, Hüfte nah an die Wand."), go: [go("RH", "c9r13")] },
    { say: t("左手也过来，两只手并在一个点上。", "Left hand comes over too; both hands share the hold.", "Die linke Hand kommt dazu, beide teilen den Griff."), go: [go("LH", "c9r13", { swing: 8 })] },
    { say: t("右脚放开，左脚踩刚才的手点。", "Right foot off, left foot onto an old handhold.", "Rechten Fuß lösen, linken auf einen Griff von eben."), go: [go("RF", FREE), go("LF", "c6r9", { arc: 15 })] },
    { say: t("左手去左上方，肚子别松。", "Left hand up and left; stay tight in the middle.", "Linke Hand nach links oben, Rumpf fest."), go: [go("LH", "c6r16")] },
    { say: t("右手抓结束点。", "Right hand to the finish.", "Rechte Hand zum Top."), go: [go("RH", "c9r18")] },
    { say: t("左手合上，稳住。", "Left hand joins it. Hold.", "Linke Hand dazu. Halten."), go: [go("LH", "c9r18")] },
  ],
};
const [turned, turnedUp] = mirrored(thunderstruck, up, 17, "thunderstruck-mirror");

export const TENSION_PROBLEMS: Problem[] = [
  {
    id: "doomscroll",
    board: "tension",
    group: "easy",
    name: "Doomscroll",
    zh: "刷个没完",
    unsigned: UNSIGNED,
    grade: { font: "4C", v: "V0" },
    angle: 40,
    version: VERSION,
    trains: t("最容易的一条：沿着左边一步一步上", "The easiest one here: step by step up the left side", "Der leichteste hier: Schritt für Schritt links hoch"),
    holds: { c4r6: START, "c6.5r8.5": HAND, c4r10: HAND, "c5.5r12.5": HAND, c5r15: HAND, c6r17: HAND, c5r18: FINISH, c6r1: FOOT, c5r3: FOOT, c5r4: FOOT },
    link: `${FILM}&t=125s`,
    sources: [film(125), also("LVMz1JyfXC4")],
    single: FILMS,
  },
  {
    id: "control-for-smilers",
    board: "tension",
    group: "easy",
    name: "Control for Smilers",
    unsigned: UNSIGNED,
    grade: { font: "5B", v: "V1" },
    angle: 40,
    version: VERSION,
    trains: t("脚踩稳了再伸手，身体别晃", "Set the feet before you reach; stay steady", "Erst sicher stehen, dann ruhig weitergreifen"),
    holds: { c9r6: START, "c6.5r8.5": HAND, c8r12: HAND, "c6.5r12.5": HAND, c6r16: HAND, c9r18: FINISH, c6r1: FOOT, c8r4: FOOT, "c8.5r9.5": FOOT },
    link: `${FILM}&t=181s`,
    sources: [film(181), also("syNfyHnojBk")],
    single: FILMS,
  },
  thunderstruck,
  {
    id: "deepcouch",
    board: "tension",
    group: "middle",
    name: "Deepcouch",
    zh: "深沙发",
    unsigned: UNSIGNED,
    grade: { font: "6C+", v: "V5" },
    angle: 40,
    version: VERSION,
    trains: t("手越过来越过去，身体不能转开", "Hands pass each other again and again; the body must not swing open", "Die Hände kreuzen immer wieder, der Körper darf nicht aufdrehen"),
    holds: { c4r6: START, c6r9: HAND, c9r9: HAND, c5r10: HAND, c10r12: HAND, c8r15: HAND, "c7.5r16.5": HAND, c5r18: FINISH, c7r1: FOOT, c4r2: FOOT, c7r3: FOOT, "c7.5r7.5": FOOT, "c5.5r11.5": FOOT },
    link: `${FILM}&t=552s`,
    sources: [film(552), also("P_igdQunI6g")],
    single: FILMS,
  },
  {
    id: "fisticuffs",
    board: "tension",
    group: "hard",
    name: "Fisticuffs",
    zh: "拳脚相向",
    unsigned: UNSIGNED,
    grade: { font: "7A+", v: "V7" },
    angle: 40,
    version: VERSION,
    trains: t("一路往右上，脚要不停地换", "Up and right all the way; the feet change all the time", "Immer nach rechts oben, die Füße wechseln ständig"),
    holds: { "c6.5r6.5": START, "c7.5r7.5": START, "c5.5r9.5": HAND, "c8.5r10.5": HAND, "c7.5r12.5": HAND, c13r13: HAND, c11r14: HAND, "c12.5r15.5": HAND, c12r18: FINISH, c5r1: FOOT, c7r3: FOOT, "c10.5r4.5": FOOT, c10r7: FOOT, "c13.5r7.5": FOOT, "c9.5r9.5": FOOT },
    link: `${FILM}&t=731s`,
    sources: [film(731), also("0PmUQCWHMTQ")],
    single: FILMS,
  },
  {
    id: "teenagers",
    board: "tension",
    group: "hard",
    name: "Teenagers Scare the Living",
    unsigned: UNSIGNED,
    grade: { font: "7B", v: "V8" },
    angle: 40,
    version: VERSION,
    trains: t("点离得远，脚要踩得比平时高得多", "Holds far apart; the feet go much higher than usual", "Weite Abstände; die Füße müssen viel höher als sonst"),
    holds: { c13r8: START, "c8.5r10.5": HAND, "c9.5r10.5": HAND, c5r12: HAND, c8r16: HAND, c7r17: HAND, c11r18: FINISH, "c8.5r1.5": FOOT, "c9.5r1.5": FOOT, c5r4: FOOT },
    link: `${FILM}&t=834s`,
    sources: [film(834), also("vrRle6NLuSU")],
    single: FILMS,
  },
  turned,
  {
    id: "prime",
    board: "tension",
    group: "focus",
    name: "Prime",
    unsigned: UNSIGNED,
    grade: { font: "5C", v: "V2" },
    angle: 40,
    version: VERSION,
    trains: t("练脚：先踩高，再伸手", "Footwork: feet up first, then reach", "Fußarbeit: erst höher treten, dann greifen"),
    holds: { "c8.5r5.5": START, "c9.5r5.5": START, "c9.5r7.5": HAND, "c11.5r10.5": HAND, c10r12: HAND, c12r15: HAND, c11r18: FINISH, c9r1: FOOT, c11r1: FOOT, c9r2: FOOT, c9r5: FOOT, c10r7: FOOT, c13r10: FOOT },
    link: `${FILM}&t=285s`,
    sources: [film(285), also("4WeoIUhejgk")],
    single: FILMS,
  },
  {
    id: "et-tu",
    board: "tension",
    group: "focus",
    name: "Et Tu, Brutus?",
    unsigned: UNSIGNED,
    grade: { font: "7A", v: "V6" },
    angle: 40,
    version: VERSION,
    trains: t("身体绷紧：只给脚的点就两个，还都在最底下", "Body tension: only two footholds, both at the very bottom", "Körperspannung: nur zwei Tritte, beide ganz unten"),
    holds: { c4r6: START, c7r5: HAND, c5r10: HAND, "c7.5r10.5": HAND, "c6.5r12.5": HAND, c10r14: HAND, "c8.5r16.5": HAND, c11r18: FINISH, c5r1: FOOT, "c8.5r1.5": FOOT },
    link: `${FILM}&t=648s`,
    sources: [film(648), also("RGorBQIJwSE")],
    single: FILMS,
  },
];
export const TENSION_BETAS: Record<string, Beta> = {
  thunderstruck: up,
  "thunderstruck-mirror": turnedUp,
  doomscroll: {
    start: { LH: "c4r6", RH: "c4r6", LF: "c5r3", RF: "c6r1" },
    steps: [
      { say: t("右手先去右上方。", "Right hand up and right first.", "Zuerst die rechte Hand nach rechts oben."), go: [go("RH", "c6.5r8.5")] },
      { say: t("左手正上方一步。", "Left hand straight up.", "Linke Hand gerade hoch."), go: [go("LH", "c4r10")] },
      { say: t("右脚松开，左脚踩高，右手上。", "Right foot off, left foot up, then the right hand.", "Rechten Fuß lösen, linken hochsetzen, dann die rechte Hand."), go: [go("RF", FREE), go("LF", "c5r4"), go("RH", "c5.5r12.5")] },
      { say: t("两只脚踩上刚才的手点。", "Both feet onto holds the hands have left.", "Beide Füße auf Griffe von eben."), go: [go("LF", "c4r6"), go("RF", "c6.5r8.5")] },
      { say: t("左手往上。", "Left hand up.", "Linke Hand hoch."), go: [go("LH", "c5r15")] },
      { say: t("右手越过左手。", "Right hand past the left.", "Rechte Hand an der linken vorbei."), go: [go("RH", "c6r17")] },
      { say: t("左脚再搬高，左手抓结束点。", "Left foot up once more, left hand to the finish.", "Linker Fuß noch einmal hoch, linke Hand zum Top."), go: [go("LF", "c4r10"), go("LH", "c5r18")] },
      { say: t("右手合上，稳住。", "Right hand joins it. Hold.", "Rechte Hand dazu. Halten."), go: [go("RH", "c5r18")] },
    ],
  },
  "control-for-smilers": {
    start: { LH: "c9r6", RH: "c9r6", LF: "c6r1", RF: FREE },
    steps: [
      { say: t("左手先去左上方。", "Left hand up and left first.", "Zuerst die linke Hand nach links oben."), go: [go("LH", "c6.5r8.5")] },
      { say: t("右脚踩稳，左脚松开，右手上。", "Right foot on, left foot off, right hand up.", "Rechts antreten, linken Fuß lösen, rechte Hand hoch."), go: [go("RF", "c8r4"), go("LF", FREE), go("RH", "c8r12")] },
      { say: t("左手跟上，略高一点。", "Left hand a little higher.", "Linke Hand etwas höher."), go: [go("LH", "c6.5r12.5")] },
      { say: t("两只脚踩上刚才的手点。", "Both feet onto holds the hands have left.", "Beide Füße auf Griffe von eben."), go: [go("LF", "c6.5r8.5", { arc: 18, dur: 0.95 }), go("RF", "c9r6")] },
      { say: t("左手往上一大步。", "A long move up with the left hand.", "Ein weiter Zug mit links."), go: [go("LH", "c6r16")] },
      { say: t("右脚搬高，右手去右边的结束点。", "Right foot up, right hand out to the finish.", "Rechter Fuß hoch, rechte Hand hinaus zum Top."), go: [go("RF", "c8.5r9.5"), go("RH", "c9r18")] },
      { say: t("左手合上，稳住。", "Left hand joins it. Hold.", "Linke Hand dazu. Halten."), go: [go("LH", "c9r18")] },
    ],
  },
  deepcouch: {
    start: { LH: "c4r6", RH: "c4r6", LF: "c4r2", RF: "c7r1" },
    steps: [
      { say: t("右手先去右上方。", "Right hand up and right first.", "Zuerst die rechte Hand nach rechts oben."), go: [go("RH", "c6r9")] },
      { say: t("右脚踩高，左手往上。", "Right foot up, left hand up.", "Rechter Fuß hoch, linke Hand hoch."), go: [go("RF", "c7r3"), go("LH", "c5r10")] },
      { say: t("右手再往右一步。", "Right hand one more to the right.", "Rechte Hand noch einen nach rechts."), go: [go("RH", "c9r9")] },
      { say: t("左脚踩上起步的点，右手往上。", "Left foot onto the start hold, right hand up.", "Linker Fuß auf den Startgriff, rechte Hand hoch."), go: [go("LF", "c4r6"), go("RH", "c10r12")] },
      { say: t("右脚踩到中间，左手一大步。", "Right foot to the middle, a long move with the left hand.", "Rechter Fuß zur Mitte, ein weiter Zug mit links."), go: [go("RF", "c7.5r7.5"), go("LH", "c8r15")] },
      { say: t("两只脚都搬高，屁股贴墙。", "Both feet up, hips to the wall.", "Beide Füße hoch, Hüfte an die Wand."), go: [go("LF", "c5r10"), go("RF", "c6r9")] },
      { say: t("右手从左手上面越过去。", "Right hand over the top of the left.", "Rechte Hand über die linke hinweg."), go: [go("RH", "c7.5r16.5")] },
      { say: t("左脚再踩高，左手去结束点。", "Left foot higher, left hand to the finish.", "Linker Fuß höher, linke Hand zum Top."), go: [go("LF", "c5.5r11.5"), go("LH", "c5r18")] },
      { say: t("右手合上，稳住。", "Right hand joins it. Hold.", "Rechte Hand dazu. Halten."), go: [go("RH", "c5r18")] },
    ],
  },
  fisticuffs: {
    start: { LH: "c6.5r6.5", RH: "c7.5r7.5", LF: "c5r1", RF: "c7r3" },
    steps: [
      { say: t("左手先上。", "Left hand first.", "Zuerst die linke Hand."), go: [go("LH", "c5.5r9.5")] },
      { say: t("右手跟着往上。", "The right hand follows.", "Die rechte Hand folgt."), go: [go("RH", "c8.5r10.5")] },
      { say: t("左脚踩上起步的点，右脚往右。", "Left foot onto a start hold, right foot out right.", "Linker Fuß auf einen Startgriff, rechter nach rechts."), go: [go("LF", "c6.5r6.5"), go("RF", "c10.5r4.5")] },
      { say: t("左手往上。", "Left hand up.", "Linke Hand hoch."), go: [go("LH", "c7.5r12.5")] },
      { say: t("右脚踩高，右手一大步去右边。", "Right foot up, a long move right with the right hand.", "Rechter Fuß hoch, ein weiter Zug nach rechts."), go: [go("RF", "c10r7"), go("RH", "c13r13")] },
      { say: t("左手跟过来，身体移到右边。", "Left hand over, and the body with it.", "Linke Hand hinüber, der Körper mit."), go: [go("LH", "c11r14")] },
      { say: t("两只脚都跟过来。", "Both feet come along.", "Beide Füße kommen nach."), go: [go("RF", "c13.5r7.5"), go("LF", "c9.5r9.5")] },
      { say: t("右手再上一步。", "Right hand once more.", "Rechte Hand noch einmal."), go: [go("RH", "c12.5r15.5")] },
      { say: t("左脚踩高，左手抓结束点。", "Left foot up, left hand to the finish.", "Linker Fuß hoch, linke Hand zum Top."), go: [go("LF", "c8.5r10.5"), go("LH", "c12r18")] },
      { say: t("右手合上，稳住。", "Right hand joins it. Hold.", "Rechte Hand dazu. Halten."), go: [go("RH", "c12r18")] },
    ],
  },
  teenagers: {
    start: { LH: "c13r8", RH: "c13r8", LF: "c9.5r1.5", RF: FREE },
    steps: [
      { say: t("左手先到左边的远点，从下面反扣。", "Left hand far out to the left first, from below.", "Zuerst die linke Hand weit nach links, von unten."), go: [go("LH", "c8.5r10.5")] },
      { say: t("右手跟到旁边，也从下面扣。", "Right hand in beside it, from below as well.", "Rechte Hand daneben, auch von unten."), go: [go("RH", "c9.5r10.5")] },
      { say: t("左脚踩到左边，右脚补上小点。", "Left foot out left, right foot onto the small foothold.", "Linker Fuß nach links, rechter auf den kleinen Tritt."), go: [go("LF", "c5r4"), go("RF", "c8.5r1.5")] },
      { say: t("左手再往左上。", "Left hand up and left again.", "Linke Hand noch einmal nach links oben."), go: [go("LH", "c5r12")] },
      { say: t("右脚踩上起步的点，离得很远。", "Right foot onto the start hold, far away.", "Rechter Fuß auf den Startgriff, weit weg."), go: [go("RF", "c13r8")] },
      { say: t("左脚松开，右手往左上够。", "Left foot off, right hand far up and left.", "Linken Fuß lösen, rechte Hand weit nach links oben."), go: [go("LF", FREE), go("RH", "c8r16")] },
      { say: t("左脚踩回原来的手点。", "Left foot onto an old handhold.", "Linker Fuß auf einen Griff von eben."), go: [go("LF", "c8.5r10.5")] },
      { say: t("左手跟上，右脚也搬上来。", "Left hand up, and the right foot comes too.", "Linke Hand hoch, der rechte Fuß kommt nach."), go: [go("LH", "c7r17"), go("RF", "c9.5r10.5")] },
      { say: t("右手去右边的结束点。", "Right hand out right to the finish.", "Rechte Hand nach rechts zum Top."), go: [go("RH", "c11r18")] },
      { say: t("左手合上，稳住。", "Left hand joins it. Hold.", "Linke Hand dazu. Halten."), go: [go("LH", "c11r18")] },
    ],
  },
  prime: {
    start: { LH: "c8.5r5.5", RH: "c9.5r5.5", LF: "c9r1", RF: "c11r1" },
    steps: [
      { say: t("左手先上一小步。", "A short move with the left hand first.", "Zuerst ein kurzer Zug mit links."), go: [go("LH", "c9.5r7.5")] },
      { say: t("左脚踩高，右手才够得到。", "Left foot up; only now can the right hand reach.", "Linker Fuß hoch; erst jetzt reicht die rechte Hand hin."), go: [go("LF", "c9r2"), go("RH", "c11.5r10.5", { arc: 15 })] },
      { say: t("左脚再高一步，左手往上。", "Left foot up again, then the left hand.", "Linker Fuß noch einmal hoch, dann die linke Hand."), go: [go("LF", "c9r5"), go("LH", "c10r12")] },
      { say: t("右脚踩高，右手一大步。", "Right foot up, then a long move with the right hand.", "Rechter Fuß hoch, dann ein weiter Zug mit rechts."), go: [go("RF", "c10r7"), go("RH", "c12r15")] },
      { say: t("左脚、右脚都踩到右边。", "Both feet over to the right.", "Beide Füße nach rechts."), go: [go("LF", "c9.5r7.5"), go("RF", "c13r10")] },
      { say: t("左脚再搬高，左手抓结束点。", "Left foot up, left hand to the finish.", "Linker Fuß hoch, linke Hand zum Top."), go: [go("LF", "c11.5r10.5"), go("LH", "c11r18", { arc: 16, swing: 20 })] },
      { say: t("右手合上，稳住。", "Right hand joins it. Hold.", "Rechte Hand dazu. Halten."), go: [go("RH", "c11r18")] },
    ],
  },
  "et-tu": {
    start: { LH: "c4r6", RH: "c4r6", LF: "c5r1", RF: "c8.5r1.5" },
    steps: [
      { say: t("右手先往右下放，重心移过去。", "Right hand down and right; the weight goes with it.", "Rechte Hand nach rechts unten, das Gewicht geht mit."), go: [go("RH", "c7r5")] },
      { say: t("左手一大步往上，脚别离开墙。", "A long move up with the left hand; the feet stay on.", "Ein weiter Zug mit links, die Füße bleiben stehen."), go: [go("LH", "c5r10")] },
      { say: t("右手也上，身体拉得最长。", "Right hand up as well: the body is at its longest.", "Auch die rechte Hand hoch: Der Körper ist am längsten."), go: [go("RH", "c7.5r10.5")] },
      { say: t("右脚松开，左脚踩上起步点。", "Right foot off, left foot onto the start hold.", "Rechten Fuß lösen, linken auf den Startgriff."), go: [go("RF", FREE), go("LF", "c4r6")] },
      { say: t("左手往上一步。", "Left hand up.", "Linke Hand hoch."), go: [go("LH", "c6.5r12.5")] },
      { say: t("左脚踩高，右手去右上方。", "Left foot up, right hand up and right.", "Linken Fuß hochsetzen, rechte Hand nach rechts oben."), go: [go("LF", "c5r10"), go("RH", "c10r14")] },
      { say: t("左手跟到高处。", "Left hand follows, high.", "Linke Hand folgt nach oben."), go: [go("LH", "c8.5r16.5")] },
      { say: t("右脚搬高，右手抓结束点。", "Right foot up, right hand to the finish.", "Rechter Fuß hoch, rechte Hand zum Top."), go: [go("RF", "c7.5r10.5"), go("RH", "c11r18")] },
      { say: t("左手合上，稳住。", "Left hand joins it. Hold.", "Linke Hand dazu. Halten."), go: [go("LH", "c11r18")] },
    ],
  },
};
