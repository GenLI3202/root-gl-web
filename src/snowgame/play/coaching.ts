/**
 * The words that go with the signs: what a slowed moment says, what a fall came from and what to do
 * next time, and when each move is good and when it is not. `{slip}` and the like stand for a key
 * or for what is written on its round button, `{steer}` for the arrow keys or the left thumb.
 */
import type { Why } from "../sim/ride";
import type { Skill } from "../sim/skills";
import type { MomentId } from "./moments";
import type { Text } from "./tips";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** Said while time goes slowly; the key, or the word for letting go, stands beside it */
export const NOW: Record<MomentId, Text> = {
  save: t("要摔了，快翻滚", "Falling: roll it off", "Du fällst: roll dich ab"),
  early: t("换刃太早，板还横着", "Too early, still sideways", "Zu früh, das Board ist noch quer"),
  ice: t("上冰了，一刹一转就滑脱", "On ice: braking or steering slips", "Auf Eis: Bremsen und Lenken rutscht weg"),
  iceAhead: t("前面是冰，先慢下来", "Ice ahead: slow down first", "Eis voraus: erst langsamer"),
  landing: t("板斜了，落地前转正", "Crooked: straighten before you land", "Schief: vor der Landung gerade drehen"),
  people: t("前面有人", "Somebody ahead", "Da ist jemand"),
  tree: t("要撞上了", "You are about to hit that", "Gleich krachst du dagegen"),
  side: t("快出雪道了，让板头转向山下", "Leaving the run: let the nose swing downhill", "Gleich neben der Piste: Nose talwärts drehen lassen"),
  flat: t("直冲太久，快转弯", "Straight too long: turn now", "Zu lange geradeaus: jetzt lenken"),
  change: t("板头朝山下了，换刃", "Nose downhill: change edges", "Nose talwärts: Kante wechseln"),
  round: t("板横过来了，弯转够了", "The board is across, turn done", "Das Board steht quer, Kurve fertig"),
  fast: t("太快了", "Too fast", "Zu schnell"),
  leaf: t("路窄，横着飘过去", "Narrow: drift through", "Eng: pendle hindurch"),
  carve: t("攒满了，前面又宽又空", "Ready, and the run is wide and empty", "Bereit, und die Piste ist breit und leer"),
  switch: t("路宽，板正直着滑", "Wide run, board running straight", "Breite Piste, Board läuft gerade"),
};

export interface Told {
  what: Text;
  next: Text;
}

/** What a fall came from, and what to do next time */
export const FELL: Record<Exclude<Why, "edge">, Told> & Record<"heel" | "toe", Told> = {
  heel: {
    what: t("换刃早了：板还横着，后刃卡进雪里", "Too early: still sideways, the heel edge caught", "Zu früh: noch quer, die Fersenkante hat verkantet"),
    next: t("等板头朝山下，再按{turn}", "Wait until the nose points downhill, then {turn}", "Warte, bis die Nose talwärts zeigt, dann {turn}"),
  },
  toe: {
    what: t("换刃早了：板还横着，前刃卡进雪里", "Too early: still sideways, the toe edge caught", "Zu früh: noch quer, die Zehenkante hat verkantet"),
    next: t("等板头朝山下，再按{turn}", "Wait until the nose points downhill, then {turn}", "Warte, bis die Nose talwärts zeigt, dann {turn}"),
  },
  flat: {
    what: t("板放平直冲太久，板刃卡进雪里", "Flat and straight for too long: an edge caught", "Zu lange flach geradeaus: eine Kante hat verkantet"),
    next: t("板一抖，就用{steer}转弯", "When the board shakes, turn with {steer}", "Wenn das Board zittert, lenk mit {steer}"),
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
    next: t("在空中用{steer}调整，让板和绿箭头平行", "In the air use {steer} to line up with the green arrow", "Richte das Board in der Luft mit {steer} am grünen Pfeil aus"),
  },
};

/** Under the picture of the day: what one fell by most */
export const MOST: Record<Why, Text> = {
  edge: t("换刃太早", "changing edges too early", "zu früh umgekantet"),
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
  turn: t("板还横着：换早了容易摔", "still sideways: too early makes you fall", "noch quer: zu früh bringt dich zu Fall"),
  shape: t("路窄，转不开大弯", "too narrow for a full turn", "zu eng für eine ganze Kurve"),
  ice: t("还没上冰：先刹车减速", "before the ice: brake there", "vor dem Eis: dort bremsen"),
  switch: t("正在转弯，或前面有人", "in a turn, or somebody ahead", "in der Kurve oder wenn jemand da ist"),
  carve: t("前面有人，或有冰", "people or ice ahead", "vor Leuten oder Eis"),
  fall: t("还没摔：按了没用", "not falling: it does nothing", "ohne Sturz: bewirkt nichts"),
  rise: t("上面有人正冲下来", "somebody is coming down on you", "wenn von oben jemand kommt"),
  lift: t("椅子还没到；下车时", "chair not there yet; getting off", "Sessel noch nicht da; beim Aussteigen"),
};
