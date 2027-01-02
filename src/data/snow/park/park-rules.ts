import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const PARK_RULES: SnowLesson = {
  id: "park-rules",
  level: "park",
  title: t("公园规矩", "Rules of the park", "Regeln im Park"),
  lead: t(
    "上第一个道具之前，先学会看、等、喊、让。",
    "Before your first feature, learn to look, wait, call and clear out.",
    "Vor dem ersten Element lernst du: schauen, warten, rufen, Platz machen.",
  ),
  parts: [
    {
      scene: "park_look",
      name: t("先看一趟", "A first look", "Erst schauen"),
      steps: [
        {
          id: "look",
          name: t("从旁边滑过去，不跳", "Ride past it, no jump", "Vorbeifahren, nicht springen"),
          text: t(
            "第一趟从台子旁边慢慢滑过去，看三样：起跳沿（lip）在哪，平台（table）有多长，落地坡（landing）有没有冰、有没有人。公园里的雪一天里会变，每次来都先看一遍。",
            "On the first run, ride slowly past the jump and look at three things: where the lip is, how long the table is, and whether there is ice or anybody on the landing. Snow in a park changes during the day, so do this every time you come.",
            "Fahr beim ersten Mal langsam am Kicker vorbei und schau auf drei Dinge: wo die Kante (Lip) ist, wie lang der Table ist und ob die Landung vereist ist oder dort noch jemand ist. Der Schnee im Park ändert sich im Lauf des Tages, also schau jedes Mal neu.",
          ),
        },
      ],
      mistakes: [],
    },
    {
      scene: "park_rules",
      name: t("轮到自己", "Your turn", "Du bist dran"),
      steps: [
        {
          id: "wait",
          name: t("排队，一次一个", "Queue up, one at a time", "Anstellen, einer nach dem anderen"),
          text: t(
            "在起滑点排队，不插队，也不从侧面切进来。一个道具一次只上一个人。眼睛一直跟着前一个，直到人滑出落地坡。",
            "Wait in line where everybody drops in. No pushing ahead, no cutting in from the side. One rider on a feature at a time: follow the one before you with your eyes until they have left the landing.",
            "Stell dich dort an, wo alle losfahren. Nicht vordrängeln, nicht von der Seite hineinfahren. Immer nur einer auf einem Element: Folge dem Vorderen mit den Augen, bis er aus der Landung heraus ist.",
          ),
        },
        {
          id: "call",
          name: t("举手，喊一声", "Hand up, and call", "Hand hoch und rufen"),
          text: t(
            "轮到了，把一只手举过头顶，喊“我下了”，国外多半喊“Dropping”。旁边的人听见了，就知道要等。",
            "When it is your turn, put one hand up over your head and call “Dropping!”. The riders around you now know to wait.",
            "Bist du dran, heb eine Hand über den Kopf und ruf „Drop in!“. So wissen die anderen, dass sie warten müssen.",
          ),
        },
        {
          id: "go",
          name: t("落地坡空了才下", "Go when the landing is clear", "Losfahren, wenn die Landung frei ist"),
          text: t(
            "亲眼看到落地坡上没有人，再把板头放下去。看不见，就请人站在两头都看得到的地方打手势。中途改了主意，从台子旁边滑过去，不要停在起跳坡上。",
            "Let the nose drop only when you have seen for yourself that nobody is on the landing. If you cannot see it, ask somebody to stand where they see both ends and signal to you. Changed your mind? Ride past the jump, and never stop on the ramp.",
            "Lass die Nose erst talwärts, wenn du selbst gesehen hast, dass niemand in der Landung ist. Siehst du sie nicht, bitte jemanden, sich so hinzustellen, dass er beide Enden sieht, und dir Zeichen zu geben. Anders überlegt? Fahr am Kicker vorbei und bleib nie auf der Schräge stehen.",
          ),
        },
        {
          id: "clear",
          name: t("落地就让开", "Land and clear out", "Landen und Platz machen"),
          text: t(
            "落地以后不停，直接滑到边上，停在上面的人看得见、又不挡路的地方，面朝山上。想再来一次，沿着公园边上走回去，不从落地坡往上走。",
            "Do not stop after landing. Ride straight off to the side and wait where people above can see you and nobody has to pass, facing uphill. To go again, walk up along the edge of the park, never up the landing.",
            "Nach der Landung nicht stehen bleiben. Fahr gleich zur Seite und halte dort, wo man dich von oben sieht und du niemandem im Weg bist, Blick bergauf. Willst du noch einmal, geh am Rand des Parks hinauf, nie durch die Landung.",
          ),
        },
      ],
      mistakes: [
        {
          id: "sit",
          name: t("藏在台子背后：摔了坐着不动", "Hidden behind the jump: sitting where you fell", "Versteckt hinter dem Kicker: nach dem Sturz sitzen bleiben"),
          look: t(
            "摔在落地坡上，坐着缓一缓。台子正好挡在中间，下一个人在助滑道上看不见，到了起跳沿才看见，已经停不住了。",
            "You fall on the landing and sit there to get your breath back. The table stands in between: the next rider cannot see you from the run-in, and by the time they reach the lip they cannot stop.",
            "Du stürzt in der Landung und bleibst kurz sitzen. Der Table liegt genau dazwischen: In der Anfahrt sieht dich der Nächste nicht, und an der Kante kann er nicht mehr anhalten.",
          ),
          fix: t(
            "能动就马上挪到边上，掉下的东西以后再捡。动不了，就请旁边的人站到起跳坡前面，双臂在头顶交叉成 X，拦住下一个。",
            "If you can move, get to the side at once and fetch your things later. If you cannot, ask somebody to stand in front of the ramp with their arms crossed in an X above the head, and stop the next rider.",
            "Kannst du dich bewegen, dann sofort an den Rand, verlorene Sachen holst du später. Wenn nicht, bitte jemanden, sich vor die Schräge zu stellen, die Arme über dem Kopf zum X gekreuzt, und den Nächsten aufzuhalten.",
          ),
        },
        {
          id: "blind",
          name: t("盲跳：前一个还没走", "Jumping blind: somebody is still there", "Blind springen: Da steht noch jemand"),
          look: t(
            "看见别人飞，就低着头跟着冲。前一个还在落地坡上，正好是自己要落的地方。上了起跳坡才抬头，已经晚了。",
            "Somebody flies and you charge after them with your head down. They are still on the landing, right where you will come down. You look up on the ramp, and that is too late.",
            "Jemand springt, und du fährst mit gesenktem Kopf hinterher. Er steht noch in der Landung, genau da, wo du aufkommst. Auf der Schräge schaust du hoch, und das ist zu spät.",
          ),
          fix: t(
            "先抬头，看着前一个滑出落地坡，再举手喊，再下。拿不准就多等一会儿，排在后面的人也会等。",
            "Head up first. Watch the one before you leave the landing, then raise your hand, call, and go. If in doubt, wait a little longer; the people behind you will wait too.",
            "Erst den Kopf heben. Schau zu, bis der Vordere aus der Landung heraus ist, dann Hand hoch, rufen, los. Im Zweifel wartest du etwas länger, die anderen warten auch.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "为什么非等不可：助滑道上的人看得见台子，看不见台子背后。所以上面的人看清了再下，下面的人马上让开，两头都做到才安全。",
      "Why waiting is not optional: from the run-in you see the jump, not what is behind it. So the rider above goes only after looking, and the rider below clears out at once. It takes both.",
      "Warum das Warten sein muss: Aus der Anfahrt siehst du den Kicker, aber nicht, was dahinter ist. Wer oben steht, fährt erst nach dem Schauen los, wer unten ist, macht sofort Platz. Es braucht beides.",
    ),
    t(
      "常听说“公园是高手去的地方”。其实很多公园有给新手的一条线：离雪一巴掌高的箱子，贴着雪的小雪包，慢慢滑过去、不离雪也行。没准备好的道具，从旁边滑过。",
      "People say “the park is for experts”. Many parks have a beginners’ line, though: boxes a hand’s width off the snow and low rollers you can ride over slowly without leaving the ground. Ride past whatever you are not ready for.",
      "Oft heißt es: Der Park ist nur für Könner. Viele Parks haben aber eine Linie für den Einstieg: Boxen eine Handbreit über dem Schnee und flache Wellen, über die du langsam fahren kannst, ohne abzuheben. An allem, was noch zu groß ist, fährst du vorbei.",
    ),
  ],
  blocks: [
    {
      title: t("牌子和尺寸", "Signs and sizes", "Schilder und Größen"),
      text: t(
        "公园的难度用橙色牌子加字母表示，不用雪道的绿、蓝、红、黑。下面的数字是瑞士的标准，别的地方只能当参考。",
        "Parks mark difficulty with orange signs and letters, not with the green, blue, red and black of the pistes. The figures here are the Swiss standard; elsewhere take them as a guide.",
        "Parks zeigen die Schwierigkeit mit orangen Schildern und Buchstaben, nicht mit den Pistenfarben. Die Zahlen hier sind der Schweizer Standard, anderswo nur ein Anhaltspunkt.",
      ),
      rows: [
        {
          mark: "#ff8a1f",
          head: t("XS、S", "XS, S", "XS, S"),
          body: t(
            "从这里开始。小台的平台最长 4.5 米；小箱子离雪最高 30 厘米，能直接滑上去。",
            "Start here. Tables are at most 4.5 m long; boxes stand at most 30 cm off the snow, and you can ride straight onto them.",
            "Hier anfangen. Der Table ist höchstens 4,5 m lang, Boxen stehen höchstens 30 cm über dem Schnee, und du kannst direkt auffahren.",
          ),
        },
        {
          mark: "#ff8a1f",
          head: t("M", "M", "M"),
          body: t(
            "平台最长 9 米，道具最高 1 米。S 号每一趟都稳了再来。",
            "Tables up to 9 m, features up to 1 m high. Come back once every run on S is steady.",
            "Table bis 9 m, Elemente bis 1 m hoch. Erst wenn auf S jede Fahrt sitzt.",
          ),
        },
        {
          mark: "#ff8a1f",
          head: t("L、XL", "L, XL", "L, XL"),
          body: t(
            "L 号的平台可以到 13.5 米，XL 是给比赛选手的。站在边上看就好。",
            "Tables on L run to 13.5 m, and XL is for competition riders. Enjoy them from the side.",
            "Bei L ist der Table bis 13,5 m lang, XL ist für Wettkampffahrer. Schau sie dir vom Rand aus an.",
          ),
        },
      ],
      items: [
        t(
          "尺寸没有通用的标准，同一个字母换个雪场就不一样大。先看实物，再看字母。",
          "There is no common standard: the same letter is a different size at another resort. Trust your eyes before the letter.",
          "Einen gemeinsamen Standard gibt es nicht: Derselbe Buchstabe ist anderswo anders groß. Trau erst deinen Augen, dann dem Buchstaben.",
        ),
        t(
          "入口的牌子写着这里的规矩和手势，先读完。拉了绳的、正在整修的道具不上。",
          "The board at the entrance has the rules and hand signals of this park. Read it first. Keep off features that are roped off or being rebuilt.",
          "Auf der Tafel am Eingang stehen die Regeln und Handzeichen dieses Parks. Lies sie zuerst. Gesperrte Elemente und solche im Umbau sind tabu.",
        ),
      ],
    },
    {
      title: t("有人受伤：先拦，再叫人", "Somebody is hurt: block first, then call", "Jemand ist verletzt: erst sperren, dann rufen"),
      text: t(
        "雪道上是在伤者上方做标记。跳台不一样，要封在起跳坡前面：过了起跳沿，谁也停不住。",
        "On a piste you mark the spot above the person who is hurt. A jump is different: close it in front of the ramp, because past the lip nobody can stop.",
        "Auf der Piste markierst du die Stelle oberhalb der verletzten Person. Ein Kicker wird vor der Schräge gesperrt, denn hinter der Kante kann niemand mehr anhalten.",
      ),
      rows: [
        {
          head: t("1. 拦住下一个", "1. Stop the next one", "1. Den Nächsten aufhalten"),
          body: t(
            "一个人站到起跳坡前面，双臂在头顶交叉成 X。也可以把一块单板竖着插在那里。",
            "Somebody stands in front of the ramp, arms crossed in an X above the head. A snowboard stuck upright in the snow there works too.",
            "Jemand stellt sich vor die Schräge, die Arme über dem Kopf zum X gekreuzt. Auch ein dort senkrecht in den Schnee gestecktes Snowboard hilft.",
          ),
        },
        {
          head: t("2. 叫巡逻队", "2. Call the ski patrol", "2. Pistenrettung rufen"),
          body: t(
            "说清是哪个公园、第几个道具。电话一般印在雪场地图上，出发前先存好。",
            "Say which park and which feature. The number is usually on the resort map; save it before you set off.",
            "Sag, welcher Park und welches Element. Die Nummer steht meist auf dem Pistenplan, speicher sie vorher ein.",
          ),
        },
        {
          head: t("3. 陪着等", "3. Stay and wait", "3. Dableiben"),
          body: t(
            "不把人拉起来，不脱头盔和鞋。怎么看反应和呼吸，在“受伤了怎么办”那课。",
            "Do not pull them up, and leave helmet and boots on. How to check response and breathing is in the lesson on what to do when someone is hurt.",
            "Nicht hochziehen, Helm und Schuhe bleiben an. Wie du Reaktion und Atmung prüfst, steht in der Lektion „Wenn etwas passiert“.",
          ),
        },
      ],
      items: [
        t(
          "放哨的人常用的手势：双臂在头顶围成 O 是可以下，交叉成 X 是不行。也有雪场用挥手，以入口的牌子为准。",
          "Common signals of a spotter: arms in an O above the head mean go, arms crossed in an X mean no. Some resorts wave instead, so go by the board at the entrance.",
          "Übliche Zeichen eines Postens: Arme über dem Kopf zum O heißt frei, zum X gekreuzt heißt nein. Manche Gebiete winken stattdessen, es gilt die Tafel am Eingang.",
        ),
      ],
    },
    {
      title: t("伤的数字", "Injuries in numbers", "Verletzungen in Zahlen"),
      items: [
        t(
          "美国两座雪场 2000–2005 年的记录里，约四分之一的伤发生在公园。公园里受伤的人，伤到头的比例是雪道上的 1.31 倍，伤到背的是 1.96 倍。",
          "At two US ski areas, about a quarter of the injuries recorded from 2000 to 2005 happened in the park. Among those hurt there, the share with a head injury was 1.31 times that on the slopes, and with a back injury 1.96 times.",
          "In zwei US-Skigebieten geschah von 2000 bis 2005 etwa ein Viertel der erfassten Verletzungen im Park. Unter den dort Verletzten war der Anteil mit Kopfverletzung 1,31-mal so hoch wie auf der Piste, mit Rückenverletzung 1,96-mal.",
        ),
        t(
          "差别多半在道具上。加拿大艾伯塔省一座公园 2008–2010 年两个雪季：大家用 1000 次，最容易受伤的一类跳台约有 2.6 次受伤，另一类跳台 0.6 次，箱子 0.7 次，铁杆 0.4 次。",
          "Much depends on the feature. In one park in Alberta, Canada, over two seasons from 2008 to 2010, every 1000 uses brought about 2.6 injuries on the riskiest type of jump, 0.6 on the other type, 0.7 on boxes and 0.4 on rails.",
          "Viel hängt vom Element ab. In einem Park in Alberta, Kanada, kamen in zwei Saisons von 2008 bis 2010 auf 1000 Fahrten etwa 2,6 Verletzungen bei der riskantesten Art von Sprung, 0,6 bei der anderen Art, 0,7 auf Boxen und 0,4 auf Rails.",
        ),
        t(
          "公园里是不是伤得更重，研究说法不一。美国一家创伤中心 2009 年发表的比较里，公园和雪道送来的人，伤得差不多重。",
          "Whether park injuries are also more severe is not settled. In a comparison published by a US trauma centre in 2009, patients from the park and from the slopes were hurt about equally badly.",
          "Ob Verletzungen im Park auch schwerer sind, ist nicht geklärt. In einem 2009 veröffentlichten Vergleich eines US-Traumazentrums waren sie etwa gleich schwer wie die von der Piste.",
        ),
      ],
    },
    {
      title: t("护具", "Protection", "Schutzausrüstung"),
      items: [
        t(
          "头盔每一趟都戴。十二项研究合起来，头部受伤的可能性低了大约三分之一，没有发现颈部受伤更多。",
          "Wear a helmet on every run. Across twelve studies the odds of a head injury were about a third lower, with no sign of more neck injuries.",
          "Trag auf jeder Fahrt einen Helm. In zwölf Studien zusammen waren Kopfverletzungen etwa um ein Drittel seltener, Nackenverletzungen nicht häufiger.",
        ),
        t(
          "护腕：六项研究的综述里，戴的人手腕受伤的风险低了大约四分之三。",
          "Wrist guards: in a review of six studies, riders who wore them had about three quarters less risk of a wrist injury.",
          "Handgelenkschützer: In einer Übersicht von sechs Studien war das Risiko einer Handgelenkverletzung damit etwa drei Viertel kleiner.",
        ),
        t(
          "护背：瑞士和德国的安全机构都建议在公园里穿。能少伤多少，没有查到可靠的数字。",
          "Back protector: safety bodies in Switzerland and Germany recommend one in the park. We found no reliable figure for how much it prevents.",
          "Rückenprotektor: Fachstellen in der Schweiz und in Deutschland empfehlen ihn im Park. Wie viel er verhindert, dazu fanden wir keine verlässliche Zahl.",
        ),
      ],
    },
  ],
  drill: [
    t(
      "到公园边上站一会儿，只看不滑：从哪里起滑，谁在喊，落地以后往哪边走。",
      "Stand at the edge of the park for a while and just watch: where people drop in, who calls, which way they leave after landing.",
      "Stell dich eine Weile an den Rand des Parks und schau nur zu: Wo fahren sie los, wer ruft, wohin fahren sie nach der Landung weg?",
    ),
    t(
      "整条公园滑一趟，每个道具都从旁边过，找出哪几个是 S 号。",
      "Ride the whole park once, past every feature, and find out which ones are an S.",
      "Fahr einmal durch den ganzen Park, an jedem Element vorbei, und such die, die ein S sind.",
    ),
    t(
      "和同伴练手势：一个站在小雪包旁边做 O 和 X，另一个在起滑点看：见到 X 就等，看清 O 才下。",
      "Practise the signals with a friend: one stands beside a small roller and makes an O or an X, the other waits at the start on an X and goes only on a clear O.",
      "Übt die Zeichen zu zweit: Einer steht neben einer kleinen Welle und zeigt O oder X, der andere wartet am Start bei X und fährt erst bei einem klaren O los.",
    ),
  ],
  pass: [
    t(
      "按顺序说得出：看、等、喊、下、让",
      "You can say it in order: look, wait, call, go, clear out",
      "Du kannst es der Reihe nach sagen: schauen, warten, rufen, losfahren, Platz machen",
    ),
    t(
      "站在起滑点，指得出起跳沿、平台、落地坡，和滑完停在哪里",
      "From where you drop in, you can point to the lip, the table and the landing, and to the place where you will stop",
      "Am Startpunkt kannst du Kante, Table und Landung zeigen und die Stelle, an der du anhalten wirst",
    ),
  ],
  safety: [
    t(
      "台子顶上、起跳坡上、落地坡上都不停，也不横穿。非过不可，先看上面有没有人要下。",
      "Never stop on top of a jump, on the ramp or on the landing, and do not ride across them. If you have to, look uphill first for anyone about to drop in.",
      "Nie oben auf dem Kicker, auf der Schräge oder in der Landung anhalten und nicht quer darüberfahren. Muss es sein, schau erst nach oben, ob jemand losfährt.",
    ),
    t(
      "累了、雪冻硬了、光线平得看不清雪面，今天就不上道具。",
      "Tired, or the snow is frozen hard, or the light is so flat you cannot read the ground? No features today.",
      "Müde, der Schnee hart gefroren oder das Licht so flach, dass du den Boden nicht erkennst? Dann heute keine Elemente.",
    ),
  ],
  src: [
    "NSAA-park",
    "CASI",
    "NZSIA-park",
    "SKUS-park",
    "BFU-parks",
    "BFU-snowpark",
    "DSV-park",
    "skisafety-park",
    "pique-orange",
    "palisades-park",
    "49n-park",
    "falls-park",
    "brooks-2010",
    "russell-2014",
    "moffat-2009",
    "russell-2010",
    "russell-2007",
  ],
};

export const PARK_RULES_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "safe",
    works: { scene: "park_rules", beat: "call" },
    text: t(
      "跟着别人就冲，看不见落地坡上还有没有人。先看、再等、喊一声，落地就让开。",
      "Just follow, and you can’t see who is still on the landing. So look, wait, call, and clear out.",
      "Fährst du nur hinterher, siehst du nicht, wer noch in der Landung ist. Also: schauen, warten, rufen.",
    ),
    told: [
      t("看见别人飞，就跟着冲", "Somebody flies, so you charge after them", "Jemand springt, du fährst hinterher"),
      t("前一个没走，就在落点上", "They are still there, right where you land", "Er steht noch genau da, wo du landest"),
      t("摔了坐着，后面的人看不见", "Sit where you fell, and the jump hides you", "Wer sitzen bleibt, den sieht niemand"),
      t("第一趟不跳，先滑过去看", "So ride past first, and have a look", "Also erst vorbeifahren und schauen"),
      t("一次一个，喊一声再下", "One at a time: hand up, call, go", "Immer nur einer: Hand hoch, rufen, los"),
    ],
    sure: t("说得出等什么、喊什么、停在哪。", "You know what to wait for, what to call and where to stop.", "Du weißt, worauf du wartest, was du rufst und wo du hältst."),
    helps: t("进公园的每一趟", "every run in the park", "jede Fahrt im Park"),
    when: t(
      "连续转弯滑稳以后，第一次进公园之前看一遍。箱子和跳台那几课都从这几条开始。换一座雪场，先看那里的牌子：尺寸和手势会不一样。",
      "Read it once your linked turns are steady and before your first time in a park. The lessons on boxes and jumps all start from here. At another resort, read the board first: sizes and signals differ.",
      "Lies das, wenn du Kurven sicher verbindest und bevor du das erste Mal in einen Park fährst. Die Lektionen zu Boxen und Kickern bauen darauf auf. In einem anderen Gebiet lies zuerst die Tafel: Größen und Zeichen sind dort anders.",
    ),
    after: {
      lesson: "link",
      text: t(
        "连续转弯让人想停就停，前面有谁也都看得见。公园里多了一样：台子背后的人看不见。",
        "Linked turns let you stop when you want, and you see who is ahead. The park adds something new: behind a jump you see nobody.",
        "Mit verbundenen Kurven hältst du an, wann du willst, und siehst, wer vor dir ist. Im Park kommt etwas dazu: Wer hinter dem Kicker ist, den siehst du nicht.",
      ),
    },
    care: t("看不见落地坡，就先别下", "Can’t see the landing? Don’t go", "Landung nicht zu sehen? Nicht losfahren"),
  },
  captions: {
    park_look: {
      steps: {
        look: t("第一趟不跳，从旁边滑过去看一遍。", "No jump on the first run: ride past it and look.", "Beim ersten Mal nicht springen: vorbeifahren und schauen."),
      },
    },
    park_rules: {
      steps: {
        wait: t("排队，一次一个，看着前一个滑开。", "One at a time: watch the one before you clear out.", "Einer nach dem anderen: zuschauen, bis der Vordere weg ist."),
        call: t("轮到了，举手喊一声：我下了！", "Your turn: hand up, and call “Dropping!”", "Du bist dran: Hand hoch und „Drop in!“ rufen."),
        go: t("落地坡空了，才下。", "Go only when the landing is clear.", "Erst losfahren, wenn die Landung frei ist."),
        clear: t("落地不停，马上滑到边上。", "Do not stop after landing: straight off to the side.", "Nach der Landung nicht anhalten: gleich zur Seite."),
      },
      slips: {
        sit: [
          t("摔了坐着不动，台子挡住，后面看不见。", "Sitting where you fell: the jump hides you from the next one.", "Sitzen geblieben: Der Kicker verdeckt dich vor dem Nächsten."),
          t("能动就挪开；动不了，请人在上面打叉。", "Move aside if you can. If not, have someone signal X above.", "Geh zur Seite, wenn du kannst. Sonst lass oben ein X zeigen."),
        ],
        blind: [
          t("前一个还没走，已经冲上起跳坡。", "Somebody is still there, and you are on the ramp already.", "Da steht noch jemand, und du bist schon auf der Schräge."),
          t("抬头看，前一个滑开了，再喊再下。", "Head up: once they have cleared out, call, then go.", "Kopf hoch: Erst wenn der Vordere weg ist, rufen und los."),
        ],
      },
    },
  },
};

export const PARK_RULES_REFS: Record<string, SnowRef> = {
  "NSAA-park": {
    text: "National Ski Areas Association (NSAA). Park SMART: terrain park safety.",
    url: "https://nsaa.org/terrainparksafety/",
  },
  "BFU-snowpark": {
    text: "Beratungsstelle für Unfallverhütung (BFU). Ratgeber: Verhalten im Snowpark.",
    url: "https://www.bfu.ch/de/ratgeber/verhalten-im-snowpark",
  },
  "DSV-park": {
    text: "Stiftung Sicherheit im Skisport. Fun-Park-Regeln.",
    url: "https://www.stiftung.ski/fileadmin/Sicherheit/Fun-Park_Regeln_mit_Bildern.pdf",
  },
  "skisafety-park": {
    text: "National Ski Areas Association (NSAA), Ski Safety U.S. Terrain park safety.",
    url: "https://skisafety.us/terrain-park-safety",
  },
  "pique-orange": {
    text: "Pique Newsmagazine. Terrain parks go orange.",
    url: "https://www.piquenewsmagazine.com/whistler-news/terrain-parks-go-orange-2468328",
  },
  "palisades-park": {
    text: "Palisades Tahoe. Terrain park safety.",
    url: "https://www.palisadestahoe.com/footer/safety/terrain-parks",
  },
  "49n-park": {
    text: "49° North Mountain Resort. Freestyle education and etiquette.",
    url: "https://ski49n.com/49/freestyle",
  },
  "falls-park": {
    text: "Falls Creek Alpine Resort. Terrain parks.",
    url: "https://www.fallscreek.com.au/falls-terrain-parks/",
  },
  "brooks-2010": {
    text: "Brooks MA, Evans MD, Rivara FP. Evaluation of skiing and snowboarding injuries sustained in terrain parks versus traditional slopes. Inj Prev. 2010;16(2):119-122.",
    url: "https://doi.org/10.1136/ip.2009.022608",
  },
  "russell-2014": {
    text: "Russell K, Meeuwisse WH, Nettel-Aguirre A, et al. Feature-specific terrain park-injury rates and risk factors in snowboarders: a case-control study. Br J Sports Med. 2014;48(1):23-28.",
    url: "https://doi.org/10.1136/bjsports-2012-091912",
  },
  "moffat-2009": {
    text: "Moffat C, McIntosh S, Bringhurst J, Danenhauer K, Gilmore N, Hopkins CL. Terrain park injuries. West J Emerg Med. 2009;10(4):257-262.",
    url: "https://westjem.com/original-research/terrain-park-injuries.html",
  },
};
