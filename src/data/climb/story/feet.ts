import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const FEET_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "feet-toes": {
    why: {
      kind: "stay",
      open: { scene: "toes", mistake: "arch" },
      at: 1.0,
      works: { scene: "toes", beat: "pivot" },
      stuck: t("用脚心踩点，胯被顶住，转不动。", "Standing on your arch, your hips are stuck.", "Auf dem Mittelfuß stehst du fest: Die Hüfte dreht nicht."),
      sure: t("每一步都没出声，也没挪第二次。", "One whole climb, no sound from your feet, no second try.", "Ein ganzer Boulder ohne Trittgeräusch und ohne Nachsetzen."),
      helps: t("每一步都在用", "every single step", "bei jedem Schritt"),
      when: t(
        "每条线的每一步都在用。脚点越小越要踩得准；下一步要用另一只脚站同一个点，就得换脚。",
        "You use it at every step of every climb. The smaller the foothold, the more exact you have to be, and when the next move needs the other foot on the same hold, you swap.",
        "Du brauchst es bei jedem Schritt. Je kleiner der Tritt, desto genauer musst du stehen. Und wenn der nächste Zug den anderen Fuß auf demselben Tritt braucht, wechselst du.",
      ),
      care: t("先在紧挨垫子的低处练换脚", "Practise the swap close to the mat", "Den Fußwechsel dicht über der Matte üben"),
    },
    captions: {
      toes: {
        steps: {
          look: t("眼睛盯着脚点，直到脚放上去。", "Keep your eyes on the foothold until the foot is on it.", "Schau auf den Tritt, bis der Fuß darauf steht."),
          place: t("大脚趾内侧的鞋尖，轻轻放上去。", "The tip of the shoe by the big toe, set down gently.", "Die Schuhspitze am großen Zeh, sanft aufsetzen."),
          weight: t("重心移过去，脚跟放稳不抖。", "Move your weight over it. The heel stays still.", "Gewicht darüber bringen. Die Ferse bleibt ruhig."),
          pivot: t("左右转一转胯，脚尖不离点。", "Turn your hips left and right. The toe stays on.", "Dreh die Hüfte hin und her. Die Spitze bleibt stehen."),
          clear: t("先移开重心，右脚再往外挪一点。", "To swap: take the weight off, then make some room.", "Zum Wechseln erst entlasten, dann Platz machen."),
          swap: t("左脚尖从上搭好，撤右脚，左脚踩实。", "Left toe on from above, right foot off, then weight on left.", "Links von oben aufsetzen, rechts weg, dann links belasten."),
        },
        slips: {
          arch: [
            t("整只脚怼上去，胯转不动，脚跟撞墙。", "The whole foot on: hips stuck, heel against the wall.", "Der ganze Fuß drauf: Hüfte fest, Ferse an der Wand."),
            t("踩之前停半秒，看清了再放鞋尖。", "Stop for half a second, look, then set the toe.", "Halbe Sekunde warten, hinschauen, dann die Spitze setzen."),
          ],
          scrape: [
            t("没看脚就抬，在墙上刮来刮去。", "You lift without looking and scrape about on the wall.", "Ohne Hinschauen gehoben, schabt der Fuß an der Wand."),
            t("练无声脚：放上去不出声。", "Practise silent feet: set them down without a sound.", "Übe leise Füße: aufsetzen, ohne dass man es hört."),
          ],
        },
      },
    },
  },
  "feet-arms": {
    why: {
      kind: "save",
      open: { scene: "arms", mistake: "pull" },
      works: { scene: "arms", beat: "long" },
      stuck: t("弯着胳膊找下一个点，很快就胀了。", "You look for the next hold on bent arms, and they soon burn.", "Mit gebeugten Armen suchst du weiter, bald brennen sie."),
      sure: t("除了伸手那一下，肘基本是直的。", "Except when you reach, your elbows are nearly straight.", "Außer beim Greifen sind die Ellbogen fast gestreckt."),
      helps: t("停下来看路的时候", "whenever you stop to look", "immer wenn du anhältst und schaust"),
      when: t(
        "凡是停住的时候都用得上：找点、换脚、歇手。前提是脚站得住，胯也放对。",
        "It helps whenever you are not moving: looking for a hold, changing feet, resting. Your feet have to hold you and your hips have to be in the right place.",
        "Es hilft immer dann, wenn du dich nicht bewegst: beim Suchen, beim Fußwechsel, beim Ausruhen. Dafür müssen die Füße halten und die Hüfte richtig liegen.",
      ),
      after: {
        lesson: "feet-toes",
        text: t("脚踩稳了，可是停下来看路的时候胳膊还在使劲。", "Your feet are steady now, but your arms still work while you stand and look.", "Die Füße stehen sicher, aber beim Schauen arbeiten die Arme noch mit."),
      },
      care: t("肩或肘疼就停", "Stop if a shoulder or elbow hurts", "Bei Schmerz in Schulter oder Ellbogen aufhören"),
    },
    captions: {
      arms: {
        steps: {
          set: t("两手抓大点，脚踩稳，手臂伸直。", "Hands on big holds, feet steady, arms straight.", "Große Griffe, sichere Füße, Arme lang."),
          sink: t("膝盖弯下去，胯往下走，手臂不弯。", "Bend your knees and sink. The arms stay straight.", "Knie beugen, Hüfte sinken lassen. Die Arme bleiben lang."),
          shoulder: t("肩膀轻轻收住，别耸到耳朵边。", "Hold your shoulders down, away from your ears.", "Halt die Schultern unten, weg von den Ohren."),
          bent: t("肘弯成直角，胳膊就得一直使劲。", "Bend the elbow, and the arm has to work all the time.", "Ellbogen gebeugt, und der Arm muss ständig arbeiten."),
          reach: t("够下一个点的那一下，才弯臂。", "Bend the arm only for the moment you reach.", "Den Arm nur in dem Moment beugen, in dem du greifst."),
          long: t("抓到了，马上把手臂放长。", "Got it? Straight back to a long arm.", "Hast du ihn, sofort den Arm wieder lang machen."),
        },
        slips: {
          pull: [
            t("弯着胳膊把自己拉近，越找越累。", "Afraid to hang away, you pull in and your arms burn.", "Aus Angst ziehst du dich ran, und die Arme brennen."),
            t("先把手臂放长，再找下一个点。", "Long arms first, then look for the next hold.", "Erst die Arme lang, dann den nächsten Griff suchen."),
          ],
          slack: [
            t("肩膀也松掉了，人整个吊着晃。", "The shoulders go slack too, and you just dangle.", "Auch die Schultern sind schlaff, du baumelst nur."),
            t("手臂伸直，肩膀稍稍用力，别耸肩。", "Keep your arms straight and your shoulders gently engaged.", "Lass die Arme lang und spann die Schultern leicht an."),
          ],
        },
      },
    },
  },
  "feet-hips": {
    why: {
      kind: "save",
      open: { scene: "hips", mistake: "stick" },
      at: 1.9,
      works: { scene: "hips", beat: "in" },
      stuck: t("屁股一撅出去，手就得拉住你。", "Stick your hips out, and your hands have to hold you.", "Hüfte raus, und die Hände müssen dich halten."),
      sure: t("踩稳以后，胯能自己靠到墙边。", "With your feet set, your hips find the wall by themselves.", "Stehst du sicher, kommt die Hüfte von selbst an die Wand."),
      helps: t("直壁上手很快就累", "arms tired on a vertical wall", "müde Arme an der Senkrechten"),
      when: t(
        "直壁和仰角上都用：脚明明踩着好点，手还是累，就看看胯是不是离墙太远。斜板（向里靠的墙）相反，胯要离墙远一点，重量才压得到脚上。",
        "On vertical and overhanging walls: if your hands tire although your feet are on good holds, see whether your hips are too far out. On a slab, which leans away from you, it is the other way round: hips off the wall, so that your weight is on your feet.",
        "An der Senkrechten und im Überhang: Werden die Hände müde, obwohl die Füße gut stehen, schau, ob die Hüfte zu weit weg ist. Auf der Platte, die sich nach hinten neigt, ist es umgekehrt: Hüfte weg von der Wand, damit das Gewicht auf den Füßen liegt.",
      ),
      after: {
        lesson: "feet-arms",
        text: t("手臂伸直能省力。可胯离墙太远，手指还得使劲拉。", "Straightening your arms saves effort. If your hips stay out, your fingers still have to pull hard.", "Mit gestreckten Armen sparst du Kraft. Bleibt die Hüfte weit von der Wand weg, müssen die Finger weiter kräftig ziehen."),
      },
      care: t("胯或膝盖一疼就停", "Open your legs only as far as is painless", "Beine nur so weit öffnen, wie es nicht wehtut"),
    },
    captions: {
      hips: {
        steps: {
          out: t("胯在外面，手要拉住两成多体重。", "Hips out: your hands hold over a fifth of your weight.", "Hüfte draußen: Die Hände halten über ein Fünftel von dir."),
          open: t("两膝朝两边打开，像青蛙。", "Open both knees to the sides, like a frog.", "Beide Knie zur Seite öffnen, wie ein Frosch."),
          in: t("胯送到墙边，手上只剩不到一成。", "Hips to the wall: less than a tenth is left on your hands.", "Hüfte an die Wand: An den Händen bleibt kein Zehntel."),
          peek: t("头和胯稍往旁边挪，看准脚点再踩。", "Move your head and hips to the side, then look and step.", "Zum Schauen kurz seitlich raus. Die Hände spüren es."),
          back: t("脚踩稳了，胯马上回来。", "Foot set? Hips straight back in.", "Steht der Fuß, sofort mit der Hüfte zurück."),
        },
        slips: {
          stick: [
            t("低头找脚，屁股往后坐，手替脚干活。", "You look for your feet, sit back, and the hands do the work.", "Du suchst die Füße, sitzt nach hinten, die Hände arbeiten."),
            t("看完脚，马上把胯收回来。", "Look at the foot, then bring your hips straight back.", "Fuß anschauen, dann die Hüfte sofort zurückholen."),
          ],
          knees: [
            t("膝盖朝前顶着墙，胯进不去。", "Knees against the wall: your hips cannot get in.", "Die Knie stoßen an die Wand, die Hüfte kommt nicht ran."),
            t("先把膝盖朝外打开，再送胯。", "Open the knees outward first, then move the hips in.", "Erst die Knie nach außen, dann die Hüfte ran."),
          ],
        },
      },
    },
  },
  "feet-stand": {
    why: {
      kind: "save",
      open: { scene: "stand", mistake: "hand" },
      at: 3.0,
      works: { scene: "stand", beat: "stand" },
      stuck: t("眼里只有手点，靠胳膊硬拉上去。", "All you see is the next handhold, so you haul on your arms.", "Du siehst nur den nächsten Griff und ziehst mit den Armen."),
      sure: t("连着五步，都是脚、移、站、手。", "Five moves in a row: foot, shift, stand, reach.", "Fünf Züge am Stück: Fuß, verlagern, aufstehen, greifen."),
      helps: t("拉不动了，还得往上", "too tired to pull yourself up", "keine Kraft mehr, aber noch weiter"),
      when: t(
        "每一次往上走都是这个顺序。手点看着远、自己又拉不动的时候，先别急着伸手，找一个高一点的脚点。",
        "Every move upward goes in this order. When a hold looks far and you have no pull left, do not reach yet: find a higher foothold first.",
        "Jeder Zug nach oben läuft in dieser Reihenfolge. Wirkt ein Griff weit weg und du kannst nicht mehr ziehen, greif noch nicht: Such erst einen höheren Tritt.",
      ),
      after: {
        lesson: "feet-hips",
        text: t("胯贴着墙，停着省力了。可是人还得往上走，这回让腿来推。", "With your hips in, standing still is easy. But you have to go up, and now the legs do the pushing.", "Mit der Hüfte an der Wand ist Stehen leicht. Aber du musst nach oben, und jetzt schieben die Beine."),
      },
      care: t("脚踩实了再蹬", "Push only when the foot is set", "Erst abdrücken, wenn der Fuß sicher steht"),
    },
    captions: {
      stand: {
        steps: {
          foot: t("手臂伸直，一只脚踩上高一点的脚点。", "Arms stay long. Put one foot up first.", "Die Arme bleiben lang. Stell erst einen Fuß höher."),
          shift: t("胯移到那只脚上方，另一只脚就轻了。", "Move your hips over it. The other foot gets light.", "Schieb die Hüfte darüber. Der andere Fuß wird leicht."),
          stand: t("这条腿蹬直，胯贴着墙往上走。", "Straighten that leg. Your hips slide up the wall.", "Streck dieses Bein. Die Hüfte gleitet an der Wand hoch."),
          reach: t("快站直了，再伸手去抓。", "Nearly standing? Now reach.", "Fast oben? Jetzt greifen."),
          settle: t("抓到以后手臂放长，胯回到点下面。", "Then long arms again, hips back under the hold.", "Dann die Arme wieder lang, die Hüfte unter den Griff."),
        },
        slips: {
          hand: [
            t("先伸手再找脚，全靠胳膊拉。", "Hand first, feet later: it is all arms.", "Erst die Hand, dann die Füße: Alles hängt an den Armen."),
            t("出声念：脚、移、站、手。", "Say it out loud: foot, shift, stand, reach.", "Sprich mit: Fuß, verlagern, aufstehen, greifen."),
          ],
          early: [
            t("重心还没过去就蹬，人被推离墙。", "Pushing too soon shoves you off the wall.", "Zu früh gedrückt, schiebst du dich von der Wand weg."),
            t("另一只脚能轻轻抬起来了，再蹬。", "Wait until the other foot lifts off easily, then push.", "Erst wenn der andere Fuß leicht abhebt, drückst du."),
          ],
        },
      },
    },
  },
};
