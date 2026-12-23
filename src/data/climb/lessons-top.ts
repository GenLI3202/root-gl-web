import { t } from "./text";
import type { ClimbLesson } from "./types";

export const TOP_LESSONS: ClimbLesson[] = [
  {
    id: "top-deadpoint",
    level: "top",
    title: t("死点", "Deadpoint", "Toter Punkt"),
    ask: t(
      "就差一点，但静着够不到，又不至于跳？",
      "Just out of reach: too far to do slowly, not far enough to jump?",
      "Knapp zu kurz: statisch geht es nicht, und zum Springen ist es zu nah?",
    ),
    lead: t(
      "先沉一下，腿把身体送上去，在最高、快要往下掉的那一瞬抓住。",
      "Sink first, let your legs send you up, and grab at the highest point, just before you start to drop.",
      "Geh erst kurz tief, drück dich aus den Beinen hoch und greif am höchsten Punkt, kurz bevor du wieder sinkst.",
    ),
    parts: [
      {
        scene: "deadpoint",
        steps: [
          {
            id: "sink",
            name: t("先沉", "Sink", "Tief gehen"),
            text: t(
              "胯往下沉，手臂放直。",
              "Drop your hips with your arms long.",
              "Lass die Hüfte sinken, die Arme lang.",
            ),
          },
          {
            id: "drive",
            name: t("腿蹬", "Drive", "Abdrücken"),
            text: t(
              "腿一蹬，胯向上、向墙走。",
              "Push with your legs, hips going up and into the wall.",
              "Drück aus den Beinen, die Hüfte geht nach oben und zur Wand.",
            ),
          },
          {
            id: "float",
            name: t("出手", "Let go", "Hand raus"),
            text: t(
              "快到最高点时，手离开点伸出去。",
              "Near the top of the rise, take your hand off and reach.",
              "Kurz vor dem höchsten Punkt löst sich die Hand und geht zum Griff.",
            ),
          },
          {
            id: "catch",
            name: t("抓住", "Catch", "Zugreifen"),
            text: t("在最高处抓住。", "Take the hold at the highest point.", "Fass den Griff am höchsten Punkt."),
          },
          {
            id: "brace",
            name: t("收紧", "Tighten", "Spannung"),
            text: t(
              "马上收紧躯干，脚留在点上。",
              "Tighten your middle at once and keep your feet on.",
              "Spann sofort den Rumpf an, die Füße bleiben auf den Tritten.",
            ),
          },
        ],
        mistakes: [
          {
            id: "arms",
            name: t("只用手臂扯", "Arms only", "Nur mit den Armen"),
            look: t(
              "手臂硬拽，腿没出力。",
              "The arms yank while the legs do nothing.",
              "Die Arme reißen, die Beine tun nichts.",
            ),
            fix: t("从腿开始。", "Start from the legs.", "Fang mit den Beinen an."),
          },
          {
            id: "late",
            name: t("抓晚了", "Too late", "Zu spät"),
            look: t(
              "身体已经在往下掉，冲力全砸在手指上。",
              "Your body is already dropping and the whole jolt lands on your fingers.",
              "Der Körper fällt schon wieder, und der ganze Ruck trifft die Finger.",
            ),
            fix: t("手早一点出发。", "Move your hand earlier.", "Schick die Hand früher los."),
          },
          {
            name: t("胯往外甩", "Hips swinging out", "Die Hüfte schwingt nach außen"),
            look: t(
              "身体离开墙，抓到了也很难稳住。",
              "Your body leaves the wall, so even a caught hold is hard to keep.",
              "Der Körper geht von der Wand weg, und selbst ein gefasster Griff ist kaum zu halten.",
            ),
            fix: t(
              "蹬的时候带一点朝墙的方向。",
              "Aim the push a little into the wall.",
              "Drück dich ein wenig zur Wand hin ab.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "在最高点附近身体几乎不动：上下 2 厘米以内约有 0.13 秒，5 厘米以内约 0.2 秒。{model}",
        "Around the highest point your body hardly moves: for about 0.13 s it stays within 2 cm of the top, for about 0.2 s within 5 cm. {model}",
        "Um den höchsten Punkt bewegt sich der Körper kaum: Etwa 0,13 s bleibt er innerhalb von 2 cm, etwa 0,2 s innerhalb von 5 cm. {model}",
      ),
      t(
        "这里只算了竖直方向。出手抓要赶在这一小段里。",
        "Only the up and down motion is counted here. Your catch has to fit into that moment.",
        "Gerechnet ist nur die senkrechte Bewegung. Genau in diesem Moment musst du zupacken.",
      ),
    ],
    drill: [
      t(
        "在直壁的大点上，同一步做 5 次。先做大动作，再把幅度做小。{practice}",
        "Do the same move 5 times on big holds on a vertical wall. Start big, then make it smaller. {practice}",
        "Mach denselben Zug 5-mal an großen Griffen an der senkrechten Wand. Erst mit viel Schwung, dann immer kleiner. {practice}",
      ),
    ],
    pass: [
      t(
        "抓住的时候，身体没有明显往下坠。",
        "When you catch, your body hardly drops.",
        "Beim Zugreifen sackt der Körper kaum ab.",
      ),
    ],
    safety: [
      t(
        "手指会突然受力，先在低处、用大点练。",
        "Your fingers get a sudden load. Practise low down on big holds first.",
        "Die Finger werden ruckartig belastet. Übe zuerst weit unten an großen Griffen.",
      ),
    ],
    src: ["sac-technik", "outdoor-weite", "fuss-niegl-2010"],
  },
  {
    id: "top-dyno",
    level: "top",
    title: t("Dyno 跳", "Dyno", "Dyno"),
    ask: t("彻底够不着，跳的话怎么跳？", "Way out of reach. How do I jump for it?", "Viel zu weit weg. Und wenn ich springe: Wie geht das?"),
    lead: t(
      "主要靠腿。跳得比刚好够到再高一点，还在往上走的时候就抓住。",
      "The jump comes from the legs. Go a little higher than you need, and take the hold while you are still rising.",
      "Die Kraft kommt aus den Beinen. Spring etwas höher als nötig und greif zu, solange du noch steigst.",
    ),
    parts: [
      {
        scene: "dyno",
        steps: [
          { id: "aim", name: t("盯住目标", "Eyes on the target", "Ziel anschauen"), text: t("看准要抓的那一处，之后不再移开眼睛。", "Pick the spot you will grab and keep looking at it.", "Such dir die Stelle zum Greifen und schau nicht mehr weg.") },
          { id: "load", name: t("沉下去", "Sink", "Tief gehen"), text: t("脚踩低一点，别离手太近。手臂伸直，胯往下沉。", "Keep your feet fairly low, not too close to your hands. Straighten your arms and sink your hips.", "Setz die Füße nicht zu dicht unter die Hände. Lass die Arme lang und senk die Hüfte.") },
          { id: "drive", name: t("腿蹬到底", "Push with the legs", "Beine durchdrücken"), text: t("先蹬腿，手顺势往下拉，把身体送出去。", "Legs first, and the hands pull along to send you off.", "Erst die Beine, die Hände ziehen mit und geben dir Schwung nach oben.") },
          { id: "catch", name: t("抓住", "Catch", "Zugreifen"), text: t("瞄准点的上沿，趁身体还在往上走就抓住。这一段是慢放。", "Aim over the lip and take it while you are still rising. This part is in slow motion.", "Ziel auf die Oberkante des Griffs und greif zu, solange du noch steigst. Dieser Teil läuft in Zeitlupe.") },
          { id: "swing", name: t("让它荡一下", "Let it swing", "Ausschwingen"), text: t("脚会甩出去。收紧肚子，摆动一变小就找脚点。", "Your feet swing out. Tighten your middle, and look for footholds as soon as the swing gets smaller.", "Die Füße schwingen weg. Bauch fest, und sobald der Schwung nachlässt, such die Tritte.") },
          { id: "return", name: t("脚回墙上", "Feet back on", "Füße zurück"), text: t("一只一只踩回去，手马上就轻了。", "One foot, then the other. The weight comes off your hands at once.", "Erst der eine, dann der andere Fuß. Die Hände werden sofort leicht.") },
        ],
        mistakes: [
          { id: "arms", name: t("手先拉", "Pulling first", "Arme ziehen zu früh"), look: t("腿还没蹬完，手已经在拽，人飞不起来。", "The arms yank before the legs are done, and you never take off.", "Die Arme reißen, bevor die Beine fertig sind. Du hebst nicht ab."), fix: t("先在原地练蹬，手只是跟着。", "Practise the push on the spot. The arms only follow.", "Üb das Abdrücken auf der Stelle. Die Arme gehen nur mit.") },
          { id: "short", name: t("跳得将将好", "Only just high enough", "Nur knapp hoch genug"), look: t("差一点点就落空。", "A little less, and you miss.", "Ein bisschen weniger, und du greifst ins Leere."), fix: t("瞄高一拳。", "Aim a fist’s width higher.", "Ziel eine Faust höher.") },
          { name: t("抓住以后松着身子", "Going limp after the catch", "Nach dem Fangen locker lassen"), look: t("任它甩，肩和手指都吃力。", "The swing pulls hard on shoulders and fingers.", "Der Schwung zerrt an Schultern und Fingern."), fix: t("收腹，早点找脚。", "Tighten up and find your feet early.", "Spannung halten und früh die Füße suchen.") },
        ],
      },
    ],
    points: [
      t("实验里，比刚好够到再跳高 10 厘米，抓住时手指受力的峰值更小，成功次数也更多。{study}", "In one study, jumping 10 cm higher than needed reduced peak force on the fingers at the catch. Climbers also succeeded more often. {study}", "Im Versuch war die Spitzenkraft auf die Finger beim Zugreifen geringer, wenn die Kletternden 10 cm höher sprangen als nötig. Sie schafften den Zug auch häufiger. {study}"),
      t("起跳时，脚出的力约是手的 1.8 倍。{study}", "At take-off the feet give about 1.8 times what the hands give. {study}", "Beim Absprung leisten die Füße etwa das 1,8-Fache der Hände. {study}"),
      t("熟手做双手 dyno 时，抓住那一刻测到的峰值力是体重的 1.1 到 1.63 倍。{study}", "In experienced climbers doing two-handed dynos, peak force at the catch was 1.1 to 1.63 times body weight. {study}", "Bei erfahrenen Kletternden lag die Spitzenkraft beim Zugreifen nach einem beidarmigen Dyno beim 1,1- bis 1,63-Fachen des Körpergewichts. {study}"),
    ],
    drill: [t("只在低处、用大把手练，垫上清空。每次只做几下。{practice}", "Only low down, on big jugs, with a clear mat. A few tries at a time. {practice}", "Nur weit unten, an großen Henkeln, mit freier Matte. Immer nur ein paar Versuche. {practice}")],
    pass: [t("同一个大点，连续 3 次抓稳。", "You catch the same big hold three times in a row.", "Du fängst denselben großen Griff dreimal hintereinander.")],
    safety: [
      t("先学会落地，再学跳。落区留宽。", "Learn to land before you learn to jump. Keep a wide landing zone.", "Lern erst landen, dann springen. Halte den Fallraum breit frei."),
      t("脚滑、抓空和 dyno，合起来占坠落伤起因的 72%。{study}", "Slipping feet, missed holds and dynos together cause 72% of fall injuries. {study}", "Abrutschende Füße, verfehlte Griffe und Dynos verursachen zusammen 72 % der Sturzverletzungen. {study}"),
    ],
    src: ["fuss-niegl-2010", "phillips-2015", "hugues-2025", "beurienne-2025", "dav-lexikon"],
  },
  {
    id: "top-mantle",
    level: "top",
    title: t("撑上顶", "Mantling", "Mantle"),
    ask: t(
      "手摸到顶沿了，拉不动了，怎么上去？",
      "My hands are on the top edge and I cannot pull any more. How do I get up?",
      "Die Hände sind an der Oberkante, ziehen geht nicht mehr. Wie komme ich hoch?",
    ),
    lead: t(
      "从拉换成推：肩翻到手上方，掌根往下撑，脚踩上来站起；只在允许翻上去的墙上做。",
      "Switch from pulling to pushing: get your shoulders over your hands, press down on the heels of your hands, bring a foot up and stand, only on walls where topping out is allowed.",
      "Wechsle vom Ziehen zum Drücken: Schultern über die Hände, mit den Handballen nach unten stützen, Fuß hoch und aufstehen, und das nur an Wänden, an denen man oben aussteigen darf.",
    ),
    parts: [
      {
        scene: "mantle",
        steps: [
          {
            id: "high",
            name: t("脚踩高", "Feet up", "Füße hoch"),
            text: t("脚尽量往高处踩。", "Get your feet as high as you can.", "Setz die Füße so hoch wie möglich."),
          },
          {
            id: "pull",
            name: t("拉上来", "Pull", "Ziehen"),
            text: t(
              "拉到胸口接近顶沿。",
              "Pull until your chest is near the edge.",
              "Zieh, bis die Brust an der Kante ist.",
            ),
          },
          {
            id: "turn",
            name: t("翻腕", "Turn the wrist", "Umsetzen"),
            text: t(
              "一只手翻腕，掌根压在沿上，肘朝上。",
              "Flip one wrist so the heel of the hand presses on the edge, elbow pointing up.",
              "Dreh eine Hand um, sodass der Handballen auf der Kante liegt, der Ellbogen zeigt nach oben.",
            ),
          },
          {
            id: "press",
            name: t("撑直", "Press", "Durchstützen"),
            text: t(
              "手臂撑直，肩到手上方。",
              "Straighten the arm until your shoulder is over your hand.",
              "Streck den Arm, bis die Schulter über der Hand ist.",
            ),
          },
          {
            id: "foot",
            name: t("上脚", "Foot up", "Fuß auf die Kante"),
            text: t(
              "一只脚踩上沿，重心移过去。",
              "Put one foot on the edge and move your weight over it.",
              "Setz einen Fuß auf die Kante und verlager das Gewicht darüber.",
            ),
          },
          {
            id: "stand",
            name: t("站起来", "Stand up", "Aufstehen"),
            text: t("站起身，走向下去的路。", "Stand up and head for the way down.", "Steh auf und geh zum Abstieg."),
          },
        ],
        mistakes: [
          {
            id: "lowfeet",
            name: t("脚还很低就硬撑", "Pressing with low feet", "Stützen mit tiefen Füßen"),
            look: t(
              "只靠胳膊，撑不起来。",
              "You cannot get up on your arms alone.",
              "Nur mit den Armen kommst du nicht hoch.",
            ),
            fix: t("先把脚走高。", "Walk your feet up first.", "Erst die Füße höher setzen."),
          },
          {
            id: "leanback",
            name: t("身子往后仰", "Leaning back", "Sich zurücklehnen"),
            look: t(
              "胸离开墙，重心在手外侧，翻不上去。",
              "Your chest leaves the wall, your weight stays outside your hands, and you cannot get over.",
              "Die Brust geht von der Wand weg, das Gewicht bleibt hinter den Händen, und du kommst nicht drüber.",
            ),
            fix: t("胸贴近顶沿。", "Keep your chest close to the edge.", "Halt die Brust nah an der Kante."),
          },
          {
            name: t("膝盖先跪上去", "Knee first", "Mit dem Knie zuerst"),
            look: t(
              "膝盖卡在沿上，起不来。",
              "The knee gets stuck on the edge and you cannot rise.",
              "Das Knie bleibt an der Kante hängen, und du kommst nicht hoch.",
            ),
            fix: t("放脚，别放膝盖。", "Put a foot there, not a knee.", "Setz den Fuß auf, nicht das Knie."),
          },
        ],
      },
    ],
    points: [
      t(
        "肩膀升过顶沿，手就能从往下拉换成往下撑。{practice}",
        "As your shoulders rise above the edge, switch from pulling down to pressing down with your hands. {practice}",
        "Sobald die Schultern über die Kante kommen, wechselst du vom Ziehen zum Stützen. {practice}",
      ),
      t(
        "撑的时候手指可以松开，用掌根受力。{practice}",
        "While you press, your fingers can relax: the heel of the hand takes the load. {practice}",
        "Beim Stützen dürfen die Finger locker lassen, die Last liegt auf dem Handballen. {practice}",
      ),
      t(
        "同样是推，墙角里两脚撑开、一只手往下撑，能让手指歇一歇。{practice}",
        "Pushing helps in a corner too: with the feet braced apart and one hand pushing down, your fingers can rest. {practice}",
        "Drücken hilft auch in der Verschneidung: Füße spreizen, mit einer Hand stützen, und die Finger können ruhen. {practice}",
      ),
    ],
    drill: [
      t(
        "先在齐胸高的台子上，或墙上凸出来的大块（叫“造型”）上练撑起，再去允许翻上墙顶的墙。",
        "Practise pressing up on a chest-high ledge or a big volume first, then move to a wall where topping out is allowed.",
        "Üb das Hochstützen erst an einem brusthohen Absatz oder großen Volumen, dann an einer Wand, an der man aussteigen darf.",
      ),
    ],
    pass: [
      t(
        "在低处能不蹬地撑上去 3 次。{practice}",
        "Low down, you can press yourself up 3 times without pushing off the floor. {practice}",
        "Du stützt dich weit unten 3-mal hoch, ohne dich vom Boden abzudrücken. {practice}",
      ),
    ],
    safety: [
      t(
        "多数室内线，双手摸稳顶点就算完成，不用翻上去。",
        "On most indoor problems you finish with both hands on the top hold. You do not climb over.",
        "Bei den meisten Hallenbouldern reicht es, den Topgriff mit beiden Händen zu halten. Du steigst nicht aus.",
      ),
      t(
        "翻到一半掉下来，是位置最高的时候。",
        "Halfway over is the highest point you can fall from.",
        "Rutschst du mitten im Ausstieg ab, fällst du aus der größten Höhe.",
      ),
    ],
    strength: ["ROCK_PUSH"],
    src: ["dav-schein", "naturfreunde-technik", "outdoor-vokabular", "climbing-topout"],
  },
  {
    id: "top-recovery",
    level: "top",
    title: t("多久能再爬", "When to climb again", "Regeneration"),
    ask: t(
      "今天爬得很累，明天还能来吗？",
      "I climbed hard today. Can I come back tomorrow?",
      "Heute war es anstrengend. Kann ich morgen wiederkommen?",
    ),
    lead: t(
      "爬狠了隔一两天；关节或指根过夜还疼，就歇到不疼。{practice}",
      "After a hard session leave a day or two; if a joint or the base of a finger still hurts the next morning, rest until it does not. {practice}",
      "Nach einer harten Einheit ein, zwei Tage Pause; tut ein Gelenk oder ein Fingeransatz am nächsten Morgen noch weh, pausier, bis es vorbei ist. {practice}",
    ),
    parts: [
      {
        scene: "recovery",
        steps: [
          {
            id: "after",
            name: t("刚爬完", "Right after", "Direkt danach"),
            text: t(
              "小臂发胀，握力变低。",
              "Your forearms are pumped and your grip is weak.",
              "Die Unterarme sind dick, die Griffkraft ist schwach.",
            ),
          },
          {
            id: "day1",
            name: t("一天后", "A day later", "Nach einem Tag"),
            text: t(
              "力气大多回来了。{study}",
              "Most of the strength is back. {study}",
              "Die Kraft ist weitgehend zurück. {study}",
            ),
          },
          {
            id: "day2",
            name: t("两三天后", "Two or three days later", "Nach zwei, drei Tagen"),
            text: t(
              "两三天后，自己也觉得恢复了。{study}",
              "After two or three days you feel recovered too. {study}",
              "Nach zwei bis drei Tagen fühlst du dich auch wieder erholt. {study}",
            ),
          },
          {
            id: "check",
            name: t("早上查一查", "Morning check", "Morgencheck"),
            text: t(
              "早上按一按指根和指节，看有没有痛点。",
              "In the morning, press the base and the joints of your fingers and look for sore spots.",
              "Drück morgens auf Fingeransätze und Gelenke und such nach Schmerzpunkten.",
            ),
          },
          {
            id: "plan",
            name: t("排下一次", "Plan", "Planen"),
            text: t(
              "照查到的情况排下一次。",
              "Plan the next session by what you found.",
              "Plan die nächste Einheit nach dem, was du findest.",
            ),
          },
        ],
        mistakes: [
          {
            id: "daily",
            name: t(
              "天天爬，还天天加练",
              "Daily climbing plus training",
              "Täglich klettern plus Training",
            ),
            look: t(
              "只算加练、不算爬，负荷就漏掉了一大块。",
              "Counting only the training and not the climbing leaves out much of the load.",
              "Wer nur das Training zählt und das Klettern nicht, übersieht einen großen Teil der Last.",
            ),
            fix: t(
              "爬的天数也算进去，一周 3 到 4 天就够。{practice}",
              "Count the climbing days too: 3 to 4 days a week is enough. {practice}",
              "Zähl die Klettertage mit: 3 bis 4 Tage pro Woche reichen. {practice}",
            ),
          },
          {
            id: "pain",
            name: t("忍着过夜痛继续爬", "Climbing on next-day pain", "Trotz Morgenschmerz klettern"),
            look: t(
              "第二天早上还疼，照样上墙。",
              "It still hurts the next morning and you climb anyway.",
              "Es tut am nächsten Morgen noch weh, und du kletterst trotzdem.",
            ),
            fix: t(
              "过夜还疼，就歇到不疼。",
              "If it still hurts next morning, rest until it stops.",
              "Tut es am Morgen noch weh, pausier, bis es aufhört.",
            ),
          },
          {
            name: t("只看小臂不酸了", "Judging by the forearms only", "Nur auf die Unterarme achten"),
            look: t(
              "小臂不酸了就上难度，手指可能还没好。",
              "The forearms feel fine so you go hard, while the fingers may not be ready.",
              "Die Unterarme fühlen sich gut an, also gehst du ans Schwere, obwohl die Finger vielleicht noch nicht so weit sind.",
            ),
            fix: t("手指也查一遍。", "Check your fingers as well.", "Prüf auch die Finger."),
          },
        ],
      },
    ],
    points: [
      t(
        "一场抱石比赛后，握力在 12 小时时还低 6%，24 小时回到赛前。{study}",
        "After a bouldering competition grip strength was still 6% down at 12 hours and back to normal at 24. {study}",
        "Nach einem Boulderwettkampf lag die Griffkraft nach 12 Stunden noch 6 % tiefer, nach 24 Stunden war sie wieder wie vorher. {study}",
      ),
      t(
        "选手自己觉得能再比一场，要到大约 60 小时。{study}",
        "The climbers only felt ready to compete again after about 60 hours. {study}",
        "Bereit für den nächsten Wettkampf fühlten sie sich erst nach rund 60 Stunden. {study}",
      ),
      t(
        "测的是 9 名精英选手的握力，不代表手指的肌腱和关节。{study}",
        "It only measured grip strength, in 9 elite climbers. It says nothing about finger tendons and joints. {study}",
        "Gemessen wurde die Griffkraft von 9 Spitzenleuten. Über Sehnen und Gelenke der Finger sagt das nichts. {study}",
      ),
    ],
    drill: [
      t(
        "记一张表：哪天爬了，哪里疼。",
        "Keep a simple log: the days you climbed and what hurt.",
        "Führ eine kleine Liste: wann du geklettert bist und was wehtat.",
      ),
    ],
    pass: [
      t(
        "连续四周没有过夜的指痛、肘痛。{practice}",
        "Four weeks in a row with no finger or elbow pain that lasts overnight. {practice}",
        "Vier Wochen lang kein Finger- oder Ellbogenschmerz, der über Nacht bleibt. {practice}",
      ),
    ],
    safety: [
      t(
        "疼了好几天还不好，或者反复出现，去看医生。",
        "See a doctor if pain lasts more than a few days or keeps coming back.",
        "Hält ein Schmerz länger als ein paar Tage an oder kommt er immer wieder, geh zum Arzt.",
      ),
    ],
    src: ["gaspari-2024", "quarmby-2023", "saeterbakken-2024"],
  },
  {
    id: "top-fingerboard",
    level: "top",
    title: t("什么时候能上指力板", "Ready for a fingerboard?", "Wann ans Griffbrett?"),
    ask: t(
      "爬了几个月，想快点变强，能吊指力板吗？",
      "I have climbed for a few months and want to get stronger fast. Can I use a fingerboard?",
      "Ich klettere seit ein paar Monaten und will schnell stärker werden. Darf ich ans Griffbrett?",
    ),
    lead: t(
      "研究还没有给出公认的门槛。本站定了四个保守条件，缺一个就先别练指力板。{practice}",
      "There is no agreed threshold in the research. We use four conservative checks. If you cannot pass all of them, hold off on fingerboard training. {practice}",
      "In der Forschung gibt es keine allgemein anerkannte Grenze. Wir setzen vier vorsichtige Kriterien an. Erfüllst du eines davon nicht, warte noch mit dem Griffbretttraining. {practice}",
    ),
    parts: [
      {
        scene: "board",
        steps: [
          {
            id: "gate",
            name: t("四个条件", "Four checks", "Vier Bedingungen"),
            text: t(
              "攀岩满 1 年，满 18 岁，最近 1 个月手指没伤，大把手能稳挂 3 组、每组 20 秒。缺一个就停在这里。{practice}",
              "1 year of climbing, at least 18 years old, no finger injury in the last month, and 3 steady hangs of 20 seconds on a jug. Fail one and you stop here. {practice}",
              "1 Jahr Klettern, mindestens 18 Jahre alt, im letzten Monat keine Fingerverletzung und 3 ruhige Hänger von je 20 Sekunden am Henkel. Fehlt eins, ist hier Schluss. {practice}",
            ),
          },
          {
            id: "support",
            name: t("脚下垫箱子", "Box underfoot", "Box darunter"),
            text: t(
              "脚下放一个箱子，随时能站住。",
              "Keep a box under your feet so you can stand at any moment.",
              "Stell eine Box darunter, damit du jederzeit stehen kannst.",
            ),
          },
          {
            id: "grip",
            name: t("深边", "Deep edge", "Tiefe Leiste"),
            text: t(
              "用深的边，开手或半抠。",
              "Use a deep edge, open hand or half crimp.",
              "Nimm eine tiefe Leiste, hängend oder halb aufgestellt.",
            ),
          },
          {
            id: "hang",
            name: t("短挂", "Short hang", "Kurz hängen"),
            text: t(
              "挂得短，留着余力，肩收住。",
              "Hang briefly, stop with strength to spare, shoulders engaged.",
              "Häng nur kurz, mit Reserve, die Schultern angespannt.",
            ),
          },
          {
            id: "stop",
            name: t("疼就下", "Stop at pain", "Bei Schmerz runter"),
            text: t(
              "一出现疼痛，马上踩回箱子上。",
              "At the first pain, step straight back onto the box.",
              "Beim ersten Schmerz sofort zurück auf die Box.",
            ),
          },
        ],
        mistakes: [
          {
            id: "early",
            name: t("爬了一个月就挂小边", "Small edges after a month", "Nach einem Monat Mini-Leisten"),
            look: t(
              "手指的组织还没适应。",
              "The tissues in your fingers have not adapted yet.",
              "Das Gewebe in den Fingern hat sich noch nicht angepasst.",
            ),
            fix: t("先爬。", "Climb first.", "Erst klettern."),
          },
          {
            id: "failure",
            name: t("全抠挂到力竭", "Full crimp to failure", "Aufgestellt bis zum Abrutschen"),
            look: t(
              "指根受的力本来就大，还一直挂到掉下来。",
              "The base of the finger already takes a heavy load this way, and you hang on until you drop.",
              "Der Fingeransatz trägt so ohnehin viel, und du hängst auch noch, bis du fällst.",
            ),
            fix: t(
              "开手或半抠，留着余力。",
              "Open hand or half crimp, with strength to spare.",
              "Hängend oder halb aufgestellt und mit Reserve.",
            ),
          },
          {
            name: t("吊完接着爬极限线", "Limit climbing after hangs", "Gleich danach ans Limit"),
            look: t(
              "同一批手指连着受两次大力。",
              "The same fingers take two heavy loads in a row.",
              "Dieselben Finger werden zweimal hintereinander stark belastet.",
            ),
            fix: t("分开排。", "Put them on different days.", "Leg beides auf verschiedene Tage."),
          },
        ],
      },
    ],
    points: [
      t(
        "一份 434 人的问卷里手指痛的比例：爬了 6 年以上的，练指力板 28%，不练 44%；不到 6 年、水平到 7a 的男性，练的 78%，不练 52%。{study}",
        "In a survey of 434 climbers, among those climbing 6 years or more, finger pain was reported by 28% of fingerboard users and 44% of non-users; among men with under 6 years who had reached 7a, by 78% of users and 52% of non-users. {study}",
        "In einer Befragung von 434 Personen lag der Anteil mit Fingerschmerzen bei 6 und mehr Jahren Klettern bei 28 % mit Griffbrett und 44 % ohne; bei Männern mit weniger als 6 Jahren, die 7a erreicht hatten, bei 78 % mit und 52 % ohne. {study}",
      ),
      t(
        "这只是相关，不能说明是指力板造成的。",
        "This is a correlation. It does not show the fingerboard caused it.",
        "Das ist nur ein Zusammenhang. Dass das Griffbrett die Ursache ist, zeigt es nicht.",
      ),
      t(
        "说法不一：一份 745 人的问卷里，用指力板的人受伤几率约为 2 倍；一项针对抱石者的一年跟踪研究没发现增加。{study}",
        "Findings differ: in a survey of 745 climbers, fingerboard users had about 2 times the odds of injury; a study following boulderers for a year found no increase. {study}",
        "Die Befunde gehen auseinander: In einer Befragung von 745 Personen war das Verletzungsrisiko mit Griffbrett etwa 2-mal so hoch; eine Studie, die Bouldernde ein Jahr begleitete, fand keinen Anstieg. {study}",
      ),
      t(
        "年龄线各家也不一致。有的指南说，18 岁以下不做脱脚或动态的 campus 板训练（campus 板是钉着一排横木条的训练板）。{advice}",
        "Age limits differ too. One guideline says no feet-off or dynamic training on a campus board (a board with a ladder of wooden rungs) under 18. {advice}",
        "Auch die Altersgrenzen sind verschieden. Eine Leitlinie sagt: unter 18 kein Training ohne Füße oder mit Schwung am Campusboard (einem Brett mit Holzleisten übereinander). {advice}",
      ),
      t(
        "另一份医学说明认为，campus 板只适合爬了约 8 到 10 年的人，不适合大约 16、17 岁以下。{advice}",
        "A medical factsheet says the campus board suits only climbers with about 8 to 10 years behind them, and nobody under about 16 or 17. {advice}",
        "Ein medizinisches Merkblatt hält das Campusboard erst nach etwa 8 bis 10 Kletterjahren für geeignet, und nicht unter etwa 16, 17 Jahren. {advice}",
      ),
      t(
        "一篇综述建议，16 岁以下不做高强度指力训练；一项登记研究建议，等生长板闭合后再练 campus 板和负重训练。{advice}",
        "One review advises against high-intensity finger training under 16. A registry study recommends waiting until the growth plates have closed before starting campus board or weighted training. {advice}",
        "Eine Übersichtsarbeit rät unter 16 Jahren von intensivem Fingerkrafttraining ab. Eine Registerstudie empfiehlt, mit Campusboardtraining und Zusatzgewichten zu warten, bis die Wachstumsfugen geschlossen sind. {advice}",
      ),
      t(
        "也有人认为一刀切的年龄线太简单，但提醒说，生长期大量重复的训练确实伤过人。",
        "Others find a single age limit too simple, yet warn that lots of repetitive training during growth has injured people.",
        "Andere halten eine starre Altersgrenze für zu einfach, warnen aber: Training mit sehr vielen Wiederholungen im Wachstum hat schon Verletzungen verursacht.",
      ),
    ],
    drill: [
      t(
        "条件都满足了，照指力板那节力量课做。",
        "If you pass all four checks, follow the fingerboard strength session.",
        "Erfüllst du alle Bedingungen, halt dich an die Krafteinheit am Griffbrett.",
      ),
      t("条件没满足，先别练指力板。", "If you fail any of the checks, leave fingerboard training for later.", "Wenn nicht, warte noch mit dem Griffbretttraining."),
    ],
    pass: [
      t(
        "四个条件，你都能老实回答。",
        "You have gone through all four checks honestly.",
        "Du kannst bei allen vier Bedingungen ehrlich Ja oder Nein sagen.",
      ),
    ],
    safety: [
      t(
        "未成年人不要照成人的计划练。",
        "If you are not yet an adult, do not follow an adult training plan.",
        "Wer noch nicht erwachsen ist, trainiert nicht nach einem Plan für Erwachsene.",
      ),
      t(
        "青少年的攀岩伤里，指骨生长板的应力伤很突出，一项研究里占 45.3%。{study}",
        "In young climbers, stress injuries to the growth plates of the fingers stand out: 45.3% of injuries in one study. {study}",
        "Bei Jugendlichen fallen Stressverletzungen der Wachstumsfugen in den Fingern auf: in einer Studie 45,3 % der Verletzungen. {study}",
      ),
      t(
        "还在长个子时手指背面疼，尽快看医生。",
        "Still growing and the back of a finger hurts? See a doctor soon.",
        "Du wächst noch und ein Finger tut auf der Rückseite weh? Geh bald zum Arzt.",
      ),
    ],
    strength: ["ROCK_FINGER"],
    src: [
      "sjoman-2023",
      "denhengst-2026",
      "quarmby-2023",
      "saeterbakken-2024",
      "bmc-campus",
      "bmc-fingerboard",
      "uiaa-factsheet",
      "morrison-2007",
      "schoffl-2026",
      "schoffl-2025",
    ],
  },
];
