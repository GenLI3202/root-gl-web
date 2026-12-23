import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const NEXT_STORY: Record<string, LessonStory<SnowKindId>> = {
  shape: {
    why: {
      kind: "speed",
      open: { scene: "round", mistake: "straight" },
      works: { scene: "round", beat: "close" },
      stuck: t("弯连上了，可越滑越快，心里发慌。", "The turns link up, but you go faster and faster.", "Die Kurven hängen zusammen, aber du wirst immer schneller."),
      sure: t("整段坡速度不变，弯大弯小你说了算。", "Same speed all the way, with turns as big as you choose.", "Gleiches Tempo bis unten, Kurven so groß, wie du willst."),
      helps: t("长坡陡坡上越滑越快", "longer or steeper, and speeding up", "länger, steiler, schneller"),
      when: t(
        "坡一长、一陡，速度就往上涨。陡的地方转得圆一点、小一点；平的地方画大、画开，才不会停下来。",
        "Where the slope gets longer or steeper and you pick up speed. On steep ground make your turns rounder and smaller; on flat ground large and open, or you will stop.",
        "Wo der Hang länger oder steiler wird und du Tempo aufnimmst. Im Steilen rundere, kleinere Kurven; im Flachen große, offene, sonst bleibst du stehen.",
      ),
      after: {
        lesson: "link",
        text: t("你已经能连着转弯了。想慢下来，就把弯转得更圆，让板头多朝雪道边转一点。", "Linking taught you to join turns. This is about the shape of each one, because that is what sets your speed.", "Beim Verbinden ging es darum, Kurven aneinanderzuhängen. Hier geht es um die Form jeder einzelnen, denn sie bestimmt das Tempo."),
      },
      care: t("人多时改滑小弯", "Small turns when it is busy", "Bei Betrieb kleine Kurven fahren"),
    },
    captions: {
      round: {
        steps: {
          high: t("上一个弯转到横着，再站高、放平。", "Finish right across, then rise and go flat.", "Erst ganz quer beenden, dann hoch und flach."),
          fall: t("过滚落线别急着拧，让弯自己画圆。", "Do not force it through the fall line. Let it draw a circle.", "In der Falllinie nichts erzwingen. Lass die Kurve rund werden."),
          close: t("蹲低，看向弯里，板头快指到雪道边。", "Keep looking into it until the nose points at the side.", "Schau weiter hinein, bis die Nose zum Pistenrand zeigt."),
          again: t("小弯数两拍，中弯三四拍，大弯五六拍。", "Count the beats, and make the next one the same size.", "Zähl mit und fahr die nächste genauso groß."),
        },
        slips: {
          straight: [
            t("板头刚偏一点就换刃，越滑越快。", "You change as soon as it turns a little, and speed builds up.", "Kaum gedreht, wechselst du schon, und das Tempo steigt."),
            t("在雪道边选个东西，板头指到它再换。", "Pick a mark at the side. Change when the nose points at it.", "Such dir etwas am Rand. Wechsle, wenn die Nose hinzeigt."),
          ],
        },
      },
    },
  },
  steeper: {
    why: {
      kind: "speed",
      open: { scene: "steep", mistake: "back" },
      at: 1.0,
      works: { scene: "steep", beat: "brake" },
      stuck: t("坡一陡就往山上靠，板直冲下去。", "It gets steep, you lean into the hill, and the board runs off.", "Es wird steil, du lehnst dich zum Berg, das Brett schießt los."),
      sure: t("更陡的一段，每个弯完了都停得住。", "On a steeper stretch you can stop after every turn.", "Auf einem steileren Stück kannst du nach jeder Kurve anhalten."),
      helps: t("一段比平时陡的坡", "a stretch steeper than usual", "ein Stück steiler als sonst"),
      when: t(
        "绿道或容易的蓝道上，遇到短短一段陡的。先用落叶飘下去一趟看清楚，没把握就一直推下来，不丢人。",
        "On a short steep stretch of a green or easy blue run. Go down it once in a falling leaf to see what it is like; if you are not sure, slip all the way. There is no shame in that.",
        "Auf einem kurzen steilen Stück einer leichten Piste. Fahr es erst einmal als fallendes Blatt und schau es dir an; bist du unsicher, rutsch ganz hinunter. Das ist keine Schande.",
      ),
      after: {
        lesson: "shape",
        text: t("弯转得圆就能管速度。坡一陡，人会不自觉往山上躲，弯反而起不来，得先敢往山下去。", "Round turns control your speed. But on steep ground you shy back into the hill without noticing, and the turn will not start: first you have to dare to go downhill.", "Runde Kurven halten das Tempo. Im Steilen weichst du aber unbewusst zum Berg zurück, und die Kurve beginnt nicht: Erst musst du dich talwärts trauen."),
      },
      care: t("摔了先抬板，转身让板横在下方", "Fallen? Board up, get it below you", "Gestürzt? Brett hoch, nach unten drehen"),
    },
    captions: {
      steep: {
        steps: {
          slow: t("刃再立一点，膝再弯一点，快停时起弯。", "Nearly stop before you turn, and bend your legs more.", "Vor der Kurve fast anhalten und die Beine stärker beugen."),
          commit: t("把{左|右}髋和{左|右}膝送向山下。", "Send your {left|right} hip and {left|right} knee down the hill.", "Schick {linke|rechte} Hüfte und {linkes|rechtes} Knie talwärts."),
          brake: t("过了滚落线就立刃、蹲低，把板转横。", "Past the fall line, edge firmly and come straight across.", "Nach der Falllinie fest kanten und sofort quer drehen."),
          again: t("两个弯之间，可以先横着滑一小段。", "Cross for a moment, breathe, then the next one.", "Kurz queren, durchatmen, dann die nächste."),
        },
        slips: {
          back: [
            t("重心留在后脚，板头翘着，弯起不来。", "Weight on the rear foot, nose up: the turn will not start.", "Gewicht hinten, Nose oben: Die Kurve beginnt nicht."),
            t("两肩和坡面平行，前手指向山下。", "Shoulders in line with the slope, front hand downhill.", "Schultern parallel zum Hang, vordere Hand talwärts."),
          ],
        },
      },
    },
  },
  snow: {
    why: {
      kind: "speed",
      open: { scene: "snow_ice", mistake: "edge" },
      works: { scene: "snow_ice", beat: "quiet" },
      stuck: t("踩上冰面使劲刹，板反而滑脱了。", "You hit ice and brake hard, and the board just shoots away.", "Auf Eis bremst du hart, und das Brett rutscht erst recht weg."),
      sure: t("踩上冰面不慌，过去了再转弯。", "You stay calm on the ice, and turn once you are past it.", "Du bleibst auf dem Eis ruhig und drehst erst danach."),
      helps: t("早上硬、下午湿、刚下过雪", "hard mornings, wet afternoons, new snow", "morgens hart, nachmittags nass, Neuschnee"),
      when: t(
        "早上冻硬的道、下午晒湿的道、刚下过雪的道，同一个弯滑起来都不一样。先认出脚下是哪一种。",
        "A run frozen hard in the morning, wet from the sun in the afternoon or covered in new snow: the same turn feels different on each. First see which one you are on.",
        "Morgens hart gefroren, nachmittags nass von der Sonne oder frisch verschneit: Dieselbe Kurve fühlt sich jedes Mal anders an. Schau zuerst, worauf du stehst.",
      ),
      after: {
        lesson: "steeper",
        text: t("在压好的雪道上，立刃就能减速。换到冰面上，猛一立刃，板反倒容易滑脱。", "On good snow, tilting the board brakes. When the snow changes, the same move does nothing, or too much.", "Auf gutem Schnee bremst das Aufkanten. Ändert sich der Schnee, bewirkt dieselbe Bewegung nichts oder zu viel."),
      },
      care: t("新雪也别滑出雪道", "Never leave the run, not even for new snow", "Auch bei Neuschnee auf der Piste bleiben"),
    },
    captions: {
      snow_ice: {
        steps: {
          see: t("前面发灰发亮的就是冰，先慢下来。", "Grey and shiny ahead is ice. Slow down before it.", "Grau und glänzend heißt Eis. Vorher langsamer werden."),
          quiet: t("蹲低，保持原来的立刃角度，别转弯。", "Stay low, keep still, let the board drift over.", "Tief bleiben, ruhig halten, das Brett darüber gleiten lassen."),
          grip: t("过了冰面，刃一下咬住，膝盖要弯着。", "Past the ice the edge bites suddenly. Keep your knees bent.", "Nach dem Eis greift die Kante plötzlich. Knie gebeugt lassen."),
          turn: t("到有散雪的地方，再转弯。", "Turn where there is loose snow.", "Dreh dort, wo lockerer Schnee liegt."),
        },
        slips: {
          edge: [
            t("一怕就猛勾脚尖，刃咬不住，坐倒了。", "Scared, you pull your toes up hard. No grip, and you sit.", "Vor Schreck Zehen hoch: Die Kante hält nicht, du sitzt."),
            t("保持原来的姿势，过了冰面再刹。", "Keep the same edge angle and brake once you’re past the ice.", "Halte den Kantwinkel und bremse erst hinter der Eisfläche."),
          ],
        },
      },
      snow_slush: {
        steps: {
          bend: t("湿雪又重又黏，膝盖弯得比平时多。", "Slush is heavy and sticky. Bend your knees more than usual.", "Sulz ist schwer und klebrig. Knie stärker beugen als sonst."),
          round: t("刃慢慢立，弯画大一点，别急转。", "Tilt slowly, draw a bigger turn, nothing sudden.", "Langsam kanten, größere Kurve, nichts Plötzliches."),
          bumps: t("过雪堆时先收腿再伸开，头别上下晃。", "At a bump, pull your knees up. Your head stays level.", "Beim Buckel Knie anziehen. Der Kopf bleibt auf einer Höhe."),
          speed: t("湿雪会替你刹车，留一点速度。", "The slush brakes for you, so keep a little speed.", "Der Sulz bremst für dich, also behalt etwas Tempo."),
        },
        slips: {
          slow: [
            t("腿直着慢慢蹭，板一停，人往前倒。", "Slow, on straight legs: the board stops and you tip over.", "Langsam, Beine gerade: Das Brett steht, du kippst."),
            t("膝盖弯下去，速度留够，对准雪堆过。", "Knees bent, enough speed, nose straight at the bump.", "Knie beugen, genug Tempo, Nose gerade auf den Buckel."),
          ],
        },
      },
      snow_fresh: {
        steps: {
          sink: t("雪没过板面，脚下发软，这是正常的。", "The snow covers the board and feels soft. That is normal.", "Der Schnee deckt das Brett, alles ist weich. Das ist normal."),
          even: t("两脚各半，或稍微靠后，让板头浮着。", "Weight even or a touch back, so the nose stays up.", "Gewicht gleichmäßig oder etwas hinten, die Nose bleibt oben."),
          calm: t("刃少立一点，两只脚一起慢慢用力。", "Tilt less, and press with both feet together, slowly.", "Weniger kanten, mit beiden Füßen zugleich, langsam."),
          speed: t("新雪拖着板，要快一点才转得动。", "New snow holds you back. You need more speed to turn.", "Neuschnee bremst. Zum Drehen brauchst du mehr Tempo."),
        },
        slips: {
          front: [
            t("压在前脚上，板头扎进雪里，人翻过去。", "Weight on the front foot: the nose dives and you go over.", "Gewicht vorn: Die Nose taucht ein, du gehst drüber."),
            t("髋回到板中间，后膝多弯一点。", "Hips back to the middle, rear knee bent more.", "Hüfte zurück zur Mitte, hinteres Knie stärker beugen."),
          ],
        },
      },
    },
  },
  flats: {
    why: {
      kind: "around",
      open: { scene: "flats", mistake: "sideways" },
      works: { scene: "flats", beat: "toe" },
      stuck: t("平路上快停了，板一横，人就拍下去。", "Nearly stopped on the flat, the board turns, and down you go.", "Im Flachen fast am Stehen, das Brett dreht quer, du fällst."),
      sure: t("一段平路，一口气滑过去。", "You cross a whole flat stretch without stopping.", "Du kommst über ein ganzes flaches Stück, ohne anzuhalten."),
      helps: t("雪道之间的连接道", "the tracks between runs", "Ziehwege zwischen den Pisten"),
      when: t(
        "雪道和雪道之间，常有又窄又平的连接道。没地方转弯，又得留住速度，所以要提前准备。",
        "Between runs there are often narrow, flat tracks. There is no room to turn and you have to keep your speed, so you get ready beforehand.",
        "Zwischen Pisten gibt es oft schmale, flache Ziehwege. Zum Kurvenfahren ist kein Platz, und du musst das Tempo halten, also bereitest du dich vorher vor.",
      ),
      after: {
        lesson: "edge-catch",
        text: t("平路上，板一横就容易卡刃。让板头一直朝前，轻轻压着一条刃滑过去。", "You know that edges catch most easily on the flat. But you have to get across, so you keep the board running straight.", "Du weißt, dass man im Flachen am leichtesten verkantet. Trotzdem musst du hinüber, also lässt du das Brett gerade laufen."),
      },
      care: t("路窄，超过别人前先喊一声", "Narrow, with walkers: call before passing", "Schmal, mit Fußgängern: vorher rufen"),
    },
    captions: {
      flats: {
        steps: {
          plan: t("看到前面变平，最后一弯别转那么横。", "Flat ahead? Do not finish your last turn so far across.", "Vorn wird es flach? Die letzte Kurve nicht so quer beenden."),
          toe: t("轻轻压一点前刃，板头还是朝正前方。", "A touch of toe edge, nose still straight ahead.", "Ein wenig Zehenkante, die Nose zeigt weiter nach vorn."),
          heel: t("像摇椅一样，慢慢换到后刃。", "Like a rocking chair, roll slowly to the heel edge.", "Wie ein Schaukelstuhl langsam auf die Fersenkante."),
        },
        slips: {
          sideways: [
            t("板横着漂，又没立刃，刃一咬就摔。", "Drifting sideways on a flat board: an edge bites, you fall.", "Rutschst du mit flachem Brett seitwärts, verkantest du leicht."),
            t("让板直着滑，滑不动就停下。", "Two choices only: run straight, or stop.", "Nur zwei Möglichkeiten: gerade fahren oder anhalten."),
          ],
        },
      },
    },
  },
  switch: {
    why: {
      kind: "steer",
      open: { scene: "switch_link", mistake: "twist" },
      at: 1.2,
      works: { scene: "switch_link", beat: "cross" },
      stuck: t("换只脚在前，一转弯就靠甩肩膀。", "With the other foot leading, you turn with your shoulders.", "Mit dem anderen Fuß vorn lenkst du mit den Schultern."),
      sure: t("反脚能连四个弯，随时停得住。", "Four linked turns, other foot in front, and you can stop.", "Vier Kurven mit dem anderen Fuß vorn, und du kannst anhalten."),
      helps: t("哪只脚在前都不慌", "either foot in front", "egal, welcher Fuß vorn ist"),
      when: t(
        "绿道上的弯滑稳以后再学。两只脚都能带路，停下来、躲开别人都更容易，哪一边朝前都不慌。",
        "Once your turns are steady on easy runs. When either foot can lead, stopping and keeping clear of others gets easier, whichever way you happen to face.",
        "Wenn deine Kurven auf leichten Pisten sicher sind. Kann jeder Fuß führen, fallen Anhalten und Ausweichen leichter, egal wie herum du gerade stehst.",
      ),
      after: {
        lesson: "link",
        text: t("同样是连续转弯，只是换一只脚带路。落叶飘里往后脚那边飘，就已经是反脚了。", "These are the same linked turns with the other foot leading. You have done it already: drifting toward the rear foot in the falling leaf was riding switch.", "Dieselben verbundenen Kurven, nur führt der andere Fuß. Beim fallenden Blatt zum hinteren Fuß bist du schon so gefahren."),
      },
      care: t("盲区换了边，慢一点，多看", "Your blind side has changed: slow, look", "Der tote Winkel ist jetzt drüben: langsam"),
    },
    captions: {
      switch_link: {
        steps: {
          rise: t("重心移到{右|左}脚，转头看要去的方向。", "{Right|Left} foot leads. Rise, and put your weight on it.", "Der {rechte|linke} Fuß führt. Hochkommen, Gewicht darauf."),
          toe: t("过了滚落线，{右|左}脚尖先勾，再坐下去。", "Past the fall line, {right|left} toes up first, then sit.", "Nach der Falllinie erst die {rechten|linken} Zehen hoch, dann setzen."),
          cross: t("不顺就多横一会儿，推坡也行。", "Not smooth? Stay across longer, or just sideslip.", "Klappt es nicht? Länger queren oder einfach rutschen."),
          heel: t("{右|左}膝先压，髋跟着往前送。", "{Right|Left} knee presses first, the hips follow.", "Erst drückt das {rechte|linke} Knie, dann folgt die Hüfte."),
        },
        slips: {
          twist: [
            t("肩膀一甩，重心又回到{左|右}脚上了。", "You haul with your shoulders, weight back on your {left|right} foot.", "Du ziehst mit den Schultern, Gewicht wieder auf {links|rechts}."),
            t("先练往{右|左}脚那边的落叶飘，再加个弯。", "Back to the falling leaf, only toward your {right|left} foot.", "Zurück zum fallenden Blatt, nur zum {rechten|linken} Fuß."),
          ],
        },
      },
    },
  },
  carve: {
    why: {
      kind: "steer",
      open: { scene: "carve", mistake: "skid" },
      at: 1.0,
      works: { scene: "carve", beat: "ride" },
      stuck: t("板尾一甩，雪上就留下一道宽印子。", "The tail swings out and leaves a wide smear, not a line.", "Das Tail bricht aus und hinterlässt einen breiten Streifen."),
      sure: t("左右两边，都能刻出一条细线。", "To both sides you leave one thin, clean line.", "Zu beiden Seiten ziehst du eine dünne, saubere Linie."),
      helps: t("搓雪的弯已经很稳", "skidded turns are solid", "gerutschte Kurven sitzen"),
      when: t(
        "蓝道上的搓雪弯滑稳了再来。回到缓、宽、人少、刚压过的道上练，因为刻滑不能靠搓雪刹车。",
        "Once your skidded turns are steady on blue runs. Go back to a gentle, wide, quiet, freshly groomed run for it: when you carve you cannot brake by skidding.",
        "Wenn deine gerutschten Kurven auf blauen Pisten sicher sind. Geh dafür zurück auf eine sanfte, breite, leere, frisch präparierte Piste: Beim Carven kannst du nicht durch Rutschen bremsen.",
      ),
      after: {
        lesson: "shape",
        text: t("平时的弯，板都横着蹭一点雪，能减速。这一回一点不蹭，让板沿着刃自己转。", "In your usual turns the board scrapes sideways a little, and that slows you. This time it does not scrape at all: it follows its own edge round.", "In normalen Kurven schiebt das Brett etwas quer und bremst. Diesmal schiebt es gar nicht: Es folgt seiner eigenen Kante."),
      },
      care: t("起步前，等山上山下都没人", "Fast, wide turns: look up and down first", "Schnell und weit: erst oben, unten schauen"),
    },
    captions: {
      carve: {
        steps: {
          change: t("有了速度，板不横着蹭，才提前换刃。", "Change edges early only if the board isn’t skidding sideways.", "Kante nur dann früh um, wenn das Brett nicht seitlich rutscht."),
          tip: t("用脚踝和膝盖把板立起来，别去拧它。", "Tip it with ankles and knees. Do not twist it.", "Kipp es mit Knöcheln und Knien. Nicht verdrehen."),
          ride: t("两脚一样重，站稳，板自己会转弯。", "Weight on both feet, stand still, and the board turns.", "Beide Füße gleich belastet, ruhig stehen: Das Brett dreht."),
          heel: t("蹲低，抬起胸口，两腿放松。", "The same on your heels: low, with your chest up.", "Auf den Fersen genauso: tief, mit der Brust oben."),
        },
        slips: {
          skid: [
            t("后脚推了板尾，板就横着蹭出去了。", "Your rear foot pushed the tail, and the board skids.", "Der hintere Fuß hat geschoben, und das Brett rutscht quer."),
            t("别推板尾。去更缓的坡，先刻半个弯。", "Do not push. On a gentler slope, carve half a turn first.", "Nicht schieben. Am sanfteren Hang erst eine halbe Kurve."),
          ],
        },
      },
    },
  },
};
