/**
 * The words that go with the signs: what a slowed moment says, what a fall came from and what to do
 * next time, and when each move is good and when it is not. `{slip}` and the like stand for a key
 * or for what is written on its round button, `{steer}` for the arrow keys or the left thumb.
 */
import type { Why } from "../sim/ride";
import type { Skill } from "../sim/skills";
import type { Cost } from "./coach";
import type { MomentId, Tone } from "./moments";
import type { Text } from "./tips";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** What one sees, said while it is asked for; the key, or the word for letting go, stands beside it */
export const NOW: Record<MomentId, Text> = {
  save: t("要摔了，翻滚保住 ♥", "Falling: roll and keep your ♥", "Du fällst: abrollen rettet dein ♥"),
  early: t("按早了，地上发红，会摔", "Too early, the snow is red: you will fall", "Zu früh, der Schnee ist rot: Du stürzt"),
  ice: t("在冰上，一按就滑脱", "On ice every key makes you slip", "Auf Eis rutscht jede Taste weg"),
  iceAhead: t("前面发蓝的是冰，先慢下来", "The blue ahead is ice: slow down first", "Das Blaue voraus ist Eis: erst langsamer"),
  landing: t("板斜了，落地前转正", "Crooked: straighten before you land", "Schief: vor der Landung gerade drehen"),
  people: t("前面有人", "Somebody ahead", "Da ist jemand"),
  tree: t("要撞上了", "You are about to hit that", "Gleich krachst du dagegen"),
  side: t("要冲出雪道了", "You are leaving the run", "Du fährst gleich von der Piste"),
  flat: t("直冲太久，快转弯", "Straight too long: turn now", "Zu lange geradeaus: jetzt Kurve"),
  change: t("地上变绿了", "The snow turns green", "Der Schnee wird grün"),
  round: t("弯转够了", "This turn is done", "Diese Kurve ist fertig"),
  fast: t("太快了", "Too fast", "Zu schnell"),
  leaf: t("路窄，横着飘过去", "Narrow: drift through", "Eng: pendle hindurch"),
  carve: t("路又宽又空，可以刻滑", "Wide and empty: time to carve", "Breit und leer: Zeit zum Carven"),
  switch: t("路又宽又直，换只脚，金币 ×2", "Wide and straight: other foot, coins ×2", "Breit und gerade: anderer Fuß, Münzen ×2"),
  log: t("条带绿了，跳过横木", "The strip is green: jump the log", "Der Streifen ist grün: über den Stamm"),
  link: t("弯走圆了，再按同一个键换边", "The carve is round: once more, over to the other edge", "Der Bogen ist rund: nochmal, auf die andere Kante"),
  half: t("刚跳起来，再按一下转半圈", "Just off the snow: once more for half a turn", "In der Luft: nochmal für eine halbe Drehung"),
  slide: t("换好脚了，再按一下贴着雪转", "Feet swapped: once more to spin on the snow", "Fuß gewechselt: nochmal, auf dem Schnee drehen"),
  butter: t("再按一下，压着板尾转", "Once more: spin on the tail", "Nochmal: auf dem Tail drehen"),
  stands: t("你停住了，松手就接着滑", "You have stopped. Let go to ride on", "Du stehst. Loslassen, und es geht weiter"),
};

/** The reason, in the smaller line, the first time */
export const REASON: Partial<Record<MomentId, Text>> = {
  change: t("板头朝山下了，现在换刃不会摔", "The nose points downhill: now the edge will not catch", "Die Nose zeigt talwärts: Jetzt verkantet nichts"),
};

/** What a colour means, once, the first time one sees it */
export const MEANS: Record<Tone, Text> = {
  good: t("绿 = 现在按", "Green = press now", "Grün = jetzt drücken"),
  bad: t("红 = 现在按会摔", "Red = press now and you fall", "Rot = jetzt drücken, und du stürzt"),
  warn: t("橙 = 要出事，照绿的做", "Orange = trouble, do what is green", "Orange = Gefahr, mach das Grüne"),
};

/** What a fall has cost, in signs */
export const COST: Record<Cost, Text> = {
  saved: t("翻过去了：♥ 保住，−{coins} 金币", "Rolled off: ♥ kept, −{coins} coins", "Abgerollt: ♥ gerettet, −{coins} Münzen"),
  heart: t("−1 ♥", "−1 ♥", "−1 ♥"),
  first: t("第一趟不掉 ♥", "The first run costs no ♥", "Die erste Abfahrt kostet kein ♥"),
  soft: t("雪深不疼，♥ 保住", "Soft snow: ♥ kept", "Weicher Schnee: ♥ gerettet"),
  helmet: t("头盔挡住了，♥ 保住", "The helmet took it: ♥ kept", "Der Helm hat’s abgefangen: ♥ gerettet"),
};
export const VAIN = {
  late: t("{fall}按晚了", "{fall} came too late", "{fall} kam zu spät"),
  locked: t("翻滚还没学，按{fall}没用", "Rolling is not learned yet", "Abrollen ist noch nicht gelernt"),
} as const satisfies Record<string, Text>;

export interface Told {
  what: Text;
  next: Text;
}

/** What a fall came from, and what to do next time */
export const FELL: Record<Exclude<Why, "edge">, Told> & Record<"heel" | "toe", Told> = {
  heel: {
    what: t("地上发红就按了：板边卡进雪里", "You pressed on red: the edge caught in the snow", "Bei Rot gedrückt: Die Kante hat sich im Schnee verhakt"),
    next: t("等地上变绿，再按{turn}", "Wait until the snow turns green, then {turn}", "Warte, bis der Schnee grün wird, dann {turn}"),
  },
  toe: {
    what: t("地上发红就按了：板边卡进雪里", "You pressed on red: the edge caught in the snow", "Bei Rot gedrückt: Die Kante hat sich im Schnee verhakt"),
    next: t("等地上变绿，再按{turn}", "Wait until the snow turns green, then {turn}", "Warte, bis der Schnee grün wird, dann {turn}"),
  },
  flat: {
    what: t("直冲太久，板边卡进雪里", "Straight for too long: an edge caught in the snow", "Zu lange geradeaus: Eine Kante hat sich verhakt"),
    next: t("脚下出现橙圈，就按{turn}", "Orange ring round your board? Press {turn}", "Oranger Ring um dein Board? {turn} drücken"),
  },
  ice: {
    what: t("在冰上刹车或转弯，板滑脱了", "You braked or steered on ice: the board shot away", "Auf Eis gebremst oder gelenkt: das Board ist weggerutscht"),
    next: t("冰前按住{slip}，上冰就全松开", "Hold {slip} before the ice, let go of everything on it", "Vor dem Eis {slip} halten, auf dem Eis alles loslassen"),
  },
  tree: {
    what: t("冲出雪道，撞上了树", "Off the run and into a tree", "Neben der Piste gegen einen Baum"),
    next: t("快到雪道边就松手，来不及就按住{slip}", "Near the edge let go. Too late? Hold {slip}", "Am Pistenrand loslassen. Zu spät? {slip} halten"),
  },
  tower: {
    what: t("撞上了缆车塔", "Into a lift tower", "Gegen einen Liftmast"),
    next: t("看见就转开，来不及就按住{slip}", "Turn away in time. Too late? Hold {slip}", "Früh wegdrehen. Zu spät? {slip} halten"),
  },
  hut: {
    what: t("撞上了木屋", "Into a hut", "Gegen eine Hütte"),
    next: t("看见就转开，来不及就按住{slip}", "Turn away in time. Too late? Hold {slip}", "Früh wegdrehen. Zu spät? {slip} halten"),
  },
  people: {
    what: t("撞到了下面的人", "You ran into somebody below you", "Du bist jemandem unter dir hineingefahren"),
    next: t("前面有人，先按住{slip}", "Somebody ahead: hold {slip} first", "Jemand voraus: erst {slip} halten"),
  },
  landing: {
    what: t("落地时板是斜的", "You landed with the board askew", "Du bist mit schiefem Board gelandet"),
    next: t("在空中用{steer}，让板对齐绿箭头", "In the air use {steer} to line up with the green arrow", "Richte das Board in der Luft mit {steer} am grünen Pfeil aus"),
  },
};

/** Under the picture of the day: what one fell by most */
export const MOST: Record<Why, Text> = {
  edge: t("换刃太早", "pressing on red", "bei Rot gedrückt"),
  flat: t("直冲太久", "going straight too long", "zu lange geradeaus"),
  ice: t("在冰上刹车或转弯", "braking or steering on ice", "auf Eis gebremst oder gelenkt"),
  tree: t("撞树", "trees", "Bäume"),
  tower: t("撞缆车塔", "lift towers", "Liftmasten"),
  hut: t("撞木屋", "huts", "Hütten"),
  people: t("撞到人", "running into people", "Zusammenstoß"),
  landing: t("落地时板是斜的", "crooked landings", "schiefe Landungen"),
};

/** When a move does nothing good, or makes one fall */
export const NOT: Record<Skill, Text> = {
  slip: t("在冰上：刹久了会摔", "on ice: hold it there and you fall", "auf Eis: wer dort bremst, stürzt"),
  slipToe: t("板在冰上", "on ice", "auf Eis"),
  leaf: t("宽道上赶路：比转弯慢", "on wide runs: turning is faster", "auf breiter Piste: Kurven sind schneller"),
  leafToe: t("没在飘：那时按了是换刃", "not drifting: then it changes edges", "ohne Pendeln: dann wechselst du die Kante"),
  traverse: t("前面是冰，或雪道边到了", "ice ahead, or the edge of the run", "vor Eis oder am Pistenrand"),
  turn: t("地上发红：按了会摔", "on red: pressing makes you fall", "bei Rot: Drücken bringt dich zu Fall"),
  shape: t("路窄，转不开大弯", "too narrow for a full turn", "zu eng für eine ganze Kurve"),
  ice: t("刹车和转弯：一按就滑脱", "brake or steer on it: you slip", "darauf bremsen oder lenken: du rutschst"),
  switch: t("正在转弯，或前面有人", "in a turn, or somebody ahead", "in der Kurve oder wenn jemand da ist"),
  carve: t("前面有人，或有冰", "people or ice ahead", "vor Leuten oder Eis"),
  "carve-link": t("弯没走圆：换边，但不算接上", "too soon: you change, but no link", "zu früh: Wechsel ja, Bonus nein"),
  ollie: t("在冰上，或按得太早", "on ice, or too soon", "auf Eis oder zu früh"),
  "hop-half": t("快落地才按：来不及转", "too close to landing to start it", "kurz vor der Landung: zu spät"),
  "slide-half": t("还按着方向：没放平会晃", "still steering: not flat, you wobble", "beim Lenken: nicht flach, du wackelst"),
  butter: t("没松方向或太快：会晃", "steering or going fast: you wobble", "beim Lenken oder zu schnell"),
  fall: t("还没摔的时候", "you are not falling", "ohne Sturz"),
  rise: t("上面有人正冲下来", "somebody is coming down on you", "wenn von oben jemand kommt"),
  lift: t("椅子还没到；下车时", "chair not there yet; getting off", "Sessel noch nicht da; beim Aussteigen"),
};
