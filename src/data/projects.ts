import type { Locale } from "@/i18n";

/**
 * Projects page content. Research projects sit on a stage of the energy storage value
 * chain; everything else goes in the "other" group.
 */

export type StageId = "source" | "plan" | "operate" | "trade" | "hedge";

export interface Stage {
  id: StageId;
  tint: string;
  name: Record<Locale, string>;
  question: Record<Locale, string>;
}

export interface Project {
  id: string;
  stage?: StageId;
  /** What the cover (public/images/projects/<id>.webp, 1200 × 800) shows */
  coverAlt: Record<Locale, string>;
  title: Record<Locale, string>;
  status: Record<Locale, string>;
  /** One sentence for the home page and the closed card */
  summary: Record<Locale, string>;
  description: Record<Locale, string>;
  tags: string[];
  /** The project's own public page, empty when it has none, and what the link to it says */
  href: Partial<Record<Locale, string>>;
  linkLabel?: Record<Locale, string>;
  /** Secondary link shown inside the card, above the cover link */
  related?: { label: Record<Locale, string>; href: string };
}

export const STAGES: Stage[] = [
  {
    id: "source",
    tint: "var(--tint-sky)",
    name: { en: "Source", zh: "原料", de: "Rohstoffe" },
    question: {
      en: "How do we mine battery raw materials while weighing cost, environment and the people affected?",
      zh: "电池原材料怎样开采，才能兼顾成本、环境和受影响的人？",
      de: "Wie baut man Batterierohstoffe ab und wägt dabei Kosten, Umwelt und Betroffene ab?",
    },
  },
  {
    id: "plan",
    tint: "var(--tint-sage)",
    name: { en: "Plan", zh: "规划", de: "Planen" },
    question: {
      en: "Where should storage and chargers go, and how big?",
      zh: "储能和充电桩该建在哪、建多大？",
      de: "Wo sollen Speicher und Ladepunkte hin, und wie groß?",
    },
  },
  {
    id: "operate",
    tint: "var(--tint-amber)",
    name: { en: "Operate", zh: "运行", de: "Betreiben" },
    question: {
      en: "What should every asset on a site do in the next few minutes?",
      zh: "场站里的每台设备，接下来几分钟该做什么？",
      de: "Was soll jede Anlage am Standort in den nächsten Minuten tun?",
    },
  },
  {
    id: "trade",
    tint: "var(--tint-lilac)",
    name: { en: "Trade", zh: "交易", de: "Handeln" },
    question: {
      en: "Which markets should storage serve, and when?",
      zh: "储能该参与哪些市场、在什么时候？",
      de: "Welche Märkte soll ein Speicher bedienen, und wann?",
    },
  },
  {
    id: "hedge",
    tint: "var(--tint-rose)",
    name: { en: "Hedge", zh: "避险", de: "Absichern" },
    question: {
      en: "How do you decide well when prices, loads and weather are uncertain?",
      zh: "电价、负荷和天气都不确定时，怎样做出好决策？",
      de: "Wie entscheidet man gut, wenn Preise, Lasten und Wetter unsicher sind?",
    },
  },
];

const SAME = (url: string): Record<Locale, string> => ({ en: url, zh: url, de: url });

export const PROJECTS: Project[] = [
  {
    id: "lems",
    stage: "operate",
    coverAlt: {
      en: "Pencil drawing: a workshop with solar panels, a battery container, two cars at charging posts and a power line, each joined by a red line to a small cabinet in the middle of the yard.",
      zh: "铅笔画：装了光伏板的厂房、电池集装箱、充电桩旁的两辆车和一根电线杆，各有一条红线连到院子中间的小柜子。",
      de: "Bleistiftzeichnung: eine Werkstatt mit Solarmodulen, ein Batteriecontainer, zwei Autos an Ladesäulen und ein Strommast, jeweils durch eine rote Linie mit einem kleinen Schrank mitten im Hof verbunden.",
    },
    title: {
      en: "Local Energy Management System (LEMS)",
      zh: "本地能量管理系统（LEMS）",
      de: "Lokales Energiemanagementsystem (LEMS)",
    },
    status: { en: "Ongoing · Huawei", zh: "进行中 · 华为", de: "Laufend · Huawei" },
    summary: {
      en: "One system for everything on a site that makes, stores or uses electricity.",
      zh: "把一个场站里发电、储电和用电的设备当成一个整体来管。",
      de: "Ein System für alles an einem Standort, was Strom erzeugt, speichert oder verbraucht.",
    },
    description: {
      en: "I work on LEMS as a PhD intern at Huawei. It manages a site's battery, solar panels, EV chargers and electricity demand together, and takes the grid connection and the limits of the equipment into account. It is a company project, so there is no public page.",
      zh: "我在华为做博士实习，参与 LEMS 项目。它统一管理场站里的电池、光伏、充电桩和用电负荷，同时考虑并网条件和设备限制。这是公司项目，没有公开页面。",
      de: "Während meines PhD-Praktikums bei Huawei arbeite ich an LEMS. Das System koordiniert Batteriespeicher, Photovoltaik, Ladepunkte und Stromverbrauch eines Standorts und berücksichtigt dabei die Grenzen der Anlagen und des Netzanschlusses. Es ist ein internes Projekt, eine öffentliche Seite gibt es nicht.",
    },
    tags: ["BESS", "PV", "EV Charging", "Optimization"],
    href: {},
  },
  {
    id: "ev-optimizer",
    stage: "plan",
    coverAlt: {
      en: "Pencil drawing: a folded town map with a river; some pins are red, others only sketched in outline.",
      zh: "铅笔画：一张折过的小镇地图，中间有河；有几个图钉是红的，另几个只勾了轮廓。",
      de: "Bleistiftzeichnung: ein gefalteter Stadtplan mit Fluss; einige Stecknadeln sind rot, andere nur im Umriss skizziert.",
    },
    title: SAME("EV Charging Optimizer"),
    status: {
      en: "Siemens · PCT application WO2025026594",
      zh: "西门子 · PCT 专利申请 WO2025026594",
      de: "Siemens · PCT-Anmeldung WO2025026594",
    },
    summary: {
      en: "Where to build charging stations when nobody knows yet what the grid can supply.",
      zh: "电网能给多少电还说不准，充电站该建在哪儿？",
      de: "Wo Ladestationen entstehen sollen, wenn noch niemand weiß, was das Netz hergibt.",
    },
    description: {
      en: "Where should charging stations go if nobody knows yet how much power the grid can supply at each site? For my master's thesis at Siemens I wrote a stochastic mixed-integer model that chooses the sites. The work led to a published PCT patent application.",
      zh: "各个候选地点能接入多大功率还不确定，充电站该建在哪儿？我在西门子写硕士论文时，用随机混合整数规划来选址。这项工作后来有了一份公开的 PCT 专利申请。",
      de: "Wo sollen Ladestationen entstehen, wenn die verfügbare Netzanschlussleistung an den einzelnen Standorten noch unklar ist? Für meine Masterarbeit bei Siemens habe ich dafür ein stochastisches gemischt-ganzzahliges Modell geschrieben. Aus der Arbeit ging eine veröffentlichte PCT-Patentanmeldung hervor.",
    },
    tags: ["Python", "Pyomo", "CPLEX"],
    href: SAME("https://patentscope.wipo.int/search/en/detail.jsf?docId=WO2025026594"),
    linkLabel: {
      en: "View the application at WIPO",
      zh: "在 WIPO 查看专利申请",
      de: "Anmeldung bei der WIPO ansehen",
    },
  },
  {
    id: "gridkey",
    stage: "trade",
    coverAlt: {
      en: "Pencil drawing: a battery cabinet on a cobbled square among three market stalls; cables run to the stalls, whose baskets are full of glowing lamps.",
      zh: "铅笔画：石板广场上立着一个电池柜，旁边是三个小摊，电缆接到摊位上，摊上的篮子里装满发亮的灯。",
      de: "Bleistiftzeichnung: ein Batterieschrank auf einem gepflasterten Platz zwischen drei Marktständen; Kabel führen zu den Ständen, deren Körbe voller leuchtender Lampen sind.",
    },
    title: SAME("GridKey"),
    status: {
      en: "Open source · Huawei TechArena 2025",
      zh: "开源 · 华为 TechArena 2025",
      de: "Open Source · Huawei TechArena 2025",
    },
    summary: {
      en: "One battery, several electricity markets: how much power goes to each?",
      zh: "一块电池、几个电力市场，功率该怎么分？",
      de: "Eine Batterie, mehrere Strommärkte: Wie viel Leistung geht wohin?",
    },
    description: {
      en: "How much of a battery's power should go to day-ahead trading, and how much should be held in reserve for FCR and aFRR? I built GridKey for the Huawei TechArena 2025. Its Pyomo models update the schedule as time moves on and count the aging of the battery, from use and from the years.",
      zh: "一块电池，多少功率用来在日前市场买卖电，多少留给 FCR 和 aFRR 做备用？我参加华为 TechArena 2025 时做了 GridKey。里面的 Pyomo 模型会滚动更新计划，也把电池的循环老化和日历老化算进去。",
      de: "Wie viel Leistung soll eine Batterie für den Day-Ahead-Handel nutzen und wie viel für FCR und aFRR vorhalten? GridKey war mein Beitrag zur Huawei TechArena 2025. Die Pyomo-Modelle schreiben den Fahrplan fortlaufend fort und berücksichtigen die zyklische und kalendarische Alterung der Batterie.",
    },
    tags: ["Python", "Pyomo", "MILP", "HiGHS"],
    href: SAME("https://github.com/GenLI3202/GridKey"),
    linkLabel: {
      en: "Code on GitHub",
      zh: "在 GitHub 看源码",
      de: "Code auf GitHub",
    },
  },
  {
    id: "mamoda",
    stage: "source",
    coverAlt: {
      en: "Screenshot of the portal: “How should a limited mitigation budget be shared?”, with buttons for the views of the community, the mining company, the government and the buyer.",
      zh: "页面截图：标题是 How should a limited mitigation budget be shared?，下面的按钮可以切换到社区、矿方、政府和买家的视角。",
      de: "Bildschirmfoto des Portals: „How should a limited mitigation budget be shared?“, darunter Knöpfe für die Sicht von Gemeinde, Bergbaufirma, Staat und Käufer.",
    },
    title: {
      en: "MAMODA Decision Portal",
      zh: "MAMODA 决策看板",
      de: "MAMODA-Entscheidungsportal",
    },
    status: { en: "PhD · Live", zh: "博士项目 · 已上线", de: "Promotion · Live" },
    summary: {
      en: "A lithium mine, a limited budget against its harm, and what a model would do with it.",
      zh: "一座锂矿，一笔用来减轻影响的有限预算，模型会怎么花？",
      de: "Eine Lithiummine, ein begrenztes Budget gegen die Folgen, und was ein Modell damit täte.",
    },
    description: {
      en: "A lithium mine affects the people who live nearby, and the money to reduce that harm is limited. This portal, part of my PhD, shows which measures a model would spend it on, who pays, and what the community, the mining company, the government and the buyer each gain. It also says how far the result can be trusted. The decision is left to people.",
      zh: "开采锂矿会影响附近的居民，用来减轻影响的钱又有限。这个看板是我博士研究的一部分：模型会把钱花在哪些措施上，由谁来出，社区、矿方、政府和买家各得多少，结果又有多可靠。最后怎么定，还是由人来决定。",
      de: "Der Abbau von Lithium hat Folgen für die Menschen vor Ort, und das Geld, um sie zu mildern, ist begrenzt. Das Portal ist Teil meiner Promotion. Es zeigt, für welche Maßnahmen ein Modell das Geld ausgeben würde, wer zahlt und was Gemeinde, Bergbaufirma, Staat und Käufer jeweils davon haben, dazu, wie belastbar das Ergebnis ist. Entscheiden müssen Menschen.",
    },
    tags: ["Optimization", "Decision support"],
    href: SAME("https://mamoda-web-dashboard.vercel.app/"),
    linkLabel: {
      en: "Open the portal",
      zh: "打开决策看板",
      de: "Zum Entscheidungsportal",
    },
  },
  {
    id: "across",
    coverAlt: {
      en: "Screenshot of the club site: a table from the training section on what to bring on a ride.",
      zh: "俱乐部网站截图：训练栏目里的一张表，写着出门骑车要带什么。",
      de: "Bildschirmfoto der Club-Website: eine Tabelle aus dem Trainingsteil mit der Ausrüstung für eine Ausfahrt.",
    },
    title: SAME("ACC ClubHub"),
    status: { en: "Live", zh: "已上线", de: "Live" },
    summary: {
      en: "The website of my cycling club: rides, routes, gear and training.",
      zh: "我所在的骑行俱乐部的网站：活动、路线、装备和训练。",
      de: "Die Website meines Radclubs: Ausfahrten, Routen, Ausrüstung und Training.",
    },
    description: {
      en: "I help build the website of Across Cycling Club Munich: rides, routes, photos, gear and training. New entries go in without writing code.",
      zh: "我参与做了慕尼黑 Across 骑行俱乐部的网站，上面有活动、路线、照片、装备和训练内容。添内容不用写代码。",
      de: "Ich arbeite an der Website des Across Cycling Club München mit: Ausfahrten, Routen, Fotos, Ausrüstung und Training. Neue Beiträge kommen ohne Programmieren dazu.",
    },
    tags: ["Astro", "Sveltia CMS", "TypeScript", "Python"],
    href: SAME("https://www.across-cc.de/"),
    linkLabel: {
      en: "Visit the club's website",
      zh: "去俱乐部网站",
      de: "Zur Clubwebsite",
    },
    related: {
      label: {
        en: "Content posting skills for the club ↗",
        zh: "俱乐部内部用的发帖技能 ↗",
        de: "Posting-Skills für den Club ↗",
      },
      href: "https://github.com/GenLI3202/acc-content-posting-system",
    },
  },
  {
    id: "genli-dev",
    coverAlt: {
      en: "Screenshot of the home page: a drawn valley with a white house by the water, a lake and a great Buddha carved into the cliff.",
      zh: "首页截图：一座画出来的山谷，有临水的白墙小屋、湖和崖壁上的大佛。",
      de: "Bildschirmfoto der Startseite: ein gezeichnetes Tal mit weißem Haus am Wasser, See und einem großen Buddha im Fels.",
    },
    title: { en: "This Website", zh: "这个网站", de: "Diese Website" },
    status: { en: "Open source", zh: "开源", de: "Open Source" },
    summary: {
      en: "The code of the site you are looking at, valley included.",
      zh: "你正在看的这个网站的源码，山谷也在里面。",
      de: "Der Code der Website, die du gerade ansiehst, samt Tal.",
    },
    description: {
      en: "I built this site with Astro, in English, Chinese and German. You can walk through the valley on the home page. Further down are the time and the weather in Munich.",
      zh: "我用 Astro 做了这个网站，有中文、英文和德文三个版本。首页的山谷可以走进去逛，往下翻还能看到慕尼黑的时间和天气。",
      de: "Ich habe diese Website mit Astro gebaut, auf Englisch, Chinesisch und Deutsch. Auf der Startseite kannst du durch ein Tal spazieren. Weiter unten stehen die Uhrzeit und das Wetter in München.",
    },
    tags: ["Astro", "TypeScript", "CSS"],
    href: SAME("https://github.com/GenLI3202/root-gl-web"),
    linkLabel: {
      en: "Source code on GitHub",
      zh: "在 GitHub 看源码",
      de: "Quellcode auf GitHub",
    },
  },
];

/** A longer write-up on the Projects page: the question, what was built, and its limits */
export interface CaseStudy {
  id: string;
  title: Record<Locale, string>;
  status: Record<Locale, string>;
  question: Record<Locale, string>;
  built: Record<Locale, string>;
  caveat: Record<Locale, string>;
  tags: string[];
  links: { label: Record<Locale, string>; href: Record<Locale, string> }[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "ess-cool",
    title: {
      en: "ESS COOL: energy storage news with dates and sources",
      zh: "ESS COOL：标明日期和出处的储能新闻",
      de: "ESS COOL: Nachrichten über Energiespeicher mit Datum und Quelle",
    },
    status: { en: "Private preview", zh: "内部预览", de: "Private Vorschau" },
    question: {
      en: "When I read a figure in the energy storage news, can I find out where it comes from and how old it is?",
      zh: "读储能新闻时看到一个数字，能不能查到它出自哪里、是什么时候的？",
      de: "Wenn ich in einer Meldung über Energiespeicher eine Zahl lese: Kann ich nachvollziehen, woher sie stammt und wie alt sie ist?",
    },
    built: {
      en: "ESS COOL picks out the news that bears on energy storage. Each story is scored twice, independently, before it is summarized and grouped with other reports of the same event. There are daily, weekly and monthly editions. On the market, supply chain and grid pages every figure has a date and a source. Single-line diagrams show the ways to power AI data center racks and campuses.",
      zh: "ESS COOL 筛选和储能有关的报道。每条报道先独立打两次分，再写摘要，同一件事的报道归在一起。可以按日、周、月看汇总。市场、供应链和电网页面上的数字都标着日期和出处。另有单线图，画出 AI 数据中心机柜和园区的几种供电方式。",
      de: "ESS COOL wählt Meldungen aus, die Energiespeicher betreffen. Jede wird zweimal unabhängig bewertet, dann zusammengefasst und mit anderen Berichten zum selben Ereignis gebündelt. Es gibt Tages-, Wochen- und Monatsausgaben. Auf den Seiten zu Märkten, Lieferketten und Stromnetzen steht bei jeder Zahl, von wann sie ist und woher sie kommt. Einpolige Schaltbilder zeigen, wie sich Racks und ganze Standorte von KI-Rechenzentren mit Strom versorgen lassen.",
    },
    caveat: {
      en: "It isn't public. How common each way of powering a data center is, is an editorial estimate and labeled as one. The scores in the demo are examples.",
      zh: "还没有公开。各种供电架构的占比是编辑估算的，页面上有标注。演示里的评分只是示意。",
      de: "ESS COOL ist nicht öffentlich. Wie verbreitet die einzelnen Versorgungskonzepte sind, ist redaktionell geschätzt und so gekennzeichnet. Die Bewertungen in der Demo sind Beispiele.",
    },
    tags: ["React", "TypeScript", "Leaflet", "LLM pipeline"],
    links: [],
  },
  {
    id: "agent-toolbox",
    title: {
      en: "Reading papers and preparing talks with AI",
      zh: "用 AI 读论文、做报告",
      de: "Mit KI Fachartikel lesen und Vorträge vorbereiten",
    },
    status: { en: "Open source", zh: "开源", de: "Open Source" },
    question: {
      en: "When an AI agent helps me read a paper or prepare a talk, which decisions should it leave to me?",
      zh: "让 AI 帮我读论文、做报告时，哪些事可以交给它，哪些得我自己决定？",
      de: "Was kann mir ein KI-Agent beim Lesen eines Fachartikels oder beim Vorbereiten eines Vortrags abnehmen, und was will ich selbst entscheiden?",
    },
    built: {
      en: "Two sets of instructions for Claude Code and similar agents. One turns research material into interactive slides, saved as a single HTML file that opens offline. The other goes through one to three papers with you, section by section, and takes notes that name the page, the equation and the figure.",
      zh: "给 Claude Code 等智能体写的两套操作说明。一套把研究材料做成交互式幻灯片，存成一个可以离线打开的 HTML 文件。另一套陪你逐节读一到三篇论文，边读边记笔记，标出页码、公式和图表的出处。",
      de: "Zwei Anleitungen für Claude Code und ähnliche KI-Agenten. Die eine macht aus Forschungsmaterial eine interaktive Präsentation, die sich als einzelne HTML-Datei offline öffnen lässt. Die andere geht mit dir ein bis drei Fachartikel Abschnitt für Abschnitt durch und schreibt Notizen mit Seitenzahlen, Gleichungen und Abbildungen.",
    },
    caveat: {
      en: "You need an AI agent such as Claude Code, but no server of your own. At set points the agent stops and waits for your decision.",
      zh: "需要配合 Claude Code 这类智能体使用，不用另搭服务器。到了预先设定的步骤，智能体会停下来等你决定。",
      de: "Du brauchst dafür einen KI-Agenten wie Claude Code, aber keinen eigenen Server. An festgelegten Stellen wartet der Agent auf deine Entscheidung.",
    },
    tags: ["Claude Code", "SKILL.md", "HTML"],
    links: [
      {
        label: { en: "Slides skill on GitHub ↗", zh: "做幻灯片的技能 · GitHub ↗", de: "Präsentations-Skill auf GitHub ↗" },
        href: {
          en: "https://github.com/GenLI3202/html-presentation-deck",
          zh: "https://github.com/GenLI3202/html-presentation-deck",
          de: "https://github.com/GenLI3202/html-presentation-deck",
        },
      },
      {
        label: { en: "Paper skill on GitHub ↗", zh: "论文精读技能 · GitHub ↗", de: "Fachartikel-Skill auf GitHub ↗" },
        href: {
          en: "https://github.com/GenLI3202/paper-study",
          zh: "https://github.com/GenLI3202/paper-study",
          de: "https://github.com/GenLI3202/paper-study",
        },
      },
    ],
  },
  {
    id: "training-room",
    title: { en: "Training room", zh: "训练室", de: "Trainingsraum" },
    status: { en: "Live on this site", zh: "已在本站上线", de: "Live auf dieser Seite" },
    question: {
      en: "Between two rides, can I follow a strength workout on my phone and see how each exercise is done?",
      zh: "两次骑车之间，能不能用手机跟着练力量，每个动作都有示范？",
      de: "Kann ich zwischen zwei Ausfahrten am Handy ein Krafttraining mitmachen und jede Übung vorgemacht bekommen?",
    },
    built: {
      en: "Workouts you follow in the browser. An animated figure shows every exercise. The strength sessions for cycling come from a weekly plan after Friel and Doyle. There are also sessions by body area and by sport, and each page lists its sources.",
      zh: "打开浏览器就能跟练，每个动作都有动画小人示范。骑行的力量课取自一份按 Friel 和 Doyle 的方法编的每周计划。也可以按身体部位或运动项目选课，每页都列出了参考资料。",
      de: "Krafttraining zum Mitmachen im Browser. Eine animierte Figur macht jede Übung vor. Die Einheiten fürs Radfahren stammen aus einem Wochenplan nach Friel und Doyle. Dazu kommen Einheiten nach Körperbereich und Sportart, und jede Seite nennt ihre Quellen.",
    },
    caveat: {
      en: "I made it for my own training first. It is no substitute for a coach or a physiotherapist.",
      zh: "先是为我自己的训练做的，不能代替教练或理疗师。",
      de: "Ich habe es zuerst für mein eigenes Training gebaut. Es ersetzt weder Trainer noch Physiotherapeuten.",
    },
    tags: ["SVG", "Inverse kinematics", "Astro"],
    links: [
      {
        label: { en: "Open the training room →", zh: "进训练室 →", de: "Zum Trainingsraum →" },
        // back= tells the room which language to open in and where its back link goes
        href: {
          en: "/training/?back=%2Fprojects%2F",
          zh: "/training/?back=%2Fzh%2Fprojects%2F",
          de: "/training/?back=%2Fde%2Fprojects%2F",
        },
      },
    ],
  },
  {
    id: "this-world",
    title: { en: "The valley", zh: "山谷", de: "Das Tal" },
    status: { en: "On the home page", zh: "就在首页", de: "Auf der Startseite" },
    question: {
      en: "Could you find your way around my website by walking through a valley?",
      zh: "能不能在山谷里走一走，就找到我网站上的各个页面？",
      de: "Kannst du dich auf meiner Website zurechtfinden, indem du durch ein Tal spazierst?",
    },
    built: {
      en: "The home page is a valley drawn in coloured pencil and ink. You can walk through it, or ride a bike up to the snowy summit. The house by the lake holds my books, the guitar in the pavilion leads to the guitar page. The models are built in code, and the shaders were written for this site.",
      zh: "首页是一座用彩铅和水墨画的山谷。你可以在谷里散步，也可以骑车上雪山顶。推开湖边小屋的格扇就是我的书房，亭子里那把吉他通往吉他页。山谷里的模型是用代码搭的，着色器也是专门为这个网站写的。",
      de: "Die Startseite ist ein Tal in Buntstift und Tusche. Du kannst hindurchspazieren oder mit dem Rad bis zum verschneiten Gipfel fahren. Im Haus am See stehen meine Bücher, die Gitarre im Pavillon führt zur Gitarrenseite. Die Modelle sind in Code gebaut, die Shader eigens für diese Website geschrieben.",
    },
    caveat: {
      en: "If your device can't draw the valley, you see a still picture and a list of links. The notes never load it.",
      zh: "如果设备跑不动，首页会显示一幅静态画和一列链接。看笔记时不会加载山谷。",
      de: "Wenn dein Gerät das Tal nicht zeichnen kann, siehst du ein Standbild und eine Liste mit Links. Die Notizen laden es nie.",
    },
    tags: ["three.js", "GLSL", "TypeScript"],
    links: [
      {
        label: { en: "Into the valley →", zh: "进山谷 →", de: "Ins Tal →" },
        // `view=valley`: the link keeps its word also for whoever has chosen the plain page
        href: { en: "/?view=valley", zh: "/zh/?view=valley", de: "/de/?view=valley" },
      },
    ],
  },
];
