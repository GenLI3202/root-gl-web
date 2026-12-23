import { t } from "./text";
import type { ClimbLesson } from "./types";

export const BALANCE_LESSONS: ClimbLesson[] = [
  {
    id: "balance-door",
    level: "balance",
    title: t("开门和旗", "Barn door and flagging", "Offene Tür und Flaggen"),
    ask: t("为什么手一伸出去，人像门一样甩开？", "Why do I swing open like a door when I reach?", "Warum klappe ich beim Greifen auf wie eine Tür?"),
    lead: t(
      "抓着的手和踩着的脚连成门轴，重心在轴旁边，人就会转；把空着的腿伸到轴的另一边，压住它。",
      "The hand and foot that hold make a hinge. With your weight to one side of it, you turn. Stretch the free leg to the other side to hold the door shut.",
      "Die haltende Hand und der stehende Fuß bilden eine Achse. Liegt dein Schwerpunkt daneben, klappst du auf. Das freie Bein auf der anderen Seite hält die Tür zu.",
    ),
    parts: [
      {
        scene: "door",
        steps: [
          { id: "axis", name: t("看门轴", "See the hinge", "Die Achse sehen"), text: t("右手和右脚连成一条线，这就是门轴。重心在它左边。", "Right hand to right foot: that line is the hinge. Your weight is to the left of it.", "Rechte Hand und rechter Fuß: Diese Linie ist die Achse. Der Schwerpunkt liegt links davon.") },
          { id: "swing", name: t("门开了", "The door opens", "Die Tür geht auf"), text: t("左手一松，身体绕着这条线转出去。", "Let go with the left and your body turns out round that line.", "Löst du die linke Hand, dreht sich der Körper um diese Linie nach außen.") },
          { id: "flag", name: t("插旗", "Flag", "Flaggen"), text: t("左腿从右腿后面伸到右边，鞋尖点墙。重心回到轴下面。", "Pass the left leg behind the right one and touch the wall on the right. Your balance is back under the hinge.", "Das linke Bein hinter dem rechten nach rechts strecken, Spitze an die Wand. Der Schwerpunkt liegt wieder unter der Achse.") },
          { id: "reach", name: t("再伸手", "Now reach", "Jetzt greifen"), text: t("左手伸出去，身体不转了。", "Reach with the left hand. Nothing turns.", "Greif mit links. Nichts dreht sich.") },
          { id: "side", name: t("另一种：侧面配重", "Side flag: leg out", "Die andere Art: Bein zur Seite"), text: t("右手抓点、左脚踩点，向左够时，把右腿向右伸直，保持平衡。", "With your right hand and left foot on holds, reach left and extend your right leg to the right for balance.", "Hältst du dich mit rechts und stehst auf dem linken Fuß, streck beim Greifen nach links das rechte Bein nach rechts aus.") },
        ],
        mistakes: [
          { id: "limp", name: t("空腿耷拉着", "A leg that just dangles", "Das freie Bein hängt nur"), look: t("腿没伸出去，重心几乎没动，门照样开。", "The leg stays in, your weight hardly moves, and the door still opens.", "Das Bein bleibt nah, der Schwerpunkt wandert kaum, die Tür geht trotzdem auf."), fix: t("腿伸直、伸远。", "Stretch it long and far.", "Lang und weit strecken.") },
          { id: "wrongway", name: t("旗伸错了边", "Flagging to the wrong side", "Auf die falsche Seite geflaggt"), look: t("腿伸到门要开的那一边，转得更快。", "The leg goes out on the side the door opens to, and you turn faster.", "Das Bein geht auf die Seite, zu der die Tür aufgeht, und du drehst dich noch schneller."), fix: t("先想门往哪边开，腿去另一边。", "First think which way the door opens. The leg goes to the other side.", "Überleg erst, wohin die Tür aufgeht. Das Bein geht auf die andere Seite.") },
          { name: t("靠胳膊硬拉住", "Holding on with your arm", "Mit dem Arm dagegenhalten"), look: t("能拉住一下，胳膊很快没力。", "It works for a moment, then the arm gives out.", "Das geht kurz, dann ist der Arm leer."), fix: t("先摆腿，再伸手。", "Leg first, then reach.", "Erst das Bein, dann greifen.") },
        ],
      },
    ],
    points: [
      t("转不转，看重心偏出门轴多远。偏出为零就不转。{model}", "What counts is how far your weight is to the side of the hinge. At zero nothing turns. {model}", "Es zählt, wie weit der Schwerpunkt neben der Achse liegt. Bei null dreht sich nichts. {model}"),
      t("一条腿约占体重的两成。{study} 这条腿的重心挪 50 厘米，全身重心约挪 10 厘米。{model}", "One leg accounts for about a fifth of your body weight. {study} Move that leg’s centre of mass 50 cm and your whole body’s centre of mass shifts about 10 cm. {model}", "Ein Bein macht etwa ein Fünftel deines Körpergewichts aus. {study} Verschiebst du den Schwerpunkt dieses Beins um 50 cm, wandert dein Körperschwerpunkt um etwa 10 cm. {model}"),
    ],
    drill: [
      t("在直壁上挑简单的线，每条至少插一次旗。", "Pick easy climbs on a vertical wall and flag at least once on each.", "Such dir leichte Boulder an der Senkrechten und flagge bei jedem mindestens einmal."),
      t("在大点上只用同一侧的手和脚，练摆腿止转。{practice}", "On big holds use only the hand and foot of one side, and stop the turn with your leg. {practice}", "An großen Griffen nur Hand und Fuß einer Seite nutzen und die Drehung mit dem Bein stoppen. {practice}"),
    ],
    pass: [t("伸手的时候，身体不转。", "You reach and your body does not turn.", "Du greifst, und der Körper dreht sich nicht.")],
    safety: [t("甩开以后常常侧着掉，落区要留宽一点。", "People who swing open often fall sideways. Keep a wide landing zone.", "Wer aufklappt, fällt oft seitlich. Achte darauf, dass auch seitlich viel Platz frei ist.")],
    src: ["sac-technik", "chalkandcrag-de", "climbing-flag", "crux-flag", "de-leva-1996"],
  },
  {
    id: "balance-turn",
    level: "balance",
    title: t("侧身和折膝", "Turn in and drop knee", "Eindrehen und Ägypter"),
    ask: t(
      "正面差一点够不着，还能多够一点吗？",
      "Facing the wall I am just short. Can I get a bit further?",
      "Frontal fehlt ein kleines Stück. Komme ich noch weiter?",
    ),
    lead: t(
      "伸手那一侧的胯和肩转向墙，够得更高，抓点的手臂还能直着。",
      "Turn the hip and shoulder of your reaching side into the wall: you get higher, and the holding arm can stay straight.",
      "Dreh Hüfte und Schulter der greifenden Seite zur Wand: Du kommst höher, und der haltende Arm kann lang bleiben.",
    ),
    parts: [
      {
        scene: "turnin",
        steps: [
          {
            id: "front",
            name: t("正面", "Front on", "Frontal"),
            text: t(
              "正面站着伸手，指尖还差一点。",
              "Reach while facing the wall: your fingertips fall just short.",
              "Greif frontal zur Wand: Den Fingerspitzen fehlt ein Stück.",
            ),
          },
          {
            id: "edge",
            name: t("用鞋外侧", "Outside edge", "Außenrist"),
            text: t(
              "右脚换成鞋的外侧踩点，也就是小趾那一边。",
              "Switch to the outside edge of your right shoe, the little-toe side.",
              "Steh mit dem rechten Fuß jetzt auf dem Außenrist, also auf der Seite beim kleinen Zeh.",
            ),
          },
          {
            id: "turn",
            name: t("转胯", "Turn in", "Eindrehen"),
            text: t(
              "右胯和右肩转向墙，左臂保持直。",
              "Turn your right hip and shoulder into the wall and keep the left arm straight.",
              "Dreh rechte Hüfte und Schulter zur Wand, der linke Arm bleibt lang.",
            ),
          },
          {
            id: "reach",
            name: t("向上伸", "Reach", "Greifen"),
            text: t(
              "腿蹬起来，右手向上。",
              "Push with your legs and send the right hand up.",
              "Drück dich aus den Beinen hoch, die rechte Hand geht nach oben.",
            ),
          },
          {
            id: "knee",
            name: t("折膝", "Drop knee", "Ägypter"),
            text: t(
              "另一招：两脚撑在两个点上，右膝向内、往下压，右胯更贴墙。",
              "Another way: push the feet apart on two holds and drop the right knee inward and down. The right hip comes closer still.",
              "Eine andere Art: Stell die Füße weit auseinander auf zwei Tritte und dreh das rechte Knie nach innen unten. Die rechte Hüfte kommt noch näher ran.",
            ),
          },
          {
            id: "out",
            name: t("转回来", "Turn back", "Zurückdrehen"),
            text: t(
              "抓稳以后，慢慢转回正面。",
              "Once the hold is secure, turn back to face the wall, slowly.",
              "Sitzt der Griff, dreh dich langsam zurück.",
            ),
          },
        ],
        mistakes: [
          {
            id: "shoulders",
            name: t("只扭肩", "Shoulders only", "Nur die Schultern"),
            look: t(
              "肩转了，胯没转，还是够不着。",
              "The shoulders turn but the hips do not, and you are still short.",
              "Die Schultern drehen sich, die Hüfte nicht, und es reicht immer noch nicht.",
            ),
            fix: t("让胯骨碰到墙。", "Touch the wall with your hip bone.", "Bring den Hüftknochen an die Wand."),
          },
          {
            id: "wrongside",
            name: t("转错了边", "Turning the wrong way", "Falsch herum gedreht"),
            look: t(
              "伸手那一侧反而离墙更远。",
              "Your reaching side ends up further from the wall.",
              "Die greifende Seite ist am Ende weiter von der Wand weg.",
            ),
            fix: t(
              "伸哪只手，哪边的胯进墙。",
              "Whichever hand reaches, that hip goes to the wall.",
              "Die Hüfte auf der Seite der Greifhand geht zur Wand.",
            ),
          },
          {
            name: t("膝盖猛压", "Forcing the knee", "Das Knie mit Gewalt drücken"),
            look: t(
              "一下子压下去，压到膝盖疼。",
              "Driven down hard, the knee starts to hurt.",
              "Mit Schwung nach unten gedrückt, tut das Knie weh.",
            ),
            fix: t(
              "慢慢压，两脚的高低差小一点。",
              "Go slowly, and choose footholds closer in height.",
              "Langsam absenken und Tritte nehmen, die in der Höhe näher beieinander liegen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "按臂长 65 厘米算：伸手那侧的肩从离墙 30 厘米靠到 10 厘米，往上能够的高度从 58 变成 64 厘米。{model}",
        "With a 65 cm arm: bring the reaching shoulder from 30 cm to 10 cm off the wall and your upward reach grows from 58 to 64 cm. {model}",
        "Bei 65 cm Armlänge: Rückt die greifende Schulter von 30 auf 10 cm an die Wand, wächst die Reichweite nach oben von 58 auf 64 cm. {model}",
      ),
      t(
        "侧身时抓点的手臂能保持直，胳膊省力。{practice}",
        "Turned in, the holding arm can stay straight, which saves it. {practice}",
        "Eingedreht kann der haltende Arm lang bleiben, das schont ihn. {practice}",
      ),
    ],
    drill: [
      t(
        "在直壁或微仰的容易线上，每次伸手前先侧身。",
        "On easy vertical or slightly overhanging problems, turn in before every reach.",
        "Dreh auf leichten senkrechten oder leicht überhängenden Bouldern vor jedem Greifen ein.",
      ),
      t(
        "折膝先在低处的大脚点上找感觉。",
        "Try the drop knee first low down on big footholds.",
        "Probier den Ägypter erst weit unten auf großen Tritten.",
      ),
    ],
    pass: [
      t(
        "同一步，侧身比正面少弯臂。",
        "On the same move, you bend your arm less turned in than front on.",
        "Beim selben Zug beugst du den Arm eingedreht weniger als frontal.",
      ),
    ],
    safety: [
      t(
        "折膝时膝盖是扭着受力的。一组 77 例急性攀岩膝伤里，16.9% 发生在折膝时。{study}",
        "A drop knee loads the knee while it is twisted. Of 77 acute climbing knee injuries, 16.9% happened in a drop knee. {study}",
        "Beim Ägypter wird das Knie verdreht belastet. Von 77 akuten Knieverletzungen beim Klettern passierten 16,9 % dabei. {study}",
      ),
      t("膝盖疼，就退出来。", "If the knee hurts, come out of it.", "Tut das Knie weh, geh aus der Position heraus."),
    ],
    src: ["dav-schein", "outdoor-weite", "de-wiki", "lutter-2020", "sac-technik", "chalkandcrag-de"],
  },
  {
    id: "balance-high",
    level: "balance",
    title: t("高脚", "High steps", "Hoch antreten"),
    ask: t(
      "脚点高到腰，怎么上得去？",
      "The foothold is as high as my waist. How do I get up on it?",
      "Der Tritt ist auf Hüfthöhe. Wie komme ich da hoch?",
    ),
    lead: t(
      "膝盖朝外打开，胯先挪到那只脚上方，再蹬起来。",
      "Turn your knee out, bring your hips over that foot first, then stand up.",
      "Dreh das Knie nach außen, bring die Hüfte zuerst über den Fuß und steh dann auf.",
    ),
    parts: [
      {
        scene: "high",
        steps: [
          {
            id: "prep",
            name: t("先垫一步", "Set up", "Vorbereiten"),
            text: t(
              "手臂直着，先把支撑脚踩高一点。",
              "Arms straight, step the standing foot up a little first.",
              "Arme lang, setz zuerst den Standfuß etwas höher.",
            ),
          },
          {
            id: "lift",
            name: t("开胯上脚", "Foot up", "Fuß hoch"),
            text: t(
              "打开胯，鞋尖放到高点上，膝盖朝外。",
              "Open your hip and put your toe on the high hold, knee pointing out.",
              "Öffne die Hüfte, setz die Spitze auf den hohen Tritt, Knie nach außen.",
            ),
          },
          {
            id: "rock",
            name: t("压过去", "Rock over", "Rüberschieben"),
            text: t(
              "胯朝这只脚的方向压过去。",
              "Push your hips across toward that foot.",
              "Schieb die Hüfte zu diesem Fuß hinüber.",
            ),
          },
          {
            id: "over",
            name: t("到脚上方", "Over the foot", "Über dem Fuß"),
            text: t(
              "胯到了脚上方，另一只脚就能离点了。",
              "With your hips over the foot, the other one can leave its hold.",
              "Ist die Hüfte über dem Fuß, kann der andere seinen Tritt verlassen.",
            ),
          },
          {
            id: "stand",
            name: t("单腿站起", "Stand up", "Aufstehen"),
            text: t(
              "一条腿蹬起来，手只是扶着。",
              "Stand up on one leg, hands only steadying you.",
              "Steh auf einem Bein auf, die Hände halten nur das Gleichgewicht.",
            ),
          },
          {
            id: "reach",
            name: t("最后伸手", "Now reach", "Jetzt greifen"),
            text: t(
              "站起来了，最后才伸手。",
              "Once you are up, and only then, reach.",
              "Erst wenn du oben bist, greifst du.",
            ),
          },
        ],
        mistakes: [
          {
            id: "knee",
            name: t("膝盖顶墙", "Knee into the wall", "Knie gegen die Wand"),
            look: t(
              "膝盖朝前，把自己推离墙。",
              "With the knee pointing ahead, you push yourself off the wall.",
              "Zeigt das Knie nach vorn, drückst du dich selbst von der Wand weg.",
            ),
            fix: t("膝盖先朝外开。", "Turn the knee out first.", "Erst das Knie nach außen drehen."),
          },
          {
            id: "haul",
            name: t("胯没过脚就拽", "Pulling too soon", "Zu früh ziehen"),
            look: t(
              "胯还在脚外面，只能靠手硬拽。",
              "Your hips are still beside the foot, so your arms have to haul.",
              "Die Hüfte ist noch neben dem Fuß, also müssen die Arme reißen.",
            ),
            fix: t(
              "等另一只脚变轻了再起。",
              "Wait until the other foot feels light.",
              "Warte, bis der andere Fuß leicht wird.",
            ),
          },
          {
            name: t("抬脚时蹭墙", "Foot catching on the wall", "Fuß bleibt an der Wand hängen"),
            look: t(
              "脚在墙上刮着，抬不上去。",
              "The foot drags on the wall and will not come up.",
              "Der Fuß schleift an der Wand und kommt nicht hoch.",
            ),
            fix: t(
              "胯往反方向让一让。",
              "Move your hips a little to the other side.",
              "Schieb die Hüfte etwas zur anderen Seite.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "膝盖朝外开得越大，胯越能靠墙：开 0°、60°、80° 时，胯离墙约 42、21、7 厘米。{model}",
        "The more the knee turns out, the closer your hips get: at 0°, 60° and 80° they are about 42, 21 and 7 cm off the wall. {model}",
        "Je weiter das Knie nach außen zeigt, desto näher kommt die Hüfte: bei 0°, 60° und 80° ist sie etwa 42, 21 und 7 cm von der Wand weg. {model}",
      ),
      t(
        "手往里拉的力也跟着变小：约 18、9、3 公斤。{model}",
        "The pull on your hands drops with it: about 18, 9 and 3 kg. {model}",
        "Damit sinkt auch der Zug an den Händen: etwa 18, 9 und 3 kg. {model}",
      ),
      t(
        "这是按 70 公斤、大腿长 42 厘米、手脚高差 1.6 米算的简化几何。{model}",
        "This is simplified geometry for 70 kg, a 42 cm thigh and 1.6 m between hands and feet. {model}",
        "Das ist vereinfachte Geometrie für 70 kg, 42 cm Oberschenkel und 1,6 m Höhe zwischen Händen und Füßen. {model}",
      ),
    ],
    drill: [
      t(
        "在直壁低处找齐腰高的大脚点，左右各上 5 次。{practice}",
        "Low on a vertical wall, find big footholds at waist height and step up 5 times on each side. {practice}",
        "Such dir tief an der senkrechten Wand große Tritte auf Hüfthöhe und steig je Seite 5-mal auf. {practice}",
      ),
    ],
    pass: [
      t(
        "手几乎不用力，就能站起来。",
        "You can stand up with hardly any effort from your hands.",
        "Du kommst hoch, fast ohne mit den Händen zu ziehen.",
      ),
    ],
    safety: [
      t(
        "高脚要从深蹲单腿起身，膝盖受力大。一组 77 例急性攀岩膝伤里，高脚占 20.8%。{study}",
        "Standing up on one leg from a deep squat loads the knee heavily. High steps made up 20.8% of 77 acute climbing knee injuries. {study}",
        "Einbeinig aus der tiefen Hocke aufzustehen belastet das Knie stark. Von 77 akuten Knieverletzungen beim Klettern entfielen 20,8 % auf hohes Antreten. {study}",
      ),
      t(
        "先把胯活动开再做。膝盖疼就停。",
        "Warm your hips up first. Stop if a knee hurts.",
        "Wärm vorher die Hüfte auf. Bei Knieschmerz aufhören.",
      ),
    ],
    strength: ["ROCK_LEGS"],
    src: ["outdoor-weite", "lutter-2020", "de-leva-1996", "climbing-topout"],
  },
];
