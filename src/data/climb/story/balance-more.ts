import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const BALANCE_MORE_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "balance-smear": {
    why: {
      kind: "stay",
      works: { scene: "smear", beat: "hips" },
      text: t(
        "光墙上没有点，越怕越往墙上贴，脚就越滑。脚跟放低，胯挪到脚上，把鞋往墙里踩。",
        "No foothold, so you cling to the wall, and your feet slide. Heels low, hips over your feet, press in.",
        "Kein Tritt, also klammerst du, und die Füße rutschen. Fersen tief, Hüfte über die Füße, hineindrücken.",
      ),
      told: [
        t("往上两步，脚下只剩光墙", "Two steps up there is only bare wall", "Zwei Schritte weiter gibt es nur glatte Wand"),
        t("心里怕，身体贴上去", "Scared, you press yourself to it", "Aus Angst drückst du dich an sie"),
        t("脚就顺着墙往下滑", "And your foot slides down", "Und der Fuß rutscht ab"),
        t("脚跟放低，前脚掌贴平", "Heel low, ball of the foot flat", "Ferse tief, der Ballen liegt flach"),
        t("胯压到脚上，就站住了", "Hips over your feet, and you stand", "Hüfte über die Füße, und du stehst"),
      ],
      sure: t("脚放上光墙就没再挪，站起来也没滑。", "Your foot stays where you put it, even as you stand up.", "Der Fuß bleibt, wo du ihn hinsetzt, auch beim Aufstehen."),
      helps: t("斜板和大造型，脚下没有点", "slabs and volumes without footholds", "Platten und Volumen ohne Tritte"),
      when: t(
        "斜板和大块造型上最多。直壁上也用得到：一只脚在光墙上借一下力，另一只脚好踩高。",
        "Mostly on slabs and big volumes. On vertical walls too: one foot smears for a moment so the other can step up.",
        "Vor allem auf Platten und großen Volumen. Auch an der Senkrechten: Ein Fuß steht kurz auf Reibung, damit der andere höher kann.",
      ),
      after: {
        lesson: "feet-hips",
        text: t("有点可踩的时候，胯贴墙省手。没点可踩，胯反而要出来，把脚压进墙里。", "With a foothold, hips in spares your hands. Without one your hips come out, so the shoe is pressed into the wall.", "Auf einem Tritt schont die Hüfte an der Wand die Hände. Ohne Tritt muss sie heraus, damit der Schuh in die Wand drückt."),
      },
      care: t("脚滑没有预兆，先在低处练", "Feet slip without warning: stay low", "Füße rutschen plötzlich: unten üben"),
    },
    captions: {
      smear: {
        steps: {
          spot: t("看好落脚的地方：糙一点、缓一点。", "Pick your spot: rougher, or less steep.", "Such dir die Stelle aus: rauer oder flacher."),
          place: t("前脚掌贴上去，放下就不蹭。", "Lay the ball of the foot on, and do not shuffle.", "Leg den Ballen auf und rück nicht nach."),
          heel: t("脚跟放低，前掌全贴住。", "Drop the heel: all of the forefoot touches.", "Ferse senken: Der ganze Vorfuß liegt auf."),
          hips: t("胯离开墙，压到脚上。", "Hips away from the wall, over your feet.", "Hüfte weg von der Wand, über die Füße."),
          step: t("踩实一只，再动另一只，小步走。", "Stand on one foot, then move the other. Small steps.", "Belaste erst einen Fuß, dann den anderen. Kleine Schritte."),
        },
        slips: {
          hug: [
            t("身体贴着墙，脚顺着墙往下滑。", "You cling to the wall, and your foot slides down it.", "Du klebst an der Wand, und der Fuß rutscht ab."),
            t("胯挪出来，压到脚的上方。", "Bring your hips out, over your feet.", "Bring die Hüfte heraus, über die Füße."),
          ],
          tiptoe: [
            t("踮着脚，只剩一小点贴着，一动就掉。", "On tiptoe barely any rubber touches. Move, and you slip.", "Auf Zehenspitzen liegt wenig auf: Der Fuß hebelt ab."),
            t("脚跟沉下去，再动身体。", "Sink the heel, then move.", "Erst die Ferse senken, dann bewegen."),
          ],
          sit: [
            t("坐得太远，人全挂在手上。", "Too far out: you hang from your hands.", "Zu weit draußen: Du hängst an den Händen."),
            t("胯到脚的正上方就停。", "Stop when your hips are right above your feet.", "Hör auf, wenn die Hüfte genau über den Füßen ist."),
          ],
        },
      },
    },
  },
  "balance-stem": {
    why: {
      kind: "save",
      works: { scene: "stem", beat: "free" },
      text: t(
        "夹在墙角里只用手拽，胳膊很快没劲。两脚往两边的墙上一顶，腿就把人撑住，手能歇。",
        "Haul yourself up a corner and your arms give out. Press a foot against each wall and your legs hold you.",
        "Nur mit Ziehen werden in der Ecke die Arme müde. Drück je einen Fuß an jede Wand, und die Beine tragen.",
      ),
      told: [
        t("两面墙夹个角，没几个点", "A corner, and hardly any holds", "Eine Ecke, fast ohne Griffe"),
        t("盯着前面使劲拽，胳膊很快没劲", "You haul on what is there, and your arms tire", "Du ziehst am Griff, die Arme werden müde"),
        t("左脚蹬左墙，右脚蹬右墙", "One foot on each wall: press them apart", "Je ein Fuß an jede Wand, nach außen drücken"),
        t("松开一只手，人也不动", "Let a hand go, and nothing moves", "Lass eine Hand los, und nichts bewegt sich"),
        t("手掌一撑，脚就能往上走", "Push with your palm, and the foot can step up", "Stütz dich ab, und der Fuß kann höher"),
      ],
      sure: t("松开哪只手，身体都不动。", "Let go with either hand, and nothing moves.", "Lass eine Hand los, egal welche: Nichts bewegt sich."),
      helps: t("两面墙夹成的角", "inside corners", "Innenecken"),
      when: t(
        "墙拐角、两块相对的大造型之间都行。看到两边都能蹬，先想到腿，撑住了还能停下来歇。",
        "In corners, and between two big volumes that face each other. Whenever there is something to push against on both sides, think of your legs first. It is often a place to rest.",
        "In Ecken und zwischen zwei großen Volumen, die sich gegenüberliegen. Gibt es auf beiden Seiten etwas zum Dagegendrücken, denk zuerst an die Beine. Oft kann man dort rasten.",
      ),
      after: {
        lesson: "holds-direction",
        text: t("那一课手往一边拉，脚往反方向蹬。这一课是两只脚往两边蹬，撑稳了就能松开一只手。", "There your feet pushed against the pull of your hands. Here your feet push against each other, so a hand can let go.", "Dort drückten die Füße gegen den Zug der Hände. Hier drücken die Füße gegeneinander, und eine Hand kann los."),
      },
      care: t("脚一滑就收腿，两脚一起落垫", "Foot creeping? Legs together, land on both", "Rutscht ein Fuß: Beine zu, auf beiden landen"),
    },
    captions: {
      stem: {
        steps: {
          press: t("左脚蹬左墙，右脚蹬右墙，往外顶。", "Left foot left, right foot right: push outward.", "Linker Fuß links, rechter rechts: nach außen drücken."),
          free: t("松开一只手，人不动，就撑住了。", "Let a hand go. Nothing moves? Your legs have you.", "Eine Hand los. Nichts bewegt sich? Die Beine halten."),
          palm: t("右手掌在胯边按墙，右脚就轻了。", "Right palm into the wall by your hip: right foot goes light.", "Rechts neben der Hüfte abstützen: Der rechte Fuß wird leicht."),
          foot: t("右脚抬高一小步，再顶住。", "Right foot a little higher, and press again.", "Rechter Fuß ein Stück höher, wieder drücken."),
          other: t("换左手掌、左脚，再来一次。", "Now the left palm and the left foot.", "Jetzt die linke Hand und der linke Fuß."),
        },
        slips: {
          hands: [
            t("只用手拽，腿闲着，胳膊很快没劲。", "All arms, idle legs: you tire fast.", "Nur die Arme, die Beine tun nichts: schnell müde."),
            t("两条腿先顶住，手再放松。", "Press with both legs first, then relax your hands.", "Erst mit beiden Beinen drücken, dann Hände locker."),
          ],
          low: [
            t("脚太低太近，顶不住，往下滑。", "Too low, too close: no pressure, and you slide.", "Zu tief, zu eng: kein Druck, und du rutschst."),
            t("脚放高一点，分开一点，往墙里顶。", "Higher and wider, and press into the walls.", "Höher und weiter, und in die Wände drücken."),
          ],
          split: [
            t("劈得太开，哪只脚都抬不起来。", "Too wide: neither foot will come up.", "Zu weit gespreizt: Kein Fuß lässt sich heben."),
            t("先把两脚收近一点，再往上走。", "Bring your feet closer, then go up.", "Setz die Füße enger, dann geh höher."),
          ],
        },
      },
    },
  },
  "balance-layback": {
    why: {
      kind: "stay",
      works: { scene: "layback", beat: "push" },
      text: t(
        "只有一条竖边，没有脚点，光往下拽会滑。两手往外拉竖边，两脚往对面墙上蹬，人就挂住了。",
        "Just an upright edge. Pull down on it and you slip: pull out with your hands, press in with your feet.",
        "Nur eine senkrechte Kante, Zug nach unten rutscht ab. Zieh nach außen, drück mit den Füßen dagegen.",
      ),
      told: [
        t("只有一条竖边，没有脚点", "Just an upright edge, and no footholds", "Nur eine senkrechte Kante, kein Tritt"),
        t("弯着胳膊硬拉，走两步就胀", "Bent arms, two moves, and you are pumped", "Arme gebeugt, zwei Züge, und sie sind dick"),
        t("手臂伸直，屁股坐出去", "Straighten your arms and sit out", "Arme strecken und hinaussetzen"),
        t("手往外拉，脚往里蹬", "Hands pull out, feet push in", "Die Hände ziehen, die Füße drücken dagegen"),
        t("上面的手先走，下面的手和脚再跟", "Top hand, bottom hand, then your feet", "Obere Hand, untere Hand, dann die Füße"),
      ],
      sure: t("往上走的时候，手肘一直是直的。", "Your elbows stay straight all the way up.", "Die Ellbogen bleiben auf dem ganzen Weg gestreckt."),
      helps: t("竖着的长边，没有脚点", "long upright edges without footholds", "lange senkrechte Kanten ohne Tritte"),
      when: t(
        "墙角里的竖边、裂缝边，还有大造型的棱。看到一条能一直抓着往上的竖边，旁边又有墙可蹬，就是它。",
        "Edges in a corner, the rim of a crack, the side of a big volume. An upright edge you can follow with your hands, and a wall beside it to push on: that is where it fits.",
        "Kanten in einer Ecke, der Rand eines Risses, die Seite eines großen Volumens. Eine senkrechte Kante, an der du hochgreifen kannst, und daneben eine Wand zum Drücken: Da passt es.",
      ),
      after: {
        lesson: "holds-direction",
        text: t("竖着的点要往侧面拉，脚蹬反方向。这里把那一下连起来，一路走上去。", "An upright hold wants a sideways pull, with your feet pushing the other way. Here you string that together and walk up on it.", "Ein senkrechter Griff will seitlich gezogen werden, die Füße drücken dagegen. Hier reihst du das aneinander und gehst daran hoch."),
      },
      care: t("脚一滑会往侧面甩，两边留空", "If you slip you swing sideways: keep clear", "Beim Rutschen pendelst du seitlich: Platz lassen"),
    },
    captions: {
      layback: {
        steps: {
          grab: t("两手扣住竖边，手臂伸直。", "Both hands on the upright edge, arms long.", "Beide Hände an die senkrechte Kante, Arme lang."),
          lean: t("屁股往外坐，手上就有了拉力。", "Sit out to the side, and your hands pull.", "Setz dich seitlich hinaus, und die Hände ziehen."),
          push: t("手拉多少，脚就往对面蹬多少。", "Push with your feet as hard as your hands pull.", "Die Füße drücken so stark, wie die Hände ziehen."),
          walk: t("手、手、脚、脚，都是小步。", "Hand, hand, foot, foot: all small steps.", "Hand, Hand, Fuß, Fuß: lauter kleine Schritte."),
          stand: t("看到能踩的点，踩上去站直。", "A foothold at last: step on it and stand up.", "Endlich ein Tritt: Steig darauf und steh auf."),
        },
        slips: {
          bent: [
            t("弯着胳膊拉，走两步就胀。", "Bent arms: pumped after two moves.", "Gebeugte Arme: nach zwei Zügen dick."),
            t("手臂伸直，屁股坐出去。", "Straighten your arms and sit out.", "Streck die Arme und setz dich hinaus."),
          ],
          low: [
            t("脚太低，蹬不进墙里，往下滑。", "Feet too low: they cannot press in, and slide.", "Füße zu tief: Sie drücken nicht hinein und rutschen."),
            t("脚往上走一小步，再坐出去。", "Walk your feet up a little, then sit out again.", "Geh mit den Füßen etwas höher und lehn dich hinaus."),
          ],
          ball: [
            t("脚踩到手边，缩成一团，走不动了。", "Feet too close to your hands: too cramped to move.", "Füße bei den Händen: zusammengekauert und fest."),
            t("脚放低一点，踩得住就行。", "Let your feet down to where they just hold.", "Nimm die Füße tiefer, bis sie gerade noch halten."),
          ],
        },
      },
    },
  },
};
