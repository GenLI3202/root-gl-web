import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const POWDER_STORY: Record<string, LessonStory<SnowKindId>> = {
  "side-powder": {
    why: {
      kind: "stand",
      works: { scene: "powder", beat: "float" },
      text: t(
        "雪一深，道上那套就不灵了：刃立猛了会切进去，一停就陷住。要让板浮起来，浮着转。",
        "In deep snow, edge too hard and you sink. Stop and you can get stuck. Let the board float as you turn.",
        "Im Tiefschnee schneidet eine hart gestellte Kante ein, und du steckst fest. Das Brett muss schwimmen.",
      ),
      told: [
        t("像在道上那样猛立刃，陷住了", "Edge hard as on a piste, and you sink", "Hart gekantet wie auf der Piste: Du sinkst ein"),
        t("一直往后坐，腿酸，板转不动", "Sit back all the time, and it won't turn", "Immer hinten sitzen: Das Brett dreht nicht"),
        t("{右|左}脚踩一下收力，板尖冒出来", "{Right|Left} foot: press, ease off, tip out", "Mit {rechts|links} drücken, loslassen: Spitze taucht auf"),
        t("一沉一浮，慢慢转过去", "Sink and float, slowly round the turn", "Einsinken, aufschwimmen, langsam herum"),
      ],
      sure: t("踩一下收力，看得见板尖冒出来。", "Press, ease off, and you see the tip come out.", "Drücken, loslassen, und die Spitze taucht auf."),
      helps: t("雪场里没压过的深雪", "deep, ungroomed snow in the resort", "tiefer, unpräparierter Schnee im Gebiet"),
      when: t(
        "刚下过大雪。第一次，在开放的雪道上、标杆以内、靠边没压到的软雪里练，几米就能回到压平的雪上，下面别有长长的平路。去别的没压过的地方以前，先看那里算不算场内、开没开。",
        "After a big snowfall. The first time, stay on an open run, inside the marker poles, in the soft snow at the side that has not been groomed, a few metres from the packed part, with no long flat below. Before you try other ungroomed snow, check that it counts as in bounds and is open.",
        "Nach viel Neuschnee. Beim ersten Mal bleib auf einer geöffneten Piste, innerhalb der Pistenmarkierung, im weichen, unpräparierten Schnee am Rand, ein paar Meter neben dem festen Teil und ohne lange Ebene darunter. Bevor du anderen unpräparierten Schnee fährst, prüf, ob er zum Gebiet gehört und offen ist.",
      ),
      after: {
        lesson: "snow",
        text: t("道上鞋高的新雪滑过了。雪深到膝盖，光“靠后一点”就不够了，要让板浮着走。", "You have ridden boot-high fresh snow on the piste. Once it is knee-deep, a touch of weight back is not enough: the board has to float.", "Schuhhohen Neuschnee auf der Piste kennst du. Ist er knietief, reicht etwas Gewicht nach hinten nicht mehr: Das Brett muss schwimmen."),
      },
      care: t("别停在平的深雪里", "Don't stop in deep, flat snow", "Nicht im flachen Tiefschnee anhalten"),
    },
    captions: {
      powder: {
        steps: {
          run: t("板头朝山下，一快起来，板就浮上来。", "Nose downhill. As you speed up, the board comes up.", "Nose talwärts. Mit Tempo steigt das Brett auf."),
          press: t("{右|左}脚踩一下就收力，板尖冒出来。", "{Right|Left} foot: press down, ease off, and the tip comes out.", "Mit {rechts|links} kurz drücken, loslassen: Die Spitze taucht auf."),
          sink: t("弯里刃少立，两条腿一起慢慢往下踩。", "In the turn: little edge, both legs press down slowly.", "In der Kurve wenig kanten, beide Beine drücken langsam."),
          float: t("腿放松，膝盖往上收，板浮起来就换刃。", "Let your knees rise and change edges as the board floats up.", "Lass die Knie hochkommen und kante beim Aufschwimmen um."),
        },
        slips: {
          sit: [
            t("一直往后坐，板尾沉下去，板转不动。", "Sitting back all the time: the tail sinks, it won't turn.", "Immer hinten sitzen: Das Tail sinkt, das Brett dreht nicht."),
            t("踩一下就收力，肚子回到两脚之间。", "Press once, ease off, belly back between your feet.", "Einmal drücken, loslassen, Bauch wieder zwischen die Füße."),
          ],
          dig: [
            t("刃一立高就切进雪里，越陷越深。", "A high edge cuts in, and you sink deeper and deeper.", "Hoch gekantet schneidet das Brett ein und sinkt immer tiefer."),
            t("刃少立，弯画大，两条腿慢慢踩。", "Less edge, a bigger turn, both legs pressing slowly.", "Weniger kanten, größere Kurve, beide Beine langsam drücken."),
          ],
        },
      },
    },
  },
  trees: {
    why: {
      kind: "safe",
      works: { scene: "trees", beat: "gap" },
      text: t(
        "越怕树，眼睛越盯着树，板就往树上去；树底下还可能是空的。看空隙，两个人一起滑。",
        "Stare at a tree and you head for it. Snow can hide tree wells. Look for gaps and ride in pairs.",
        "Wer Bäume anstarrt, fährt auf sie zu. Am Stamm kann ein Loch sein. Schau in die Lücken. Fahr zu zweit.",
      ),
      told: [
        t("盯着树，板就往树上去", "Stare at the tree, and the board goes there", "Wer den Baum anstarrt, fährt auf ihn zu"),
        t("停在树根旁，人陷进去", "Stop at its foot, and you drop in", "Direkt am Stamm gehalten: Du sackst ein"),
        t("{左|右}手指着空地，眼睛跟着手", "Point your {left|right} hand at the gap, eyes follow", "{Linke|Rechte} Hand zur Lücke, die Augen folgen"),
        t("到空地停下，回头看着同伴", "Stop in the open and watch your partner", "Auf der Lichtung halten und zurückschauen"),
        t("真掉进去，救人的就是同伴", "If you fall in, your partner can help", "Sackst du ein, kann dein Partner helfen"),
      ],
      sure: t("眼睛一直看空隙，随时停得住。", "Your eyes stay on the gaps, and you can stop any time.", "Du schaust in die Lücken und kannst jederzeit anhalten."),
      helps: t("雪场里开放的树林", "woods open to riders within the resort", "freigegebener Wald im Skigebiet"),
      when: t(
        "刚下过雪，雪场里开放的、树分得开的地方。先滑道边上那几棵，再进稀的林子。",
        "After fresh snow, in woods that are open to riders and where the trees stand well apart. First round the few at the edge of the run, then into sparse woods.",
        "Nach Neuschnee, in freigegebenem Wald mit viel Platz zwischen den Bäumen. Erst um die paar Bäume am Pistenrand, dann in lichten Wald.",
      ),
      after: {
        lesson: "side-powder",
        text: t("深雪里能浮着转弯了。进了林子，还要管住眼睛，也要有人看着。", "You can turn while the board floats. In the woods you also have to keep your eyes in check, and somebody has to watch you.", "Du kannst schwimmend Kurven fahren. Im Wald musst du auch die Augen im Griff haben, und jemand muss dich sehen."),
      },
      care: t("看不见同伴，就当出事了", "Lost sight of each other? Assume trouble", "Nicht mehr zu sehen? Geh vom Notfall aus"),
    },
    captions: {
      trees: {
        steps: {
          plan: t("先说好：谁先走，在哪块空地停。", "Agree first: who leads, and where you stop.", "Erst absprechen: wer vorfährt und wo ihr haltet."),
          gap: t("{左|右}手指向下一块空地，眼睛跟着看。", "Your {left|right} hand points at the next gap, eyes follow.", "Die {linke|rechte} Hand zeigt zur Lücke, die Augen folgen."),
          wait: t("停在空地上，回头看着同伴滑下来。", "Stop in the open and watch your partner come down.", "Auf der Lichtung halten, zuschauen, bis dein Partner da ist."),
          next: t("人到了，换同伴先走。", "Both there? Now your partner leads.", "Beide da? Jetzt fährt dein Partner vor."),
        },
        slips: {
          stare: [
            t("眼睛盯着树，板就往树上去。", "Eyes on the tree, and the board heads straight for it.", "Augen auf dem Baum, und das Brett fährt darauf zu."),
            t("手和眼睛移到树旁边的空地上。", "Move your hand and eyes to the open snow beside it.", "Hand und Augen auf die freie Fläche daneben richten."),
          ],
          hug: [
            t("树底下的雪是空的，一停就陷进去。", "The snow under a tree is hollow: stop there and you drop.", "Unter dem Baum ist es hohl: Wer dort hält, sackt ein."),
            t("离树干大约两米，停在空地中间。", "Keep about two metres from the trunk and stop in the open.", "Etwa zwei Meter Abstand zum Stamm, im Freien anhalten."),
          ],
        },
      },
      tree_well: {
        steps: {
          hollow: t("枝叶挡住落雪，树干旁边是空的。", "Branches keep the snow off: it is hollow round the trunk.", "Die Äste halten Schnee ab: Am Stamm ist es hohl."),
          hold: t("往下掉就抱住树，头留在上面。", "As you sink, grab the tree to keep your head above the snow.", "Halt dich am Baum fest und den Kopf über dem Schnee."),
          call: t("喊，吹哨，拨开脸前面的雪。", "Shout, whistle, and keep the snow off your face.", "Rufen, pfeifen, den Schnee vom Gesicht weghalten."),
          dig: t("同伴从下坡那侧朝头挖，先露出脸。", "Dig from the downhill side to the head. Free the face first.", "Grab von der Talseite zum Kopf. Leg zuerst das Gesicht frei."),
        },
      },
    },
  },
  avalanche: {
    why: {
      kind: "safe",
      works: { scene: "bulletin", beat: "level" },
      text: t(
        "没人滑过的陡坡，一个人就可能引发雪崩。没有受过训练的人带，就留在开放的雪道上。",
        "One rider can set off an avalanche on a steep slope. With nobody trained to lead, stay on open runs.",
        "Eine Person kann am Steilhang eine Lawine auslösen. Ohne ausgebildete Führung: auf offenen Pisten.",
      ),
      told: [
        t("一片没人滑过的雪，想进去", "Untouched snow, and you want in", "Unberührter Schnee, und du willst hinein"),
        t("底下那层一塌，整块往下滑", "The layer below gives, and the slab goes", "Die Schicht darunter bricht, das Brett geht ab"),
        t("上山前看三样：几级、哪里、哪种雪", "First read: what level, where, which snow", "Erst lesen: Stufe, wo, welcher Schnee"),
        t("没人带，就在开放的道上滑", "Nobody trained with you? Stay on the open runs", "Ohne ausgebildete Führung: offene Pisten"),
      ],
      sure: t("坐缆车前，说得出那三样。", "Before the lift you can name all three.", "Vor dem Lift kannst du alle drei nennen."),
      helps: t("有大片陡坡的雪场", "resorts with big, steep slopes", "Skigebiete mit großen, steilen Hängen"),
      when: t(
        "去高山雪场之前看一遍。到了以后，每天上山前看当天的预报。",
        "Once before you go to a resort in high mountains. When you are there, read the forecast every day before the first lift.",
        "Einmal, bevor du in ein Skigebiet im Hochgebirge fährst. Dort dann jeden Tag vor dem ersten Lift den Lagebericht.",
      ),
      after: {
        lesson: "side-powder",
        text: t(
          "场内开放的粉雪有雪场管着。绳子外面没有，先弄明白那里会出什么事。",
          "The open powder inside the resort is looked after. Beyond the rope nothing is, so first find out what can happen there.",
          "Um den offenen Tiefschnee im Gebiet kümmert sich das Skigebiet. Hinter dem Seil niemand, also lern erst, was dort passieren kann.",
        ),
      },
      care: t("看完不等于会，出界得有受过训练的人带。", "Reading this isn’t training. Go beyond the resort boundary only with someone trained to lead you.", "Lesen ersetzt keine Ausbildung. Verlass das Skigebiet nur mit jemandem, der dafür ausgebildet ist, Gruppen zu führen."),
    },
    captions: {
      slab: {
        steps: {
          layers: t("上面结成一整块，底下一层是松的。", "One solid slab on top, a loose layer underneath.", "Oben ein festes Brett, darunter eine lockere Schicht."),
          steep: t("坡约 30 度以上，它才容易滑下来。", "From about 30 degrees it can slide.", "Ab etwa 30 Grad kann es abrutschen."),
          load: t("一个人滑上去，松的那层就塌了。", "One rider goes onto it, and the loose layer gives.", "Eine Person fährt hinein, und die lockere Schicht bricht."),
          slide: t("裂缝往上跑，整块断开往下滑。", "The crack runs up, and the whole slab breaks off.", "Der Riss läuft nach oben, das ganze Brett geht ab."),
        },
        slips: {
          below: [
            t("平地上也可能引发上方的雪崩。", "Even on flat ground, you can trigger an avalanche higher up.", "Auch im Flachen kannst du weiter oben eine Lawine auslösen."),
            t("上面有陡坡，到雪冲不到的地方再歇。", "Don’t stop below. Rest where the avalanche can’t reach you.", "Raste erst, wo dich die Lawine nicht mehr erreichen kann."),
          ],
        },
      },
      bulletin: {
        steps: {
          level: t("今天几级？每升一级，危险涨得更多。", "What level? Danger rises more with each step up the scale.", "Welche Stufe gilt? Die Gefahr steigt mit jeder Stufe stärker."),
          where: t("哪面坡、多高以上，最危险？", "Which slopes, and above what height?", "Welche Hänge, und ab welcher Höhe?"),
          what: t("这份预报说，旧雪里有一层松雪。", "The problem here is a weak layer in the old snow.", "Hier ist eine Schwachschicht im Altschnee das Problem."),
          stay: t("说不清，就留在开放的雪道上。", "Not clear? Stay on the open runs.", "Unklar? Auf den offenen Pisten bleiben."),
        },
      },
    },
  },
  rescue: {
    why: {
      kind: "safe",
      works: { scene: "rescue_search", beat: "cross" },
      text: t(
        "头 10 分钟最要紧，专业救援往往赶不上。身边的同伴得记清救援顺序。",
        "The first ten minutes matter most. Help often arrives later. Learn the rescue steps in order.",
        "Die Bergrettung kommt oft später. Die ersten zehn Minuten zählen besonders. Präg dir den Ablauf ein.",
      ),
      told: [
        t("同伴被埋，先动手的是旁边的人", "Someone is buried: it is up to those nearby", "Jemand liegt im Schnee, helfen kann, wer da ist"),
        t("一急，举着收发器乱转，越找越远", "Wave it about, and you get further away", "Hektisch geschwenkt, kommst du weiter weg"),
        t("拿稳它，跟着箭头，数字越来越小", "Hold it still, follow the arrow: the number falls", "Ruhig halten, dem Pfeil nach: Die Zahl sinkt"),
        t("先探到人，再从下坡那侧往里挖", "Once you locate them with the probe, dig from downhill", "Nach dem Sondentreffer von der Talseite her graben"),
      ],
      sure: t("闭上眼，说得出先后七步。", "Eyes closed, you can name the seven steps in order.", "Mit geschlossenen Augen nennst du die sieben Schritte."),
      helps: t("跟向导去道外之前", "before going off-piste with a guide", "vor der Fahrt abseits mit Guide"),
      when: t(
        "跟向导或上课之前看一遍，到了现场就听得懂。真要用，得在课上练过。",
        "Before a day with a guide or a course, so that you follow what is said out there. To use it, you must have practised it on a course.",
        "Vor einem Tag mit Bergführer oder einem Kurs, damit du draußen alles verstehst. Anwenden kannst du es erst, wenn du es im Kurs geübt hast.",
      ),
      after: {
        lesson: "avalanche",
        text: t(
          "知道雪崩怎么来，就知道该躲开哪里。可万一有人被埋，顺序一错，时间就没了。",
          "Knowing how avalanches come about tells you what to keep away from. If someone is buried all the same, the wrong order costs the time they have.",
          "Wer weiß, wie Lawinen entstehen, weiß, was zu meiden ist. Liegt doch jemand darunter, kostet die falsche Reihenfolge die Zeit, die bleibt.",
        ),
      },
      care: t("真会要去上课，反复练", "To really know it, take a course and practise", "Können heißt: Kurs machen und üben"),
    },
    captions: {
      rescue_search: {
        steps: {
          look: t("记住最后看见人的那一点。", "Remember the last point where you saw them.", "Merk dir den letzten Punkt, an dem du sie gesehen hast."),
          safe: t("先看上方，没把握就先自保，只报警。", "Check uphill. If in doubt, stay safe and only call for help.", "Im Zweifel in Sicherheit bleiben und den Notruf wählen."),
          signal: t("切到搜索，跟着箭头，数字要变小。", "Switch to search, follow the arrow: the number must fall.", "Auf Suchen stellen, dem Pfeil nach: Die Zahl muss sinken."),
          cross: t("拿低，别转，画十字找最小读数。", "Keep it low. Don’t turn it. Trace a cross to find the minimum.", "Tief, ohne zu drehen: im Kreuz die kleinste Zahl suchen."),
        },
        slips: {
          wave: [
            t("举着乱转乱走，数字跳来跳去。", "Held high, turned and carried about: the number jumps.", "Hoch gehalten, gedreht, hin und her: Die Zahl springt."),
            t("拿低，高度和朝向都别变。", "Hold it low. Keep its height and the way it points.", "Tief halten. Höhe und Richtung nicht ändern."),
          ],
        },
      },
      rescue_dig: {
        steps: {
          probe: t("探杆垂直雪面插，碰到了就留着。", "Probe square to the snow. Once you hit, leave it in.", "Senkrecht zum Schnee sondieren, nach dem Treffer drinlassen."),
          dig: t("从下坡那侧往里挖，雪往后拨。", "Dig in from downhill, and push the snow back.", "Von der Talseite graben, den Schnee nach hinten schieben."),
          face: t("先露出头，清开嘴和鼻子。", "Free the head first. Clear mouth and nose.", "Zuerst den Kopf. Mund und Nase freimachen."),
          warm: t("先保暖，直升机来了举双臂成Y求救。", "Keep them warm. Signal the helicopter for help with a Y.", "Warm halten. Mit einem Y bittest du den Heli um Hilfe."),
        },
        slips: {
          top: [
            t("从正上方挖，踩着人，雪还往回塌。", "From above you stand on them, and the snow falls back in.", "Von oben stehst du auf der Person, und Schnee rutscht nach."),
            t("退到下坡那侧，朝着探杆往里挖。", "Go to the downhill side and dig in towards the probe.", "Auf die Talseite gehen und zur Sonde hin graben."),
          ],
        },
      },
    },
  },
  guide: {
    why: {
      kind: "safe",
      works: { scene: "guided", beat: "stop" },
      text: t(
        "道外没人防雪崩，也没人巡查。第一次去就跟向导或受过训的教练，照向导的顺序滑。",
        "Nobody secures the snow off the piste. The first time, go with a guide and ride in the order they set.",
        "Abseits der Piste sichert niemand. Fahr beim ersten Mal mit Guide und in der Reihenfolge, die gilt.",
      ),
      told: [
        t("好雪就在眼前，几个人一起冲", "Great snow ahead, and you all go at once", "Toller Schnee, und alle fahren gleichzeitig los"),
        t("一起下，万一全被埋，就没人能救了", "If everyone gets caught, no one’s left to help", "Werden alle erfasst, kann keiner mehr helfen"),
        t("跟着向导：先查每台收发器", "With a guide: every transceiver is checked", "Mit Guide: Jedes LVS-Gerät wird geprüft"),
        t("向导举手，才下去一个人", "The guide's arm goes up, and one rides", "Der Guide hebt den Arm, und eine Person fährt"),
      ],
      sure: t("说得出何时下、几个人下、停在哪。", "You can say when to go, how many, and where to stop.", "Du weißt, wann du fährst, wie viele fahren, wo du hältst."),
      helps: t("第一次去雪道外", "your first time off the piste", "das erste Mal abseits der Piste"),
      when: t(
        "黑道滑得稳、雪场里的粉雪也滑过，想去道外看看的时候。没有向导就先不去。",
        "When you ride black runs steadily, know the powder inside the resort and want to see what lies beyond. Without a guide, wait.",
        "Wenn du schwarze Pisten sicher fährst, den Tiefschnee im Gebiet kennst und weiter hinauswillst. Ohne Guide lass es noch.",
      ),
      after: {
        lesson: "rescue",
        text: t(
          "三件套怎么用、先后做什么，知道了。真去道外，还要有会看雪的人带。",
          "You know what the three tools do and in which order. To go out there, you still need someone who can read the snow.",
          "Du weißt, was die drei Geräte tun und in welcher Reihenfolge. Draußen braucht es noch jemanden, der den Schnee beurteilen kann.",
        ),
      },
      care: t("看完不等于会，出界得有受过训练的人带。", "Reading this isn’t training. Go beyond the resort boundary only with someone trained to lead you.", "Lesen ersetzt keine Ausbildung. Verlass das Skigebiet nur mit jemandem, der dafür ausgebildet ist, Gruppen zu führen."),
    },
    captions: {
      guided: {
        steps: {
          check: t("逐个滑过，每台都在发射才出发。", "Go one at a time. Make sure each transceiver is transmitting.", "Einzeln am Guide vorbei. Jedes LVS-Gerät muss senden."),
          wait: t("向导先滑，其余的站在安全处看着。", "The guide goes first. The rest watch from the safe spot.", "Der Guide fährt vor. Schau vom sicheren Platz aus zu."),
          one: t("向导示意后，一次只下一个人。", "Wait for the guide’s signal. One rider at a time.", "Erst auf das Zeichen des Guides fährt eine Person los."),
          stop: t("停在指的地方：向导上面或旁边。", "Stop where you are shown: above or beside the guide.", "Halt, wo es gezeigt wird: oberhalb oder neben dem Guide."),
        },
        slips: {
          pass: [
            t("没等信号就滑过去，停在了坡底。", "No sign, yet you ride past and stop at the foot.", "Ohne Zeichen vorbei, und du hältst am Hangfuß."),
            t("停在向导上面或旁边，别停下面。", "Stop above or beside the guide, never below.", "Oberhalb oder neben dem Guide halten, nie darunter."),
          ],
          bunch: [
            t("几个人一起下，压在同一片雪上。", "Everyone at once, all on the same snow.", "Alle auf einmal, alle auf demselben Schnee."),
            t("一次一个人，别人在安全处看着。", "One at a time. The others watch from the safe spot.", "Fahrt einzeln. Die anderen schauen vom sicheren Platz aus zu."),
          ],
        },
      },
    },
  },
};
