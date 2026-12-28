import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const STEEP_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "steep-angle": {
    why: {
      kind: "save",
      works: { scene: "steep", beat: "brace" },
      text: t(
        "墙越往外斜，身体越容易坠，脚一掉，手就累。收腹夹臀，用鞋尖往下、往里踩住。",
        "On a steep wall you sag and your feet slip off. Tighten up and press them onto the holds.",
        "Im Überhang sackst du durch, und die Füße gehen ab. Spann dich an und drück sie auf die Tritte.",
      ),
      told: [
        t("直壁上，胯贴过去就省力", "On a vertical wall, hips in saves strength", "An der Senkrechten spart Hüfte ran Kraft"),
        t("墙往外斜，身体一松就往下坠", "The wall leans over. Go slack, and you sag", "Die Wand hängt über. Locker sackst du durch"),
        t("脚踩不住，全吊在手上", "Your feet slip off, all on your hands", "Die Füße gehen ab, alles hängt an den Händen"),
        t("收腹夹臀，鞋尖往下往里踩", "Tighten belly and seat, press the toes in", "Bauch und Po fest, Zehen nach innen drücken"),
      ],
      sure: t("一只脚脱了能放回去，人不掉。", "A foot comes off, you put it back, and you stay on.", "Ein Fuß rutscht ab, du setzt ihn wieder auf und bleibst dran."),
      helps: t("墙往外倒的地方", "where the wall leans over you", "wo sich die Wand über dich neigt"),
      when: t(
        "墙往外斜的地方都用得上。身体收紧了，脚才帮得上忙。",
        "Wherever the wall leans out over you. Let your body go slack and all the weight is on your hands; hold it tight and your feet can help.",
        "Überall, wo sich die Wand über dich neigt. Wird der Körper schlaff, hängt alles an den Händen; hältst du ihn fest, helfen die Füße mit.",
      ),
      after: {
        lesson: "feet-hips",
        text: t("直壁上胯贴过去，重量就到脚上了。墙往外斜，光贴过去不够。", "On a vertical wall, moving your hips in puts the weight on your feet. When the wall leans out that is not enough: you have to tighten your body to keep the feet pressed on.", "An der Senkrechten bringt die Hüfte an der Wand das Gewicht auf die Füße. Neigt sich die Wand, reicht das nicht: Du musst den Körper anspannen, damit die Füße Druck behalten."),
      },
      care: t("仰着摔下来，也别用手去撑", "Falling backwards? Still no hands down", "Auch beim Sturz rücklings nicht abstützen"),
    },
    captions: {
      steep: {
        steps: {
          slab: t("墙向里靠，重量几乎都在脚上。", "The wall leans away: nearly all your weight is on your feet.", "Die Wand liegt nach hinten: Fast alles steht auf den Füßen."),
          vert: t("墙立直了，手开始分担重量。", "The wall stands up: your hands begin to carry.", "Die Wand steht senkrecht: Die Hände tragen mit."),
          steep: t("鞋尖扣住脚点，往下、往里踩。", "Dig your toes into the holds and press down and in.", "Krall die Fußspitzen ein und drück nach unten und innen."),
          brace: t("收腹夹臀，屁股不往下坠。", "Belly and seat tight. Your hips do not drop.", "Bauch und Po fest. Die Hüfte sackt nicht ab."),
          move: t("手松开的时候，两脚一直在踩。", "While a hand is off, both feet keep pressing.", "Greif mit links weiter und drück mit beiden Füßen."),
          recover: t("伸直胳膊，收紧肚子，右脚踩回原处。", "Foot off? Arms long, belly tight, put it back.", "Fuß ab? Arme lang, Bauch fest, wieder aufsetzen."),
        },
        slips: {
          sag: [
            t("身体一松，屁股坠下去，脚就滑了。", "You go slack, your hips sink and your feet slip.", "Du wirst schlaff, die Hüfte sinkt, die Füße rutschen."),
            t("想着用脚把墙往自己这边勾。", "Think of pulling the wall towards you with your feet.", "Stell dir vor, du ziehst die Wand mit den Füßen heran."),
          ],
          arms: [
            t("一直弯着胳膊拉，很快就没力了。", "Pulling with bent arms quickly tires them out.", "Mit gebeugten Armen gezogen, bist du schnell leer."),
            t("手臂能直就直，让腿和肚子出力。", "Keep the arms long. Let legs and belly do it.", "Arme lang lassen. Beine und Bauch arbeiten."),
          ],
        },
      },
    },
  },
  "steep-hooks": {
    why: {
      kind: "stay",
      works: { scene: "hooks", beat: "reach" },
      text: t(
        "墙往外斜，脚光往下踩，一松手人就荡出去。脚跟挂住往回拉，就像多了一只手。",
        "Feet that only push can’t stop a swing. Hook a heel and pull with it, like a third hand.",
        "Füße, die nur drücken, halten kein Pendeln auf. Zieh mit der Ferse, wie mit einer dritten Hand.",
      ),
      told: [
        t("墙往外斜，两只脚都踩稳了", "On a steep wall, both feet are on", "Im Überhang stehen beide Füße gut"),
        t("脚跟只搭着，一松手就荡开", "The heel just lies there: you swing out", "Die Ferse liegt nur da: Du pendelst weg"),
        t("把脚跟挂上旁边的大点", "Lay your heel on the big hold beside you", "Leg die Ferse auf den großen Griff"),
        t("脚跟往回拉，像多一只手", "Pull with it, like a third hand", "Zieh damit, wie mit einer dritten Hand"),
        t("再松开右手，身体稳住了", "Let go with your right hand, and you stay", "Löse die rechte Hand, und du bleibst dran"),
      ],
      sure: t("挂住脚跟，能松开一只手。", "With the heel hooked, you can let go with one hand.", "Mit eingehakter Ferse kannst du eine Hand lösen."),
      helps: t("仰角、墙边、顶沿", "overhangs, corners, the top edge", "Überhang, Kante, Dachrand"),
      when: t(
        "仰角上最常用，墙的边角和顶沿也用。旁边有个高一点的大点，就试试挂脚跟。",
        "Most of all on overhangs, but also at corners and at the lip of a roof. When there is a big foothold high up to one side, try your heel on it.",
        "Vor allem im Überhang, aber auch an Kanten und am Dachrand. Liegt seitlich weiter oben ein großer Tritt, versuch es dort mit der Ferse.",
      ),
      after: {
        lesson: "steep-angle",
        text: t("身体收紧，脚踩得住了。可脚只往下踩，手一松还是会荡出去。", "With your body tight the feet stay on. But they only push down, and you may still swing off when a hand lets go. A hooked foot can pull as well.", "Mit Körperspannung bleiben die Füße stehen. Aber sie drücken nur nach unten, und beim Loslassen pendelst du womöglich weg. Ein eingehakter Fuß kann auch ziehen."),
      },
      care: t("突然疼或听到啪的一声就停", "Sudden pain in knee or thigh: stop", "Plötzlicher Schmerz im Bein: sofort aufhören"),
    },
    captions: {
      hooks: {
        steps: {
          set: t("脚跟放到跟胯差不多高的大点上。", "Put your heel on a big hold at about hip height.", "Leg die Ferse auf einen großen Griff in Hüfthöhe."),
          pull: t("脚尖稍朝外，大腿后侧发力往回拉。", "Turn your toes slightly out and pull with your hamstrings.", "Fußspitze leicht nach außen, Ferse zu dir ziehen."),
          shift: t("重心往挂脚的那边移。", "Move your weight to the side of the hook.", "Verlagere dein Gewicht zur eingehakten Seite."),
          reach: t("右手往上够，右脚跟继续往回拉。", "Reach, and keep pulling with that leg.", "Greif weiter, das Bein zieht die ganze Zeit."),
          toe: t("右脚背向上顶住点的下沿，腿伸直。", "Or: the top of the foot under a hold, leg straight.", "Oder: Fußrücken unter einen Griff, Bein gestreckt."),
        },
        slips: {
          lazy: [
            t("脚跟放上去就不管了，等于没挂。", "You set the heel and forget it: no use at all.", "Ferse aufgelegt und vergessen: Das bringt nichts."),
            t("先拉紧，感觉到力了，再动手。", "Pull until you feel it hold, then move your hand.", "Erst ziehen, bis es hält, dann die Hand bewegen."),
          ],
          twist: [
            t("膝盖别着还猛拉，最容易拉伤。", "Hard pulling on a twisted knee is how it gets hurt.", "Hart ziehen mit verdrehtem Knie: So verletzt man sich."),
            t("膝盖和脚尖朝同一边，慢慢加力。", "Knee and toes point the same way. Build up slowly.", "Knie und Zehen in eine Richtung. Langsam steigern."),
          ],
        },
      },
    },
  },
  "steep-lock": {
    why: {
      kind: "reach",
      works: { scene: "lock", beat: "reach" },
      text: t(
        "下一个点还差一截，先试着把脚抬高。还是够不到，再弯起一条胳膊锁紧，慢慢去够。",
        "Still short? Try a higher foothold first. If that won’t do, lock one arm and reach slowly.",
        "Es fehlt noch etwas? Erst einen höheren Tritt suchen. Sonst einen Arm blockieren, langsam greifen.",
      ),
      told: [
        t("脚踩到最高了，还差一截", "Feet as high as they go, still too far", "Füße ganz oben, und es fehlt noch etwas"),
        t("肘往外撑，肩耸起来，锁不住", "Elbow out, shoulder up: it won’t hold", "Ellbogen raus, Schulter hoch: hält nicht"),
        t("拉上来，肘往里收，肩往下沉", "Pull up: elbow in, shoulder down", "Hochziehen: Ellbogen ran, Schulter tief"),
        t("人停住，另一只手慢慢够", "You are still. Reach slowly", "Du bist ruhig. Langsam greifen"),
      ],
      sure: t("右臂锁住，左手摸到下个点停一秒。", "You can lock off, touch the next hold and pause for a second.", "Du blockierst, tippst den Griff an und hältst 1 Sekunde inne."),
      helps: t("脚帮不上，点又小", "feet no help, a hold to take slowly", "Füße helfen nicht, der Griff ist klein"),
      when: t(
        "直壁或稍往外斜的墙上，脚已经踩到最高，下一个点又小，得慢慢够准的时候。",
        "On vertical and slightly overhanging walls, when your feet cannot go any higher and the next hold is small and has to be taken slowly and exactly. Whenever you can do without, do without.",
        "An der Senkrechten und leicht überhängend: wenn die Füße nicht höher können und der nächste Griff klein ist und langsam und genau genommen werden muss. Wo es ohne geht, lass es.",
      ),
      after: {
        lesson: "feet-stand",
        text: t("先试“腿推上去”。腿蹬到头还差一截，才轮到锁定。", "Try pushing up from your legs first. Only when they are fully straight and it is still not enough do you stop on a bent arm.", "Versuch erst, aus den Beinen zu steigen. Erst wenn sie gestreckt sind und noch etwas fehlt, hältst du am gebeugten Arm."),
      },
      care: t("肘或肩疼就停", "Stop if an elbow or shoulder hurts", "Bei Schmerz in Ellbogen oder Schulter aufhören"),
    },
    captions: {
      lock: {
        steps: {
          feet: t("先看看脚，还能不能再高一步。", "Look at your feet first: can one go any higher?", "Schau erst auf die Füße: Geht einer noch höher?"),
          pull: t("身体拉上去，肘往肋边收。", "Pull up, elbow in towards your ribs.", "Hochziehen, Ellbogen an die Rippen."),
          hold: t("肩往下收住，胸靠近墙。", "Shoulder down, chest close to the wall.", "Schulter tief, Brust nah an der Wand."),
          reach: t("右臂稳住，左手往上够。", "Hold still and send the other hand up.", "Ruhig halten, die andere Hand geht hoch."),
          catch: t("左手抓稳上面的点。", "Look, and take it cleanly.", "Hinschauen und sauber fassen."),
          long: t("马上把手臂放长，歇下来。", "Straight back to long arms, and rest.", "Sofort die Arme wieder lang machen und ausruhen."),
        },
        slips: {
          stand: [
            t("腿还能往上蹬，却在用胳膊硬拉。", "Your legs could still push, but you haul on your arms.", "Die Beine könnten noch schieben, du ziehst mit den Armen."),
            t("先放高一只脚，用腿站上去。", "Put a foot up and stand on it instead.", "Stell einen Fuß höher und steh auf."),
          ],
          wing: [
            t("肘张在外面，肩耸到耳朵边。", "Elbow out wide, shoulder up at your ear.", "Ellbogen weit draußen, Schulter am Ohr."),
            t("肘贴着身体，肩往下收。", "Elbow by your side, shoulder down.", "Ellbogen am Körper, Schulter tief."),
          ],
        },
      },
    },
  },
};
