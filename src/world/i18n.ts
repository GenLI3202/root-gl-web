/**
 * Every word the valley shows, in the site's three languages. Kept here so the world lane
 * does not touch the site-wide translation files.
 */
import type { StationId } from "./stations";
import type { StyleId } from "./style";

export type WorldLocale = "en" | "zh" | "de";

export interface StationCopy {
  /** The thing in the scene, as a short label on its marker */
  label: string;
  /** Heading of the sheet of paper that opens there */
  title: string;
  /** One or two sentences under the heading */
  lead: string;
  /** Text of the link to the full page; empty when the sheet itself is the list of links */
  open: string;
}

export interface WorldCopy {
  title: string;
  subtitle: string;
  coverAlt: string;
  enter: string;
  exit: string;
  skip: string;
  overview: string;
  places: string;
  hint: string;
  hintTouch: string;
  /** The way to go on foot, and how that is done */
  stroll: string;
  strollHint: string;
  strollHintTouch: string;
  /** The way to the plain face of the home page, and back */
  toFlat: string;
  toValley: string;
  /** What the doors are called on a narrow picture, in a word each; all places, and those in the cabin */
  doors: { summit: string; ride: string; train: string; lake: string };
  allPlaces: string;
  inCabin: string;
  /** The hut on the far range, that one can go to at once */
  summit: string;
  /** Told until the bike has been ridden once: on the picture, at the start of a walk, on its sheet */
  rideInvite: string;
  strollInvite: string;
  strollInviteTouch: string;
  rideNow: string;
  /** The same for the bike, once one sits on it */
  rideHint: string;
  rideHintTouch: string;
  /** The board on the bars, and the sprint: `tip` is told until one has sprinted, its key in the middle */
  ride: {
    board: string;
    grade: string;
    percent: string;
    power: string;
    watts: string;
    cadence: string;
    turns: string;
    reserve: string;
    tip: [before: string, key: string, after: string];
    holdToSprint: string;
    sprint: string;
  };
  /** What can be done where one stands: on the bike, off it, into the lake, up the rock */
  getOn: string;
  rideShort: string;
  getOff: string;
  jump: string;
  jumpIn: string;
  jumpOver: string;
  handOn: string;
  /** Before the map on the cabin's wall: up to where the whole valley lies below */
  seeValley: string;
  /** Before the bookcases of the study, and in the book one has taken out (`cabin/books`) */
  books: {
    plain: string;
    stepBack: string;
    putBack: string;
    before: string;
    after: string;
    leafOn: string;
    leafBack: string;
  };
  /** The two doors on the summit: into the hut, and the board that leans beside it */
  goIn: string;
  takeBoard: string;
  /** Told once one has come up there */
  onTop: string;
  /** Painted on the hut: over its door, and over the boards on its wall */
  hut: [school: string, game: string];
  stick: string;
  /** The name of the space bar, on its key */
  space: string;
  close: string;
  styleLabel: string;
  styles: Record<StyleId, string>;
  stillNote: string;
  language: string;
  walk: string;
  updated: string;
  rideYear: string;
  rideKm: string;
  rideClimb: string;
  rideCount: string;
  readingHours: string;
  readingDays: string;
  readingBooks: string;
  creditsNone: string;
  creditsHow: string;
  /** Shown at the lake while the game it leads to is not on the site yet */
  lakeSoon: string;
  /** The line of verse under the lake's heading, and who wrote it */
  lakeVerse: string;
  lakeVerseBy: string;
  /** The pavilion's small extra: pick a star and let it fall into the lake */
  star: string;
  /** From the climbers' boulder up to the Buddha's face, and back down */
  lookUp: string;
  lookDown: string;
  /**
   * From the Tang inscription at its feet, sentence by sentence (the hand font is cut down to
   * the characters of short strings), and where the words stand
   */
  longmenVerse: string[];
  longmenVerseBy: string;
  /** What is known of the real one, line by line, and a word on the one drawn here */
  longmenFacts: string[];
  longmenNote: string;
  /** The dial that turns the day, as dragging the sun does */
  hour: string;
  /** The valley's sound: the switch, and the row of the guitar's six strings */
  sound: string;
  strings: string;
  stations: Record<StationId, StationCopy>;
  signs: { posts: string; projects: string; hobbies: string; about: string; training: string };
  made: string[];
}

export const WORLD_COPY: Record<WorldLocale, WorldCopy> = {
  en: {
    title: "Between models and mountains",
    subtitle: "A valley in two pens, coloured pencil and ink. Under the lake, a sky of stars.",
    coverAlt:
      "A drawn valley around a lake. The west bank is an Alpine meadow in coloured pencil with " +
      "a small white house under a tiled roof, its round window looking out on the water, a " +
      "burgundy road bike and a pass road; the east bank is a painted Chinese " +
      "landscape with a great seated Buddha in a honey-coloured cliff, pines, an arch bridge " +
      "and a pavilion. The lake between them lies still and holds it all upside down; a rowing " +
      "boat is moored at a jetty.",
    enter: "Enter the valley",
    exit: "Back to the page",
    skip: "Skip",
    overview: "Whole valley",
    places: "Places in the valley",
    hint: "Click a numbered thing in the picture · drag the sun · keys 1–0 · arrows to walk on · Esc for the whole valley",
    hintTouch: "Tap a name or a dot in the picture",
    stroll: "Go for a walk",
    strollHint: "Click the ground or use W A S D to walk · Shift to run · Space to jump · F for the bike · drag to look around",
    strollHintTouch: "Tap the ground to walk there · stick to the rim to run · drag to look around",
    rideHint: "Hold W to follow the road to the summit · A D to steer · S to brake · F to get off",
    rideHintTouch: "Hold the picture to ride to the summit · drag to look around",
    toFlat: "Simple site",
    toValley: "See the valley",
    doors: { summit: "Summit", ride: "Ride", train: "Climb", lake: "Stars" },
    allPlaces: "All places",
    inCabin: "In the house",
    summit: "Summit hut",
    rideInvite: "You can ride this bike",
    strollInvite: "Press F to ride the bike by the house",
    strollInviteTouch: "Tap Ride to hop on the bike by the house",
    rideNow: "Get on the bike",
    ride: {
      board: "Bike computer", grade: "Grade", percent: "%", power: "Power", watts: "W", cadence: "Cadence",
      turns: "rpm", reserve: "Sprint energy", tip: ["Hold ", "Shift", " to sprint"], holdToSprint: "Hold to sprint", sprint: "Sprint",
    },
    getOn: "Hop on",
    rideShort: "Ride",
    getOff: "Get off",
    jump: "Jump",
    jumpIn: "Jump in, to the stars",
    jumpOver: "Jump over",
    handOn: "Onto the wall",
    seeValley: "See the whole valley",
    books: {
      plain: "The plain reading page",
      stepBack: "Step back",
      putBack: "Put it back",
      before: "The book to the left",
      after: "The book to the right",
      leafOn: "Turn the page",
      leafBack: "Turn back a page",
    },
    goIn: "Go in, to the slopes",
    takeBoard: "Take the board for a run",
    onTop: "You made it to the top",
    hut: ["Snow school", "Flying Snow"],
    stick: "Stick for walking and running",
    space: "Space",
    close: "Close",
    styleLabel: "Drawing style",
    styles: { shanye: "Valley", pencil: "Pencil", ink: "Ink" },
    stillNote: "Still picture: this device shows the valley as a drawing. Every place is linked below.",
    language: "Language",
    walk: "walk",
    updated: "updated",
    rideYear: "Year",
    rideKm: "km",
    rideClimb: "m climbed",
    rideCount: "rides",
    readingHours: "hours read",
    readingDays: "days with a book",
    readingBooks: "books opened",
    creditsNone: "Everything in the valley was made for this site; nothing comes from a model library.",
    creditsHow: "How it is made",
    lakeSoon: "The game on the other side is still being drawn.",
    lakeVerse: "Drunk, I forget the sky is in the water: a boatful of clear dreams weighs on the river of stars.",
    lakeVerseBy: "Tang Wenru, 14th century",
    star: "Pick a star",
    lookUp: "Look up",
    lookDown: "Back down to the boulder",
    longmenVerse: [
      "Great in kindness, great in compassion, like the moon, like the sun.",
      "Look upon this face, and what is soiled falls away.",
    ],
    longmenVerseBy: "Tang dynasty, inscription of the great Losana niche",
    longmenFacts: [
      "The great Buddha of Fengxian Temple was finished on the thirtieth day of the twelfth month of Shangyuan 2 under Emperor Gaozong of the Tang: 20 January 676.",
      "The Losana Buddha is 17.14 m tall. The head measures 4 m, the ears 1.9 m.",
      "The Longmen Grottoes have been a World Heritage Site since 2000.",
    ],
    longmenNote:
      "This one is carved in code, after the idea of it. The real one sits above the Yi River, south of Luoyang.",
    hour: "Hour of the day",
    sound: "Sound",
    strings: "Pluck a string",
    stations: {
      signpost: {
        label: "Signpost",
        title: "Where to?",
        lead: "Every blade points to a part of this site. Walking times are approximate.",
        open: "",
      },
      notes: {
        label: "Field notebook",
        title: "Field notes",
        lead: "The notebook on the porch table: what I have been writing.",
        open: "All posts",
      },
      lately: {
        label: "Chalkboard",
        title: "Lately",
        lead: "Chalked up by the door.",
        open: "More about me",
      },
      energy: {
        label: "Roof and battery",
        title: "Along the wire",
        lead:
          "Panels on the roof, a battery by the wall, a line out of the valley. My projects " +
          "sit along the same chain: source, plan, operate, trade, hedge.",
        open: "All projects",
      },
      reading: {
        label: "The study",
        title: "Inside: the study",
        lead:
          "Slide the lattice door aside and you are in a study with five bookcases. Take a book down and open it.",
        open: "Open the reading room",
      },
      ride: {
        label: "The Lapierre",
        title: "The road over the pass",
        lead: "The burgundy bike by the wall, and what the road has added up to.",
        open: "Rides, routes and numbers",
      },
      train: {
        label: "Boulder and hoop",
        title: "The wall and the training room",
        lead:
          "A limestone boulder with holds at the foot of the cliff. By the house, a store with snowboard, rope and climbing shoes, and a hoop beside it.",
        open: "Open the training room",
      },
      guitar: {
        label: "Pavilion",
        title: "A guitar in the pavilion",
        lead: "Leaning on a column on the ink bank, for a few unhurried chords.",
        open: "The guitar page",
      },
      lake: {
        label: "Lake and boat",
        title: "The sky is in the water",
        lead:
          "Under it lies a sky full of stars. Press and hold the water for five seconds to go down, " +
          "or walk to the end of the jetty and jump.",
        open: "Straight down, without the wait",
      },
      contact: {
        label: "Letter box",
        title: "Write me a note",
        lead:
          "About energy markets, a good route south of Munich, or a book I should read. " +
          "Email is the best way to reach me.",
        open: "Send an email",
      },
      credits: {
        label: "Credits",
        title: "Who made what",
        lead: "A small board on the back wall of the house, between a pencil drawing and an ink one.",
        open: "Source code of this site",
      },
      longmen: {
        label: "Losana Buddha",
        title: "The Losana of Longmen",
        lead: "The robe falls from the shoulder and becomes the layers of the rock. One of its folds ends under the climber's hand.",
        open: "Longmen at UNESCO",
      },
    },
    signs: {
      posts: "Field notes",
      projects: "Projects",
      hobbies: "Life outside work",
      about: "About me",
      training: "Training room",
    },
    made: [
      "One three.js scene. The models are written as source, shaped with Sculta and JavaScript and " +
        "baked with their shadows. The form of the great Buddha was read from photographs of the " +
        "statue with Microsoft's MoGe-3 (weights: CC BY-NC-SA 4.0); its weathering is simulated.",
      "The pictures on surfaces and plants are partly painted by the open image model Ming-Image, " +
        "partly drawn stroke by stroke in code.",
      "Two hands draw each frame from the same geometry, mixed by where it lies: pencil hatching " +
        "in the west, ink washes in the east. The lake is a mirror that holds the whole valley " +
        "upside down, drawn as finely as the banks. The cracks under the pointer grow line by " +
        "line and stop where they meet another, as in crackled Ge ware; only through them does " +
        "one see the stars below.",
      "The sheets of paper are ordinary HTML from the same data as the rest of the site.",
    ],
  },
  zh: {
    title: "在模型与山野之间",
    subtitle: "一个山谷，两支笔：彩铅和水墨。湖底是一片星空。",
    coverAlt:
      "一幅画出来的山谷，中间是湖。西岸是彩铅画的阿尔卑斯草甸，有一座白墙灰瓦、开着圆窗的临水小屋，" +
      "一辆酒红色公路车和盘山公路；东岸是青绿山水，蜜黄的崖壁里坐着一尊大佛，还有松树、拱桥和亭子。中间的湖" +
      "纹丝不动，把两岸整个倒映在水里，栈桥边系着一条小船。",
    enter: "进入山野",
    exit: "回到页面",
    skip: "跳过",
    overview: "全景",
    places: "山谷里的去处",
    hint: "点画里带数字的东西 · 太阳可以拖 · 数字键 1–0 · 方向键往前走 · Esc 回全景",
    hintTouch: "点画里的名字和圆点",
    stroll: "下去走走",
    strollHint: "点地面或按 W A S D 走 · Shift 小跑 · 空格跳 · F 骑车 · 拖动看四周",
    strollHintTouch: "点地面走过去 · 摇杆推到头就跑 · 拖动看四周",
    rideHint: "按住 W，沿路骑上雪山 · A D 拐弯 · S 刹车 · F 下车",
    rideHintTouch: "按住画面，沿路骑上雪山 · 拖动看四周",
    toFlat: "平面网站",
    toValley: "看山野",
    doors: { summit: "雪山", ride: "骑车", train: "攀岩", lake: "摘星" },
    allPlaces: "全部地点",
    inCabin: "小屋里",
    summit: "雪山顶的小屋",
    rideInvite: "这辆车可以骑",
    strollInvite: "按 F 就能骑小屋前那辆车",
    strollInviteTouch: "小屋前有辆车，点“骑车”就能上车",
    rideNow: "骑上车",
    ride: {
      board: "骑行码表", grade: "坡度", percent: "%", power: "功率", watts: "W", cadence: "踏频",
      turns: "转/分", reserve: "冲刺体力", tip: ["按住", "Shift", "冲刺"], holdToSprint: "按住冲刺", sprint: "冲刺",
    },
    getOn: "上车",
    rideShort: "骑车",
    getOff: "下车",
    jump: "跳",
    jumpIn: "跳进湖里，去摘星",
    jumpOver: "跳过去",
    handOn: "上岩壁",
    seeValley: "看看整个山谷",
    books: {
      plain: "平面书房",
      stepBack: "退后一步",
      putBack: "放回去",
      before: "左边那本",
      after: "右边那本",
      leafOn: "往后翻",
      leafBack: "往前翻",
    },
    goIn: "进屋，去雪场",
    takeBoard: "拿起雪板，滑一趟",
    onTop: "到山顶了",
    hut: ["雪场", "飞雪连天"],
    stick: "走路和跑步的摇杆",
    space: "空格",
    close: "合上",
    styleLabel: "画风",
    styles: { shanye: "山野", pencil: "彩铅", ink: "水墨" },
    stillNote: "这台设备上山谷是一张静止的画，所有去处都列在下面。",
    language: "语言",
    walk: "步行",
    updated: "更新于",
    rideYear: "年份",
    rideKm: "公里",
    rideClimb: "米爬升",
    rideCount: "次骑行",
    readingHours: "小时阅读",
    readingDays: "天读过书",
    readingBooks: "本书翻开过",
    creditsNone: "山谷里的每样东西都是为这个网站做的，没有用现成的模型库。",
    creditsHow: "它是怎么做的",
    lakeSoon: "湖那一头的游戏还在画。",
    lakeVerse: "醉后不知天在水，满船清梦压星河。",
    lakeVerseBy: "唐温如《题龙阳县青草湖》",
    star: "摘一颗星",
    lookUp: "抬头",
    lookDown: "低头，回到崖脚",
    longmenVerse: ["相好希有，鸿颜无匹。", "大慈大悲，如月如日。", "瞻容垢尽。"],
    longmenVerseBy: "唐《大卢舍那像龛记》",
    longmenFacts: [
      "奉先寺大佛于唐高宗上元二年十二月三十日完工，合公历 676 年 1 月 20 日。",
      "卢舍那大佛通高 17.14 米，头高 4 米，耳长 1.9 米。",
      "龙门石窟于 2000 年列入《世界遗产名录》。",
    ],
    longmenNote: "这里的佛是用代码写意雕成的。真正的大佛在洛阳城南，坐在伊河西岸的崖上。",
    hour: "一天里的时辰",
    sound: "声音",
    strings: "拨一根弦",
    stations: {
      signpost: {
        label: "路牌",
        title: "往哪儿走",
        lead: "每块牌子指向网站的一处，步行时间仅供参考。",
        open: "",
      },
      notes: {
        label: "田野笔记本",
        title: "山野笔记",
        lead: "门廊桌上摊开的那本：最近写的东西。",
        open: "全部文章",
      },
      lately: {
        label: "廊下黑板",
        title: "最近",
        lead: "门边黑板上用粉笔写的。",
        open: "关于我",
      },
      energy: {
        label: "屋顶与电箱",
        title: "顺着电线看",
        lead: "屋顶的光伏板，墙边的电池柜，一路通到山谷外的电线。我的项目也排在这条链上：原料、规划、运行、交易、避险。",
        open: "全部项目",
      },
      reading: {
        label: "书房",
        title: "屋里：书房",
        lead: "推开格扇就是书房，五个书柜都在，书可以拿下来翻开看。",
        open: "走进书房",
      },
      ride: {
        label: "那辆 Lapierre",
        title: "翻过山口的路",
        lead: "靠在墙边的酒红色公路车，和这些年在路上攒下的数字。",
        open: "路线、骑行与数据",
      },
      train: {
        label: "石头与篮筐",
        title: "岩壁和训练室",
        lead: "崖脚一块带岩点的石灰岩；小屋旁的储藏间里放着雪板、绳子和攀岩鞋，外面立着篮筐。",
        open: "走进训练室",
      },
      guitar: {
        label: "亭子",
        title: "亭子里的吉他",
        lead: "靠在东岸亭子的柱子上，等着弹几段不着急的和弦。",
        open: "吉他页",
      },
      lake: {
        label: "湖与小船",
        title: "天在水",
        lead: "水下是一片星空。在水面上按住五秒就能下去，走到码头尽头跳下去也行。",
        open: "不等了，直接跳下去",
      },
      contact: {
        label: "信箱",
        title: "给我写封信吧",
        lead: "聊能源市场、慕尼黑以南的好路线，或者一本我该读的书都可以。邮件是找到我最好的方式。",
        open: "发邮件",
      },
      credits: {
        label: "致谢牌",
        title: "谁做了什么",
        lead: "小屋背面墙上的一块小木牌，两边钉着一张彩铅、一张水墨。",
        open: "这个网站的源码",
      },
      longmen: {
        label: "卢舍那大佛",
        title: "龙门 · 卢舍那",
        lead: "衣纹从肩头垂下来，化进岩壁的层理；其中一道，一直落到攀岩者的指尖。",
        open: "联合国教科文组织的龙门石窟页面",
      },
    },
    signs: {
      posts: "山野笔记",
      projects: "项目",
      hobbies: "工作之外",
      about: "关于我",
      training: "训练室",
    },
    made: [
      "整个山谷是一个 three.js 场景。模型写成源码，用 Sculta 和 JavaScript 造形，连同阴影一起烘好；" +
        "大佛的形体用微软的 MoGe-3（权重许可 CC BY-NC-SA 4.0）从真佛的照片里读出，风化是模拟出来的。",
      "表面和植物的画，一部分由开源画图模型 Ming-Image 画出，一部分用代码一笔一笔画成。",
      "每一帧由两支笔从同一份几何体画出，再按位置混合：西岸是彩铅排线，东岸是水墨晕染。",
      "湖是一面镜子，把整座山谷倒过来装在水里，和岸上画得一样细。指针下的裂纹一条一条长出来，" +
        "碰到别的裂纹就停，像哥窑瓷器的开片；只有透过它们，才看得见水下的星空。",
      "纸页是普通的 HTML，内容和网站其余部分来自同一份数据。",
    ],
  },
  de: {
    title: "Zwischen Modellen und Bergen",
    subtitle: "Ein Tal, gezeichnet mit Buntstift und Tusche. Unter dem See ein Sternenhimmel.",
    coverAlt:
      "Ein gezeichnetes Tal um einen See. Das Westufer ist eine Almwiese in Buntstift mit " +
      "einem kleinen weißen Haus unter Ziegeln, dessen rundes Fenster aufs Wasser geht, " +
      "weinrotem Rennrad und Passstraße; das Ostufer eine gemalte chinesische " +
      "Landschaft mit einem großen sitzenden Buddha in honigfarbenem Fels, Kiefern, Bogenbrücke " +
      "und Pavillon. Der See dazwischen liegt still und spiegelt alles; am Steg liegt ein Ruderboot.",
    enter: "Ins Tal",
    exit: "Zurück zur Seite",
    skip: "Überspringen",
    overview: "Ganzes Tal",
    places: "Orte im Tal",
    hint: "Klick auf eine Nummer im Bild · zieh an der Sonne · Tasten 1–0 · Pfeile zum Weitergehen · Esc für das ganze Tal",
    hintTouch: "Tipp auf einen Namen oder Punkt im Bild",
    stroll: "Spazieren gehen",
    strollHint: "Auf den Boden klicken oder W A S D zum Gehen · Shift zum Rennen · Leertaste zum Springen · F fürs Rad · Ziehen zum Umsehen",
    strollHintTouch: "Tipp auf den Boden zum Hingehen · Stick bis zum Rand zum Rennen · Ziehen zum Umsehen",
    rideHint: "W halten und der Straße bis zum Gipfel folgen · A D lenken · S bremsen · F absteigen",
    rideHintTouch: "Zum Fahren das Bild gedrückt halten · zum Umsehen ziehen",
    toFlat: "Einfache Seite",
    toValley: "Ins Tal",
    doors: { summit: "Gipfel", ride: "Rad", train: "Klettern", lake: "Sterne" },
    allPlaces: "Alle Orte",
    inCabin: "Im Haus",
    summit: "Gipfelhütte",
    rideInvite: "Das Rad kannst du nehmen",
    strollInvite: "Mit F steigst du aufs Rad vor dem Haus",
    strollInviteTouch: "Vor dem Haus steht ein Rad. Tipp auf „Rad fahren“.",
    rideNow: "Aufs Rad steigen",
    ride: {
      board: "Fahrradcomputer", grade: "Steigung", percent: "\u202f%", power: "Leistung", watts: "W", cadence: "Trittfrequenz",
      turns: "U/min", reserve: "Sprintreserve", tip: ["Sprint: ", "Shift", " halten"], holdToSprint: "Zum Sprinten halten", sprint: "Sprint",
    },
    getOn: "Aufsteigen",
    rideShort: "Rad fahren",
    getOff: "Absteigen",
    jump: "Springen",
    jumpIn: "Hinein, zu den Sternen",
    jumpOver: "Hinüberspringen",
    handOn: "An die Wand",
    seeValley: "Das ganze Tal sehen",
    books: {
      plain: "Zur Leseseite",
      stepBack: "Schritt zurück",
      putBack: "Zurückstellen",
      before: "Das Buch links daneben",
      after: "Das Buch rechts daneben",
      leafOn: "Weiterblättern",
      leafBack: "Zurückblättern",
    },
    goIn: "Hinein, zur Piste",
    takeBoard: "Brett nehmen und los",
    onTop: "Oben angekommen",
    hut: ["Snowboardschule", "Fliegender Schnee"],
    stick: "Stick zum Gehen und Rennen",
    space: "Leertaste",
    close: "Schließen",
    styleLabel: "Zeichenstil",
    styles: { shanye: "Tal", pencil: "Buntstift", ink: "Tusche" },
    stillNote: "Standbild: Auf diesem Gerät ist das Tal eine Zeichnung. Alle Orte sind unten verlinkt.",
    language: "Sprache",
    walk: "zu Fuß",
    updated: "aktualisiert",
    rideYear: "Jahr",
    rideKm: "km",
    rideClimb: "Höhenmeter",
    rideCount: "Fahrten",
    readingHours: "Stunden gelesen",
    readingDays: "Tage mit Buch",
    readingBooks: "Bücher aufgeschlagen",
    creditsNone: "Alles im Tal wurde für diese Seite gemacht, nichts stammt aus einer Modellbibliothek.",
    creditsHow: "Wie es gemacht ist",
    lakeSoon: "Das Spiel auf der anderen Seite wird noch gezeichnet.",
    lakeVerse: "Trunken weiß ich nicht mehr, dass der Himmel im Wasser liegt: ein Boot voll klarer Träume drückt auf den Sternenfluss.",
    lakeVerseBy: "Tang Wenru, 14. Jahrhundert",
    star: "Einen Stern pflücken",
    lookUp: "Nach oben schauen",
    lookDown: "Zurück zum Fels",
    longmenVerse: [
      "Groß an Güte, groß an Erbarmen, wie der Mond, wie die Sonne.",
      "Wer dieses Antlitz schaut, von dem fällt der Staub.",
    ],
    longmenVerseBy: "Tang-Zeit, Inschrift der großen Losana-Nische",
    longmenFacts: [
      "Der große Buddha des Fengxian-Tempels wurde am dreißigsten Tag des zwölften Monats im Jahr Shangyuan 2 unter Kaiser Gaozong der Tang vollendet: am 20. Januar 676.",
      "Der Losana-Buddha ist 17,14 m hoch. Der Kopf misst 4 m, die Ohren 1,9 m.",
      "Die Longmen-Grotten gehören seit 2000 zum Welterbe.",
    ],
    longmenNote:
      "Dieser hier ist frei in Code gemeißelt. Der echte sitzt über dem Fluss Yi, südlich von Luoyang.",
    hour: "Tageszeit",
    sound: "Ton",
    strings: "Eine Saite zupfen",
    stations: {
      signpost: {
        label: "Wegweiser",
        title: "Wohin?",
        lead: "Jedes Schild zeigt auf einen Teil dieser Seite. Gehzeiten ohne Gewähr.",
        open: "",
      },
      notes: {
        label: "Feldnotizbuch",
        title: "Feldnotizen",
        lead: "Das Notizbuch auf dem Verandatisch: was ich zuletzt geschrieben habe.",
        open: "Alle Beiträge",
      },
      lately: {
        label: "Kreidetafel",
        title: "Gerade",
        lead: "Mit Kreide neben der Tür notiert.",
        open: "Mehr über mich",
      },
      energy: {
        label: "Dach und Speicher",
        title: "Entlang der Leitung",
        lead:
          "Module auf dem Dach, ein Speicher an der Wand, eine Leitung aus dem Tal. Meine " +
          "Projekte liegen an derselben Kette: Rohstoffe, Planen, Betreiben, Handeln, Absichern.",
        open: "Alle Projekte",
      },
      reading: {
        label: "Lesezimmer",
        title: "Drinnen: das Lesezimmer",
        lead:
          "Hinter der Gittertür liegt das Lesezimmer mit fünf Bücherschränken. Nimm ein Buch heraus und schlag es auf.",
        open: "Ins Lesezimmer",
      },
      ride: {
        label: "Das Lapierre",
        title: "Die Straße über den Pass",
        lead: "Das weinrote Rad an der Wand, und was auf der Straße zusammengekommen ist.",
        open: "Routen, Fahrten und Zahlen",
      },
      train: {
        label: "Fels und Korb",
        title: "Wand und Trainingsraum",
        lead:
          "Ein Kalksteinblock mit Griffen am Fuß der Felswand; am Haus ein Schuppen mit Snowboard, Seil und Kletterschuhen, daneben ein Korb.",
        open: "In den Trainingsraum",
      },
      guitar: {
        label: "Pavillon",
        title: "Eine Gitarre im Pavillon",
        lead: "Sie lehnt am Ostufer an einer Säule, für ein paar Akkorde ohne Eile.",
        open: "Zur Gitarrenseite",
      },
      lake: {
        label: "See und Boot",
        title: "Der Himmel liegt im Wasser",
        lead:
          "Darunter liegt ein Himmel voller Sterne. Halt das Wasser fünf Sekunden lang gedrückt, " +
          "dann geht es hinunter. Oder geh bis ans Ende des Stegs und spring.",
        open: "Gleich hinunter, ohne zu warten",
      },
      contact: {
        label: "Briefkasten",
        title: "Schreib mir",
        lead:
          "Über Energiemärkte, eine schöne Route südlich von München oder ein Buch, das ich " +
          "lesen sollte. Am besten erreichst du mich per E-Mail.",
        open: "E-Mail schreiben",
      },
      credits: {
        label: "Danktafel",
        title: "Wer was gemacht hat",
        lead: "Ein kleines Brett an der Rückwand des Hauses, zwischen einer Buntstift- und einer Tuschezeichnung.",
        open: "Quellcode dieser Seite",
      },
      longmen: {
        label: "Losana-Buddha",
        title: "Der Losana von Longmen",
        lead: "Das Gewand fällt von der Schulter und wird zu den Schichten des Felsens. Eine seiner Falten endet unter der Hand des Kletterers.",
        open: "Longmen bei der UNESCO",
      },
    },
    signs: {
      posts: "Feldnotizen",
      projects: "Projekte",
      hobbies: "Leben neben der Arbeit",
      about: "Über mich",
      training: "Trainingsraum",
    },
    made: [
      "Eine einzige three.js-Szene. Die Modelle sind als Quelltext geschrieben, mit Sculta und " +
        "JavaScript geformt und samt ihren Schatten gebacken. Die Form des großen Buddhas wurde mit " +
        "MoGe-3 von Microsoft (Gewichte: CC BY-NC-SA 4.0) aus Fotografien der Statue gelesen; " +
        "seine Verwitterung ist simuliert.",
      "Die Bilder auf Flächen und Pflanzen hat zum Teil das offene Bildmodell Ming-Image gemalt, " +
        "zum Teil sind sie Strich für Strich mit Code gezeichnet.",
      "Zwei Hände zeichnen jedes Bild aus derselben Geometrie, nach Lage gemischt: " +
        "Buntstiftschraffur im Westen, Tuschelavierung im Osten. Der See ist ein Spiegel, der das " +
        "ganze Tal kopfüber hält, so fein gezeichnet wie die Ufer. Die Risse unter dem Zeiger " +
        "wachsen Linie um Linie und enden, wo sie auf eine andere treffen, wie im Craquelé der " +
        "Ge-Keramik; nur durch sie sieht man die Sterne darunter.",
      "Die Papierbögen sind gewöhnliches HTML aus denselben Daten wie der Rest der Seite.",
    ],
  },
};
