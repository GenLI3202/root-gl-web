import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const BOX_SIDE: SnowLesson = {
  id: "box-side",
  level: "park",
  title: t("箱子横呲", "Boardslide on a box", "Boardslide auf der Box"),
  lead: t(
    "直着上箱，腿把板转横，面朝山下滑过去，到头前再把板转直。英文叫 boardslide。",
    "Ride on straight, let the legs turn the board across, slide facing down the hill, and turn it straight again before the end.",
    "Gerade auf die Box, die Beine drehen das Brett quer, mit Blick ins Tal gleiten und es vor dem Ende wieder gerade drehen.",
  ),
  parts: [
    {
      scene: "box_side",
      steps: [
        {
          id: "on",
          name: t("直着上箱，胸口先打开", "On straight, chest already open", "Gerade hinauf, Brust schon offen"),
          text: t(
            "和直过一样对正、放平。上箱以前，胸口先往箱子的尽头转开一半，前手指着那边。",
            "Line up and stay flat, as for a 50-50. Before you reach the box, turn your chest halfway toward its far end and point your front hand there.",
            "Ausrichten und flach bleiben wie beim 50-50. Noch vor der Box die Brust halb zu ihrem Ende drehen, die vordere Hand zeigt dorthin.",
          ),
        },
        {
          id: "turn",
          name: t("上身不动，腿把板转横", "Quiet trunk, the legs turn the board", "Oberkörper ruhig, die Beine drehen das Brett"),
          text: t(
            "滑过箱子大约三分之一，两条腿把板头往背后那边转，板横过来，脸朝山下。胸口和前手还指着尽头。不用跳，板底一直贴着箱面。",
            "About a third of the way along, your legs turn the nose toward your heel side until the board lies across and you face down the hill. Chest and front hand still point to the end. No jump: the base stays on the box.",
            "Nach etwa einem Drittel drehen die Beine die Nose zur Fersenseite, bis das Brett quer liegt und du ins Tal schaust. Brust und vordere Hand zeigen weiter zum Ende. Kein Sprung: Der Belag bleibt auf der Box.",
          ),
        },
        {
          id: "stand",
          name: t("站在箱子正上方", "Stand right over the box", "Genau über der Box stehen"),
          text: t(
            "膝盖弯到脚尖上方，整个板底贴着箱面，两条刃都不用。人跟着箱子的坡度，略往山下靠。",
            "Bend your knees until they are over your toes. The whole base lies on the box, and neither edge is used. Lean a little down the hill, with the slope of the box.",
            "Die Knie beugen, bis sie über den Zehen stehen. Der ganze Belag liegt auf, keine Kante greift. Lehn dich mit der Neigung der Box leicht ins Tal.",
          ),
        },
        {
          id: "back",
          name: t("到头前转回来", "Turn back before the end", "Vor dem Ende zurückdrehen"),
          text: t(
            "离尽头还有差不多一个板长，就让腿把板转直。上身一直没动，所以一松劲，板自己就往回走。",
            "With about a board’s length left, let the legs turn the board straight. The trunk never turned, so as soon as you let go the board comes back by itself.",
            "Etwa eine Brettlänge vor dem Ende die Beine das Brett gerade drehen lassen. Der Oberkörper hat sich nie mitgedreht, also kommt das Brett fast von selbst zurück.",
          ),
        },
        {
          id: "land",
          name: t("直着落雪，屈膝", "Down straight, knees bend", "Gerade in den Schnee, Knie beugen"),
          text: t(
            "板头朝着山下离开箱子，膝盖弯下去接住那点落差。滑稳了再转弯。",
            "Leave the box with the nose pointing down the hill, and let your knees take up the small drop. Turn once you ride steadily.",
            "Mit der Nose talwärts von der Box fahren, die Knie fangen die kleine Stufe ab. Erst lenken, wenn du ruhig fährst.",
          ),
        },
      ],
      mistakes: [
        {
          id: "hill",
          name: t("坐沙发：往山上躲", "Taking a seat: leaning back up the hill", "Aufs Sofa: zum Berg hin ausweichen"),
          look: t(
            "板一横过来，心里一怕，上身就往山上靠。后刃跟着立起来，在塑料上咬不住，板往山下溜走，人往后坐倒。",
            "The board comes across, you take fright and lean up the hill. That sets the heel edge, which has no grip on plastic: the board shoots away down the box and you sit down behind it.",
            "Das Brett steht quer, du erschrickst und lehnst dich zum Berg. Damit stellt sich die Fersenkante auf, die auf Kunststoff nicht greift: Das Brett schießt talwärts weg, und du setzt dich dahinter.",
          ),
          fix: t(
            "膝盖往脚尖上方送，前手接着指尽头。人跟着板往下走，板底就贴平了。",
            "Bring your knees over your toes and keep pointing your front hand at the far end. When you go down the box with the board, the base lies flat.",
            "Die Knie über die Zehen bringen, die vordere Hand zeigt weiter zum Ende. Gehst du mit dem Brett talwärts mit, liegt der Belag flach.",
          ),
        },
        {
          id: "across",
          name: t("门板：没转回来", "The barn door: still across at the end", "Das Scheunentor: am Ende noch quer"),
          look: t(
            "到了尽头，板还横着。一落到雪上，靠山下的前刃先卡住，人往前扑。",
            "The box ends and the board is still across. As it drops onto the snow the toe edge, now on the downhill side, catches, and you go down forward.",
            "Die Box ist zu Ende, das Brett steht noch quer. Im Schnee verkantet die Zehenkante, die jetzt auf der Talseite ist, und du fällst nach vorn.",
          ),
          fix: t(
            "还剩一个板长就开始转，别等看见雪。总是来不及，就早一点转横，或者先回雪上练转过去、转回来。",
            "Start turning with a board’s length to go; do not wait for the snow. If you are always late, turn across earlier, or go back to turning across and back on the snow.",
            "Eine Brettlänge vor dem Ende anfangen, nicht erst beim Schnee. Bist du immer zu spät, dreh früher quer oder üb das Hin- und Zurückdrehen noch einmal im Schnee.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "上身朝前，腿横着，人就像一根拧着的橡皮筋。出箱前一松，腿带着板自己转直。肩膀要是跟着板一起转，这股劲就没了，板也回不来。",
      "With the trunk facing ahead and the legs across, you are a twisted rubber band. Let go before the end, and the legs bring the board straight. If the shoulders turn along with the board there is no twist left, and nothing to bring it back.",
      "Oberkörper nach vorn, Beine quer: Du bist ein verdrehtes Gummiband. Lässt du vor dem Ende los, drehen die Beine das Brett gerade. Drehen die Schultern mit, fehlt diese Spannung, und nichts holt das Brett zurück.",
    ),
    t(
      "横着的时候，两条刃都会出事：立了后刃，板往山下溜，人往后坐；压了前刃，前刃卡住，人往前扑。所以两条都不用，整个板底贴着。",
      "Across the box either edge means trouble. On the heel edge the board slips away downhill and you sit down; on the toe edge it catches and you fall forward. So use neither: the whole base lies on the box.",
      "Quer auf der Box macht jede Kante Ärger. Auf der Fersenkante rutscht das Brett talwärts weg, und du setzt dich; auf der Zehenkante verkantest du und fällst nach vorn. Also keine von beiden: Der ganze Belag liegt auf.",
    ),
    t(
      "常听说“怕就坐低一点”。蹲低没错，可屁股往山上一坐，后刃就立起来了。要低的是膝盖，往脚尖上方弯。",
      "People say “if you are scared, sit lower”. Low is right, but if your seat goes up the hill the heel edge comes on. It is the knees that go down, forward over the toes.",
      "Oft heißt es: Wenn du Angst hast, setz dich tiefer. Tief ist richtig, aber geht der Hintern zum Berg, stellt sich die Fersenkante auf. Tief gehen die Knie, nach vorn über die Zehen.",
    ),
    t(
      "这一种叫 backside boardslide（内转横呲）。backside 说的是箱子：从侧面上箱时，箱子在背后。滑的时候面朝山下，看得见路，所以先学它。另一种 frontside 面朝山上，往山上躲就会往前扑，放到以后。",
      "This one is called a backside boardslide. “Backside” is about the box: when you come from the side, it is behind your back. While sliding you face down the hill and see where you are going, so it comes first. In the other one, frontside, you face up the hill, and shying away from the slope throws you forward; leave it for later.",
      "Dieser heißt Backside Boardslide. „Backside“ meint die Box: Fährst du seitlich an, liegt sie in deinem Rücken. Beim Gleiten schaust du ins Tal und siehst den Weg, darum kommt er zuerst. Beim anderen, Frontside, schaust du zum Berg, und wer dorthin ausweicht, fällt nach vorn; der kommt später.",
    ),
  ],
  drill: [
    t(
      "先在最缓的绿道上画一条线，直着滑过去。到线上，上身不动，腿把板转横，用后刃轻轻刮一下雪，过了线再转直。十次。雪上横着一定要留一点后刃，板底全平会卡刃；到了箱子上才是全平。",
      "First draw a line on the gentlest green and ride straight at it. At the line, keep the trunk still, let the legs turn the board across, brush the snow lightly with the heel edge, and turn straight again behind it. Ten times. On snow you need that touch of heel edge, for a flat board would catch; only on the box is it quite flat.",
      "Zuerst auf der flachsten Piste eine Linie ziehen und gerade darauf zufahren. An der Linie bleibt der Oberkörper ruhig, die Beine drehen das Brett quer, die Fersenkante streift den Schnee, dahinter wieder gerade. Zehnmal. Im Schnee brauchst du diesen Hauch Fersenkante, ein flaches Brett würde verkanten; ganz flach ist es nur auf der Box.",
    ),
    t(
      "穿着板在平地站好，选一个远处的点，前手和胸口朝着它。两腿转到板横着，停五秒，记住腰里拧着的感觉，再松开。",
      "Stand on the flat with your board on and choose a point far off. Keep your front hand and chest on it while your legs turn the board across. Hold for five seconds, remember the twist in your waist, and let go.",
      "Mit angeschnalltem Brett im Flachen stehen und einen fernen Punkt wählen. Vordere Hand und Brust bleiben dort, die Beine drehen das Brett quer. Fünf Sekunden halten, die Spannung in der Taille merken, loslassen.",
    ),
    t(
      "上箱先直过两趟，把速度和起滑点找准。第三趟再转横。转晚了就不转了，直着滑下去。",
      "On the box, do two 50-50s first to settle your speed and starting point. Turn across on the third. If you are late, leave it and ride off straight.",
      "Auf der Box zuerst zwei 50-50, bis Tempo und Startpunkt stimmen. Beim dritten Mal quer drehen. Bist du zu spät dran, lass es und fahr gerade hinunter.",
    ),
    t(
      "熟了以后动作放小：从远处看，只有腿在转，头和手几乎没动。",
      "Later make it smaller: from a distance only the legs seem to turn, while head and hands hardly move.",
      "Später wird es kleiner: Von weitem drehen sich nur die Beine, Kopf und Hände bewegen sich kaum.",
    ),
  ],
  pass: [
    t(
      "在雪上连着五次转横再转直，前手没有离开前方那个点",
      "On the snow, five times across and straight again, with the front hand always on the same point ahead",
      "Im Schnee fünfmal hintereinander quer und wieder gerade, die vordere Hand immer auf demselben Punkt",
    ),
    t(
      "在箱子上三趟都横着滑过去，到头前转直，直着落雪",
      "On the box, three slides across, each turned straight before the end and landed straight",
      "Auf der Box dreimal quer geglitten, jedes Mal vor dem Ende gerade gedreht und gerade gelandet",
    ),
  ],
  safety: [
    t(
      "还用那个最低最宽、能直接滑上去的箱子。铁杆、要跳上去的、带弯或往下折的箱子都不做。",
      "Stay with the lowest, widest box, one you can ride straight onto. No rails, nothing you have to jump onto, no boxes that curve or drop away.",
      "Bleib bei der niedrigsten, breitesten Box, auf die du direkt fahren kannst. Keine Rails, nichts zum Aufspringen, keine Boxen mit Kurve oder Knick.",
    ),
    t(
      "头盔、护腕、护臀都戴。往后坐倒时收下巴，手握拳收在胸前，别往后撑；往前扑时，膝盖和前臂着地，手也握拳。",
      "Wear a helmet, wrist guards and padded shorts. Going down backward, tuck your chin and keep your fists at your chest; do not reach back. Going down forward, land on knees and forearms, fists closed.",
      "Helm, Handgelenkschützer und Hüftschutz tragen. Nach hinten: Kinn zur Brust, Fäuste vor den Körper, nicht nach hinten abstützen. Nach vorn: auf Knien und Unterarmen landen, Fäuste zu.",
    ),
    t(
      "前一个人离开出口再下。摔在箱子上，马上挪到旁边，别坐在那里。",
      "Wait until the rider before you has left the run-out. If you fall on the box, move off to the side at once; do not stay sitting there.",
      "Warte, bis die Person vor dir den Auslauf verlassen hat. Fällst du auf der Box, sofort zur Seite und nicht dort sitzen bleiben.",
    ),
  ],
  src: ["CASI", "CASI-park", "WS-boardslide", "SA-boardslide", "domi-boardslide"],
};

export const BOX_SIDE_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "steer",
    works: { scene: "box_side", beat: "stand" },
    text: t(
      "板一横过来就想往山上躲，后刃一立，板就溜走。上身朝着尽头，只让腿去转，板底才贴得平。",
      "Lean uphill and the board slips away. Face the far end and turn only your legs: then it lies flat.",
      "Weichst du zum Berg aus, schießt das Brett weg. Schau zum Ende, nur die Beine drehen: Es liegt flach.",
    ),
    told: [
      t("板一横过来就怕，往山上躲", "Across the box, you lean back uphill", "Quer auf der Box weichst du zum Berg aus"),
      t("后刃一立，板溜走，人坐倒", "Heel edge on: the board is gone, you sit", "Fersenkante: Brett weg, du sitzt"),
      t("前手指尽头，腿把板转横", "Front hand to the end, legs turn the board", "Vordere Hand zum Ende, die Beine drehen"),
      t("板底全贴着，略往山下靠", "Base flat, leaning a little downhill", "Belag flach, leicht talwärts gelehnt"),
      t("到头前转直，屈膝落雪", "Turn straight before the end, knees soft", "Vor dem Ende gerade drehen, Knie weich"),
    ],
    sure: t("三趟都在到头前转直，直着落雪。", "Three times you turn straight and ride off straight.", "Dreimal drehst du rechtzeitig und fährst gerade ab."),
    helps: t("急着减速，还有以后的杆和各种花式", "quick speed checks, and later rails and other tricks", "schnelles Abbremsen, später Rails und andere Tricks"),
    when: t(
      "直过很稳、反脚滑得走、在雪上能把板转横再转回来以后。还用那个低而宽的箱子。上身不动、只有腿转的本事，在窄路上快速减速也用得上。",
      "Once your 50-50 is steady, you can ride switch, and on snow you can turn the board across and back. Stay with the low, wide box. Turning the legs under a quiet trunk also gives you a quick speed check on a narrow track.",
      "Sobald dein 50-50 ruhig ist, du switch fahren kannst und im Schnee das Brett quer und zurück drehst. Bleib bei der niedrigen, breiten Box. Die Beine unter einem ruhigen Oberkörper zu drehen hilft auch, auf einem schmalen Weg schnell Tempo herauszunehmen.",
    ),
    after: {
      lesson: "box",
      text: t(
        "直过教的是放平、别刹车。这一课板横着也要放平，还多一件事：到头前转回来。",
        "The 50-50 taught you to stay flat and not to brake. Now the board stays flat lying across, and there is one thing more: bringing it back before the end.",
        "Beim 50-50 hast du gelernt, flach zu bleiben und nicht zu bremsen. Jetzt bleibt das Brett auch quer flach, und eins kommt dazu: es vor dem Ende zurückzudrehen.",
      ),
    },
    care: t("先在雪上练熟转横再转直，再上箱", "First learn across and back on the snow, then the box", "Erst quer und zurück im Schnee üben, dann auf die Box"),
  },
  captions: {
    box_side: {
      steps: {
        on: t("直着上箱，前手先指着尽头。", "On straight, your front hand pointing at the far end.", "Gerade hinauf, die vordere Hand zeigt schon zum Ende."),
        turn: t("上身不动，腿把板头往脚跟那边转。", "Upper body still; the legs turn the nose heelside.", "Oberkörper ruhig, Beine drehen die Nose zur Fersenseite."),
        stand: t("面朝山下，板底全贴着箱面。", "Facing downhill, the whole base on the box.", "Blick ins Tal, der ganze Belag liegt auf."),
        back: t("还剩一个板长，就把板转直。", "A board’s length to go: turn it straight.", "Noch eine Brettlänge: gerade drehen."),
        land: t("板头朝山下落雪，膝盖弯。", "Nose downhill onto the snow, and the knees bend.", "Nose talwärts in den Schnee, die Knie beugen sich."),
      },
      slips: {
        hill: [
          t("往山上躲，后刃一立，板溜走。", "Leaning uphill sets the heel edge: the board is gone.", "Zum Berg gelehnt greift die Fersenkante nicht: Brett weg."),
          t("膝盖往脚尖上方送，前手指尽头。", "Knees over the toes, front hand to the far end.", "Knie über die Zehen, vordere Hand zum Ende."),
        ],
        across: [
          t("横着落雪，前刃卡住，往前扑。", "Landing across, the toe edge catches: down you go.", "Quer gelandet, die Zehenkante verkantet: nach vorn."),
          t("到头以前，腿先把板转直。", "Before the end, the legs turn the board straight.", "Vor dem Ende drehen die Beine das Brett gerade."),
        ],
      },
    },
  },
};

export const BOX_SIDE_REFS: Record<string, SnowRef> = {
  "WS-boardslide": {
    text: "Wintersportschule. Snowboard: Frontside- & Backside-Boardslide.",
    url: "https://www.wintersportschule.de/fileadmin/user_upload/Programme/2_Snowboard/PDFs/Snowboard_-_Koenner_15_Frontside-___Backsideboardslide.pdf",
  },
  "SA-boardslide": {
    text: "Snowboard Addiction. How to backside boardslide on a snowboard.",
    url: "https://snowboardaddiction.com/blogs/training-education/how-to-backside-boardslide-on-a-snowboard",
  },
  "domi-boardslide": {
    text: "domisports. Snowboarden: Boardslide (Box).",
    url: "https://domisports.de/training/guide/snowboarden-skill-boardslide-box",
  },
};
