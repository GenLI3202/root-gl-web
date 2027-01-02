import type { SnowRef } from "./refs";
import { t } from "./text";
import type { SnowLesson } from "./types";

/** In this order, as the tree has them: carve-link, carve-size, carve-low */
export const CARVE_LESSONS: SnowLesson[] = [
  {
    id: "carve-link",
    level: "carve",
    title: t("走刃大回转", "Linked long carves", "Lange Carves verbinden"),
    lead: t(
      "把刻滑的弯一个接一个连起来，身后还是一条细线，只在换刃处平一小段。",
      "Join one carve to the next, and keep one thin line behind you, flat only for a moment at each edge change.",
      "Einen Carve an den nächsten hängen, sodass hinter dir eine dünne Linie bleibt, nur beim Kantenwechsel kurz flach.",
    ),
    parts: [
      {
        scene: "carve_link",
        steps: [
          {
            id: "cross",
            name: t("髋先过板", "Hip across first", "Zuerst die Hüfte"),
            text: t(
              "板还横着跑，{左|右}髋和{左|右}膝先越过板，两只脚底同时踩平一下，板就平贴着雪。坡缓，换刃时腿伸开一些。",
              "While the board still runs across, take your {left|right} hip and knee over it and press both soles flat at the same moment, so the board lies flat on the snow. On a gentle slope your legs are fairly long here.",
              "Das Brett läuft noch quer: {Linke|Rechte} Hüfte und {linkes|rechtes} Knie gehen darüber. Drück kurz beide Sohlen gleichzeitig flach, dann liegt das Brett flach auf dem Schnee. Am sanften Hang sind die Beine hier eher lang.",
            ),
          },
          {
            id: "lean",
            name: t("整个人斜进弯", "Lean in as one piece", "Im Ganzen hineinlehnen"),
            text: t(
              "从脚到头一起斜进弯里，板跟着慢慢立起来。不拧板，也不急着蹲。",
              "Lean into the turn from feet to head, and the board tips up with you. No twisting, and no hurry to get low.",
              "Von den Füßen bis zum Kopf in die Kurve lehnen, das Brett stellt sich mit auf. Nicht drehen, nicht gleich tief gehen.",
            ),
          },
          {
            id: "reach",
            name: t("手够翘起的刃", "Reach for the raised edge", "Zur oberen Kante greifen"),
            text: t(
              "前刃弯里，板头过了滚落线，膝盖深深弯下去，头抬着，{左|右}手从身后往下够后刃，够两脚之间那一段。膝盖不弯，手就够不到。",
              "On a toe turn, once the nose is past the fall line, bend your knees deeply, keep your head up and take your {left|right} hand down behind you to the heel edge, between your feet. Without bent knees you will not get there.",
              "In der Zehenkurve: Ist die Nose über die Falllinie hinaus, geh tief in die Knie, Kopf hoch, und greif mit der {linken|rechten} Hand hinter dir hinunter zur Fersenkante, zwischen die Füße. Ohne gebeugte Knie kommst du nicht hin.",
            ),
          },
          {
            id: "finish",
            name: t("把弯走完", "Finish the turn", "Kurve zu Ende fahren"),
            text: t(
              "手回来，板继续往横里走，速度降下来，再换刃。",
              "The hand comes back, the board keeps coming across, you slow down. Only then change edges.",
              "Die Hand kommt zurück, das Brett läuft weiter quer, du wirst langsamer. Erst dann umkanten.",
            ),
          },
          {
            id: "heel",
            name: t("后刃弯换一只手", "Heel turn, other hand", "Fersenkurve, andere Hand"),
            text: t(
              "后刃弯里坐低，胸口抬着，{右|左}手从两膝之间下去，够离雪的前刃。",
              "On your heels sit low with your chest up, and take your {right|left} hand down between your knees to the toe edge.",
              "Auf den Fersen tief sitzen, Brust hoch, die {rechte|linke} Hand zwischen den Knien hinunter zur Zehenkante.",
            ),
          },
        ],
        mistakes: [
          {
            id: "swing",
            name: t("换刃时拧了一把", "Twisting it round", "Herumgerissen"),
            look: t(
              "一到换刃就转肩膀，后脚把板尾推过去。细线断成一片宽印，一个弯比一个弯快。",
              "At the edge change the shoulders turn and the back foot pushes the tail round. The line breaks into a wide band, and every turn is faster.",
              "Beim Umkanten drehen die Schultern, und der hintere Fuß schiebt das Tail herum. Die Linie wird zum breiten Band, und jede Kurve wird schneller.",
            ),
            fix: t(
              "肩膀别抢先。{左|右}髋和{左|右}膝过了板，板自己会转。",
              "Don’t lead with your shoulders. Once your {left|right} hip and knee are across the board, it turns by itself.",
              "Lass die Schultern nicht vorauseilen. Bring erst die {linke|rechte} Hüfte und das {linke|rechte} Knie übers Brett, dann dreht es von selbst.",
            ),
          },
          {
            id: "dive",
            name: t("像去捡地上的东西", "Picking something up", "Als läge da etwas"),
            look: t(
              "想让人更低，弯腰伸手去够雪：腿直着，屁股翘着。人塌进弯里，刃就滑脱。",
              "To get lower you bend at the waist and grab for the snow: straight legs, hips in the air. You collapse into the turn and the edge lets go.",
              "Um tiefer zu kommen, knickst du in der Hüfte ab und greifst nach dem Schnee: Beine gerade, Po oben. Du fällst in die Kurve, und die Kante löst sich.",
            ),
            fix: t(
              "手够的是自己的板，不是雪。膝盖先弯下去，手自然就到。",
              "Reach for your own board, not for the snow. Bend the knees first and the hand gets there.",
              "Greif zu deinem Brett, nicht zum Schnee. Erst die Knie beugen, dann kommt die Hand hin.",
            ),
          },
          {
            name: t("冲过了头", "Throwing yourself across", "Hinübergeworfen"),
            look: t(
              "换刃时朝新弯里猛扑，板还没立起来，人先倒了。",
              "You throw yourself into the next turn and fall before the board is on edge.",
              "Du wirfst dich in die neue Kurve und liegst, bevor das Brett auf der Kante steht.",
            ),
            fix: t(
              "慢一点过去：两只脚底先同时踩平，再斜。",
              "Go across more slowly: both soles flat at once first, then lean.",
              "Langsamer hinüber: erst beide Sohlen gleichzeitig flach, dann lehnen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "常听人说“刻滑就是把身体往雪上倒”。更准的是两步：先整个人斜进弯，弯中再用膝和髋把板立得更高，人留在板上方。",
        "People say carving means throwing your body at the snow. It is really two things: first you lean in as one piece, then knees and hips tip the board up further while you stay above it.",
        "Oft heißt es, Carven sei: den Körper in den Schnee legen. Genauer sind es zwei Dinge: erst im Ganzen hineinlehnen, dann kanten Knie und Hüfte weiter auf, und du bleibst über dem Brett.",
      ),
      t(
        "身体斜进弯，板跟着立起来；再屈膝屈髋，板就立得更高。刃咬稳了，板沿着侧切（板腰的弧）走完这个弯，中间就不搓雪。",
        "Lean into the turn and the board rolls onto its edge. Bend your knees and hips to tip it further. Once the edge grips, the board follows its sidecut round the turn without skidding.",
        "Lehn dich in die Kurve, dann kantet das Brett auf. Beug Knie und Hüfte, um stärker aufzukanten. Sobald die Kante greift, folgt das Brett seiner Taillierung durch die Kurve, ohne zu rutschen.",
      ),
      t(
        "换刃站高还是蹲低，看坡。这一课坡缓，腿伸开一些；坡陡了就蹲低，和“陡一点的坡”那课一样。",
        "Tall or low at the edge change? That depends on the slope. Here it is gentle, so the legs are longer; on steeper ground stay low, as in the lesson on steeper slopes.",
        "Hoch oder tief beim Umkanten? Das hängt vom Hang ab. Hier ist er sanft, also eher hoch; im Steileren tief, wie in der Lektion über steilere Hänge.",
      ),
      t(
        "够刃只是找感觉的练习。够几趟以后手放松垂着，膝和髋照样弯。",
        "Reaching for the edge is only a drill. After a few runs let the hands hang, and bend knees and hips just the same.",
        "Der Griff zur Kante ist nur eine Übung. Nach ein paar Fahrten hängen die Hände locker, Knie und Hüfte beugen sich genauso.",
      ),
    ],
    drill: [
      t(
        "先只在前刃弯里够，五个；再只在后刃弯里够，五个；然后两边连着来。",
        "Reach in the toe turns only, five times. Then in the heel turns only, five times. Then in both.",
        "Erst nur in den Zehenkurven greifen, fünfmal. Dann nur in den Fersenkurven, fünfmal. Dann in beiden.",
      ),
      t(
        "停下来回头看：两条细线中间那段平印，越短越好。",
        "Stop and look back: the flat print between two thin lines should be very short.",
        "Anhalten und zurückschauen: Der flache Abdruck zwischen zwei dünnen Linien soll ganz kurz sein.",
      ),
    ],
    pass: [
      t(
        "连着六个弯，身后一条细线，只在换刃处有很短一段平印；速度也不往上涨",
        "Six carves in a row: one thin line behind you, with only a very short flat print at each edge change, and no faster at the end",
        "Sechs Carves am Stück: hinter dir eine dünne Linie, nur beim Umkanten ein ganz kurzer flacher Abdruck, und am Ende nicht schneller",
      ),
    ],
    safety: [
      t(
        "这样的弯横穿整条道，几乎不刹车。只在缓、宽、人少、刚压过的道上滑。",
        "These turns cross the whole run and hardly brake. Ride them only where it is gentle, wide, quiet and freshly groomed.",
        "Diese Kurven gehen quer über die ganze Piste und bremsen kaum. Nur fahren, wo es sanft, breit, leer und frisch präpariert ist.",
      ),
      t(
        "起步前看山上。每个后刃弯开始前再看一眼：转过去那一侧是盲区。",
        "Look uphill before you start, and again before every heel turn: you turn toward your blind side.",
        "Schau vor dem Losfahren bergauf und vor jeder Fersenkurve noch einmal: Du drehst in deinen toten Winkel.",
      ),
      t(
        "慢下来靠把弯走完，不靠早点换刃。收不住就改回搓雪。",
        "You slow down by finishing the turn, not by changing edges sooner. If that is not enough, go back to skidding.",
        "Langsamer wirst du, wenn du die Kurve zu Ende fährst, nicht durch früheres Umkanten. Reicht das nicht, rutsch wieder.",
      ),
    ],
    src: ["CASI", "CAN-blue", "AASI-performance"],
  },
  {
    id: "carve-size",
    level: "carve",
    title: t("走刃小回转", "Short carves", "Kurze Carves"),
    lead: t(
      "把走刃的弯收小，道窄一点也刻得下，上身安安静静。",
      "Make your carves smaller, so they fit a narrower run, with a quiet upper body.",
      "Carves kleiner machen, damit sie auf eine schmalere Piste passen, mit ruhigem Oberkörper.",
    ),
    parts: [
      {
        scene: "carve_short",
        steps: [
          {
            id: "big",
            name: t("抱胸，先滑中弯", "Arms folded, medium turns", "Arme verschränkt, mittlere Kurven"),
            text: t(
              "起步前两手抱在胸前。先滑两个中等的弯，每个弯数“一、二、三”。",
              "Fold your arms across your chest before you start. Ride two medium turns first and count one, two, three in each.",
              "Vor dem Start die Arme vor der Brust verschränken. Erst zwei mittlere Kurven, in jeder bis drei zählen.",
            ),
          },
          {
            id: "under",
            name: t("板从身下穿过去", "Board passes below you", "Brett unter dir durch"),
            text: t(
              "换刃时把腿收起来，板从身子底下到另一边，头几乎走直线。小弯换刃要低，和陡坡一样。",
              "At the edge change pull your legs up and let the board pass under you to the other side. Your head goes nearly straight. In short turns stay low here, as on steep ground.",
              "Beim Umkanten die Beine anziehen, das Brett geht unter dir auf die andere Seite. Der Kopf fährt fast geradeaus. In kurzen Kurven bleibst du hier tief, wie im Steilen.",
            ),
          },
          {
            id: "out",
            name: t("腿往外伸", "Legs out", "Beine hinaus"),
            text: t(
              "板一过去，腿就往外伸，板一下立得更高。",
              "As soon as it is across, stretch your legs out to the side, and the board tips up high.",
              "Sobald es drüben ist, Beine zur Seite strecken, und das Brett steht steil auf der Kante.",
            ),
          },
          {
            id: "beat",
            name: t("每弯少数一下", "One count fewer", "Ein Schlag weniger"),
            text: t(
              "每个弯从数三下减到数两下，“一、二”，拍子的快慢不变，弯就小了。抱着胸连滑六个弯。",
              "Count two per turn instead of three, “one, two”, at the same pace, and the turns get smaller. Six in a row with your arms folded.",
              "Zähl pro Kurve nur noch bis zwei statt bis drei, „eins, zwei“, im gleichen Takt, und die Kurven werden kleiner. Sechs davon mit verschränkten Armen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "arms",
            name: t("甩手甩肩", "Throwing the arms", "Arme werfen"),
            look: t(
              "想转快一点，手和肩膀先甩出去。板尾跟着搓开，身后又是一片宽印。",
              "To turn faster you throw arms and shoulders. The tail skids out after them and you leave a wide band again.",
              "Um schneller zu drehen, wirfst du Arme und Schultern herum. Das Tail rutscht hinterher, und die Spur ist wieder breit.",
            ),
            fix: t(
              "双臂重新抱在胸前。抱着胸练的时候，换刃只用脚踝和膝盖。",
              "Fold your arms again. While they are folded, change edges with your ankles and knees only.",
              "Verschränk die Arme wieder. Solange sie verschränkt sind, kantest du nur mit Sprunggelenken und Knien um.",
            ),
          },
          {
            id: "late",
            name: t("先站起来再蹲", "Up, then down again", "Erst hoch, dann tief"),
            look: t(
              "换刃先站直，再蹲下去，来不及。弯越来越长、越来越直，人越来越快。",
              "You stand up to change edges and sink again, and there is no time for that. The turns get longer and straighter, and you get faster.",
              "Zum Umkanten richtest du dich auf und gehst wieder tief, dafür reicht die Zeit nicht. Die Kurven werden länger und gerader, du wirst schneller.",
            ),
            fix: t(
              "头别往上冒：收腿，让板过去，再伸腿。",
              "Keep your head level: legs up, board across, legs out.",
              "Der Kopf bleibt auf einer Höhe: Beine ran, Brett rüber, Beine raus.",
            ),
          },
          {
            name: t("一直缩着腿", "Legs never stretch", "Beine bleiben angezogen"),
            look: t(
              "腿不往外伸，板立不高也压不弯，弯反而大。",
              "If the legs never go out, the board neither tips nor bends much, and the turns get bigger.",
              "Gehen die Beine nie hinaus, kantet und biegt sich das Brett kaum, und die Kurven werden größer.",
            ),
            fix: t(
              "板过去就伸，快换刃再收。",
              "Stretch once the board is across, pull up again before the next change.",
              "Strecken, sobald das Brett drüben ist, vor dem nächsten Wechsel wieder anziehen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "常听人说“弯要小，就拧快点”。一拧就是搓雪。走刃的弯，板立得高才小。",
        "People say: for a small turn, twist faster. Twisting is skidding. A carve gets smaller when the board stands higher on its edge.",
        "Oft heißt es: Für kleine Kurven schneller drehen. Drehen heißt rutschen. Ein Carve wird kleiner, wenn das Brett steiler auf der Kante steht.",
      ),
      t(
        "手抱住，上身就帮不上忙，只剩脚踝和膝盖。腿离板近，比整个身子倒来倒去快。",
        "With folded arms the upper body cannot help; ankles and knees have to do it. Legs are close to the board and quicker than throwing your whole body from side to side.",
        "Mit verschränkten Armen kann der Oberkörper nicht helfen; Sprunggelenke und Knie müssen ran. Die Beine sind nah am Brett und schneller, als den ganzen Körper hin und her zu werfen.",
      ),
      t(
        "小弯也有人站起来换刃。这一课练收腿换刃，节奏快了也来得及。",
        "Some riders stand up to change edges between short turns. Here you pull your legs in, so you can keep up with a faster rhythm.",
        "Manche richten sich bei kurzen Kurven zum Umkanten auf. Hier ziehst du die Beine an, damit du auch bei schnellem Rhythmus mitkommst.",
      ),
      t(
        "练会了，双臂自然垂下，头仍然几乎走直线。",
        "Once you can do it, let your arms hang loose. Your head still goes almost straight.",
        "Sobald es klappt, lass die Arme locker hängen. Der Kopf fährt weiter fast geradeaus.",
      ),
    ],
    drill: [
      t(
        "抱胸六个弯，停；放开手，再滑六个。来回三趟。",
        "Six turns with folded arms, stop. Six more with your arms free. Three times over.",
        "Sechs Kurven mit verschränkten Armen, anhalten. Sechs mit freien Armen. Dreimal.",
      ),
      t(
        "同一趟里从大弯收到小弯，再放回大弯。出声数拍子。",
        "In one run go from long turns to short ones and back. Count out loud.",
        "In einer Fahrt von langen zu kurzen Kurven und zurück. Laut mitzählen.",
      ),
    ],
    pass: [
      t(
        "抱着胸连六个小弯，身后还是一条细线",
        "Six short turns with folded arms, still one thin line behind you",
        "Sechs kurze Kurven mit verschränkten Armen, hinter dir immer noch eine dünne Linie",
      ),
    ],
    safety: [
      t(
        "先在缓的蓝道上练，抱胸只在缓坡、人少的地方做。",
        "Start on an easy blue run. Fold your arms only on gentle, quiet slopes.",
        "Auf einer leichten blauen Piste beginnen. Die Arme nur am sanften, leeren Hang verschränken.",
      ),
      t(
        "节奏一快，眼睛容易盯着板头。看两三个弯以后的地方。",
        "When the beat gets fast, your eyes drop to the nose. Look two or three turns ahead.",
        "Bei schnellem Takt klebt der Blick an der Nose. Schau zwei, drei Kurven voraus.",
      ),
      t(
        "快了就把弯放大、走完，再停。",
        "Too fast? Make the turn bigger, finish it, and stop.",
        "Zu schnell? Kurve größer machen, zu Ende fahren, anhalten.",
      ),
    ],
    src: ["CASI", "DSLV-philosophy", "TSLV-snowboard"],
  },
  {
    id: "carve-low",
    level: "carve",
    title: t("贴地刻滑", "Euro carve", "Eurocarve"),
    lead: t(
      "贴地刻滑：手和身体贴近雪面的走刃弯，刻滑里最低的一种。想玩再学。",
      "A carve so low that your hand and body come close to the snow. An optional skill, just for fun.",
      "Ein Carve, so tief, dass Hand und Körper nah am Schnee sind. Wer mag, lernt ihn zum Spaß.",
    ),
    first: {
      title: t("先会这些", "Before you try", "Das muss vorher sitzen"),
      items: [
        t(
          "两条刃连着走刃，线不断，速度管得住。",
          "Linked carves on both edges, one unbroken line, speed in hand.",
          "Verbundene Carves auf beiden Kanten, eine Linie ohne Bruch, Tempo im Griff.",
        ),
        t(
          "板够宽：立得很高时，鞋头鞋跟不蹭雪。一蹭到，可能把刃顶起来，人飞出去。",
          "A board wide enough that toes and heels stay clear of the snow, even at a high edge angle. A boot that catches can lift the edge and throw you off.",
          "Ein Brett, das breit genug ist: Auch steil aufgekantet berühren weder Zehen noch Fersen den Schnee. Bleibt ein Schuh hängen, kann er die Kante aushebeln, und du fliegst.",
        ),
      ],
    },
    parts: [
      {
        scene: "carve_low",
        steps: [
          {
            id: "low",
            name: t("低低地换刃", "Change edges low", "Tief umkanten"),
            text: t(
              "换刃时腿收着，人不站起来，低低地过去。",
              "Keep your legs bent through the edge change. Do not stand up, go across low.",
              "Beim Umkanten bleiben die Beine gebeugt. Nicht aufrichten, tief hinüber.",
            ),
          },
          {
            id: "hip",
            name: t("髋先去", "Hips lead", "Hüfte zuerst"),
            text: t(
              "板头转向山下，髋先往弯里去，腿跟着伸开，肩膀最后到。从脚到肩差不多一条线。",
              "As the nose turns downhill, your hips go into the turn first, the legs extend and the shoulders come last. Feet to shoulders, nearly one line.",
              "Dreht die Nose talwärts, geht zuerst die Hüfte in die Kurve, die Beine werden lang, die Schultern kommen zuletzt. Von den Füßen bis zu den Schultern fast eine Linie.",
            ),
          },
          {
            id: "sweep",
            name: t("手套背扫雪", "The glove brushes", "Handschuh streift"),
            text: t(
              "前刃弯收得最紧时，{左|右}手的手套背轻轻扫过雪面。试着把手抬起来：弯照样走，说明托着人的是弯，不是手。",
              "At the tightest point of a toe turn, let the back of your {left|right} glove brush the snow. Try lifting your hand: if you keep carving, the turn is holding you up, not the hand.",
              "An der engsten Stelle der Zehenkurve streifst du mit dem {linken|rechten} Handrücken den Schnee. Heb die Hand kurz an: Carvst du weiter, trägt dich die Kurve, nicht die Hand.",
            ),
          },
          {
            id: "up",
            name: t("收腿起来", "Legs in, and up", "Beine ran und hoch"),
            text: t(
              "板头往回走，把腿收回来，板回到身下，人自己就起来了。",
              "As the nose comes back across, pull your legs in. The board returns below you and brings you up.",
              "Kommt die Nose zurück, zieh die Beine an. Das Brett kommt wieder unter dich und hebt dich hoch.",
            ),
          },
        ],
        mistakes: [
          {
            id: "grab",
            name: t("伸手够雪", "Grabbing for the snow", "Nach dem Schnee greifen"),
            look: t(
              "从腰折下去，手先撑到雪上。板放平，刃滑脱，人摔在手上。",
              "You fold at the waist and put the hand down first. The board goes flat, the edge lets go and you land on your hand.",
              "Du knickst in der Hüfte ab und setzt die Hand zuerst auf. Das Brett wird flach, die Kante löst sich, und du fällst auf die Hand.",
            ),
            fix: t(
              "髋先去，手最后到，只用手套背。",
              "Hips first, hand last, and only the back of the glove.",
              "Erst die Hüfte, zuletzt die Hand, und nur der Handrücken.",
            ),
          },
          {
            id: "slow",
            name: t("没速度就倒", "Too slow for it", "Zu langsam dafür"),
            look: t(
              "这个速度下身体斜得太多，弯就托不住，人会往弯里倒。",
              "If you lean too far for your speed, the turn can no longer hold you up and you fall into it.",
              "Lehnst du dich für dein Tempo zu weit in die Kurve, trägt sie dich nicht mehr, und du kippst nach innen.",
            ),
            fix: t(
              "先连几个平时的走刃弯。弯托得住多少，就斜多少。",
              "Link a few normal carves first. Lean only as far as the turn holds you.",
              "Erst ein paar normale Carves verbinden. Nur so weit lehnen, wie die Kurve dich trägt.",
            ),
          },
          {
            name: t("为了低而低", "Low for its own sake", "Tief um jeden Preis"),
            look: t(
              "出弯起不来，躺着滑出去，挡在道中间。",
              "You cannot get up at the end and slide on lying down, in everybody’s way.",
              "Am Ende kommst du nicht hoch und rutschst liegend weiter, allen im Weg.",
            ),
            fix: t(
              "这个弯能自己起来，下个弯再低一点。",
              "Only go lower on the next turn if you came back up on your own.",
              "Erst tiefer gehen, wenn du aus der letzten Kurve gut hochgekommen bist.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "手摸到雪不是目标，是弯走好了以后的事。",
        "Touching the snow is not the goal. It is what happens when the turn is good.",
        "Den Schnee zu berühren ist nicht das Ziel. Es passiert, wenn die Kurve gut ist.",
      ),
      t(
        "速度够，弯又弯得紧，就托得住一个斜着的人。斜多少由弯定：自己想多斜就多斜，只会躺倒。",
        "A tight turn at enough speed holds up a leaning body. The turn decides how far: lean as far as you like, and you just fall over.",
        "Eine enge Kurve mit genug Tempo trägt einen schrägen Körper. Wie weit, bestimmt die Kurve: Wer sich nach Belieben lehnt, fällt nur um.",
      ),
      t(
        "先把前刃做稳。后刃更难：坐低，髋往后下方去，眼睛看着{左|右}肩要去的那片雪。手套背轻轻扫，不撑。动画里后刃弯用的也是{左|右}手；用哪只手，各家教的不一样。",
        "Get the toe side solid first. The heel side is harder: sit low, hips back and down, eyes on the snow your {left|right} shoulder is heading for. The back of the glove brushes, it never props. The animation uses the {left|right} hand here too; which hand to use is taught differently.",
        "Zuerst die Zehenkante sicher. Die Fersenkante ist schwerer: tief sitzen, Hüfte nach hinten unten, Blick auf den Schnee, auf den deine {linke|rechte} Schulter zusteuert. Der Handrücken streift, er stützt nie. Die Animation nimmt auch hier die {linke|rechte} Hand; welche Hand, wird verschieden gelehrt.",
      ),
      t(
        "教练协会的手册里没有成套的教法，这里的顺序来自专练它的滑手和教练。",
        "The instructors’ manuals have no full method for it. The order here comes from riders and coaches who specialise in it.",
        "Die Lehrpläne der Verbände haben dafür keine eigene Methodik. Die Reihenfolge hier stammt von Fahrern und Trainern, die sich darauf spezialisiert haben.",
      ),
    ],
    drill: [
      t(
        "先只练单个前刃弯：手不碰雪，起得来；再低一点，手套扫到。",
        "Single toe turns first: keep your hand off the snow and come back up. Then a little lower, until the glove brushes.",
        "Erst einzelne Zehenkurven: Komm wieder hoch, ohne mit der Hand den Schnee zu berühren. Dann etwas tiefer, bis der Handschuh streift.",
      ),
      t(
        "再练单个后刃弯。两边都起得稳，才把两个弯接起来。",
        "Then single heel turns. Link the two only when you come up safely from both.",
        "Dann einzelne Fersenkurven. Erst verbinden, wenn du aus beiden sicher hochkommst.",
      ),
    ],
    pass: [
      t(
        "两边各三次：手套扫到雪，线不断，出弯自己站起来",
        "Three times on each edge: the glove brushes the snow, the track stays unbroken, and you come up by yourself",
        "Dreimal auf jeder Kante: Der Handschuh streift den Schnee, die Spur reißt nicht ab, und du kommst von selbst hoch",
      ),
    ],
    safety: [
      t(
        "一个弯就占满整条道，中途躲不开人。整条道上下都空了，才起步。",
        "One turn takes the whole run, and halfway through you cannot avoid anyone. Start only when the whole run is clear above and below.",
        "Eine Kurve braucht die ganze Piste, und mittendrin kannst du niemandem ausweichen. Nur starten, wenn die ganze Piste oben und unten frei ist.",
      ),
      t(
        "冰面、软烂的雪、人多的时候不做。",
        "Not on ice, not in heavy slush, not when it is busy.",
        "Nicht auf Eis, nicht in tiefem Sulz, nicht bei Betrieb.",
      ),
      t(
        "戴头盔和护腕，手别撑。研究里戴护腕的人手腕伤得少；查的是一般的单板摔伤，不是专门查这个动作。",
        "Wear a helmet and wrist guards, and keep your weight off your hand. Studies found fewer wrist injuries among riders who wore guards. They looked at snowboard falls in general, not at the Euro carve.",
        "Trag Helm und Handgelenkschützer und stütz dich nie auf die Hand. In Studien verletzten sich Snowboarder mit Schützern seltener am Handgelenk. Untersucht wurden Stürze beim Snowboarden allgemein, nicht speziell beim Eurocarve.",
      ),
    ],
    src: ["extremecarving", "startsnowboarding-euro", "carvers-almanac", "CASI", "ronning-2001", "russell-2007"],
  },
];

/** What these lessons cite and no lesson before them does */
export const CARVE_REFS: Record<string, SnowRef> = {
  "CAN-blue": {
    text: "Canada Snowboard. Blue Curriculum, pocket guide for coaches. Week 2, reach for the edge.",
    url: "https://www.canadasnowboard.ca/files/Blue-PocketGuide%20(1).pdf",
  },
  "AASI-performance": {
    text: "PSIA-AASI. Snowboard Performance Guide. 2022.",
    url: "https://thesnowpros.org/wp-content/uploads/2025/01/SB_snowboard_performance_PG-nov2022.pdf",
  },
  "DSLV-philosophy": {
    text: "Deutscher Skilehrerverband (DSLV). Lehrplan Snowboard, Schneesportphilosophie.",
    url: "https://skilehrerverband.de/wp-content/uploads/2019/05/2-Lehrplan_Snb_DSLV-Schneesportphilosophie.pdf",
  },
  "TSLV-snowboard": {
    text: "Tiroler Skilehrerverband. Lehrwege Snowboard, red level. Checked January 2027.",
    url: "https://www.tirolerskilehrerverband.at/lehrwege/snowboard/",
  },
  extremecarving: {
    text: "Rilliet J, Fivat P. Extreme Carving: technique. Checked January 2027.",
    url: "https://extremecarving.com/tech/excarving.html",
  },
  "startsnowboarding-euro": {
    text: "startsnowboarding.ch. Module 7.3.1, Eurocarve. Checked January 2027.",
    url: "https://www.startsnowboarding.ch/en/learning/category/carving/module/7-3-1-eurocarve-fs-duckstance",
  },
  "carvers-almanac": {
    text: "The Carver’s Almanac. Extreme carving. Checked January 2027.",
    url: "https://alpinecarving.com/ec.html",
  },
};
