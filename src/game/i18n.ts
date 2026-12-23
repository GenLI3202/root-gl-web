/** Interface text of the game in the three languages of the site. */

import type { CardId } from "./play/cards";

export type GameLocale = "en" | "zh" | "de";

export interface GameStrings {
  title: string;
  tagline: string;
  description: string;
  loading: string;
  unsupported: string;
  /** Shown when the game's script did not arrive or broke while starting. */
  failed: string;
  home: string;
  start: string;
  paused: string;
  resume: string;
  /** The same on a touch screen. */
  resumeTouch: string;
  /** What each key does, or each thumb, listed while the game is paused: a key and its use. */
  keys: readonly (readonly [string, string])[];
  keysTouch: readonly (readonly [string, string])[];
  settings: string;
  sound: string;
  reduceFlashing: string;
  autoBrake: string;
  page: string;
  pageEmpty: string;
  pageSave: string;
  pageNew: string;
  pageBack: string;
  pageOlder: string;
  pageNewer: string;
  pageKept: string;
  /** "{n}" is the number of made shots on the page. */
  pageMade: string;
  /** "{n}" is the number of the page. */
  pageNumber: string;
  kindDunk: string;
  kindSwish: string;
  kindBeyond: string;
  /** A basket through one of the hoops in the tunnel's walls, into the universe beyond it. */
  kindWallPixel: string;
  kindWallNeon: string;
  kindWallScrap: string;
  kindDipper: string;
  kindCourt: string;
  /** A basket on the ring court from beyond the line. */
  kindThree: string;
  kindDance: string;
  kindAlleyoop: string;
  hintFly: string;
  hintPluck: string;
  /** The same for a planet off screen, with an arrow pointing to it. */
  hintPluckAway: string;
  hintPluckAwayTouch: string;
  hintDribble: string;
  hintDribbleTouch: string;
  hintString: string;
  inkPots: string;
  slowTime: string;
  hintAim: string;
  /** In front of the hoop with the ball in hand: a tap is a dunk. */
  hintDunk: string;
  hintRing: string;
  hintRingTouch: string;
  hintFree: string;
  /** Where to dunk, and how to get there. */
  hintNear: string;
  /** Slow time was asked for: without the ink, and without a ball in hand. */
  hintNoInk: string;
  hintNoBall: string;
  hintNearTouch: string;
  hintShoot: string;
  /** Shown while an echo of the player flies and the ball is in the hand. */
  hintEcho: string;
  /** Shown while the player stands on Saturn's rings with the ball. */
  hintCourt: string;
  hintCourtTouch: string;
  hintRewind: string;
  hintSolver: string;
  /** While the solver shows the throws it tried, before it makes its own. */
  hintSolving: string;
  hintSolvingTouch: string;
  hintReturn: string;
  hintLake: string;
  /** The same hints for fingers: used once a touch has been seen. */
  hintFlyTouch: string;
  hintPluckTouch: string;
  hintAimTouch: string;
  hintRewindTouch: string;
  /** Names of the planets, Mercury to Pluto. */
  planets: string[];
  /** Shown when the solver finds no throw from where the player floats. */
  noShot: string;
  /** Labels on the hoop and on the lake overhead. */
  hoop: string;
  lake: string;
  ink: string;
  homeSky: string;
  /** The tunnel between the universes, and the names called out on entering one. */
  tunnel: string;
  /** The Dipper, and its seven stars from the outer lip of the bowl to the end of the handle. */
  dipper: string;
  dipperStars: string[];
  /** The court on Saturn's rings. */
  court: string;
  /** The three suns on their figure of eight. */
  dance: string;
  uniPixel: string;
  uniNeon: string;
  uniScrap: string;
  /** The hoops cut in the tunnel's walls that lead to those three, as seen from home. */
  wallPixel: string;
  wallNeon: string;
  wallScrap: string;
  /** The button that starts the timed game, and its result: "{n}" baskets, "{best}" the best so far. */
  timedStart: string;
  /** The page at the end of a timed game. "{n}" is the count, "{s}" the seconds, "{best}" the best. */
  resultsTitle: string;
  resultsMade: string;
  resultsNone: string;
  resultsBest: string;
  resultsRecord: string;
  resultsAgain: string;
  resultsHome: string;
  timedResult: string;
  stateCruise: string;
  statePluck: string;
  stateHold: string;
  stateAim: string;
  stateFlight: string;
  stateRewind: string;
  made: string;
  missed: string;
  skip: string;
  /** The opening's caption on a touch screen. */
  skipTouch: string;
  touchMove: string;
  touchAim: string;
  touchGrab: string;
  touchShoot: string;
  touchRewind: string;
  touchSolve: string;
  solverTitle: string;
  /**
   * The solver's show tells one quantity a step: a label and a value for each row of its panel,
   * and a sentence while it is told. "{d}" is the distance from the hand to the hoop, "{v}" the
   * speed, "{a}" the degrees off the straight line, "{t}" the seconds of flight, "{g}" how far
   * gravity bends the line, "{w}" the speed at the hoop, "{body}" the body that pulls hardest,
   * "{o}" how far from the centre the ball goes through and "{r}" how far it may.
   */
  solverRelease: string;
  solverReleaseValue: string;
  solverReleaseSay: string;
  solverSpeed: string;
  solverSpeedValue: string;
  solverSpeedSay: string;
  solverPull: string;
  solverPullValue: string;
  solverPullSay: string;
  solverIn: string;
  solverInValue: string;
  solverInSay: string;
  /** Said while the flights the solver tried are drawn. */
  solverTrySay: string;
  /** The sun, as "{body}". */
  solverSun: string;
  /** Over the list of cards in the book: "{n}" made of "{all}". */
  cardsTitle: string;
  /** Over the name of a card just made. */
  cardMade: string;
  /** Each card's name, and how to make it. */
  cards: Record<CardId, readonly [string, string]>;
  kindSolver: string;
  touchBounce: string;
  touchSlow: string;
  moreSettings: string;
}

export const GAME_STRINGS: Record<GameLocale, GameStrings> = {
  en: {
    title: "Pluck a Star",
    tagline: "Basketball inside a comic that is still being printed.",
    description:
      "Fly a jetpack through the solar system, pluck a planet, and shoot it through a ring of fire. Every made shot is printed as a comic panel.",
    loading: "Inking the sky…",
    unsupported: "This game needs WebGL 2. Your browser or device does not offer it.",
    failed: "The game did not start. Reload the page to try again.",
    home: "Back to the valley",
    start: "Click to start",
    paused: "Paused",
    resume: "Click to carry on",
    resumeTouch: "Tap to carry on",
    keys: [
      ["W A S D", "fly"],
      ["E", "pluck"],
      ["Space / C", "up / down"],
      ["Click, hold", "wind up"],
      ["Shift", "boost"],
      ["F", "the game throws"],
      ["Mouse", "look"],
      ["R, hold", "rewind"],
      ["B", "bounce"],
      ["V, hold", "slow time"],
      ["T", "60 s game"],
      ["G", "this page"],
    ],
    keysTouch: [
      ["Left thumb", "fly"],
      ["Right thumb", "look"],
      ["Shoot, hold", "wind up"],
      ["Auto", "the game throws"],
      ["Rewind, hold", "rewind"],
    ],
    settings: "Settings",
    sound: "Sound",
    reduceFlashing: "Reduce flashing",
    autoBrake: "Auto brake",
    page: "This page",
    pageEmpty: "Nothing printed yet. Every made shot becomes a panel of this page.",
    pageSave: "Save as image",
    pageNew: "Close this page, start a new one",
    pageBack: "Back to the game",
    pageOlder: "Older page",
    pageNewer: "Newer page",
    pageKept: "Pages stay in this browser, the newest twelve. Nothing is uploaded.",
    pageMade: "{n} made",
    pageNumber: "No. {n}",
    kindDunk: "dunk",
    kindSwish: "swish",
    kindBeyond: "through the door",
    kindWallPixel: "through the wall into 8-bit",
    kindWallNeon: "through the wall into neon city",
    kindWallScrap: "through the wall into the scrapbook",
    kindDipper: "into the Dipper",
    kindCourt: "on the ring court",
    kindThree: "a three on the rings",
    kindDance: "between three suns",
    kindAlleyoop: "alley-oop",
    hintFly: "W A S D fly · Space up · C down · Shift boost · mouse looks",
    hintPluck: "E or click plucks the ringed planet",
    hintPluckAway: "E or click plucks the planet at the arrow",
    hintPluckAwayTouch: "Tap Pluck to pluck the planet at the arrow",
    hintDribble: "B bounces the ball off the string · in time, it fills the ink",
    hintDribbleTouch: "Tap Bounce in time: the string fills the ink",
    hintString: "Fly close to an orbit line to bounce the ball on it",
    inkPots: "Ink",
    slowTime: "slow time",
    hintAim: "Hold the mouse button to wind up",
    hintDunk: "Throw now: dunk",
    hintRing: "Move the mouse until the crosshair sits in the yellow circle",
    hintRingTouch: "Drag on the right until the crosshair sits in the yellow circle",
    hintFree: "Let go to throw · the line shows where it goes",
    hintNear: "W flies: get close to the ring and dunk",
    hintNearTouch: "Drag on the left to fly close to the ring",
    hintNoInk: "Not full yet · baskets fill the ink",
    hintNoBall: "Slow time needs a ball in hand",
    hintShoot: "Let go in the yellow",
    hintEcho: "That outline is you a moment ago · pass it the ball",
    hintCourt: "On the rings: run with W A S D, Space jumps · throw through the gate",
    hintCourtTouch: "On the rings: left thumb runs · look up and push to jump",
    hintRewind: "Missed? Hold R to rewind",
    hintSolver: "F: the game throws for you",
    hintSolving: "The game shows its tries · F throws now",
    hintSolvingTouch: "The game shows its tries · Auto throws now",
    hintReturn: "Q sends the ball home",
    hintLake: "Fly up into the lake to go back to the valley",
    hintFlyTouch: "Left thumb flies · right thumb looks",
    hintPluckTouch: "Tap Pluck to pluck the ringed planet",
    hintAimTouch: "Hold Shoot to wind up, or tap Auto",
    hintRewindTouch: "Missed? Hold Rewind",
    planets: ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
    noShot: "No way in from here",
    hoop: "Hoop",
    lake: "To the valley",
    ink: "Ink pool",
    tunnel: "Tunnel",
    dipper: "The Dipper",
    dipperStars: ["Dubhe", "Merak", "Phecda", "Megrez", "Alioth", "Mizar", "Alkaid"],
    court: "Ring court",
    dance: "Three suns",
    uniPixel: "8-BIT",
    uniNeon: "NEON CITY",
    uniScrap: "SCRAPBOOK",
    wallPixel: "Pixel hoop",
    wallNeon: "Neon hoop",
    wallScrap: "Paper hoop",
    timedStart: "60 s game",
    resultsTitle: "Time!",
    resultsMade: "{n} in {s} seconds",
    resultsNone: "Nothing went in this time.",
    resultsBest: "Best on this device: {best}",
    resultsRecord: "A new best",
    resultsAgain: "Play again",
    resultsHome: "Back to the valley",
    timedResult: "{n} in 60 s · best {best}",
    homeSky: "Home sky",
    stateCruise: "Cruising",
    statePluck: "Plucking",
    stateHold: "Ball in hand",
    stateAim: "Aiming",
    stateFlight: "Ball in flight",
    stateRewind: "Rewinding",
    made: "In!",
    missed: "Missed",
    skip: "Any key skips",
    skipTouch: "Tap to skip",
    touchMove: "Move",
    touchAim: "Drag to look",
    touchGrab: "Pluck",
    touchShoot: "Shoot",
    touchRewind: "Rewind",
    touchSolve: "Auto",
    solverTitle: "Shooting method",
    solverRelease: "Release",
    solverReleaseValue: "{d} away",
    solverReleaseSay: "The ball leaves the hand {d} from the hoop.",
    solverSpeed: "Speed",
    solverSpeedValue: "{v} · {a}° off",
    solverSpeedSay: "At {v}, aimed {a}° off the straight line: gravity will bend it back.",
    solverPull: "Gravity",
    solverPullValue: "bends {g}",
    solverPullSay: "In {t} s of flight gravity bends it {g} off the straight line and takes its speed from {v} to {w}; {body} pulls hardest.",
    solverIn: "In",
    solverInValue: "{o} < {r}",
    solverInSay: "It passes {o} from the centre, inside the {r} the rim leaves, and from the front: in.",
    solverTrySay: "Each try turns the aim by how far the last one missed.",
    solverSun: "the Sun",
    cardsTitle: "Great moments {n}/{all}",
    cardMade: "Great moment",
    cards: {
      string: ["Thirty on the string", "Bounce the ball thirty times in a row on an orbit line."],
      sling: ["Slingshot", "Throw close past a planet and on into the Sun's hoop."],
      dipper: ["Jupiter in the Dipper", "Put Jupiter through the Dipper."],
      echo: ["Alley-oop with yourself", "Let your own echo catch the ball and put it in."],
      hole: ["By the black hole", "In the ink pool, score from where the black hole slows time."],
      nine: ["All nine", "Score with each of the nine planets."],
      door: ["Through the paper", "Throw through the torn-paper door into the ink pool."],
      ring: ["Three on the rings", "On Saturn's rings, put one through the gate from beyond the line."],
      dance: ["Between three suns", "Put a ball through the ring among the three suns."],
      wall: ["Through the wall", "From inside the tunnel, score through a hoop in one of its walls."],
      flip: ["Upside down", "In the scrapbook, score while gravity is turned over."],
      timed: ["Ten in a minute", "Make ten in one 60-second game."],
    },
    kindSolver: "solved",
    touchBounce: "Bounce",
    touchSlow: "Slow",
    moreSettings: "Settings",
  },
  zh: {
    title: "摘星",
    tagline: "在一本正在印刷的漫画里打球。",
    description: "背着火箭在太阳系里飞，把行星摘下来当球，投进太阳的日冕环。每进一个球，印成一格漫画。",
    loading: "正在给夜空上墨…",
    unsupported: "这个游戏需要 WebGL 2，你的浏览器或设备不支持。",
    failed: "游戏没能启动。刷新页面再试一次。",
    home: "回山谷",
    start: "点一下开始",
    paused: "已暂停",
    resume: "点一下继续",
    resumeTouch: "点一下继续",
    keys: [
      ["W A S D", "飞"],
      ["E", "摘星"],
      ["空格 / C", "上升 / 下降"],
      ["按住鼠标", "蓄力"],
      ["Shift", "加速"],
      ["F", "让游戏替你投"],
      ["鼠标", "转向"],
      ["按住 R", "倒带"],
      ["B", "拍球"],
      ["按住 V", "慢下来"],
      ["T", "60 秒计时赛"],
      ["G", "这一页"],
    ],
    keysTouch: [
      ["左手拇指", "飞"],
      ["右手拇指", "转向"],
      ["按住「投」", "蓄力"],
      ["点「代投」", "让游戏替你投"],
      ["按住「倒带」", "倒带"],
    ],
    settings: "设置",
    sound: "声音",
    reduceFlashing: "减少闪烁",
    autoBrake: "自动刹车",
    page: "这一页",
    pageEmpty: "还没印出东西。每进一球，这一页多一格。",
    pageSave: "存成图片",
    pageNew: "收起这一页，另起一页",
    pageBack: "回到球场",
    pageOlder: "上一页",
    pageNewer: "下一页",
    pageKept: "这些页只留在这个浏览器里，最近十二页。不上传。",
    pageMade: "进了 {n} 球",
    pageNumber: "第 {n} 页",
    kindDunk: "扣篮",
    kindSwish: "空心",
    kindBeyond: "穿门",
    kindWallPixel: "穿墙进八位机",
    kindWallNeon: "穿墙进霓虹城",
    kindWallScrap: "穿墙进剪贴簿",
    kindDipper: "落进北斗",
    kindCourt: "环上进球",
    kindThree: "环上三分",
    kindDance: "穿过三星",
    kindAlleyoop: "空接",
    hintFly: "W A S D 飞 · 空格上升 · C 下降 · Shift 加速 · 鼠标转向",
    hintPluck: "按 E 或点一下，摘下圈住的那颗行星",
    hintPluckAway: "按 E 或点一下，摘下箭头指的那颗行星",
    hintPluckAwayTouch: "点「摘」，摘下箭头指的那颗行星",
    hintDribble: "按 B 把球拍在弦上 · 踩着点拍，攒油墨",
    hintDribbleTouch: "踩着点按「拍」：弦会攒出油墨",
    hintString: "飞到一条轨道线旁边，才能在上面拍球",
    inkPots: "油墨",
    slowTime: "慢下来",
    hintAim: "按住鼠标蓄力",
    hintDunk: "现在出手：扣篮",
    hintRing: "移动鼠标，把准星移进黄圈",
    hintRingTouch: "右手拖动，把准星移进黄圈",
    hintFree: "松手出手 · 虚线是球要走的路",
    hintNear: "按 W 飞近火环，扣进去",
    hintNearTouch: "左手拖动，飞到火环跟前",
    hintNoInk: "墨还没攒够 · 进球就有墨",
    hintNoBall: "手里有球，时间才慢得下来",
    hintShoot: "到黄色那段松手",
    hintEcho: "那个线框是刚才的你 · 把球传给它",
    hintCourt: "土星环上：W A S D 跑，空格起跳 · 把球投过环上的门",
    hintCourtTouch: "土星环上：左手拇指跑 · 抬头再推就是起跳",
    hintRewind: "没进？按住 R 倒带",
    hintSolver: "按 F：让游戏替你投",
    hintSolving: "这是游戏试过的投法 · 按 F 马上投",
    hintSolvingTouch: "这是游戏试过的投法 · 点「代投」马上投",
    hintReturn: "按 Q 把球还回去",
    hintLake: "往上飞进湖里，就回山谷",
    hintFlyTouch: "左手拇指飞 · 右手拇指转向",
    hintPluckTouch: "点「摘」，摘下圈住的那颗行星",
    hintAimTouch: "按住「投」蓄力，或点「代投」",
    hintRewindTouch: "没进？按住「倒带」",
    planets: ["水星", "金星", "地球", "火星", "木星", "土星", "天王星", "海王星", "冥王星"],
    noShot: "从这里投不进",
    hoop: "筐",
    lake: "回山谷",
    ink: "墨池",
    tunnel: "隧道",
    dipper: "北斗",
    dipperStars: ["天枢", "天璇", "天玑", "天权", "玉衡", "开阳", "摇光"],
    court: "土星环球场",
    dance: "三星之舞",
    uniPixel: "八位机",
    uniNeon: "霓虹城",
    uniScrap: "剪贴簿",
    wallPixel: "像素筐",
    wallNeon: "霓虹筐",
    wallScrap: "剪纸筐",
    timedStart: "60 秒计时赛",
    resultsTitle: "时间到",
    resultsMade: "{s} 秒进了 {n} 个",
    resultsNone: "这一局一个没进。",
    resultsBest: "本机最好成绩：{best}",
    resultsRecord: "新纪录",
    resultsAgain: "再来一局",
    resultsHome: "回山谷",
    timedResult: "60 秒进 {n} 个 · 最好 {best}",
    homeSky: "回本宇宙",
    stateCruise: "巡航",
    statePluck: "摘星",
    stateHold: "球在手里",
    stateAim: "瞄准",
    stateFlight: "球在飞",
    stateRewind: "倒带",
    made: "中！",
    missed: "没进",
    skip: "按任意键跳过",
    skipTouch: "点一下跳过",
    touchMove: "移动",
    touchAim: "拖动转向",
    touchGrab: "摘",
    touchShoot: "投",
    touchRewind: "倒带",
    touchSolve: "代投",
    solverTitle: "打靶法",
    solverRelease: "出手点",
    solverReleaseValue: "离筐 {d}",
    solverReleaseSay: "球从手里出发，离筐 {d}。",
    solverSpeed: "速度",
    solverSpeedValue: "{v} · 偏 {a}°",
    solverSpeedSay: "出手速度 {v}，故意偏开直线 {a}°：引力会把它拉回来。",
    solverPull: "引力",
    solverPullValue: "拉弯 {g}",
    solverPullSay: "飞了 {t} 秒，引力把它从直线上拉弯 {g}，速度也从 {v} 变成 {w}；拉得最狠的是{body}。",
    solverIn: "进",
    solverInValue: "{o} < {r}",
    solverInSay: "穿过筐面时离圆心 {o}，没超出筐沿留下的 {r}，又是从正面进：进了。",
    solverTrySay: "每投一次，按上一投偏了多少修正方向。",
    solverSun: "太阳",
    cardsTitle: "名场面 {n}/{all}",
    cardMade: "名场面",
    cards: {
      string: ["弦上三十拍", "在一条轨道弦上连着拍三十下。"],
      sling: ["借力", "让球擦着一颗行星飞过，再进太阳的筐。"],
      dipper: ["木入北斗", "把木星投进北斗。"],
      echo: ["和自己空接", "让自己的回声接住球，再送进筐。"],
      hole: ["黑洞边", "在墨池里，从黑洞把时间拖慢的地方投进。"],
      nine: ["九星都进过", "九颗行星，每一颗都投进过。"],
      door: ["破纸而入", "穿过撕纸门，投进墨池。"],
      ring: ["环上三分", "在土星环上，从三分线外投过环上的门。"],
      dance: ["三星之间", "把球投过三颗太阳之间的那个环。"],
      wall: ["穿墙", "在隧道里，投进墙上的筐，进到另一个宇宙。"],
      flip: ["倒着进", "在剪贴簿里，趁引力倒过来的时候投进。"],
      timed: ["一分钟十个", "一局 60 秒计时赛里投进十个。"],
    },
    kindSolver: "求解器",
    touchBounce: "拍",
    touchSlow: "慢",
    moreSettings: "设置",
  },
  de: {
    title: "Sternpflücken",
    tagline: "Basketball in einem Comic, der gerade gedruckt wird.",
    description:
      "Flieg mit dem Raketenrucksack durchs Sonnensystem, pflück einen Planeten und wirf ihn durch einen Ring aus Feuer. Jeder Treffer wird als Comicbild gedruckt.",
    loading: "Der Himmel wird getuscht…",
    unsupported: "Dieses Spiel braucht WebGL 2. Dein Browser oder Gerät bietet es nicht.",
    failed: "Das Spiel ist nicht gestartet. Lade die Seite neu, um es noch einmal zu versuchen.",
    home: "Zurück ins Tal",
    start: "Klick zum Starten",
    paused: "Pause",
    resume: "Klick zum Weiterspielen",
    resumeTouch: "Tippen zum Weiterspielen",
    keys: [
      ["W A S D", "fliegen"],
      ["E", "pflücken"],
      ["Leertaste / C", "hoch / runter"],
      ["Klick halten", "ausholen"],
      ["Shift", "Schub"],
      ["F", "das Spiel wirft"],
      ["Maus", "umsehen"],
      ["R halten", "zurückspulen"],
      ["B", "prellen"],
      ["V halten", "Zeitlupe"],
      ["T", "60-s-Spiel"],
      ["G", "diese Seite"],
    ],
    keysTouch: [
      ["Linker Daumen", "fliegen"],
      ["Rechter Daumen", "umsehen"],
      ["Werfen halten", "ausholen"],
      ["Auto", "das Spiel wirft"],
      ["Zurück halten", "zurückspulen"],
    ],
    settings: "Einstellungen",
    sound: "Ton",
    reduceFlashing: "Weniger Blitzen",
    autoBrake: "Automatisch bremsen",
    page: "Diese Seite",
    pageEmpty: "Noch nichts gedruckt. Jeder Treffer wird ein Bild dieser Seite.",
    pageSave: "Als Bild speichern",
    pageNew: "Seite abschließen, neue beginnen",
    pageBack: "Zurück zum Spiel",
    pageOlder: "Ältere Seite",
    pageNewer: "Neuere Seite",
    pageKept: "Die Seiten bleiben in diesem Browser, die neuesten zwölf. Nichts wird hochgeladen.",
    pageMade: "{n} Treffer",
    pageNumber: "Nr. {n}",
    kindDunk: "Dunk",
    kindSwish: "Swish",
    kindBeyond: "durch die Tür",
    kindWallPixel: "durch die Wand ins 8-Bit",
    kindWallNeon: "durch die Wand in die Neonstadt",
    kindWallScrap: "durch die Wand ins Klebealbum",
    kindDipper: "in den Großen Wagen",
    kindCourt: "auf dem Ringplatz",
    kindThree: "Dreier auf den Ringen",
    kindDance: "zwischen drei Sonnen",
    kindAlleyoop: "Alley-oop",
    hintFly: "W A S D fliegen · Leertaste hoch · C runter · Shift Schub · Maus lenkt",
    hintPluck: "E oder Klick pflückt den markierten Planeten",
    hintPluckAway: "E oder Klick pflückt den Planeten am Pfeil",
    hintPluckAwayTouch: "Pflücken tippen: der Planet am Pfeil kommt",
    hintDribble: "B prellt den Ball auf der Saite · im Takt füllt es die Tinte",
    hintDribbleTouch: "Im Takt auf Prellen tippen: die Saite füllt die Tinte",
    hintString: "Nah an eine Bahnlinie fliegen, um den Ball darauf zu prellen",
    inkPots: "Tinte",
    slowTime: "Zeitlupe",
    hintAim: "Maustaste halten, um auszuholen",
    hintDunk: "Jetzt werfen: Dunk",
    hintRing: "Maus bewegen, bis das Fadenkreuz im gelben Kreis sitzt",
    hintRingTouch: "Rechts ziehen, bis das Fadenkreuz im gelben Kreis sitzt",
    hintFree: "Loslassen wirft · die Linie zeigt den Weg",
    hintNear: "W fliegt: nah an den Ring und dunken",
    hintNearTouch: "Links ziehen und nah an den Ring fliegen",
    hintNoInk: "Noch nicht voll · Treffer füllen die Tinte",
    hintNoBall: "Zeitlupe geht nur mit Ball in der Hand",
    hintShoot: "Im Gelben loslassen",
    hintEcho: "Der Umriss bist du von eben · spiel ihm den Ball zu",
    hintCourt: "Auf den Ringen: W A S D laufen, Leertaste springt · wirf durchs Tor",
    hintCourtTouch: "Auf den Ringen: linker Daumen läuft · nach oben schauen und schieben springt",
    hintRewind: "Daneben? R halten zum Zurückspulen",
    hintSolver: "F: das Spiel wirft für dich",
    hintSolving: "Das Spiel zeigt seine Versuche · F wirft sofort",
    hintSolvingTouch: "Das Spiel zeigt seine Versuche · Auto tippen wirft sofort",
    hintReturn: "Q schickt den Ball nach Hause",
    hintLake: "Flieg nach oben in den See, zurück ins Tal",
    hintFlyTouch: "Linker Daumen fliegt · rechter Daumen lenkt",
    hintPluckTouch: "Pflücken tippen: der markierte Planet kommt",
    hintAimTouch: "Werfen halten zum Ausholen, oder Auto tippen",
    hintRewindTouch: "Daneben? Zurück halten",
    planets: ["Merkur", "Venus", "Erde", "Mars", "Jupiter", "Saturn", "Uranus", "Neptun", "Pluto"],
    noShot: "Von hier geht keiner rein",
    hoop: "Korb",
    lake: "Ins Tal",
    ink: "Tuschteich",
    tunnel: "Tunnel",
    dipper: "Großer Wagen",
    dipperStars: ["Dubhe", "Merak", "Phecda", "Megrez", "Alioth", "Mizar", "Alkaid"],
    court: "Ringplatz",
    dance: "Drei Sonnen",
    uniPixel: "8-BIT",
    uniNeon: "NEONSTADT",
    uniScrap: "KLEBEALBUM",
    wallPixel: "Pixelkorb",
    wallNeon: "Neonkorb",
    wallScrap: "Papierkorb",
    timedStart: "60-s-Spiel",
    resultsTitle: "Zeit!",
    resultsMade: "{n} in {s} Sekunden",
    resultsNone: "Diesmal ging keiner rein.",
    resultsBest: "Bestwert auf diesem Gerät: {best}",
    resultsRecord: "Neuer Bestwert",
    resultsAgain: "Noch eine Runde",
    resultsHome: "Zurück ins Tal",
    timedResult: "{n} in 60 s · Bestwert {best}",
    homeSky: "Heimathimmel",
    stateCruise: "Gleitflug",
    statePluck: "Pflücken",
    stateHold: "Ball in der Hand",
    stateAim: "Zielen",
    stateFlight: "Ball fliegt",
    stateRewind: "Zurückspulen",
    made: "Drin!",
    missed: "Daneben",
    skip: "Beliebige Taste überspringt",
    skipTouch: "Tippen zum Überspringen",
    touchMove: "Bewegen",
    touchAim: "Ziehen zum Umsehen",
    touchGrab: "Pflücken",
    touchShoot: "Werfen",
    touchRewind: "Zurück",
    touchSolve: "Auto",
    solverTitle: "Schießverfahren",
    solverRelease: "Abwurf",
    solverReleaseValue: "{d} weit",
    solverReleaseSay: "Der Ball verlässt die Hand {d} vom Korb entfernt.",
    solverSpeed: "Tempo",
    solverSpeedValue: "{v} · {a}° daneben",
    solverSpeedSay: "Mit {v}, {a}° neben der Geraden gezielt: die Schwerkraft biegt ihn zurück.",
    solverPull: "Schwerkraft",
    solverPullValue: "biegt {g}",
    solverPullSay: "In {t} s Flug biegt die Schwerkraft ihn {g} von der Geraden ab, sein Tempo geht von {v} auf {w}; am stärksten zieht {body}.",
    solverIn: "Drin",
    solverInValue: "{o} < {r}",
    solverInSay: "Er geht {o} neben der Mitte durch, innerhalb der {r}, die der Ring lässt, und von vorn: drin.",
    solverTrySay: "Jeder Versuch dreht die Richtung um so viel, wie der letzte danebenging.",
    solverSun: "die Sonne",
    cardsTitle: "Große Momente {n}/{all}",
    cardMade: "Großer Moment",
    cards: {
      string: ["Dreißig auf der Saite", "Lass den Ball dreißigmal am Stück auf einer Umlaufbahn tippen."],
      sling: ["Schwung geholt", "Wirf knapp an einem Planeten vorbei und weiter in den Korb der Sonne."],
      dipper: ["Jupiter im Wagen", "Wirf Jupiter durch den Großen Wagen."],
      echo: ["Alley-oop mit dir selbst", "Lass dein eigenes Echo den Ball fangen und versenken."],
      hole: ["Am Schwarzen Loch", "Triff im Tuschteich von dort, wo das Schwarze Loch die Zeit bremst."],
      nine: ["Alle neun", "Triff mit jedem der neun Planeten."],
      door: ["Durchs Papier", "Wirf durch die Papiertür in den Tuschteich."],
      ring: ["Dreier auf den Ringen", "Triff auf Saturns Ringen von jenseits der Linie durchs Tor."],
      dance: ["Zwischen drei Sonnen", "Wirf einen Ball durch den Ring zwischen den drei Sonnen."],
      wall: ["Durch die Wand", "Triff aus dem Tunnel durch einen Korb in einer seiner Wände."],
      flip: ["Kopfüber", "Triff im Klebealbum, während die Schwerkraft umgedreht ist."],
      timed: ["Zehn in einer Minute", "Triff zehnmal in einem 60-Sekunden-Spiel."],
    },
    kindSolver: "berechnet",
    touchBounce: "Prellen",
    touchSlow: "Zeitlupe",
    moreSettings: "Einstellungen",
  },
};

export function gameLocale(value: string | undefined): GameLocale {
  return value === "zh" || value === "de" ? value : "en";
}
