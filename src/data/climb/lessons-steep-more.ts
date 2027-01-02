import type { ClimbRef } from "./refs";
import { t } from "./text";
import type { ClimbLesson } from "./types";

/** In this order, as the tree has them: steep-roof, steep-kneebar, steep-compression */
export const STEEP_MORE_LESSONS: ClimbLesson[] = [
  {
    id: "steep-roof",
    level: "steep-more",
    title: t("屋檐", "Climbing roofs", "Im Dach klettern"),
    ask: t("头顶是平的，脚怎么待得住？", "The wall is a ceiling. How do my feet stay on?", "Die Wand ist eine Decke. Wie bleiben die Füße oben?"),
    lead: t(
      "每次伸手前，先把裤腰往天花板上顶一下；脚尖抠住点往回拉，胳膊放直。",
      "Before every reach, press your waistband up to the ceiling; claw with your toes and keep your arms long.",
      "Drück vor jedem Griff den Hosenbund zur Decke; zieh mit den Zehen und lass die Arme lang.",
    ),
    parts: [
      {
        scene: "roof",
        steps: [
          {
            id: "hang",
            name: t("胳膊放直", "Arms long", "Arme lang"),
            text: t("两手抓稳，胳膊伸直，先找好下一个点。", "Take a firm hold, let your arms go long and find the next hold.", "Fass sicher zu, lass die Arme lang und such den nächsten Griff."),
          },
          {
            id: "claw",
            name: t("脚尖抠住", "Claw with your toes", "Mit den Zehen ziehen"),
            text: t("脚尖抠进点里，往头这边拉，不只是搁着。", "Hook your toes into the holds and pull them toward your head. Do not just rest them there.", "Krall die Zehen in die Tritte und zieh sie Richtung Kopf. Nicht nur ablegen."),
          },
          {
            id: "lift",
            name: t("裤腰顶上去", "Waistband up", "Hosenbund hoch"),
            text: t("收腹夹臀，裤腰往天花板上顶。顶不起来，先重新踩脚，别急着伸手。{practice}", "Tighten belly and seat and press your waistband to the ceiling. If it will not go up, set your feet again before you reach. {practice}", "Bauch und Po fest, Hosenbund zur Decke. Geht er nicht hoch, setz erst die Füße neu, bevor du greifst. {practice}"),
          },
          {
            id: "hand",
            name: t("走一只手", "One hand", "Eine Hand"),
            text: t("一只手往前伸，两只脚一直在拉。", "One hand goes forward while both feet keep pulling.", "Eine Hand geht weiter, beide Füße ziehen durch."),
          },
          {
            id: "feet",
            name: t("脚跟上来", "Feet follow", "Füße nachholen"),
            text: t("一次挪一只脚，另一只不松劲。脚近一点，身体好绷。{practice}", "Move one foot at a time and keep pulling with the other. Closer feet make it easier to stay tight. {practice}", "Immer nur ein Fuß, der andere zieht weiter. Näher gesetzte Füße machen die Spannung leichter. {practice}"),
          },
          {
            id: "off",
            name: t("下来", "Getting down", "Runterkommen"),
            text: t("胳膊先拉一点，身体收紧，脚放到身子底下，看准垫子再松手。{advice}", "Pull up a little, tighten your body, let your feet come under you, look at the mat, then let go. {advice}", "Zieh dich etwas an, spann den Körper an, bring die Füße unter dich, schau auf die Matte, dann loslassen. {advice}"),
          },
        ],
        mistakes: [
          {
            id: "lunge",
            name: t("盯着大点就扑", "Lunging for the jug", "Zum Henkel hechten"),
            look: t("只看手，忘了脚。身体一拉直，脚就掉，人荡出去。", "Eyes on the hand, feet forgotten. You stretch out, your feet come off and you swing.", "Nur die Hand im Blick, die Füße vergessen. Du wirst lang, die Füße gehen ab, du pendelst."),
            fix: t("先顶裤腰，感觉两脚都在拉，再伸手。", "Waistband up first. Feel both feet pull, then reach.", "Erst den Hosenbund hoch. Spür beide Füße ziehen, dann greifen."),
          },
          {
            id: "bent",
            name: t("一路弯着胳膊", "Bent arms all the way", "Immer gebeugte Arme"),
            look: t("整个屋檐都弯着胳膊吊着，小臂很快就胀。", "Hang on bent arms the whole way and your forearms fill up fast.", "Hängst du die ganze Strecke an gebeugten Armen, sind die Unterarme schnell dick."),
            fix: t("只在伸手那一下弯，抓到就放直。", "Bend them only to reach. Long again as soon as you have the hold.", "Nur zum Greifen beugen. Sobald du hast, wieder lang."),
          },
          {
            name: t("脚跟只搭在檐口上", "A heel just laid on the lip", "Ferse nur auf der Kante abgelegt"),
            look: t("腿没有往回拉，翻上去那一下脚跟就滑了。", "The leg does not pull, and the heel slips just as you go over.", "Das Bein zieht nicht, und beim Aussteigen rutscht die Ferse weg."),
            fix: t("脚跟挂近身体，先拉紧再上。", "Set the heel close to you and pull before you go up.", "Ferse nah am Körper setzen und erst ziehen, dann hoch."),
          },
        ],
      },
    ],
    points: [
      t("脚尖往头那边拉，手往脚那边拉，人就绷在两头中间。胯一沉，两头都绷不住，脚先掉。{practice}", "Toes pull toward your head, hands toward your feet, and you are held tight in between. When your hips sag, neither end holds, and the feet go first. {practice}", "Die Zehen ziehen zum Kopf, die Hände zu den Füßen, dazwischen bist du gespannt. Sackt die Hüfte, hält keine Seite mehr, und die Füße gehen zuerst. {practice}"),
      t("翻过檐口常常比屋檐本身难。最省力的多半是挂脚跟。{practice}", "Getting over the lip is often harder than the roof itself. A heel hook usually saves the most strength. {practice}", "Über die Dachkante zu kommen ist oft schwerer als das Dach selbst. Am meisten Kraft spart meist ein Heelhook. {practice}"),
      t("245 个抱石摔伤的人里，62% 在空中转了身；伤到胳膊的人里，这个比例是 83%。{study}", "Of 245 people hurt in bouldering falls, 62% had turned in the air; among those who hurt an arm it was 83%. {study}", "Von 245 beim Bouldern Gestürzten und Verletzten hatten sich 62 % in der Luft gedreht, bei Armverletzungen waren es 83 %. {study}"),
    ],
    drill: [
      t("大点的低屋檐，只走两步就下来，练 3 次。每次伸手前都先顶一下裤腰。{practice}", "On a low roof with big holds, make only two moves and come down, 3 times. Waistband up before every reach. {practice}", "An einem niedrigen Dach mit großen Griffen nur zwei Züge, dann runter, 3-mal. Vor jedem Griff den Hosenbund hoch. {practice}"),
      t("单独练下来：抓着大点，收紧，放脚，两脚落地，练 5 次。{advice}", "Practise getting down on its own: big holds, tighten, feet down, land on both feet, 5 times. {advice}", "Üb das Runterkommen für sich: große Griffe, anspannen, Füße ab, auf beiden Füßen landen, 5-mal. {advice}"),
    ],
    pass: [
      t("抓到下一个点，两只脚都还在原处。", "You have the next hold and both feet are still where they were.", "Du hast den nächsten Griff, und beide Füße sind noch dort, wo sie waren."),
      t("下来的时候，次次都是脚先落地。", "Coming down, you land feet first every time.", "Beim Runterkommen landest du jedes Mal auf den Füßen."),
    ],
    safety: [
      t("屋檐上掉下来，背容易先着垫。先学会落地再来，垫子上别留人和东西。", "Off a roof you easily land on your back. Learn to land first, and keep the mat clear of people and things.", "Aus dem Dach landest du leicht auf dem Rücken. Lern erst das Landen und halt die Matte frei von Leuten und Sachen."),
      t("两只脚都挂着的时候，手先脱了会头朝下。要下来，先抓稳手点，再把挂着的脚一只只解开。", "With both feet hooked, losing your hands means falling head first. To come down, hold on well, then unhook one foot after the other.", "Sind beide Füße eingehakt und die Hände gehen ab, fällst du kopfüber. Zum Runterkommen erst gut festhalten, dann einen Fuß nach dem anderen lösen."),
    ],
    strength: ["ROCK_TENSION", "ROCK_CORE"],
    src: ["ellison-steep", "gresham-toe", "gresham-heel", "outdoor-overhang", "vultaggio-roof", "vsbk-boulder", "mt-bouldering", "beurienne-2025"],
  },
  {
    id: "steep-kneebar",
    level: "steep-more",
    title: t("锁膝（kneebar）", "Kneebars", "Kneebar (Knieklemmer)"),
    ask: t("仰角中间，能不能把手松开歇一会？", "Can I let go and rest in the middle of an overhang?", "Kann ich mitten im Überhang loslassen und mich ausruhen?"),
    lead: t(
      "脚踩下面的点，大腿顶住上面的点，脚跟往上踮，小腿就像一根撑杆，手能松开。",
      "Stand on the lower hold, put your thigh under the upper one and raise your heel: your lower leg is a strut, and a hand can let go.",
      "Fuß auf den unteren Tritt, Oberschenkel unter den oberen Griff, Ferse hoch: Der Unterschenkel ist eine Strebe, und eine Hand wird frei.",
    ),
    parts: [
      {
        scene: "kneebar",
        steps: [
          {
            id: "find",
            name: t("找间距", "Find the gap", "Den Abstand finden"),
            text: t("下面一个脚点，上面一个能顶大腿的大点，中间差不多一条小腿长。{practice}", "A foothold below, a big hold above to press your thigh against, about one lower leg apart. {practice}", "Unten ein Tritt, oben ein großer Griff für den Oberschenkel, dazwischen etwa ein Unterschenkel. {practice}"),
          },
          {
            id: "slide",
            name: t("膝盖送进去", "Knee in", "Knie hinein"),
            text: t("前脚掌先踩实，膝盖再从下面送到点底下。", "Stand firmly on the ball of your foot, then bring the knee up under the hold from below.", "Steh fest auf dem Ballen, dann führ das Knie von unten unter den Griff."),
          },
          {
            id: "press",
            name: t("脚跟往上踮", "Heel up", "Ferse hoch"),
            text: t("像踮脚那样使劲。顶住点的是膝盖上面的大腿，不是膝盖骨。{practice}", "Push as if going up on tiptoe. Your thigh, just above the kneecap, presses the hold, not the bone. {practice}", "Drück wie im Zehenstand. Am Griff liegt der Oberschenkel knapp über der Kniescheibe, nicht der Knochen. {practice}"),
          },
          {
            id: "test",
            name: t("先试再松", "Test it first", "Erst prüfen"),
            text: t("两手不离点，身体慢慢沉下去。腿不滑，才算锁住了。", "Keep both hands on and let your weight sink slowly. Only if the leg does not slip is it locked.", "Beide Hände bleiben am Griff, lass das Gewicht langsam sinken. Erst wenn das Bein nicht rutscht, sitzt es."),
          },
          {
            id: "rest",
            name: t("松一只手", "One hand off", "Eine Hand frei"),
            text: t("松开一只手抖一抖，看好接下来的点。", "Let one hand go, shake it out and look at what comes next.", "Lass eine Hand los, schüttel sie aus und schau dir die nächsten Griffe an."),
          },
          {
            id: "out",
            name: t("出来", "Getting out", "Wieder heraus"),
            text: t("两手先抓牢，想好这只脚去哪，再放下脚跟。{practice}", "Both hands firm again, know where this foot goes next, then lower the heel. {practice}", "Erst beide Hände fest, dann überlegen, wohin der Fuß geht, dann die Ferse senken. {practice}"),
          },
        ],
        mistakes: [
          {
            id: "soft",
            name: t("脚跟没踮就松手", "Letting go on a low heel", "Loslassen mit tiefer Ferse"),
            look: t("腿只是塞在那里。手一松，腿滑出来，人往后倒。", "The leg is only stuffed in. Let go, and it slides out and you tip back.", "Das Bein steckt nur lose. Lässt du los, rutscht es heraus, und du kippst nach hinten."),
            fix: t("脚跟抬高，小腿绷得像踮着脚。两手抓着，让腿慢慢吃重，不滑也不疼，再松一只手。", "Heel high, calf as hard as on tiptoe. With both hands on, let the leg take weight slowly. No slip, no pain: then one hand off.", "Ferse hoch, Wade hart wie im Zehenstand. Beide Hände dran, das Bein langsam belasten. Kein Rutschen, kein Schmerz: dann eine Hand weg."),
          },
          {
            id: "bone",
            name: t("用膝盖骨去顶", "Pressing with the kneecap", "Mit der Kniescheibe drücken"),
            look: t("骨头顶着点，又疼又滑。", "Bone on the hold: it hurts, and it slips.", "Knochen am Griff: Das tut weh und rutscht."),
            fix: t("先抓牢，放下脚跟退出来。重新放的时候，让膝盖上面的大腿贴住点。", "Hold on, lower your heel and come out. Setting it again, let the thigh above the knee lie against the hold.", "Festhalten, Ferse senken, heraus. Beim neuen Ansetzen liegt der Oberschenkel über dem Knie am Griff."),
          },
          {
            name: t("没想好就松腿", "Releasing without a plan", "Ohne Plan lösen"),
            look: t("腿一出来，下半身跟着甩出去。", "The leg comes out and your lower body swings away.", "Das Bein kommt heraus, und der Unterkörper pendelt weg."),
            fix: t("先收紧肚子，看好脚踩哪。", "Tighten your belly and pick the next foothold first.", "Erst den Bauch anspannen und den nächsten Tritt aussuchen."),
          },
        ],
      },
    ],
    points: [
      t("脚往下蹬，大腿往上顶，小腿撑在两个点中间。脚跟一落，撑开的距离变短，两头都松。{model}", "The foot pushes down, the thigh up, and the lower leg stands between the two holds. Lower the heel and you fill less of the gap: both ends come loose. {model}", "Der Fuß drückt nach unten, der Oberschenkel nach oben, dazwischen steht der Unterschenkel. Sinkt die Ferse, füllst du den Abstand nicht mehr aus, und beide Enden lösen sich. {model}"),
      t("间距差一点，可以调脚跟的高低，或者把小腿斜一点。要拧着腿硬塞才进得去，就换个地方。{practice}", "If the gap is a little off, adjust the height of your heel or tilt the shin. If the leg only goes in with a twist and force, look for another place. {practice}", "Passt der Abstand nicht ganz, ändere die Höhe der Ferse oder stell den Unterschenkel etwas schräg. Geht das Bein nur mit Verdrehen und Gewalt hinein, such eine andere Stelle. {practice}"),
      t("有人戴护膝：直接贴着皮肤，下沿刚好在膝盖骨上面，套在裤子外面会滑。{practice}", "Some wear a knee pad: on bare skin, its lower edge just above the kneecap. Over trousers it slides. {practice}", "Manche tragen ein Kniepad: direkt auf der Haut, Unterkante knapp über der Kniescheibe. Über der Hose rutscht es. {practice}"),
    ],
    drill: [
      t("离地很低、垫子完整的地方，找两个大造型。锁住，数 3 下，出来，每条腿 5 次，两手都不离点。{practice}", "Very low, over a complete mat, find two big volumes. Lock, count to 3, come out, 5 times with each leg, both hands on all the time. {practice}", "Ganz unten, über einer durchgehenden Matte, zwei große Volumen suchen. Bein verklemmen, bis 3 zählen, wieder lösen, je Bein 5-mal, beide Hände bleiben dran. {practice}"),
      t("都稳了，再试着松一只手。{practice}", "Only when all of them hold, try taking one hand off. {practice}", "Erst wenn alle halten, nimm probeweise eine Hand weg. {practice}"),
    ],
    pass: [
      t("松开一只手数到 5，腿没滑，膝盖不疼。", "One hand off for a count of 5: the leg does not slip and the knee does not hurt.", "Eine Hand weg, bis 5 zählen: Das Bein rutscht nicht, das Knie tut nicht weh."),
    ],
    safety: [
      t("先学会侧身折膝、挂脚跟和落地，再来试这个。", "Learn the drop knee, the heel hook and how to land before you try this.", "Lern erst Eindrehen, Heelhook und Landen, bevor du das probierst."),
      t("膝盖或脚踝一疼就出来。腿卡得太死，掉下来时可能拔不出来，少见，但有人提醒过。{practice}", "Come out as soon as a knee or ankle hurts. A leg that is jammed too hard may not come free in a fall: rare, but coaches warn of it. {practice}", "Geh heraus, sobald Knie oder Knöchel wehtun. Ein zu fest verklemmtes Bein kommt beim Sturz womöglich nicht frei: selten, aber es wird davor gewarnt. {practice}"),
      t("在陡墙上松手，人常是半倒着的，掉下来可能头先下去。第一次做，在低处，找会的人带。", "Hands off on a steep wall, you are often half upside down and may fall head first. The first time, stay low and have someone who knows kneebars with you.", "Ohne Hände hängst du im Steilen oft halb kopfüber und kannst mit dem Kopf voran fallen. Beim ersten Mal tief bleiben, mit jemandem, der es kann."),
      t("一组 77 例急性膝伤按挂脚跟、落地、高脚、折膝分了类，没有单列锁膝。专门研究锁膝受伤的资料没找到，所以有多危险说不准。{study}", "A series of 77 acute knee injuries sorts them by heel hook, landing, high step and drop knee and does not list kneebars. We found no study of kneebar injuries, so nobody can say how risky they are. {study}", "Eine Serie von 77 akuten Knieverletzungen nennt Heelhook, Landung, hohes Antreten und Eindrehen, Kneebars nicht. Eine Studie zu Kneebar-Verletzungen fanden wir nicht; wie riskant sie sind, lässt sich also nicht sagen. {study}"),
    ],
    strength: ["ROCK_LEGS", "ROCK_CORE"],
    src: ["lucas-kneebar", "friction-kneebar", "buys-knees", "trailcrag-kneebar", "lutter-2020"],
  },
  {
    id: "steep-compression",
    level: "steep-more",
    title: t("两边往里夹（compression）", "Compression", "Kompression"),
    ask: t("一条圆棱，没有能往下拉的点，怎么上去？", "A blunt prow and nothing to pull down on. How do I get up?", "Ein stumpfer Pfeiler, nichts zum Herunterziehen. Wie komme ich hoch?"),
    lead: t(
      "像抱冰箱那样，手和脚一起往中间夹；挪一只手之前，另外三处先多夹一点。",
      "Hug it like a fridge: hands and feet squeeze toward the middle, and before one hand moves the other three squeeze harder.",
      "Umarm ihn wie einen Kühlschrank: Hände und Füße drücken zur Mitte, und bevor eine Hand geht, drücken die anderen drei fester.",
    ),
    parts: [
      {
        scene: "squeeze",
        steps: [
          {
            id: "hug",
            name: t("抱住", "Hug it", "Umarmen"),
            text: t("正对着棱，两只手掌贴在两边。", "Face the edge, one palm on each side.", "Frontal vor die Kante, eine Handfläche auf jede Seite."),
          },
          {
            id: "legs",
            name: t("脚也来夹", "Legs too", "Auch die Beine"),
            text: t("一边脚跟挂住往里收，另一边用脚顶住。{practice}", "Hook one heel and draw it in, press the other foot against its side. {practice}", "Eine Ferse einhaken und heranziehen, den anderen Fuß gegen seine Seite drücken. {practice}"),
          },
          {
            id: "squeeze",
            name: t("一起往中间挤", "Squeeze together", "Gemeinsam drücken"),
            text: t("手和脚都朝棱的中间使劲，胸口两边绷紧。{practice}", "Hands and feet all push toward the middle; both sides of your chest go tight. {practice}", "Hände und Füße drücken alle zur Mitte, die Brust ist auf beiden Seiten angespannt. {practice}"),
          },
          {
            id: "hand",
            name: t("挪一只手", "Move a hand", "Eine Hand versetzen"),
            text: t("左手和两只脚先夹紧，右手再往上挪一点。", "First squeeze with the left hand and both feet, then move the right hand up a little.", "Erst mit der linken Hand und beiden Füßen fester drücken, dann die rechte ein Stück höher setzen."),
          },
          {
            id: "again",
            name: t("抓到再夹", "Squeeze again", "Wieder drücken"),
            text: t("手一落上去，四处马上一起再夹。{practice}", "The moment the hand lands, all four squeeze again. {practice}", "Sobald die Hand liegt, drücken alle vier wieder. {practice}"),
          },
          {
            id: "foot",
            name: t("换脚", "Move a foot", "Einen Fuß versetzen"),
            text: t("两只手夹着不松，脚往上挪一步。{practice}", "Both hands keep squeezing while a foot goes one step up. {practice}", "Beide Hände drücken weiter, während ein Fuß höher geht. {practice}"),
          },
        ],
        mistakes: [
          {
            id: "pull",
            name: t("往下拉", "Pulling down", "Nach unten ziehen"),
            look: t("两边的面没有边可以挂。往下拉，手掌就顺着滑下来。", "The sides have no edge to hang on. Pull down and your palms slide with it.", "An den Seiten gibt es keine Kante zum Einhängen. Ziehst du nach unten, rutschen die Hände mit."),
            fix: t("别往下拉，两只手掌朝对方推。", "Do not pull down. Push your palms toward each other.", "Nicht nach unten ziehen. Drück die Handflächen aufeinander zu."),
          },
          {
            id: "arms",
            name: t("只用手抱", "Arms only", "Nur mit den Armen"),
            look: t("脚吊着不干活，一换手，人就像门一样甩开。", "The feet hang idle, and when a hand moves you swing open like a door.", "Die Füße hängen untätig, und sobald eine Hand geht, schwingst du auf wie eine Tür."),
            fix: t("先把脚跟挂上，再动手。", "Get a heel on first, then move a hand.", "Erst die Ferse einhaken, dann die Hand bewegen."),
          },
          {
            name: t("死抱在正中间", "Stuck in the dead centre", "Starr in der Mitte"),
            look: t("两边一样使劲，哪只手都腾不出来。", "Both sides work equally hard, and neither hand can leave.", "Beide Seiten arbeiten gleich viel, und keine Hand kommt los."),
            fix: t("想挪右手，胯先往左靠一点；挪左手就反过来。{practice}", "To move the right hand, lean your hips a little to the left; for the left hand, the other way round. {practice}", "Für die rechte Hand lehnst du die Hüfte etwas nach links, für die linke umgekehrt. {practice}"),
          },
        ],
      },
    ],
    points: [
      t("手贴的面是竖的，不往下滑全靠摩擦。夹得越紧，越不容易滑。{model}", "Your hands lie on upright faces, and only friction keeps them from sliding. The harder you squeeze, the better they hold. {model}", "Deine Hände liegen an senkrechten Flächen, nur Reibung hält sie. Je fester du drückst, desto besser haften sie. {model}"),
      t("一边松了，另一边也跟着白夹：要夹住，两边得互相顶着。{model}", "Let one side go slack and the other squeezes for nothing: each side needs the other to push against. {model}", "Lässt eine Seite nach, drückt die andere ins Leere: Jede braucht die Gegenseite. {model}"),
    ],
    drill: [
      t("脚不离地，两手夹住一条棱，往下坠一点。慢慢松劲，手掌一开始滑就再夹紧。来回 5 次，找出刚好夹住的那个劲。{practice}", "Feet on the ground, hold an edge between your hands and lean your weight down a little. Ease off slowly, and squeeze again as soon as your palms start to slide. Do it 5 times and find the force that just holds. {practice}", "Füße am Boden, eine Kante zwischen den Händen halten und etwas Gewicht hineinhängen. Langsam nachlassen und wieder drücken, sobald die Hände zu rutschen beginnen. 5-mal, bis du die Kraft kennst, die gerade reicht. {practice}"),
      t("低处，手脚都夹上，右手、左手各往上挪一小步再回来，做 3 趟。{practice}", "Low down, squeeze with hands and feet, move each hand a small step up and back again, 3 rounds. {practice}", "Weit unten mit Händen und Füßen drücken, jede Hand einen kleinen Schritt hoch und zurück, 3 Durchgänge. {practice}"),
    ],
    pass: [
      t("挪一只手的时候，身体不往旁边甩。", "When one hand moves, your body does not swing to the side.", "Wenn eine Hand geht, schwingt der Körper nicht zur Seite."),
    ],
    safety: [
      t("肩和手腕在这里受力的角度很少见：先热身，疼就停。{practice}", "Shoulders and wrists are loaded at unusual angles here: warm up first, and stop if it hurts. {practice}", "Schultern und Handgelenke werden hier ungewohnt belastet: erst aufwärmen, bei Schmerz aufhören. {practice}"),
      t("挂着脚跟猛拉，膝盖和大腿后侧容易伤。慢慢加力。", "Yanking on a heel hook easily hurts the knee and the back of the thigh. Build up slowly.", "Ruckartiges Ziehen am Heelhook verletzt leicht Knie und hinteren Oberschenkel. Langsam steigern."),
      t("松开时人会往旁边转着掉，先看清两边有没有东西。{advice}", "When it lets go you fall turning to the side. Check first what stands there. {advice}", "Löst es sich, fällst du seitlich verdreht. Schau vorher, was dort steht. {advice}"),
    ],
    strength: ["ROCK_TENSION", "ROCK_PUSH"],
    src: ["schulte-compression", "grundkurs-compression", "gresham-heel", "gresham-sidepulls", "lutter-2020", "schoffl-heel-2016", "mt-bouldering"],
  },
];

/** What these lessons cite and no lesson before them does */
export const STEEP_MORE_REFS: Record<string, ClimbRef> = {
  "ellison-steep": {
    text: "Ellison J. Steep Climbing Tips, From Technique to Mindset. Climbing. 2022.",
    url: "https://www.climbing.com/skills/steep-climbing-tips-technique-mindset/",
  },
  "gresham-toe": {
    text: "Gresham N. Toe-Hooking and Clamping. UKClimbing. 2019.",
    url: "https://www.ukclimbing.com/articles/page.php?id=11552",
  },
  "gresham-heel": {
    text: "Gresham N. Technique: Heel Hooking. UKClimbing. 2018.",
    url: "https://www.ukclimbing.com/articles/skills/technique_-_heel_hooking-11327",
  },
  "gresham-sidepulls": {
    text: "Gresham N. Using Undercuts and Sidepulls. UKClimbing. 2019.",
    url: "https://www.ukclimbing.com/articles/skills/series/neil_gresham_technique_and_training/using_undercuts_and_sidepulls-12172",
  },
  "outdoor-overhang": {
    text: "Stöhr R, Burmester. Tipps: Klettern im Überhang. outdoor-magazin. 2016.",
    url: "https://www.outdoor-magazin.com/klettern/tipps-klettern-im-ueberhang/",
  },
  "vultaggio-roof": {
    text: "Vultaggio C. Learn to Master Roof Climbing. Climbing. 2017.",
    url: "https://www.climbing.com/skills/climbing-techniques-how-to-climb-roofs",
  },
  "vsbk-boulder": {
    text: "Jordi B. Ausbildungshandbuch Bouldern, Version 1.0. Verband Schweizer Boulder- und Kletteranlagen (VSBK). 2025.",
    url: "https://www.kletteranlagen.ch/wp-content/uploads/2025/11/Ausbildungshandbuch_Bouldern_1.0.pdf",
  },
  "lucas-kneebar": {
    text: "Lucas J. Rock Climbing Technique: How To Kneebar. Climbing. 2021.",
    url: "https://www.climbing.com/skills/climbing-techniques-better-kneebars",
  },
  "friction-kneebar": {
    text: "Friction Labs. How it Works: The Kneebar.",
    url: "https://frictionlabs.de/blog/how-it-works-the-kneebar",
  },
  "buys-knees": {
    text: "Buys J. Use your knees! UKClimbing. 2010.",
    url: "https://www.ukclimbing.com/articles/features/use_your_knees-3154",
  },
  "trailcrag-kneebar": {
    text: "Trail & Crag. How to kneebar.",
    url: "https://trailandcrag.com/rock-climbing/how-to-knee-bar",
  },
  "schulte-compression": {
    text: "Schulte C. Never Fall Off Slopers Again: compression climbing tips. Climbing. 2015.",
    url: "https://sportsweek.org/en/mountaineering/news/289483942/",
  },
  "grundkurs-compression": {
    text: "Grundkurs Bouldern. Keine Griffe? Kein Problem! Kompressionskletterei erklärt. 2020.",
    url: "https://grundkurs-bouldern.de/2020/07/keine-griffe-kein-problem-kompressionskletterei-erklaert/",
  },
};
