import type { SnowLesson } from "./types";
import { SKATE_LESSON } from "./lessons-lift";
import { t } from "./text";

/** On the flat: standing, falling, getting up */
export const FLAT_LESSONS: SnowLesson[] = [
  {
    id: "stance",
    level: "flat",
    title: t("基本站姿", "Basic stance", "Grundposition"),
    lead: t(
      "找到一个松弛、能随时弯下去也能站起来的姿势，后面每一课都从它开始。",
      "Find a loose position you can sink and rise from at any moment. Every later lesson starts here.",
      "Finde eine lockere Haltung, aus der du jederzeit tiefer gehen und aufstehen kannst. Jede weitere Lektion beginnt hier.",
    ),
    first: {
      title: t("先把板穿上", "First, strap in", "Zuerst anschnallen"),
      rows: [
        {
          head: t("1. 找平地坐下", "1. Sit down on the flat", "1. Auf ebenem Schnee hinsetzen"),
          body: t(
            "选没人滑过来的地方，坐下来穿。",
            "Pick a spot nobody rides through and sit down to do it.",
            "Such dir einen Platz, durch den niemand fährt, und setz dich dafür hin.",
          ),
        },
        {
          head: t("2. 清雪", "2. Clear the snow", "2. Schnee entfernen"),
          body: t(
            "鞋底和固定器里的雪都弄干净。有防溜绳就先系在前腿上。",
            "Off your soles and out of the bindings. If there is a leash, fasten it to your front leg first.",
            "Von den Sohlen und aus der Bindung. Gibt es eine Fangleine, zuerst am vorderen Bein befestigen.",
          ),
        },
        {
          head: t("3. 前脚先进", "3. Front foot first", "3. Zuerst der vordere Fuß"),
          body: t(
            "{左|右}脚的脚跟推到底，贴紧靠背。先扣脚踝带，再扣脚尖带。",
            "Push your {left|right} heel right back against the highback. Ankle strap first, then the toe strap.",
            "Die {linke|rechte} Ferse ganz nach hinten an das Highback schieben. Erst der Knöchelriemen, dann der Zehenriemen.",
          ),
        },
        {
          head: t("4. 后脚照做", "4. The rear foot likewise", "4. Der hintere Fuß genauso"),
          body: t(
            "带子贴紧，脚不疼、不发麻。",
            "Straps snug, but no pain and no numb feet.",
            "Die Riemen sitzen fest, ohne dass der Fuß schmerzt oder taub wird.",
          ),
        },
        {
          head: t("以后在坡上穿", "Later, on a slope", "Später am Hang"),
          body: t(
            "坐在雪道边，面朝山下，先用脚跟在雪里刮出一个小台子，再扣后脚。",
            "Sit at the side of the run facing downhill, scrape a small ledge with your heels, then do up the rear foot.",
            "An den Pistenrand setzen, Blick ins Tal, mit den Fersen eine kleine Stufe in den Schnee schaben, dann den hinteren Fuß anschnallen.",
          ),
        },
      ],
    },
    parts: [
      {
        scene: "stance",
        steps: [
          {
            id: "even",
            name: t("两脚一样重", "Same weight on both feet", "Beide Füße gleich belastet"),
            text: t(
              "两只脚各站一半，髋在板的正中间。脚下整块鞋底都贴着，不踮脚也不勾脚。",
              "Half your weight on each foot, hips over the middle of the board, the whole sole flat.",
              "Auf jedem Fuß die Hälfte des Gewichts, Hüfte über der Brettmitte, die ganze Sohle liegt auf.",
            ),
          },
          {
            id: "bend",
            name: t(
              "踝、膝、髋一起弯",
              "Bend ankles, knees and hips",
              "Sprunggelenke, Knie und Hüfte beugen",
            ),
            text: t(
              "三个关节都弯一点，像要坐又没坐下去。膝盖朝脚尖的方向，小腿轻轻压住鞋舌，就是鞋前面那一片。",
              "All three joints give a little, as if about to sit. Knees point over the toes, shins rest on the boot tongues.",
              "Alle drei Gelenke geben etwas nach, als wolltest du dich gleich setzen. Die Knie zeigen über die Zehen, die Schienbeine liegen an der Zunge an.",
            ),
          },
          {
            id: "back",
            name: t("背挺住，手打开", "Back long, hands out", "Rücken lang, Hände offen"),
            text: t(
              "背是直的，不塌也不弓。两只手松松地放在板头、板尾上方，看得见自己的手套。",
              "Back straight, neither slumped nor arched. Hands loose over nose and tail, where you can see your gloves.",
              "Rücken gerade, weder rund noch hohl. Die Hände locker über Nose und Tail, sodass du deine Handschuhe siehst.",
            ),
          },
          {
            id: "look",
            name: t(
              "肩跟着板，头转过去",
              "Shoulders with the board, head turned",
              "Schultern mit dem Brett, Kopf gedreht",
            ),
            text: t(
              "肩膀和板平行，只把头转向{左|右}边，看板头要去的地方。",
              "Shoulders in line with the board. Turn only your head to the {left|right}, to where the nose will go.",
              "Schultern parallel zum Brett. Nur den Kopf nach {links|rechts} drehen, dorthin, wo die Nose hin soll.",
            ),
          },
          {
            id: "play",
            name: t(
              "蹲一蹲，前后刃晃一晃",
              "Up and down, toe to heel",
              "Auf und ab, Zehen und Fersen",
            ),
            text: t(
              "慢慢蹲下再站起来，再把重量移到脚尖、移到脚跟。板会跟着立起一点刃，记住这个感觉。",
              "Sink and rise slowly, then shift to your toes and to your heels. The board tips onto its edge a little: remember that feeling.",
              "Langsam tief und wieder hoch, dann das Gewicht auf die Zehen und auf die Fersen verlagern. Das Brett kantet ein wenig auf: Merk dir das Gefühl.",
            ),
          },
        ],
        mistakes: [
          {
            id: "waist",
            name: t("弯腰翘屁股", "Bent at the waist", "In der Hüfte abgeknickt"),
            look: t(
              "腿是直的，上身折下去。看着像蹲低了，其实腿一点缓冲都没有。",
              "Straight legs, folded upper body. It looks low, but the legs have nothing left to absorb with.",
              "Beine gestreckt, Oberkörper abgeklappt. Sieht tief aus, aber die Beine können nichts mehr abfedern.",
            ),
            fix: t(
              "先把胸抬起来，再弯脚踝和膝盖。小腿压到鞋舌就对了。",
              "Lift your chest first, then bend ankles and knees until your shins press the boot tongues.",
              "Erst die Brust aufrichten, dann Sprunggelenke und Knie beugen, bis die Schienbeine gegen die Zunge drücken.",
            ),
          },
          {
            id: "stiff",
            name: t("腿锁直了", "Legs locked straight", "Beine durchgestreckt"),
            look: t(
              "整个人像根棍子，板稍微一晃，人就跟着晃。",
              "You stand like a post: every wobble of the board goes straight through you.",
              "Du stehst wie ein Pfosten: Jedes Wackeln des Bretts geht direkt durch dich hindurch.",
            ),
            fix: t(
              "轻轻弹两下，停在弯着的位置，再开始滑。",
              "Bounce lightly twice, stop where your knees are bent, then set off.",
              "Zweimal leicht federn, mit gebeugten Knien stehen bleiben, dann losfahren.",
            ),
          },
          {
            id: "twist",
            name: t(
              "上身拧向板头",
              "Upper body twisted to the nose",
              "Oberkörper zur Nose verdreht",
            ),
            look: t(
              "像走路那样正对前方，肩膀和板成了十字，板会自己跑偏。",
              "You face forward as if walking. Shoulders and board form a cross, and the board drifts off line.",
              "Du stehst frontal wie beim Gehen. Schultern und Brett bilden ein Kreuz, das Brett läuft aus der Spur.",
            ),
            fix: t(
              "肩、髋、膝都转回来跟板平行，只有头朝前看。",
              "Bring shoulders, hips and knees back in line with the board. Only your head looks ahead.",
              "Schultern, Hüfte und Knie zurück in Brettrichtung. Nur der Kopf schaut nach vorn.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "重心在两脚正中，前后各一半。",
        "Weight in the middle, half on each foot.",
        "Gewicht in der Mitte, auf jedem Fuß die Hälfte.",
      ),
      t(
        "弯的是脚踝、膝盖和髋，不是腰。",
        "Bend ankles, knees and hips, not your back.",
        "Beuge Sprunggelenke, Knie und Hüfte, nicht den Rücken.",
      ),
      t(
        "肩、髋、膝大致和板平行。",
        "Shoulders, hips and knees roughly in line with the board.",
        "Schultern, Hüfte und Knie etwa parallel zum Brett.",
      ),
      t(
        "眼睛看要去的地方，不看脚。",
        "Look where you are going, not at your feet.",
        "Schau dorthin, wo du hinwillst, nicht auf die Füße.",
      ),
    ],
    drill: [
      t(
        "在家里就能练：两脚与肩同宽，侧身站，慢蹲十次。",
        "Practise at home: feet shoulder-width apart, side-on, ten slow squats.",
        "Das geht schon zu Hause: Füße schulterbreit, seitlich stehen, zehn langsame Kniebeugen.",
      ),
      t(
        "穿上板，在平地上左右、前后晃，再回到正中，做三轮。",
        "Board on, on the flat: rock nose to tail and toe to heel, then find the middle again. Three rounds.",
        "Mit Brett auf ebenem Schnee: zwischen Nose und Tail, Zehen und Fersen pendeln, dann zurück zur Mitte. Drei Runden.",
      ),
      t(
        "闭上眼睛再找一次。",
        "Close your eyes and find it once more.",
        "Mach die Augen zu und finde die Haltung noch einmal.",
      ),
    ],
    pass: [
      t(
        "闭着眼也能回到这个姿势",
        "You can find the position with your eyes closed",
        "Du findest die Haltung mit geschlossenen Augen",
      ),
      t(
        "蹲下、站起、压脚尖、压脚跟都不用扶东西",
        "You can sink, rise, tip to toes and heels without holding on",
        "Du kannst tief gehen, aufstehen, auf Zehen und Fersen kippen, ohne dich festzuhalten",
      ),
    ],
    safety: [
      t(
        "练之前先看清楚：平地、没人滑过来的地方。",
        "Pick flat ground where nobody rides through.",
        "Such dir ebenes Gelände, durch das niemand fährt.",
      ),
      t(
        "两只脚都绑上时很难挪步，旁边留一米空。",
        "With both feet strapped in you cannot step away: keep a metre clear around you.",
        "Mit beiden Füßen in der Bindung kannst du nicht ausweichen: Halte einen Meter Platz um dich frei.",
      ),
    ],
    src: ["CASI", "NZSIA-stance", "DSLV-green", "special-olympics"],
  },
  {
    id: "fall",
    level: "flat",
    title: t("怎么摔", "How to fall", "Richtig fallen"),
    lead: t(
      "第一天一定会摔。先学会低着摔、缩着摔，不用手去撑。",
      "You will fall on day one. Learn to go down low and tucked, and never to reach out with a hand.",
      "Am ersten Tag wirst du fallen. Lerne, tief und kompakt zu fallen und dich nie mit der Hand abzufangen.",
    ),
    parts: [
      {
        scene: "fall_back",
        name: t("往后摔", "Backwards", "Nach hinten"),
        steps: [
          {
            id: "low",
            name: t("先蹲低", "Get low", "Tief gehen"),
            text: t(
              "感觉要倒，别硬撑，马上往下蹲。离雪越近，摔得越轻。",
              "Feel it going? Don't fight it. Sink at once: the closer to the snow, the softer the landing.",
              "Merkst du, dass du kippst? Nicht dagegenhalten, sofort tief gehen. Je näher am Schnee, desto weicher.",
            ),
          },
          {
            id: "sit",
            name: t("握拳抱胸，坐下去", "Fists to chest, sit down", "Fäuste zur Brust, hinsetzen"),
            text: t(
              "手握成拳，两臂弯着收在胸前。屁股先着雪，不是手。",
              "Make fists, arms bent in front of your chest. Your seat lands first, never your hands.",
              "Hände zu Fäusten, Arme gebeugt vor die Brust. Der Po landet zuerst, nie die Hände.",
            ),
          },
          {
            id: "roll",
            name: t(
              "收下巴，滚到背上",
              "Chin in, roll onto your back",
              "Kinn zur Brust, über den Rücken rollen",
            ),
            text: t(
              "下巴贴胸口，背弓成一条弧，从屁股滚到上背。后脑勺始终离开雪面。",
              "Chin on chest, back rounded, roll from seat to upper back. The back of your head never touches the snow.",
              "Kinn auf die Brust, Rücken rund, vom Po auf den oberen Rücken rollen. Der Hinterkopf berührt nie den Schnee.",
            ),
          },
          {
            id: "wait",
            name: t("抬板，等停", "Board up, wait", "Brett hoch, warten"),
            text: t(
              "还在滑就把板抬离雪面，免得再挂住。停稳了再放下，坐起来。",
              "Still sliding? Lift the board so it cannot catch again. Once you stop, lower it and sit up.",
              "Rutschst du noch, heb das Brett an, damit es nicht wieder einhakt. Erst wenn du liegst, absetzen und aufsetzen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "hands",
            name: t(
              "手往后撑",
              "Reaching back with your hands",
              "Mit den Händen nach hinten abstützen",
            ),
            look: t(
              "张开手掌、胳膊伸直去接，整个人的重量都砸在手腕上。这是新手最典型的伤。",
              "Open palms and straight arms take your whole weight on the wrists. It is the classic beginner injury.",
              "Offene Hände und gestreckte Arme: Dein ganzes Gewicht landet auf den Handgelenken. Die typische Anfängerverletzung.",
            ),
            fix: t(
              "一上板就把手松松握着，摔的时候自然收到胸前。护腕也要戴。",
              "Keep your hands loosely closed from the start, so they fold to your chest by themselves. And wear wrist guards.",
              "Halte die Hände von Anfang an locker geschlossen, dann gehen sie von selbst zur Brust. Und trag Handgelenkschützer.",
            ),
          },
          {
            id: "stiff",
            name: t("直挺挺往后倒", "Falling back like a plank", "Steif nach hinten kippen"),
            look: t(
              "腿没弯，头往后甩，后脑勺最后砸在雪上，力气最大。",
              "Legs straight, head whipping back: the back of your head hits last and hardest.",
              "Beine gestreckt, der Kopf peitscht nach hinten: Der Hinterkopf schlägt zuletzt und am härtesten auf.",
            ),
            fix: t(
              "记三个字：蹲、拳、下巴。先在垫子上练滚背，再上雪。",
              "Three words: low, fists, chin. Practise rolling back on a mat before you try it on snow.",
              "Drei Wörter: tief, Fäuste, Kinn. Übe das Abrollen erst auf einer Matte, dann im Schnee.",
            ),
          },
        ],
      },
      {
        scene: "fall_front",
        name: t("往前摔", "Forwards", "Nach vorn"),
        steps: [
          {
            id: "low",
            name: t("先蹲低", "Get low", "Tief gehen"),
            text: t(
              "膝盖往前弯，身体放低，两手握拳收在胸前。",
              "Bend your knees forward, drop your body, fists in front of your chest.",
              "Knie nach vorn beugen, Körper absenken, Fäuste vor die Brust.",
            ),
          },
          {
            id: "knees",
            name: t("膝盖先到", "Knees first", "Knie zuerst"),
            text: t(
              "让膝盖先落到雪上，速度一下就小了。所以护膝有用。",
              "Let your knees touch down first. That takes most of the speed out, and it is why knee pads help.",
              "Lass zuerst die Knie aufsetzen. Das nimmt den größten Schwung, deshalb helfen Knieschoner.",
            ),
          },
          {
            id: "arms",
            name: t("前臂和胸口铺开", "Forearms and chest", "Unterarme und Brust"),
            text: t(
              "手肘弯着，整条前臂一起贴下去，拳头不散。顺着往前滑，别想一下停住。",
              "Elbows bent, lay your whole forearms down, fists still closed. Slide on; don't try to stop dead.",
              "Ellbogen gebeugt, die ganzen Unterarme aufsetzen, Fäuste zu. Weiterrutschen lassen, nicht schlagartig stoppen wollen.",
            ),
          },
          {
            id: "lift",
            name: t("抬头，抬板", "Head up, board up", "Kopf hoch, Brett hoch"),
            text: t(
              "脸抬离雪面，小腿往后勾，把板抬起来，滑到停。",
              "Keep your face off the snow, bend your knees to lift the board behind you, and slide to a stop.",
              "Gesicht weg vom Schnee, Unterschenkel anwinkeln, Brett hinter dir anheben und ausrutschen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "hands",
            name: t("伸手去撑", "Catching yourself on open hands", "Mit offenen Händen abfangen"),
            look: t(
              "胳膊伸直，手掌张开去推雪。力从手腕一路顶到肩膀。",
              "Arms straight, palms open against the snow. The force goes through the wrist up to the shoulder.",
              "Arme gestreckt, Handflächen gegen den Schnee. Die Kraft geht vom Handgelenk bis in die Schulter.",
            ),
            fix: t(
              "膝盖先弯下去，人低了，手就不会往外伸。",
              "Bend your knees first. When you are low, your hands no longer shoot out.",
              "Beug zuerst die Knie. Wenn du tief bist, schießen die Hände nicht mehr nach vorn.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "三件事按顺序：蹲低、握拳、收住（往后收下巴，往前抬头）。",
        "Three things in order: get low, make fists, tuck (chin in going back, head up going forward).",
        "Drei Dinge der Reihe nach: tief gehen, Fäuste machen, kompakt bleiben (nach hinten Kinn zur Brust, nach vorn Kopf hoch).",
      ),
      t(
        "别用张开的手掌去接。用屁股、背、前臂这些大面积的地方着雪。",
        "Never land on an open palm. Use the big surfaces: seat, back, forearms.",
        "Nie auf der offenen Hand landen. Nimm die großen Flächen: Po, Rücken, Unterarme.",
      ),
      t(
        "顺着滑一段，比一下子停住轻得多。",
        "Sliding on hurts far less than stopping dead.",
        "Weiterrutschen tut viel weniger weh als schlagartig stoppen.",
      ),
      t(
        "人还在滑，板就要离开雪面。",
        "While you slide, keep the board off the snow.",
        "Solange du rutschst, bleibt das Brett in der Luft.",
      ),
    ],
    blocks: [
      {
        title: t(
          "反刃那一下为什么最危险",
          "Why a caught edge is the worst fall",
          "Warum Verkanten der schlimmste Sturz ist",
        ),
        text: t(
          "前面两种摔，你都来得及蹲下去。反刃（卡刃）是山下那条刃突然咬住雪，板当场停住，人像被绊倒一样拍下去，往往来不及反应。面朝山上时会往后倒，后脑勺先着地。一项研究里，38 名头部重伤的单板滑雪者约三分之二是往后摔的，约四分之三摔在缓坡和中等坡上。",
          "In the two falls above you have time to sink. A caught edge is different: the downhill edge bites, the board stops at once and you are slammed down like someone tripped, often before you can react. Facing uphill, you go over backwards onto the back of your head. In a study of serious snowboard head injuries, about two thirds were backward falls and three quarters happened on gentle or moderate slopes.",
          "Bei den beiden Stürzen oben hast du Zeit, tief zu gehen. Beim Verkanten greift plötzlich die talseitige Kante, das Brett stoppt sofort und du wirst umgerissen, oft bevor du reagieren kannst. Mit Blick zum Berg fällst du rückwärts auf den Hinterkopf. In einer Studie zu schweren Kopfverletzungen beim Snowboarden waren rund zwei Drittel Rückwärtsstürze, drei Viertel passierten auf sanften oder mittleren Hängen.",
        ),
        items: [
          t(
            "头盔必须戴，第一天就戴。",
            "Wear a helmet, from the very first day.",
            "Trag einen Helm, vom ersten Tag an.",
          ),
          t(
            "只要板在横着滑，山下那条刃就要抬着。",
            "Whenever the board slides sideways, keep the downhill edge lifted.",
            "Solange das Brett seitlich rutscht, bleibt die talseitige Kante angehoben.",
          ),
          t(
            "真的来不及，也先收下巴。",
            "If there is no time for anything else, tuck your chin.",
            "Wenn für nichts anderes Zeit ist: Kinn zur Brust.",
          ),
        ],
      },
    ],
    drill: [
      t(
        "先不穿板，在垫子或厚雪上，从蹲着开始：往后滚五次，往前趴五次。",
        "Without the board first, on a mat or soft snow, starting from a squat: five backward rolls, five forward falls.",
        "Erst ohne Brett, auf einer Matte oder weichem Schnee, aus der Hocke: fünfmal nach hinten abrollen, fünfmal nach vorn fallen.",
      ),
      t(
        "穿上板，在平地上再来各三次，每次都检查：拳头握着吗，下巴收着吗。",
        "Then with the board on, on the flat, three of each. Check every time: fists closed, chin in?",
        "Dann mit Brett auf ebenem Schnee je dreimal. Jedes Mal prüfen: Fäuste zu, Kinn an der Brust?",
      ),
      t(
        "别人在练的时候隔开一点，一个一个来。",
        "Keep apart from others and take turns.",
        "Haltet Abstand und wechselt euch ab.",
      ),
    ],
    pass: [
      t(
        "有人喊“倒”，你能马上蹲低、握拳，手不往外伸",
        "Someone calls “fall” and you go low with closed fists, no hand reaching out",
        "Jemand ruft „Fallen“, und du gehst tief, Fäuste zu, keine Hand geht raus",
      ),
      t(
        "往后滚时后脑勺没碰到地",
        "Rolling back, your head never touches the ground",
        "Beim Abrollen berührt dein Hinterkopf nie den Boden",
      ),
    ],
    safety: [
      t(
        "头撞了一下，或者晕、恶心、记不清刚才的事：当天不再滑，马上找人看。重影、呕吐、脖子疼、昏过去过：马上叫救护。",
        "Hit your head, or dizzy, sick, unsure what just happened? Stop for the day and get checked at once. Double vision, vomiting, neck pain or passing out: call an ambulance.",
        "Kopf gestoßen, schwindlig, übel oder Erinnerungslücken? Für heute aufhören und sofort untersuchen lassen. Doppelbilder, Erbrechen, Nackenschmerzen oder Bewusstlosigkeit: sofort den Rettungsdienst rufen.",
      ),
      t(
        "手腕剧痛、肿、变形或使不上劲，按骨折处理：别动它，去看医生。",
        "A wrist that hurts badly, swells, looks bent or has no strength: treat it as broken. Keep it still and see a doctor.",
        "Starke Schmerzen, Schwellung, Fehlstellung oder keine Kraft im Handgelenk: wie einen Bruch behandeln. Ruhig halten und zum Arzt.",
      ),
      t(
        "实话：会摔能少受点力，但没有研究证明它能减少单板受伤。护腕和头盔有证据，两样都要。",
        "To be honest: falling well softens the blow, but no study shows it prevents snowboard injuries. Wrist guards and helmets do have evidence behind them, so use both.",
        "Ehrlich gesagt: Gut zu fallen mildert den Aufprall, aber keine Studie belegt, dass es Snowboardverletzungen verhindert. Für Handgelenkschützer und Helm gibt es Belege, also nimm beides.",
      ),
    ],
    src: [
      "DSLV-green",
      "NZSIA-two",
      "nakaguchi-2002",
      "degoede-2002",
      "russell-2007",
      "russell-2010",
    ],
  },
  {
    id: "get-up",
    level: "flat",
    title: t("怎么站起来", "Getting up", "Aufstehen"),
    lead: t(
      "坐着起、跪着起、从坐着翻成跪着，三样都学。第一个小时用得最多的就是它们。",
      "From sitting, from kneeling, and rolling from one to the other: learn all three. You will use them more than anything else in your first hour.",
      "Aus dem Sitzen, aus dem Knien und das Umdrehen dazwischen: Lerne alle drei. In der ersten Stunde brauchst du nichts öfter.",
    ),
    parts: [
      {
        scene: "up_heel",
        name: t("坐着起", "From sitting", "Aus dem Sitzen"),
        steps: [
          {
            id: "dig",
            name: t(
              "板横过来，后刃卡住",
              "Board across, heel edge in",
              "Brett quer, Fersenkante rein",
            ),
            text: t(
              "板横在坡上，后刃用力往雪里磕两下，磕出一个小台子，板就不会溜。",
              "Board across the slope. Kick the heel edge into the snow twice to make a small ledge, so the board cannot slip.",
              "Brett quer zum Hang. Die Fersenkante zweimal in den Schnee treten, bis eine kleine Stufe entsteht. So rutscht das Brett nicht weg.",
            ),
          },
          {
            id: "close",
            name: t("屁股挪近板", "Move your seat close", "Po nah ans Brett"),
            text: t(
              "把屁股挪到脚跟旁边，越近越省力。",
              "Shuffle your seat right up to your heels. The closer, the easier.",
              "Rutsch mit dem Po dicht an die Fersen. Je näher, desto leichter.",
            ),
          },
          {
            id: "hands",
            name: t(
              "一手撑，一手往前",
              "One hand down, one forward",
              "Eine Hand stützt, eine nach vorn",
            ),
            text: t(
              "{右|左}手在身后握拳撑雪，{左|右}手往前伸，够不够得着板的前刃都行。",
              "Push off the snow behind you with your {right|left} fist, and reach your {left|right} hand forward toward the toe edge.",
              "Mit der {rechten|linken} Faust hinter dir abstützen, die {linke|rechte} Hand nach vorn Richtung Zehenkante strecken.",
            ),
          },
          {
            id: "rock",
            name: t("往前一晃", "Rock forward", "Nach vorn schwingen"),
            text: t(
              "手一推，胸口往前扑到膝盖上方，重心落到脚上。一下子完成，别慢慢来。",
              "Push and throw your chest over your knees until your weight is on your feet. One quick move, not a slow one.",
              "Abdrücken und die Brust über die Knie bringen, bis dein Gewicht auf den Füßen steht. In einem Schwung, nicht langsam.",
            ),
          },
          {
            id: "stand",
            name: t("站稳后刃", "Stand on the heel edge", "Auf der Fersenkante stehen"),
            text: t(
              "脚尖一直勾着，慢慢站到弯膝的站姿。站直了反而容易往前栽。",
              "Keep your toes pulled up and rise into your bent-knee stance. Standing up too tall tips you forward.",
              "Zehen hochgezogen lassen und in die Haltung mit gebeugten Knien kommen. Ganz aufrecht kippst du nach vorn.",
            ),
          },
        ],
        mistakes: [],
      },
      {
        scene: "up_roll",
        name: t("翻身", "Rolling over", "Umdrehen"),
        steps: [
          {
            id: "lie",
            name: t("躺平，板抬起来", "Lie back, lift the board", "Hinlegen, Brett anheben"),
            text: t(
              "坐着往后躺，两腿收回来，把板抬离雪面。抬高一点，后面才翻得动。",
              "Lie back from sitting, draw your legs in and lift the board clear of the snow. The higher it is, the easier it turns.",
              "Aus dem Sitzen zurücklegen, Beine anziehen und das Brett vom Schnee heben. Je höher, desto leichter dreht es.",
            ),
          },
          {
            id: "swing",
            name: t("板头朝上绕过去", "Swing the nose over the top", "Nose oben herumführen"),
            text: t(
              "两腿把板举高，板尾点在雪上当支点，板头从上面绕过去。身体跟着往{右|左}侧翻。",
              "Hold the board up with both legs, rest the tail on the snow as a pivot and take the nose over the top. Your body rolls to the {right|left} with it.",
              "Das Brett mit beiden Beinen hochhalten, das Tail als Drehpunkt auf den Schnee setzen und die Nose oben herumführen. Der Körper rollt nach {rechts|links} mit.",
            ),
          },
          {
            id: "front",
            name: t("趴下来", "Land on your front", "Auf den Bauch rollen"),
            text: t(
              "肩膀先过去，{左|右}手撑到另一边的雪上，板落下来，前刃着雪。",
              "Your shoulders go first, your {left|right} hand lands on the other side, and the board comes down on its toe edge.",
              "Die Schultern gehen voran, die {linke|rechte} Hand landet auf der anderen Seite, das Brett kommt auf die Zehenkante.",
            ),
          },
          {
            id: "knees",
            name: t("推着跪起来", "Push back onto your knees", "Auf die Knie drücken"),
            text: t(
              "两拳撑雪，屁股往后送，坐到膝盖上。现在你面朝山上。",
              "Fists on the snow, push your seat back and kneel up. You are now facing uphill.",
              "Mit den Fäusten abstützen, Po nach hinten, auf die Knie kommen. Jetzt schaust du zum Berg.",
            ),
          },
          {
            id: "stand",
            name: t("从跪着站起来", "Stand up from there", "Von dort aufstehen"),
            text: t(
              "前刃卡稳，手推雪，膝盖离地，髋往山上送。和“跪着起”一样。",
              "Toe edge dug in, push off, knees up, hips to the hill: the same as getting up from kneeling.",
              "Zehenkante im Schnee, abdrücken, Knie hoch, Hüfte zum Berg: wie beim Aufstehen aus dem Knien.",
            ),
          },
        ],
        mistakes: [
          {
            name: t("翻到一半卡住", "Stuck halfway", "Auf halbem Weg hängen bleiben"),
            look: t(
              "板没抬够高：板头戳在雪里，或板尾插得太深转不动，腿被拧住。",
              "The board is not high enough: the nose catches, or the tail digs in so deep it cannot pivot, and your legs are twisted.",
              "Das Brett ist nicht hoch genug: Die Nose bleibt hängen, oder das Tail steckt so tief, dass es nicht drehen kann, und die Beine sind verdreht.",
            ),
            fix: t(
              "退回躺平，先把两腿抬高，再一口气翻过去。膝盖疼就停，别硬拧。",
              "Go back to lying flat, lift both legs first, then roll in one go. If a knee hurts, stop; never force it.",
              "Zurück auf den Rücken, erst beide Beine heben, dann in einem Zug drehen. Tut ein Knie weh, aufhören, nie erzwingen.",
            ),
          },
        ],
      },
      {
        scene: "up_toe",
        name: t("跪着起", "From kneeling", "Aus dem Knien"),
        steps: [
          {
            id: "dig",
            name: t("跪好，前刃卡住", "Kneel, toe edge in", "Knien, Zehenkante rein"),
            text: t(
              "面朝山上跪着，板在身后横着，前刃戳进雪里。",
              "Kneel facing uphill, the board across the slope behind you, its toe edge dug in.",
              "Knie mit Blick zum Berg, das Brett quer hinter dir, die Zehenkante im Schnee.",
            ),
          },
          {
            id: "hands",
            name: t("两手撑雪", "Both hands down", "Beide Hände aufsetzen"),
            text: t(
              "手握拳撑在身前，离膝盖近一点，屁股抬离小腿。",
              "Fists on the snow in front of you, close to your knees, and lift your seat.",
              "Fäuste vor dir in den Schnee, nah an den Knien, und den Po anheben.",
            ),
          },
          {
            id: "push",
            name: t("推起来，膝盖离地", "Push, knees up", "Hochdrücken, Knie ab"),
            text: t(
              "手推雪，膝盖离开地面，重量压到脚尖上。手一步步往回挪。",
              "Push off, lift your knees and put your weight on your toes. Walk your hands back toward your feet.",
              "Abdrücken, Knie anheben, Gewicht auf die Zehen. Die Hände Schritt für Schritt zu den Füßen zurücksetzen.",
            ),
          },
          {
            id: "stand",
            name: t("髋往山上送，站起来", "Hips uphill, stand", "Hüfte zum Berg, aufrichten"),
            text: t(
              "髋往山的方向送，胸口抬起来，小腿压住鞋舌，站稳。",
              "Bring your hips toward the hill, lift your chest, press your shins into the boots and stand.",
              "Hüfte zum Berg schieben, Brust heben, Schienbeine in die Schuhe drücken und stehen.",
            ),
          },
        ],
        mistakes: [
          {
            name: t("板先溜走了", "The board slides away", "Das Brett rutscht weg"),
            look: t(
              "板没有横在滚落线上，刃也没卡住，一站就往下跑。",
              "The board is not across the fall line and the edge is not dug in, so it runs off as you rise.",
              "Das Brett liegt nicht quer zur Falllinie und die Kante greift nicht. Beim Aufstehen fährt es los.",
            ),
            fix: t(
              "回去重来：先把板横好，把刃磕进雪里，再起身。",
              "Start again: board across, edge kicked in, then get up.",
              "Noch einmal von vorn: Brett quer, Kante in den Schnee, dann aufstehen.",
            ),
          },
          {
            name: t("怎么都起不来", "You just cannot get up", "Du kommst einfach nicht hoch"),
            look: t(
              "多半是地方太平，或者屁股离板太远。",
              "Usually the ground is too flat, or your seat is too far from the board.",
              "Meist ist es zu flach, oder dein Po ist zu weit vom Brett weg.",
            ),
            fix: t(
              "挪到稍微有点坡的地方。坐着起不来就翻身，改成跪着起。",
              "Move to a slightly steeper spot. If sitting does not work, roll over and get up from your knees.",
              "Geh an eine etwas steilere Stelle. Klappt es im Sitzen nicht, dreh dich um und steh aus dem Knien auf.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "起身之前，板一定横在滚落线上。",
        "Before you rise, the board lies across the fall line.",
        "Bevor du aufstehst, liegt das Brett quer zur Falllinie.",
      ),
      t(
        "身体离板越近越省力。",
        "The closer your body is to the board, the easier it gets.",
        "Je näher dein Körper am Brett ist, desto leichter geht es.",
      ),
      t(
        "站起来以后先停住，确认刃是立着的，再走。",
        "Once up, hold still and check your edge before you move.",
        "Oben erst stehen bleiben und die Kante prüfen, dann losfahren.",
      ),
      t(
        "翻身：躺平，把板抬起来，一条腿弯一条腿伸，滚过去就变成跪着了。",
        "To roll over: lie back, lift the board, bend one leg and stretch the other, and roll onto your knees.",
        "Umdrehen: hinlegen, Brett anheben, ein Bein beugen, eins strecken und auf die Knie rollen.",
      ),
    ],
    drill: [
      t(
        "找一小段缓坡，坐着起五次，跪着起五次。",
        "On a gentle slope: five times from sitting, five from kneeling.",
        "An einem sanften Hang: fünfmal aus dem Sitzen, fünfmal aus dem Knien.",
      ),
      t(
        "起来以后停三秒再坐下，练的是站稳。",
        "Hold for three seconds before sitting down again: the point is to stand still.",
        "Drei Sekunden stehen, dann wieder hinsetzen: Es geht ums ruhige Stehen.",
      ),
      t(
        "翻身来回各三次。",
        "Roll over three times each way.",
        "Dreimal in jede Richtung umdrehen.",
      ),
    ],
    pass: [
      t(
        "两种里至少一种，不用人拉就能起来",
        "You get up without help in at least one of the two ways",
        "Du kommst auf mindestens eine der beiden Arten ohne Hilfe hoch",
      ),
      t(
        "起来以后能站住，板不溜",
        "You stand still afterwards and the board does not slip",
        "Danach stehst du ruhig, das Brett rutscht nicht",
      ),
      t("会翻身", "You can roll over", "Du kannst dich umdrehen"),
    ],
    safety: [
      t(
        "坐在雪道边上，别坐在中间，也别停在坡顶后面、转弯后面这些上面看不见的地方。",
        "Rest at the edge of the run, never in the middle or where people above cannot see you.",
        "Setz dich an den Pistenrand, nie in die Mitte oder an Stellen, die von oben nicht einsehbar sind.",
      ),
      t(
        "起身前先看山上，没人过来再起。",
        "Look uphill before you get up.",
        "Schau nach oben, bevor du aufstehst.",
      ),
    ],
    src: ["CASI", "NZSIA-two", "DSLV-green", "FIS"],
  },
  SKATE_LESSON,
];
