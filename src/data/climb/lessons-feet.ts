import { t } from "./text";
import type { ClimbLesson } from "./types";

export const FEET_LESSONS: ClimbLesson[] = [
  {
    id: "feet-toes",
    level: "feet",
    title: t("脚尖踩点和换脚", "Stand on your toes, swap feet", "Mit der Spitze treten, Füße wechseln"),
    ask: t(
      "脚踩点的哪里、用鞋的哪里？",
      "Which part of my shoe goes on which part of the hold?",
      "Mit welchem Teil des Schuhs trete ich wohin?",
    ),
    lead: t(
      "用大脚趾那一块的鞋尖踩，放上去就不挪；换脚时先把重量移开。",
      "Step with the tip of the shoe by your big toe and leave it there; to swap feet, take the weight off first.",
      "Tritt mit der Schuhspitze beim großen Zeh und lass sie dort; vor dem Fußwechsel erst das Gewicht wegnehmen.",
    ),
    parts: [
      {
        scene: "toes",
        steps: [
          {
            id: "look",
            name: t("盯住点", "Watch the hold", "Tritt anschauen"),
            text: t(
              "眼睛看着脚点，直到脚放上去。",
              "Keep your eyes on the foothold until your foot is on it.",
              "Schau den Tritt an, bis der Fuß darauf steht.",
            ),
          },
          {
            id: "place",
            name: t("轻轻放鞋尖", "Set the toe", "Spitze setzen"),
            text: t(
              "大脚趾内侧的鞋尖，轻轻放到点上最好站的地方。",
              "Set the inside tip of the shoe gently on the best part of the hold.",
              "Setz die Spitze am großen Zeh leise auf die beste Stelle des Tritts.",
            ),
          },
          {
            id: "weight",
            name: t("移重心", "Weight on", "Belasten"),
            text: t(
              "重心移过去。脚跟放稳，不抖。",
              "Move your weight onto it. Keep the heel still.",
              "Verlager das Gewicht darauf. Die Ferse bleibt ruhig.",
            ),
          },
          {
            id: "pivot",
            name: t("转胯", "Pivot", "Drehen"),
            text: t(
              "以鞋尖为轴，左右转一转胯，脚不离点。",
              "Turn your hips left and right around the toe without lifting it.",
              "Dreh die Hüfte um die Spitze nach links und rechts, der Fuß bleibt stehen.",
            ),
          },
          {
            id: "clear",
            name: t("腾地方", "Make room", "Platz machen"),
            text: t(
              "要换脚时，重量先交给另一只脚或手。原来那只脚往外让一让。",
              "To swap, first give the weight to your other foot or your hands. Then move the old foot over to the outer side of the hold.",
              "Zum Wechseln verlagerst du das Gewicht erst auf den anderen Fuß oder die Hände. Dann rückt der alte Fuß nach außen.",
            ),
          },
          {
            id: "swap",
            name: t("换脚", "Swap", "Wechseln"),
            text: t(
              "左脚的鞋尖从上面放进点里，右脚抽走，再把重量压到左脚上。",
              "Bring the left toe in from above, pull the right foot out, then put your weight on the left.",
              "Setz die linke Spitze von oben auf den Tritt, zieh den rechten Fuß weg und belaste dann links.",
            ),
          },
        ],
        mistakes: [
          {
            id: "arch",
            name: t("用足弓踩", "Stepping with the arch", "Mit der Fußmitte treten"),
            look: t(
              "走路的习惯，整只脚怼上去。胯被顶住转不动，脚跟还会撞墙。",
              "The walking habit: the whole foot goes on. Your hips get stuck and your heel knocks into the wall.",
              "Die Gewohnheit vom Gehen: der ganze Fuß kommt drauf. Die Hüfte sitzt fest und die Ferse stößt an die Wand.",
            ),
            fix: t(
              "踩之前停半秒，看清再放。{practice}",
              "Pause for half a second, look, then place. {practice}",
              "Halt eine halbe Sekunde inne, schau hin, dann setz den Fuß. {practice}",
            ),
          },
          {
            id: "scrape",
            name: t("蹭着墙找点", "Scraping around for the hold", "Den Tritt ertasten"),
            look: t(
              "没看脚就抬起来，在墙上刮来刮去。",
              "You lift your foot without looking and scrape it along the wall.",
              "Der Fuß geht ohne Blick hoch und schabt an der Wand herum.",
            ),
            fix: t(
              "练无声脚：放上去不出声。",
              "Practise silent feet: set them down without a sound.",
              "Üb leise Füße: aufsetzen ohne Geräusch.",
            ),
          },
          {
            name: t("带着体重换脚", "Swapping with the weight on", "Wechseln unter Last"),
            look: t("脚一跳就滑。", "You hop, and the foot slips.", "Du hüpfst, und der Fuß rutscht ab."),
            fix: t(
              "先移重心，原来那只脚变轻了再换。",
              "Shift your weight first, and swap once the old foot feels light.",
              "Erst das Gewicht verlagern. Wechsle, sobald der alte Fuß entlastet ist.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "用鞋尖踩，胯能绕着脚转；用足弓踩就转不动。{practice}",
        "On your toe your hips can turn round the foot; on the arch they cannot. {practice}",
        "Auf der Spitze kann sich die Hüfte um den Fuß drehen, auf der Fußmitte nicht. {practice}",
      ),
      t(
        "一项研究里，同一条线上熟手踩在脚上的重量比新手多；脚上受力越多的人，耗氧越低，相关系数 −0.72。{study}",
        "In one study, on the same route, the better climbers put more weight on their feet than beginners; the more weight on the feet, the less oxygen used (correlation −0.72). {study}",
        "In einer Studie brachten die Geübteren auf derselben Route mehr Gewicht auf die Füße als Anfängerinnen und Anfänger; je mehr Last auf den Füßen, desto weniger Sauerstoff (Korrelation −0,72). {study}",
      ),
      t(
        "那项研究的受试者是 11 名女性。{study}",
        "That study tested 11 women. {study}",
        "In der Studie wurden 11 Frauen gemessen. {study}",
      ),
    ],
    drill: [
      t(
        "在直壁的容易线上爬 5 条。脚碰墙出了声，就退回去重踩。{practice}",
        "Climb 5 easy problems on a vertical wall. If a foot makes a sound, step back and place it again. {practice}",
        "Klettere 5 leichte Boulder an der senkrechten Wand. Macht ein Fuß ein Geräusch, geh zurück und setz ihn neu. {practice}",
      ),
      t(
        "在一个大脚点上换脚 10 次。{practice}",
        "Swap feet 10 times on one big foothold. {practice}",
        "Wechsle 10-mal die Füße auf einem großen Tritt. {practice}",
      ),
    ],
    pass: [
      t(
        "爬完一整条线，脚没出声，也没挪第二次。",
        "You finish a whole problem with no noise from your feet and no second try at a foothold.",
        "Du kletterst einen ganzen Boulder, ohne dass die Füße Lärm machen oder nachsetzen.",
      ),
    ],
    safety: [
      t(
        "换脚先在离垫子很低的地方练。",
        "Practise foot swaps very close to the mat first.",
        "Üb den Fußwechsel zuerst ganz knapp über der Matte.",
      ),
    ],
    src: ["dav-technik", "dav-schein", "de-wiki", "balas-2014", "climbing-feet"],
  },
  {
    id: "feet-arms",
    level: "feet",
    title: t("手臂伸直挂着", "Hang on straight arms", "An langen Armen"),
    ask: t(
      "为什么总有人喊“手伸直”？",
      "Why does everyone keep shouting “straight arms”?",
      "Warum ruft immer jemand „Arme lang“?",
    ),
    lead: t(
      "手臂直的时候肘不用出力；但省的是胳膊，不是手指，手指轻不轻还要看脚和胯。",
      "On a straight arm the elbow does no work; but that saves the arm, not the fingers, which depend on your feet and hips.",
      "Mit langem Arm muss der Ellbogen nicht arbeiten. Das schont den Arm, aber nicht die Finger: Wie viel die tragen, hängt von Füßen und Hüfte ab.",
    ),
    parts: [
      {
        scene: "arms",
        dial: { name: t("拖一拖：肘弯多少", "Drag it: elbow bend", "Regler: Beugung im Ellbogen") },
        steps: [
          {
            id: "set",
            name: t("站稳", "Set up", "Stabil stehen"),
            text: t(
              "两手抓大点，两脚踩稳，手臂伸直。",
              "Two big holds, both feet set, arms straight.",
              "Zwei große Griffe, beide Füße fest, Arme lang.",
            ),
          },
          {
            id: "sink",
            name: t("屈膝下沉", "Sink", "Tiefer gehen"),
            text: t(
              "弯膝盖让胯往下走，手臂不弯。",
              "Let your hips drop by bending your knees, not your arms.",
              "Lass die Hüfte sinken, indem du die Knie beugst, nicht die Arme.",
            ),
          },
          {
            id: "shoulder",
            name: t("肩收住", "Set the shoulders", "Schultern halten"),
            text: t(
              "肩膀轻轻收住，别耸到耳朵边。",
              "Keep your shoulders gently engaged, away from your ears.",
              "Spann die Schultern leicht an, weg von den Ohren.",
            ),
          },
          {
            id: "bent",
            name: t("对比：弯着臂", "Compare: bent arm", "Zum Vergleich: gebeugt"),
            text: t(
              "肘弯到 90°，肘离受力线约 21 厘米，胳膊得一直顶着。{model}",
              "Bend the elbow to 90° and it sits about 21 cm off the line of pull, so the arm has to work all the time. {model}",
              "Bei 90° Beugung liegt der Ellbogen etwa 21 cm neben der Zuglinie, und der Arm muss ständig arbeiten. {model}",
            ),
          },
          {
            id: "reach",
            name: t("伸手才弯", "Bend to reach", "Nur zum Greifen beugen"),
            text: t(
              "只有伸手够下一个点的那一下才弯臂。",
              "Bend your arm only for the moment you reach for the next hold.",
              "Beug den Arm nur für den Moment, in dem du zum nächsten Griff greifst.",
            ),
          },
          {
            id: "long",
            name: t("马上放长", "Long again", "Gleich wieder lang"),
            text: t(
              "抓到点，马上把手臂放长。",
              "Once you have the hold, let the arm go long at once.",
              "Hast du den Griff, mach den Arm sofort wieder lang.",
            ),
          },
        ],
        mistakes: [
          {
            id: "pull",
            name: t("屈着臂找点", "Looking on bent arms", "Mit gebeugten Armen suchen"),
            look: t(
              "怕离墙太远，拉着自己看下一个点，胳膊很快发胀。",
              "Afraid to lean out, you hold yourself in while you look, and your forearms fill up fast.",
              "Aus Angst, dich weit rauszulehnen, ziehst du dich beim Schauen ran, und die Unterarme laufen schnell voll.",
            ),
            fix: t(
              "找点之前，先把手臂放长。",
              "Lengthen your arms before you look.",
              "Mach erst die Arme lang, dann schau.",
            ),
          },
          {
            id: "slack",
            name: t("整个人松垮吊着", "Hanging limp", "Schlaff hängen"),
            look: t(
              "肩膀松掉了，控制不住。",
              "The shoulders let go and you lose control of them.",
              "Die Schultern geben nach, und du verlierst die Kontrolle.",
            ),
            fix: t("手臂直，肩收住。", "Straight arms, set shoulders.", "Arme lang, Schultern angespannt."),
          },
          {
            name: t("为了伸直把屁股甩很远", "Sticking your bottom out", "Den Po weit rausstrecken"),
            look: t(
              "手臂是直了，胯却离墙很远，手反而更累。",
              "The arms are straight, but your hips are far from the wall and your hands tire more.",
              "Die Arme sind lang, doch die Hüfte ist weit von der Wand, und die Hände ermüden schneller.",
            ),
            fix: t(
              "打开膝盖往下坐，不是往后坐。",
              "Open your knees and sit down, not back.",
              "Öffne die Knie und setz dich nach unten, nicht nach hinten.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "肘弯 0°、30°、90°、120° 时，肘离受力线约 0、8、21、26 厘米，越远胳膊越费力。{model}",
        "With the elbow bent 0°, 30°, 90° and 120°, it sits about 0, 8, 21 and 26 cm off the line of pull: the further out, the harder the arm works. {model}",
        "Bei 0°, 30°, 90° und 120° Beugung liegt der Ellbogen etwa 0, 8, 21 und 26 cm neben der Zuglinie: je weiter, desto mehr Arbeit für den Arm. {model}",
      ),
      t(
        "直臂不等于手指轻松。一项实验里，腿弯臂直时抓点的手扛约 39% 体重，腿直臂弯时只有 10%，屈指的肌肉也更用力。{study}",
        "Straight arms do not mean easy fingers. In one experiment the holding hand took about 39% of body weight with bent legs and a straight arm, and the finger muscles worked harder too; with straight legs and a bent arm it took only 10%. {study}",
        "Lange Arme entlasten nicht automatisch die Finger. In einem Versuch trug die haltende Hand mit gebeugten Beinen und langem Arm etwa 39 % des Gewichts, und auch die Fingerbeuger arbeiteten stärker; mit gestreckten Beinen und gebeugtem Arm waren es nur 10 %. {study}",
      ),
      t(
        "所以直臂要和脚站得住、胯放对一起用。",
        "So use straight arms together with solid feet and well-placed hips.",
        "Nutz den langen Arm also zusammen mit sicheren Füßen und einer gut platzierten Hüfte.",
      ),
    ],
    drill: [
      t(
        "在直壁上爬 5 条大点线。每抓到一个点，手臂伸直数两秒再动。{practice}",
        "Climb 5 problems with big holds on a vertical wall. At each new hold, straighten your arm and count two seconds before moving. {practice}",
        "Klettere 5 Boulder mit großen Griffen an der senkrechten Wand. Streck an jedem neuen Griff den Arm und zähl zwei Sekunden, bevor du weitermachst. {practice}",
      ),
    ],
    pass: [
      t(
        "看录像，除了伸手那一下，肘基本是直的。",
        "On video your elbows are mostly straight, except while you reach.",
        "Im Video sind die Ellbogen fast immer gestreckt, außer beim Greifen.",
      ),
    ],
    safety: [
      t("肩或肘疼就停。", "Stop if a shoulder or elbow hurts.", "Bei Schmerz in Schulter oder Ellbogen: aufhören."),
    ],
    src: ["dav-technik", "dav-schein", "bonelli-2024", "bonelli-2026", "bmc-fingerboard"],
  },
  {
    id: "feet-hips",
    level: "feet",
    title: t("胯贴墙", "Hips to the wall", "Hüfte an die Wand"),
    ask: t(
      "脚明明踩着，为什么手还是那么累？",
      "My feet are on the holds. Why do my hands still get so tired?",
      "Meine Füße stehen doch. Warum werden meine Hände trotzdem so müde?",
    ),
    lead: t(
      "胯离墙越远，手就得用越大的力把自己拉住。",
      "The further your hips are from the wall, the harder your hands pull to keep you on.",
      "Je weiter deine Hüfte von der Wand weg ist, desto stärker müssen deine Hände dich halten.",
    ),
    parts: [
      {
        scene: "hips",
        dial: {
          name: t("拖一拖：胯离墙多远", "Drag it: hips off the wall", "Regler: Abstand Hüfte–Wand"),
          low: t(
            "胯不用一直贴死在墙上。给自己留点空间，看清脚点，也方便移动。",
            "You don’t need to keep your hips pressed against the wall. Leave room to see your footholds and move.",
            "Du musst die Hüfte nicht ständig an die Wand drücken. Lass dir Platz, um deine Tritte zu sehen und dich zu bewegen.",
          ),
        },
        steps: [
          {
            id: "out",
            name: t("屁股撅出去", "Hips out", "Hüfte weit weg"),
            text: t(
              "看左上角的数：手上要拉住体重的两成多。",
              "Watch the number: your hands hold more than a fifth of your weight.",
              "Achte auf die Zahl: Die Hände halten mehr als ein Fünftel deines Gewichts.",
            ),
          },
          {
            id: "open",
            name: t("膝盖打开", "Open the knees", "Knie öffnen"),
            text: t(
              "两膝朝两边开，像青蛙，给胯让出地方。",
              "Knees out to both sides like a frog, to make room for the hips.",
              "Beide Knie nach außen wie ein Frosch, so entsteht Platz für die Hüfte.",
            ),
          },
          {
            id: "in",
            name: t("胯送进去", "Hips in", "Hüfte ran"),
            text: t(
              "手脚都没换点，手上的力掉到不足一成。",
              "Same holds, and the pull drops to less than a tenth.",
              "Gleiche Griffe und Tritte, und die Hände halten nur noch weniger als ein Zehntel deines Gewichts.",
            ),
          },
          {
            id: "peek",
            name: t("侧开看脚", "Look at your foot", "Zum Fuß schauen"),
            text: t(
              "头和胯侧开一点，看准脚点再踩。手会重一下，正常。",
              "Lean head and hips aside, see the foothold, then step. The hands feel it for a moment. That is fine.",
              "Kopf und Hüfte kurz zur Seite, Tritt ansehen, dann treten. Die Hände spüren das kurz. Das ist in Ordnung.",
            ),
          },
          {
            id: "back",
            name: t("胯收回来", "And back in", "Und wieder ran"),
            text: t(
              "脚踩稳了，胯马上回到墙边。",
              "Foot set? Bring the hips straight back to the wall.",
              "Steht der Fuß, geht die Hüfte gleich zurück an die Wand.",
            ),
          },
        ],
        mistakes: [
          {
            id: "stick",
            name: t("撅屁股", "Sitting back", "Po raus"),
            look: t(
              "低头找脚，或者心里害怕，屁股就往后坐，手替脚干活。",
              "Looking for your feet, or a bit scared, you sit back, and the hands do the feet’s work.",
              "Du suchst nach Tritten oder hast Angst und setzt dich nach hinten. Die Hände arbeiten für die Füße.",
            ),
            fix: t("看完脚，马上收胯。", "Look, step, then hips straight back in.", "Schauen, treten, dann sofort die Hüfte ran."),
          },
          {
            id: "knees",
            name: t("膝盖顶墙", "Knees against the wall", "Knie an der Wand"),
            look: t(
              "两膝朝前，腿卡在人和墙中间，胯进不去。",
              "With both knees pointing ahead, your legs are in the way and the hips cannot get in.",
              "Zeigen beide Knie nach vorn, sind die Beine im Weg und die Hüfte kommt nicht ran.",
            ),
            fix: t("先把膝盖朝外开，再送胯。", "Turn the knees out first, then bring the hips in.", "Erst die Knie nach außen, dann die Hüfte ran."),
          },
          {
            name: t("死贴着不敢动", "Glued to the wall", "An der Wand kleben"),
            look: t("看不见脚，也没地方移动。", "You cannot see your feet and have no room to move.", "Du siehst deine Füße nicht und hast keinen Platz zum Bewegen."),
            fix: t("允许自己离开一下，看准了再回来。", "Let yourself move out for a moment, look, and come back.", "Nimm ruhig kurz Abstand, schau hin und komm zurück."),
          },
        ],
      },
    ],
    points: [
      t(
        "重心到脚点的水平距离每多 10 厘米，手上大约多拉 4.4 公斤。{model}",
        "Every extra 10 cm between your centre of mass and the footholds, measured horizontally, adds about 4.4 kg to the pull. {model}",
        "Je 10 cm mehr waagerechter Abstand zwischen Schwerpunkt und Tritten ziehen die Hände etwa 4,4 kg mehr. {model}",
      ),
      t(
        "实验里也是这样：躯干靠近墙，点上的力更小。{study}",
        "Measurements agree: with the trunk close to the wall, the forces on the holds are smaller. {study}",
        "Messungen zeigen dasselbe: Ist der Rumpf nah an der Wand, sind die Kräfte an den Griffen kleiner. {study}",
      ),
      t(
        "但不是越贴越好：高手的重心反而远约 5 厘米，左右也动得更多。{study}",
        "But closest is not always best: in one study, expert climbers’ centre of mass was about 5 cm further from the wall than the control group’s. It also moved more from side to side. {study}",
        "Ganz nah ist aber nicht am besten: Bei Könnern lag der Schwerpunkt rund 5 cm weiter weg als in der Vergleichsgruppe und bewegte sich mehr zur Seite. {study}",
      ),
    ],
    drill: [
      t("在直壁上挑 5 条容易的线。", "Pick five easy problems on a vertical wall.", "Such dir fünf leichte Boulder an der senkrechten Wand."),
      t("每次伸手前，先把胯送进去。{practice}", "Before every reach, bring your hips in first. {practice}", "Vor jedem Greifen erst die Hüfte ran. {practice}"),
    ],
    pass: [
      t("踩稳的时候，胯能自然靠到墙边。", "When your feet are set, your hips come to the wall by themselves.", "Wenn die Füße stehen, geht die Hüfte wie von selbst an die Wand."),
      t("松开任意一只手，心里不慌。", "You can let go with either hand and stay calm.", "Du kannst jede Hand lösen und bleibst ruhig."),
    ],
    safety: [
      t("腿开到不疼为止。髋或膝盖疼，就停。", "Open your legs only as far as it does not hurt. Stop if a hip or knee hurts.", "Dreh die Knie nur so weit nach außen, wie es nicht wehtut. Bei Schmerz in Hüfte oder Knie: aufhören."),
    ],
    strength: ["ROCK_LEGS"],
    src: ["quaine-1997", "young-2024", "zampagni-2011", "dav-technik", "chalkandcrag-de"],
  },
  {
    id: "feet-stand",
    level: "feet",
    title: t("腿推上去", "Push with your legs", "Aus den Beinen steigen"),
    ask: t(
      "拉不动了，下一个点怎么上去？",
      "I cannot pull any more. How do I get to the next hold?",
      "Ich kann nicht mehr ziehen. Wie komme ich zum nächsten Griff?",
    ),
    lead: t(
      "别拉，站上去：先放脚，再移重心，再蹬直，最后伸手。",
      "Do not pull, stand up: place the foot, move your weight over it, straighten the leg, then reach.",
      "Nicht ziehen, aufstehen: erst den Fuß setzen, dann das Gewicht verlagern, das Bein strecken, zuletzt greifen.",
    ),
    parts: [
      {
        scene: "stand",
        steps: [
          {
            id: "foot",
            name: t("放脚", "Foot", "Fuß"),
            text: t(
              "手臂保持直，把一只脚放到下一个脚点上。",
              "Keep your arms long and put one foot on the next foothold.",
              "Lass die Arme lang und setz einen Fuß auf den nächsten Tritt.",
            ),
          },
          {
            id: "shift",
            name: t("移重心", "Shift", "Verlagern"),
            text: t(
              "胯横着移到那只脚上方，另一只脚就变轻了。",
              "Move your hips sideways over that foot, and the other one gets light.",
              "Schieb die Hüfte seitlich über diesen Fuß, der andere wird leicht.",
            ),
          },
          {
            id: "stand",
            name: t("蹬直", "Stand", "Aufstehen"),
            text: t(
              "那条腿蹬直，胯贴着墙往上走。",
              "Straighten that leg and let your hips rise close to the wall.",
              "Streck dieses Bein, die Hüfte steigt nah an der Wand nach oben.",
            ),
          },
          {
            id: "reach",
            name: t("伸手", "Reach", "Greifen"),
            text: t(
              "快站直的时候伸手抓。",
              "Reach when you are almost upright.",
              "Greif, kurz bevor du ganz aufrecht stehst.",
            ),
          },
          {
            id: "settle",
            name: t("安顿下来", "Settle", "Ankommen"),
            text: t(
              "抓到以后手臂放长，胯回到新手点下面。",
              "With the hold in hand, lengthen your arm and bring your hips under it.",
              "Hast du den Griff, mach den Arm lang und bring die Hüfte darunter.",
            ),
          },
        ],
        mistakes: [
          {
            id: "hand",
            name: t("先伸手，再找脚", "Hand first, feet later", "Erst die Hand, dann die Füße"),
            look: t(
              "眼里只有手点，靠手硬把自己拉上去。",
              "You only see the handholds and haul yourself up.",
              "Du siehst nur die Griffe und ziehst dich mit Gewalt hoch.",
            ),
            fix: t(
              "出声念：脚、移、站、手。",
              "Say it out loud: foot, shift, stand, hand.",
              "Sprich mit: Fuß, Gewicht, Aufstehen, Hand.",
            ),
          },
          {
            id: "early",
            name: t("重心没过去就蹬", "Pushing too early", "Zu früh drücken"),
            look: t(
              "人被推离墙，或者脚滑掉。",
              "You push yourself off the wall, or the foot slips.",
              "Du drückst dich von der Wand weg, oder der Fuß rutscht ab.",
            ),
            fix: t(
              "另一只脚能轻轻抬起来了，才开始蹬。",
              "Push only once the other foot lifts easily.",
              "Erst drücken, wenn sich der andere Fuß leicht heben lässt.",
            ),
          },
          {
            name: t("一步迈太大", "Too big a step", "Zu großer Schritt"),
            look: t(
              "怎么蹬都起不来。",
              "However hard you push, you do not get up.",
              "So sehr du drückst, du kommst nicht hoch.",
            ),
            fix: t("中间加一个小脚点。", "Add a small foothold in between.", "Nimm einen kleinen Tritt dazwischen."),
          },
        ],
      },
    ],
    points: [
      t(
        "一项实验里，直壁上一只手抓点：腿弯着时这只手扛约 39% 体重，站直约 10%。70 公斤的人，约 27 公斤对 7 公斤。{study}",
        "In one experiment, on a vertical wall with one hand holding: about 39% of body weight on that hand with bent legs, about 10% standing. For 70 kg that is about 27 kg against 7 kg. {study}",
        "In einem Versuch an der senkrechten Wand mit einer Hand am Griff: etwa 39 % des Gewichts auf dieser Hand mit gebeugten Beinen, etwa 10 % im Stehen. Bei 70 kg sind das rund 27 kg gegen 7 kg. {study}",
      ),
      t(
        "测的是 16 名爬了三年以上的人，两个姿势里手臂弯直也不一样。{study}",
        "The 16 people tested had climbed for three years or more, and the arm was bent differently in the two positions. {study}",
        "Gemessen wurden 16 Personen mit mindestens drei Jahren Klettererfahrung, und der Arm war in beiden Haltungen verschieden gebeugt. {study}",
      ),
    ],
    drill: [
      t(
        "在直壁上爬 5 条线，边爬边念：脚、移、站、手。{practice}",
        "Climb 5 problems on a vertical wall, saying foot, shift, stand, hand as you go. {practice}",
        "Klettere 5 Boulder an der senkrechten Wand und sprich dabei mit: Fuß, Gewicht, Aufstehen, Hand. {practice}",
      ),
    ],
    pass: [
      t(
        "连续 5 步，顺序都对。{practice}",
        "You get the order right 5 moves in a row. {practice}",
        "Du hältst die Reihenfolge 5 Züge hintereinander ein. {practice}",
      ),
    ],
    safety: [
      t(
        "蹬之前确认脚踩实了。发力时脚滑最突然。",
        "Check the foot is solid before you push. A foot that slips under load goes without warning.",
        "Prüf vor dem Drücken, ob der Fuß sicher steht. Unter Last rutscht er ganz plötzlich ab.",
      ),
    ],
    strength: ["ROCK_LEGS"],
    src: ["bonelli-2024", "dav-technik"],
  },
];
