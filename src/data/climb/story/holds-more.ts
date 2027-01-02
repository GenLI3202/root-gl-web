import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const HOLDS_MORE_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "holds-pockets": {
    why: {
      kind: "save",
      works: { scene: "pockets", beat: "level" },
      text: t(
        "洞里只进得去两三根手指，外面的一使劲就攥成拳，掌心容易拉伤。放松它们，跟洞里的对齐。",
        "Only two or three fingers fit. Ball the rest up and you can strain your palm. Keep them loose.",
        "Nur zwei, drei Finger passen. Ballst du die anderen, kann es in der Hand zerren. Lass sie locker.",
      ),
      told: [
        t("洞里塞不下四根手指", "Four fingers won't fit in this hole", "Ins Loch passen keine vier Finger"),
        t("一使劲，外面的就攥成拳", "You pull, and the others ball up", "Du ziehst, die anderen ballen sich"),
        t("掌心里的小肌肉被两头扯", "That strains a small muscle in the palm", "Das zerrt an einem kleinen Handmuskel"),
        t("放松外面的，跟洞里的手指对齐", "Loosen them, level with the ones inside", "Locker lassen, auf einer Höhe mit den anderen"),
        t("身体在洞下面，顺着洞口拉", "Hang below, and pull in line with the hole", "Häng darunter und zieh in Richtung des Lochs"),
      ],
      sure: t("抓着洞换脚，外面的手指不碰掌心。", "As you move your feet, the free fingertips stay off your palm.", "Beim Umsetzen berühren die freien Finger nie die Handfläche."),
      helps: t("只进得去两三根手指的洞", "holes for two or three fingers", "Löcher für zwei, drei Finger"),
      when: t(
        "石灰岩和岩馆里都有这种点。先挑能进三根手指的大洞练，两指洞等手指练结实了再碰。",
        "You find them on limestone and in gyms. Learn on big ones that take three fingers; leave two-finger pockets until your hands are used to hard pulling.",
        "Es gibt sie im Kalk und in der Halle. Lern an großen Löchern für drei Finger; Zweifingerlöcher haben Zeit, bis die Hände festes Ziehen gewohnt sind.",
      ),
      after: {
        lesson: "holds-edges",
        text: t("小边上学过：能开手就别全抠。洞里也一样，只是多了几根没事干的手指要管。", "On edges you learned to choose the open hand over the full crimp. It is the same in a pocket, only now there are idle fingers to look after.", "An Leisten hast du gelernt: lieber hängende Finger als aufgestellte. Im Loch gilt das auch, nur sind da noch Finger, die nichts zu tun haben."),
      },
      care: t("掌心刺痛或啪一响：松手就医", "Palm stings or pops: let go, see a doctor", "Stich oder Knall in der Hand: loslassen, zum Arzt"),
    },
    captions: {
      pockets: {
        steps: {
          three: t("先找大洞，三根手指塞到底。", "A big pocket first: three fingers, all the way in.", "Erst ein großes Loch: drei Finger, ganz hinein."),
          two: t("只够两根：用中指和无名指。", "Room for two: use the middle and ring finger.", "Platz für zwei: Mittel- und Ringfinger."),
          level: t("外面的手指跟着对齐，指尖放松。", "The others lie level with them, tips loose.", "Die anderen auf gleicher Höhe, die Kuppen locker."),
          line: t("人沉到洞下面，顺着洞口拉。", "Sink below the pocket and pull in line with it.", "Sink unter das Loch und zieh in seine Richtung."),
          easy: t("踩上更好的点站起来，手指就省力。", "Stand up on a better foothold: less load on your fingers.", "Steh auf einem besseren Tritt auf: Das entlastet die Finger."),
        },
        slips: {
          fist: [
            t("外面的手指攥成拳，掌心被扯着。", "The others ball up and strain your palm.", "Die anderen ballen sich und zerren in der Hand."),
            t("放松，跟洞里的手指对齐。", "Loosen them, level with the fingers inside.", "Locker lassen, auf einer Höhe mit denen im Loch."),
          ],
          twist: [
            t("身体甩到一边，手指别在洞沿上。", "You swing aside, and the fingers jam on the rim.", "Du pendelst weg, die Finger verkanten am Rand."),
            t("先把身体挪回洞的下面，再拉。", "Bring your body back below the pocket, then pull.", "Erst den Körper wieder unter das Loch, dann ziehen."),
          ],
          mono: [
            t("一根手指硬拉，全部力气都在它上面。", "One finger alone takes all the load.", "Ein Finger allein trägt die ganze Last."),
            t("换一个能进两三根手指的洞。", "Find a pocket that takes two or three.", "Such ein Loch für zwei oder drei Finger."),
          ],
        },
      },
    },
  },
  "holds-match": {
    why: {
      kind: "reach",
      works: { scene: "match", beat: "join" },
      text: t(
        "右手占着点，下一步又得用右手，就得先换手。第一只手靠一边抓，给另一只手留出位置。",
        "You need the hand you are holding with. Swap first: take one side and leave room for the other hand.",
        "Du brauchst die Hand, die gerade hält. Tausch zuerst: Greif auf einer Seite und lass der anderen Platz.",
      ),
      told: [
        t("下一个点，又得用右手去够", "The next move needs the right hand again", "Der nächste Zug braucht wieder die rechte Hand"),
        t("右手占了正中，左手没处放", "It sits in the middle. No room for the left", "Sie greift mittig. Kein Platz für die linke"),
        t("靠右边抓，左边空出来", "Take the right side and leave the left free", "Greif rechts und lass links frei"),
        t("左手并上来，抓稳了", "The left hand comes on, and holds", "Die linke Hand kommt dazu und hält"),
        t("右手就能走了", "Now the right hand can go", "Jetzt kann die rechte weiter"),
      ],
      sure: t("第一只手不用挪，另一只就放得下。", "The other hand fits without the first one moving.", "Die andere Hand passt, ohne dass die erste rückt."),
      helps: t("下一步又得用同一只手", "needing the same hand again", "wieder dieselbe Hand gefragt"),
      when: t(
        "横着爬，或者一连两个点都在同一边的时候。还有线的最后一个点，要两只手都抓稳才算爬完。",
        "When you climb sideways, or when two holds in a row lie on the same side. And on the last hold of a problem, which only counts once both hands have it.",
        "Beim Queren, oder wenn zwei Griffe hintereinander auf derselben Seite liegen. Und am letzten Griff: Der Boulder zählt erst, wenn beide Hände ihn halten.",
      ),
      after: {
        lesson: "holds-edges",
        text: t("一只手抓多紧已经知道了。现在同一个点要放两只手，抓在哪儿就有了讲究。", "You know how hard to hold with one hand. Now two hands share a hold, and where you take it starts to matter.", "Du weißt, wie fest eine Hand greift. Jetzt teilen sich zwei Hände einen Griff, und es zählt, wo du ihn nimmst."),
      },
      care: t("手指一疼就停", "A finger hurts on an edge: stop", "Finger tut weh: aufhören"),
    },
    captions: {
      match: {
        steps: {
          room: t("右手抓右半边，左边留着。", "Right hand on the right half. The left half stays free.", "Rechte Hand auf die rechte Hälfte, links bleibt frei."),
          feet: t("两脚往右挪，胯到点的正下方。", "Feet next, until your hips are below the hold.", "Jetzt die Füße, bis die Hüfte unter dem Griff ist."),
          join: t("左手并上来，两只手都抓稳。", "The left hand joins. Both hands hold.", "Die linke Hand kommt dazu. Beide Hände halten."),
          go: t("重量交给左手，右手再走。", "Weight on the left hand, then the right one goes.", "Gewicht auf die linke Hand, dann geht die rechte."),
          peel: t("点小，就一根手指一根手指换。", "On a small hold, swap finger by finger.", "An kleinen Griffen Finger für Finger tauschen."),
        },
        slips: {
          greedy: [
            t("右手占了正中，左手只搭得上两根。", "Right hand in the middle: only two left fingers fit.", "Rechts mittig gegriffen: Links passen nur zwei Finger."),
            t("伸手之前先想：左手放哪儿。", "Before you reach: where will the left hand go?", "Vor dem Greifen: Wo kommt die linke Hand hin?"),
          ],
          swing: [
            t("脚没跟过来，一松手人就甩开。", "The feet stayed behind: let go, and you swing off.", "Füße noch links? Lass los, und du pendelst weg."),
            t("先挪脚，胯到点的下面再换。", "Move your feet, get your hips below it, then swap.", "Erst die Füße, Hüfte unter den Griff, dann tauschen."),
          ],
          edge: [
            t("让得太多，右手只剩两根手指挂着。", "Too much room: you hang on by two fingers.", "Zu viel Platz gelassen: Du hängst an zwei Fingern."),
            t("四根手指先抓稳，剩下的再让出来。", "All four fingers on first, then make room.", "Erst alle vier Finger drauf, dann Platz machen."),
          ],
        },
      },
    },
  },
  "holds-cross": {
    why: {
      kind: "reach",
      works: { scene: "cross", beat: "over" },
      text: t(
        "左手的点太小，合不了手，下一个点又更靠左。右脚先迈过去，右胯贴墙，右手越过左臂去够。",
        "Too small to match, and the next hold is on the other side. Step through, hip in, cross over, unwind.",
        "Zu klein zum Matchen, und weiter geht es auf der anderen Seite. Fuß hinüber, Hüfte ran, kreuzen, lösen.",
      ),
      told: [
        t("点在左边，空着的是右手", "Next hold: left. Free hand: right", "Weiter geht es links, frei ist rechts"),
        t("硬伸差一截，人还往外转", "Reach face-on: short, and you swing open", "Frontal reicht es nicht, und du klappst auf"),
        t("右脚先迈过去，右胯贴墙", "Right foot across, right hip to the wall", "Rechter Fuß hinüber, rechte Hüfte an die Wand"),
        t("右手从左胳膊上面过去", "Right hand over the left arm", "Rechte Hand über den linken Arm"),
        t("左手抽出来，接着往前", "The left comes out, and on you go", "Die linke kommt heraus, und weiter"),
      ],
      sure: t("手伸过去时，右胯碰着墙。", "Your right hip touches the wall as you reach across.", "Beim Hinübergreifen berührt die rechte Hüfte die Wand."),
      helps: t("点太小，合不了手", "holds too small to match", "Griffe, zu klein zum Matchen"),
      when: t(
        "横着爬的线上最多。看线的时候想好每一步用哪只手：要用右手去够左手左边的点，就是要交叉了。",
        "Most of all on traverses. When you read a problem, count left and right: if the hand whose turn it is comes from the far side, you will cross.",
        "Vor allem beim Queren. Zähl beim Lesen links und rechts mit: Ist die Hand dran, die von der falschen Seite kommt, wird gekreuzt.",
      ),
      after: {
        lesson: "holds-match",
        text: t("放得下两只手，就合手。放不下，才轮到这一招。", "If two hands fit, match. This is for when they do not.", "Passen zwei Hände, dann matchst du. Das hier ist für den anderen Fall."),
      },
      care: t("先在离垫子近的地方练", "Practise close to the mat", "Nah an der Matte üben"),
    },
    captions: {
      cross: {
        steps: {
          see: t("点太小，放不下两只手。", "This hold is too small for two hands.", "Dieser Griff ist zu klein für zwei Hände."),
          foot: t("右脚先迈过去，用鞋外侧踩。", "Step the right foot across, on its outside edge.", "Setz den rechten Fuß hinüber, auf den Außenrist."),
          hip: t("右胯贴墙，胸口朝左。", "Right hip to the wall, chest to the left.", "Rechte Hüfte an die Wand, Brust nach links."),
          over: t("右手从左胳膊上面过去。", "Right hand over the left arm.", "Die rechte Hand über den linken Arm."),
          out: t("左手抽出来接下一个，胯转回来。", "The left hand goes on, and your hips turn back with it.", "Die linke greift weiter, und die Hüfte dreht mit zurück."),
          under: t("点偏低，就从左胳膊下面穿。", "If the hold is low, go under the left arm.", "Liegt der Griff tief, geh unter dem linken Arm durch."),
        },
        slips: {
          square: [
            t("胯正对着墙，差一截还往外转。", "Hips square: you are short, and swing open.", "Hüfte frontal: Es reicht nicht, und du klappst auf."),
            t("右胯先碰到墙，再伸手。", "Touch the wall with your right hip, then reach.", "Erst die rechte Hüfte an die Wand, dann greifen."),
          ],
          stuck: [
            t("脚没动，两只胳膊绞在一起。", "Your feet stayed put and your arms are knotted.", "Die Füße stehen noch, die Arme sind verknotet."),
            t("脚先过去，想好怎么解开再伸手。", "Feet first. Know how you will unwind.", "Erst die Füße. Und: Wie kommt der linke Arm wieder frei?"),
          ],
          twist: [
            t("转过头，背都对着墙了。", "Too far: your back is to the wall.", "Zu weit: Der Rücken zeigt zur Wand."),
            t("右胯碰到墙就停。", "Stop when your right hip touches the wall.", "Hör auf, sobald die rechte Hüfte die Wand berührt."),
          ],
        },
      },
    },
  },
};
