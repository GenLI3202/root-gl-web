import type { ClimbRef } from "./refs";
import { t } from "./text";
import type { ClimbLesson } from "./types";

/** In this order, as the tree has them: balance-smear, balance-stem, balance-layback */
export const BALANCE_MORE_LESSONS: ClimbLesson[] = [
  {
    id: "balance-smear",
    level: "balance-more",
    title: t("摩擦点", "Smearing", "Auf Reibung stehen"),
    ask: t(
      "脚下光溜溜的，什么点都没有，怎么站？",
      "There is nothing under my foot but bare wall. How do I stand on that?",
      "Unter dem Fuß ist nur glatte Wand. Wie steht man darauf?",
    ),
    lead: t(
      "前脚掌贴平，脚跟放低，胯离开墙、压到脚上，踩实了再动。",
      "Lay the ball of your foot flat on the wall, let the heel drop, bring your hips out over your feet, and press before you move.",
      "Leg den Ballen flach an die Wand, lass die Ferse sinken, bring die Hüfte über die Füße und belaste, bevor du weitergehst.",
    ),
    parts: [
      {
        scene: "smear",
        steps: [
          {
            id: "spot",
            name: t("先看地方", "Pick the spot", "Stelle aussuchen"),
            text: t(
              "找糙一点、缓一点的地方，小坑小包都行。",
              "Look for somewhere rough or less steep. A dent or a bump will do.",
              "Such eine raue oder flachere Stelle. Eine Delle oder ein Buckel genügt.",
            ),
          },
          {
            id: "place",
            name: t("贴上去", "Lay it on", "Auflegen"),
            text: t(
              "前脚掌贴上去，放下就不再蹭。",
              "Lay the ball of your foot on it, and do not shuffle once it is down.",
              "Leg den Ballen auf und rück nicht mehr nach.",
            ),
          },
          {
            id: "heel",
            name: t("脚跟放低", "Drop the heel", "Ferse tief"),
            text: t(
              "脚跟沉下去，比前脚掌低，整个前掌都贴住墙。",
              "Let your heel sink lower than the ball of the foot, so all of the forefoot touches the wall.",
              "Lass die Ferse tiefer sinken als den Ballen, dann liegt der ganze Vorfuß an der Wand.",
            ),
          },
          {
            id: "hips",
            name: t("胯压到脚上", "Hips over the feet", "Hüfte über die Füße"),
            text: t(
              "胯离开墙，挪到脚的上方，把脚往墙里踩。",
              "Move your hips away from the wall and over your feet, and press the shoes into it.",
              "Nimm die Hüfte von der Wand weg über die Füße und drück die Schuhe hinein.",
            ),
          },
          {
            id: "step",
            name: t("小步走", "Small steps", "Kleine Schritte"),
            text: t(
              "踩实一只，再动另一只，每步只高一点。",
              "Stand firmly on one foot before you move the other, a little higher each time.",
              "Steh fest auf einem Fuß, bevor du den anderen setzt, jedes Mal nur ein Stück höher.",
            ),
          },
        ],
        mistakes: [
          {
            id: "hug",
            name: t("身体贴着墙", "Hugging the wall", "An die Wand gedrückt"),
            look: t(
              "一害怕，胯就往墙上贴。脚没往墙里踩，就顺着墙滑下去。",
              "Nervous, you pull your hips in. Your foot no longer presses into the wall, and it slides down.",
              "Aus Angst ziehst du die Hüfte an die Wand. Der Fuß drückt nicht mehr hinein und rutscht ab.",
            ),
            fix: t(
              "胯挪出来，压到脚的上方。",
              "Bring your hips out until they are over your feet.",
              "Bring die Hüfte heraus, bis sie über den Füßen ist.",
            ),
          },
          {
            id: "tiptoe",
            name: t("踮着脚尖", "Up on tiptoe", "Auf den Zehenspitzen"),
            look: t(
              "贴住墙的只剩一小点，身体一动就把脚撬下来。",
              "Only a small patch of rubber touches, and your next move levers the foot off.",
              "Nur ein kleiner Fleck Gummi liegt an, und die nächste Bewegung hebelt den Fuß weg.",
            ),
            fix: t("脚跟沉下去，再动身体。", "Sink the heel, then move.", "Erst die Ferse senken, dann bewegen."),
          },
          {
            id: "sit",
            name: t("坐过头", "Sitting too far out", "Zu weit hinaus gesetzt"),
            look: t(
              "屁股往后坐太远，人全挂在手上。",
              "Sit back too far and all your weight ends up on your hands.",
              "Der Po ist so weit draußen, dass du an den Händen hängst.",
            ),
            fix: t(
              "胯到脚的正上方就停。",
              "Stop when your hips are right above your feet.",
              "Hör auf, wenn die Hüfte genau über den Füßen ist.",
            ),
          },
          {
            name: t("脚蹭来蹭去", "Shuffling the foot", "Mit dem Fuß herumtasten"),
            look: t(
              "每个地方都试一下，哪里都没踩实。",
              "You try every spot and press on none of them.",
              "Du probierst jede Stelle und belastest keine.",
            ),
            fix: t(
              "挑一处，看着放，放下就压实。",
              "Choose one place, watch the foot land, and load it.",
              "Such eine Stelle aus, schau hin, setz auf und belaste.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "都说踩得越重越不滑。更准的是看力往哪边走：越是正对着墙踩进去，越不滑；顺着墙往下，再重也滑。{model}",
        "People say the harder you press, the better it holds. What counts is the direction: pressed squarely into the wall the shoe holds; pushed down along it, it slides however heavy you are. {model}",
        "Es heißt: Je mehr Druck, desto besser hält es. Entscheidend ist die Richtung: Gerade in die Wand gedrückt hält der Schuh, an ihr entlang nach unten rutscht er, egal wie schwer du bist. {model}",
      ),
      t(
        "五种攀岩鞋胶压在花岗岩上测，打滑前的摩擦系数是 0.97 到 1.21。{study} 照 1 算，光滑的斜面超过 45°，就没法完全不用手了，手得帮着拉一点。45° 只是理论上限。{model}",
        "Five climbing-shoe rubbers, tested on granite, had a friction coefficient of 0.97 to 1.21 before they slipped. {study} Taking it as 1, 45° is the theoretical limit for standing hands-free on a smooth slope. Any steeper and your hands have to help. {model}",
        "Fünf Kletterschuh-Gummis hatten auf Granit vor dem Rutschen eine Reibungszahl von 0,97 bis 1,21. {study} Mit 1 gerechnet, sind 45° die theoretische Grenze für freihändiges Stehen auf glatter Fläche. Darüber müssen die Hände etwas helfen. {model}",
      ),
      t(
        "直壁那一课说胯贴墙，这一课说离开墙。差别在脚下：有棱可踩，贴墙省手；只有光墙，就得把脚往墙里踩。",
        "On vertical walls you learned to keep your hips in; here they come out. The difference is under your foot: on an edge, hips in spares your hands; on bare wall the shoe has to be pressed in.",
        "An der Senkrechten hieß es Hüfte ran, hier geht sie weg. Der Unterschied liegt unter dem Fuß: Auf einer Kante schont die Nähe die Hände, an glatter Wand muss der Schuh hineingedrückt werden.",
      ),
      t(
        "脚跟也不是越低越好。踩在浅坑里，脚放平就行，压太低反而会从坑里翻出来。{practice}",
        "Lower is not always better for the heel. In a shallow dent keep the foot level, or it rolls out. {practice}",
        "Auch die Ferse muss nicht immer tief. In einer flachen Delle halt den Fuß waagerecht, sonst kippt er heraus. {practice}",
      ),
    ],
    drill: [
      t(
        "找一面缓斜板，手扶大点，脚只踩光墙，上下走 5 趟。{practice}",
        "On an easy slab, hold on to jugs and put your feet on bare wall only, 5 times up and down. {practice}",
        "Halt dich auf einer flachen Platte an Henkeln und setz die Füße nur auf die glatte Wand, 5-mal hoch und runter. {practice}",
      ),
      t(
        "熟了以后，手掌轻轻扶墙，不抓点。这只是找感觉，平时爬，有点就踩点。",
        "Then only rest your palms on the wall. This is a drill: when you climb, use the footholds there are.",
        "Später legst du nur noch die Handflächen auf. Das ist eine Übung: Beim Klettern nimmst du die Tritte, die da sind.",
      ),
    ],
    pass: [
      t(
        "脚放上光墙以后没再挪过，站起来也没滑。",
        "Once on the bare wall your foot stays where it is, even as you stand up.",
        "Dein Fuß bleibt auf der glatten Wand, wo er ist, auch wenn du aufstehst.",
      ),
    ],
    safety: [
      t(
        "脚滑是一下子的事。先在离垫子近的地方练，鞋底擦干净再上。",
        "A foot goes without warning. Practise close to the mat, and wipe your soles first.",
        "Ein Fuß rutscht ohne Vorwarnung. Üb nah an der Matte und wisch vorher die Sohlen ab.",
      ),
    ],
    src: ["ukc-toe", "climbing-slabs", "momentum-smear", "outdoor-tritt", "niesky-technik", "elkington-2024", "climbing-feet"],
  },
  {
    id: "balance-stem",
    level: "balance-more",
    title: t("撑内角", "Stemming", "Spreizen"),
    ask: t(
      "夹在两面墙中间，没什么点，怎么上？",
      "I am in a corner with hardly any holds. How do I get up?",
      "Ich stehe in einer Ecke fast ohne Griffe. Wie komme ich hoch?",
    ),
    lead: t(
      "左脚蹬左墙，右脚蹬右墙，往两边顶稳了，手就能歇。要抬哪只脚，同一边的手掌在胯边撑一下墙。",
      "Press one foot against each wall; once they hold, your hands can rest. To lift a foot, push off the wall beside your hip with the hand on the same side.",
      "Drück je einen Fuß gegen jede Wand; halten sie, können die Hände ruhen. Willst du einen Fuß heben, stütz dich mit der Hand derselben Seite neben der Hüfte ab.",
    ),
    parts: [
      {
        scene: "stem",
        steps: [
          {
            id: "press",
            name: t("往两边顶", "Press outward", "Nach außen drücken"),
            text: t(
              "左脚蹬左墙，右脚蹬右墙，前脚掌贴平，往外顶实。",
              "Left foot on the left wall, right foot on the right, balls of the feet flat. Push them apart.",
              "Linker Fuß an die linke Wand, rechter an die rechte, die Ballen flach. Drück sie auseinander.",
            ),
          },
          {
            id: "free",
            name: t("松手试试", "Let a hand go", "Hand lösen"),
            text: t(
              "先松一只手，再松另一只。身体不动，就是撑住了。",
              "Let go with one hand, then the other. If nothing moves, your legs have you.",
              "Lass erst eine Hand los, dann die andere. Bewegt sich nichts, halten dich die Beine.",
            ),
          },
          {
            id: "palm",
            name: t("手掌撑墙", "Palm on the wall", "Abstützen"),
            text: t(
              "要抬右脚，右手掌在右胯边往墙里按，右脚就轻了。",
              "To lift the right foot, press your right palm into the wall beside your hip. The foot goes light.",
              "Um den rechten Fuß zu heben, stütz dich mit rechts neben der Hüfte an der Wand ab. Der Fuß wird leicht.",
            ),
          },
          {
            id: "foot",
            name: t("抬脚再顶住", "Step and press", "Höher setzen"),
            text: t(
              "右脚抬高一小步，贴上墙，再往外顶。",
              "Move the right foot a little higher, lay it on the wall and press again.",
              "Setz den rechten Fuß ein Stück höher an die Wand und drück wieder.",
            ),
          },
          {
            id: "other",
            name: t("换一边", "Other side", "Andere Seite"),
            text: t(
              "左手掌撑，左脚抬。一左一右，人就上去了。",
              "Press with the left palm, step up with the left foot. Keep changing sides and you work your way up.",
              "Linke Hand stützt, linker Fuß steigt. So kommst du Seite für Seite höher.",
            ),
          },
        ],
        mistakes: [
          {
            id: "hands",
            name: t("只顾用手拽", "Hauling with the arms", "Nur mit den Armen"),
            look: t(
              "眼睛只盯着前面的点，腿闲着，手很快没劲。",
              "You only look at the hold in front. Your legs do nothing and your arms tire fast.",
              "Du siehst nur den Griff vor dir. Die Beine tun nichts, die Arme werden schnell müde.",
            ),
            fix: t(
              "先用两条腿往两边顶住，手再放松。",
              "Press outward with both legs first, then relax your hands.",
              "Drück erst mit beiden Beinen nach außen, dann lass die Hände locker.",
            ),
          },
          {
            id: "low",
            name: t("脚太低太近", "Feet low and close", "Füße tief und eng"),
            look: t(
              "腿往下踩，没往两边顶，鞋顺着墙滑。",
              "Your legs push down instead of outward, and the shoes slide down the wall.",
              "Die Beine drücken nach unten statt nach außen, und die Schuhe rutschen ab.",
            ),
            fix: t(
              "脚放高一点、分开一点，往墙里顶。",
              "Put your feet higher and wider, and press them into the walls.",
              "Setz die Füße höher und weiter auseinander und drück sie in die Wände.",
            ),
          },
          {
            id: "split",
            name: t("劈过头", "Too wide", "Zu weit gespreizt"),
            look: t(
              "两条腿绷到头，哪只脚都抬不起来。",
              "Your legs are at full stretch and neither foot will come up.",
              "Die Beine sind am Anschlag, und kein Fuß lässt sich heben.",
            ),
            fix: t(
              "先把两脚收近一点，再小步往上。",
              "Bring your feet a little closer, then go up in small steps.",
              "Setz die Füße etwas enger, dann steig in kleinen Schritten höher.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "左脚往左顶多少，右脚就得往右顶多少，两面墙把人夹在中间。一只脚松劲，两只脚一起滑。{model}",
        "As hard as the left foot pushes left, the right foot has to push right: the walls hold you between them. If one foot gives, both slide. {model}",
        "So stark der linke Fuß nach links drückt, so stark muss der rechte nach rechts: Die Wände halten dich dazwischen. Lässt einer nach, rutschen beide. {model}",
      ),
      t(
        "角越窄越好撑。两面光墙、只靠两只脚，摩擦系数按 1 算：夹 60°，每只脚往墙里至少要顶约六成体重；夹到 90°，怎么顶都不够，得有脚点。鞋胶更黏时直角也撑得住，只是很费力。{model}",
        "The narrower the corner, the easier. On bare walls with feet alone, and friction taken as 1: at 60° each foot has to press in with at least about 60% of your weight; at 90° no amount is enough and you need footholds. Stickier rubber can hold in a right angle too, but it is hard work. {model}",
        "Je enger die Ecke, desto leichter. An glatten Wänden nur mit den Füßen, Reibung als 1 gerechnet: Bei 60° muss jeder Fuß mit mindestens etwa 60 % des Gewichts in die Wand drücken; bei 90° reicht kein Druck, da braucht es Tritte. Mit griffigerem Gummi geht auch der rechte Winkel, aber nur mit viel Kraft. {model}",
      ),
      t(
        "撑稳了就是休息。腿接着顶，两只手轮流放下来抖一抖。",
        "A good stem is a rest. Keep pressing with your legs and shake out one hand at a time.",
        "Gut gespreizt ist es eine Pause. Drück mit den Beinen weiter und schüttle die Hände nacheinander aus.",
      ),
      t(
        "这一招也叫“外撑”，英文是 stemming 或 bridging。",
        "It is also called bridging.",
        "In engen Ecken und Kaminen heißt es auch Stemmen.",
      ),
    ],
    drill: [
      t(
        "在岩馆的墙角低处撑住，左右手轮流松开，各数到 5。{practice}",
        "Low down in a corner of the gym, stem and let go with each hand in turn for a count of 5. {practice}",
        "Geh unten in einer Hallenecke in die Spreizstellung, lös abwechselnd eine Hand und zähl jedes Mal bis 5. {practice}",
      ),
      t(
        "再往上走 4 小步：手掌撑，脚抬，换边。一开始挑有脚点的角。",
        "Then go up 4 small steps: palm, foot, other side. Start in a corner with footholds.",
        "Dann 4 kleine Schritte hoch: stützen, Fuß heben, Seite wechseln. Fang in einer Ecke mit Tritten an.",
      ),
    ],
    pass: [
      t(
        "松开任何一只手，身体都不动。",
        "You can let go with either hand and nothing moves.",
        "Du kannst jede Hand lösen, und nichts bewegt sich.",
      ),
    ],
    safety: [
      t(
        "腿分得太开，落地不好站稳。脚一开始滑，就主动离开墙，收拢两腿，两脚一起落垫。",
        "It is hard to land well with your legs wide apart. When a foot starts to creep, push off, bring your legs together and land on both feet.",
        "Mit weit gespreizten Beinen landet man schlecht. Fängt ein Fuß an zu rutschen, lös dich von der Wand, nimm die Beine zusammen und lande auf beiden Füßen.",
      ),
      t(
        "大腿内侧一疼，就别再把腿分得更开。",
        "If the inside of your thigh hurts, go no wider.",
        "Zieht es innen am Oberschenkel, geh nicht weiter auseinander.",
      ),
    ],
    src: ["climbing-stem", "momentum-stem", "dav-basics-2020", "sac-technik", "niesky-technik", "dav-schein", "elkington-2024"],
  },
  {
    id: "balance-layback",
    level: "balance-more",
    title: t("手拉脚蹬（layback）", "Layback", "Piazen"),
    ask: t(
      "只有一条竖着的边，没有脚点，怎么上？",
      "There is only an upright edge and nothing to stand on. How do I climb it?",
      "Da ist nur eine senkrechte Kante und kein Tritt. Wie komme ich da hoch?",
    ),
    lead: t(
      "手往外拉竖边，脚往里蹬对面的墙，一拉一蹬把人夹住。手臂伸直，小步往上。",
      "Pull out on the edge with your hands and push in on the other wall with your feet: the two hold you in place. Arms long, small steps.",
      "Zieh mit den Händen an der Kante nach außen und drück mit den Füßen gegen die andere Wand: Beides zusammen hält dich. Arme lang, kleine Schritte.",
    ),
    parts: [
      {
        scene: "layback",
        steps: [
          {
            id: "grab",
            name: t("抓住竖边", "Take the edge", "Kante greifen"),
            text: t(
              "两只手一上一下扣住竖边，手臂伸直。",
              "Hook both hands behind the edge, one above the other, arms long.",
              "Greif mit beiden Händen hinter die Kante, eine über der anderen, Arme lang.",
            ),
          },
          {
            id: "lean",
            name: t("身体靠出去", "Lean out", "Hinauslehnen"),
            text: t(
              "屁股往外坐，手上就有了拉力。胳膊不用弯。",
              "Sit out to the side and your hands start to pull. There is no need to bend your arms.",
              "Setz dich zur Seite hinaus, und die Hände ziehen von selbst. Die Arme bleiben lang.",
            ),
          },
          {
            id: "push",
            name: t("脚蹬对面", "Push across", "Gegendrücken"),
            text: t(
              "两只脚蹬住对面的墙，前脚掌贴平。手拉多少，脚就蹬多少。",
              "Press both feet against the other wall, balls flat. Push with your feet as hard as you pull with your hands.",
              "Drück beide Füße gegen die andere Wand, die Ballen flach. So stark die Hände ziehen, so stark drücken die Füße.",
            ),
          },
          {
            id: "walk",
            name: t("小步往上", "Walk it up", "Hochgehen"),
            text: t(
              "上面的手先走，下面的手跟上，再走两只脚。每步都小。",
              "Top hand, bottom hand, then the two feet, all in small steps.",
              "Obere Hand, untere Hand, dann die beiden Füße, alles in kleinen Schritten.",
            ),
          },
          {
            id: "stand",
            name: t("站到脚点上", "Stand up", "Aufstehen"),
            text: t(
              "看到能踩的点，就踩上去站直，手马上轻松。",
              "As soon as there is a foothold, step on it and stand up. Your hands get their rest.",
              "Sobald ein Tritt kommt, steig darauf und steh auf. Die Hände werden sofort entlastet.",
            ),
          },
        ],
        mistakes: [
          {
            id: "bent",
            name: t("弯着胳膊拉", "Pulling with bent arms", "Mit gebeugten Armen"),
            look: t(
              "人贴着竖边，全靠胳膊的劲，走两步就胀。",
              "You hug the edge, your arms do all the work, and after two steps they are pumped.",
              "Du klebst an der Kante, die Arme machen alles, und nach zwei Schritten sind sie dick.",
            ),
            fix: t(
              "手臂伸直，屁股坐出去。",
              "Straighten your arms and sit out.",
              "Streck die Arme und setz dich hinaus.",
            ),
          },
          {
            id: "low",
            name: t("脚放太低", "Feet too low", "Füße zu tief"),
            look: t(
              "脚蹬不进墙里，顺着墙往下滑。",
              "Your feet cannot press into the wall, and they slide down it.",
              "Die Füße drücken nicht mehr in die Wand und rutschen nach unten.",
            ),
            fix: t(
              "脚往上走一小步，再往外坐。",
              "Walk your feet up a little and lean out again.",
              "Geh mit den Füßen ein Stück höher und lehn dich wieder hinaus.",
            ),
          },
          {
            id: "ball",
            name: t("缩成一团", "Rolled into a ball", "Zusammengekauert"),
            look: t(
              "脚踩到了手边，不滑，可是胳膊拉得最狠，人也挪不动。",
              "Your feet are right up by your hands. They will not slip, but your arms pull hardest here and you cannot move.",
              "Die Füße sind fast bei den Händen. Sie rutschen nicht, aber die Arme ziehen am stärksten, und du kommst nicht weiter.",
            ),
            fix: t(
              "脚放低一点，踩得住就行。",
              "Let your feet down to where they just hold.",
              "Nimm die Füße so weit herunter, dass sie gerade noch halten.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "手往外拉多少，脚就往里蹬多少，两个力一样大，方向相反。托住人的，是蹬出来的摩擦。{model}",
        "Hands pull out exactly as hard as the feet push in. What carries you is the friction that this pressing makes. {model}",
        "Die Hände ziehen genauso stark nach außen, wie die Füße nach innen drücken. Dich trägt die Reibung, die dabei entsteht. {model}",
      ),
      t(
        "脚越高越不容易滑，手也拉得越狠。一本物理教科书算过一个例子：55 公斤的人，手脚高差 0.88 米，手至少要拉约 340 牛，是体重的六成多。{model}",
        "The higher your feet, the less likely they are to slip and the harder you have to pull. A physics textbook works out one case: at 55 kg, with 0.88 m between hands and feet, you need at least about 340 N, a good 60% of your weight. {model}",
        "Je höher die Füße, desto weniger rutschen sie und desto stärker musst du ziehen. Ein Physiklehrbuch rechnet es vor: 55 kg, 0,88 m zwischen Händen und Füßen, das macht mindestens etwa 340 N Zug, gut 60 % des Gewichts. {model}",
      ),
      t(
        "这一招很费胳膊。上之前先看好哪里能歇，一口气走到那儿。{practice}",
        "It is hard on the arms. Spot your next rest before you start, and go there in one push. {practice}",
        "Das kostet viel Armkraft. Such dir vorher den nächsten Rastpunkt und geh in einem Zug dorthin. {practice}",
      ),
      t(
        "两只手要不要轮流换到上面，教练说法不一。没把握，就让上面那只手一直在上面。{practice}",
        "Coaches disagree on whether the hands should take turns on top. If in doubt, keep the same hand on top. {practice}",
        "Ob man die Hände abwechselnd übereinandersetzt, sehen Trainer verschieden. Im Zweifel bleibt die obere Hand oben. {practice}",
      ),
      t(
        "中文还没有统一的叫法。有人管它叫“侧拉”，和竖着的侧拉点不是一回事。",
        "You will also see it written lieback.",
        "Der Name kommt vom Kletterer Tita Piaz. Man sagt auch Gegendrucktechnik.",
      ),
    ],
    drill: [
      t(
        "低处找一条好抓的竖边，只走 3 小步，再原路退下来。{practice}",
        "Find a good upright edge low down. Go up just 3 small steps, then back down the same way. {practice}",
        "Such dir unten eine gute senkrechte Kante. Geh nur 3 kleine Schritte hoch und auf demselben Weg zurück. {practice}",
      ),
      t(
        "同一条边，弯着胳膊走一遍，伸直胳膊再走一遍，比一比哪次前臂更累。",
        "Do the same edge once with bent arms and once with long ones, and compare how your forearms feel.",
        "Geh dieselbe Kante einmal mit gebeugten und einmal mit langen Armen und vergleich, wie müde die Unterarme sind.",
      ),
    ],
    pass: [
      t(
        "往上走的时候，手肘一直是直的，脚没有打滑。",
        "Your elbows stay straight all the way up and your feet do not slip.",
        "Die Ellbogen bleiben auf dem ganzen Weg gestreckt, und die Füße rutschen nicht.",
      ),
    ],
    safety: [
      t(
        "脚一滑，人会往侧面甩出去。落地的地方两边都要空着，先在低处练。",
        "If your feet slip you swing off sideways. Keep both sides of the landing clear and practise low down.",
        "Rutschen die Füße, pendelst du seitlich weg. Halt den Landebereich auf beiden Seiten frei und üb unten.",
      ),
    ],
    src: ["climbing-layback", "bmc-crack-2007", "alpin-2016", "niesky-technik", "naturfreunde-technik", "halliday-12"],
  },
];

/** What these lessons cite and no lesson before them does */
export const BALANCE_MORE_REFS: Record<string, ClimbRef> = {
  "ukc-toe": {
    text: "Gresham N. Technique: Use of the Toe. UKClimbing. 2018.",
    url: "https://www.ukclimbing.com/articles/skills/series/neil_gresham_technique_and_training/technique_-_use_of_the_toe-10957",
  },
  "climbing-slabs": {
    text: "Ellison J. 14 tips for friction slabs from Hazel Findlay. Climbing. 2023.",
    url: "https://www.climbing.com/skills/friction-slabs-tips-from-hazel-findlay",
  },
  "momentum-smear": {
    text: "Momentum Climbing Youth Programs. Smearing.",
    url: "https://youthprograms.momentumclimbing.com/smearing/",
  },
  "outdoor-tritt": {
    text: "Stöhr R. Fit für den Tritt. klettern / outdoor-magazin. 2010.",
    url: "https://www.outdoor-magazin.com/klettern/fit-fuer-den-tritt/",
  },
  "niesky-technik": {
    text: "Rathsack. Klettertechnik (nach der DAV-Ausbildungskonzeption).",
    url: "https://www.sachsen.schule/~fsg-niesky/sbi/klettertechnik_2.pdf",
  },
  "elkington-2024": {
    text: "Elkington R, Armitage J, Khan T, Bryant M. Sticky feet: a tribological study of climbing shoe rubber. Sports Engineering. 2024;27(2):30.",
    url: "https://doi.org/10.1007/s12283-024-00474-4",
  },
  "climbing-stem": {
    text: "Corrigan K. How to Stem. Climbing. 2023.",
    url: "https://www.climbing.com/skills/how-to-stem-climbing",
  },
  "momentum-stem": {
    text: "Momentum Climbing Youth Programs. Stemming.",
    url: "https://youthprograms.momentumclimbing.com/stemming/",
  },
  "dav-basics-2020": {
    text: "Bolland M. Die Basics der Klettertechnik. DAV Panorama. 2020;5.",
    url: "https://www.alpenverein.de/artikel/die-basics-der-klettertechnik_c02900a6-2083-4149-90f0-c1cf281cd406",
  },
  "climbing-layback": {
    text: "Ellison J. How to Layback. Climbing. 2022.",
    url: "https://www.climbing.com/skills/how-to-layback-climbing/",
  },
  "bmc-crack-2007": {
    text: "Berry A. A right crack. British Mountaineering Council. 2007.",
    url: "https://services.thebmc.co.uk/a-right-crack",
  },
  "alpin-2016": {
    text: "Perwitzschky O. Verschneidungen klettern: So geht's richtig. ALPIN. 2016;9.",
    url: "https://www.alpin.de/sicher-am-berg/klettern/11204/artikel_verschneidungen_klettern_so_gehts_richtig.html",
  },
  "halliday-12": {
    text: "Halliday D, Resnick R, Walker J. Fundamentals of Physics, chapter 12, problem 22 (solution: UC San Diego, Physics 2A). 2015.",
    url: "https://courses.physics.ucsd.edu/2015/Fall/physics2a/homework/chapter12_sol.pdf",
  },
};
