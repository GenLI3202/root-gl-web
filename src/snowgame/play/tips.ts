/** What a move is good for on a real slope, and the word beside its key the first two times. */
import type { Skill, Tier } from "../sim/skills";
import type { Hint } from "./hints";
import type { Lang } from "./words";

export type Text = Record<Lang, string>;

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** What one meets on the mountain that asks for this move */
export const WHEN: Record<Skill, Text> = {
  slip: t("这一段太陡，不敢滑", "A stretch too steep to ride", "Dieses Stück ist dir zu steil"),
  slipToe: t("后刃滑久了，腿酸", "Legs tired from the heel edge", "Müde Beine von der Fersenkante"),
  leaf: t("还不敢转弯，前面有人", "Someone ahead, and no turns yet", "Jemand vor dir, noch keine Kurven"),
  leafToe: t("面朝山上，想往旁边挪", "Facing uphill, you need to move over", "Du schaust bergauf und willst rüber"),
  traverse: t("缆车站在雪道另一边", "The lift is across the slope", "Der Lift ist auf der anderen Seite"),
  turn: t("快到雪道边了", "You are near the edge of the run", "Der Pistenrand kommt näher"),
  shape: t("坡变陡，越滑越快", "It gets steeper, you get faster", "Es wird steiler, du wirst schneller"),
  ice: t("前面发灰发亮，是冰", "Grey and shiny ahead: ice", "Grau und glänzend voraus: Eis"),
  switch: t("转过头了，板尾朝前", "Your back foot is in front now", "Dein hinterer Fuß ist jetzt vorn"),
  carve: t("刚压过的宽道，没有人", "Wide, empty, freshly groomed", "Frisch präpariert, breit und leer"),
  fall: t("身子一歪，要倒了", "You are losing your balance", "Du verlierst das Gleichgewicht"),
  rise: t("摔在雪道中间", "You fell in the middle of the run", "Du liegst mitten auf der Piste"),
  lift: t("排到你了，椅子来了", "Your turn, here comes the chair", "Du bist dran, der Sessel kommt"),
};

export const TIER: Record<Tier, Text> = {
  stop: t("先站稳、停得下", "First: stand and stop", "Zuerst: stehen und anhalten"),
  go: t("再会左右走", "Then: drift and cross", "Dann: pendeln und queren"),
  bend: t("再会转弯", "Then: turn", "Dann: Kurven"),
  play: t("最后会玩", "Last: play around", "Zuletzt: für Könner"),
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
    keys: t("太快了？按住{key}", "Too fast? Hold {key}", "Zu schnell? {key} halten"),
    thumbs: t("太快了？按住{key}", "Too fast? Hold {key}", "Zu schnell? {key} halten"),
  },
  leaf: {
    keys: t("路窄，按住{key}", "Tight spot? Hold {key}", "Engstelle? {key} halten"),
    thumbs: t("路窄，按住{key}", "Tight spot? Hold {key}", "Engstelle? {key} halten"),
  },
  turn: {
    keys: t("板头朝山下，按{key}", "Pointing downhill? Press {key}", "Gerade bergab? {key} drücken"),
    thumbs: t("板头朝山下，点{key}", "Pointing downhill? Tap {key}", "Gerade bergab? {key} antippen"),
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
    keys: t("攒满了，按{key}", "Ready: press {key}", "Bereit: {key} drücken"),
    thumbs: t("攒满了，点{key}", "Ready: tap {key}", "Bereit: {key} antippen"),
  },
  switch: {
    keys: t("按{key}，换只脚在前", "{key}: other foot first", "{key}: anderer Fuß vorn"),
    thumbs: t("点{key}，换只脚在前", "Tap {key}: other foot first", "{key}: anderer Fuß vorn"),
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
  turn: t("松手，板头朝山下时按{turn}", "Let go; as the board points downhill, press {turn}", "Loslassen; zeigt das Board bergab, {turn} drücken"),
  fall: t("要摔时{fall}一亮就按", "Press {fall} the moment you start to fall", "{fall} drücken, sobald du kippst"),
  rise: t("躺着连按{rise}", "While down, tap {rise} again and again", "Im Liegen {rise} mehrmals drücken"),
  lift: t("圆圈变绿就{press}；下车时什么都别按", "Ring turns green: {press}. Getting off: press nothing", "Ring grün: {press}. Beim Aussteigen nichts drücken"),
  slipToe: t("面朝山上时，刹车更稳", "Braking holds better facing uphill", "Mit Blick zum Berg bremst du stabiler"),
  leafToe: t("飘着走时按{turn}，换到前刃", "Press {turn} while drifting to change edges", "Beim Pendeln {turn} drücken: auf die Zehenkante"),
  traverse: t("横穿雪道，速度留得住", "Crossing the slope you keep your speed", "Beim Queren behältst du dein Tempo"),
  shape: t("圆弯走完再换刃，多一枚金币", "Finish a round turn, then change: one more coin", "Runde Kurve, dann Kante wechseln: eine Münze mehr"),
  ice: t("冰面不那么滑了", "Ice is less slippery now", "Eis ist jetzt weniger glatt"),
  carve: t("转五个漂亮弯，{carve}一亮就按", "After five clean turns {carve} lights up: press it", "Nach fünf sauberen Schwüngen leuchtet {carve}: drücken"),
  switch: t("按{switch}换只脚在前，金币翻倍", "{switch}: other foot first, coins ×2", "{switch}: anderer Fuß vorn, Münzen ×2"),
};

/** Said when a move has just been taken on the way: the carve comes ready to be tried */
export const TAKEN: Partial<Record<Skill, Text>> = {
  carve: t("现在就按{key}试试", "Try {key} now", "Probier jetzt {key}"),
};

/** Around an exercise: whose turn it is, and how a key is pressed */
export const MEET = {
  yours: t("轮到你了", "Your turn", "Jetzt du"),
  alone: t("再来一次，这回不提示", "Once more, without a word", "Noch einmal, ohne Hilfe"),
  lost: t("这样不行，重来一次", "That leads nowhere. Once more", "So geht es nicht. Noch einmal"),
  met: t("撞上了，不要紧。再来一次", "Bump! No harm done. Once more", "Rums! Nichts passiert. Noch einmal"),
  hold: t("按住", "Hold", "Halten"),
  tap: t("按", "Press", "Drücken"),
  often: t("连按", "Tap again and again", "Mehrmals drücken"),
  free: t("松手", "Let go", "Loslassen"),
  touch: t("点一下屏幕", "Tap the screen", "Auf den Bildschirm tippen"),
  left: t("左拇指往左推住", "Left thumb ←, hold", "Linker Daumen ←, halten"),
  right: t("左拇指往右推住", "Left thumb →, hold", "Linker Daumen →, halten"),
} as const satisfies Record<string, Text>;

export const PRAISE: Text = t("对了", "That is it", "Genau so");
