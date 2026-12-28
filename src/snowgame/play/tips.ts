/** How each move is ridden, and the word beside the keys the first two times. */
import type { Skill, Tier } from "../sim/skills";
import type { Hint } from "./hints";
import type { Lang } from "./words";

export type Text = Record<Lang, string>;

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** The recipe: what the hands do, and the move comes of it */
export const HOW: Record<Skill, Text> = {
  turn: t("按住一边，转圆了松手，地上变绿再按另一边", "Hold one side, let go when round, the other side on green", "Eine Seite halten, rund loslassen, bei Grün die andere"),
  shape: t("一直按住一边，转到板快横过来再松手", "Keep holding until the board is nearly across", "Halten, bis das Board fast quer steht"),
  traverse: t("按住一边别松，横着滑到雪道对面", "Hold one side all the way across the run", "Eine Seite halten, quer über die Piste"),
  ice: t("看见发蓝的冰，全松开，直着滑过去", "Blue ice ahead: let go of everything, straight over", "Blaues Eis: alles loslassen, gerade darüber"),
  carve: t("一边转弯，一边按住{low}", "Keep turning and hold {low}", "Weiterlenken und {low} halten"),
  "carve-link": t("弯转圆，松开{low}，换边再按住", "When round let go of {low}, change sides, hold it again", "Wenn rund, {low} loslassen, umlenken, wieder halten"),
  ollie: t("直着滑，按住{low}蓄力，松开起跳", "Going straight, hold {low}, let go to jump", "Geradeaus {low} halten, loslassen zum Springen"),
  "hop-half": t("跳起来，空中按住一边，转够半圈松手", "Jump, hold one side in the air, let go half round", "Springen, in der Luft eine Seite halten, nach halber Drehung los"),
  switch: t("跳转180落地后，换了脚在前，接着滑", "After a 180 you ride on, other foot first", "Nach dem 180er weiterfahren, anderer Fuß vorn"),
  slip: t("只按住{across}，直到停稳", "Hold only {across} until you stand", "Nur {across} halten, bis du stehst"),
  slipToe: t("面朝山上的弯里按住{across}，停稳", "In a turn that faces uphill hold {across} until you stand", "In der Kurve mit Blick zum Berg {across} halten, bis du stehst"),
  drift: t("滑得快时按住{across}，再加一个方向", "At speed hold {across} and steer to one side", "Bei Tempo {across} halten und zu einer Seite lenken"),
  leaf: t("快停下时，按住{across}，往左或右飘", "Almost stopped, hold {across} and steer left or right", "Fast im Stand {across} halten, dazu lenken"),
  leafToe: t("面朝山上停住，按住{across}往旁边飘", "Stopped facing uphill, hold {across} and drift aside", "Mit Blick zum Berg {across} halten und zur Seite pendeln"),
  fall: t("要摔的一瞬，点{low}", "The moment you tip over, tap {low}", "In dem Moment, wo du kippst, {low} tippen"),
  rise: t("躺着时连点{low}", "Lying there, tap {low} again and again", "Im Liegen mehrmals {low} tippen"),
  lift: t("圆圈变绿就{press}，下车时全松开", "Ring turns green: {press}. Getting off, let go", "Ring grün: {press}. Beim Aussteigen loslassen"),
};

export const TIER: Record<Tier, Text> = {
  arrows: t("只用方向", "Steering alone", "Nur lenken"),
  low: t("压低，弯就变刻滑", "Low in a turn: carving", "Tief in der Kurve: Carven"),
  spring: t("松开，弹起来", "Let go and spring up", "Loslassen und hochfedern"),
  across: t("把板横过来", "The board across", "Das Board quer"),
  always: t("摔了和坐缆车", "Falls and the lift", "Stürze und der Lift"),
};

/** Beside the keys, the first two times */
export const HINTS: Record<Hint, { keys: Text; thumbs: Text }> = {
  steer: {
    keys: t("按住 ← 或 → 转弯", "Hold ← or → to turn", "Zum Lenken ← oder → halten"),
    thumbs: t("左拇指往左或右推住", "Left thumb ← or →, and hold", "Linker Daumen ← oder →, halten"),
  },
  press: {
    keys: t("继续转，按住{low}", "Keep turning, hold {low}", "Weiterlenken, {low} halten"),
    thumbs: t("继续转，按住{low}", "Keep turning, hold {low}", "Weiterlenken, {low} halten"),
  },
  log: {
    keys: t("前面有横木，点{low}跳", "Log ahead: tap {low}", "Stamm voraus: {low} tippen"),
    thumbs: t("前面有横木，点{low}", "Log ahead: tap {low}", "Stamm voraus: {low} tippen"),
  },
  roll: {
    keys: t("快点{low}", "Quick, tap {low}", "Schnell {low} tippen"),
    thumbs: t("快点{low}", "Quick, tap {low}", "Schnell {low} tippen"),
  },
  rise: {
    keys: t("连点{low}，快起来", "Tap {low} again and again", "{low} mehrmals tippen"),
    thumbs: t("连点{low}", "Tap {low} again and again", "{low} mehrmals tippen"),
  },
  brake: {
    keys: t("快刹车，按住{across}", "Brake: hold {across}", "Bremsen: {across} halten"),
    thumbs: t("快刹车，按住{across}", "Brake: hold {across}", "Bremsen: {across} halten"),
  },
};

/** Around an exercise: whose turn it is, and how a key is pressed */
export const MEET = {
  yours: t("轮到你了。画面变慢时，照提示按或松手", "Your turn. When time slows, press or let go as it says", "Du bist dran. In Zeitlupe siehst du, was du drückst oder loslässt"),
  /** Metres of ice ahead */
  ahead: t("再滑 {m} 米就过冰了", "{m} m to the end of the ice", "noch {m} m bis zum Ende des Eises"),
  alone: t("再来一次，这回自己试", "Once more, now on your own", "Noch einmal, jetzt allein"),
  lost: t("再试一次", "Try again", "Versuch es noch einmal"),
  met: t("撞上了，不要紧。再来一次", "Bump! No harm done. Once more", "Rums! Nichts passiert. Noch einmal"),
  hold: t("按住", "Hold", "Halten"),
  tap: t("点一下", "Tap", "Tippen"),
  often: t("连点", "Tap again and again", "Mehrmals tippen"),
  keep: t("继续按住", "Keep holding", "Weiter halten"),
  free: t("什么都别按", "Press nothing", "Nichts drücken"),
  off: t("松开", "Let go of", "Loslassen:"),
  /** Keys still down from the last try; and one stands there with a key held */
  first: t("先松手，再开始", "Let go first, then it starts", "Erst loslassen, dann geht es los"),
  stuck: t("你停住了，松手就接着滑", "You have stopped. Let go to go on", "Du stehst. Loslassen, und es geht weiter"),
  touch: t("点一下屏幕", "Tap the screen", "Auf den Bildschirm tippen"),
  left: t("左拇指往左推住", "Left thumb ←, hold", "Linker Daumen ←, halten"),
  right: t("左拇指往右推住", "Left thumb →, hold", "Linker Daumen →, halten"),
  either: t("左拇指往一边推住", "Left thumb to one side, hold", "Linker Daumen zur Seite, halten"),
} as const satisfies Record<string, Text>;

export const PRAISE: Text = t("对了", "That is it", "Genau so");
