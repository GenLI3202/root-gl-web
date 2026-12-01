/**
 * Strength sessions for the training room. They mirror the templates in the scientific-training
 * planner (strength/strength.toml): minutes and exercise lists come from there, the English names
 * follow the follow-along app's dictionary (docs/app/follow/src/en.json), a little shorter on the
 * cards. `href` points at the session's follow-along page (src/pages/training/[session].astro).
 *
 * Every session says which sports it serves and which body areas it trains; the room's picker
 * filters on those two lists (src/components/TrainingPicker.astro).
 */
export type TrainingLang = "zh" | "en";

/** One piece of text in both languages of the training room */
export interface Bilingual {
  zh: string;
  en: string;
}

/** Sports a session supports. The first one listed is the sport it was written for. */
export type TrainingSport = "cycling" | "basketball" | "bouldering";

/** Body areas a session mainly trains */
export type TrainingArea = "shoulder" | "core" | "back" | "hips" | "legs" | "full";

export interface TrainingSession {
  id: string;
  /** Theme name shown on the card */
  name: Bilingual;
  /** Planner label: phase and day type */
  plan: Bilingual;
  minutes: number;
  /** 1 easy … 4 hard */
  level: 1 | 2 | 3 | 4;
  focus: Bilingual[];
  gear: Bilingual;
  exercises: Bilingual[];
  sports: TrainingSport[];
  areas: TrainingArea[];
  href?: string;
}

/** One choice in the room's picker: a sport or a body area, with a line on what its sessions do */
export interface TrainingFilter<K extends string> {
  key: K;
  name: Bilingual;
  note: Bilingual;
}

export const SPORT_FILTERS: TrainingFilter<TrainingSport>[] = [
  {
    key: "cycling",
    name: { zh: "骑行", en: "Cycling" },
    note: {
      zh: "周计划的周期力量课，按训练阶段轮着练；后面几节是补单个部位的。",
      en: "The weekly plan's strength sessions, rotated by training phase; the last few train one area each.",
    },
  },
  {
    key: "basketball",
    name: { zh: "篮球", en: "Basketball" },
    note: {
      zh: "护膝护踝，练落地、横移和起跳。跳跃多、腿练得重的课别放打球前一天。",
      en: "Knees and ankles, landing, side-to-side strength and jumps. Keep the jump-heavy and heavy-leg ones off the day before a game.",
    },
  },
  {
    key: "bouldering",
    name: { zh: "抱石", en: "Bouldering" },
    note: {
      zh: "补练攀爬用不到的推力和肩袖，加练核心张力。爬完或休息日做。",
      en: "The pushing and rotator-cuff work climbing leaves out, plus body tension. Best after a climbing session or on a rest day.",
    },
  },
];

export const AREA_FILTERS: TrainingFilter<TrainingArea>[] = [
  {
    key: "shoulder",
    name: { zh: "肩臂", en: "Shoulders & arms" },
    note: {
      zh: "护肩袖、稳肩胛，补上推举力量。",
      en: "Rotator cuff, steady shoulder blades and pushing strength.",
    },
  },
  {
    key: "core",
    name: { zh: "核心", en: "Core" },
    note: {
      zh: "前后、左右、旋转都练到，把躯干稳住。",
      en: "Front, side and rotation work to keep the trunk solid.",
    },
  },
  {
    key: "back",
    name: { zh: "背", en: "Back" },
    note: {
      zh: "强化上背和后链，对冲趴车的骑姿。",
      en: "Upper back and posterior chain, to counter the riding hunch.",
    },
  },
  {
    key: "hips",
    name: { zh: "髋臀", en: "Hips" },
    note: {
      zh: "稳住髋臀、练强臀中肌，让膝盖走直线。",
      en: "Steady hips and a strong glute med, so the knees track straight.",
    },
  },
  {
    key: "legs",
    name: { zh: "腿", en: "Legs" },
    note: {
      zh: "单腿力量、爆发跳跃和落地缓冲。",
      en: "Single-leg strength, jump power and landing control.",
    },
  },
  {
    key: "full",
    name: { zh: "全身", en: "Full body" },
    note: {
      zh: "上下肢和核心一块练，一节课顾到全身。",
      en: "Upper body, legs and core together in one session.",
    },
  },
];

export const TODAY_SESSION = "AA_light";

const BODYWEIGHT: Bilingual = { zh: "徒手", en: "Bodyweight" };
const DUMBBELL: Bilingual = { zh: "哑铃", en: "Dumbbells" };

/** Exercise names, shared by the sessions below */
const EX = {
  birdDog: { zh: "鸟狗式", en: "Bird dog" },
  plank: { zh: "平板支撑", en: "Plank" },
  sidePlank: { zh: "侧平板", en: "Side plank" },
  bridge: { zh: "臀桥", en: "Glute bridge" },
  pushup: { zh: "俯卧撑", en: "Push-up" },
  touchdown: { zh: "单腿蹲触地", en: "Single-leg touchdown" },
  bicycle: { zh: "单车卷腹", en: "Bicycle crunch" },
  reverseCrunch: { zh: "反向卷腹", en: "Reverse crunch" },
  hop: { zh: "多方向跳", en: "Multiplanar hop" },
  chop: { zh: "斜向劈砍", en: "Wood chop" },
  row: { zh: "单臂划船", en: "One-arm row" },
  extRot: { zh: "肩外旋", en: "External rotation" },
  hamCurl: { zh: "腘绳肌屈腿", en: "Hamstring curl" },
  floorPress: { zh: "地板卧推", en: "Floor press" },
  stepUp: { zh: "登阶", en: "Step-up" },
  goblet: { zh: "高脚杯深蹲", en: "Goblet squat" },
  calfRaise: { zh: "提踵", en: "Calf raise" },
  rdl: { zh: "罗马尼亚硬拉", en: "Romanian deadlift" },
  squatJump: { zh: "深蹲跳", en: "Squat jump" },
  splitJump: { zh: "分腿跳", en: "Split jump" },
  splitSquat: { zh: "后脚抬高分腿蹲", en: "Rear-foot-elevated split squat" },
  climber: { zh: "登山者", en: "Mountain climber" },
  plankRow: { zh: "平板哑铃划船", en: "Plank row" },
  cobra: { zh: "俯卧眼镜蛇", en: "Prone cobra" },
  tRaise: { zh: "俯卧 T 字举", en: "Prone T raise" },
  scaption: { zh: "肩胛面上举", en: "Scaption" },
  pushupPlus: { zh: "俯卧撑加强", en: "Push-up plus" },
  curlUp: { zh: "改良卷腹", en: "Curl-up" },
  clamshell: { zh: "蚌式开合", en: "Clamshell" },
  sideRaise: { zh: "侧卧抬腿", en: "Side-lying leg raise" },
  oneLegBridge: { zh: "单腿臀桥", en: "Single-leg bridge" },
  oneLegCalf: { zh: "单腿提踵", en: "Single-leg calf raise" },
  wallSit: { zh: "靠墙静蹲", en: "Wall sit" },
  skater: { zh: "滑冰跳", en: "Skater hop" },
  sideLunge: { zh: "侧弓步", en: "Lateral lunge" },
  copenhagen: { zh: "哥本哈根侧撑", en: "Copenhagen plank" },
  oneLegRdl: { zh: "单腿硬拉", en: "Single-leg deadlift" },
  press: { zh: "哑铃推举", en: "Overhead press" },
  yRaise: { zh: "俯卧 Y 字举", en: "Prone Y raise" },
  wristCurl: { zh: "反向腕弯举", en: "Reverse wrist curl" },
  hollow: { zh: "空心支撑", en: "Hollow hold" },
  deadBug: { zh: "死虫式", en: "Dead bug" },
} satisfies Record<string, Bilingual>;

export const TRAINING_SESSIONS: TrainingSession[] = [
  {
    id: "AA_light",
    name: { zh: "地板唤醒", en: "Floor wake-up" },
    plan: { zh: "解剖适应 · 轻量", en: "Anatomical adaptation · light" },
    minutes: 20,
    level: 1,
    focus: [
      { zh: "核心稳定", en: "Core stability" },
      { zh: "臀腿激活", en: "Glute activation" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.birdDog, EX.plank, EX.sidePlank, EX.bridge, EX.pushup, EX.touchdown],
    sports: ["cycling"],
    areas: ["core", "hips"],
    href: "/training/aa-light/",
  },
  {
    id: "CORE",
    name: { zh: "核心快闪", en: "Core flash" },
    plan: { zh: "核心循环", en: "Core circuit" },
    minutes: 12,
    level: 1,
    focus: [{ zh: "核心耐力", en: "Core endurance" }],
    gear: BODYWEIGHT,
    exercises: [EX.bridge, EX.sidePlank, EX.plank, EX.bicycle, EX.reverseCrunch, EX.birdDog],
    sports: ["cycling"],
    areas: ["core"],
    href: "/training/core/",
  },
  {
    id: "AA_heavy",
    name: { zh: "全身打地基", en: "Full-body foundation" },
    plan: { zh: "解剖适应 · 全身", en: "Anatomical adaptation · full body" },
    minutes: 28,
    level: 2,
    focus: [
      { zh: "全身", en: "Full body" },
      { zh: "肩袖", en: "Rotator cuff" },
      { zh: "单腿平衡", en: "Single-leg balance" },
    ],
    gear: DUMBBELL,
    exercises: [EX.hop, EX.chop, EX.pushup, EX.row, EX.extRot, EX.touchdown, EX.hamCurl],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/aa-heavy/",
  },
  {
    id: "MT_light",
    name: { zh: "单边过渡", en: "One-side bridge" },
    plan: { zh: "过渡 · 轻量", en: "Transition · light" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "核心", en: "Core" },
      { zh: "推拉平衡", en: "Push-pull balance" },
      { zh: "单腿", en: "Single leg" },
    ],
    gear: DUMBBELL,
    exercises: [EX.birdDog, EX.sidePlank, EX.bridge, EX.floorPress, EX.row, EX.stepUp],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/mt-light/",
  },
  {
    id: "MS_light",
    name: { zh: "质量课前夜", en: "Night before intervals" },
    plan: { zh: "力量 · 轻量", en: "Strength · light" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "保持状态", en: "Stay sharp" },
      { zh: "不累腿", en: "Fresh legs" },
    ],
    gear: DUMBBELL,
    exercises: [EX.sidePlank, EX.bridge, EX.floorPress, EX.row, EX.stepUp],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/ms-light/",
  },
  {
    id: "SM_heavy",
    name: { zh: "赛季保养", en: "In-season tune-up" },
    plan: { zh: "维持 · 全身", en: "Maintenance · full body" },
    minutes: 22,
    level: 2,
    focus: [
      { zh: "维持力量", en: "Keep strength" },
      { zh: "全身", en: "Full body" },
    ],
    gear: DUMBBELL,
    exercises: [EX.goblet, EX.pushup, EX.stepUp, EX.row, EX.calfRaise, EX.plank],
    sports: ["cycling"],
    areas: ["full"],
    href: "/training/sm-heavy/",
  },
  {
    id: "MT_heavy",
    name: { zh: "腿部加载", en: "Leg loading" },
    plan: { zh: "过渡 · 腿部", en: "Transition · legs" },
    minutes: 30,
    level: 3,
    focus: [
      { zh: "股四头肌", en: "Quads" },
      { zh: "臀腿后链", en: "Posterior chain" },
    ],
    gear: DUMBBELL,
    exercises: [EX.goblet, EX.rdl, EX.stepUp, EX.row, EX.hamCurl, EX.plank],
    sports: ["cycling"],
    areas: ["legs"],
    href: "/training/mt-heavy/",
  },
  {
    id: "PW_heavy",
    name: { zh: "弹簧腿", en: "Spring legs" },
    plan: { zh: "爆发力 · 跳跃 + 力量", en: "Power · jumps + strength" },
    minutes: 30,
    level: 4,
    focus: [
      { zh: "爆发力", en: "Power" },
      { zh: "冲刺", en: "Sprint" },
    ],
    gear: DUMBBELL,
    exercises: [EX.squatJump, EX.splitJump, EX.splitSquat, EX.rdl, EX.row, EX.climber],
    sports: ["cycling", "basketball"],
    areas: ["legs"],
    href: "/training/pw-heavy/",
  },
  {
    id: "MS_heavy",
    name: { zh: "重腿日", en: "Heavy leg day" },
    plan: { zh: "力量 · 重腿日", en: "Strength · heavy leg day" },
    minutes: 35,
    level: 4,
    focus: [
      { zh: "最大力量", en: "Max strength" },
      { zh: "单腿", en: "Single leg" },
      { zh: "后链", en: "Posterior chain" },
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
    name: { zh: "肩袖护航", en: "Cuff guard" },
    plan: { zh: "专项 · 肩部", en: "Focus · shoulders" },
    minutes: 20,
    level: 1,
    focus: [
      { zh: "肩袖", en: "Rotator cuff" },
      { zh: "肩胛稳定", en: "Shoulder blades" },
    ],
    gear: DUMBBELL,
    exercises: [EX.tRaise, EX.extRot, EX.scaption, EX.pushupPlus, EX.row, EX.cobra],
    sports: ["cycling", "bouldering"],
    areas: ["shoulder"],
    href: "/training/focus-shoulder/",
  },
  {
    id: "FOCUS_CORE",
    name: { zh: "三面核心", en: "Three-plane core" },
    plan: { zh: "专项 · 核心", en: "Focus · core" },
    minutes: 20,
    level: 2,
    focus: [
      { zh: "前后 · 左右 · 旋转", en: "All three planes" },
      { zh: "核心耐力", en: "Core endurance" },
    ],
    gear: DUMBBELL,
    exercises: [EX.curlUp, EX.sidePlank, EX.birdDog, EX.plankRow, EX.chop, EX.reverseCrunch, EX.cobra],
    sports: ["cycling", "bouldering"],
    areas: ["core"],
    href: "/training/focus-core/",
  },
  {
    id: "FOCUS_BACK",
    name: { zh: "挺背回正", en: "Back to upright" },
    plan: { zh: "专项 · 背部", en: "Focus · back" },
    minutes: 18,
    level: 2,
    focus: [
      { zh: "对冲骑姿", en: "Counter the riding hunch" },
      { zh: "后链", en: "Posterior chain" },
    ],
    gear: DUMBBELL,
    exercises: [EX.rdl, EX.row, EX.cobra, EX.tRaise, EX.bridge, EX.birdDog],
    sports: ["cycling"],
    areas: ["back"],
    href: "/training/focus-back/",
  },
  {
    id: "FOCUS_HIPS",
    name: { zh: "稳髋护膝", en: "Steady hips" },
    plan: { zh: "专项 · 髋臀", en: "Focus · hips" },
    minutes: 21,
    level: 2,
    focus: [
      { zh: "臀中肌", en: "Glute med" },
      { zh: "膝盖走直线", en: "Knee tracking" },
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
    name: { zh: "落地刹车", en: "Stick the landing" },
    plan: { zh: "专项 · 篮球", en: "Focus · basketball" },
    minutes: 18,
    level: 2,
    focus: [
      { zh: "护膝护踝", en: "Knees and ankles" },
      { zh: "落地减速", en: "Landing and braking" },
    ],
    gear: BODYWEIGHT,
    exercises: [EX.oneLegCalf, EX.wallSit, EX.touchdown, EX.skater, EX.squatJump, EX.sidePlank],
    sports: ["basketball"],
    areas: ["legs"],
    href: "/training/hoop-land/",
  },
  {
    id: "HOOP_CUT",
    name: { zh: "横移变向", en: "Slide and cut" },
    plan: { zh: "专项 · 篮球", en: "Focus · basketball" },
    minutes: 16,
    level: 2,
    focus: [
      { zh: "侧向力量", en: "Side-to-side strength" },
      { zh: "内收肌", en: "Groin" },
      { zh: "腘绳肌", en: "Hamstrings" },
    ],
    gear: { zh: "哑铃可选", en: "Dumbbell optional" },
    exercises: [EX.sideLunge, EX.copenhagen, EX.oneLegRdl, EX.hamCurl, EX.hop, EX.sideRaise],
    sports: ["basketball"],
    areas: ["hips", "legs"],
    href: "/training/hoop-cut/",
  },
  {
    id: "ROCK_PUSH",
    name: { zh: "推拉平衡", en: "Push-pull balance" },
    plan: { zh: "专项 · 抱石", en: "Focus · bouldering" },
    minutes: 17,
    level: 2,
    focus: [
      { zh: "对抗肌", en: "Antagonists" },
      { zh: "肩部保养", en: "Shoulder care" },
    ],
    gear: DUMBBELL,
    exercises: [EX.pushup, EX.press, EX.yRaise, EX.extRot, EX.pushupPlus, EX.wristCurl],
    sports: ["bouldering"],
    areas: ["shoulder"],
    href: "/training/rock-push/",
  },
  {
    id: "ROCK_TENSION",
    name: { zh: "身体张力", en: "Body tension" },
    plan: { zh: "专项 · 抱石", en: "Focus · bouldering" },
    minutes: 16,
    level: 2,
    focus: [
      { zh: "核心张力", en: "Trunk tension" },
      { zh: "勾脚后链", en: "Heel-hook chain" },
    ],
    gear: DUMBBELL,
    exercises: [EX.hollow, EX.deadBug, EX.reverseCrunch, EX.sidePlank, EX.plankRow, EX.hamCurl, EX.sideLunge],
    sports: ["bouldering"],
    areas: ["core"],
    href: "/training/rock-tension/",
  },
];

/** Every session of the room, in the order the unfiltered page lists them */
export const ALL_SESSIONS: TrainingSession[] = [...TRAINING_SESSIONS, ...SPORT_SESSIONS, ...FOCUS_SESSIONS];
