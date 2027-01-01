import type { SnowLesson } from "./types";
import { t } from "./text";

/** After the first linked turns: shape, steeper ground, snow, flats, switch, a first carve */
export const NEXT_LESSONS: SnowLesson[] = [
  {
    id: "shape",
    level: "next",
    title: t("用弯形管速度", "Turn shape controls speed", "Tempo über die Kurvenform"),
    lead: t(
      "弯转得越圆、越横，就越慢。会这个，很多坡就不可怕了。",
      "The rounder your turns and the further across you finish them, the slower you go. That makes many slopes less scary.",
      "Je runder die Kurve und je weiter quer du sie beendest, desto langsamer fährst du. Damit verlieren viele Hänge ihren Schrecken.",
    ),
    parts: [
      {
        scene: "round",
        steps: [
          {
            id: "high",
            name: t("横到头再起弯", "Start from right across", "Ganz aus der Querfahrt starten"),
            text: t(
              "上一个弯转到几乎横着，速度降下来，再站高、放平。",
              "Finish the last turn almost straight across, let the speed drop, then rise and go flat.",
              "Die letzte Kurve fast ganz quer beenden, Tempo rauslassen, dann hochkommen und flach stellen.",
            ),
          },
          {
            id: "fall",
            name: t(
              "慢慢过滚落线",
              "Take your time through the fall line",
              "Ruhig durch die Falllinie",
            ),
            text: t(
              "不急着把板拧过来，让弯自己画圆。",
              "Don't wrench the board round. Let the turn draw its own curve.",
              "Das Brett nicht herumreißen. Die Kurve darf sich selbst runden.",
            ),
          },
          {
            id: "close",
            name: t("把弯走完", "Close the turn", "Kurve schließen"),
            text: t(
              "继续往弯里看，蹲低，一直转到板头几乎指着雪道边。",
              "Keep looking round the turn, stay low, and turn until the nose almost points at the side of the run.",
              "Weiter in die Kurve schauen, tief bleiben und drehen, bis die Nose fast zum Pistenrand zeigt.",
            ),
          },
          {
            id: "again",
            name: t("下一个一样大", "Make the next one match", "Die nächste genauso groß"),
            text: t(
              "数拍子：中等的弯三四拍，小弯两拍，大弯五六拍。",
              "Count: a medium turn takes three or four beats, a short one two, a long one five or six.",
              "Zähl mit: mittlere Kurve drei bis vier Schläge, kurze zwei, lange fünf bis sechs.",
            ),
          },
        ],
        mistakes: [
          {
            id: "straight",
            name: t("弯没走完", "Turns left open", "Kurven bleiben offen"),
            look: t(
              "板头刚偏一点就换刃，速度一个弯比一个弯快。",
              "You change edges as soon as the nose moves aside and get faster with every turn.",
              "Du wechselst schon bei kleiner Richtungsänderung die Kante und wirst mit jeder Kurve schneller.",
            ),
            fix: t(
              "选一个雪道边的东西，板头指到它再换。",
              "Pick something at the side of the run and turn until the nose points at it.",
              "Such dir etwas am Pistenrand und dreh, bis die Nose darauf zeigt.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "三样东西决定速度：弯的形状、弯的大小、坡有多陡。",
        "Three things set your speed: the shape of the turn, its size and the slope.",
        "Drei Dinge bestimmen dein Tempo: Form der Kurve, Größe der Kurve, Neigung.",
      ),
      t(
        "想慢：弯走得更横，或者弯更小更勤。",
        "To slow down: close the turn more, or make smaller turns more often.",
        "Langsamer werden: Kurve weiter schließen oder kleinere Kurven öfter fahren.",
      ),
      t(
        "想快一点：弯开一点，画大一点。",
        "To go a little faster: more open, larger turns.",
        "Etwas schneller: offenere, größere Kurven.",
      ),
    ],
    drill: [
      t(
        "同一段坡滑三遍：全是大弯，全是小弯，大小交替。",
        "Ride one slope three times: all long turns, all short turns, then alternating.",
        "Denselben Hang dreimal: nur große, nur kleine, dann im Wechsel.",
      ),
      t(
        "请人录一段，看看左右两边的弯是不是一样大。",
        "Have someone film you and check that both sides are the same size.",
        "Lass dich filmen und prüf, ob beide Seiten gleich groß sind.",
      ),
    ],
    pass: [
      t(
        "整段坡速度不变，弯的大小自己定",
        "Same speed the whole way, and you choose the size of the turns",
        "Gleiches Tempo auf dem ganzen Hang, die Kurvengröße bestimmst du",
      ),
    ],
    safety: [
      t(
        "大弯要占整条雪道，人多时改滑小弯。",
        "Long turns use the whole run. When it is busy, make short ones.",
        "Große Kurven brauchen die ganze Piste. Bei Andrang kleine fahren.",
      ),
    ],
    src: ["CASI", "NZSIA-link"],
  },
  {
    id: "steeper",
    level: "next",
    title: t("陡一点的坡", "Steeper slopes", "Steilere Hänge"),
    lead: t(
      "先用落叶飘摸底，再滑小而横的弯。换刃时蹲低，人跟着板往山下走。",
      "Test the slope with a falling leaf, then ride small, closed turns. Go low at the edge change and move down the hill with the board.",
      "Erst mit dem fallenden Blatt testen, dann kleine, geschlossene Kurven. Beim Kantenwechsel tief gehen und mit dem Brett talwärts.",
    ),
    parts: [
      {
        scene: "steep",
        name: t("小弯", "Small turns", "Kurven"),
        steps: [
          {
            id: "slow",
            name: t("从慢开始", "Start slow", "Langsam beginnen"),
            text: t(
              "起弯前先几乎停住，刃立得更多，腿弯得更多。",
              "Almost stop before each turn, with more edge and more bend in your legs.",
              "Vor jeder Kurve fast anhalten, mehr Kante, stärker gebeugte Beine.",
            ),
          },
          {
            id: "commit",
            name: t("往山下送过去", "Commit downhill", "Talwärts gehen"),
            text: t(
              "坡越陡，人越想往山上靠。换刃时屈膝屈踝蹲低，把{左|右}髋和{左|右}膝送向山下，板头才咬得住雪，弯才起得来。",
              "The steeper it is, the more you want to lean into the hill. At the edge change bend your knees and ankles and send your {left|right} hip and knee downhill: then the nose grips and the turn starts.",
              "Je steiler, desto mehr willst du dich an den Hang lehnen. Beim Kantenwechsel Knie und Sprunggelenke beugen, {linke|rechte} Hüfte und {linkes|rechtes} Knie talwärts schieben: Dann greift die Nose, und die Kurve beginnt.",
            ),
          },
          {
            id: "brake",
            name: t(
              "一过线就立刃，转到横",
              "Past the line, edge and finish across",
              "Kanten, quer beenden",
            ),
            text: t(
              "过了滚落线就把刃立稳，慢慢伸腿，板刃一直压着雪，马上把板转横。",
              "Past the fall line set a firm edge. Slowly extend your legs, keep pressure on the edge and bring the board straight across.",
              "Nach der Falllinie klar aufkanten. Die Beine langsam strecken, den Kantendruck halten und das Brett zügig quer stellen.",
            ),
          },
          {
            id: "again",
            name: t("喘口气，再来", "Breathe, then again", "Durchatmen, dann weiter"),
            text: t(
              "每个弯之间可以横穿一小段。不用连得漂亮。",
              "Take a short traverse between turns. It need not look smooth.",
              "Zwischen den Kurven ruhig kurz queren. Es muss nicht elegant aussehen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "back",
            name: t("往山上靠", "Leaning into the hill", "Zum Berg lehnen"),
            look: t(
              "重心留在后脚，板头咬不住雪，弯起不来，或者直冲下去。",
              "Weight on the back foot, no grip at the nose: the turn will not start, or you shoot straight down.",
              "Gewicht hinten, die Nose greift nicht: Die Kurve beginnt nicht, oder du schießt geradeaus.",
            ),
            fix: t(
              "换刃时蹲低，两肩和坡面平行，人跟着板头往下倾。还是会往后靠，就练“碰小腿”。",
              "Go low at the change, shoulders parallel to the slope, and tip down with the nose. Still leaning back? Practise the leg tap.",
              "Beim Wechsel tief gehen, Schultern parallel zum Hang, mit der Nose talwärts neigen. Noch immer Rücklage? Dann üb „Antippen“.",
            ),
          },
        ],
      },
      {
        scene: "tap",
        name: t("碰小腿", "Leg tap", "Antippen"),
        steps: [
          {
            id: "front",
            name: t("去前刃，碰前面", "Toe edge: tap the shin", "Zehen: ans Schienbein"),
            text: t(
              "换刃一开始就屈膝屈踝蹲低，{左|右}手下去碰{左|右}小腿正面、膝盖下面一点。髋一起过到脚尖那侧。头抬着，看弯里。",
              "As the edge change begins, bend your knees and ankles. Tap the front of your {left|right} shin, just below the knee, with your {left|right} hand. Move your hips across to the toe side as you do. Head up, look into the turn.",
              "Zu Beginn des Kantenwechsels Knie und Sprunggelenke beugen. Mit der {linken|rechten} Hand vorn ans {linke|rechte} Schienbein tippen, knapp unterm Knie. Die Hüfte kommt dabei mit auf die Zehenseite. Kopf hoch, Blick in die Kurve.",
            ),
          },
          {
            id: "rise",
            name: t("慢慢伸腿", "Extend your legs", "Beine strecken"),
            text: t(
              "板头过了滚落线，前刃咬住雪，小腿顶着鞋舌。慢慢伸腿，手放松。弯过了一半，重心回到两脚之间。",
              "Once the nose has passed the fall line, the toe edge grips and your shins press into the boot tongues. Slowly extend your legs and relax your hand. From halfway through the turn, bring your weight back between both feet.",
              "Nach der Falllinie greift die Zehenkante, die Schienbeine drücken an die Zunge. Die Beine langsam strecken, die Hand lockern. Ab der Kurvenmitte kommt das Gewicht zurück zwischen beide Füße.",
            ),
          },
          {
            id: "back",
            name: t("去后刃，绕后面", "Heel edge: tap the calf", "Fersen: an die Wade"),
            text: t(
              "下一次换刃也屈膝屈踝蹲低。{左|右}手从腿的外侧绕到后面，碰小腿肚上端。两肩还是顺着板，不跟着手转。过了滚落线，小腿肚压住高背。",
              "At the next edge change bend your knees and ankles again. Reach round the outside of your leg with your {left|right} hand and tap the top of your calf. Your shoulders stay in line with the board and don't follow the hand. Past the fall line your calves press into the highbacks.",
              "Beim nächsten Kantenwechsel wieder Knie und Sprunggelenke beugen. Mit der {linken|rechten} Hand außen ums Bein greifen und oben an die Wade tippen. Die Schultern bleiben parallel zum Brett und drehen nicht mit. Nach der Falllinie drücken die Waden an die Highbacks.",
            ),
          },
          {
            id: "works",
            name: t("为什么管用", "Why it works", "Warum es hilft"),
            text: t(
              "手往下，人就到了前脚上方；小腿压住鞋舌，力经过鞋传到前刃；板头那边的侧切（板腰的弧）咬住雪，板就转过来。髋也跟着过了板，就不用甩肩来凑。去后刃一样，只是换成小腿肚压高背。",
              "Your hand goes down, so your body is over your front foot. Your shin presses the tongue, and the boot passes that on to the toe edge. The sidecut, the curve of the board's waist, bites near the nose, and the board comes round. Your hips have crossed as well, so there is no need to fling your shoulders. On the heel side it is the calf against the highback.",
              "Die Hand geht nach unten, also steht der Körper über dem vorderen Fuß. Das Schienbein drückt an die Zunge, der Schuh gibt das an die Zehenkante weiter. Vorn an der Nose greift die Taillierung, der Bogen an der Brettseite, und das Brett dreht. Auch die Hüfte ist schon drüben, du musst die Schultern nicht herumreißen. Auf der Fersenseite ist es die Wade am Highback.",
            ),
          },
          {
            id: "small",
            name: t("动作放小", "Reach less", "Weniger weit greifen"),
            text: t(
              "碰小腿只是找感觉的练习，平时不用每个弯都碰。找到以后手不用再下去那么多，换刃时照样蹲低，人照样跟着板往山下走。",
              "The tap is only a drill to find the feeling; you don't need it in every turn. Once you have it, reach less and less. You still go low at the edge change and move down the hill with the board.",
              "Das Antippen ist nur eine Übung für das Gefühl, du brauchst es nicht in jeder Kurve. Sitzt es, greifst du immer weniger weit. Beim Kantenwechsel gehst du trotzdem tief und mit dem Brett talwärts.",
            ),
          },
        ],
        mistakes: [
          {
            id: "squat",
            name: t("原地蹲马步", "Rooted to the spot", "Wie angewurzelt"),
            look: t(
              "手碰到了，髋还在后刃这边。重心没过去，旧刃还咬着，板横着往下搓，转不过来。去前刃时最容易这样；去后刃，髋本来就往回收，很少犯。",
              "The hand gets there, but your hips are still over the heel edge. Your weight has not crossed, the old edge keeps biting and the board only slips sideways. It happens on the way to the toe edge; going to the heel edge your hips come back anyway, so you hardly ever see it there.",
              "Die Hand kommt an, aber die Hüfte ist noch über der Fersenkante. Das Gewicht ist nicht drüben, die alte Kante greift weiter, und das Brett rutscht nur quer. Das passiert auf dem Weg zur Zehenkante; zur Fersenkante kommt die Hüfte ohnehin zurück, da sieht man es kaum.",
            ),
            fix: t(
              "{左|右}膝先往脚尖移，髋跟着过板。手碰到小腿的时候，留意髋有没有跟过来：要紧的是髋，不是手。",
              "Move your {left|right} knee toward your toes and let your hips follow across the board. As you tap, check that your hips have come along: they matter, not the hand.",
              "Das {linke|rechte} Knie zu den Zehen schieben, die Hüfte folgt übers Brett. Achte beim Antippen darauf, dass die Hüfte mitkommt: Auf sie kommt es an, nicht auf die Hand.",
            ),
          },
          {
            id: "fold",
            name: t("歪脖子树", "Bent like a desk lamp", "Krumm wie eine Tischlampe"),
            look: t(
              "腿直着，只有上身歪向板头，髋反而退到后脚上面。前脚没有多踩一点，板只会直着加速。",
              "Your legs are straight, only your upper body tips toward the nose, and your hips move back over the rear foot. The front foot carries no more than before, and the board just speeds up straight ahead.",
              "Die Beine sind steif, nur der Oberkörper kippt zur Nose, und die Hüfte wandert über den hinteren Fuß. Vorn lastet nicht mehr als vorher, das Brett wird nur geradeaus schneller.",
            ),
            fix: t(
              "弯的是膝盖和脚踝。起弯时整个人挪到{左|右}脚上方，手自然就够得着。",
              "Bend your knees and ankles. Start the turn with your whole body over your {left|right} foot, and the hand gets there by itself.",
              "Beug Knie und Sprunggelenke. Bring zu Beginn der Kurve den ganzen Körper über den {linken|rechten} Fuß, dann kommt die Hand von selbst an.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "第一次上更陡的坡，先用落叶飘下去一趟，看清地形。",
        "First time on a steeper pitch? Do one falling leaf down it and get to know it.",
        "Zum ersten Mal steiler? Einmal mit dem fallenden Blatt hinunter und das Gelände kennenlernen.",
      ),
      t(
        "先找绿道或蓝道上短短的一段陡坡练，不要直接去红道。",
        "Practise on a short steep section of a green or blue run, not straight on a red.",
        "Üb an einem kurzen steileren Stück auf Grün oder Blau, nicht gleich auf Rot.",
      ),
      t(
        "刚学连弯时，换刃站高。坡陡一点，可以换刃时蹲低，弯里再慢慢伸腿。第一个弯，或者还没习惯的时候，站高换刃也行。",
        "In your first linked turns you rise to change edges. On steeper slopes you can go low at the edge change and slowly extend your legs through the turn. For the first turn, or until you are used to it, rising is fine too.",
        "Bei den ersten verbundenen Kurven richtest du dich zum Kantenwechsel auf. An steileren Hängen kannst du dabei tief gehen und die Beine in der Kurve langsam strecken. Für die erste Kurve, oder solange es ungewohnt ist, kannst du dich auch aufrichten.",
      ),
    ],
    drill: [
      t(
        "一段陡坡：落叶飘一趟，单个弯停住一趟，连着滑一趟。",
        "On one steep section: one run of falling leaf, one of single turns with stops, one linked.",
        "Auf einem steilen Stück: einmal fallendes Blatt, einmal Einzelkurven mit Stopp, einmal verbunden.",
      ),
      t(
        "碰小腿（单板教练 Malcolm Moore 的练习）：先在平地站着做，再到熟悉的缓坡，每次换刃碰一下，最后才上短短一段陡的。",
        "The leg tap, a drill by snowboard coach Malcolm Moore: first standing still on the flat, then on a gentle slope you know, one tap at every edge change, and only then on a short steep stretch.",
        "Das Antippen, eine Übung des Snowboardtrainers Malcolm Moore: erst im Stand auf ebenem Schnee, dann am vertrauten sanften Hang bei jedem Kantenwechsel, und erst danach auf einem kurzen steilen Stück.",
      ),
    ],
    pass: [
      t(
        "在更陡的一段上，每个弯结束时都能停住",
        "On the steeper section you can stop at the end of every turn",
        "Auf dem steileren Stück kannst du am Ende jeder Kurve anhalten",
      ),
    ],
    safety: [
      t(
        "不想滑下去的时候，后刃推坡下来一点也不丢人。",
        "If you don't fancy it, sideslipping down is always fine.",
        "Wenn du dich nicht traust, ist Seitrutschen immer in Ordnung.",
      ),
      t(
        "陡坡上摔了会一直滑。板先抬着，把身体转过来，让板在身体下方、横在坡上，再慢慢把山上那条刃压进雪里。",
        "On steep ground a fall keeps sliding. Keep the board up, swing round until it is below you and across the slope, then ease the uphill edge in.",
        "Am steilen Hang rutscht man nach dem Sturz weiter. Brett hoch, so drehen, dass es unter dir quer zum Hang liegt, dann die bergseitige Kante sanft einsetzen.",
      ),
      t(
        "碰小腿要等连着转弯稳了、随时停得住再练。选宽一点、下面会缓下来的坡；冰面、窄道、第一次上的陡坡都不练。每次出发前先看山上。",
        "Practise the leg tap only once your linked turns are steady and you can stop at any time. Choose a wide slope that eases off below; not ice, not a narrow run, not a steep slope that is new to you. Look uphill before every start.",
        "Das Antippen erst üben, wenn deine Kurvenfolge sicher ist und du jederzeit anhalten kannst. Nimm einen breiten Hang, der unten flacher wird; kein Eis, keine schmale Piste, keinen steilen Hang, den du noch nicht kennst. Vor jedem Start bergauf schauen.",
      ),
    ],
    src: ["CASI", "NZSIA-link", "DSLV-green", "moore-tap"],
  },
  {
    id: "snow",
    level: "next",
    title: t("冰面、软雪和新雪", "Ice, slush and fresh snow", "Eis, Sulz und Neuschnee"),
    lead: t(
      "同一个弯，在三种雪上滑起来不一样。先认出脚下是什么，再改一点点。",
      "The same turn feels different on three kinds of snow. Recognise what is under you, then change a little.",
      "Dieselbe Kurve fühlt sich auf drei Arten Schnee anders an. Erkenn, was unter dir liegt, dann pass dich etwas an.",
    ),
    parts: [
      {
        scene: "snow_ice",
        name: t("冰面", "Ice", "Eis"),
        steps: [
          {
            id: "see",
            name: t("早点看见它", "See it early", "Früh erkennen"),
            text: t(
              "前面那块发灰发亮的就是冰。先把速度降下来，别等踩上去再想办法。",
              "The grey, shiny patch ahead is ice. Slow down now, not once you are on it.",
              "Der graue, glänzende Fleck vor dir ist Eis. Jetzt langsamer werden, nicht erst darauf.",
            ),
          },
          {
            id: "quiet",
            name: t("安静地滑过去", "Go over it quietly", "Ruhig darüber"),
            text: t(
              "站低一点，身体别乱动，保持脚下原来那点刃，不加大，也别放平，这一下不转弯。板会横着飘一段，让它飘。",
              "Stay low and still: keep the slight edge angle you already have, no more and no flatter, and don't turn. The board may drift sideways a bit. Let it.",
              "Tief und ruhig bleiben: den leichten Kantwinkel halten, nicht mehr und nicht flacher, nicht drehen. Das Brett driftet vielleicht ein Stück seitlich. Lass es.",
            ),
          },
          {
            id: "grip",
            name: t("刃重新吃住", "The edge holds again", "Die Kante greift wieder"),
            text: t(
              "一过冰面，雪又变松，刃可能一下子咬住，所以膝盖保持弯着。这时再慢慢加刃。",
              "Past the patch the snow is loose again. Keep your knees soft: the edge can grab suddenly. Now add edge gently.",
              "Hinter dem Fleck ist der Schnee wieder locker. Knie locker lassen: Die Kante kann plötzlich greifen. Jetzt sanft mehr kanten.",
            ),
          },
          {
            id: "turn",
            name: t("在散雪上转弯", "Turn on the loose snow", "Auf lockerem Schnee drehen"),
            text: t(
              "弯留到有散雪的地方再转，通常在雪道两边。",
              "Save the turn for loose snow, often at the sides of the run.",
              "Die Kurve für lockeren Schnee aufheben, oft liegt er am Pistenrand.",
            ),
          },
        ],
        mistakes: [
          {
            id: "edge",
            name: t("在冰上猛立刃", "Hard edge on the ice", "Auf dem Eis hart aufkanten"),
            look: t(
              "一害怕就使劲勾脚尖，刃咬不住，板一下子滑脱，人坐到地上。",
              "Out of fear you pull the edge up hard. It cannot bite, the board shoots out and you sit down.",
              "Vor Schreck reißt du die Kante hoch. Sie greift nicht, das Brett rutscht weg und du sitzt.",
            ),
            fix: t(
              "在冰上保持姿势，什么都别加，过去了再刹。",
              "Do nothing on the ice. Brake after it.",
              "Auf dem Eis nichts tun. Erst danach bremsen.",
            ),
          },
        ],
      },
      {
        scene: "snow_slush",
        name: t("湿雪", "Slush", "Sulz"),
        steps: [
          {
            id: "bend",
            name: t("腿弯多一点", "Bend more", "Stärker beugen"),
            text: t(
              "湿雪又重又黏，板后面留下很宽的沟。膝盖弯得比平时多，给自己留缓冲。",
              "Wet snow is heavy and sticky, and the board leaves a wide trench. Bend your knees more than usual to have some give.",
              "Nasser Schnee ist schwer und klebrig, das Brett hinterlässt eine breite Furche. Knie stärker beugen als sonst, als Reserve.",
            ),
          },
          {
            id: "round",
            name: t("弯转圆，别急", "Round, not abrupt", "Rund, nicht abrupt"),
            text: t(
              "刃慢慢立，弯画大一点。急转，板会被雪挡住。",
              "Edge gradually and make the turn bigger. If you turn sharply, the snow stops the board.",
              "Allmählich kanten und die Kurve größer fahren. Drehst du abrupt, bremst der Schnee das Brett aus.",
            ),
          },
          {
            id: "bumps",
            name: t(
              "腿吃掉雪堆",
              "Let your legs take the bumps",
              "Buckel mit den Beinen schlucken",
            ),
            text: t(
              "碰到雪堆，膝盖收起来再伸开，头和髋保持一样高。",
              "At a heap, let your knees fold and stretch again. Head and hips stay level.",
              "Am Haufen die Knie beugen und wieder strecken. Kopf und Hüfte bleiben auf einer Höhe.",
            ),
          },
          {
            id: "speed",
            name: t("留住一点速度", "Keep a little speed", "Etwas Tempo behalten"),
            text: t(
              "湿雪一直在帮着刹车，太慢就会停住。",
              "Slush brakes you all the time. Go too slowly and you stop.",
              "Sulz bremst ständig. Fährst du zu langsam, bleibst du stehen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "slow",
            name: t("太慢又太急", "Too slow and too abrupt", "Zu langsam und zu abrupt"),
            look: t(
              "腿直着慢慢蹭，碰到雪堆板停了，人继续往前倒。",
              "You creep along on straight legs, a heap stops the board and you tip over it.",
              "Du schleichst mit gestreckten Beinen, ein Haufen stoppt das Brett und du kippst darüber.",
            ),
            fix: t(
              "膝盖弯下去，速度留够，碰到雪堆之前先把板头对准它。",
              "Bend your knees, keep enough speed, and point the nose at the heap before you reach it.",
              "Knie beugen, genug Tempo behalten und die Nose vor dem Haufen auf ihn ausrichten.",
            ),
          },
        ],
      },
      {
        scene: "snow_fresh",
        name: t("新雪", "Fresh snow", "Neuschnee"),
        steps: [
          {
            id: "sink",
            name: t("板会沉下去", "The board sinks", "Das Brett sinkt ein"),
            text: t(
              "雪没过板面，看不见刃。脚下是软的，这是正常的。",
              "Snow covers the board and you cannot see the edges. It feels soft underfoot, and that is normal.",
              "Der Schnee deckt das Brett zu, die Kanten siehst du nicht. Es fühlt sich weich an, das ist normal.",
            ),
          },
          {
            id: "even",
            name: t(
              "两脚平均，板头浮着",
              "Weight even, nose afloat",
              "Gleichmäßig belasten, Nose oben",
            ),
            text: t(
              "重量两脚各半，或者稍微靠后一点点，让板头浮在雪上。",
              "Half your weight on each foot, or a touch further back, so the nose stays on top.",
              "Gewicht auf beiden Füßen gleich oder eine Spur weiter hinten, damit die Nose oben bleibt.",
            ),
          },
          {
            id: "calm",
            name: t("动作放慢", "Move slowly", "Langsam bewegen"),
            text: t(
              "刃立得比平时少，转得慢，两只脚一起用力。",
              "Less edge than usual, slower turns, both feet working together.",
              "Weniger kanten als sonst, langsamer drehen, beide Füße arbeiten zusammen.",
            ),
          },
          {
            id: "speed",
            name: t("速度多一点", "A bit more speed", "Etwas mehr Tempo"),
            text: t(
              "新雪拖着板，速度比压过的雪道要多一些才转得动。",
              "Fresh snow drags. You need more speed than on groomed snow to turn at all.",
              "Neuschnee bremst. Zum Drehen brauchst du mehr Tempo als auf präpariertem Schnee.",
            ),
          },
        ],
        mistakes: [
          {
            id: "front",
            name: t("压在前脚上", "Weight on the front foot", "Gewicht auf dem vorderen Fuß"),
            look: t(
              "板头扎进雪里停住，人从前面翻过去。",
              "The nose dives and stops, and you go over the front.",
              "Die Nose taucht ein und stoppt, und du gehst vorn über.",
            ),
            fix: t(
              "髋回到板中间，后膝多弯一点。",
              "Bring your hips back to the middle and bend the rear knee more.",
              "Hüfte zurück in die Mitte, hinteres Knie stärker beugen.",
            ),
          },
        ],
      },
    ],
    points: [],
    blocks: [
      {
        title: t("认雪，改滑法", "Read the snow, adjust", "Schnee erkennen, anpassen"),
        rows: [
          {
            head: t("冰面", "Ice", "Eis"),
            body: t(
              "发亮、发灰，板底咔咔响。能躲就躲，在有散雪的地方转弯。动作小、慢，不猛立刃，提前很早就开始减速。",
              "Shiny or grey, and it rattles. Go round it if you can, and turn where loose snow has gathered. Small, smooth movements, no sudden edging, and slow down early.",
              "Glänzend oder grau, es rattert. Wenn möglich ausweichen und dort drehen, wo loser Schnee liegt. Kleine, ruhige Bewegungen, nicht ruckartig kanten, früh bremsen.",
            ),
          },
          {
            head: t("湿重的雪", "Slush", "Sulz"),
            body: t(
              "下午太阳晒过以后又湿又黏。腿更弯，速度稍微留一点，弯别太急。腿累得快，早点收工。",
              "Wet and sticky after an afternoon of sun. Bend more, keep a bit of speed, avoid abrupt turns. Legs tire quickly, so finish early.",
              "Nass und klebrig nach einem sonnigen Nachmittag. Stärker beugen, etwas Tempo behalten, keine abrupten Kurven. Die Beine ermüden schnell, früher aufhören.",
            ),
          },
          {
            head: t("雪堆和车辙", "Bumps and ruts", "Haufen und Spuren"),
            body: t(
              "膝盖放松，让腿上下动，头保持平稳。",
              "Loose knees: let your legs go up and down and keep your head level.",
              "Lockere Knie: Die Beine gehen auf und ab, der Kopf bleibt ruhig.",
            ),
          },
          {
            head: t("新雪", "Fresh snow", "Neuschnee"),
            body: t(
              "只在开放的雪道里玩。速度要比平时多一点，两脚更平均，重心稍微往后脚一点，动作慢。停在平的深雪里很难出来。",
              "Only on open, marked pistes. Keep a little more speed, weight even or a touch further back, slow movements. Avoid stopping in deep flat snow: it is hard to get out.",
              "Nur auf offenen, markierten Pisten. Etwas mehr Tempo, Gewicht gleichmäßig oder leicht weiter hinten, ruhige Bewegungen. Nicht in tiefem, flachem Schnee anhalten: Man kommt schwer wieder raus.",
            ),
          },
        ],
      },
    ],
    drill: [
      t(
        "每趟开始前先看一眼脚下：是硬的、湿的，还是新雪。再想这一趟的弯怎么转。",
        "Before every run look at what is under you: hard, wet or new. Then decide how to turn on it.",
        "Schau vor jeder Abfahrt, was unter dir liegt: hart, nass oder neu. Dann überleg, wie du darauf Kurven fährst.",
      ),
    ],
    pass: [
      t(
        "踩上冰面不慌，知道等过去再转弯",
        "You stay calm on ice and wait until you are past it to turn",
        "Auf Eis bleibst du ruhig und drehst erst danach",
      ),
    ],
    safety: [
      t(
        "雪道外的新雪再诱人也不去：那里有雪崩、树坑和看不见的石头。",
        "However tempting, don't ride the fresh snow beyond the piste: avalanches, tree wells and hidden rocks.",
        "So verlockend er ist: Lass den Neuschnee neben der Piste in Ruhe. Lawinen, Löcher an Bäumen, versteckte Steine.",
      ),
      t(
        "早上冻硬的道，下午可能变软，也可能反过来。每趟都重新看一眼。",
        "A run that is frozen in the morning may be soft by the afternoon, and the other way round. Look afresh every time.",
        "Was morgens gefroren ist, kann nachmittags weich sein, und umgekehrt. Schau jedes Mal neu hin.",
      ),
    ],
    src: ["NZSIA-snow", "SKUS"],
  },
  {
    id: "flats",
    level: "next",
    title: t("平路怎么不停下来", "Keeping going on the flats", "Über flache Stücke kommen"),
    lead: t(
      "在平路之前就把速度攒好，板直着走，微微压着一条刃。",
      "Gather speed before the flat, keep the board straight and stay lightly on one edge.",
      "Vor dem Flachstück Tempo aufbauen, das Brett gerade halten und leicht auf einer Kante bleiben.",
    ),
    parts: [
      {
        scene: "flats",
        steps: [
          {
            id: "plan",
            name: t("提前看好", "Plan ahead", "Vorausschauen"),
            text: t(
              "看到前面变平，最后一两个弯就别走得那么横，把速度带进去。",
              "When you see it flatten out, leave the last turn or two open and carry the speed in.",
              "Wird es vorn flach, die letzten ein, zwei Kurven offen lassen und das Tempo mitnehmen.",
            ),
          },
          {
            id: "toe",
            name: t("轻轻压着前刃", "Lightly on the toe edge", "Leicht auf der Zehenkante"),
            text: t(
              "只要几度，板头还是朝正前方。",
              "Just a few degrees, nose still straight ahead.",
              "Nur ein paar Grad, Nose weiter geradeaus.",
            ),
          },
          {
            id: "heel",
            name: t("慢慢换到后刃", "Roll slowly to the heel edge", "Langsam auf die Fersenkante"),
            text: t(
              "像摇椅一样慢慢换过去，中间别让板放平太久。",
              "Rock over like a chair, never staying long in between.",
              "Wie ein Schaukelstuhl hinüberwiegen, dazwischen nicht lange flach bleiben.",
            ),
          },
        ],
        mistakes: [
          {
            id: "sideways",
            name: t("平板横着漂", "Drifting sideways on a flat base", "Flach und seitlich treiben"),
            look: t(
              "快停了想扭一下板，板横过来又没立刃，走在前面的那条刃一咬，人就往前扑或往后拍。",
              "Nearly stopped, you twist the board sideways without any edge. Whichever edge is leading bites, and you go over forwards or backwards.",
              "Kurz vor dem Stehenbleiben drehst du das Brett quer, ohne zu kanten. Die vorauslaufende Kante greift, und du fällst nach vorn oder nach hinten.",
            ),
            fix: t(
              "平的地方只有两个选择：板直着走，或者停下来。",
              "On the flat there are two choices: straight, or stop.",
              "Im Flachen gibt es zwei Möglichkeiten: geradeaus oder anhalten.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "站矮一点、手收近一点，风阻小，走得远。",
        "Stay low with your arms in and you roll further.",
        "Klein machen und Arme anlegen, dann rollst du weiter.",
      ),
      t(
        "真停了，就松开后脚蹬着走，别坐在路中间。",
        "If you do stop, take the rear foot out and skate. Don't sit in the middle of the path.",
        "Wenn du doch stehst: hinteren Fuß lösen und rollen. Nicht mitten auf dem Weg sitzen.",
      ),
    ],
    drill: [
      t(
        "找一段很缓的连接道，前刃、后刃各数三下，来回换。",
        "On a gentle link run, count three on each edge and swap.",
        "Auf einem sanften Verbindungsweg auf jeder Kante bis drei zählen und wechseln.",
      ),
    ],
    pass: [
      t(
        "一段平路能一口气滑过去",
        "You cross a flat stretch in one go",
        "Du kommst in einem Zug über ein Flachstück",
      ),
    ],
    safety: [
      t(
        "连接道窄、人多、有人走路，超人之前先出声、留够空。",
        "Link paths are narrow and busy, with people on foot. Call out and leave space before you pass.",
        "Verbindungswege sind schmal und voll, auch mit Fußgängern. Vor dem Überholen rufen und Abstand halten.",
      ),
    ],
    src: ["CASI", "FIS", "selector-edge"],
  },
  {
    id: "switch",
    level: "next",
    title: t("反脚滑", "Riding switch", "Switch fahren"),
    lead: t(
      "换另一只脚在前，从推坡重新走一遍。慢一点，进步反而快。",
      "Put the other foot in front and go through the steps again, from the sideslip up. It feels slow and teaches you a lot.",
      "Der andere Fuß geht nach vorn, und du beginnst wieder beim Seitrutschen. Das fühlt sich langsam an und bringt viel.",
    ),
    parts: [
      {
        scene: "switch_link",
        steps: [
          {
            id: "rise",
            name: t("站高，放平", "Rise, go flat", "Hochkommen, flach stellen"),
            text: t(
              "现在{右|左}脚在前。重心移到{右|左}脚，头转向去的方向。",
              "Your {right|left} foot leads now. Move onto it and turn your head the way you travel.",
              "Jetzt führt der {rechte|linke} Fuß. Gewicht darauf und Kopf in Fahrtrichtung.",
            ),
          },
          {
            id: "toe",
            name: t("坐后刃转过去", "Turn onto the heel edge", "Auf die Fersenkante drehen"),
            text: t(
              "过了滚落线，{右|左}脚尖先勾，再坐下去。",
              "Past the fall line, {right|left} toes up first, then sit.",
              "Nach der Falllinie erst die {rechten|linken} Zehen hoch, dann hinsetzen.",
            ),
          },
          {
            id: "cross",
            name: t("横一小段，再起", "Cross a little, rise again", "Kurz queren, wieder hoch"),
            text: t(
              "不顺就多横一会儿，回到推坡也行。",
              "If it feels wrong, stay across longer or go back to a sideslip.",
              "Fühlt es sich falsch an, länger queren oder zurück ins Seitrutschen.",
            ),
          },
          {
            id: "heel",
            name: t("压前刃转回来", "Press back onto the toe edge", "Zurück auf die Zehenkante"),
            text: t(
              "{右|左}膝先压，髋跟着往前送。",
              "{Right|Left} knee first, hips follow.",
              "Erst das {rechte|linke} Knie, die Hüfte folgt.",
            ),
          },
        ],
        mistakes: [
          {
            id: "twist",
            name: t("用肩膀去拧", "Steering with the shoulders", "Mit den Schultern lenken"),
            look: t(
              "腿不会，就用上身硬带，重心又回到了原来那只前脚上。",
              "Your legs don't know the move, so the upper body takes over and the weight slips back to your usual front foot.",
              "Die Beine kennen die Bewegung nicht, also übernimmt der Oberkörper, und das Gewicht rutscht zurück auf den gewohnten vorderen Fuß.",
            ),
            fix: t(
              "回到落叶飘，只练往{右|左}脚那边飘，再加一个弯。",
              "Go back to the falling leaf toward your {right|left} foot, then add a single turn.",
              "Zurück zum fallenden Blatt zum {rechten|linken} Fuß, dann eine einzelne Kurve dazu.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "顺序和当初一样：反脚直滑、落叶飘、横穿、单个弯、连弯。",
        "Same order as at the start: straight glide, falling leaf, traverse, single turns, linked turns.",
        "Dieselbe Reihenfolge wie am Anfang: geradeaus, fallendes Blatt, queren, Einzelkurven, verbundene Kurven.",
      ),
      t(
        "八字脚的固定器角度，反脚会舒服很多。",
        "A duck stance makes switch much more comfortable.",
        "Mit einer Duck Stance fährt es sich Switch viel angenehmer.",
      ),
      t(
        "挑最不怕的那条坡练。",
        "Practise on the slope that scares you least.",
        "Üb auf dem Hang, vor dem du am wenigsten Respekt hast.",
      ),
    ],
    blocks: [
      {
        title: t(
          "两只脚轮着练，还是先定一只？",
          "Both feet in turn, or settle on one?",
          "Beide Füße im Wechsel oder erst einer?",
        ),
        rows: [
          {
            head: t("好处", "What you gain", "Was es bringt"),
            body: t(
              "两只脚都能带路，停下和躲人都更容易。德国滑雪教练协会的教材让初学者两边各滑一半，直到第一次真正转弯；有了顺脚以后，也建议两个方向接着练。",
              "Either foot can lead, so stopping and keeping clear get easier. The German instructors' manual has beginners ride half and half until their first real turns, and tells them to keep practising both ways once a favourite foot shows.",
              "Jeder Fuß kann führen, Anhalten und Ausweichen fallen leichter. Der DSLV-Lehrplan lässt Anfänger bis zu den ersten Kurven zu gleichen Teilen in beide Richtungen fahren und rät auch danach, wenn sich eine Schokoladenseite zeigt, beide zu üben.",
            ),
          },
          {
            head: t("代价", "What it costs", "Was es kostet"),
            body: t(
              "每只脚分到的时间只有一半，连弯会来得慢一些。弱的那边更容易反刃，盲区也换了边。",
              "Each foot gets half the time, so linked turns come later. The weaker side catches an edge more easily, and your blind side changes.",
              "Jeder Fuß bekommt nur die halbe Zeit, verbundene Kurven kommen später. Die schwächere Seite verkantet leichter, und der tote Winkel wechselt.",
            ),
          },
          {
            head: t("怎么分", "How to share it out", "Wie aufteilen"),
            body: t(
              "一趟只用一只脚带路，下一趟再换，别每个弯都换。学新动作、上更陡的坡、人多的时候，用更稳的那只。",
              "One foot leads for a whole run, then change; not every turn. For a new move, a steeper slope or a busy piste, take the steadier one.",
              "Eine ganze Abfahrt führt derselbe Fuß, dann wechseln, nicht bei jeder Kurve. Für neue Bewegungen, steilere Hänge und volle Pisten den sichereren nehmen.",
            ),
          },
          {
            head: t("固定器", "Bindings", "Bindung"),
            body: t(
              "两边角度一样（比如各朝外 12 度），往哪边滑都顺。等定了一只主脚、想练刻滑，再试更朝前的角度。",
              "Equal angles (say 12° outward each) suit both directions. Try angles that point further forward once you have a main foot and want to carve.",
              "Gleiche Winkel (etwa je 12° nach außen) passen für beide Richtungen. Weiter nach vorn gedrehte lohnen sich, wenn ein Fuß feststeht und du carven willst.",
            ),
          },
        ],
      },
    ],
    drill: [
      t(
        "两边都练的话，左脚带、右脚带各拍一段同样的弯，放在一起比。差的那边下次多滑一趟。",
        "Riding both ways? Film the same turns with each foot leading and compare. The weaker side gets one more run next time.",
        "Du übst beide Seiten? Filme dieselben Kurven mit jedem Fuß vorn und vergleiche. Die schwächere bekommt beim nächsten Mal eine Abfahrt mehr.",
      ),
      t(
        "每天第一趟和最后一趟之间，挑一趟全程反脚。",
        "Pick one easy run a day and ride all of it switch.",
        "Such dir jeden Tag eine leichte Abfahrt aus und fahr sie ganz Switch.",
      ),
    ],
    pass: [
      t(
        "反脚能连四个弯，也能随时停",
        "Four linked turns switch, and you can stop at any time",
        "Vier verbundene Kurven in Switch, und du kannst jederzeit anhalten",
      ),
    ],
    safety: [
      t(
        "反脚时又变回了新手，盲区也换了边。慢，多看。",
        "Riding switch, you are a beginner again and your blind side has moved. Go slowly and look more.",
        "In Switch bist du wieder Anfänger, und deine blinde Seite hat gewechselt. Langsam fahren, öfter schauen.",
      ),
    ],
    src: ["CASI", "DSLV-blue"],
  },
  {
    id: "carve",
    level: "next",
    title: t("第一次刻滑", "Your first carve", "Der erste geschnittene Schwung"),
    lead: t(
      "不搓雪（板不横着蹭），让板沿着自己的刃跑，身后只留下一条细线。",
      "Stop skidding: let the board run along its own edge and leave one thin line behind.",
      "Nicht mehr driften: Das Brett läuft auf seiner eigenen Kante und hinterlässt eine dünne Linie.",
    ),
    parts: [
      {
        scene: "carve",
        steps: [
          {
            id: "change",
            name: t("早换刃", "Change edges early", "Früh umkanten"),
            text: t(
              "有速度以后，在板还斜着的时候就把它滚到另一条刃上。前提是板顺着自己的长度走、一点不搓；还在搓雪，就照旧等过滚落线。",
              "With some speed, roll the board onto the other edge while it is still running across. Only if it runs cleanly along its length; if it is skidding, wait for the fall line as before.",
              "Mit etwas Tempo das Brett schon in der Schrägfahrt auf die andere Kante rollen. Nur wenn es sauber in Längsrichtung läuft; driftet es, wie bisher erst die Falllinie abwarten.",
            ),
          },
          {
            id: "tip",
            name: t("只倒，不拧", "Tip it, don't twist it", "Kippen, nicht drehen"),
            text: t(
              "用脚踝和膝盖把板越倒越立，板头指哪儿就去哪儿。",
              "Tilt the board more and more with ankles and knees, and go where the nose takes you.",
              "Mit Sprunggelenken und Knien immer mehr aufkanten und der Nose folgen.",
            ),
          },
          {
            id: "ride",
            name: t("让它带着转", "Let it take you round", "Dich herumziehen lassen"),
            text: t(
              "两脚一样重，安静地站着，板的弧度会自己画弯。",
              "Weight even, stay quiet: the shape of the board draws the turn.",
              "Gewicht gleichmäßig, ruhig stehen: Die Form des Bretts zieht die Kurve.",
            ),
          },
          {
            id: "heel",
            name: t("后刃也一样", "Same on the heel edge", "Genauso auf der Fersenkante"),
            text: t(
              "蹲低，胸口抬着，腿是软的，后刃就不抖。",
              "Low, chest up, soft legs, and the heel edge stops chattering.",
              "Tief, Brust hoch, weiche Beine, dann rattert die Fersenkante nicht.",
            ),
          },
        ],
        mistakes: [
          {
            id: "skid",
            name: t("还在搓雪", "Still skidding", "Immer noch driften"),
            look: t(
              "板尾甩出来，身后是一条宽宽的印子，不是一条线。",
              "The tail swings out and leaves a wide band instead of a line.",
              "Das Tail bricht aus und hinterlässt ein breites Band statt einer Linie.",
            ),
            fix: t(
              "不要用后脚推板尾。换更缓的坡，先只刻半个弯。",
              "Don't push the tail with your back foot. Take a gentler slope and carve half a turn first.",
              "Das Tail nicht mit dem hinteren Fuß schieben. Flacheren Hang nehmen und erst eine halbe Kurve schneiden.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "看身后的痕迹：一条细线是刻滑，一片宽印是搓雪。",
        "Check your track: a thin line is a carve, a wide band is a skid.",
        "Schau auf deine Spur: dünne Linie heißt geschnitten, breites Band heißt gedriftet.",
      ),
      t(
        "刻滑没法靠搓雪刹车，减速只能把弯继续转向山上，所以只在缓、宽、人少、刚压过的道上练。",
        "You cannot skid to brake in a carve; you slow down only by turning further uphill. So practise only on gentle, wide, quiet, freshly groomed runs.",
        "Beim Schneiden kannst du nicht driftend bremsen; langsamer wirst du nur, wenn du weiter bergauf drehst. Also nur auf flachen, breiten, leeren, frisch präparierten Pisten üben.",
      ),
      t(
        "先在横穿时刻一条直线，再刻 J 形，再连起来。",
        "Carve a traverse first, then a J shape, then link them.",
        "Erst eine Querfahrt schneiden, dann eine J-Form, dann verbinden.",
      ),
    ],
    drill: [
      t(
        "横穿：前刃一趟、后刃一趟，回头看是不是一条细线。",
        "One traverse on each edge, then look back: is it one thin line?",
        "Eine Querfahrt je Kante, dann zurückschauen: Ist es eine dünne Linie?",
      ),
      t(
        "再让板自己往山上拐到停，左右各五次。",
        "Then let the board curve uphill until it stops, five times each way.",
        "Dann das Brett bergauf auslaufen lassen, bis es steht, fünfmal je Seite.",
      ),
    ],
    pass: [
      t(
        "两边都能刻出一条干净的细线",
        "A clean thin line on both sides",
        "Auf beiden Seiten eine saubere, dünne Linie",
      ),
    ],
    safety: [
      t(
        "刻滑快、弯大，别人猜不到会往哪儿去。起步前等上面和下面都空了。",
        "Carving is fast and wide, and others cannot guess your line. Wait until the run is clear above and below.",
        "Beim Schneiden bist du schnell und brauchst Platz, andere erahnen deine Linie nicht. Warten, bis oben und unten frei ist.",
      ),
      t(
        "蓝道上的搓雪弯滑得很稳了，再来练这一课。",
        "Come to this lesson only when your skidded turns on blue are solid.",
        "Erst wenn deine gedrifteten Kurven auf Blau sicher sitzen.",
      ),
    ],
    src: ["CASI", "DSLV-blue"],
  },
];
