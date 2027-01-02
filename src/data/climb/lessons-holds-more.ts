import type { ClimbRef } from "./refs";
import { t } from "./text";
import type { ClimbLesson } from "./types";

const doi = (id: string): string => `https://doi.org/${id}`;

/** In this order, as the tree has them: holds-pockets, holds-match, holds-cross */
export const HOLDS_MORE_LESSONS: ClimbLesson[] = [
  {
    id: "holds-pockets",
    level: "holds-more",
    title: t("指洞", "Pockets", "Fingerlöcher"),
    ask: t(
      "洞里塞不下四根手指，用哪几根？",
      "The hole will not take all four fingers. Which ones go in?",
      "Ins Loch passen nicht alle vier Finger. Welche nehme ich?",
    ),
    lead: t(
      "能塞三根就塞三根；只够两根，用中指和无名指。外面的手指松着，别攥成拳。",
      "Three if they fit; if only two do, the middle and ring finger. Keep the ones outside loose, not balled into a fist.",
      "Drei, wenn sie passen; sonst Mittel- und Ringfinger. Die anderen bleiben locker und ballen sich nicht zur Faust.",
    ),
    parts: [
      {
        scene: "pockets",
        steps: [
          {
            id: "three",
            name: t("先找大洞", "A big one first", "Erst ein großes"),
            text: t(
              "先挑大而深的洞，食指、中指、无名指一起塞到底。",
              "Pick a big, deep pocket first. Index, middle and ring finger go in as far as they will.",
              "Nimm zuerst ein großes, tiefes Loch. Zeige-, Mittel- und Ringfinger so weit hinein, wie es geht.",
            ),
          },
          {
            id: "two",
            name: t("只够两根", "Room for two", "Platz für zwei"),
            text: t(
              "用中指和无名指。手指长短不同，有人食指加中指更顺。{practice}",
              "Use the middle and ring finger. Hands differ: for some, index and middle fit better. {practice}",
              "Nimm Mittel- und Ringfinger. Hände sind verschieden: Manchen liegen Zeige- und Mittelfinger besser. {practice}",
            ),
          },
          {
            id: "level",
            name: t("看外面的手指", "Check the others", "Die anderen Finger"),
            text: t(
              "靠手掌的那一节跟洞里的手指对齐，指尖放松，别碰掌心。",
              "The segment nearest your palm lines up with the fingers inside. Keep the fingertips relaxed and off your palm.",
              "Das Grundglied liegt auf einer Höhe mit den Fingern im Loch. Die Kuppen bleiben locker und berühren die Handfläche nicht.",
            ),
          },
          {
            id: "line",
            name: t("顺着洞拉", "Pull in line", "In Zugrichtung"),
            text: t(
              "身体沉到洞的正下方，手臂伸直，手腕别拧。",
              "Sink until you hang right below the pocket, arm long, and do not twist your wrist.",
              "Sink, bis du genau unter dem Loch hängst, der Arm ist lang. Verdreh das Handgelenk nicht.",
            ),
          },
          {
            id: "easy",
            name: t("脚多出力", "Let the feet work", "Die Füße helfen"),
            text: t(
              "换到更好的脚点站起来，手指上的力马上变小。",
              "Step onto a better foothold and stand up: the load on your fingers drops at once.",
              "Steig auf einen besseren Tritt und steh auf: Sofort lastet weniger auf den Fingern.",
            ),
          },
        ],
        mistakes: [
          {
            id: "fist",
            name: t("外面的手指攥成拳", "Balling the others up", "Die anderen zur Faust"),
            look: t(
              "觉得更有劲，掌心里的小肌肉却被两头扯着。",
              "It feels stronger, but it pulls a small muscle in your palm two ways at once.",
              "Es fühlt sich stärker an, zieht aber an einem kleinen Muskel in der Handfläche in zwei Richtungen.",
            ),
            fix: t(
              "放松洞外的手指，跟洞里的对齐。",
              "Relax the fingers outside and line them up with the ones inside.",
              "Lass die äußeren Finger locker und bring sie auf eine Höhe mit denen im Loch.",
            ),
          },
          {
            id: "twist",
            name: t("手在洞里拧着", "Twisting in the pocket", "Im Loch verdreht"),
            look: t(
              "身体甩到一边，手指别在洞沿上，关节侧面的韧带吃力。",
              "You swing to one side, the fingers jam against the rim, and the ligaments beside the joints take it.",
              "Du pendelst zur Seite, die Finger verkanten am Rand, und die Seitenbänder der Gelenke müssen es halten.",
            ),
            fix: t(
              "先让身体回到洞的正下方，再顺着洞口拉。",
              "Bring your body back below the pocket, then pull in line with it.",
              "Bring erst den Körper wieder unter das Loch, dann zieh in seine Richtung.",
            ),
          },
          {
            id: "mono",
            name: t("一根手指硬拉", "Pulling on one finger", "An einem Finger"),
            look: t(
              "全部力气都落在一根手指上。",
              "Everything hangs on one finger.",
              "Alles hängt an einem Finger.",
            ),
            fix: t(
              "绕开它，换能进两三根手指的洞。",
              "Skip it and use a pocket that takes two or three.",
              "Lass es aus und nimm ein Loch für zwei oder drei Finger.",
            ),
          },
          {
            name: t("改过头：绷得笔直", "Overdone: dead straight", "Übertrieben: ganz steif"),
            look: t(
              "外面的手指绷得太直，整只手都僵了。",
              "The fingers outside are held dead straight, and the whole hand goes stiff.",
              "Die äußeren Finger sind durchgestreckt, und die ganze Hand wird steif.",
            ),
            fix: t(
              "靠手掌的那一节对齐就够，指尖照样松。",
              "It is enough that the segment nearest the palm lines up; the tips stay loose.",
              "Es genügt, wenn das Grundglied auf einer Höhe liegt, die Kuppen bleiben locker.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "这几根手指的肌腱都连着前臂里的同一块肌肉。洞里的伸着，外面的攥着，肌腱就往两头走，夹在中间的小肌肉（蚓状肌）跟着被扯。{study}",
        "The tendons of these fingers run to one muscle in the forearm. With some fingers long in the pocket and the others curled, the tendons slide apart and strain the small muscle between them, the lumbrical. {study}",
        "Die Sehnen dieser Finger gehören zu einem Muskel im Unterarm. Sind einige Finger lang im Loch und die anderen eingerollt, laufen die Sehnen auseinander und zerren am kleinen Muskel dazwischen, dem Lumbrikalis. {study}",
      ),
      t(
        "医生记录过 60 例这块肌肉的拉伤，都出在一根手指单独使大力的时候：无名指 44 例，中指 16 例。伤者多是水平很高的攀岩者，不开刀都好了。{study}",
        "Doctors recorded 60 strains of this muscle, all from one finger pulling hard on its own: the ring finger in 44, the middle finger in 16. Most were very good climbers, and all healed without surgery. {study}",
        "Ärzte haben 60 Zerrungen dieses Muskels erfasst, alle beim harten Zug an einem einzelnen Finger: 44-mal der Ringfinger, 16-mal der Mittelfinger. Die meisten kletterten sehr stark, alle heilten ohne Operation. {study}",
      ),
      t(
        "旁边的手指攥紧，单独一根最多能多出约一半的力，所以一使劲很容易就攥上了。{study}",
        "With its neighbours clenched, a single finger can pull up to about half as hard again. That is what makes it tempting. {study}",
        "Sind die Nachbarn geballt, zieht ein einzelner Finger bis zu etwa der Hälfte stärker. Das macht es verlockend. {study}",
      ),
      t(
        "松开外面的手指，道理说得通，物理治疗师也这么教。能不能少受伤，还没有实验证明。{practice}",
        "Keeping the others loose makes sense, and physiotherapists teach it. No study has yet shown whether it reduces injuries. {practice}",
        "Die anderen locker zu lassen leuchtet ein, und Physiotherapeuten lehren es so. Ob es Verletzungen vorbeugt, ist bisher nicht belegt. {practice}",
      ),
    ],
    drill: [
      t(
        "站在地上，拉一个大而深的洞，脚不离地。先看外面的手指，对齐了再慢慢加力。{practice}",
        "Stand on the ground and pull on a big, deep pocket without lifting your feet. Check the fingers outside first, then load slowly. {practice}",
        "Stell dich auf den Boden und zieh an einem großen, tiefen Loch, die Füße bleiben unten. Schau erst auf die äußeren Finger, dann belaste langsam. {practice}",
      ),
      t(
        "再爬有大洞的容易线，每个洞都先试三根手指。",
        "Then climb easy problems with big pockets, and try three fingers in every one.",
        "Klettere dann leichte Boulder mit großen Löchern und probier es überall zuerst mit drei Fingern.",
      ),
    ],
    pass: [
      t(
        "抓着三指洞换脚，外面的手指一直没碰到掌心。",
        "Holding a three-finger pocket, you move your feet and the fingers outside stay clear of your palm.",
        "Du setzt am Dreifingerloch die Füße um, und die äußeren Finger berühren nie die Handfläche.",
      ),
    ],
    safety: [
      t(
        "掌心突然刺痛，或者“啪”一声：马上松手，今天不爬了，去看医生。",
        "A sudden sting in the palm, or a pop: let go, stop for the day and see a doctor.",
        "Sticht es plötzlich in der Handfläche oder knallt es: loslassen, für heute aufhören und zum Arzt.",
      ),
      t(
        "刚开始爬的人先不碰两指洞和单指洞。{advice}",
        "New climbers should leave two-finger and one-finger pockets alone. {advice}",
        "Wer neu klettert, lässt Zwei- und Einfingerlöcher erst einmal aus. {advice}",
      ),
      t(
        "还在长个子的青少年，手指受伤多半伤在生长板上。{study} 指洞也别硬拉。{advice}",
        "In climbers who are still growing, most finger injuries hit the growth plate. {study} Do not pull hard on pockets either. {advice}",
        "Bei Jugendlichen im Wachstum treffen Fingerverletzungen meist die Wachstumsfuge. {study} Auch an Löchern nicht hart ziehen. {advice}",
      ),
    ],
    src: [
      "schweizer-2003",
      "lutter-2018",
      "schweizer-2012",
      "schoffl-2008",
      "schoffl-2026",
      "naturfreunde-greifen",
      "ukc-holds-2",
      "hooper-pockets",
    ],
  },
  {
    id: "holds-match",
    level: "holds-more",
    title: t("合手换手", "Matching", "Matchen"),
    ask: t(
      "右手占着点，下一步又得用右手，怎么办？",
      "My right hand is on the hold and the next move needs the right hand again. Now what?",
      "Die rechte Hand hält, und für den nächsten Griff brauche ich wieder die rechte. Was nun?",
    ),
    lead: t(
      "左手并到同一个点上，抓稳了，右手再走。所以右手一开始就要给它留位置。",
      "Leave room on the left. Bring the left hand onto the same hold, and go on with the right once the left has you.",
      "Lass links Platz. Hol die linke Hand an denselben Griff, und sobald sie dich hält, greift die rechte weiter.",
    ),
    parts: [
      {
        scene: "match",
        steps: [
          {
            id: "room",
            name: t("留位置", "Leave room", "Platz lassen"),
            text: t(
              "伸手之前就想好靠哪边。右手抓右半边，左边空出来。",
              "Decide which side before you reach. The right hand takes the right half and leaves the left half free.",
              "Entscheide vor dem Greifen, welche Seite. Die rechte Hand nimmt die rechte Hälfte und lässt die linke frei.",
            ),
          },
          {
            id: "feet",
            name: t("脚先跟过来", "Feet first", "Erst die Füße"),
            text: t(
              "脚往右挪，胯到点的正下方。",
              "Move your feet to the right until your hips are below the hold.",
              "Setz die Füße nach rechts, bis die Hüfte unter dem Griff ist.",
            ),
          },
          {
            id: "join",
            name: t("并上来", "Match", "Dazugreifen"),
            text: t(
              "左手抓空着的那一半，两只手都抓稳。",
              "The left hand takes the free half. Both hands hold.",
              "Die linke Hand nimmt die freie Hälfte. Beide Hände halten.",
            ),
          },
          {
            id: "go",
            name: t("右手再走", "Then go", "Dann weiter"),
            text: t(
              "重量交给左手，右手松开，去够下一个点。",
              "Give your weight to the left hand, then let go with the right and reach for the next hold.",
              "Verlagere das Gewicht auf die linke Hand. Lass rechts los und greif weiter.",
            ),
          },
          {
            id: "peel",
            name: t("小点一根根换", "Finger by finger", "Finger für Finger"),
            text: t(
              "放不下两只手，右手让开一根手指，左手就补上一根。",
              "If two hands will not fit, the right hand lifts one finger and the left puts one in its place, until you have swapped.",
              "Passen zwei Hände nicht, hebt rechts ein Finger ab und links rückt einer nach, bis getauscht ist.",
            ),
          },
        ],
        mistakes: [
          {
            id: "greedy",
            name: t("一把抓在正中", "Grabbing the middle", "Mitten draufgegriffen"),
            look: t(
              "最好的地方占满了，左手只搭得上两根手指。",
              "The best part is taken, and only two fingers of the left hand fit on.",
              "Der beste Platz ist belegt, von der linken Hand passen nur zwei Finger.",
            ),
            fix: t(
              "伸手之前先想：另一只手放哪儿。",
              "Before you reach, ask where the other hand will go.",
              "Frag dich vor dem Greifen: Wo kommt die andere Hand hin?",
            ),
          },
          {
            id: "swing",
            name: t("脚没跟过来就换", "Swapping before the feet", "Getauscht ohne die Füße"),
            look: t(
              "左手一离开原来的点，身体就甩开了。",
              "The moment the left hand leaves its old hold, you swing off.",
              "Kaum löst sich die linke Hand vom alten Griff, pendelst du weg.",
            ),
            fix: t(
              "先挪脚，胯到点的下面，再换手。",
              "Move your feet first. Swap when your hips are below the hold.",
              "Erst die Füße setzen. Tausch, wenn die Hüfte unter dem Griff ist.",
            ),
          },
          {
            id: "edge",
            name: t("让过头", "Leaving too much room", "Zu viel Platz gelassen"),
            look: t(
              "右手自己只剩两根手指挂在边上，先滑的是它。",
              "The right hand is left with two fingers on the end of the hold, and it slips first.",
              "Der rechten Hand bleiben zwei Finger am Rand, und sie rutscht zuerst ab.",
            ),
            fix: t(
              "右手四根手指先抓稳，剩下的地方再让出来。",
              "Get all four fingers on first, then leave what is left over.",
              "Erst alle vier Finger auf den Griff, dann den Rest frei lassen.",
            ),
          },
          {
            name: t("每个点都合手", "Matching every hold", "Jeden Griff doppeln"),
            look: t(
              "每合一次手都多花时间，动作也断了。",
              "Each match costs time and breaks up your movement.",
              "Jedes Matchen kostet Zeit und unterbricht die Bewegung.",
            ),
            fix: t(
              "空着的手够得到下一个点，就直接去。",
              "If the free hand can reach the next hold, just go.",
              "Erreicht die freie Hand den nächsten Griff, greif direkt hin.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "怎么换，看点有多大。放得下就并着抓；放不下就一根根换；再小，就趁身体最轻的那一下两只手对调。{practice}",
        "How you swap depends on the size of the hold: side by side if there is room, finger by finger if not, and on the smallest ones a quick switch at the moment you weigh least. {practice}",
        "Wie du tauschst, hängt von der Größe ab: nebeneinander, wenn Platz ist, sonst Finger für Finger, und an ganz kleinen Griffen ein schneller Wechsel im leichtesten Moment. {practice}",
      ),
      t(
        "一根根换的时候先换哪根，教练说法不一。试试从另一只手靠过来的那一侧开始。{practice}",
        "Coaches differ on which finger should make way first. Try starting on the side the new hand comes from. {practice}",
        "Welcher Finger zuerst Platz macht, da sind sich Trainer nicht einig. Probier es von der Seite her, von der die neue Hand kommt. {practice}",
      ),
      t(
        "实在没地方，把原来的手改成捏，旁边往往就空出来了。{practice}",
        "No room at all? Change the first hand to a pinch, and a gap often opens beside it. {practice}",
        "Gar kein Platz? Greif mit der ersten Hand um zur Zange, daneben wird oft etwas frei. {practice}",
      ),
      t(
        "两只手抓同一个点，攀岩的人叫合手，国内的训练大纲里写作“并手”。",
        "Two hands on one hold: climbers call it matching.",
        "Zwei Hände an einem Griff: Das heißt Matchen, manche sagen auch Doppeln.",
      ),
    ],
    drill: [
      t(
        "低处找一排大把手，脚踩稳不动，只练换手：左手并上来，右手走。{practice}",
        "Find a row of jugs low down. Keep your feet still and practise only the swap: left hand on, right hand off. {practice}",
        "Such dir unten eine Reihe Henkel. Lass die Füße stehen und üb nur das Tauschen: linke Hand dazu, rechte weg. {practice}",
      ),
      t(
        "再爬 5 条容易线，每次伸手前先说出靠哪一边抓。",
        "Then climb 5 easy problems and say which side you will take before every reach.",
        "Klettere dann 5 leichte Boulder und sag vor jedem Griff, welche Seite du nimmst.",
      ),
    ],
    pass: [
      t(
        "第一只手抓上去就不用再挪，另一只手直接放得下。",
        "The first hand never has to shuffle: the other one simply fits beside it.",
        "Die erste Hand muss nicht nachrücken, die andere passt direkt daneben.",
      ),
    ],
    safety: [
      t(
        "在小边上换手，手指受力很集中。先在大点上练熟，手指一疼就停。",
        "Swapping on small edges puts a lot on few fingers. Learn it on big holds, and stop if a finger hurts.",
        "An kleinen Leisten lastet beim Tauschen viel auf wenigen Fingern. Üb an großen Griffen, und hör auf, wenn ein Finger wehtut.",
      ),
    ],
    src: ["ukc-holds-3", "naturfreunde-greifen", "china-youth-2023", "momentum-match", "madsen-moves"],
  },
  {
    id: "holds-cross",
    level: "holds-more",
    title: t("交叉手", "Cross-through", "Überkreuzen"),
    ask: t(
      "下一个点在左手的左边，空着的却是右手，怎么办？",
      "The next hold is out past my left hand, but the free hand is the right one. What now?",
      "Der nächste Griff liegt links außen, frei ist aber die rechte Hand. Was nun?",
    ),
    lead: t(
      "脚先走，右胯贴墙，右手从左胳膊上面伸过去；接着左手从下面抽出来。",
      "Feet first, right hip to the wall, and the right hand goes over the left arm; then the left comes out from below.",
      "Erst die Füße, dann die rechte Hüfte an die Wand, und die rechte Hand geht über den linken Arm; danach kommt die linke unten heraus.",
    ),
    parts: [
      {
        scene: "cross",
        steps: [
          {
            id: "see",
            name: t("看清楚", "Look ahead", "Vorausschauen"),
            text: t(
              "左手的点太小，放不下两只手，下一个点又在更左边。",
              "The hold in your left hand is too small to match, and the next one is further left.",
              "Der Griff in der linken Hand ist zu klein zum Matchen, der nächste liegt weiter links.",
            ),
          },
          {
            id: "foot",
            name: t("脚先过去", "Step through", "Fuß voraus"),
            text: t(
              "右脚迈到左边的点上，用鞋的外侧踩，也就是小趾那边。",
              "Step your right foot across to the left and stand on the outside edge of the shoe, the little-toe side.",
              "Setz den rechten Fuß nach links hinüber und steh auf dem Außenrist, der Seite beim kleinen Zeh.",
            ),
          },
          {
            id: "hip",
            name: t("右胯贴墙", "Hip to the wall", "Hüfte an die Wand"),
            text: t(
              "胸口转向左边，右胯碰到墙。",
              "Turn your chest to the left until your right hip touches the wall.",
              "Dreh die Brust nach links, bis die rechte Hüfte die Wand berührt.",
            ),
          },
          {
            id: "over",
            name: t("从上面过去", "Over the top", "Oben hinüber"),
            text: t(
              "右手从左胳膊上面伸过去，抓稳。左胳膊一直伸直。",
              "Reach over your left arm with the right hand and take the hold. The left arm stays long.",
              "Greif mit der rechten Hand über den linken Arm und nimm den Griff. Der linke Arm bleibt lang.",
            ),
          },
          {
            id: "out",
            name: t("抽出来", "Unwind", "Auflösen"),
            text: t(
              "左手从右胳膊下面抽出来，去下一个点，胯跟着转回来。",
              "Bring the left hand out from under the right arm and on to the next hold. Your hips turn back with it.",
              "Zieh die linke Hand unter dem rechten Arm heraus und greif weiter. Die Hüfte dreht mit zurück.",
            ),
          },
          {
            id: "under",
            name: t("点低就走下面", "Low hold: go under", "Tiefer Griff: unten durch"),
            text: t(
              "下一个点偏低，右手就从左胳膊下面穿过去。",
              "If the next hold is lower, pass your right hand under the left arm.",
              "Liegt der nächste Griff tiefer, geht die rechte Hand unter dem linken Arm durch.",
            ),
          },
        ],
        mistakes: [
          {
            id: "square",
            name: t("胯正对着墙硬伸", "Reaching with square hips", "Frontal hinübergreifen"),
            look: t(
              "手差一截够不着，人还往外转。",
              "You fall short of the hold and start to swing open.",
              "Es fehlt ein Stück, und der Körper klappt auf.",
            ),
            fix: t(
              "先转胯，让右胯碰到墙，再伸手。",
              "Turn first. Reach once your right hip touches the wall.",
              "Erst eindrehen. Greif, wenn die rechte Hüfte die Wand berührt.",
            ),
          },
          {
            id: "stuck",
            name: t("绞住了", "Tied in a knot", "Verknotet"),
            look: t(
              "脚还在原地，两只胳膊绞在一起，哪只都松不开。",
              "Your feet stayed behind, your arms are crossed, and neither hand can let go.",
              "Die Füße sind stehen geblieben, die Arme sind verschränkt, und keine Hand kann los.",
            ),
            fix: t(
              "伸手之前先想好怎么解开，脚先跟过去。",
              "Know how you will unwind before you reach, and move your feet over first.",
              "Überleg vor dem Greifen, wie du die Arme wieder entkreuzt, und setz zuerst die Füße nach.",
            ),
          },
          {
            id: "twist",
            name: t("转过头", "Turning too far", "Zu weit gedreht"),
            look: t(
              "背都对着墙了，眼睛看不见点，手也使不上劲。",
              "Your back is almost to the wall: you cannot see the hold or pull on it.",
              "Der Rücken zeigt fast zur Wand: Du siehst den Griff nicht und kannst nicht ziehen.",
            ),
            fix: t(
              "胯碰到墙就停，不用再转。",
              "Stop when the hip touches the wall.",
              "Hör auf, sobald die Hüfte die Wand berührt.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "先看那个点放不放得下两只手。放得下，合手更简单；放不下，才交叉。{practice}",
        "First see whether two hands fit on the hold. If they do, matching is simpler; if not, cross. {practice}",
        "Schau zuerst, ob zwei Hände auf den Griff passen. Wenn ja, ist Matchen einfacher; wenn nicht, überkreuz. {practice}",
      ),
      t(
        "胯转向墙，伸手那边的肩也跟着靠近墙，能多够一截。和“侧身”那一课是同一个道理。",
        "With the hip at the wall, the reaching shoulder comes closer too and you get further. It is the same idea as turning in.",
        "Mit der Hüfte an der Wand kommt auch die greifende Schulter näher, und du reichst weiter. Es ist dieselbe Idee wie beim Eindrehen.",
      ),
      t(
        "从上面过，一般够得更远；从下面穿，身体更贴墙。点好、离得远，就走上面；点不好抓、脚点又低，就走下面。两种都试一遍。{practice}",
        "Over usually reaches further; under keeps you closer to the wall. Go over to a good, distant hold, and under when the holds are poor and your feet are low. Try both. {practice}",
        "Oben hinüber reicht meist weiter, unten durch bleibst du näher an der Wand. Oben zu einem guten, fernen Griff, unten bei schlechten Griffen und tiefen Tritten. Probier beides. {practice}",
      ),
      t(
        "斜板上不一定要转身。身体贴近墙，把两边肩膀收窄，胳膊也过得去。{practice}",
        "On a slab you need not turn. Stay close to the wall and draw your shoulders in, and the arm gets past. {practice}",
        "Auf der Platte musst du nicht eindrehen. Bleib nah an der Wand und mach die Schultern schmal, dann kommt der Arm vorbei. {practice}",
      ),
    ],
    drill: [
      t(
        "低处大把手上横着爬，规定自己不许合手。往左 3 趟，往右 3 趟。{practice}",
        "Traverse low down on jugs and do not let yourself match: 3 times to the left, 3 times to the right. {practice}",
        "Quere unten an Henkeln und verbiete dir das Matchen: 3-mal nach links, 3-mal nach rechts. {practice}",
      ),
    ],
    pass: [
      t(
        "手伸过去的时候，右胯碰着墙，左胳膊还是直的。",
        "As you reach across, your right hip touches the wall and your left arm is still long.",
        "Beim Hinübergreifen berührt die rechte Hüfte die Wand, und der linke Arm ist noch lang.",
      ),
    ],
    safety: [
      t(
        "两只胳膊交叉着掉下来，不好调整姿势。先在离垫子近的地方练。",
        "If you come off with your arms crossed, it is hard to sort yourself out. Practise close to the mat.",
        "Fällst du mit gekreuzten Armen, kannst du dich schlecht ausrichten. Üb nah an der Matte.",
      ),
    ],
    src: ["momentum-cross", "climbing-drop-knee", "climbing-outside-edge", "hooper-cross", "dav-technik", "naturfreunde-greifen"],
  },
];

/** What these lessons cite and no lesson before them does */
export const HOLDS_MORE_REFS: Record<string, ClimbRef> = {
  "schweizer-2003": {
    text: "Schweizer A. Lumbrical tears in rock climbers. J Hand Surg Br. 2003;28(2):187-189.",
    url: doi("10.1016/S0266-7681(02)00250-4"),
  },
  "lutter-2018": {
    text: "Lutter C, Schweizer A, Schöffl V, Römer F, Bayer T. Lumbrical muscle tear: clinical presentation, imaging findings and outcome. J Hand Surg Eur. 2018;43(7):767-775.",
    url: doi("10.1177/1753193418765716"),
  },
  "schoffl-2008": {
    text: "Schöffl V. Handverletzungen beim Klettern. Dtsch Z Sportmed. 2008;59(4).",
    url: "https://www.germanjournalsportsmedicine.com/fileadmin/content/archiv2008/heft04/Beitrag%252520Sch%2525F6ffl.pdf",
  },
  "naturfreunde-greifen": {
    text: "Naturfreunde Österreich. Greifen.",
    url: "https://akademie.naturfreunde.at/unterlagen/uebungsleiter-sportklettern-indoor/klettertechnik/greifen/",
  },
  "ukc-holds-2": {
    text: "Gresham N. Handholds and Grip Technique, Part 2. UKClimbing. 2019.",
    url: "https://www.ukclimbing.com/articles/skills/handholds_and_grip_technique_-_part_2-11935",
  },
  "ukc-holds-3": {
    text: "Gresham N. Handholds and Grip Technique, Part 3. UKClimbing. 2019.",
    url: "https://www.ukclimbing.com/articles/skills/series/neil_gresham_technique_and_training/handholds_and_grip_technique_-_part_3-12008",
  },
  "hooper-pockets": {
    text: "Hooper J. What No One Tells You About Climbing On Pockets. Hooper's Beta. 2021.",
    url: "https://www.hoopersbeta.com/library/how-to-climb-on-pockets-without-getting-injured",
  },
  "china-youth-2023": {
    text: "国家体育总局登山运动管理中心. 青少年攀岩教学训练大纲（试行）. 2023.",
    url: "https://www.sport.gov.cn/dszx/n5416/c25896975/part/25897125.pdf",
  },
  "momentum-match": {
    text: "Momentum Climbing Youth Programs. Hand Match.",
    url: "https://youthprograms.momentumclimbing.com/hand-match/",
  },
  "madsen-moves": {
    text: "Madsen T. Moves Library. Climbing Technique.",
    url: "https://moves.climbingtechnique.com/",
  },
  "momentum-cross": {
    text: "Momentum Climbing Youth Programs. Crossing Hands & Feet.",
    url: "https://youthprograms.momentumclimbing.com/crossing-hands-feet/",
  },
  "climbing-drop-knee": {
    text: "Gresham N. The Trick To Pulling Harder Isn't Actually To Pull Harder. Climbing. 2022.",
    url: "https://www.climbing.com/skills/drop-knee-climbing-technique",
  },
  "climbing-outside-edge": {
    text: "Gresham N. Master Outside Edging And Succeed On Steep Climbs. Climbing. 2022.",
    url: "https://www.climbing.com/skills/outside-edge-steep-climb-technique-how-to/",
  },
  "hooper-cross": {
    text: "Hooper J. Why Do Some Climbers Struggle with Crossovers? Hooper's Beta. 2026.",
    url: "https://www.hoopersbeta.com/library/why-do-some-climbers-struggle-with-crossovers",
  },
};
