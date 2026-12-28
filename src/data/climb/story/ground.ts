import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const GROUND_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "ground-gear": {
    why: {
      kind: "safe",
      works: { scene: "gear", beat: "toe" },
      text: t(
        "第一次去可以租鞋。鞋挤得脚发麻，反而不敢踩实。先学会挑一双贴脚的，再看看要摘掉什么。",
        "You can rent shoes at first. Too tight, and you dare not stand on them. See what fits.",
        "Schuhe kannst du erst leihen. Zu enge traust du dich nicht zu belasten. Sieh, was passt.",
      ),
      told: [
        t("第一次去，鞋该怎么挑？", "First visit: how should the shoes fit?", "Erster Besuch: Wie sollen Schuhe sitzen?"),
        t("以为越紧越好，结果疼得不敢踩", "Tighter is better? Then it hurts to stand", "Je enger, desto besser? Dann tut es weh"),
        t("贴着脚，站五分钟也不麻", "Snug, and not numb after five minutes", "Eng, aber nach fünf Minuten nicht taub"),
        t("踩上脚点，脚跟也不打滑", "Stand on a hold: the heel must not slip", "Auf einem Tritt darf die Ferse nicht rutschen"),
        t("上墙前，戒指手表先摘掉", "Rings and watch off before you climb", "Ringe und Uhr ab, bevor du kletterst"),
      ],
      sure: t("脚跟不打滑，站五分钟脚也不麻。", "Your heel does not slip. After five minutes nothing is numb.", "Die Ferse rutscht nicht, nach fünf Minuten ist nichts taub."),
      helps: t("第一次去岩馆", "your first visit to a gym", "der erste Besuch in der Halle"),
      when: t(
        "第一次去岩馆之前。可以先租鞋试试，合脚了再买。",
        "On your first visit you will rent a pair of shoes. Look at this before you do, so that you do not pick a pair that is too tight or climb with a ring on.",
        "Beim ersten Besuch leihst du dir Schuhe aus. Schau vorher hier rein, damit du kein zu enges Paar nimmst und nicht mit Ring kletterst.",
      ),
      care: t("戒指、手表先摘掉", "Rings and watch off first", "Ringe und Uhr zuerst ablegen"),
    },
    captions: {
      gear: {
        steps: {
          heel: t("脚跟贴紧鞋后跟，脚趾顶到鞋头。", "Heel snug in the back, toes touching the front.", "Die Ferse sitzt hinten fest, die Zehen stoßen vorn an."),
          stand: t("两脚均匀用力，鞋紧但站得住。", "Put equal weight on both feet. The shoes should feel snug.", "Auf beiden Füßen stehen. Eng, aber es geht."),
          toe: t("用前脚掌内侧踩一下，脚跟别打滑。", "Use the inside of your forefoot and check for heel slip.", "Mit dem Innenballen antreten. Die Ferse darf nicht rutschen."),
          chalk: t("手伸进粉袋，出来把多的粉拍掉。", "Dip your hands in the chalk bag and pat off the excess.", "Hände in den Chalkbag, dann den Überschuss abklopfen."),
          strip: t("戒指、手表、项链摘掉，口袋掏空。", "Ring, watch and necklace off, pockets empty.", "Ring, Uhr und Kette ab, Taschen leer."),
        },
        slips: {
          small: [
            t("鞋太小，脚趾挤在一起，不敢踩实。", "Too small: your toes are crushed and you dare not press.", "Zu klein: Die Zehen sind gequetscht, du trittst nicht fest."),
            t("换大半码到一码，歇的时候脱掉。", "Go up half a size to one size. Take them off when you rest.", "Eine halbe bis ganze Größe mehr. In Pausen ausziehen."),
          ],
          socks: [
            t("穿袜子或普通鞋，踩上去就滑。", "In socks or street shoes you slip straight off.", "Mit Socken oder Straßenschuhen rutschst du sofort ab."),
            t("租一双攀岩鞋。", "Rent a pair of climbing shoes.", "Leih dir ein Paar Kletterschuhe."),
          ],
        },
      },
    },
  },
  "ground-map": {
    why: {
      kind: "read",
      works: { scene: "map", beat: "top" },
      text: t(
        "墙上几百个点，随手抓会越爬越乱。先认颜色，再找起步和顶；颜色代表多难，看馆里的牌子。",
        "Grab anything and it gets messy. Find one colour, its start and top. The gym’s sign says how hard.",
        "Such dir eine Farbe, ihren Start und ihr Top. Wie schwer sie ist, sagt das Schild in der Halle.",
      ),
      told: [
        t("满墙都是点，从哪儿开始？", "Holds everywhere. Where do you start?", "Überall Griffe. Wo fängst du an?"),
        t("哪个近就抓哪个，串到了别的线", "Grab whatever is near: that’s another climb", "Den nächsten nehmen? Der gehört woanders hin"),
        t("只看同一种颜色的点", "Look at one colour only", "Schau nur auf eine Farbe"),
        t("两手先放到标着起步的点上", "Both hands begin on the start holds", "Beide Hände beginnen an den Startgriffen"),
        t("两手抓住顶点，停稳才算完", "Both hands on the top, steady: done", "Beide Hände am Top, ruhig: geschafft"),
      ],
      sure: t("能指出起步和顶点，知道能否翻上去。", "Point at any climb and you can name its start and its top.", "Bei jedem Boulder kannst du Start und Top zeigen."),
      helps: t("进了馆，还没上墙", "in the gym, before you climb", "in der Halle, vor dem ersten Zug"),
      when: t(
        "各家岩馆用什么颜色表示难度，怎么标起步，都可能不一样。先看馆里的牌子，再挑最容易的线。",
        "You meet this in every gym that is new to you: each one decides what its colours mean and how it marks a start. Read the sign first, then pick the easiest climb.",
        "Das begegnet dir in jeder neuen Halle: Jede legt selbst fest, was die Farben bedeuten und wie ein Start markiert ist. Erst die Tafel lesen, dann den leichtesten Boulder wählen.",
      ),
      after: {
        lesson: "ground-gear",
        text: t("鞋穿好了，可墙上几百个点，还不知道该爬哪些。", "Your shoes are on, but of the hundreds of holds on the wall you do not know yet which are yours.", "Die Schuhe sitzen, aber welche der vielen Griffe an der Wand für dich sind, weißt du noch nicht."),
      },
      care: t("别站在攀爬者下方或身后", "Never stand below a climber", "Nie unter Kletternden stehen"),
    },
    captions: {
      map: {
        steps: {
          all: t("第一眼全是颜色，不用都看。", "All you see is colour. You need not look at all of it.", "Erst siehst du nur Farben. Du musst nicht alles anschauen."),
          one: t("看看还剩哪几个点能用。", "Pick one colour. The others do not exist.", "Such dir eine Farbe aus. Die anderen gibt es nicht."),
          start: t("两手放到标着起步的点上，脚离地。", "Both hands on the marked start, feet off the ground.", "Beide Hände an den markierten Start, Füße vom Boden."),
          top: t("两手摸到顶点，停稳，就算完成。", "Both hands on the top hold, steady: that is it done.", "Beide Hände ruhig am Top: Damit ist er geschafft."),
          zone: t("站在外面看，路过也要绕开这里。", "People land here. Watch from outside it.", "Hier landen Leute. Schau von außerhalb zu."),
        },
        slips: {
          mix: [
            t("用了别的颜色，就看不出线在哪了。", "With other colours in it, the climb is gone.", "Mit anderen Farben dazwischen ist die Linie weg."),
            t("上墙前问清楚：脚能不能踩别的颜色。", "Ask first: may the feet use other colours here?", "Frag vorher, ob die Füße andere Farben nutzen dürfen."),
          ],
          sit: [
            t("坐在垫子上聊天，会被掉下来的人砸到。", "Sit and chat on the mat, and someone may land on you.", "Wer auf der Matte sitzt, auf den kann jemand fallen."),
            t("人和水瓶都离开垫子。", "You and your bottle: off the mat.", "Du und deine Flasche: runter von der Matte."),
          ],
        },
      },
    },
  },
  "ground-down": {
    why: {
      kind: "safe",
      works: { scene: "fall", beat: "roll" },
      text: t(
        "跳下来时腿绷直、手往后撑，膝盖和手腕都容易伤。先学爬下来，再学两脚着地、屈膝后滚。",
        "Stiff legs or a hand behind you can hurt you. Learn to climb down, and how to land.",
        "Steife Beine oder eine Hand hinten können wehtun. Lern abzuklettern und richtig zu landen.",
      ),
      told: [
        t("爬上去了，还得下来", "You are up. Now you have to get down", "Oben bist du. Jetzt musst du runter"),
        t("直着腿落地，膝盖受冲击", "Land on stiff legs and your knees take it", "Mit steifen Beinen trifft es die Knie"),
        t("手往后一撑，手腕和肘容易伤", "A hand behind you can hurt wrist and elbow", "Hand nach hinten: riskant für Gelenk und Arm"),
        t("能爬下来，就别跳", "If you can climb down, don’t jump", "Wenn es geht, klettere ab"),
        t("两脚一起落地，屈膝往后滚", "If not: both feet, bend, roll back", "Sonst: beide Füße, Knie beugen, abrollen"),
      ],
      sure: t("连着十次落地，手都没碰垫子。", "Ten landings in a row, and no hand touched the mat.", "Zehn Landungen am Stück, und keine Hand berührt die Matte."),
      helps: t("每一条线都要下来", "every climb ends on the way down", "nach jedem Boulder geht es runter"),
      when: t(
        "每条线都用得上：爬完要下来，没爬完也可能突然掉下来。抱石没有绳子，落地全靠自己。",
        "You need it on every climb: you have to come down when you are done, and you may fall before. There is no rope in bouldering, so the landing is yours.",
        "Das brauchst du bei jedem Boulder: Danach musst du herunter, und vorher kannst du fallen. Beim Bouldern gibt es kein Seil, die Landung liegt bei dir.",
      ),
      after: {
        lesson: "ground-map",
        text: t("知道爬哪条、到哪算完，可到了顶还得下来。", "You know which climb is yours and where it ends. But from the top you still have to get down.", "Du weißt, welcher Boulder deiner ist und wo er endet. Aber vom Top musst du auch wieder herunter."),
      },
      care: t("落地时，手绝不往后撑", "Never put a hand back as you land", "Beim Landen nie nach hinten abstützen"),
    },
    captions: {
      down: {
        steps: {
          look: t("先低头看：垫子上没人，也没东西。", "Look down first: nobody and nothing on the mat.", "Erst nach unten schauen: niemand und nichts auf der Matte."),
          feet: t("一次只动一只脚，什么颜色都能踩。", "One foot at a time. Any colour will do now.", "Immer nur ein Fuß. Jetzt gilt jede Farbe."),
          arms: t("眼睛看着脚，双手逐个换到低处的点。", "Long arms, down hold by hold.", "Lange Arme, Griff für Griff nach unten."),
          low: t("接着爬，直到胯离垫子大约一米。", "Keep going until your hips are about a metre up.", "Weiter, bis die Hüfte noch etwa einen Meter hoch ist."),
          step: t("再看一眼身后，两脚同时落地。", "One more look behind you, step off, land on both feet.", "Noch ein Blick nach hinten, abspringen, beide Füße landen."),
        },
      },
      fall: {
        steps: {
          tuck: t("一松手就收下巴，眼睛看落点。", "The moment you let go: chin in, eyes on the landing.", "Sobald du loslässt: Kinn zur Brust, Blick zur Landung."),
          feet: t("两脚同时落地，别分得比胯宽。", "Both feet touch down together.", "Beide Füße setzen gleichzeitig auf."),
          knees: t("膝盖弯下去，像往后坐凳子。", "Bend your knees as if sitting back onto a stool.", "Geh in die Knie, als würdest du dich hinten hinsetzen."),
          roll: t("屁股先着垫，再顺势滚到背上。", "Seat first, then roll on over your back.", "Erst der Po, dann über den Rücken weiterrollen."),
          arms: t("拳头收在下巴前面，手不去撑。", "Fists under your chin. Don’t reach back to break your fall.", "Fäuste vor dem Kinn. Die Hände fangen nichts ab."),
        },
        slips: {
          back: [
            t("手往后一撑，手腕和肘先受力。", "A hand goes back: wrist and elbow take the blow.", "Die Hand geht nach hinten: Handgelenk und Ellbogen büßen."),
            t("先在垫上练后滚，两手一直收在胸前。", "Practise rolling back on the mat, hands at your chest.", "Roll auf der Matte nach hinten ab, Hände vor der Brust."),
          ],
          stiff: [
            t("腿是直的，力全压在脚踝和膝盖上。", "Straight legs: ankles and knees take all the force.", "Gestreckte Beine: Alles geht auf Knöchel und Knie."),
            t("从低处练，屈膝落地，只听见一声。", "Start low. Both feet should land with one sound.", "Fang niedrig an. Beide Füße landen mit einem Ton."),
          ],
        },
      },
    },
  },
  "ground-warmup": {
    why: {
      kind: "safe",
      works: { scene: "warmup", beat: "ramp" },
      text: t(
        "手指没热开就去拉难线，一下子要受很大的力。这一课给一套顺序：先热身，再一点点加难。",
        "A hard climb loads cold fingers all at once. Follow this order: warm up, then add a little at a time.",
        "Schweres belastet kalte Finger auf einen Schlag. Halt die Reihenfolge ein: erst warm, dann mehr.",
      ),
      told: [
        t("一进馆，就看中一条难线", "You walk in and spot a hard climb", "In der Halle lockt gleich etwas Schweres"),
        t("手指还没热，就一下子受大力", "Cold fingers take a big load all at once", "Kalte Finger bekommen sofort viel Last"),
        t("先动到微微出汗", "First move until you sweat a little", "Erst bewegen, bis du leicht schwitzt"),
        t("接着活动肩膀和髋", "Then loosen shoulders and hips", "Dann Schultern und Hüfte lockern"),
        t("再从最容易的线爬起", "Start on the easiest, then step it up", "Ganz leicht anfangen, langsam steigern"),
      ],
      sure: t("身上是热的，手指弯伸不发僵。", "You are warm, and your fingers bend without stiffness.", "Dir ist warm, und die Finger beugen sich ohne Steifheit."),
      helps: t("每次去，第一条线之前", "every visit, before the first climb", "jedes Mal, vor dem ersten Boulder"),
      when: t(
        "每次进馆都先热身，看中的难线也往后放。",
        "The same on every visit, above all when you walk in and see the hard climb you want. Easy ones first, then harder bit by bit.",
        "Bei jedem Besuch gleich, vor allem wenn du hereinkommst und den schweren Boulder siehst, den du willst. Erst leichte, dann Schritt für Schritt schwerer.",
      ),
      after: {
        lesson: "ground-down",
        text: t("落地会了，上墙前还得把身体热开。", "You’ve practised landing. Now warm up your fingers before you pull hard.", "Du hast das Landen geübt. Wärm die Finger auf, bevor du kräftig ziehst."),
      },
      care: t("热身后还疼，就别硬爬", "Pain that stays: no hard climbing today", "Schmerz, der bleibt: heute nichts Schweres"),
    },
    captions: {
      warmup: {
        steps: {
          heat: t("开合跳或小跑，跳到微微出汗。", "Jumping jacks or a jog, until you just begin to sweat.", "Hampelmänner oder Traben, bis du leicht schwitzt."),
          joints: t("绕肩，深蹲开胯，活动手腕和手指。", "Circle the shoulders, squat deep, move wrists and fingers.", "Schultern kreisen, tief hocken, Finger bewegen."),
          easy: t("挑直壁上最容易的线，慢慢爬。", "Take the easiest climb on the vertical wall, slowly.", "Nimm den leichtesten Boulder an der Senkrechten, langsam."),
          count: t("边爬边数，凑到一百个动作左右。", "Count as you climb, up to about a hundred moves.", "Zähl beim Klettern mit, bis etwa hundert Züge."),
          ramp: t("一条比一条难一点，中间下来歇会儿。", "Each a little harder, with a rest between.", "Jeder ein wenig schwerer, dazwischen Pause."),
        },
        slips: {
          cold: [
            t("人很兴奋，手指和肩膀还是冷的。", "You are keen, but fingers and shoulders are still cold.", "Du bist heiß drauf, Finger und Schultern sind noch kalt."),
            t("定个规矩：没数到一百，不上难线。", "Make it a rule: nothing hard before a hundred moves.", "Regel: vor hundert Zügen nichts Schweres."),
          ],
          stretch: [
            t("只拉伸不爬，手指没有慢慢受过力。", "Only stretching: the fingers never got a gradual load.", "Nur Dehnen: Die Finger wurden nie langsam belastet."),
            t("热身里一定要有爬，从最容易的开始。", "A warm-up has climbing in it. Begin with the easiest.", "Zum Aufwärmen gehört Klettern. Fang ganz leicht an."),
          ],
        },
      },
    },
  },
};
