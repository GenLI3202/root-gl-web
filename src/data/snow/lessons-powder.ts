import type { SnowRef } from "./refs";
import { t } from "./text";
import type { SnowLesson } from "./types";

/** In this order, as the tree has them: side-powder, trees, avalanche, rescue, guide */
export const POWDER_LESSONS: SnowLesson[] = [
  {
    id: "side-powder",
    level: "powder",
    title: t("场内粉雪", "Resort powder", "Tiefschnee im Skigebiet"),
    lead: t(
      "雪深到膝盖，板也能浮起来。先学会让它浮着，再浮着转弯。",
      "Even in knee-deep snow the board can float. First learn to keep it up, then to turn while it floats.",
      "Auch in knietiefem Schnee kann das Brett aufschwimmen. Erst lernst du, es oben zu halten, dann Kurven.",
    ),
    parts: [
      {
        scene: "powder",
        steps: [
          {
            id: "run",
            name: t("朝山下，先攒速度", "Point it down, gather speed", "Talwärts, erst Tempo holen"),
            text: t(
              "板头朝山下，腿放松，先不转弯。站着会沉到膝盖，一快起来，板就从雪里浮上来。",
              "Nose downhill, legs loose, no turns yet. Standing still you sink to the knees; as you speed up the board rises out of the snow.",
              "Nose talwärts, Beine locker, noch keine Kurve. Im Stand sinkst du bis zu den Knien ein, mit Tempo steigt das Brett aus dem Schnee.",
            ),
          },
          {
            id: "press",
            name: t("{右|左}脚踩一下，收力", "{Right|Left} foot: press, ease off", "{Rechter|Linker} Fuß: drücken, loslassen"),
            text: t(
              "感觉板头往下沉，就用{右|左}脚往下踩一下，马上收力。看见板尖从雪里冒出来，板就浮起来了。",
              "When you feel the nose sink, press down briefly with your {right|left} foot, then ease off at once. When the tip comes out of the snow, the board is floating.",
              "Sobald du spürst, dass die Nose absinkt, gib mit dem {rechten|linken} Fuß kurz Druck und lass gleich wieder los. Taucht die Spitze aus dem Schnee auf, schwimmt das Brett.",
            ),
          },
          {
            id: "sink",
            name: t("弯里两条腿一起踩", "In the turn, press with both legs", "In der Kurve mit beiden Beinen drücken"),
            text: t(
              "刃只立一点。两条腿一起慢慢伸开，往下踩：板沉下去一点，底下的雪压实了，托着板转过去。",
              "Tilt the board only a little. Stretch both legs slowly and press: the board sinks a bit, the snow beneath packs together and carries it round.",
              "Nur wenig kanten. Beide Beine langsam strecken und drücken: Das Brett sinkt etwas ein, der Schnee darunter verdichtet sich und trägt es herum.",
            ),
          },
          {
            id: "float",
            name: t("松开，浮上来再换刃", "Let go, and change as it floats", "Loslassen, oben umkanten"),
            text: t(
              "腿一松，膝盖往上收，板自己浮上来。这时它又平又轻，换到另一条刃，再画一个大而圆的弯。",
              "Let your legs give and your knees come up, and the board rises by itself. Now it is flat and light: change edges and draw another big, round turn.",
              "Lass die Beine nachgeben und die Knie hochkommen, dann steigt das Brett von selbst. Jetzt ist es flach und leicht: umkanten und wieder eine große, runde Kurve fahren.",
            ),
          },
        ],
        mistakes: [
          {
            id: "sit",
            name: t("一直坐在{右|左}腿上", "Sitting on the {right|left} leg all the way", "Ständig auf dem {rechten|linken} Bein sitzen"),
            look: t(
              "听说粉雪要往后坐，就一直坐着。板尾沉下去，板头翘得高高的，肩膀怎么转，板都不跟；大腿很快就酸了。",
              "You have heard that powder means leaning back, so you stay there. The tail sinks, the nose sticks up, the board ignores your shoulders, and your thigh soon burns.",
              "Man sagt, im Tiefschnee gehört das Gewicht nach hinten, also bleibst du dort. Das Tail sinkt, die Nose ragt hoch, das Brett folgt den Schultern nicht, und der Oberschenkel brennt bald.",
            ),
            fix: t(
              "踩一下就收力。肚子回到两只脚之间，板尖露出来就够了。",
              "Press once, then ease off. Bring your belly back between your feet; a tip that shows is enough.",
              "Einmal drücken, dann loslassen. Bauch zurück zwischen die Füße; es reicht, wenn die Spitze zu sehen ist.",
            ),
          },
          {
            id: "dig",
            name: t("照硬雪那样猛立刃", "Edging hard, as on a piste", "Hart aufkanten wie auf der Piste"),
            look: t(
              "急着刹车，把板一横、刃立高。刃切进雪里，板越陷越深，人一停就陷住，起不来。",
              "You want to brake, so you throw the board across and edge hard. The edge cuts in, the board goes deeper and deeper, and once you stop you are stuck.",
              "Du willst bremsen, stellst das Brett quer und kantest hart. Die Kante schneidet ein, das Brett sinkt immer tiefer, und wenn du stehst, steckst du fest.",
            ),
            fix: t(
              "刃少立一点，弯画大一点，两条腿一起慢慢踩。想慢下来，就把这个弯再多转一点。",
              "Less edge, a bigger turn, and both legs pressing slowly. To slow down, take the turn further round.",
              "Weniger kanten, größere Kurve, beide Beine drücken langsam. Zum Bremsen die Kurve weiter ausfahren.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "“粉雪要往后坐”不太准。比平时稍微靠后一点，板尖露出来就别再往后靠了。再往后，板尾沉下去，板反而转不动。",
        "“Lean back in powder” is not quite right. A touch further back than usual, until the tip shows, and no more: beyond that the tail sinks and the board will not turn.",
        "„Im Tiefschnee nach hinten lehnen“ stimmt nicht ganz. Eine Spur weiter hinten als sonst, bis die Spitze zu sehen ist, mehr nicht: Sonst sinkt das Tail, und das Brett dreht nicht mehr.",
      ),
      t(
        "{左|右}脚压得太重，板头就会扎进雪里，人往前翻。",
        "Too much weight on your {left|right} foot and the nose dives: you go over the front.",
        "Belastest du den {linken|rechten} Fuß zu stark, taucht die Nose ab, und du kippst nach vorn.",
      ),
      t(
        "出发前可以把两只固定器一起往板尾挪一格，多半是两三厘米，站宽不变。腿就不用一直顶着。",
        "Before you start you can move both bindings one step toward the tail, usually two or three centimetres, keeping the same stance width. It saves your legs.",
        "Vorher kannst du beide Bindungen eine Stufe Richtung Tail versetzen, meist zwei bis drei Zentimeter, bei gleicher Standbreite. Das schont die Beine.",
      ),
      t(
        "为什么会浮：板走得快，板面又宽，板头抬着，雪就把它往上托。一慢就沉。",
        "Why it floats: a board that is fast, broad and has its nose up is carried by the snow. Slow down and it sinks.",
        "Warum es schwimmt: Ein schnelles, breites Brett mit der Nose oben wird vom Schnee getragen. Wird es langsam, sinkt es.",
      ),
    ],
    blocks: [
      {
        title: t("哪里才算“场内”", "What counts as “inside the resort”", "Was „im gesicherten Gebiet“ heißt"),
        rows: [
          {
            head: t("德国、奥地利、瑞士", "Germany, Austria, Switzerland", "Deutschland, Österreich, Schweiz"),
            body: t(
              "只有雪道和有标记的路线有人管、有人防雪崩。两条雪道中间的粉雪不算，哪怕就在缆车下面。",
              "Only pistes and marked routes are looked after and protected from avalanches. The powder between two pistes is not, even right under the lift.",
              "Nur Pisten und markierte Routen werden betreut und vor Lawinen gesichert. Der Tiefschnee zwischen zwei Pisten gehört nicht dazu, auch nicht direkt unter dem Lift.",
            ),
          },
          {
            head: t("北美", "North America", "Nordamerika"),
            body: t(
              "界线以内、没有关闭的地方，没压过的雪多数也算场内。在那里滑，深雪的风险还是自己担。",
              "Ungroomed snow inside the boundary usually counts as in bounds, where it is open. The risk of deep snow there is still yours.",
              "Unpräparierter Schnee innerhalb der Grenze zählt meist zum Gebiet, sofern er offen ist. Das Risiko im Tiefschnee trägst du trotzdem selbst.",
            ),
          },
          {
            head: t("别的地方", "Elsewhere", "Anderswo"),
            body: t(
              "每家规定不一样。先看雪道图和入口的牌子，不清楚就问巡逻队。",
              "Every resort has its own rules. Look at the piste map and the signs at the entrance, and ask the patrol if in doubt.",
              "Jedes Gebiet hat eigene Regeln. Schau auf den Pistenplan und die Schilder am Einstieg, im Zweifel frag die Pistenwacht.",
            ),
          },
          {
            head: t("到处都一样", "The same everywhere", "Überall gleich"),
            body: t(
              "拉着绳子、写着“关闭”的地方，不钻。",
              "Never duck a rope or pass a “closed” sign.",
              "Nie unter Seilen durch und nie an einem „Gesperrt“-Schild vorbei.",
            ),
          },
        ],
      },
      {
        title: t("摔在深雪里，这样起来", "Down in deep snow: how to get up", "Im Tiefschnee gestürzt: so kommst du hoch"),
        items: [
          t(
            "别用手直直往下撑，手会一直插到肩膀。",
            "Don't push straight down with your hands: they go in up to the shoulder.",
            "Nicht mit den Händen gerade nach unten stützen: Sie sinken bis zur Schulter ein.",
          ),
          t(
            "翻成跪着，脸朝山上，把面前的雪拍实，再撑着它站起来。",
            "Roll onto your knees facing uphill, pat the snow in front of you firm, and push up from that.",
            "Dreh dich auf die Knie, Blick bergauf, klopf den Schnee vor dir fest und drück dich davon ab.",
          ),
          t(
            "又平又深，还是起不来：解开{右|左}脚，踩实一小块雪，站上去再穿。",
            "Flat and deep and still stuck? Undo your {right|left} foot, tread a small patch firm, stand on it and strap in again.",
            "Flach, tief und immer noch fest? {Rechten|Linken} Fuß lösen, ein Stück Schnee festtreten, daraufstehen und wieder anschnallen.",
          ),
        ],
      },
    ],
    drill: [
      t(
        "在开放的雪道上、标杆以内，靠边找几米没压到的软雪，直着滑：踩一下、收力，看板尖冒没冒出来。做五次，再回到压平的雪上。",
        "On an open run, inside the marker poles, find a few metres of soft, ungroomed snow at the side. Ride straight, press, ease off and look for the tip. Five times, then back onto the packed snow.",
        "Such auf einer geöffneten Piste, innerhalb der Markierung, am Rand ein paar Meter weichen, unpräparierten Schnee. Geradeaus fahren, drücken, loslassen und nach der Spitze schauen. Fünfmal, dann zurück auf den festen Schnee.",
      ),
      t(
        "再加两个大弯：弯里两条腿慢慢踩，弯和弯之间松开，数“踩——松——”。",
        "Add two big turns: press slowly with both legs in the turn, let go between turns. Count “press … and let go”.",
        "Dann zwei große Kurven dazu: in der Kurve mit beiden Beinen langsam drücken, dazwischen loslassen. Zähl „drücken … und los“.",
      ),
      t(
        "找到感觉以后动作放小，只剩膝盖轻轻一起一伏。",
        "Once you have the feel, make it smaller until only your knees go gently up and down.",
        "Wenn du das Gefühl hast, mach es kleiner, bis nur noch die Knie leicht auf und ab gehen.",
      ),
    ],
    pass: [
      t(
        "直着滑，踩一下收力，看得见板尖从雪里冒出来",
        "Riding straight, you press, ease off and see the tip come out of the snow",
        "Geradeaus drückst du, lässt los und siehst die Spitze aus dem Schnee kommen",
      ),
      t(
        "软雪里连着四个又大又圆的弯，中间没陷住",
        "Four big, round turns in a row in soft snow without getting stuck",
        "Vier große, runde Kurven hintereinander im weichen Schnee, ohne steckenzubleiben",
      ),
    ],
    safety: [
      t(
        "两个人一组，一直看得见对方。没有树的地方，头朝下摔进深雪里，也可能喘不上气。",
        "Ride in pairs and keep each other in sight. Even without trees, a head-first fall into deep snow can stop you breathing.",
        "Zu zweit fahren und einander immer sehen. Auch ohne Bäume kann ein Sturz kopfüber in tiefen Schnee die Luft nehmen.",
      ),
      t(
        "前面要变平，就提前把速度攒够，别在平的深雪里停。",
        "Where it flattens out, bring enough speed, and don't stop in deep flat snow.",
        "Wird es vorn flach, nimm genug Tempo mit und halt nicht im flachen Tiefschnee an.",
      ),
      t(
        "怕陷住也别一路直放。速度要一直在自己刹得住的范围里。",
        "Don’t ride straight downhill just to avoid sinking. Keep your speed low enough to stop whenever you need to.",
        "Auch aus Angst vor dem Einsinken nicht einfach geradeaus schießen. Fahr so, dass du immer anhalten kannst.",
      ),
      t(
        "刚下过大雪，雪场里面也可能有雪崩。没开的道不进，等巡逻队开了再去。",
        "After a big snowfall there can be avalanches inside the resort too. Keep off closed runs until the patrol opens them.",
        "Nach viel Neuschnee kann es auch im Skigebiet Lawinen geben. Gesperrte Pisten meiden, bis die Pistenwacht sie öffnet.",
      ),
    ],
    src: ["CASI", "CASI-powder", "nash-powder", "burton-powder", "CMH-up", "DSLV-offpiste", "BFU-offpiste", "SLF-duties", "NSAA", "NSAA-deep", "baugher-2012"],
  },
  {
    id: "trees",
    level: "powder",
    title: t("场内树林", "Tree runs", "Tree Runs"),
    lead: t(
      "树林里雪好，也最容易出事。先认得树底下那个空洞，再学两个人怎么照应着滑。",
      "The woods hold good snow, and that is where things go wrong most easily. First know the hollow under a tree, then learn to ride there in twos.",
      "Im Wald liegt guter Schnee, und dort passiert am leichtesten etwas. Erst das Loch unter dem Baum kennen, dann lernen, zu zweit zu fahren.",
    ),
    parts: [
      {
        scene: "trees",
        name: t("两个人滑", "Riding in twos", "Zu zweit fahren"),
        steps: [
          {
            id: "plan",
            name: t("进去以前先说好", "Agree before you go in", "Vor dem Wald absprechen"),
            text: t(
              "两个人在林子外面说定：谁先走，走到哪块空地停，看不见对方了怎么喊。",
              "Outside the woods, settle it between you: who goes first, which clearing you stop in, and how you call if you lose sight of each other.",
              "Vor dem Wald klärt ihr: Wer fährt zuerst, auf welcher Lichtung wird gehalten, und wie ruft ihr, wenn ihr euch nicht mehr seht?",
            ),
          },
          {
            id: "gap",
            name: t("{左|右}手指着空地", "Point your {left|right} hand at the gap", "{Linke|Rechte} Hand zeigt auf die Lücke"),
            text: t(
              "每次转弯前，先用{左|右}手指向下一块空地，眼睛跟着看。滑过去时，离树干至少两米。",
              "Before each turn, point to the next gap with your {left|right} hand and look where you are pointing. Stay at least two metres from the tree trunks.",
              "Zeig vor jeder Kurve mit der {linken|rechten} Hand auf die nächste Lücke und schau genau dorthin. Halte mindestens zwei Meter Abstand zu den Baumstämmen.",
            ),
          },
          {
            id: "wait",
            name: t("空地上停，回头看着", "Stop in the open and look back", "Auf der Lichtung halten, zurückschauen"),
            text: t(
              "滑一小段就停，上面的同伴一直看着。停在上面看得见、又不挨着树的地方。转过身，一直看到同伴滑到身边。",
              "Ride a short stretch while your partner above keeps watching. Then stop well away from trees, where your partner can see you from above. Turn round and watch your partner ride down to you.",
              "Fahr ein kurzes Stück, dein Partner oben schaut die ganze Zeit zu. Halt mit Abstand zu den Bäumen dort an, wo dein Partner dich von oben sehen kann. Dreh dich um und schau zu, bis er bei dir ist.",
            ),
          },
          {
            id: "next",
            name: t("换同伴先走", "Now your partner leads", "Jetzt fährt dein Partner vor"),
            text: t(
              "人到了再出发，这回同伴走前面。就这样一段一段往下，谁也不落单。",
              "Only go on once you are both there, and let your partner lead. Stretch by stretch like this, nobody is ever alone.",
              "Erst weiterfahren, wenn beide da sind, und jetzt fährt dein Partner vor. So geht es Stück für Stück, und niemand ist allein.",
            ),
          },
        ],
        mistakes: [
          {
            id: "stare",
            name: t("眼睛盯着树", "Staring at the tree", "Den Baum anstarren"),
            look: t(
              "越怕撞上，越盯着那棵树看，板就越往树上去。到跟前才急刹，坐倒在树前面。",
              "The more you fear hitting it, the more you stare, and the board heads for the tree. You brake at the last moment and sit down in front of it.",
              "Je mehr du ihn fürchtest, desto mehr starrst du hin, und das Brett fährt auf den Baum zu. Du bremst im letzten Moment und sitzt davor.",
            ),
            fix: t(
              "手和眼睛都移到树旁边的空地上，人就跟着过去。",
              "Move your hand and your eyes to the open snow beside the tree, and you will follow them.",
              "Hand und Augen auf die freie Fläche neben dem Baum richten, dann fährst du auch dorthin.",
            ),
          },
          {
            id: "hug",
            name: t("贴着树根转、停", "Turning or stopping at the foot of a tree", "Direkt am Stamm drehen oder halten"),
            look: t(
              "树枝挡住了落雪，树底下的雪又空又松。在那儿一慢下来，人就陷进去，很难自己爬出来。",
              "The branches kept the snow off, so it is hollow and loose down there. Slow down beside the trunk and you drop in, and it is hard to climb out.",
              "Die Äste halten den Schnee ab, darunter ist es hohl und locker. Wirst du dort langsam, sackst du ein und kommst kaum allein heraus.",
            ),
            fix: t(
              "离树干大约两米过去，停就停在空地中间。",
              "Pass the trunks with about two metres to spare, and stop in the middle of the open.",
              "Mit etwa zwei Metern Abstand vorbeifahren und mitten auf der freien Fläche halten.",
            ),
          },
        ],
      },
      {
        scene: "tree_well",
        name: t("树井", "Tree well", "Loch am Baum"),
        steps: [
          {
            id: "hollow",
            name: t("树底下是空的", "It is hollow under the tree", "Unter dem Baum ist es hohl"),
            text: t(
              "从侧面看雪层，树枝像伞一样挡住落雪，树干旁就留下一个洞，周围的雪很松。这就是树井，从上面多半看不出来。",
              "Seen from the side, the branches act like an umbrella and keep snow away from the trunk. The hollow they leave is surrounded by loose snow. That is a tree well. It is hard to spot from above.",
              "Im Querschnitt siehst du, wie die Äste den Schnee wie ein Schirm abfangen. Am Stamm bleibt ein Hohlraum, umgeben von lockerem Schnee. Auf Englisch heißt er tree well. Von oben erkennst du ihn kaum.",
            ),
          },
          {
            id: "hold",
            name: t("掉下去，抱住树", "Falling in? Grab the tree", "Fällst du hinein: Baum festhalten"),
            text: t(
              "一往下掉，马上抱住树干或树枝，别让头朝下。头露在外面，就还能喘气、能喊人。",
              "The moment you drop, grab the trunk or a branch and don't let your head go down first. With your head above the snow you can still breathe and shout.",
              "Sobald du einsackst, Stamm oder Ast festhalten, damit der Kopf nicht nach unten kommt. Mit dem Kopf über dem Schnee kannst du noch atmen und rufen.",
            ),
          },
          {
            id: "call",
            name: t("喊，吹哨，护住脸前面", "Shout, whistle, keep your face clear", "Rufen, pfeifen, Gesicht freihalten"),
            text: t(
              "大声喊，吹哨子。一只手抱树，另一只手把脸前面的雪拨开，留出能喘气的地方。别乱蹬，越蹬雪塌得越多。",
              "Shout and blow your whistle. Hold on with one hand and with the other keep the snow off your face, so that you can breathe. Don't thrash about: that brings more snow down.",
              "Laut rufen und pfeifen. Mit einer Hand festhalten, mit der anderen den Schnee vor dem Gesicht wegräumen, damit du Luft bekommst. Nicht strampeln: Sonst rutscht mehr Schnee nach.",
            ),
          },
          {
            id: "dig",
            name: t("同伴不走开，从下坡那侧挖", "Your partner stays and digs from below", "Dein Partner bleibt und gräbt von unten"),
            text: t(
              "别离开去叫人：就在旁边喊、吹哨、打雪场救援电话。从下坡那一侧，朝着头的方向挖，先把脸露出来。没有呼吸，马上做心肺复苏，带人工呼吸。别把雪踩塌，也别从掉进去的口子硬拽。",
              "Don't leave to fetch help: shout, whistle and ring the patrol from there. Dig from the downhill side toward the head and free the face first. Not breathing? Start CPR at once, with rescue breaths. Don't tread the snow in, and don't pull them out the way they went in.",
              "Nicht weggehen, um Hilfe zu holen: dort rufen, pfeifen und die Pistenrettung anrufen. Von der Talseite Richtung Kopf graben, zuerst das Gesicht freilegen. Keine Atmung: sofort wiederbeleben, mit Beatmung. Keinen Schnee hineintreten und niemanden durch das Einsturzloch herauszerren.",
            ),
          },
        ],
        mistakes: [],
      },
    ],
    points: [
      t(
        "只有看着的那个人救得了。头朝下埋在松雪里，自己多半出不来：2006 年在美国 Crystal Mountain 的试验里，定好满两分钟就把人拉出来，没有一个人撑到那时候。",
        "Only the one who is watching can help. Head down in loose snow you will hardly get out yourself: in a 2006 trial at Crystal Mountain, USA, people were to be pulled out after two minutes, and not one of them lasted that long.",
        "Helfen kann nur, wer hinschaut. Kopfüber in lockerem Schnee kommst du kaum allein heraus: Bei einem Versuch am Crystal Mountain (USA) sollten die Teilnehmer 2006 nach zwei Minuten herausgezogen werden, doch niemand hielt so lange durch.",
      ),
      t(
        "“在场内就没事”不对。1990/91 到 2011/12 这些雪季，美国雪场里有 64 人在深雪里窒息身亡，约七成和树井有关。",
        "“Inside the resort nothing can happen” is wrong. In the seasons 1990/91 to 2011/12, 64 people died of suffocation in deep snow at US ski areas, about seven in ten of them in tree wells.",
        "„Im Skigebiet kann nichts passieren“ stimmt nicht. In den Wintern 1990/91 bis 2011/12 erstickten in US-Skigebieten 64 Menschen im Tiefschnee, rund sieben von zehn in Löchern an Bäumen.",
      ),
      t(
        "看不见树根的针叶树，都当底下有洞。",
        "If you cannot see the foot of a conifer, assume there is a hole.",
        "Siehst du bei einem Nadelbaum den Stammfuß nicht, rechne mit einem Loch.",
      ),
      t(
        "挖多大的平台、板先卸还是后卸，各家教的不一样，照当地巡逻队教的做。",
        "How big a platform to dig, and whether the board comes off first or later: the teaching differs. Do as the local patrol teaches.",
        "Wie groß die Plattform wird und ob das Brett zuerst oder später abkommt, wird verschieden gelehrt. Halt dich an das, was die örtliche Pistenrettung lehrt.",
      ),
    ],
    blocks: [
      {
        title: t("哪些林子不能进", "Woods to keep out of", "In welchen Wald man nicht darf"),
        rows: [
          {
            head: t("哪里都一样", "Everywhere", "Überall"),
            body: t(
              "拉了绳子、写着关闭的，不进。",
              "Not past a rope or a “closed” sign.",
              "Nicht hinter Seile und „Gesperrt“-Schilder.",
            ),
          },
          {
            head: t("奥地利", "Austria", "Österreich"),
            body: t(
              "缆车周围的树林，只许走有标记的雪道和路线。没长到三米的小树林一律不进，没立牌子也一样。",
              "In the woods around the lifts only marked pistes and routes are allowed. Young trees under three metres are off limits, sign or no sign.",
              "Im Wald rund um die Lifte nur auf markierten Pisten und Routen. Jungwald unter drei Metern ist tabu, auch ohne Schild.",
            ),
          },
          {
            head: t("瑞士", "Switzerland", "Schweiz"),
            body: t(
              "避开野生动物安静区。有的有法律效力，进去可能被罚。",
              "Keep out of wildlife quiet zones. Some are binding by law, and you can be fined.",
              "Wildruhezonen meiden. Manche sind rechtsverbindlich, dort drohen Bussen.",
            ),
          },
          {
            head: t("别的地方", "Elsewhere", "Anderswo"),
            body: t(
              "看牌子，不清楚就问雪场。",
              "Read the signs, and ask the resort if in doubt.",
              "Schilder lesen, im Zweifel im Skigebiet fragen.",
            ),
          },
        ],
      },
      {
        title: t("进林子带什么", "What to take along", "Was mitkommt"),
        items: [
          t(
            "哨子，挂在胸前一伸手就够得到的地方。",
            "A whistle, on your chest where a hand finds it at once.",
            "Eine Pfeife, vorn an der Brust, wo die Hand sie sofort findet.",
          ),
          t(
            "充好电的手机，存好雪场救援电话。",
            "A charged phone with the patrol's number saved.",
            "Ein geladenes Telefon mit der Nummer der Pistenrettung.",
          ),
          t(
            "刚下过大雪的日子，再带上雪崩收发器、探杆和雪铲。",
            "After a big snowfall also a transceiver, probe and shovel.",
            "Nach viel Neuschnee auch LVS-Gerät, Sonde und Schaufel.",
          ),
        ],
      },
    ],
    drill: [
      t(
        "先在道边找几棵分得很开的树，绕着滑：每个弯之前，手先指好下一块空地。",
        "Begin at the edge of a run with a few trees far apart and ride round them: before every turn your hand points at the next gap.",
        "Am Pistenrand mit ein paar weit auseinanderstehenden Bäumen beginnen und darum herumfahren: Vor jeder Kurve zeigt die Hand auf die nächste Lücke.",
      ),
      t(
        "两个人一组，滑一小段停一次，轮流走前面。先挑稀的、缓的。",
        "In twos, stop after every short stretch and take turns leading. Begin where the trees are sparse and the slope is gentle.",
        "Zu zweit nach jedem kurzen Stück anhalten und abwechselnd vorfahren. Mit lichtem Wald und flachem Hang beginnen.",
      ),
      t(
        "顺了以后手不用一直举着，眼睛看空隙就行。",
        "Once it flows, the hand can come down: it is enough that your eyes stay on the gaps.",
        "Wenn es läuft, darf die Hand unten bleiben: Es genügt, dass die Augen auf den Lücken sind.",
      ),
    ],
    pass: [
      t(
        "在很稀的林子里连着六个小弯，眼睛一直看着空隙",
        "Six small turns in a row through sparse trees with your eyes on the gaps",
        "Sechs kleine Kurven hintereinander durch lichten Wald, Augen immer auf den Lücken",
      ),
      t(
        "随时停得住，停的地方同伴看得见",
        "You can stop at any time, and your partner can see you where you stop",
        "Du kannst jederzeit anhalten, und zwar dort, wo dein Partner dich sieht",
      ),
    ],
    safety: [
      t(
        "一个人不进林子。看不见同伴就当出事了。马上停下，喊、吹哨、打雪场救援电话。别滑到下面去等。",
        "Never ride in the trees alone. If you lose sight of your partner, assume it is an emergency. Stop, shout, blow your whistle and call the ski patrol. Don't ride down to wait.",
        "Fahr nie allein in den Wald. Verlierst du deinen Partner aus den Augen, geh von einem Notfall aus. Halt sofort an, ruf laut, pfeif und ruf die Pistenrettung an. Fahr nicht weiter, um unten zu warten.",
      ),
      t(
        "累了、快收工了不进。会小弯、随时停得住，才进。",
        "Don't go in tired or at the end of the day, nor before you can ride small turns and stop at any time.",
        "Nicht müde und nicht kurz vor Schluss hineinfahren, und erst, wenn du kleine Kurven kannst und jederzeit zum Stehen kommst.",
      ),
      t(
        "先稀后密，先缓后陡，下面要能回到雪道上。",
        "Sparse before dense, gentle before steep, and always with a way back to the piste below.",
        "Erst licht, dann dicht, erst flach, dann steil, und unten muss es zurück auf die Piste gehen.",
      ),
    ],
    src: ["CASI", "baugher-2012", "deep-snow-safety", "NSAA-deep", "sunpeaks-glades", "whistler-tree-wells", "KFV-tree-wells", "forest-act-at", "forest-skiing-at", "wildlife-zones-ch", "tree-well-rescue"],
  },
  {
    id: "avalanche",
    level: "powder",
    title: t("雪崩课", "Avalanche basics", "Lawinen: die Grundlagen"),
    lead: t(
      "知道雪崩怎么来的，看得懂当天的预报，知道去哪上真正的课。",
      "How avalanches come about, how to read the day's forecast, and where to take a real course.",
      "Wie Lawinen entstehen, wie du den Lagebericht des Tages liest und wo es richtige Kurse gibt.",
    ),
    parts: [
      {
        scene: "slab",
        name: t("雪崩怎么来", "How it starts", "Wie sie entsteht"),
        steps: [
          {
            id: "layers",
            name: t("上面一整块，底下一层松的", "A slab on a loose layer", "Ein Brett auf lockerem Schnee"),
            text: t(
              "上面的雪结成一整块，底下却压着一层松的。这层松的大片连着，上面那块就没有粘牢。",
              "The upper snow has set into one slab, with a loose layer under it. Where that layer runs on unbroken, the slab is not held.",
              "Oben hat sich der Schnee zu einem Brett verbunden, darunter liegt eine lockere Schicht. Zieht sie sich großflächig durch, hat das Brett keinen Halt.",
            ),
          },
          {
            id: "steep",
            name: t("坡在 30 度上下或更陡", "About 30 degrees or more", "Ab etwa 30 Grad"),
            text: t(
              "坡大约到 30 度，这一整块才容易滑下来。看的是这面坡上最陡的一段，不是平均。",
              "From about 30 degrees the slab can slide. What counts is the steepest part of the slope, not its average.",
              "Ab etwa 30 Grad kann das Brett abrutschen. Es zählt die steilste Stelle im Hang, nicht der Durchschnitt.",
            ),
          },
          {
            id: "load",
            name: t("一个人就够了", "One rider is enough", "Eine Person genügt"),
            text: t(
              "有人滑上去，底下那层塌了，裂缝马上往坡上跑，也往两边跑。",
              "Someone rides onto it, the layer below gives way, and a crack shoots up the slope and out to both sides.",
              "Jemand fährt hinein, die Schicht darunter bricht, und ein Riss läuft sofort den Hang hinauf und zu beiden Seiten.",
            ),
          },
          {
            id: "slide",
            name: t("整块断开，往下滑", "The whole slab goes", "Das ganze Brett geht ab"),
            text: t(
              "断口在人的上方，人就站在滑走的那一块上。被卷进去的滑雪者，约九成是自己或同伴触发的。",
              "It breaks above you, and you are standing on the part that goes. About nine in ten people caught while skiing or riding set it off themselves, or someone in their group did.",
              "Der Bruch liegt oberhalb, und du stehst auf dem Teil, der abrutscht. Rund neun von zehn Erfassten haben die Lawine selbst ausgelöst, oder jemand aus ihrer Gruppe.",
            ),
          },
        ],
        mistakes: [
          {
            id: "below",
            name: t("站在陡坡下面的平地上", "Standing on the flat below a steep slope", "Auf der Ebene unter einem Steilhang stehen"),
            look: t(
              "觉得平地上没事。可脚下那层松的连着上面的坡：人在平地上也能把它弄塌，雪会冲到平地上来。",
              "The flat feels harmless. But the loose layer runs on up the slope: you can set it off from down here, and the snow comes out onto the flat.",
              "Die Ebene wirkt harmlos. Doch die lockere Schicht zieht sich den Hang hinauf: Du kannst sie von hier unten auslösen, und der Schnee läuft bis in die Ebene.",
            ),
            fix: t(
              "先抬头看，上面有没有大片陡坡。有就不在下面停，走到雪冲不到的地方再歇。",
              "Look up first. If there is a big steep slope above, don't stop under it. Rest where the snow cannot reach.",
              "Erst nach oben schauen. Liegt dort ein großer Steilhang, nicht darunter anhalten. Pause erst dort, wo der Schnee nicht hinkommt.",
            ),
          },
          {
            name: t("看见没人滑过的雪就进去", "Straight into untouched snow", "Gleich in den unberührten Schnee"),
            look: t(
              "开放的雪道有人防雪崩，旁边那片没有，哪怕只隔一米。",
              "Open runs are protected from avalanches. The snow beside them is not, even one metre away.",
              "Offene Pisten sind vor Lawinen gesichert. Der Schnee daneben nicht, auch wenn es nur ein Meter ist.",
            ),
            fix: t(
              "没有受过训练的人带，就留在开放的雪道上。",
              "Without someone trained to lead you, stay on the open runs.",
              "Ohne ausgebildete Begleitung bleibst du auf den offenen Pisten.",
            ),
          },
          {
            name: t("2 级、3 级就当没事", "“Only level 2 or 3”", "„Nur Stufe 2 oder 3“"),
            look: t(
              "欧洲的雪崩死亡，大部分发生在 2 级和 3 级的日子。",
              "In Europe most avalanche deaths happen at levels 2 and 3.",
              "In Europa sterben die meisten Lawinenopfer bei Stufe 2 und 3.",
            ),
            fix: t(
              "3 级已经危险。没受过训练，就留在开放的雪道上。",
              "Level 3 is already dangerous. Untrained, you stay on the open runs.",
              "Stufe 3 ist bereits gefährlich. Ohne Ausbildung bleibst du auf den offenen Pisten.",
            ),
          },
        ],
      },
      {
        scene: "bulletin",
        name: t("看懂预报", "Read the forecast", "Den Bericht lesen"),
        steps: [
          {
            id: "level",
            name: t("今天几级", "Which level today", "Welche Stufe heute"),
            text: t(
              "一共五级，越往上涨得越快。3 级排在中间，危险可不是中等。",
              "There are five levels, and the danger grows faster with each one. Level 3 is in the middle of the scale, but the danger is not medium.",
              "Es gibt fünf Stufen, und die Gefahr steigt von Stufe zu Stufe stärker. Die 3 steht in der Mitte der Skala, die Gefahr ist aber nicht mittel.",
            ),
          },
          {
            id: "where",
            name: t("哪面坡、多高以上", "Which slopes, above what height", "Welche Hänge, ab welcher Höhe"),
            text: t(
              "涂了颜色的是最危险的朝向和海拔，比如“2000 米以上的北坡”。别处一般轻一些，不是没事。",
              "The colours show where the danger is greatest, for example on north-facing slopes above 2000 m. The danger is usually lower elsewhere, but it’s still there.",
              "Die Farben zeigen, wo die Gefahr am größten ist, etwa an Nordhängen über 2000 m. Anderswo ist die Gefahr meist geringer, aber sie besteht auch dort.",
            ),
          },
          {
            id: "what",
            name: t("雪有什么问题", "What’s the avalanche problem?", "Welches Lawinenproblem liegt vor?"),
            text: t(
              "这里写着当天的隐患。可能是新雪、风吹积的雪、旧雪里的松层、变湿的雪，或整层沿地面滑动的雪。",
              "Look here for the day’s avalanche problems. These can include new snow, wind-blown snow, a weak layer in old snow, wet snow or the entire snowpack gliding over the ground.",
              "Hier findest du die aktuellen Lawinenprobleme. Dazu zählen Neuschnee, Triebschnee, eine Schwachschicht im Altschnee, Nassschnee und Gleitschnee.",
            ),
          },
          {
            id: "stay",
            name: t("说不清，就留在道上", "Not clear? Stay on the run", "Unklar? Auf der Piste bleiben"),
            text: t(
              "三样说不出来，或者没有受过训练的人带，就在开放的雪道上滑。",
              "If you cannot name the three, or nobody trained is leading you, ride the open runs.",
              "Kannst du die drei nicht nennen oder führt dich niemand mit Ausbildung, fahr auf den offenen Pisten.",
            ),
          },
        ],
        mistakes: [],
      },
    ],
    points: [
      t(
        "每天上山前说得出三样：今天几级？哪面坡、多高以上最危险？雪有什么问题？",
        "Before you go up each day, name three things. What level? Which slopes, above what height? What’s the avalanche problem?",
        "Nenn jeden Tag vor der ersten Fahrt drei Dinge: Welche Stufe? Welche Hänge, ab welcher Höhe? Welches Lawinenproblem liegt vor?",
      ),
      t(
        "常听人说“低于 30 度就安全”。准一点的说法是：约 30 度以上才容易断，可断下来的雪会冲到平地上。",
        "People say “under 30 degrees is safe”. More exactly: slabs mostly break from about 30 degrees up, but the snow then runs out onto flat ground.",
        "Oft heißt es: „Unter 30 Grad ist es sicher.“ Genauer: Bretter brechen meist ab etwa 30 Grad, der Schnee läuft danach aber bis in die Ebene.",
      ),
      t(
        "预报说的是一大片山区，不是眼前这面坡。",
        "The forecast speaks of a whole region, not of the slope in front of you.",
        "Der Bericht gilt für eine ganze Region, nicht für den Hang vor dir.",
      ),
    ],
    blocks: [
      {
        title: t("欧洲的五个等级", "The five European levels", "Die fünf europäischen Stufen"),
        text: t(
          "中文是大意，没有官方译名。北美也分五级，第五级叫 Extreme。",
          "North America has five levels too; the fifth is called Extreme.",
          "Auch Nordamerika hat fünf Stufen; die fünfte heißt dort Extreme.",
        ),
        rows: [
          {
            mark: "#cfe86a",
            head: t("1 低", "1 low", "1 gering"),
            body: t(
              "总体稳定，个别极陡的地方还是可能塌。",
              "Mostly stable. In a few extremely steep places it can still go.",
              "Meist stabil. An wenigen extrem steilen Stellen kann es trotzdem abgehen.",
            ),
          },
          {
            mark: "#ffe14d",
            head: t("2 中", "2 moderate", "2 mäßig"),
            body: t(
              "预报点名的那些陡坡上可能塌，多半要几个人一起压上去，有时一个人就够。",
              "On the steep slopes the forecast names it can go, mostly under several people together, sometimes under just one.",
              "An den genannten Steilhängen kann es abgehen, meist bei mehreren Personen zusammen, manchmal schon bei einer.",
            ),
          },
          {
            mark: "#ff9a2e",
            head: t("3 较高", "3 considerable", "3 erheblich"),
            body: t(
              "一个人就可能弄塌，尤其在点名的陡坡上。",
              "One person can set it off, above all on the steep slopes named.",
              "Eine einzelne Person kann eine Lawine auslösen, vor allem an den genannten Steilhängen.",
            ),
          },
          {
            mark: "#ef3b2d",
            head: t("4 高", "4 high", "4 groß"),
            body: t(
              "很多陡坡上，一个人就很可能弄塌；雪也会自己塌下来。",
              "On many steep slopes one person will probably set it off. Avalanches also come down by themselves.",
              "An vielen Steilhängen löst schon eine Person wahrscheinlich eine Lawine aus. Lawinen gehen auch von selbst ab.",
            ),
          },
          {
            mark: "#1b1330",
            head: t("5 极高（红黑格）", "5 very high (red and black)", "5 sehr groß (rot-schwarz)"),
            body: t(
              "很少发布。特别大的雪崩会自己下来，不太陡的坡上也会。",
              "Rarely issued. Very large avalanches come down by themselves, on less steep ground too.",
              "Selten ausgegeben. Sehr große Lawinen gehen von selbst ab, auch in weniger steilem Gelände.",
            ),
          },
        ],
      },
      {
        title: t("去哪看当天的预报", "Where to find the day's forecast", "Wo der Lagebericht steht"),
        rows: [
          { head: t("瑞士", "Switzerland", "Schweiz"), body: t("slf.ch，或 White Risk 应用", "slf.ch, or the White Risk app", "slf.ch oder die App White Risk") },
          {
            head: t("蒂罗尔、南蒂罗尔、特伦蒂诺", "Tyrol, South Tyrol, Trentino", "Tirol, Südtirol, Trentino"),
            body: t("lawinen.report", "lawinen.report", "lawinen.report"),
          },
          { head: t("巴伐利亚", "Bavaria", "Bayern"), body: t("lawinenwarndienst.bayern.de", "lawinenwarndienst.bayern.de", "lawinenwarndienst.bayern.de") },
          { head: t("加拿大、美国", "Canada, USA", "Kanada, USA"), body: t("avalanche.ca；avalanche.org", "avalanche.ca; avalanche.org", "avalanche.ca; avalanche.org") },
          {
            head: t("日本", "Japan", "Japan"),
            body: t("nadare.jp，只说当天的情况，不预报", "nadare.jp: the state of the day, no forecast", "nadare.jp: die Lage am Tag, keine Vorhersage"),
          },
          {
            head: t("中国", "China", "China"),
            body: t(
              "没查到官方给滑雪者看的雪崩预报，问雪场巡逻队。",
              "We found no official forecast for skiers and riders. Ask the resort's patrol.",
              "Eine amtliche Vorhersage für Wintersportler haben wir nicht gefunden. Frag die Pistenrettung.",
            ),
          },
        ],
      },
      {
        title: t("去哪上课", "Where to take a course", "Wo es Kurse gibt"),
        text: t(
          "先看免费网课：Avy Savvy、Know Before You Go、White Risk 的免费部分。网课代替不了雪地里的课。",
          "Begin online, for free: Avy Savvy, Know Before You Go, the free part of White Risk. None of them replaces a course out on the snow.",
          "Fang kostenlos im Netz an: Avy Savvy, Know Before You Go, der freie Teil von White Risk. Einen Kurs im Schnee ersetzt das nicht.",
        ),
        rows: [
          { head: t("加拿大", "Canada", "Kanada"), body: t("AST 1，至少两天", "AST 1, at least two days", "AST 1, mindestens zwei Tage") },
          {
            head: t("美国", "USA", "USA"),
            body: t("Level 1，三天；救援另有一课", "Level 1, three days; rescue is a course of its own", "Level 1, drei Tage; Rettung ist ein eigener Kurs"),
          },
          {
            head: t("德国、奥地利", "Germany, Austria", "Deutschland, Österreich"),
            body: t("阿尔卑斯协会（DAV、ÖAV）各地分会的雪崩课", "Avalanche courses of the alpine clubs' sections (DAV, ÖAV)", "Lawinenkurse der Alpenvereinssektionen (DAV, ÖAV)"),
          },
          { head: t("瑞士", "Switzerland", "Schweiz"), body: t("当地登山学校，一天起", "Local mountain schools, from one day", "Bergschulen vor Ort, ab einem Tag") },
          { head: t("日本", "Japan", "Japan"), body: t("JAN 的安全基础课，两天", "JAN's Basic Safety Camp, two days", "Basic Safety Camp von JAN, zwei Tage") },
        ],
      },
    ],
    drill: [
      t(
        "坐缆车前，在手机或牌子上找出那三样，说给同伴听。",
        "Before the lift, find the three on your phone or the board and tell them to a friend.",
        "Such die drei vor dem Lift am Handy oder an der Tafel heraus und sag sie jemandem.",
      ),
    ],
    pass: [
      t(
        "不看手机，能说出今天的危险等级、最危险的坡向和海拔、雪有什么问题",
        "Without checking your phone, you can name today’s danger level, the slope aspects and elevations most at risk, and the avalanche problems.",
        "Ohne aufs Handy zu schauen, kannst du die heutige Gefahrenstufe, die besonders gefährdeten Hangrichtungen und Höhenlagen sowie die Lawinenprobleme nennen.",
      ),
    ],
    safety: [
      t(
        "看完不等于会。出雪场边界，要有受过训练的人带。",
        "Reading this is not training. Beyond the resort boundary you need someone trained to lead you.",
        "Gelesen ist nicht gekonnt. Außerhalb des Skigebiets brauchst du jemanden mit Ausbildung, der führt.",
      ),
      t(
        "绳子和关闭的牌子不钻。雪道一关，那里也就没人防雪崩了。",
        "Never duck a rope or pass a closed sign. A closed run is not protected from avalanches either.",
        "Nie unter Seilen durch oder an Sperrtafeln vorbei. Auch eine gesperrte Piste ist nicht vor Lawinen gesichert.",
      ),
      t(
        "缆车站的雪崩警示灯在闪（瑞士是 3 级以上），就不离开雪道。灯没亮，也不等于安全。",
        "If the avalanche light at the lift is flashing (in Switzerland from level 3), stay on the runs. No light does not mean safe.",
        "Blinkt die Lawinenwarnleuchte am Lift (in der Schweiz ab Stufe 3), bleib auf der Piste. Keine Leuchte heißt nicht sicher.",
      ),
    ],
    src: ["EAWS-scale", "EAWS-problems", "SLF-levels", "SLF-bulletin", "SLF-leaflet", "DAV-slab", "DAV-report", "AvCan-start", "AvCan-slope", "AvO-remote", "AvO-scale", "DAV-resort", "SLF-duties", "DSLV-offpiste", "AvCan-courses", "AvO-courses", "JAN-info"],
  },
  {
    id: "rescue",
    level: "powder",
    title: t("雪崩救援", "Avalanche rescue", "Lawinenrettung"),
    lead: t(
      "头 10 分钟最要紧，能救的是旁边的人。知道三件东西各干什么，先做什么后做什么。",
      "The first ten minutes matter most. Your companions are the first on the scene. Learn what each of the three tools is for and when to use it.",
      "Die ersten zehn Minuten zählen besonders. Deine Begleiter sind als Erste vor Ort. Hier erfährst du, wozu die drei Geräte dienen und wann sie zum Einsatz kommen.",
    ),
    parts: [
      {
        scene: "rescue_search",
        name: t("找", "Search", "Suchen"),
        steps: [
          {
            id: "look",
            name: t("盯住最后看见的那一点", "Fix the last point you saw them", "Den letzten Sichtpunkt merken"),
            text: t(
              "人在哪不见的，先记住。站着用眼睛找：有没有手、板、头盔露在外面。先别急着往里走。",
              "Remember where they disappeared. Scan the snow from where you stand: a hand, a board, a helmet sticking out. Don't rush in yet.",
              "Merk dir, wo die Person verschwunden ist. Such von deinem Platz aus mit den Augen: eine Hand, ein Brett, ein Helm im Schnee. Noch nicht losstürmen.",
            ),
          },
          {
            id: "safe",
            name: t("先看上面，再分工", "Look up, then share out the work", "Nach oben schauen, dann aufteilen"),
            text: t(
              "上面还会不会再塌？没把握就先顾自己，只报警。一个人指挥，一个人打电话，其余的搜。人不够时先打还是先救，各机构说法不同，上课学。",
              "Can more come down from above? If you are not sure, protect yourselves and only call. One leads, one phones, the others search. If there are too few of you, should you call or start searching first? Organisations differ on this. Learn how to decide on a rescue course.",
              "Kann von oben noch etwas kommen? Im Zweifel euch selbst schützen und nur Alarm schlagen. Eine Person leitet, eine ruft an, die anderen suchen. Was kommt bei wenigen Helfern zuerst, der Notruf oder die Suche? Dazu gibt es unterschiedliche Empfehlungen. Wie du entscheidest, lernst du im Rettungskurs.",
            ),
          },
          {
            id: "signal",
            name: t("切到搜索，跟着箭头走", "Switch to search, follow the arrow", "Auf Suchen stellen, dem Pfeil nach"),
            text: t(
              "从人消失的那一点往下搜。搜的人把收发器切到搜索，手机关机；不搜的人把收发器关掉或切到待机，打电话的人离开十米以上。跟着箭头快走，数字变小就对了，变大就掉头。",
              "Search downhill from where they disappeared. Searchers switch their transceivers to search and turn their phones off. Everyone else switches theirs off or to standby, and whoever is calling stays at least ten metres away. Walk quickly along the arrow: a falling number is right, a rising one means turn round.",
              "Such vom Verschwindepunkt abwärts. Wer sucht, stellt das LVS-Gerät auf Suchen und schaltet das Handy aus. Alle anderen schalten ihr Gerät aus oder auf Standby, und wer telefoniert, hält mindestens zehn Meter Abstand. Dem Pfeil zügig folgen: Sinkt die Zahl, stimmt es, steigt sie, umkehren.",
            ),
          },
          {
            id: "cross",
            name: t("放慢，放低，画十字", "Slow, low, in a cross", "Langsam, tief, im Kreuz"),
            text: t(
              "数字小了就放慢。收发器放低，高度和朝向都不变，先左右移动，找到读数最小的位置，再从那里前后移动，找到读数最小的点。",
              "When the number is small, slow down. Hold the transceiver low, always at the same height and pointing the same way. Move it from side to side to find the lowest reading. From there, move it forwards and backwards to find the lowest reading again.",
              "Ist die Zahl klein, langsamer werden. Das Gerät tief halten, Höhe und Richtung nicht ändern. Erst quer die kleinste Zahl suchen, dann längs, und dort bleiben.",
            ),
          },
        ],
        mistakes: [
          {
            id: "wave",
            name: t("举着乱转、乱走", "Waving it about", "Herumschwenken"),
            look: t(
              "一急就把收发器举起来转，人也跟着乱走。数字跳来跳去，越找越远。",
              "In a hurry you hold it up, turn it about and walk here and there. The number jumps, and you end up further away.",
              "In der Hektik hältst du das Gerät hoch, drehst es und läufst hin und her. Die Zahl springt, und du entfernst dich.",
            ),
            fix: t(
              "拿低，别转它。跟着箭头走，数字小了再画十字。",
              "Hold it low and don't turn it. Follow the arrow, and begin the cross when the number is small.",
              "Tief halten, nicht drehen. Dem Pfeil folgen, und erst bei kleiner Zahl das Kreuz beginnen.",
            ),
          },
        ],
      },
      {
        scene: "rescue_dig",
        name: t("挖", "Dig", "Graben"),
        steps: [
          {
            id: "probe",
            name: t("探杆垂直雪面插", "Probe square to the snow", "Senkrecht zum Schnee sondieren"),
            text: t(
              "从数字最小的那一点开始，垂直雪面往下插，一圈圈往外，每次隔 25 厘米左右。碰到人就留着，不拔。",
              "Begin at the smallest number. Push the probe in square to the snow surface, then work outwards in a spiral, about 25 cm apart. Once you hit, leave it in.",
              "An der kleinsten Zahl beginnen, senkrecht zur Schneeoberfläche einstechen, dann spiralförmig nach außen, etwa alle 25 cm. Nach dem Treffer bleibt die Sonde stecken.",
            ),
          },
          {
            id: "dig",
            name: t("从下坡那侧往里挖", "Dig in from the downhill side", "Von der Talseite her graben"),
            text: t(
              "站到探杆的下坡一侧，朝着人往里挖。雪往后拨，不往上扬。几个人前后排开，轮换着挖。",
              "Stand downhill of the probe and dig in towards them. Push the snow back behind you instead of lifting it. Line up one behind the other and change places.",
              "Stell dich talseitig der Sonde auf und grab zur Person hin. Den Schnee nach hinten schieben, nicht heben. Hintereinander aufstellen und abwechseln.",
            ),
          },
          {
            id: "face",
            name: t("先露出头", "The head first", "Zuerst den Kopf"),
            text: t(
              "先让头和胸露出来，清开嘴和鼻子。没有呼吸，马上开始心肺复苏，带人工呼吸。",
              "Free the head and chest first and clear mouth and nose. Not breathing? Start CPR at once, with rescue breaths.",
              "Erst Kopf und Brust freilegen, Mund und Nase säubern. Keine Atmung: sofort wiederbeleben, mit Beatmung.",
            ),
          },
          {
            id: "warm",
            name: t("保暖，等专业救援", "Keep them warm until help comes", "Warm halten, bis Hilfe kommt"),
            text: t(
              "包起来，别让人再受冻，一直有人陪着。直升机来了，两臂举成 Y：要帮忙。",
              "Wrap them up so that they lose no more heat, and stay with them. When the helicopter comes, both arms up in a Y: yes, we need help.",
              "Einpacken, damit die Person nicht weiter auskühlt, und dableiben. Kommt der Hubschrauber, beide Arme hoch zum Y: Ja, wir brauchen Hilfe.",
            ),
          },
        ],
        mistakes: [
          {
            id: "top",
            name: t("从正上方往下刨", "Digging straight down", "Von oben nach unten graben"),
            look: t(
              "站在人的正上方往下挖，重量全压在下面，洞口的雪又塌回坑里。",
              "You stand right above them and dig down. Your weight presses on them, and the edges fall back into the hole.",
              "Du stehst genau über der Person und gräbst nach unten. Dein Gewicht drückt auf sie, und der Rand fällt zurück ins Loch.",
            ),
            fix: t(
              "退到下坡那侧，朝着探杆往里挖。",
              "Step down the slope and dig in towards the probe.",
              "Geh auf die Talseite und grab zur Sonde hin.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "先用收发器找大概位置，再用探杆确认人在哪、埋多深，最后用雪铲挖。",
        "Use the transceiver to narrow down the area, the probe to pinpoint the person and check the depth, then the shovel to dig them out.",
        "Mit dem LVS-Gerät grenzt du den Suchbereich ein. Mit der Sonde bestimmst du die genaue Stelle und Tiefe. Dann gräbst du die Person mit der Schaufel aus.",
      ),
      t(
        "挖最花时间。所以从低处往里进，雪往后拨，几个人轮着来。",
        "Digging takes the longest. That is why you go in from below, push the snow back and take turns.",
        "Das Graben dauert am längsten. Darum von unten hinein, den Schnee nach hinten und abwechseln.",
      ),
      t(
        "常听人说“有气囊、有反光片就够了”。气囊只是让人不那么容易埋深，反光片要专业队的机器才找得到。三件套每个人都要带。",
        "People say an airbag and a reflector are enough. The airbag only makes a deep burial less likely, and the reflector needs a rescue team's detector. Everyone carries all three tools.",
        "Oft heißt es, Airbag und Reflektor reichten. Der Airbag macht nur eine tiefe Verschüttung unwahrscheinlicher, und den Reflektor findet nur das Gerät der Bergrettung. Alle drei Geräte gehören zu jeder Person.",
      ),
    ],
    blocks: [
      {
        title: t("带什么，各干什么", "What to carry, and what it does", "Was du mitnimmst und wozu"),
        text: t(
          "为什么说头 10 分钟：瑞士 1981–2020 年的统计里，10 分钟内救出来的约九成活着，10 到 30 分钟之间救出来的约三成。",
          "Why ten minutes: in Switzerland from 1981 to 2020, about nine in ten people freed within ten minutes lived. Of those freed between ten and thirty minutes it was about three in ten.",
          "Warum zehn Minuten: In der Schweiz überlebten 1981 bis 2020 rund neun von zehn, die in den ersten zehn Minuten befreit wurden. Nach zehn bis dreißig Minuten waren es noch etwa drei von zehn.",
        ),
        rows: [
          {
            head: t("雪崩收发器", "Transceiver (beacon)", "LVS-Gerät"),
            body: t(
              "平时一直在发射；有人被埋，其余的人切到搜索，找出大概位置。",
              "It sends all day. If someone is buried, the others switch to search and find the area.",
              "Sendet den ganzen Tag. Ist jemand verschüttet, suchen die anderen damit den Bereich ab.",
            ),
          },
          {
            head: t("探杆", "Probe", "Sonde"),
            body: t(
              "找出准确的位置和深浅，至少约 240 厘米长。",
              "Finds the exact spot and depth. About 240 cm long or more.",
              "Findet die genaue Stelle und Tiefe. Ab etwa 240 cm Länge.",
            ),
          },
          { head: t("雪铲", "Shovel", "Schaufel"), body: t("把人挖出来，要金属的。", "Gets them out. Take a metal one.", "Zum Ausgraben. Aus Metall.") },
          {
            head: t("气囊背包", "Airbag pack", "Airbag-Rucksack"),
            body: t(
              "充气后不那么容易埋深。补充，不能代替前三样。",
              "Once inflated, it makes a deep burial less likely. An addition to the three, never instead of them.",
              "Aufgeblasen macht er eine tiefe Verschüttung unwahrscheinlicher. Eine Ergänzung, kein Ersatz.",
            ),
          },
          {
            head: t("RECCO 反光片", "RECCO reflector", "RECCO-Reflektor"),
            body: t(
              "缝在衣服里，要专业救援队的探测器才找得到。",
              "Sewn into clothing. Only a rescue team's detector can find it.",
              "In der Kleidung eingenäht. Nur der Detektor der Bergrettung findet ihn.",
            ),
          },
        ],
      },
      {
        title: t("求救电话", "Who to call", "Notrufnummern"),
        text: t("出发前，把雪场巡逻队的电话也存好。", "Before you set out, save the resort patrol's number too.", "Speichere vorher auch die Nummer der Pistenrettung."),
        rows: [
          { head: t("欧洲", "Europe", "Europa"), body: t("112", "112", "112") },
          {
            head: t("瑞士", "Switzerland", "Schweiz"),
            body: t("在瑞士境内打 1414（Rega），瓦莱州 144，112 也行", "Inside Switzerland 1414 (Rega), in Valais 144; 112 works too", "In der Schweiz 1414 (Rega), im Wallis 144; 112 geht auch"),
          },
          { head: t("奥地利", "Austria", "Österreich"), body: t("140（福拉尔贝格州 144）", "140 (Vorarlberg 144)", "140 (Vorarlberg 144)") },
          { head: t("意大利", "Italy", "Italien"), body: t("112，有的地区 118", "112, in some regions 118", "112, in manchen Regionen 118") },
          { head: t("美国、加拿大", "USA, Canada", "USA, Kanada"), body: t("911", "911", "911") },
          { head: t("日本", "Japan", "Japan"), body: t("110 警察，119 急救", "110 police, 119 ambulance", "110 Polizei, 119 Rettung") },
          { head: t("中国", "China", "China"), body: t("120 急救，110 报警", "120 ambulance, 110 police", "120 Rettung, 110 Polizei") },
        ],
      },
      {
        title: t("对直升机打手势", "Signals to a helicopter", "Zeichen für den Hubschrauber"),
        rows: [
          {
            head: t("Y：要帮忙", "Y: yes, we need help", "Y: Ja, wir brauchen Hilfe"),
            body: t("两臂斜着往上举。", "Both arms up and out.", "Beide Arme schräg nach oben."),
          },
          {
            head: t("N：不需要", "N: no help needed", "N: Nein, keine Hilfe"),
            body: t("一臂斜着往上，一臂斜着往下。", "One arm up, the other down, in one line.", "Ein Arm schräg nach oben, der andere nach unten."),
          },
        ],
        text: t("不要挥手。站在原地，听机组的。", "Don't wave. Stay where you are and do as the crew says.", "Nicht winken. Stehen bleiben und tun, was die Crew sagt."),
      },
    ],
    drill: [
      t(
        "先上一天救援课。之后每个雪季练几次：一个人把收发器藏进雪里，一个人找，掐表。",
        "Take a one-day rescue course first. Then practise a few times every season: one hides a transceiver in the snow, the other finds it against the clock.",
        "Mach zuerst einen Rettungskurs. Danach jede Saison ein paar Mal üben: Eine Person vergräbt ein Gerät im Schnee, die andere sucht es auf Zeit.",
      ),
    ],
    pass: [
      t(
        "能按顺序说出七步：记住人在哪消失、确认安全再分工并报警、搜、探、挖、先露出头并看呼吸、保暖",
        "You can list the seven steps in order: remember where they disappeared, check for danger, assign roles and call for help, search, probe, dig, free the head and check breathing, keep them warm.",
        "Du kannst die sieben Schritte der Reihe nach nennen: Verschwindepunkt merken, Gefahr prüfen, Aufgaben verteilen und Notruf, suchen, sondieren, graben, Kopf freilegen und Atmung prüfen, warm halten.",
      ),
    ],
    safety: [
      t(
        "看完不等于会。救援要上课、反复练；出雪场边界，要有受过训练的人带。",
        "Reading this is not training. Rescue takes a course and practice, and beyond the resort boundary you need someone trained to lead you.",
        "Gelesen ist nicht gekonnt. Retten lernst du im Kurs und durch Üben, und außerhalb des Skigebiets brauchst du jemanden mit Ausbildung, der führt.",
      ),
      t(
        "上方还会塌，就先顾自己，只报警。",
        "If more can come down from above, protect yourselves and only call for help.",
        "Kann von oben noch etwas kommen, schützt euch selbst und schlagt nur Alarm.",
      ),
      t(
        "要找的人都定位到了，所有收发器马上切回发射，关掉的也打开，防备再塌。",
        "Once everyone missing has been located, switch every transceiver back to send, including any turned off, in case more snow comes down.",
        "Sind alle Vermissten geortet, sofort alle LVS-Geräte wieder auf Senden stellen, auch die ausgeschalteten, falls noch etwas nachkommt.",
      ),
      t(
        "每次出发前，全队一个个检查：每台收发器都在发射。手机离收发器至少 20 厘米，搜索时关机。",
        "Before every outing check one after the other that each transceiver is sending. Keep your phone at least 20 cm away from it, and turn it off to search.",
        "Vor jeder Tour nacheinander prüfen, dass jedes Gerät sendet. Das Handy mindestens 20 cm davon weg, beim Suchen ausgeschaltet.",
      ),
    ],
    src: ["SLF-accident", "SLF-leaflet", "AvCan-rescue", "AvCan-fine", "AvCan-dig", "DAV-search", "DAV-dig", "DAV-gear", "DAV-checklist", "AvO-probe", "AvO-recco", "UIAA-beacon", "rauch-2024", "ICAR-medical", "ICAR-numbers", "rega", "rega-signs", "parks-signs", "JNTO-emergency"],
  },
  {
    id: "guide",
    level: "powder",
    title: t("跟向导滑道外", "Off the piste with a guide", "Mit Guide abseits der Piste"),
    lead: t(
      "第一次滑道外，要有向导或受过道外培训的教练带队。这课讲怎么找人、当天怎么安排、跟队滑要守哪些规矩。",
      "For your first time off-piste, go with a guide or an instructor trained in off-piste riding. Learn how to choose one, what to expect and how to ride with the group.",
      "Geh beim ersten Mal nur mit einem Guide oder einer Lehrkraft mit Freeride-Ausbildung ins freie Gelände. Hier erfährst du, wie du sie auswählst, wie der Tag abläuft und welche Regeln gelten.",
    ),
    parts: [
      {
        scene: "guided",
        steps: [
          {
            id: "check",
            name: t("出发前，收发器一个个过", "Check every transceiver first", "Erst jedes LVS-Gerät prüfen"),
            text: t(
              "一个个从向导身边滑过去。每台收发器都在发射，才出发。",
              "Slide past the guide one at a time. You set off only when every transceiver is sending.",
              "Fahrt einzeln am Guide vorbei. Erst wenn jedes Gerät sendet, geht es los.",
            ),
          },
          {
            id: "wait",
            name: t("向导先滑，别人等着看", "The guide goes first, you watch", "Der Guide fährt vor, ihr schaut zu"),
            text: t(
              "向导第一个下去。其余的人站在指定的安全处，看着向导，谁也不动。",
              "The guide goes down first. Everyone else stands in the safe spot they were shown, watches, and stays put.",
              "Der Guide fährt zuerst. Alle anderen stehen an der gezeigten sicheren Stelle, schauen zu und bleiben dort.",
            ),
          },
          {
            id: "one",
            name: t("举手了，才下去一个", "At the sign, one goes", "Auf das Zeichen fährt eine Person"),
            text: t(
              "向导举手或喊了，才下去一个人。贴着向导的线滑，不往两边去。",
              "One rider goes when the guide raises an arm or calls. Keep close to the guide's line and don't wander off to the sides.",
              "Hebt der Guide den Arm oder ruft, fährt eine Person. Bleib nah an der Spur des Guides und weich nicht zur Seite aus.",
            ),
          },
          {
            id: "stop",
            name: t("停在向导上面或旁边", "Stop above or beside the guide", "Oberhalb oder neben dem Guide anhalten"),
            text: t(
              "停在向导指的地方，别滑到更下面去。站稳了，再轮到下一个。",
              "Stop where the guide shows you, never further down. Once you stand still, the next one comes.",
              "Halt dort an, wo der Guide es zeigt, nie weiter unten. Stehst du, kommt die nächste Person.",
            ),
          },
        ],
        mistakes: [
          {
            id: "pass",
            name: t("越过向导先滑下去", "Riding on past the guide", "Am Guide vorbeifahren"),
            look: t(
              "看见好雪，没等信号就滑过去，停在了坡底。那里向导还没看过，上面一塌，雪正好冲到那儿。",
              "You see good snow, ride on without the sign and stop at the foot of the slope. The guide has not looked at that place yet, and if the slope goes, that is where the snow ends up.",
              "Du siehst guten Schnee, fährst ohne Zeichen weiter und hältst am Hangfuß. Dort hat der Guide noch nichts geprüft, und bricht der Hang, landet der Schnee genau da.",
            ),
            fix: t(
              "停在向导上面或旁边。再往下，等向导先走。",
              "Stop above or beside the guide. Go further only after them.",
              "Oberhalb oder neben dem Guide anhalten. Weiter hinunter erst, wenn der Guide vorgefahren ist.",
            ),
          },
          {
            id: "bunch",
            name: t("一群人挤着一起下", "All going down together", "Alle fahren zusammen"),
            look: t(
              "几个人同时压在一片雪上。出了事就一起出事，没人能救。",
              "Several people load the same snow at once. If it goes, it takes all of them, and nobody is left to help.",
              "Mehrere belasten gleichzeitig denselben Schnee. Bricht er, trifft es alle, und niemand kann helfen.",
            ),
            fix: t(
              "一次一个人，其余的在安全处看着。",
              "One at a time. The others watch from the safe spot.",
              "Immer nur eine Person. Die anderen schauen von der sicheren Stelle zu.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "在向导指定的地方停，停在向导上方或旁边，别滑到下方去。",
        "Stop where the guide tells you to, above or beside them. Don’t ride past them.",
        "Halt an der Stelle, die dir der Guide zeigt, oberhalb oder neben ihm. Fahr nicht an ihm vorbei.",
      ),
      t(
        "一次一个人，雪面承受的压力小些。其余的人在安全处看着，万一有人被埋，还能帮忙。",
        "Riding one at a time puts less load on the snow. The others watch from a safe spot so they can help if someone gets buried.",
        "Wenn ihr einzeln fahrt, belastet ihr die Schneedecke weniger. Die anderen beobachten die Fahrt von einem sicheren Platz aus und können helfen, falls jemand verschüttet wird.",
      ),
      t(
        "常听人说“跟着别人的痕迹滑就行”。痕迹只说明有人滑过，不说明雪稳。",
        "People say you can just follow the tracks. Tracks only show that someone rode there, not that the snow is stable.",
        "Oft heißt es, man könne einfach den Spuren folgen. Spuren zeigen nur, dass dort jemand gefahren ist, nicht, dass der Schnee hält.",
      ),
    ],
    blocks: [
      {
        title: t("谁能带", "Who may lead you", "Wer dich führen darf"),
        rows: [
          {
            head: t("IFMGA 山地向导", "IFMGA mountain guide", "Bergführer/in IVBV"),
            body: t(
              "也写 UIAGM、IVBV，国际上最高的资质，冰川上也能带。只有考过的人能戴那枚徽章，成员协会的名单在 ifmga.net 上。",
              "Also written UIAGM or IVBV. The highest international qualification, glaciers included. Only certified guides may wear the badge; ifmga.net lists the member associations.",
              "Auch IFMGA oder UIAGM. Die höchste internationale Qualifikation, auch für Gletscher. Nur Geprüfte tragen das Abzeichen; die Mitgliedsverbände stehen auf ifmga.net.",
            ),
          },
          {
            head: t("受过道外培训的教练", "Instructor trained for off-piste", "Lehrkraft mit Freeride-Ausbildung"),
            body: t(
              "滑雪和单板教练能带到哪，各国规定不同，一般不上冰川。",
              "How far ski and snowboard instructors may take you differs from country to country. Glaciers are mostly out.",
              "Wie weit Ski- und Snowboardlehrkräfte führen dürfen, regelt jedes Land anders. Gletscher gehören meist nicht dazu.",
            ),
          },
          {
            head: t("滑得好的朋友", "A friend who rides well", "Jemand, der gut fährt"),
            body: t(
              "不算。要的是受过雪崩训练、会带队的人。",
              "Does not count. You need someone trained in avalanches and in leading a group.",
              "Zählt nicht. Es braucht jemanden mit Ausbildung in Lawinenkunde und im Führen.",
            ),
          },
          {
            head: t("中国的“高山向导”", "China's “high-mountain guides”", "Chinas „Hochgebirgsführer“"),
            body: t(
              "带人登高海拔雪山的，不是滑道外的向导。",
              "They lead climbs on very high peaks. That is not a guide for riding off the piste.",
              "Sie führen Besteigungen sehr hoher Berge. Für das Fahren abseits der Piste ist das keine Qualifikation.",
            ),
          },
        ],
      },
      {
        title: t("预订前问清楚", "Ask before you book", "Vor dem Buchen fragen"),
        items: [
          t("有什么证件，属于哪个协会？", "Which certificate, and which association?", "Welcher Ausweis, welcher Verband?"),
          t("有没有责任险？", "Is there liability insurance?", "Gibt es eine Haftpflichtversicherung?"),
          t("一个人带几个？", "How many people per guide?", "Wie viele Personen pro Guide?"),
          t("要带什么装备，能不能租？", "What gear do I need, and can I rent it?", "Welche Ausrüstung brauche ich, kann ich sie leihen?"),
          t("要滑到什么水平？", "How well do I have to ride?", "Wie gut muss ich fahren?"),
          t("天气或雪况不行，怎么改期、退款？", "If weather or snow is wrong, what about another date or a refund?", "Was ist bei schlechtem Wetter oder Schnee: neuer Termin, Geld zurück?"),
        ],
      },
      {
        title: t("三种地方，差得很远", "Three places, very different", "Drei Bereiche, große Unterschiede"),
        text: t(
          "这是德国、奥地利、瑞士的分法，别处问雪场。出界只走开放的出口。绳子不钻，口子关了就不出去。",
          "This is how Germany, Austria and Switzerland divide it; elsewhere ask the resort. Leave only through an open gate. Never under a rope, and not when the gate is closed.",
          "So teilen es Deutschland, Österreich und die Schweiz ein; anderswo frag im Skigebiet nach. Das Gebiet nur durch ein offenes Tor verlassen. Nie unter dem Seil durch, und nicht, wenn das Tor zu ist.",
        ),
        rows: [
          {
            head: t("雪道", "Piste", "Piste"),
            body: t("有标记，压过雪，防雪崩，有人巡查。", "Marked, groomed, protected from avalanches and checked.", "Markiert, präpariert, vor Lawinen gesichert und kontrolliert."),
          },
          {
            head: t("有标记的路线", "Marked route", "Markierte Route"),
            body: t("防雪崩，但不压雪、不巡查。", "Protected from avalanches, but not groomed or patrolled.", "Vor Lawinen gesichert, aber weder präpariert noch kontrolliert."),
          },
          {
            head: t("道外", "Off the piste", "Abseits"),
            body: t("什么都没有，哪怕离雪道只有一米。", "Nothing of the kind, even one metre from the piste.", "Nichts davon, auch nur einen Meter neben der Piste."),
          },
        ],
      },
    ],
    drill: [
      t(
        "第一次约一天就好。前一晚把三件套各用一遍：收发器切到搜索，再切回发射；探杆接起来，雪铲装好。",
        "One day is enough for the first time. The evening before, use each tool once: switch the transceiver to search and back to send, put the probe together, assemble the shovel.",
        "Fürs erste Mal reicht ein Tag. Am Vorabend jedes Gerät einmal benutzen: LVS-Gerät auf Suchen und wieder auf Senden stellen, Sonde zusammenstecken, Schaufel aufbauen.",
      ),
    ],
    pass: [
      t(
        "说得出三件事：什么时候能下去，几个人下，停在哪",
        "You can say three things: when to go, how many go, and where to stop",
        "Du kannst drei Dinge sagen: wann du fährst, wie viele fahren und wo du anhältst",
      ),
    ],
    safety: [
      t(
        "看完不等于会。出雪场边界，要有受过训练的人带。",
        "Reading this is not training. Beyond the resort boundary you need someone trained to lead you.",
        "Gelesen ist nicht gekonnt. Außerhalb des Skigebiets brauchst du jemanden mit Ausbildung, der führt.",
      ),
      t(
        "如实说自己的水平、体力和伤。不想滑这段就说，跟向导商量怎么走。",
        "Be honest about how you ride, your fitness and any injury. If you don’t want to ride a section, tell the guide and discuss your options.",
        "Sag ehrlich, wie gut du fährst, wie fit du bist und ob du verletzt bist. Wenn du einen Abschnitt nicht fahren willst, sag es dem Guide und besprich mit ihm, wie es weitergeht.",
      ),
      t(
        "收发器、探杆、雪铲每个人都带，也都要会用，有向导也一样。",
        "Everyone carries transceiver, probe and shovel and knows how to use them, guide or no guide.",
        "Alle tragen LVS-Gerät, Sonde und Schaufel und können damit umgehen, auch mit Guide.",
      ),
      t(
        "安全由向导定。说掉头，就掉头。",
        "Safety is the guide's decision. If they say turn back, you turn back.",
        "Über die Sicherheit entscheidet der Guide. Heißt es umkehren, kehrt ihr um.",
      ),
    ],
    src: ["IFMGA-badge", "IFMGA-members", "BMG-guide", "IFMGA-platform", "SBFI-instructor", "DSLV-offpiste", "SLF-prevention", "SLF-leaflet", "DAV-checklist", "AvCan-travel", "ACMG-risk", "snowmag-guide", "chamonix-guide", "hakuba-tips", "niseko-rules", "bfu-tracks", "GNFAC-tracks", "china-guides"],
  },
];

/** What these lessons cite and no lesson before them does */
export const POWDER_REFS: Record<string, SnowRef> = {
  "CASI-powder": {
    text: "CASI. Riding powder for the first time. Article by Yukiko Kawada. Checked January 2027.",
    url: "https://casi-acms.com/?p=18156",
  },
  "nash-powder": {
    text: "Snow Magazine. Snowboard masterclass: how to ride powder. Mike Walker with Alyn Nash. Checked January 2027.",
    url: "https://www.snowmagazine.com/features/skills/snowboard-masterclass-how-to-ride-powder",
  },
  "burton-powder": {
    text: "Burton. How to snowboard in powder. Checked January 2027.",
    url: "https://www.burton.com/blogs/the-burton-blog/how-to-snowboard-in-powder",
  },
  "CMH-up": {
    text: "CMH Heli-Skiing. Getting up in deep snow on a snowboard. Checked January 2027.",
    url: "https://stories.cmhheli.com/?p=93",
  },
  "DSLV-offpiste": {
    text: "Deutscher Skilehrerverband (DSLV). Merkblatt Befahren ungesicherter Skiräume. 2020.",
    url: "https://skilehrerverband.de/wp-content/uploads/2023/05/Merkblatt-Befahren-ungesicherter-Skiraeume_01.09.2020.pdf",
  },
  "BFU-offpiste": {
    text: "Beratungsstelle für Unfallverhütung (BFU). Sicherheitstipps abseits der Piste. March 2026.",
    url: "https://www.bfu.ch/media/dltfqzwe/sitipp_abseits-piste__2026_03_de.pdf",
  },
  "SLF-duties": {
    text: "Schweizer J, et al. Sorgfaltspflichten in Schneesportgebieten. WSL Berichte 182. 2025;133-137.",
    url: "https://www.slf.ch/fileadmin/user_upload/WSL/Mitarbeitende/schweizj/Schweizer_etal_Sorgfaltspflichten_Schneesportgebiete_LuR_2025.pdf",
  },
  "NSAA-deep": {
    text: "National Ski Areas Association (NSAA). Tree well and deep snow safety. Checked January 2027.",
    url: "https://www.nsaa.org/NSAA/Safety/Tree_Well_Deep_Snow_Safety.aspx",
  },
  "baugher-2012": {
    text: "Baugher P. Snow immersion suffocation in the United States. International Snow Science Workshop. 2012;220-226.",
    url: "https://arc.lib.montana.edu/snow-science/objects/issw-2012-220-226.pdf",
  },
  "deep-snow-safety": {
    text: "Deep Snow Safety. What to do in a snow immersion situation. Checked January 2027.",
    url: "https://deepsnowsafety.org/what-to-do-in-a-snow-immersion-situation/",
  },
  "sunpeaks-glades": {
    text: "Sun Peaks Resort. Glade skiing and riding. Checked January 2027.",
    url: "https://www.sunpeaksresort.com/ski-ride/winter-safety-risk-awareness/glade-skiing-and-riding",
  },
  "whistler-tree-wells": {
    text: "Whistler Blackcomb. Tree well safety. Checked January 2027.",
    url: "https://www.whistlerblackcomb.com/travel-guide/tree-well-safety.aspx",
  },
  "KFV-tree-wells": {
    text: "Kuratorium für Verkehrssicherheit (KFV). Ersticken im Tiefschnee: eine unterschätzte Gefahr. 2022.",
    url: "https://www.kfv.at/ersticken-im-tiefschnee-eine-unterschaetzte-gefahr/",
  },
  "forest-act-at": {
    text: "Republik Österreich. Forstgesetz 1975, § 33. Rechtsinformationssystem des Bundes. Checked January 2027.",
    url: "https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10010371&Paragraf=33",
  },
  "forest-skiing-at": {
    text: "Republik Österreich, Landwirtschaftsministerium (BMLUK). Schifahren im Wald. Checked January 2027.",
    url: "https://www.bmluk.gv.at/themen/wald/wald-freizeit/verhalten_wald/schifahrenimwald.html",
  },
  "wildlife-zones-ch": {
    text: "Wildruhezonen Schweiz. Rechtsgrundlagen. Checked January 2027.",
    url: "https://www.wildruhezonen.ch/wildruhezonen/rechtsgrundlagen",
  },
  "tree-well-rescue": {
    text: "College of the Rockies (MAST), CMH Heli-Skiing. Tree well rescue research report. 2019.",
    url: "https://cotr.bc.ca/wp-content/uploads/MAST-CMH-TreeWell-Rescue-Research-Report-2019-V2.pdf",
  },
  "EAWS-scale": {
    text: "European Avalanche Warning Services (EAWS). Avalanche Danger Scale. Checked January 2027.",
    url: "https://www.avalanches.org/standards/avalanche-danger-scale/",
  },
  "EAWS-problems": {
    text: "EAWS. Avalanche Problems. Checked January 2027.",
    url: "https://www.avalanches.org/standards/avalanche-problems/",
  },
  "SLF-levels": {
    text: "WSL Institute for Snow and Avalanche Research (SLF). Gefahrenstufen. Checked January 2027.",
    url: "https://www.slf.ch/de/lawinenbulletin-und-schneesituation/wissen-zum-lawinenbulletin/gefahrenstufen/",
  },
  "SLF-bulletin": {
    text: "SLF. The avalanche bulletin. Checked January 2027.",
    url: "https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/about-the-avalanche-bulletin/the-avalanche-bulletin/",
  },
  "SLF-leaflet": {
    text: "SLF, Kern-Ausbildungsteam Lawinenprävention (KAT). Achtung Lawinen! Leaflet. 2022. Checked January 2027.",
    url: "https://www.wsl.ch/fileadmin/user_upload/SLF/Lawinen/Lawinenkunde_und_Praevention/KAT/20221006_Lawinenfolder_d_web.pdf",
  },
  "DAV-slab": {
    text: "Deutscher Alpenverein (DAV). Hintergrundwissen Schneebrettlawinen. 2023. Checked January 2027.",
    url: "https://www.alpenverein.de/artikel/hintergrundwissen-schneebrettlawinen_d2261df8-7580-4441-a25f-2f7fe702daeb",
  },
  "DAV-report": {
    text: "DAV. Lawinenlagebericht: Aufbau, Möglichkeiten, Grenzen. 2022. Checked January 2027.",
    url: "https://www.alpenverein.de/artikel/lawinenlagebericht-aufbau-moeglichkeiten-grenzen_9eef6773-f5b8-40c6-b24a-ecfa7ecaa3d2",
  },
  "DAV-resort": {
    text: "DAV. Lawinengefahr im Skigebiet. 2022. Checked January 2027.",
    url: "https://www.alpenverein.de/artikel/lawinengefahr-im-skigebiet_3c97f96f-9879-43dc-b821-a01eeda68d1d",
  },
  "AvCan-start": {
    text: "Avalanche Canada. Avy Savvy: Introduction. Checked January 2027.",
    url: "https://avysavvy.avalanche.ca/en-ca/introduction",
  },
  "AvCan-slope": {
    text: "Avalanche Canada. Avy Savvy: Slope Angle. Checked January 2027.",
    url: "https://avysavvy.avalanche.ca/en-ca/slope-angle",
  },
  "AvCan-courses": {
    text: "Avalanche Canada. Get trained. Checked January 2027.",
    url: "https://avalanche.ca/training",
  },
  "AvO-remote": {
    text: "National Avalanche Center, avalanche.org. Avalanche Encyclopedia: Remote Trigger. Checked January 2027.",
    url: "https://avalanche.org/avalanche-encyclopedia/snowpack/avalanche/avalanche-release/remote-trigger/",
  },
  "AvO-scale": {
    text: "National Avalanche Center, avalanche.org. North American Public Avalanche Danger Scale. Checked January 2027.",
    url: "https://avalanche.org/avalanche-encyclopedia/human/resources/north-american-public-avalanche-danger-scale/",
  },
  "AvO-courses": {
    text: "American Avalanche Association, avalanche.org. Avalanche Courses. Checked January 2027.",
    url: "https://avalanche.org/avalanche-courses/",
  },
  "JAN-info": {
    text: "日本雪崩ネットワーク (JAN). 雪崩情報の使い方. Checked January 2027.",
    url: "https://nadare.jp/snow/avalanche_information.html",
  },
  "SLF-accident": {
    text: "SLF, KAT. Avalanche Accident. Leaflet. February 2026. Checked January 2027.",
    url: "https://www.slf.ch/fileadmin/user_upload/SLF/Lawinen/Lawinenkunde_und_Praevention/KAT/2026_KAT_Merkblatt_Lawinenunfall_EN.pdf",
  },
  "AvCan-rescue": {
    text: "Avalanche Canada. Avy Savvy: Companion Rescue. Checked January 2027.",
    url: "https://avysavvy.avalanche.ca/en-ca/companion-rescue",
  },
  "AvCan-fine": {
    text: "Avalanche Canada. Avy Savvy: Fine Search. Checked January 2027.",
    url: "https://avysavvy.avalanche.ca/en-ca/fine-search",
  },
  "AvCan-dig": {
    text: "Avalanche Canada. Avy Savvy: Shovelling. Checked January 2027.",
    url: "https://avysavvy.avalanche.ca/en-ca/shovelling",
  },
  "DAV-search": {
    text: "DAV. So geht das: Suche mit dem LVS-Gerät. 2024. Checked January 2027.",
    url: "https://www.alpenverein.de/artikel/so-geht-das-suche-mit-dem-lvs-gerat_fab8b1f8-840a-4ff6-86c0-ecb5f561dd41",
  },
  "DAV-dig": {
    text: "DAV. Sondieren und Ausgraben von Verschütteten. 2023. Checked January 2027.",
    url: "https://www.alpenverein.de/artikel/lvs-suche-sondieren-und-ausgraben_0dbfc49a-218c-4fb8-9761-0083e6ce1cc7",
  },
  "DAV-gear": {
    text: "DAV. Notfallausrüstung auf Skitour. 2026. Checked January 2027.",
    url: "https://www.alpenverein.de/artikel/notfallausrustung-auf-skitour_48adb433-d342-4885-96a2-8f5a193f09eb",
  },
  "DAV-checklist": {
    text: "DAV. Lawinen-Checkliste. December 2023. Checked January 2027.",
    url: "https://www.alpenverein.de/files/2312-lawinen-checkliste_ol.pdf",
  },
  "AvO-probe": {
    text: "National Avalanche Center, avalanche.org. Avalanche Encyclopedia: Pinpoint Probing. Checked January 2027.",
    url: "https://avalanche.org/avalanche-encyclopedia/human/companion-rescue/probing/pinpoint-probing/",
  },
  "AvO-recco": {
    text: "National Avalanche Center, avalanche.org. Avalanche Encyclopedia: RECCO. Checked January 2027.",
    url: "https://avalanche.org/avalanche-encyclopedia/human/gear/recco/",
  },
  "UIAA-beacon": {
    text: "International Climbing and Mountaineering Federation (UIAA). Electromagnetic interference in avalanche transceivers. 2023.",
    url: "https://www.theuiaa.org/documents/safety/UIAA-Avalanche-Beacons-Recommendation.pdf",
  },
  "rauch-2024": {
    text: "Rauch S, et al. Avalanche Survival Rates in Switzerland, 1981-2020. JAMA Network Open. 2024.",
    url: "https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2824053",
  },
  "ICAR-medical": {
    text: "International Commission for Alpine Rescue (ICAR). Medical management of avalanche victims: an updated recommendation. 2022.",
    url: "https://www.alpine-rescue.org/system/production/article/documents/file/004/418/c450e05585a019e3e8b3ee7ec42b80e5e17bd30f58e60de522f03952e0485eba/2022%20Final%20ICAR%20Medical%20Management%20of%20Avalanche%20victims%E2%80%93%20an%20updated%20recommendation.pdf",
  },
  "ICAR-numbers": {
    text: "ICAR. International Emergency Telephone Codes. December 2023.",
    url: "https://www.alpine-rescue.org/system/production/article/documents/file/004/712/8d909ca33b20a282e938e677c32ba7c165c300156fe7f7c35ee607ef15739d46/20231231-International%20Emergency%20Telephone%20Codes.pdf",
  },
  "rega-signs": {
    text: "Rega. How to raise the alarm correctly. 2025. Checked January 2027.",
    url: "https://rega.ch/en/news/news-from-the-world-of-rega/detail/how-to-raise-the-alarm-correctly",
  },
  "parks-signs": {
    text: "Parks Canada. Visitor safety rescue service. 2024. Checked January 2027.",
    url: "https://parks.canada.ca/pn-np/mtn/securiteenmontagne-mountainsafety/programme-program/res-sar",
  },
  "JNTO-emergency": {
    text: "Japan National Tourism Organization (JNTO). Emergency guide. Checked January 2027.",
    url: "https://www.jnto.go.jp/emergency/eng/mi_guide.html",
  },
  "IFMGA-badge": {
    text: "International Federation of Mountain Guides Associations (IFMGA). The IFMGA brand and badge. Checked January 2027.",
    url: "https://ifmga.net/about-ifmga/the-ifmga-brand-and-badge",
  },
  "IFMGA-members": {
    text: "IFMGA. Member Associations. Checked January 2027.",
    url: "https://ifmga.net/member-associations/member-associations",
  },
  "IFMGA-platform": {
    text: "East European Mountain Guides Association. The IFMGA Platform. 2018. Checked January 2027.",
    url: "https://www.eemga.org/about-eemga/the-ifmga-platform/",
  },
  "BMG-guide": {
    text: "British Mountain Guides. What is a Mountain Guide. 2017. Checked January 2027.",
    url: "https://www.bmg.org.uk/about-bmg/what-is-a-mountain-guide/",
  },
  "SBFI-instructor": {
    text: "Staatssekretariat für Bildung, Forschung und Innovation (SBFI). Schneesportlehrerin, Schneesportlehrer. March 2021.",
    url: "https://www.sbfi.admin.ch/dam/de/sd-web/mmUmK3q843iz/SchneesportlehrerIn_de.pdf",
  },
  "SLF-prevention": {
    text: "SLF. Avalanche science and prevention. Checked January 2027.",
    url: "https://www.slf.ch/en/avalanches/avalanche-science-and-prevention/",
  },
  "AvCan-travel": {
    text: "Avalanche Canada. Avy Savvy: Good Travel Habits. Checked January 2027.",
    url: "https://avysavvy.avalanche.ca/en-ca/good-travel-habits",
  },
  "ACMG-risk": {
    text: "Association of Canadian Mountain Guides (ACMG). Risk and Responsibility. Checked January 2027.",
    url: "https://acmg.ca/risk-and-responsibility/",
  },
  "snowmag-guide": {
    text: "Snow Magazine. How to ski with a guide. Checked January 2027.",
    url: "https://www.snowmagazine.com/features/skills/how-to-ski-with-a-guide",
  },
  "chamonix-guide": {
    text: "Chamonix Ski Guide. Security Information Sheet. 2025. Checked January 2027.",
    url: "http://www.chamonixskiguide.com/security-information-sheet",
  },
  "hakuba-tips": {
    text: "Hakuba Valley. Backcountry safety tips. 2023. Checked January 2027.",
    url: "https://www.hakubavalley.com/en/safetytips_en/backcountry/",
  },
  "niseko-rules": {
    text: "Niseko United. Niseko Rules. Checked January 2027.",
    url: "https://www.niseko.ne.jp/en/niseko-rules/",
  },
  "bfu-tracks": {
    text: "Beratungsstelle für Unfallverhütung (bfu). Schneeschuhlaufen: Mehr Sicherheit auf grossem Fuss. 2015.",
    url: "https://www.alpenverein.li/download_file/12108/298",
  },
  "GNFAC-tracks": {
    text: "Gallatin National Forest Avalanche Center (GNFAC). Saddle Peak 13. February 2010.",
    url: "https://mtavalanche.com/print/pdf/node/6825",
  },
  "china-guides": {
    text: "国家体育总局登山运动管理中心. 第五期初级高山向导培训班通知. August 2026.",
    url: "https://www.sport.gov.cn/dszx/n5414/c29863757/content.html",
  },
};
