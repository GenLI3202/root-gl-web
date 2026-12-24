/**
 * Strength sessions for the training room. They mirror the templates in the scientific-training
 * planner (strength/strength.toml): the exercise lists come from there, the English names
 * follow the follow-along app's dictionary (docs/app/follow/src/en.json), a little shorter on the
 * cards. `href` points at the session's follow-along page (src/pages/training/[session].astro).
 *
 * Every session says which sports it serves and which body areas it trains; the room's picker
 * filters on those two lists (src/components/TrainingPicker.astro).
 */
export type TrainingLang = "zh" | "en" | "de";

/** One piece of text in the training room, in each of its languages */
export interface TrainingText {
  zh: string;
  en: string;
  de: string;
}

/** Sports a session supports. The first one listed is the sport it was written for. */
export type TrainingSport = "cycling" | "basketball" | "bouldering" | "iron";

/** Body areas a session mainly trains */
export type TrainingArea = "shoulder" | "core" | "back" | "hips" | "legs" | "full";

export interface TrainingSession {
  id: string;
  /** Theme name shown on the card */
  name: TrainingText;
  /** Planner label: phase and day type */
  plan: TrainingText;
  /** how long it takes with full rests; its page says the same number (tests/unit/training/sessions.test.ts) */
  minutes: number;
  /** 1 easy … 4 hard */
  level: 1 | 2 | 3 | 4;
  focus: TrainingText[];
  gear: TrainingText;
  exercises: TrainingText[];
  sports: TrainingSport[];
  areas: TrainingArea[];
  href?: string;
  /** where the page's back link goes, when it is not the room */
  back?: { href: string; text: TrainingText };
}

/** One choice in the room's picker: a sport or a body area, with a line on what its sessions do */
export interface TrainingFilter<K extends string> {
  key: K;
  name: TrainingText;
  note: TrainingText;
}

/** The room's four venues. A venue is open once it has sessions. */
export type TrainingVenueKey = TrainingSport;

export interface TrainingVenue extends TrainingFilter<TrainingVenueKey> {
  open: boolean;
}

export const VENUES: TrainingVenue[] = [
  {
    key: "cycling",
    name: { zh: "骑行力量", en: "Cycling strength", de: "Kraft fürs Radfahren" },
    note: {
      zh: "骑车人的力量课，从轻到重；部位专项补单个部位。家里一副哑铃就够。",
      en: "Strength sessions for riders, from light to heavy, plus sessions for one area each. A pair of dumbbells at home is enough.",
      de: "Krafteinheiten für Radfahrer, von leicht bis schwer, dazu Einheiten für einzelne Körperbereiche. Ein Paar Kurzhanteln zu Hause reicht.",
    },
    open: true,
  },
  {
    key: "bouldering",
    name: { zh: "岩馆", en: "Climbing gym", de: "Kletterhalle" },
    note: {
      zh: "岩馆里有单杠和指力板：热身、拉力、指力、悬垂核心和髋腿，指力课有门槛。另有两节在家练的推力和张力，爬完或休息日做。",
      en: "The gym has a bar and a fingerboard: warm-up, pulling, fingers, hanging core, hips and legs; the finger session has a gate. Two more sessions train pushing and body tension at home, after climbing or on a rest day.",
      de: "In der Halle gibt es Klimmzugstange und Griffbrett: Aufwärmen, Ziehen, Finger, hängender Rumpf, Hüfte und Beine; die Fingereinheit hat eine Voraussetzung. Zwei weitere Einheiten trainieren zu Hause Drücken und Körperspannung, nach dem Klettern oder an einem Ruhetag.",
    },
    open: true,
  },
  {
    key: "basketball",
    name: { zh: "球场", en: "Court", de: "Basketballplatz" },
    note: {
      zh: "上场前的热身，弹跳、落地、变向和抗旋转，要跳箱、弹力带和药球；弹跳课有门槛。另有两节在家练的落地和横移。跳的课别放比赛当天和前一天。",
      en: "A warm-up for before you play, then jumps, landing, change of direction and anti-rotation, with a box, a band and a medicine ball; the jump session has a gate. Two more sessions train landing and side-to-side strength at home. Keep the jumping ones off game day and the day before.",
      de: "Aufwärmen vor dem Spiel, dann Sprünge, Landen, Richtungswechsel und Anti-Rotation, mit Box, Widerstandsband und Medizinball; die Sprungeinheit hat eine Voraussetzung. Zwei weitere Einheiten trainieren zu Hause Landung und Seitwärtskraft. Die Sprungeinheiten nicht am Spieltag und am Tag davor machen.",
    },
    open: true,
  },
  {
    key: "iron",
    name: { zh: "铁馆", en: "Iron gym", de: "Kraftraum" },
    note: {
      zh: "杠铃、深蹲架和绳索，按肌群分 8 节课，每个动作都写了家里只有哑铃时换成什么。",
      en: "Barbell, squat rack and cables, in eight sessions by muscle group; every move says what to do with only dumbbells at home.",
      de: "Langhantel, Kniebeugenständer und Kabelzug, in 8 Einheiten nach Muskelgruppe; bei jeder Übung steht, was du zu Hause mit nur Kurzhanteln machst.",
    },
    open: true,
  },
];

/** The open venues with sessions, as the room's picker choices */
export const SPORT_FILTERS: TrainingFilter<TrainingSport>[] = VENUES.filter((v) => v.open).map(
  ({ key, name, note }) => ({ key, name, note }),
);

export const AREA_FILTERS: TrainingFilter<TrainingArea>[] = [
  {
    key: "shoulder",
    name: { zh: "肩臂", en: "Shoulders & arms", de: "Schultern und Arme" },
    note: {
      zh: "护肩袖、稳肩胛，补上推举力量。",
      en: "Rotator cuff, steady shoulder blades and pushing strength.",
      de: "Rotatorenmanschette schützen, Schulterblätter stabilisieren, Drückkraft aufbauen.",
    },
  },
  {
    key: "core",
    name: { zh: "核心", en: "Core", de: "Rumpf" },
    note: {
      zh: "前后、左右、旋转都练到，把躯干稳住。",
      en: "Front, side and rotation work to keep the trunk solid.",
      de: "Vorne, hinten, seitlich und Rotation trainieren, damit der Rumpf stabil bleibt.",
    },
  },
  {
    key: "back",
    name: { zh: "背", en: "Back", de: "Rücken" },
    note: {
      zh: "强化上背和后链，对冲趴车的骑姿。",
      en: "Upper back and posterior chain, to counter the riding hunch.",
      de: "Oberen Rücken und hintere Kette kräftigen, gegen die gebeugte Haltung auf dem Rad.",
    },
  },
  {
    key: "hips",
    name: { zh: "髋臀", en: "Hips", de: "Hüfte" },
    note: {
      zh: "稳住髋臀、练强臀中肌，让膝盖走直线。",
      en: "Steady hips and a strong glute med, so the knees track straight.",
      de: "Hüfte stabilisieren und den mittleren Gesäßmuskel stärken, damit die Knie in einer Linie laufen.",
    },
  },
  {
    key: "legs",
    name: { zh: "腿", en: "Legs", de: "Beine" },
    note: {
      zh: "单腿力量、爆发跳跃和落地缓冲。",
      en: "Single-leg strength, jump power and landing control.",
      de: "Einbeinkraft, Sprungkraft und Landekontrolle.",
    },
  },
  {
    key: "full",
    name: { zh: "全身", en: "Full body", de: "Ganzkörper" },
    note: {
      zh: "上下肢和核心一块练，一节课顾到全身。",
      en: "Upper body, legs and core together in one session.",
      de: "Oberkörper, Beine und Rumpf zusammen: eine Einheit für den ganzen Körper.",
    },
  },
];

export const TODAY_SESSION = "AA_light";

const BODYWEIGHT: TrainingText = { zh: "徒手", en: "Bodyweight", de: "Ohne Geräte" };
const DUMBBELL: TrainingText = { zh: "哑铃", en: "Dumbbells", de: "Kurzhanteln" };

/** Exercise names, shared by the sessions below */
const EX = {
  birdDog: { zh: "鸟狗式", en: "Bird dog", de: "Bird Dog" },
  plank: { zh: "平板支撑", en: "Plank", de: "Unterarmstütz" },
  sidePlank: { zh: "侧平板", en: "Side plank", de: "Seitstütz" },
  bridge: { zh: "臀桥", en: "Glute bridge", de: "Glute Bridge" },
  pushup: { zh: "俯卧撑", en: "Push-up", de: "Liegestütz" },
  touchdown: { zh: "单腿蹲触地", en: "Single-leg touchdown", de: "Einbeinig zum Boden tippen" },
  bicycle: { zh: "单车卷腹", en: "Bicycle crunch", de: "Fahrrad-Crunch" },
  reverseCrunch: { zh: "反向卷腹", en: "Reverse crunch", de: "Reverse Crunch" },
  hop: { zh: "多方向跳", en: "Multiplanar hop", de: "Sprünge in mehrere Richtungen" },
  chop: { zh: "斜向劈砍", en: "Wood chop", de: "Wood Chop" },
  row: { zh: "单臂划船", en: "One-arm row", de: "Einarmiges Rudern" },
  extRot: { zh: "肩外旋", en: "External rotation", de: "Schulter-Außenrotation" },
  hamCurl: { zh: "腘绳肌屈腿", en: "Hamstring curl", de: "Beincurl" },
  floorPress: { zh: "地板卧推", en: "Floor press", de: "Floor Press" },
  stepUp: { zh: "登阶", en: "Step-up", de: "Step-up" },
  goblet: { zh: "高脚杯深蹲", en: "Goblet squat", de: "Goblet Squat" },
  calfRaise: { zh: "提踵", en: "Calf raise", de: "Wadenheben" },
  rdl: { zh: "罗马尼亚硬拉", en: "Romanian deadlift", de: "Rumänisches Kreuzheben" },
  squatJump: { zh: "深蹲跳", en: "Squat jump", de: "Kniebeugensprung" },
  splitJump: { zh: "分腿跳", en: "Split jump", de: "Split Jump" },
  splitSquat: {
    zh: "后脚抬高分腿蹲",
    en: "Rear-foot-elevated split squat",
    de: "Bulgarische Kniebeuge",
  },
  climber: { zh: "登山者", en: "Mountain climber", de: "Bergsteiger" },
  plankRow: { zh: "平板哑铃划船", en: "Plank row", de: "Plank-Rudern" },
  cobra: { zh: "俯卧眼镜蛇", en: "Prone cobra", de: "Kobra in Bauchlage" },
  tRaise: { zh: "俯卧 T 字举", en: "Prone T raise", de: "T-Heben in Bauchlage" },
  scaption: { zh: "肩胛面上举", en: "Scaption", de: "Scaption" },
  pushupPlus: { zh: "俯卧撑加强", en: "Push-up plus", de: "Liegestütz plus" },
  curlUp: { zh: "改良卷腹", en: "Curl-up", de: "Curl-up" },
  clamshell: { zh: "蚌式开合", en: "Clamshell", de: "Clamshell" },
  sideRaise: { zh: "侧卧抬腿", en: "Side-lying leg raise", de: "Seitliches Beinheben im Liegen" },
  oneLegBridge: { zh: "单腿臀桥", en: "Single-leg bridge", de: "Einbeiniges Glute Bridge" },
  oneLegCalf: { zh: "单腿提踵", en: "Single-leg calf raise", de: "Einbeiniges Wadenheben" },
  wallSit: { zh: "靠墙静蹲", en: "Wall sit", de: "Wandsitzen" },
  skater: { zh: "滑冰跳", en: "Skater hop", de: "Skater-Sprung" },
  sideLunge: { zh: "侧弓步", en: "Lateral lunge", de: "Seitlicher Ausfallschritt" },
  copenhagen: { zh: "哥本哈根侧撑", en: "Copenhagen plank", de: "Copenhagen Plank" },
  oneLegRdl: { zh: "单腿硬拉", en: "Single-leg deadlift", de: "Einbeiniges Kreuzheben" },
  press: { zh: "哑铃推举", en: "Overhead press", de: "Kurzhantel-Schulterdrücken" },
  yRaise: { zh: "俯卧 Y 字举", en: "Prone Y raise", de: "Y-Heben in Bauchlage" },
  wristCurl: { zh: "反向腕弯举", en: "Reverse wrist curl", de: "Reverse Wrist Curl" },
  hollow: { zh: "空心支撑", en: "Hollow hold", de: "Hollow Hold" },
  deadBug: { zh: "死虫式", en: "Dead bug", de: "Dead Bug" },
  benchPress: { zh: "杠铃卧推", en: "Barbell bench press", de: "Langhantel-Bankdrücken" },
  inclineDb: {
    zh: "上斜哑铃卧推",
    en: "Incline dumbbell press",
    de: "Schrägbankdrücken mit Kurzhanteln",
  },
  dip: { zh: "双杠臂屈伸", en: "Dip", de: "Dips am Barren" },
  cableFly: { zh: "绳索夹胸", en: "Cable fly", de: "Fliegende am Kabelzug" },
  barbellRow: { zh: "杠铃划船", en: "Barbell row", de: "Langhantel-Rudern" },
  pulldown: { zh: "高位下拉", en: "Lat pulldown", de: "Latzug" },
  cableRow: { zh: "坐姿绳索划船", en: "Seated cable row", de: "Sitzendes Kabelrudern" },
  facePull: { zh: "绳索面拉", en: "Face pull", de: "Face Pull am Kabelzug" },
  ohp: { zh: "杠铃站姿推举", en: "Overhead press", de: "Stehendes Langhantel-Schulterdrücken" },
  lateralRaise: { zh: "哑铃侧平举", en: "Lateral raise", de: "Kurzhantel-Seitheben" },
  rearFly: { zh: "俯身反向飞鸟", en: "Rear-delt fly", de: "Vorgebeugtes Reverse Fly" },
  barbellCurl: { zh: "杠铃弯举", en: "Barbell curl", de: "Langhantel-Curl" },
  pushdown: { zh: "绳索下压", en: "Triceps pushdown", de: "Trizepsdrücken am Kabelzug" },
  hammerCurl: { zh: "锤式弯举", en: "Hammer curl", de: "Hammer Curl" },
  overheadExt: {
    zh: "哑铃过头臂屈伸",
    en: "Overhead triceps extension",
    de: "Kurzhantel-Trizepsstrecken über Kopf",
  },
  backSquat: { zh: "杠铃深蹲", en: "Back squat", de: "Langhantel-Kniebeuge" },
  hipThrust: { zh: "杠铃臀推", en: "Hip thrust", de: "Hip Thrust mit Langhantel" },
  walkingLunge: {
    zh: "哑铃行进弓步",
    en: "Walking lunge",
    de: "Kurzhantel-Ausfallschritt im Gehen",
  },
  deadlift: { zh: "硬拉", en: "Deadlift", de: "Kreuzheben" },
  barbellRdl: {
    zh: "杠铃罗马尼亚硬拉",
    en: "Barbell Romanian deadlift",
    de: "Rumänisches Kreuzheben mit Langhantel",
  },
  backExt: { zh: "山羊挺身", en: "Back extension", de: "Rückenstrecken (45°)" },
  pullThrough: { zh: "绳索髋屈伸", en: "Cable pull-through", de: "Pull-through am Kabelzug" },
  abWheel: { zh: "健腹轮", en: "Ab wheel rollout", de: "Bauchroller" },
  cableCrunch: { zh: "绳索卷腹", en: "Cable crunch", de: "Kniender Crunch am Kabelzug" },
  cableChop: { zh: "绳索伐木", en: "Cable woodchop", de: "Wood Chop am Kabelzug" },
  standCalf: {
    zh: "杠铃站姿提踵",
    en: "Standing calf raise",
    de: "Stehendes Wadenheben mit Langhantel",
  },
  seatedCalf: { zh: "坐姿提踵", en: "Seated calf raise", de: "Sitzendes Wadenheben" },
  farmer: { zh: "农夫行走", en: "Farmer carry", de: "Farmer's Walk" },
  reverseCurl: { zh: "反握弯举", en: "Reverse curl", de: "Reverse Curl" },
  ironWristCurl: { zh: "腕弯举", en: "Wrist curl", de: "Handgelenkcurl" },
  anklePogo: { zh: "踝弹跳", en: "Ankle pogo", de: "Ankle Pogo" },
  lungeTwist: { zh: "弓步转体", en: "Lunge with a twist", de: "Ausfallschritt mit Rumpfdrehung" },
  lateralShuffle: { zh: "侧滑步", en: "Lateral shuffle", de: "Seitlicher Shuffle" },
  cmj: { zh: "反向跳", en: "Countermovement jump", de: "Countermovement Jump" },
  boxJump: { zh: "跳箱", en: "Box jump", de: "Box Jump" },
  depthJump: { zh: "跳深", en: "Depth jump", de: "Drop Jump" },
  penultimate: { zh: "倒数第二步", en: "Penultimate step", de: "Vorletzter Schritt" },
  bound: { zh: "单腿跨跳", en: "Single-leg bound", de: "Einbeiniger Bound" },
  tuckJump: { zh: "团身跳", en: "Tuck jump", de: "Hocksprung" },
  spanishSquat: { zh: "西班牙蹲", en: "Spanish squat", de: "Spanische Kniebeuge" },
  slantSquat: {
    zh: "斜板单腿蹲",
    en: "Slant-board squat",
    de: "Einbeinige Kniebeuge auf dem Schrägbrett",
  },
  nordic: { zh: "北欧腿弯举", en: "Nordic curl", de: "Nordic Curl" },
  bentKneeCalf: {
    zh: "屈膝提踵",
    en: "Bent-knee calf raise",
    de: "Wadenheben mit gebeugten Knien",
  },
  tibRaise: { zh: "胫骨前肌抬", en: "Tibialis raise", de: "Schienbeinheben" },
  decelLunge: { zh: "急停弓步", en: "Deceleration lunge", de: "Abbrems-Ausfallschritt" },
  defSlide: { zh: "防守滑步", en: "Defensive slide", de: "Defensiver Seitwärtsschritt" },
  crossover: { zh: "交叉步启动", en: "Crossover start", de: "Start mit Kreuzschritt" },
  halfKneelStart: {
    zh: "半跪启动",
    en: "Half-kneeling start",
    de: "Start aus dem halben Kniestand",
  },
  pallof: { zh: "帕洛夫推", en: "Pallof press", de: "Pallof Press" },
  ballThrow: {
    zh: "药球转体砸墙",
    en: "Med-ball rotational throw",
    de: "Medizinball-Rotationswurf an die Wand",
  },
  suitcase: { zh: "单侧负重行走", en: "Suitcase carry", de: "Suitcase Carry" },
  fistOpen: { zh: "握拳张开", en: "Fists and stars", de: "Faust und Stern" },
  tendonGlide: { zh: "勾指握拳", en: "Hook and fist", de: "Haken und Faust" },
  wristRoll: { zh: "松手转腕", en: "Loose wrist circles", de: "Lockere Handgelenkkreise" },
  wallPress: { zh: "手掌推墙", en: "Palm on the wall", de: "Hand an die Wand" },
  fingerSpread: { zh: "撑开手指", en: "Finger spread", de: "Finger spreizen" },
  jugSit: { zh: "大点后坐", en: "Sit back on jugs", de: "Am Henkel zurücksetzen" },
  openEdgeSit: { zh: "张手挂大边", en: "Open hand on a big edge", de: "Offene Hand an der breiten Leiste" },
  activeHang: { zh: "主动悬挂", en: "Active hang", de: "Aktiver Hang" },
  scapPull: { zh: "肩胛引体", en: "Scapular pull-up", de: "Schulterblatt-Klimmzug" },
  pullup: { zh: "引体向上", en: "Pull-up", de: "Klimmzug" },
  negative: { zh: "离心引体", en: "Negative pull-up", de: "Exzentrischer Klimmzug" },
  lockOff: { zh: "锁定悬停", en: "Lock-off", de: "Lock-off" },
  archer: { zh: "弓箭手引体", en: "Archer pull-up", de: "Bogenschützen-Klimmzug" },
  jugHang: { zh: "大把手悬挂", en: "Jug hang", de: "Jug-Hang" },
  crimpHang: { zh: "半握最大悬挂", en: "Half-crimp max hang", de: "Max-Hang im halben Crimp" },
  repeaters: { zh: "7/3 间歇悬挂", en: "7/3 repeaters", de: "7/3-Intervallhänge" },
  fingerExt: { zh: "手指伸肌", en: "Finger extensions", de: "Fingerstrecken" },
  pullApart: { zh: "弹力带拉开", en: "Band pull-apart", de: "Widerstandsband auseinanderziehen" },
  kneeRaise: { zh: "悬垂屈膝举腿", en: "Hanging knee raise", de: "Hängendes Knieheben" },
  toesToBar: { zh: "脚触杠", en: "Toes to bar", de: "Toes to Bar" },
  tuckLever: { zh: "团身前水平", en: "Tuck front lever", de: "Angehockter Front Lever" },
  lSit: { zh: "L 撑", en: "L-sit", de: "L-Sitz" },
  deepSquat: { zh: "深蹲开髋", en: "Deep squat pry", de: "Tiefe Hocke mit Hüftöffnung" },
  hip9090: { zh: "90/90 髋转换", en: "90/90 hip switch", de: "90/90-Hüftwechsel" },
  cossack: { zh: "哥萨克蹲", en: "Cossack squat", de: "Cossack Squat" },
  pistol: {
    zh: "辅助单腿蹲",
    en: "Assisted single-leg squat",
    de: "Unterstützte Einbein-Kniebeuge",
  },
  highStep: { zh: "高抬腿上台阶", en: "High step-up", de: "Hoher Step-up" },
} satisfies Record<string, TrainingText>;

export const TRAINING_SESSIONS: TrainingSession[] = [
  {
    id: "AA_light",
    name: { zh: "地板唤醒", en: "Floor wake-up", de: "Aufwecken am Boden" },
    plan: {
      zh: "解剖适应 · 轻量",
      en: "Anatomical adaptation · light",
      de: "Anatomische Anpassung · leicht",
    },
    minutes: 20,
    level: 1,
    focus: [
      { zh: "核心稳定", en: "Core stability", de: "Rumpfstabilität" },
      { zh: "臀腿激活", en: "Glute activation", de: "Gesäß und Beine aktivieren" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.birdDog, EX.plank, EX.sidePlank, EX.bridge, EX.pushup, EX.touchdown],
    sports: ["cycling"],
    areas: ["core", "hips"],
    href: "/training/aa-light/",
  },
  {
    id: "CORE",
    name: { zh: "核心快闪", en: "Core flash", de: "Rumpf-Blitz" },
    plan: { zh: "核心循环", en: "Core circuit", de: "Rumpf-Zirkel" },
    minutes: 16,
    level: 1,
    focus: [{ zh: "核心耐力", en: "Core endurance", de: "Rumpfausdauer" }],
    gear: BODYWEIGHT,
    exercises: [EX.bridge, EX.sidePlank, EX.plank, EX.bicycle, EX.reverseCrunch, EX.birdDog],
    sports: ["cycling"],
    areas: ["core"],
    href: "/training/core/",
  },
  {
    id: "AA_heavy",
    name: { zh: "全身打地基", en: "Full-body foundation", de: "Ganzkörper-Grundlage" },
    plan: {
      zh: "解剖适应 · 全身",
      en: "Anatomical adaptation · full body",
      de: "Anatomische Anpassung · Ganzkörper",
    },
    minutes: 29,
    level: 2,
    focus: [
      { zh: "全身", en: "Full body", de: "Ganzkörper" },
      { zh: "肩袖", en: "Rotator cuff", de: "Rotatorenmanschette" },
      { zh: "单腿平衡", en: "Single-leg balance", de: "Einbeinbalance" },
    ],
    gear: DUMBBELL,
    exercises: [EX.hop, EX.chop, EX.pushup, EX.row, EX.extRot, EX.touchdown, EX.hamCurl],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/aa-heavy/",
  },
  {
    id: "MT_light",
    name: { zh: "单边过渡", en: "One-side bridge", de: "Einseitige Brücke" },
    plan: { zh: "过渡 · 轻量", en: "Transition · light", de: "Übergang · leicht" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "核心", en: "Core", de: "Rumpf" },
      { zh: "推拉平衡", en: "Push-pull balance", de: "Push-Pull-Balance" },
      { zh: "单腿", en: "Single leg", de: "Einbeinig" },
    ],
    gear: DUMBBELL,
    exercises: [EX.birdDog, EX.sidePlank, EX.bridge, EX.floorPress, EX.row, EX.stepUp],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/mt-light/",
  },
  {
    id: "MS_light",
    name: { zh: "质量课前夜", en: "Night before intervals", de: "Abend vor den Intervallen" },
    plan: { zh: "力量 · 轻量", en: "Strength · light", de: "Kraft · leicht" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "保持状态", en: "Stay sharp", de: "Fit bleiben" },
      { zh: "不累腿", en: "Fresh legs", de: "Beine bleiben frisch" },
    ],
    gear: DUMBBELL,
    exercises: [EX.sidePlank, EX.bridge, EX.floorPress, EX.row, EX.stepUp],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/ms-light/",
  },
  {
    id: "SM_heavy",
    name: { zh: "赛季保养", en: "In-season tune-up", de: "Pflege in der Saison" },
    plan: { zh: "维持 · 全身", en: "Maintenance · full body", de: "Erhalt · Ganzkörper" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "维持力量", en: "Keep strength", de: "Kraft erhalten" },
      { zh: "全身", en: "Full body", de: "Ganzkörper" },
    ],
    gear: DUMBBELL,
    exercises: [EX.goblet, EX.pushup, EX.stepUp, EX.row, EX.calfRaise, EX.plank],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/sm-heavy/",
  },
  {
    id: "MT_heavy",
    name: { zh: "腿部加载", en: "Leg loading", de: "Beinbelastung" },
    plan: { zh: "过渡 · 腿部", en: "Transition · legs", de: "Übergang · Beine" },
    minutes: 31,
    level: 3,
    focus: [
      { zh: "股四头肌", en: "Quads", de: "Quadrizeps" },
      { zh: "臀腿后链", en: "Posterior chain", de: "Hintere Kette" },
    ],
    gear: DUMBBELL,
    exercises: [EX.goblet, EX.rdl, EX.stepUp, EX.row, EX.hamCurl, EX.plank],
    sports: ["cycling"],
    areas: ["legs"],
    href: "/training/mt-heavy/",
  },
  {
    id: "PW_heavy",
    name: { zh: "弹簧腿", en: "Spring legs", de: "Federbeine" },
    plan: {
      zh: "爆发力 · 跳跃 + 力量",
      en: "Power · jumps + strength",
      de: "Schnellkraft · Sprünge + Kraft",
    },
    minutes: 30,
    level: 4,
    focus: [
      { zh: "爆发力", en: "Power", de: "Schnellkraft" },
      { zh: "冲刺", en: "Sprint", de: "Sprint" },
    ],
    gear: DUMBBELL,
    exercises: [EX.squatJump, EX.splitJump, EX.splitSquat, EX.rdl, EX.row, EX.climber],
    sports: ["cycling", "basketball"],
    areas: ["legs"],
    href: "/training/pw-heavy/",
  },
  {
    id: "MS_heavy",
    name: { zh: "重腿日", en: "Heavy leg day", de: "Schwerer Beintag" },
    plan: { zh: "力量 · 重腿日", en: "Strength · heavy leg day", de: "Kraft · schwerer Beintag" },
    minutes: 37,
    level: 4,
    focus: [
      { zh: "最大力量", en: "Max strength", de: "Maximalkraft" },
      { zh: "单腿", en: "Single leg", de: "Einbeinig" },
      { zh: "后链", en: "Posterior chain", de: "Hintere Kette" },
    ],
    gear: DUMBBELL,
    exercises: [EX.splitSquat, EX.rdl, EX.stepUp, EX.touchdown, EX.row, EX.plankRow],
    sports: ["cycling"],
    areas: ["legs"],
    href: "/training/ms-heavy/",
  },
];

/**
 * Focused sessions: four hand-picked sessions outside the weekly plan, for one body area each. They mirror the FOCUS_*
 * templates in the scientific-training planner (strength/strength.toml), whose exercise choice and doses come from Doyle
 * ch. 7–11 and the EMG notes in its knowledge/app/ folder.
 */
export const FOCUS_SESSIONS: TrainingSession[] = [
  {
    id: "FOCUS_SHOULDER",
    name: { zh: "肩袖护航", en: "Cuff guard", de: "Manschettenschutz" },
    plan: { zh: "专项 · 肩部", en: "Focus · shoulders", de: "Schwerpunkt · Schultern" },
    minutes: 20,
    level: 1,
    focus: [
      { zh: "肩袖", en: "Rotator cuff", de: "Rotatorenmanschette" },
      { zh: "肩胛稳定", en: "Shoulder blades", de: "Schulterblätter" },
    ],
    gear: DUMBBELL,
    exercises: [EX.tRaise, EX.extRot, EX.scaption, EX.pushupPlus, EX.row, EX.cobra],
    sports: ["cycling", "bouldering"],
    areas: ["shoulder"],
    href: "/training/focus-shoulder/",
  },
  {
    id: "FOCUS_CORE",
    name: { zh: "三面核心", en: "Three-plane core", de: "Rumpf in drei Ebenen" },
    plan: { zh: "专项 · 核心", en: "Focus · core", de: "Schwerpunkt · Rumpf" },
    minutes: 20,
    level: 2,
    focus: [
      { zh: "前后 · 左右 · 旋转", en: "All three planes", de: "Alle drei Ebenen" },
      { zh: "核心耐力", en: "Core endurance", de: "Rumpfausdauer" },
    ],
    gear: DUMBBELL,
    exercises: [
      EX.curlUp,
      EX.sidePlank,
      EX.birdDog,
      EX.plankRow,
      EX.chop,
      EX.reverseCrunch,
      EX.cobra,
    ],
    sports: ["cycling", "bouldering"],
    areas: ["core"],
    href: "/training/focus-core/",
  },
  {
    id: "FOCUS_BACK",
    name: { zh: "挺背回正", en: "Back to upright", de: "Rücken wieder aufrichten" },
    plan: { zh: "专项 · 背部", en: "Focus · back", de: "Schwerpunkt · Rücken" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "对冲骑姿", en: "Counter the riding hunch", de: "Gegen die Radhaltung" },
      { zh: "后链", en: "Posterior chain", de: "Hintere Kette" },
    ],
    gear: DUMBBELL,
    exercises: [EX.rdl, EX.row, EX.cobra, EX.tRaise, EX.bridge, EX.birdDog],
    sports: ["cycling"],
    areas: ["back"],
    href: "/training/focus-back/",
  },
  {
    id: "FOCUS_HIPS",
    name: { zh: "稳髋护膝", en: "Steady hips", de: "Stabile Hüften" },
    plan: { zh: "专项 · 髋臀", en: "Focus · hips", de: "Schwerpunkt · Hüfte" },
    minutes: 21,
    level: 2,
    focus: [
      { zh: "臀中肌", en: "Glute med", de: "mittlerer Gesäßmuskel" },
      { zh: "膝盖走直线", en: "Knee tracking", de: "Knie in einer Linie" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.clamshell, EX.oneLegBridge, EX.sideRaise, EX.touchdown, EX.sidePlank],
    sports: ["cycling", "basketball"],
    areas: ["hips"],
    href: "/training/focus-hips/",
  },
];

/**
 * Sport sessions: support work for the two other sports Gen plays, also outside the weekly plan.
 * They mirror the HOOP_* and ROCK_* templates in the planner.
 */
export const SPORT_SESSIONS: TrainingSession[] = [
  {
    id: "HOOP_LAND",
    name: { zh: "落地刹车", en: "Stick the landing", de: "Landung abbremsen" },
    plan: { zh: "专项 · 篮球", en: "Focus · basketball", de: "Schwerpunkt · Basketball" },
    minutes: 21,
    level: 2,
    focus: [
      { zh: "护膝护踝", en: "Knees and ankles", de: "Knie und Knöchel" },
      { zh: "落地减速", en: "Landing and braking", de: "Landen und Abbremsen" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.oneLegCalf, EX.wallSit, EX.touchdown, EX.skater, EX.squatJump, EX.sidePlank],
    sports: ["basketball"],
    areas: ["legs"],
    href: "/training/hoop-land/",
  },
  {
    id: "HOOP_CUT",
    name: { zh: "横移变向", en: "Slide and cut", de: "Seitschritt und Richtungswechsel" },
    plan: { zh: "专项 · 篮球", en: "Focus · basketball", de: "Schwerpunkt · Basketball" },
    minutes: 18,
    level: 2,
    focus: [
      { zh: "侧向力量", en: "Side-to-side strength", de: "Seitwärtskraft" },
      { zh: "内收肌", en: "Groin", de: "Adduktoren" },
      { zh: "腘绳肌", en: "Hamstrings", de: "hintere Oberschenkelmuskeln" },
    ],
    gear: { zh: "哑铃可选", en: "Dumbbell optional", de: "Kurzhanteln optional" },
    exercises: [EX.sideLunge, EX.copenhagen, EX.oneLegRdl, EX.hamCurl, EX.hop, EX.sideRaise],
    sports: ["basketball"],
    areas: ["hips", "legs"],
    href: "/training/hoop-cut/",
  },
  {
    id: "ROCK_PUSH",
    name: { zh: "推拉平衡", en: "Push-pull balance", de: "Push-Pull-Balance" },
    plan: { zh: "专项 · 抱石", en: "Focus · bouldering", de: "Schwerpunkt · Bouldern" },
    minutes: 19,
    level: 2,
    focus: [
      { zh: "对抗肌", en: "Antagonists", de: "Gegenspieler" },
      { zh: "肩部保养", en: "Shoulder care", de: "Schulterpflege" },
    ],
    gear: DUMBBELL,
    exercises: [
      EX.pushup,
      EX.press,
      EX.yRaise,
      EX.extRot,
      EX.pushupPlus,
      EX.wristCurl,
      EX.fingerExt,
    ],
    sports: ["bouldering"],
    areas: ["shoulder"],
    href: "/training/rock-push/",
  },
  {
    id: "ROCK_TENSION",
    name: { zh: "身体张力", en: "Body tension", de: "Körperspannung" },
    plan: { zh: "专项 · 抱石", en: "Focus · bouldering", de: "Schwerpunkt · Bouldern" },
    minutes: 16,
    level: 2,
    focus: [
      { zh: "核心张力", en: "Trunk tension", de: "Rumpfspannung" },
      { zh: "勾脚后链", en: "Heel-hook chain", de: "Heel-Hook-Kette" },
    ],
    gear: DUMBBELL,
    exercises: [
      EX.hollow,
      EX.deadBug,
      EX.reverseCrunch,
      EX.sidePlank,
      EX.plankRow,
      EX.hamCurl,
      EX.sideLunge,
    ],
    sports: ["bouldering"],
    areas: ["core"],
    href: "/training/rock-tension/",
  },
];

/**
 * Climbing-gym sessions: they need a pull-up bar, a fingerboard and a box. They mirror the ROCK_PREP,
 * ROCK_HANDS, ROCK_PULL, ROCK_FINGER, ROCK_CORE and ROCK_LEGS templates in the planner.
 */
export const ROCK_GYM_SESSIONS: TrainingSession[] = [
  {
    id: "ROCK_PREP",
    name: { zh: "上墙之前", en: "Before the wall", de: "Vor der Wand" },
    plan: { zh: "岩馆 · 热身", en: "Climbing gym · warm-up", de: "Kletterhalle · Aufwärmen" },
    minutes: 12,
    level: 1,
    focus: [
      { zh: "肩胛", en: "Shoulder blades", de: "Schulterblätter" },
      { zh: "开髋", en: "Open hips", de: "Hüfte öffnen" },
    ],
    gear: { zh: "单杠 · 弹力带", en: "Bar · band", de: "Klimmzugstange · Band" },
    exercises: [EX.deepSquat, EX.hip9090, EX.pullApart, EX.scapPull, EX.activeHang],
    sports: ["bouldering"],
    areas: ["shoulder", "hips"],
    href: "/training/rock-prep/",
  },
  {
    id: "ROCK_HANDS",
    name: { zh: "手指热身", en: "Finger warm-up", de: "Finger aufwärmen" },
    plan: { zh: "岩馆 · 手指", en: "Climbing gym · fingers", de: "Kletterhalle · Finger" },
    minutes: 6,
    level: 1,
    focus: [
      { zh: "手指", en: "Fingers", de: "Finger" },
      { zh: "手腕", en: "Wrists", de: "Handgelenke" },
    ],
    gear: { zh: "大点就够", en: "Just big holds", de: "Nur große Griffe" },
    exercises: [EX.fistOpen, EX.tendonGlide, EX.wristRoll, EX.wallPress, EX.fingerSpread, EX.jugSit, EX.openEdgeSit],
    sports: ["bouldering"],
    areas: ["shoulder"],
    href: "/training/rock-hands/",
  },
  {
    id: "ROCK_PULL",
    name: { zh: "拉力进阶", en: "Pulling strength", de: "Zugkraft" },
    plan: { zh: "岩馆 · 拉力", en: "Climbing gym · pulling", de: "Kletterhalle · Ziehen" },
    minutes: 24,
    level: 3,
    focus: [
      { zh: "引体", en: "Pull-ups", de: "Klimmzüge" },
      { zh: "锁定", en: "Lock-offs", de: "Fixieren" },
    ],
    gear: { zh: "单杠 · 哑铃", en: "Bar · dumbbell", de: "Klimmzugstange · Kurzhantel" },
    exercises: [EX.scapPull, EX.negative, EX.pullup, EX.lockOff, EX.archer, EX.row],
    sports: ["bouldering"],
    areas: ["back", "shoulder"],
    href: "/training/rock-pull/",
  },
  {
    id: "ROCK_FINGER",
    name: { zh: "指力板", en: "Fingerboard", de: "Griffbrett" },
    plan: { zh: "岩馆 · 指力", en: "Climbing gym · fingers", de: "Kletterhalle · Finger" },
    minutes: 22,
    level: 4,
    focus: [
      { zh: "指力", en: "Finger strength", de: "Fingerkraft" },
      { zh: "有门槛", en: "Gated", de: "Mit Voraussetzung" },
    ],
    gear: { zh: "指力板 · 箱子", en: "Fingerboard · box", de: "Griffbrett · Box" },
    exercises: [EX.jugHang, EX.crimpHang, EX.repeaters, EX.fingerExt],
    sports: ["bouldering"],
    areas: ["shoulder"],
    href: "/training/rock-finger/",
  },
  {
    id: "ROCK_CORE",
    name: { zh: "悬垂张力", en: "Hanging tension", de: "Spannung im Hang" },
    plan: { zh: "岩馆 · 核心", en: "Climbing gym · core", de: "Kletterhalle · Rumpf" },
    minutes: 18,
    level: 3,
    focus: [
      { zh: "悬垂核心", en: "Hanging core", de: "Hängender Rumpf" },
      { zh: "身体张力", en: "Body tension", de: "Körperspannung" },
    ],
    gear: { zh: "单杠 · 双杠架", en: "Bar · parallettes", de: "Klimmzugstange · Barren" },
    exercises: [EX.kneeRaise, EX.toesToBar, EX.tuckLever, EX.lSit, EX.copenhagen],
    sports: ["bouldering"],
    areas: ["core"],
    href: "/training/rock-core/",
  },
  {
    id: "ROCK_LEGS",
    name: { zh: "高脚开髋", en: "High feet, open hips", de: "Füße hoch, Hüfte öffnen" },
    plan: {
      zh: "岩馆 · 髋腿",
      en: "Climbing gym · hips & legs",
      de: "Kletterhalle · Hüfte und Beine",
    },
    minutes: 18,
    level: 2,
    focus: [
      { zh: "髋活动度", en: "Hip mobility", de: "Hüftbeweglichkeit" },
      { zh: "单腿", en: "Single leg", de: "Einbeinig" },
    ],
    gear: { zh: "箱子", en: "Box", de: "Box" },
    exercises: [EX.deepSquat, EX.hip9090, EX.cossack, EX.pistol, EX.highStep],
    sports: ["bouldering"],
    areas: ["hips", "legs"],
    href: "/training/rock-legs/",
  },
];

/**
 * Court sessions: built by the planner as court-*.html. They need a box, a band and a medicine ball, so they are for
 * the court or a gym; the jump session has a gate (see its page notes).
 */
export const COURT_SESSIONS: TrainingSession[] = [
  {
    id: "COURT_RAMP",
    name: { zh: "上场之前", en: "Before tip-off", de: "Vor dem Spiel" },
    plan: { zh: "球场 · 热身", en: "Court · warm-up", de: "Basketballplatz · Aufwärmen" },
    minutes: 10,
    level: 1,
    focus: [
      { zh: "脚踝弹性", en: "Springy ankles", de: "Federnde Knöchel" },
      { zh: "侧向移动", en: "Moving sideways", de: "Seitwärts bewegen" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.anklePogo, EX.lungeTwist, EX.lateralShuffle, EX.bridge, EX.cmj],
    sports: ["basketball"],
    areas: ["legs", "hips"],
    href: "/training/court-ramp/",
  },
  {
    id: "COURT_JUMP",
    name: { zh: "离地", en: "Off the floor", de: "Vom Boden lösen" },
    plan: { zh: "球场 · 弹跳", en: "Court · jumps", de: "Basketballplatz · Sprünge" },
    minutes: 22,
    level: 4,
    focus: [
      { zh: "纵跳", en: "Vertical jump", de: "Vertikalsprung" },
      { zh: "起跳节奏", en: "Take-off rhythm", de: "Absprungrhythmus" },
    ],
    gear: { zh: "跳箱", en: "Box", de: "Box Jump" },
    exercises: [EX.cmj, EX.boxJump, EX.penultimate, EX.bound, EX.depthJump, EX.tuckJump],
    sports: ["basketball"],
    areas: ["legs"],
    href: "/training/court-jump/",
  },
  {
    id: "COURT_KNEE",
    name: { zh: "膝盖铠甲", en: "Knee armour", de: "Knie-Rüstung" },
    plan: { zh: "球场 · 落地", en: "Court · landing", de: "Basketballplatz · Landung" },
    minutes: 22,
    level: 3,
    focus: [
      { zh: "髌腱", en: "Patellar tendon", de: "Patellasehne" },
      { zh: "腘绳肌", en: "Hamstrings", de: "hintere Oberschenkelmuskeln" },
    ],
    gear: { zh: "弹力带 · 斜板", en: "Band · slant board", de: "Widerstandsband · Schrägbrett" },
    exercises: [
      EX.spanishSquat,
      EX.slantSquat,
      EX.nordic,
      EX.wallSit,
      EX.bentKneeCalf,
      EX.tibRaise,
    ],
    sports: ["basketball"],
    areas: ["legs"],
    href: "/training/court-knee/",
  },
  {
    id: "COURT_CUT",
    name: { zh: "第一步", en: "First step", de: "Erster Schritt" },
    plan: {
      zh: "球场 · 变向",
      en: "Court · change of direction",
      de: "Basketballplatz · Richtungswechsel",
    },
    minutes: 18,
    level: 3,
    focus: [
      { zh: "刹车", en: "Braking", de: "Bremsen" },
      { zh: "启动", en: "Starting", de: "Antritt" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.skater, EX.decelLunge, EX.defSlide, EX.crossover, EX.halfKneelStart],
    sports: ["basketball"],
    areas: ["legs", "hips"],
    href: "/training/court-cut/",
  },
  {
    id: "COURT_CORE",
    name: { zh: "抗旋转", en: "Anti-rotation", de: "Anti-Rotation" },
    plan: { zh: "球场 · 核心", en: "Court · core", de: "Basketballplatz · Rumpf" },
    minutes: 16,
    level: 2,
    focus: [
      { zh: "抗旋转", en: "Anti-rotation", de: "Anti-Rotation" },
      { zh: "转髋发力", en: "Hip-driven rotation", de: "Kraft aus der Hüftrotation" },
    ],
    gear: {
      zh: "弹力带 · 药球 · 哑铃",
      en: "Band · med ball · dumbbell",
      de: "Widerstandsband · Medizinball · Kurzhantel",
    },
    exercises: [EX.pallof, EX.ballThrow, EX.suitcase, EX.sidePlank, EX.deadBug],
    sports: ["basketball"],
    areas: ["core"],
    href: "/training/court-core/",
  },
];

/**
 * Iron-gym sessions: built by the planner as iron-*.html, one per muscle group. They need a barbell, rack, bench and
 * cables; every move names its swap for a pair of dumbbells at home.
 */
export const IRON_SESSIONS: TrainingSession[] = [
  {
    id: "IRON_CHEST",
    name: { zh: "胸", en: "Chest", de: "Brust" },
    plan: { zh: "铁馆 · 推", en: "Iron gym · push", de: "Kraftraum · Drücken" },
    minutes: 26,
    level: 3,
    focus: [
      { zh: "卧推", en: "Bench press", de: "Bankdrücken" },
      { zh: "胸大肌", en: "Chest", de: "großer Brustmuskel" },
    ],
    gear: {
      zh: "杠铃 · 卧推凳 · 双杠",
      en: "Barbell · bench · dip bars",
      de: "Langhantel · Hantelbank · Barren",
    },
    exercises: [EX.benchPress, EX.inclineDb, EX.dip, EX.cableFly],
    sports: ["iron"],
    areas: ["shoulder"],
    href: "/training/iron-chest/",
  },
  {
    id: "IRON_BACK",
    name: { zh: "背", en: "Back", de: "Rücken" },
    plan: { zh: "铁馆 · 拉", en: "Iron gym · pull", de: "Kraftraum · Ziehen" },
    minutes: 26,
    level: 3,
    focus: [
      { zh: "划船", en: "Rows", de: "Rudern" },
      { zh: "背阔肌", en: "Lats", de: "Latissimus" },
    ],
    gear: { zh: "杠铃 · 绳索", en: "Barbell · cable", de: "Langhantel · Kabelzug" },
    exercises: [EX.barbellRow, EX.pulldown, EX.cableRow, EX.facePull],
    sports: ["iron"],
    areas: ["back"],
    href: "/training/iron-back/",
  },
  {
    id: "IRON_SHOULDERS",
    name: { zh: "肩", en: "Shoulders", de: "Schultern" },
    plan: { zh: "铁馆 · 肩", en: "Iron gym · shoulders", de: "Kraftraum · Schultern" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "推举", en: "Overhead press", de: "Schulterdrücken" },
      { zh: "三角肌", en: "Delts", de: "Deltamuskel" },
    ],
    gear: { zh: "杠铃 · 哑铃", en: "Barbell · dumbbells", de: "Langhantel · Kurzhanteln" },
    exercises: [EX.ohp, EX.lateralRaise, EX.rearFly, EX.yRaise],
    sports: ["iron"],
    areas: ["shoulder"],
    href: "/training/iron-shoulders/",
  },
  {
    id: "IRON_ARMS",
    name: { zh: "臂", en: "Arms", de: "Arme" },
    plan: { zh: "铁馆 · 臂", en: "Iron gym · arms", de: "Kraftraum · Arme" },
    minutes: 20,
    level: 2,
    focus: [
      { zh: "肱二头肌", en: "Biceps", de: "Bizeps" },
      { zh: "肱三头肌", en: "Triceps", de: "Trizeps" },
    ],
    gear: {
      zh: "杠铃 · 哑铃 · 绳索",
      en: "Barbell · dumbbells · cable",
      de: "Langhantel · Kurzhanteln · Kabelzug",
    },
    exercises: [EX.barbellCurl, EX.pushdown, EX.hammerCurl, EX.overheadExt],
    sports: ["iron"],
    areas: ["shoulder"],
    href: "/training/iron-arms/",
  },
  {
    id: "IRON_LEGS",
    name: { zh: "股四与臀", en: "Quads and glutes", de: "Oberschenkel vorne und Gesäß" },
    plan: { zh: "铁馆 · 腿", en: "Iron gym · legs", de: "Kraftraum · Beine" },
    minutes: 28,
    level: 4,
    focus: [
      { zh: "深蹲", en: "Squat", de: "Kniebeuge" },
      { zh: "臀推", en: "Hip thrust", de: "Hip Thrust" },
    ],
    gear: {
      zh: "杠铃 · 深蹲架 · 卧推凳",
      en: "Barbell · rack · bench",
      de: "Langhantel · Kniebeugenständer · Hantelbank",
    },
    exercises: [EX.backSquat, EX.hipThrust, EX.walkingLunge, EX.goblet],
    sports: ["iron"],
    areas: ["legs", "hips"],
    href: "/training/iron-legs/",
  },
  {
    id: "IRON_POSTERIOR",
    name: { zh: "后链", en: "Posterior chain", de: "Hintere Kette" },
    plan: { zh: "铁馆 · 髋铰链", en: "Iron gym · hinge", de: "Kraftraum · Hip Hinge" },
    minutes: 26,
    level: 4,
    focus: [
      { zh: "硬拉", en: "Deadlift", de: "Kreuzheben" },
      { zh: "腘绳肌", en: "Hamstrings", de: "hintere Oberschenkelmuskeln" },
    ],
    gear: {
      zh: "杠铃 · 罗马椅 · 绳索",
      en: "Barbell · back-extension bench · cable",
      de: "Langhantel · Hyperextension-Bank · Kabelzug",
    },
    exercises: [EX.deadlift, EX.barbellRdl, EX.backExt, EX.pullThrough],
    sports: ["iron"],
    areas: ["back", "hips"],
    href: "/training/iron-posterior/",
  },
  {
    id: "IRON_CORE",
    name: { zh: "核心", en: "Core", de: "Rumpf" },
    plan: { zh: "铁馆 · 核心", en: "Iron gym · core", de: "Kraftraum · Rumpf" },
    minutes: 19,
    level: 3,
    focus: [
      { zh: "抗伸展", en: "Anti-extension", de: "Anti-Extension" },
      { zh: "旋转", en: "Rotation", de: "Rotation" },
    ],
    gear: { zh: "健腹轮 · 绳索", en: "Ab wheel · cable", de: "Bauchroller · Kabelzug" },
    exercises: [EX.abWheel, EX.cableCrunch, EX.cableChop, EX.pallof],
    sports: ["iron"],
    areas: ["core"],
    href: "/training/iron-core/",
  },
  {
    id: "IRON_CALVES",
    name: { zh: "小腿与前臂", en: "Calves and forearms", de: "Waden und Unterarme" },
    plan: {
      zh: "铁馆 · 小腿前臂",
      en: "Iron gym · calves, forearms",
      de: "Kraftraum · Waden, Unterarme",
    },
    minutes: 23,
    level: 2,
    focus: [
      { zh: "小腿", en: "Calves", de: "Waden" },
      { zh: "握力", en: "Grip", de: "Griffkraft" },
    ],
    gear: {
      zh: "杠铃 · 深蹲架 · 哑铃",
      en: "Barbell · rack · dumbbells",
      de: "Langhantel · Kniebeugenständer · Kurzhanteln",
    },
    exercises: [EX.standCalf, EX.seatedCalf, EX.farmer, EX.reverseCurl, EX.ironWristCurl],
    sports: ["iron"],
    areas: ["legs"],
    href: "/training/iron-calves/",
  },
];

/**
 * The snow school's warm-up, beside the slope in snowboard boots. It is reached from the run
 * (/training/snow/), not from the room, so the room does not list it. Mirrors SNOW_WARMUP.
 */
export const SNOW_WARMUP_SESSION: TrainingSession = {
  id: "SNOW_WARMUP",
  name: { zh: "上雪之前", en: "Before the snow", de: "Vor dem Schnee" },
  plan: { zh: "雪场 · 热身", en: "Snow school · warm-up", de: "Snowboardschule · Aufwärmen" },
  minutes: 8,
  level: 1,
  focus: [{ zh: "全身热起来", en: "Whole body, moving", de: "Ganzer Körper in Bewegung" }],
  gear: {
    zh: "徒手，穿着雪鞋就能做",
    en: "No kit, snowboard boots on",
    de: "Ohne Geräte, in Snowboardschuhen",
  },
  exercises: [
    { zh: "高抬腿踏步", en: "High-knee march", de: "Kniehebemarsch" },
    { zh: "手臂画圈", en: "Arm circles", de: "Armkreisen" },
    { zh: "握拳转手腕", en: "Wrist circles", de: "Handgelenke kreisen" },
    { zh: "站姿转体", en: "Stance rotation", de: "Rumpfdrehen im Boardstand" },
    { zh: "前后摆腿", en: "Leg swings", de: "Beine schwingen" },
    { zh: "提膝开髋", en: "Knee lift and open", de: "Knie heben und öffnen" },
    { zh: "下蹲举手", en: "Squat to reach", de: "Kniebeuge mit Armheben" },
    { zh: "左右移重心", en: "Weight shift", de: "Gewicht verlagern" },
    { zh: "踮脚勾脚", en: "Toe and heel rocks", de: "Zehen-Fersen-Wippe" },
    { zh: "小跳软着陆", en: "Soft hops", de: "Weiche kleine Sprünge" },
  ],
  sports: [],
  areas: ["full"],
  href: "/training/snow-warmup/",
  back: { href: "/training/snow/", text: { zh: "雪道图", en: "The run", de: "Zur Piste" } },
};

/** Stretching after any sport, so it shows in every venue. Mirrors STRETCH. */
export const STRETCH_SESSION: TrainingSession = {
  id: "STRETCH",
  name: { zh: "运动后拉伸", en: "Stretch after sport", de: "Dehnen nach dem Sport" },
  plan: { zh: "通用 · 拉伸", en: "Any sport · stretching", de: "Für jeden Sport · Dehnen" },
  minutes: 12,
  level: 1,
  focus: [
    { zh: "腿和髋", en: "Legs and hips", de: "Beine und Hüfte" },
    { zh: "背、胸和前臂", en: "Back, chest and forearms", de: "Rücken, Brust und Unterarme" },
  ],
  gear: { zh: "垫子 · 一面墙", en: "Mat · a wall", de: "Matte · eine Wand" },
  exercises: [
    { zh: "小腿拉伸", en: "Calf stretch", de: "Wadendehnung" },
    { zh: "大腿前侧拉伸", en: "Quad stretch", de: "Dehnung Oberschenkel vorne" },
    { zh: "站姿腿后侧拉伸", en: "Hamstring stretch", de: "Dehnung Oberschenkel hinten" },
    { zh: "背后扣手扩胸", en: "Chest opener", de: "Brustöffner" },
    { zh: "合掌压腕", en: "Prayer stretch", de: "Gebetsdehnung" },
    { zh: "手背对压", en: "Reverse prayer stretch", de: "Umgekehrte Gebetsdehnung" },
    {
      zh: "半跪髋前侧拉伸",
      en: "Kneeling hip flexor stretch",
      de: "Hüftbeugerdehnung im Halbkniestand",
    },
    { zh: "婴儿式", en: "Child's pose", de: "Kindhaltung" },
    { zh: "坐姿蝴蝶式", en: "Seated butterfly", de: "Schmetterlingssitz" },
    { zh: "仰卧四字拉伸", en: "Figure-four stretch", de: "Vierer-Dehnung im Liegen" },
    { zh: "仰卧扭转", en: "Lying twist", de: "Drehdehnung im Liegen" },
  ],
  sports: ["cycling", "bouldering", "basketball", "iron"],
  areas: ["full"],
  href: "/training/stretch/",
};

/** Every session of the room, in the order the unfiltered page lists them */
export const ALL_SESSIONS: TrainingSession[] = [
  ...TRAINING_SESSIONS,
  ...ROCK_GYM_SESSIONS,
  ...COURT_SESSIONS,
  ...IRON_SESSIONS,
  ...SPORT_SESSIONS,
  ...FOCUS_SESSIONS,
  STRETCH_SESSION,
  SNOW_WARMUP_SESSION,
];

/** What the room itself lists: everything but the snow school's warm-up */
export const ROOM_SESSIONS: TrainingSession[] = ALL_SESSIONS.filter(
  (s) => s !== SNOW_WARMUP_SESSION,
);
