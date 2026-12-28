/**
 * The words that go with the signs: what a slowed moment says, what a fall came from and what to do
 * next time. `{low}` and `{across}` stand for a key or for what is written on its round button,
 * `{steer}` for the arrow keys or the left thumb.
 */
import type { Why } from "../sim/ride";
import type { Cost } from "./coach";
import type { MomentId, Tone } from "./moments";
import type { Text } from "./tips";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** What one sees, said while it is asked for; the key, or the word for letting go, stands beside it */
export const NOW: Record<MomentId, Text> = {
  save: t("要摔了，翻滚保住 ♥", "Falling: roll and keep your ♥", "Du fällst: abrollen rettet dein ♥"),
  early: t("换边早了，快松手", "Too soon: let go now", "Zu früh gewechselt: loslassen"),
  ice: t("冰上别压低转弯", "Do not get low and turn on ice", "Auf Eis nicht tief in die Kurve"),
  iceAhead: t("前面发蓝的是冰，全松开直着滑", "Blue is ice: let go of everything, go straight", "Blau ist Eis: alles loslassen, geradeaus"),
  landing: t("快落地了，别再转", "The snow is coming: stop turning", "Gleich landest du: nicht mehr drehen"),
  people: t("前面有人", "Somebody ahead", "Da ist jemand"),
  tree: t("要撞上了", "You are about to hit that", "Gleich krachst du dagegen"),
  side: t("要冲出雪道了", "You are leaving the run", "Du fährst gleich von der Piste"),
  flat: t("直冲太久，快转弯", "Straight too long: turn now", "Zu lange geradeaus: jetzt Kurve"),
  change: t("地上变绿了，转另一边", "The snow turns green: the other way", "Der Schnee wird grün: andere Seite"),
  round: t("弯转够了", "This turn is done", "Diese Kurve ist fertig"),
  fast: t("太快了", "Too fast", "Zu schnell"),
  carve: t("前面空着，边转弯边压低", "All clear: keep turning and get low", "Alles frei: weiterlenken und tief gehen"),
  link: t("弯走圆了，弹起来换边", "The turn is round: spring over to the other side", "Der Bogen ist rund: hoch und auf die andere Seite"),
  half: t("跳得够高，可以转半圈", "High enough for half a turn", "Hoch genug für eine halbe Drehung"),
  log: t("条带绿了，跳过横木", "The strip is green: jump the log", "Der Streifen ist grün: über den Stamm"),
  stands: t("你停住了，松手就接着滑", "You have stopped. Let go to ride on", "Du stehst. Loslassen, und es geht weiter"),
};

/** The reason, in the smaller line, the first time */
export const REASON: Partial<Record<MomentId, Text>> = {
  change: t("板头朝山下了，现在换刃不会摔", "The nose points downhill: now the edge will not catch", "Die Nose zeigt talwärts: Jetzt verkantet nichts"),
};

/** What a colour means, once, the first time one sees it */
export const MEANS: Record<Tone, Text> = {
  good: t("绿 = 现在正好", "Green = now is right", "Grün = jetzt passt es"),
  bad: t("红 = 快松手，不然会摔", "Red = let go, or you fall", "Rot = loslassen, sonst stürzt du"),
  warn: t("橙 = 小心，照绿色的做", "Orange = careful, do what is green", "Orange = Vorsicht, mach das Grüne"),
};

/** What a fall has cost, in signs; `{coins}`: the coins it took, if there were any */
export const COST: Record<Cost, Text> = {
  saved: t("翻过去了：♥ 保住{coins}", "Rolled off: ♥ kept{coins}", "Abgerollt: ♥ gerettet{coins}"),
  heart: t("−1 ♥", "−1 ♥", "−1 ♥"),
  first: t("第一趟不掉 ♥", "The first run costs no ♥", "Die erste Abfahrt kostet kein ♥"),
  soft: t("雪深不疼，♥ 保住", "Soft snow: ♥ kept", "Weicher Schnee: ♥ gerettet"),
  helmet: t("头盔挡住了，♥ 保住", "The helmet took it: ♥ kept", "Der Helm hat’s abgefangen: ♥ gerettet"),
};
export const LOST: Text = t("，−{n} 金币", ", −{n} coins", ", −{n} Münzen");
/** The key for rolling a fall off was pressed when that did nothing any more */
export const LATE: Text = t("翻滚晚了", "Too late to roll", "Zu spät abgerollt");

export interface Told {
  what: Text;
  next: Text;
}

const CAUGHT: Told = {
  what: t("板还横着就换边，板边卡住了", "You changed sides too soon: the edge caught", "Zu früh gewechselt: Die Kante hat sich verhakt"),
  next: t("先松手，地上变绿再转另一边", "Let go first, turn the other way on green", "Erst loslassen, bei Grün auf die andere Seite"),
};

/** What a fall came from, and what to do next time */
export const FELL: Record<Why, Told> = {
  edge: CAUGHT,
  flat: {
    what: t("直冲太久，板边卡进雪里", "Straight for too long: an edge caught in the snow", "Zu lange geradeaus: Eine Kante hat sich verhakt"),
    next: t("脚下出现橙圈，就用{steer}转弯", "Orange ring round your board? Turn with {steer}", "Oranger Ring um dein Board? Lenk mit {steer}"),
  },
  ice: {
    what: t("冰上压低转弯，板滑脱了", "Low in a turn on ice: the board slid away", "Tief in der Kurve auf Eis: Das Board ist weggerutscht"),
    next: t("上冰前全松开，直着滑", "Let go before the ice, go straight", "Vor dem Eis loslassen, geradeaus"),
  },
  tree: {
    what: t("冲出雪道，撞上了树", "Off the run and into a tree", "Neben der Piste gegen einen Baum"),
    next: t("快到雪道边就转回来，来不及就按住{across}", "Near the edge turn back. Too late? Hold {across}", "Am Pistenrand zurücklenken. Zu spät? {across} halten"),
  },
  tower: {
    what: t("撞上了缆车塔", "Into a lift tower", "Gegen einen Liftmast"),
    next: t("看见就转开，来不及就按住{across}", "Turn away in time. Too late? Hold {across}", "Früh wegdrehen. Zu spät? {across} halten"),
  },
  hut: {
    what: t("撞上了木屋", "Into a hut", "Gegen eine Hütte"),
    next: t("看见就转开，来不及就按住{across}", "Turn away in time. Too late? Hold {across}", "Früh wegdrehen. Zu spät? {across} halten"),
  },
  people: {
    what: t("撞到了下面的人", "You ran into somebody below you", "Du bist jemandem unter dir hineingefahren"),
    next: t("前面有人，先按住{across}", "Somebody ahead: hold {across} first", "Jemand voraus: erst {across} halten"),
  },
  landing: {
    what: t("落地时板是斜的", "You landed with the board askew", "Du bist mit schiefem Board gelandet"),
    next: t("落地前松开方向，板自己会摆正", "Stop steering before you land: the board lines up", "Vor der Landung nicht mehr lenken: Das Board richtet sich aus"),
  },
};

/** Under the picture of the day: what one fell by most */
export const MOST: Record<Why, Text> = {
  edge: t("换边太早", "turning back too early", "zu früh umgelenkt"),
  flat: t("直冲太久", "going straight too long", "zu lange geradeaus"),
  ice: t("在冰上压刃", "pressing on ice", "auf Eis gedrückt"),
  tree: t("撞树", "trees", "Bäume"),
  tower: t("撞缆车塔", "lift towers", "Liftmasten"),
  hut: t("撞木屋", "huts", "Hütten"),
  people: t("撞到人", "running into people", "Zusammenstoß"),
  landing: t("落地时板是斜的", "crooked landings", "schiefe Landungen"),
};
