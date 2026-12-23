import { t } from "./text";
import type { ClimbLesson } from "./types";

export const STEEP_LESSONS: ClimbLesson[] = [
  {
    id: "steep-angle",
    level: "steep",
    title: t("墙一斜，手就累", "Why steeper is harder", "Warum steiler schwerer ist"),
    ask: t(
      "为什么一上仰角脚就飘、手就爆？",
      "Why do my feet come off and my arms get pumped as soon as it overhangs?",
      "Warum verlieren im Überhang die Füße den Halt, und warum sind die Arme sofort dick?",
    ),
    lead: t(
      "墙越向外倒，脚分担得越少；靠收紧躯干把脚按在点上，手臂放直。",
      "The more the wall leans out, the less your feet carry; tighten your middle to press them onto the holds, and keep your arms long.",
      "Je weiter die Wand überhängt, desto weniger tragen die Füße; spann den Rumpf an, um sie auf die Tritte zu drücken, und lass die Arme lang.",
    ),
    parts: [
      {
        scene: "steep",
        steps: [
          {
            id: "slab",
            name: t("斜板", "Slab", "Platte"),
            text: t(
              "墙向里靠，重量几乎都在脚上。",
              "The wall leans away from you and nearly all the weight is on your feet.",
              "Die Wand neigt sich von dir weg, fast das ganze Gewicht liegt auf den Füßen.",
            ),
          },
          {
            id: "vert",
            name: t("直壁", "Vertical", "Senkrecht"),
            text: t("手开始分担重量。", "Your hands start to take a share.", "Die Hände übernehmen einen Teil."),
          },
          {
            id: "steep",
            name: t("仰角", "Overhang", "Überhang"),
            text: t(
              "鞋尖扣进点里，向下、向里踩。",
              "Dig your toes into the holds and press down and in.",
              "Krall die Spitzen in die Tritte und drück nach unten und innen.",
            ),
          },
          {
            id: "brace",
            name: t("收紧", "Tighten", "Spannung"),
            text: t(
              "收腹夹臀，屁股不往下坠。",
              "Tighten your stomach and backside so your hips do not sag.",
              "Bauch und Po anspannen, damit die Hüfte nicht durchhängt.",
            ),
          },
          {
            id: "move",
            name: t("换手", "Move a hand", "Weitergreifen"),
            text: t(
              "换手的时候，两脚一直用力。",
              "Keep both feet pushing while a hand moves.",
              "Während eine Hand weitergreift, drücken beide Füße weiter.",
            ),
          },
          {
            id: "recover",
            name: t("脚脱了", "Foot off", "Fuß abgerutscht"),
            text: t(
              "手臂直，收腹，把脚放回点上。",
              "Arms straight, stomach tight, put the foot back on.",
              "Arme lang, Bauch fest, Fuß zurück auf den Tritt.",
            ),
          },
        ],
        mistakes: [
          {
            id: "sag",
            name: t("屁股塌下去", "Hips sagging", "Die Hüfte hängt durch"),
            look: t(
              "躯干一松，脚就踩不住了。",
              "Once your middle goes slack, your feet come off.",
              "Lässt der Rumpf nach, halten die Füße nicht mehr.",
            ),
            fix: t(
              "想着用脚把墙往回勾。",
              "Think of pulling the wall toward you with your feet.",
              "Stell dir vor, du ziehst die Wand mit den Füßen zu dir.",
            ),
          },
          {
            id: "arms",
            name: t("屈臂硬拉", "Hauling on bent arms", "Mit gebeugten Armen ziehen"),
            look: t("胳膊很快没力。", "Your arms give out fast.", "Die Arme sind schnell leer."),
            fix: t("能直就直。", "Straighten them whenever you can.", "Streck sie, wann immer es geht."),
          },
          {
            name: t("脚只是搁在点上", "Feet just resting", "Die Füße liegen nur auf"),
            look: t(
              "脚放在点上，却没有出力。",
              "The feet sit on the holds but do not push.",
              "Die Füße stehen auf den Tritten, drücken aber nicht.",
            ),
            fix: t("踩出力来。", "Push into them.", "Drück richtig hinein."),
          },
        ],
      },
    ],
    points: [
      t(
        "腿伸直静止时，抓点那只手扛的体重：斜 5° 的斜板 2%，直壁 10%，仰 5° 时 20%。{study}",
        "At rest on straight legs, the holding hand took 2% of body weight on a 5° slab, 10% on the vertical and 20% on a 5° overhang. {study}",
        "In Ruhe auf gestreckten Beinen trug die haltende Hand auf der 5°-Platte 2 % des Gewichts, an der Senkrechten 10 %, bei 5° Überhang 20 %. {study}",
      ),
      t(
        "70 公斤的人，就是约 1.4、7、14 公斤。{study}",
        "For 70 kg that is about 1.4, 7 and 14 kg. {study}",
        "Bei 70 kg sind das etwa 1,4, 7 und 14 kg. {study}",
      ),
      t(
        "这项实验只测到前后各 5°，更陡的墙没有测。{study}",
        "The experiment went only 5° either side of vertical. Steeper walls were not tested. {study}",
        "Der Versuch ging nur 5° in jede Richtung. Steilere Wände wurden nicht gemessen. {study}",
      ),
      t(
        "另一项研究比了 85°、90°、98° 三种墙：角度每变 1°，脚上受力大约变 1%。{study}",
        "Another study compared walls of 85°, 90° and 98°: each degree changed the load on the feet by about 1%. {study}",
        "Eine andere Studie verglich Wände mit 85°, 90° und 98°: Pro Grad änderte sich die Last auf den Füßen um etwa 1 %. {study}",
      ),
    ],
    drill: [
      t(
        "在微仰的墙上爬 3 条大点线。{practice}",
        "Climb 3 problems with big holds on a slightly overhanging wall. {practice}",
        "Klettere 3 Boulder mit großen Griffen an einer leicht überhängenden Wand. {practice}",
      ),
      t(
        "在低处故意松开一只脚，再放回去，做 5 次。{practice}",
        "Low down, take one foot off on purpose and put it back, 5 times. {practice}",
        "Nimm weit unten absichtlich einen Fuß weg und setz ihn zurück, 5-mal. {practice}",
      ),
    ],
    pass: [
      t(
        "脚意外脱掉了能收回来，人不掉下来。",
        "When a foot comes off by surprise, you get it back and stay on.",
        "Rutscht ein Fuß unerwartet ab, holst du ihn zurück und bleibst an der Wand.",
      ),
    ],
    safety: [
      t(
        "仰角高处掉下来常带着后仰和旋转，这种摔法里手和胳膊受伤的多。",
        "Falls from high on an overhang often tip you back and spin you, and in such falls the arms get hurt more.",
        "Bei Stürzen von weit oben im Überhang kippt man oft nach hinten und dreht sich; dabei trifft es häufiger die Arme.",
      ),
      t(
        "所以更要记得：落地不用手撑。",
        "All the more reason not to reach for the floor as you land.",
        "Umso wichtiger: beim Landen nicht mit den Händen abstützen.",
      ),
    ],
    strength: ["ROCK_TENSION", "ROCK_CORE"],
    src: ["bonelli-2024", "bonelli-2026", "balas-2014", "beurienne-2025"],
  },
  {
    id: "steep-hooks",
    level: "steep",
    title: t("挂脚跟和勾脚尖", "Heel hooks and toe hooks", "Heelhook und Toehook"),
    ask: t("脚除了踩，还能干什么？", "What can a foot do besides stand?", "Was kann der Fuß außer treten?"),
    lead: t(
      "脚跟往回拉，像第三只手；脚背勾住点，防止身体甩出去。",
      "A heel can pull like a third hand, and the top of the foot can hook a hold to stop your body swinging out.",
      "Die Ferse kann ziehen wie eine dritte Hand, und der Fußrücken hakt an einem Griff ein, damit du nicht wegschwingst.",
    ),
    parts: [
      {
        scene: "hooks",
        steps: [
          {
            id: "set",
            name: t("放脚跟", "Heel on", "Ferse auflegen"),
            text: t(
              "脚跟放到大约齐胯高的大点上。",
              "Put your heel on a big hold at about hip height.",
              "Leg die Ferse auf einen großen Griff etwa in Hüfthöhe.",
            ),
          },
          {
            id: "pull",
            name: t("往回拉", "Pull", "Ziehen"),
            text: t(
              "脚尖略朝外，大腿后侧发力，往身体这边拉。",
              "Toes turned slightly out, pull toward you with the back of your thigh.",
              "Fußspitze leicht nach außen, zieh mit der Oberschenkelrückseite zu dir.",
            ),
          },
          {
            id: "shift",
            name: t("移重心", "Shift", "Verlagern"),
            text: t(
              "重心移向挂脚那一侧。",
              "Move your weight toward the hooking side.",
              "Verlager das Gewicht zur Seite des Hooks.",
            ),
          },
          {
            id: "reach",
            name: t("伸手", "Reach", "Greifen"),
            text: t(
              "伸手的时候，挂着的腿一直用力。",
              "Keep the hooking leg pulling while you reach.",
              "Während du greifst, zieht das Hook-Bein weiter.",
            ),
          },
          {
            id: "toe",
            name: t("勾脚尖", "Toe hook", "Toehook"),
            text: t(
              "换一招：脚背顶住点的下沿，腿绷直。",
              "Another way: press the top of your foot up under the edge of a hold and keep the leg straight.",
              "Eine andere Art: Drück den Fußrücken von unten gegen die Griffkante und streck das Bein.",
            ),
          },
        ],
        mistakes: [
          {
            id: "lazy",
            name: t("挂了不发力", "A hook that does not pull", "Nur aufgelegt"),
            look: t(
              "脚放上去就不管了，等于没挂。",
              "The foot is put there and forgotten, which is as good as no hook.",
              "Der Fuß liegt nur da und wird vergessen. Das ist kein Hook.",
            ),
            fix: t("先拉住，再动手。", "Pull first, then move your hand.", "Erst ziehen, dann die Hand bewegen."),
          },
          {
            id: "twist",
            name: t("膝盖别着猛拉", "Yanking with a twisted knee", "Mit verdrehtem Knie reißen"),
            look: t(
              "膝盖和大腿后侧容易受伤。",
              "The knee and the back of the thigh are easily hurt this way.",
              "So verletzt man leicht Knie und Oberschenkelrückseite.",
            ),
            fix: t(
              "膝盖和脚尖朝同一个方向，慢慢加力。",
              "Point knee and toes the same way and build up the pull slowly.",
              "Knie und Fußspitze in dieselbe Richtung, Zug langsam aufbauen.",
            ),
          },
          {
            name: t("勾脚尖时腿发软", "A soft leg on a toe hook", "Weiches Bein beim Toehook"),
            look: t(
              "腿一弯，脚尖就脱出来了。",
              "The leg bends and the toe slips off.",
              "Das Bein beugt sich, und der Fuß rutscht heraus.",
            ),
            fix: t(
              "腿伸直，脚尖往小腿方向勾。",
              "Straighten the leg and pull your toes toward your shin.",
              "Bein strecken und die Zehen zum Schienbein ziehen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "挂上以后要真的往回拉，身体才贴得住墙。{practice}",
        "A hook keeps you close to the wall only if you really pull with it. {practice}",
        "Ein Hook hält dich nur dann an der Wand, wenn du wirklich damit ziehst. {practice}",
      ),
      t(
        "挂脚能替手省多少力，没有找到可靠的数字。",
        "We found no reliable figure for how much a hook saves your hands.",
        "Wie viel ein Hook den Händen abnimmt, dazu haben wir keine verlässliche Zahl gefunden.",
      ),
    ],
    drill: [
      t(
        "在低矮的墙上，每个挂点慢慢拉 3 次。不挑极限难度。{practice}",
        "On a low wall, pull slowly 3 times on each hook. Nothing at your limit. {practice}",
        "Zieh an einer niedrigen Wand an jedem Hook 3-mal langsam. Nichts an deiner Grenze. {practice}",
      ),
    ],
    pass: [
      t(
        "挂住脚跟以后，能松开一只手。",
        "With your heel hooked, you can let go with one hand.",
        "Mit eingehängter Ferse kannst du eine Hand lösen.",
      ),
    ],
    safety: [
      t(
        "一组 77 例急性攀岩膝伤里，挂脚跟占 40.3%，是最多的。{study}",
        "Of 77 acute knee injuries in climbers, 40.3% happened during heel hooks, the largest share for any move. {study}",
        "Von 77 akuten Knieverletzungen beim Klettern entstanden 40,3 % beim Heelhook, mehr als bei allem anderen. {study}",
      ),
      t(
        "大腿后侧或膝盖突然疼、啪地响一声，马上停。",
        "Sudden pain or a pop in the back of your thigh or your knee: stop at once.",
        "Plötzlicher Schmerz oder ein Knall im hinteren Oberschenkel oder im Knie: sofort aufhören.",
      ),
      t(
        "挂脚太高，可能头朝下掉时，可以请会做抱石保护的人帮忙。",
        "If a high hook could make you fall head first, have someone who knows how to spot stand by.",
        "Wenn du bei einem hohen Hook kopfüber stürzen könntest, bitte jemanden um Hilfe, der spotten kann.",
      ),
    ],
    strength: ["ROCK_TENSION"],
    src: ["naturfreunde-technik", "lutter-2020", "schoffl-heel-2016", "oeav-boulder", "chalkandcrag-de"],
  },
  {
    id: "steep-lock",
    level: "steep",
    title: t("锁定", "Lock-offs", "Blockieren"),
    ask: t(
      "什么时候非得弯着胳膊停住？",
      "When do I really have to stop on a bent arm?",
      "Wann muss ich wirklich mit gebeugtem Arm stehen bleiben?",
    ),
    lead: t(
      "脚帮不上、下一个点又差一截时才锁；先试抬脚，不行再锁。",
      "Only when your feet cannot help and the next hold is still a way off; try a higher foot first, and lock off only if that fails.",
      "Nur wenn die Füße nicht helfen und zum nächsten Griff noch ein Stück fehlt; versuch erst einen höheren Tritt und blockier nur, wenn das nicht geht.",
    ),
    parts: [
      {
        scene: "lock",
        steps: [
          {
            id: "feet",
            name: t("先看脚", "Check the feet", "Erst die Füße"),
            text: t(
              "先看脚能不能再高一步。",
              "First see whether a foot can go one step higher.",
              "Schau zuerst, ob ein Fuß noch höher kann.",
            ),
          },
          {
            id: "pull",
            name: t("拉起来", "Pull up", "Hochziehen"),
            text: t(
              "身体拉上去，肘往肋边收。",
              "Pull yourself up and draw the elbow in to your ribs.",
              "Zieh dich hoch und führ den Ellbogen an die Rippen.",
            ),
          },
          {
            id: "hold",
            name: t("锁住", "Lock off", "Blockieren"),
            text: t(
              "肩往下收住，胸靠近墙。",
              "Keep the shoulder down and your chest close to the wall.",
              "Schulter tief halten, Brust nah an die Wand.",
            ),
          },
          {
            id: "reach",
            name: t("伸手", "Reach", "Greifen"),
            text: t("另一只手伸出去。", "Send the other hand out.", "Die andere Hand geht raus."),
          },
          {
            id: "catch",
            name: t("抓到", "Catch", "Fassen"),
            text: t("抓稳下一个点。", "Get a firm hold of the next one.", "Fass den nächsten Griff sicher."),
          },
          {
            id: "long",
            name: t("放长手臂", "Long again", "Wieder lang"),
            text: t("马上把手臂放长。", "Straighten your arms again at once.", "Mach die Arme sofort wieder lang."),
          },
        ],
        mistakes: [
          {
            id: "stand",
            name: t("能站上去偏要锁", "Locking when you could stand", "Blockieren statt aufstehen"),
            look: t(
              "本来腿能送上去，却靠手硬拉。",
              "Your legs could have taken you up, but you haul with your arms.",
              "Die Beine hätten dich hochgebracht, doch du ziehst mit den Armen.",
            ),
            fix: t(
              "回到“腿推上去”那一课。",
              "Go back to the lesson on pushing with your legs.",
              "Geh zurück zur Lektion „Aus den Beinen steigen“.",
            ),
          },
          {
            id: "wing",
            name: t("肘外翘、耸肩", "Elbow out, shoulder up", "Ellbogen raus, Schulter hoch"),
            look: t(
              "肘离身体很远，肩顶到耳朵边。",
              "The elbow sticks out from the body and the shoulder creeps up to your ear.",
              "Der Ellbogen steht ab, und die Schulter wandert zum Ohr.",
            ),
            fix: t(
              "肘贴着身体，肩往下收。",
              "Elbow close to the body, shoulder down.",
              "Ellbogen an den Körper, Schulter nach unten.",
            ),
          },
          {
            name: t("锁着慢慢找点", "Searching while locked off", "Im Blockieren suchen"),
            look: t(
              "一直弯着胳膊找，力气很快用完。",
              "Looking around on a bent arm, you run out of strength fast.",
              "Wer mit gebeugtem Arm sucht, ist schnell am Ende.",
            ),
            fix: t("先看好，再拉。", "Look first, then pull.", "Erst schauen, dann ziehen."),
          },
        ],
      },
    ],
    points: [
      t(
        "肘弯 0°、90°、150° 时，肩大约抬高 0、18、44 厘米。{model}",
        "Bending the elbow 0°, 90° and 150° raises your shoulder by about 0, 18 and 44 cm. {model}",
        "Bei 0°, 90° und 150° Beugung kommt die Schulter etwa 0, 18 und 44 cm höher. {model}",
      ),
      t(
        "这时肘离受力线约 0、21、29 厘米：够得越高，越费力。{model}",
        "The elbow then sits about 0, 21 and 29 cm off the line of pull: the higher you get, the harder it is. {model}",
        "Der Ellbogen liegt dabei etwa 0, 21 und 29 cm neben der Zuglinie: je höher, desto anstrengender. {model}",
      ),
    ],
    drill: [
      t(
        "在直壁上挑容易的线。每次伸手，先在下一个点前停 1 秒再抓。还有余力就收工。{practice}",
        "On easy vertical problems, hover for 1 second before touching each hold. Do not go to failure. {practice}",
        "Verharr auf leichten senkrechten Bouldern vor jedem Griff 1 Sekunde. Nicht bis zur Erschöpfung. {practice}",
      ),
    ],
    pass: [
      t(
        "在大点上能锁住，稳稳摸到下一个点停 1 秒。{practice}",
        "On big holds you can lock off, touch the next hold without a wobble and pause there for 1 second. {practice}",
        "An großen Griffen kannst du blockieren, den nächsten Griff ruhig antippen und dort 1 Sekunde bleiben. {practice}",
      ),
    ],
    safety: [
      t("肘或肩疼就停。", "Stop if an elbow or shoulder hurts.", "Bei Schmerz in Ellbogen oder Schulter: aufhören."),
      t(
        "新手不要做单臂硬挂。",
        "As a beginner, skip hard one-arm hangs.",
        "Als Neuling keine harten einarmigen Hänger.",
      ),
    ],
    strength: ["ROCK_PULL"],
    src: ["outdoor-weite", "de-wiki", "dav-technik", "philly-lock"],
  },
];
