/** What a move is good for on a real slope, and the word beside its key the first two times. */
import type { Skill, Tier } from "../sim/skills";
import type { Hint } from "./hints";
import type { Lang } from "./words";

export type Text = Record<Lang, string>;

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** What one meets on the mountain that asks for this move */
export const WHEN: Record<Skill, Text> = {
  slip: t("太陡、太快，前面有人", "too steep, too fast, people ahead", "zu steil, zu schnell, Leute voraus"),
  slipToe: t("面朝山上，要停下来", "facing uphill, you want to stop", "Blick zum Berg, du willst anhalten"),
  leaf: t("路窄，或还不敢转弯", "a narrow run, or no turns yet", "enge Piste, oder noch keine Kurven"),
  leafToe: t("飘着时，想面朝山上", "drifting, to face uphill", "beim Pendeln, mit Blick zum Berg"),
  traverse: t("要去雪道另一边", "you want to get across the run", "du willst auf die andere Seite"),
  turn: t("地上变绿的时候", "when the snow turns green", "wenn der Schnee grün wird"),
  shape: t("坡变陡，越滑越快", "it gets steeper, you get faster", "es wird steiler, du wirst schneller"),
  ice: t("冰前刹慢，上冰全松开", "brake before it, on it let go", "vorher bremsen, darauf loslassen"),
  switch: t("路又宽又直：金币 ×2", "wide, straight runs: coins ×2", "breit und gerade: Münzen ×2"),
  carve: t("路宽，前面没人没冰", "a wide run, no people, no ice", "breite Piste, leer, eisfrei"),
  "carve-link": t("刻滑的弯走圆，键变绿", "the carve is round, the key green", "der Bogen ist rund, die Taste grün"),
  ollie: t("前面有横木，条带变绿", "a log ahead, the strip turns green", "Stamm voraus, der Streifen wird grün"),
  "hop-half": t("刚跳起来，还在往上", "just off the snow, still rising", "gerade abgesprungen, noch im Steigen"),
  "slide-half": t("反脚后松开方向，键变绿", "after a swap, arrows free, key green", "nach dem Wechsel, ohne Lenken, bei Grün"),
  butter: t("平地180后，键又变绿", "after a flat 180, green once more", "nach dem Flat 180, wieder bei Grün"),
  fall: t("身子一歪的那一下", "the moment you tip over", "in dem Moment, wo du kippst"),
  rise: t("躺着，上面没人下来", "lying there, nobody coming", "du liegst, und niemand kommt"),
  lift: t("圆圈变绿，椅子碰到腿", "green ring, chair at your legs", "grüner Ring, Sessel an den Beinen"),
};

export const TIER: Record<Tier, Text> = {
  stop: t("先站稳、停得下", "First: stand and stop", "Zuerst: stehen und anhalten"),
  go: t("再会左右走", "Then: drift and cross", "Dann: pendeln und queren"),
  bend: t("再会转弯", "Then: turn", "Dann: Kurven"),
  play: t("再会玩", "Then: play around", "Dann: spielen"),
  chain: t("最后会连：同一个键，再按一下", "Last: chain them, same key again", "Zuletzt: verbinden, gleiche Taste nochmal"),
  always: t("随时可学", "Any time", "Jederzeit"),
};

/** `{key}`: the move's key, or what stands on its round button */
export const HINTS: Record<Hint | "rise", { keys: Text; thumbs: Text }> = {
  steer: {
    keys: t("按住 ← 或 → 转弯", "Hold ← or → to turn", "Zum Lenken ← oder → halten"),
    thumbs: t("左拇指左右滑，按住转弯", "Slide your left thumb and hold", "Linken Daumen schieben und halten"),
  },
  drift: {
    keys: t("按住 ← 或 → 往旁边飘", "Hold ← or → to drift", "Zum Pendeln ← oder → halten"),
    thumbs: t("左拇指左右滑，往旁边飘", "Slide your left thumb to drift", "Linken Daumen schieben: pendeln"),
  },
  brake: {
    keys: t("想停？按住{slip}", "To stop, hold {slip}", "Anhalten? {slip} halten"),
    thumbs: t("想停？按住{slip}", "To stop, hold {slip}", "Anhalten? {slip} halten"),
  },
  book: {
    keys: t("想转弯？按 B 拿招式", "Want to turn? Press B", "Kurven fahren? Drück B"),
    thumbs: t("想转弯？点「招式」", "Want to turn? Tap Skills", "Kurven? Tippe auf Techniken"),
  },
  slip: {
    keys: t("快刹车，按住{key}", "Brake: hold {key}", "Bremsen: {key} halten"),
    thumbs: t("快刹车，按住{key}", "Brake: hold {key}", "Bremsen: {key} halten"),
  },
  leaf: {
    keys: t("路窄，按住{key}", "Tight spot? Hold {key}", "Engstelle? {key} halten"),
    thumbs: t("路窄，按住{key}", "Tight spot? Hold {key}", "Engstelle? {key} halten"),
  },
  turn: {
    keys: t("地上变绿，按{key}", "On green press {key}", "Bei Grün {key} drücken"),
    thumbs: t("地上变绿，点{key}", "On green tap {key}", "Bei Grün {key} antippen"),
  },
  help: {
    keys: t("快按{key}", "Quick, press {key}", "Schnell {key} drücken"),
    thumbs: t("快点{key}", "Quick, tap {key}", "Schnell {key} antippen"),
  },
  rise: {
    keys: t("连按{key}，快起来", "Tap {key} again and again", "{key} mehrmals drücken"),
    thumbs: t("连点{key}", "Tap {key} again and again", "{key} mehrmals antippen"),
  },
  carve: {
    keys: t("路宽没人，按{key}刻滑", "Wide and empty: {key} to carve", "Viel Platz: {key} zum Carven"),
    thumbs: t("路宽没人，点{key}", "Wide and empty: tap {key}", "Viel Platz: {key} antippen"),
  },
  switch: {
    keys: t("按{key}，换只脚在前", "{key}: other foot first", "{key}: anderer Fuß vorn"),
    thumbs: t("点{key}，换只脚在前", "Tap {key}: other foot first", "{key}: anderer Fuß vorn"),
  },
  log: {
    keys: t("前面有横木，按{key}跳", "Log ahead: {key} to jump", "Stamm voraus: {key} zum Springen"),
    thumbs: t("前面有横木，点{key}", "Log ahead: tap {key}", "Stamm voraus: {key} antippen"),
  },
  link: {
    keys: t("再按{key}，倒向另一边", "{key} again: other edge", "Nochmal {key}: andere Kante"),
    thumbs: t("再点{key}，倒向另一边", "Tap {key}: other edge", "{key} antippen: andere Kante"),
  },
  half: {
    keys: t("再按{key}，空中转半圈", "{key} again: half a turn", "Nochmal {key}: halbe Drehung"),
    thumbs: t("再点{key}，空中转半圈", "Tap {key}: half a turn", "{key} antippen: halbe Drehung"),
  },
  slide: {
    keys: t("松开方向，再按{key}转半圈", "Stop steering, {key} again: spin", "Nicht lenken, nochmal {key}: drehen"),
    thumbs: t("松开方向，再点{key}", "Stop steering, tap {key}", "Nicht lenken, {key} antippen"),
  },
  butter: {
    keys: t("松开方向，再按{key}压板尾转", "Stop steering, {key} again: tail spin", "Nicht lenken, nochmal {key}: Tail"),
    thumbs: t("松开方向，再点{key}", "Stop steering, tap {key}", "Nicht lenken, {key} antippen"),
  },
  hop: {
    keys: t("按{key}跳", "{key} to hop", "Zum Springen {key}"),
    thumbs: t("点{key}跳", "Tap {key} to hop", "Zum Springen {key} antippen"),
  },
};

/** How a move is used out on the piste, said when it has just been taken */
export const USE: Record<Skill | "drift", Text> = {
  slip: t("按住{slip}停下", "Hold {slip} to stop", "Zum Anhalten {slip} halten"),
  leaf: t("按住{leaf}，再左右转向", "Hold {leaf} and steer left or right", "{leaf} halten, nach links oder rechts lenken"),
  /** The leaf of somebody who does nothing but drift as yet */
  drift: t("现在荡得更远", "You drift further now", "Du pendelst jetzt weiter"),
  turn: t("松手，地上变绿就按{turn}", "Let go; when the snow turns green, press {turn}", "Loslassen; wird der Schnee grün, {turn} drücken"),
  fall: t("要摔时{fall}一亮就按", "Press {fall} the moment you start to fall", "{fall} drücken, sobald du kippst"),
  rise: t("躺着连按{rise}", "While down, tap {rise} again and again", "Im Liegen {rise} mehrmals drücken"),
  lift: t("圆圈变绿就{press}；下车时什么都别按", "Ring turns green: {press}. Getting off: press nothing", "Ring grün: {press}. Beim Aussteigen nichts drücken"),
  slipToe: t("面朝山上时，刹车更稳", "Braking holds better facing uphill", "Mit Blick zum Berg bremst du stabiler"),
  leafToe: t("按住{leaf}，再按{turn}，面朝山上飘", "Hold {leaf} and press {turn} to drift facing uphill", "{leaf} halten und {turn}: pendeln mit Blick zum Berg"),
  traverse: t("横穿雪道，速度留得住", "Crossing the slope you keep your speed", "Beim Queren behältst du dein Tempo"),
  shape: t("圆弯走完再换刃，多一枚金币", "Finish a round turn, then change: one more coin", "Runde Kurve, dann Kante wechseln: eine Münze mehr"),
  ice: t("冰前按住{slip}减速，上冰全松开，回到雪上再刹", "Hold {slip} before ice, let go of everything on it, brake after it", "Vor Eis {slip} halten, auf dem Eis alles loslassen, danach bremsen"),
  carve: t("滑着随时按{carve}。换刃越漂亮，刻得越久越快", "Press {carve} whenever you ride. Clean edge changes make it longer and faster", "{carve} geht immer beim Fahren. Saubere Kantenwechsel machen es länger und schneller"),
  "carve-link": t("刻滑时再按{carve}换边。等键变绿再按，越接越快、越久", "While carving press {carve} again to change sides. On green you get faster each time", "Beim Carven nochmal {carve}: andere Seite. Bei Grün wirst du jedes Mal schneller"),
  ollie: t("按{ollie}起跳。横木前的条带变绿就按", "{ollie} to jump. Before a log, when the strip turns green", "{ollie} zum Springen. Vor einem Stamm, wenn der Streifen grün wird"),
  "hop-half": t("按{ollie}跳起来，马上再按一下", "Press {ollie} to jump, then again as you rise", "{ollie} zum Springen, noch im Steigen nochmal"),
  "slide-half": t("按{switch}换脚，键变绿就再按一下", "Press {switch} to swap feet, and again on green", "{switch} zum Wechseln, bei Grün nochmal"),
  butter: t("按{switch}换脚，变绿再按，再变绿再按", "Press {switch}, then twice more, each time it turns green", "{switch} drücken, dann noch zweimal, jeweils bei Grün"),
  switch: t("按{switch}换只脚在前，金币翻倍", "{switch}: other foot first, coins ×2", "{switch}: anderer Fuß vorn, Münzen ×2"),
};

/** Around an exercise: whose turn it is, and how a key is pressed */
export const MEET = {
  yours: t("轮到你了。画面变慢时，照提示按或松手", "Your turn. When time slows, press or let go as it says", "Du bist dran. In Zeitlupe siehst du, was du drückst oder loslässt"),
  /** Metres of ice ahead */
  ahead: t("再滑 {m} 米就过冰了", "{m} m to the end of the ice", "noch {m} m bis zum Ende des Eises"),
  alone: t("再来一次，这回自己试", "Once more, now on your own", "Noch einmal, jetzt allein"),
  lost: t("这样不行，重来一次", "That leads nowhere. Once more", "So geht es nicht. Noch einmal"),
  met: t("撞上了，不要紧。再来一次", "Bump! No harm done. Once more", "Rums! Nichts passiert. Noch einmal"),
  hold: t("按住", "Hold", "Halten"),
  tap: t("按", "Press", "Drücken"),
  often: t("连按", "Tap again and again", "Mehrmals drücken"),
  keep: t("继续按住", "Keep holding", "Weiter halten"),
  free: t("什么都别按", "Press nothing", "Nichts drücken"),
  off: t("松开", "Let go of", "Loslassen:"),
  /** Keys still down from the last try; and one stands there with a key held */
  first: t("先松手，再开始", "Let go first, then it starts", "Erst loslassen, dann geht es los"),
  stuck: t("你停住了，松手就接着滑", "You have stopped. Let go to go on", "Du stehst. Loslassen, und es geht weiter"),
  touch: t("点一下屏幕", "Tap the screen", "Auf den Bildschirm tippen"),
  left: t("左拇指往左推住", "Left thumb ←, hold", "Linker Daumen ←, halten"),
  right: t("左拇指往右推住", "Left thumb →, hold", "Linker Daumen →, halten"),
} as const satisfies Record<string, Text>;

export const PRAISE: Text = t("对了", "That is it", "Genau so");
