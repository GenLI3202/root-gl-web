import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const GROUND_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "ground-gear": {
    why: {
      kind: "safe",
      open: { scene: "gear", mistake: "small" },
      works: { scene: "gear", beat: "toe" },
      stuck: t("鞋挤到脚发麻，反而不敢踩实。", "Shoes so tight your feet go numb: now you dare not press.", "Schuhe so eng, dass die Füße taub sind: So tritt keiner fest."),
      sure: t("脚跟不打滑，站五分钟脚也不麻。", "Your heel does not slip. After five minutes nothing is numb.", "Die Ferse rutscht nicht, nach fünf Minuten ist nichts taub."),
      helps: t("第一次去岩馆", "your first visit to a gym", "der erste Besuch in der Halle"),
      when: t(
        "第一次去岩馆，可以先租鞋试试。鞋要贴脚，站几分钟脚也不麻。上墙前摘掉首饰和手表。",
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
      open: { scene: "map", beat: "all" },
      works: { scene: "map", beat: "top" },
      stuck: t("满墙都是点，不知道从哪个开始。", "Holds everywhere, and no idea where to begin.", "Überall Griffe, und kein Plan, wo es losgeht."),
      sure: t("能指出起步和顶点，知道能否翻上去。", "Point at any climb and you can name its start and its top.", "Bei jedem Boulder kannst du Start und Top zeigen."),
      helps: t("进了馆，还没上墙", "in the gym, before you climb", "in der Halle, vor dem ersten Zug"),
      when: t(
        "各家岩馆用什么颜色表示难度，怎么标起步，都可能不一样。先看馆里的牌子，再挑最容易的线。",
        "You meet this in every gym that is new to you: each one decides what its colours mean and how it marks a start. Read the sign first, then pick the easiest climb.",
        "Das begegnet dir in jeder neuen Halle: Jede legt selbst fest, was die Farben bedeuten und wie ein Start markiert ist. Erst die Tafel lesen, dann den leichtesten Boulder wählen.",
      ),
      after: {
        lesson: "ground-gear",
        text: t("鞋穿好了，可是墙上几百个点，还不知道哪些是给你爬的。", "Your shoes are on, but of the hundreds of holds on the wall you do not know yet which are yours.", "Die Schuhe sitzen, aber welche der vielen Griffe an der Wand für dich sind, weißt du noch nicht."),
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
      open: { scene: "fall", mistake: "back" },
      at: 2.0,
      works: { scene: "fall", beat: "roll" },
      stuck: t("掉下来时手往后一撑，手腕先受力。", "You fall and put a hand back: the wrist takes it all.", "Du fällst und stützt dich ab: Das trifft das Handgelenk."),
      sure: t("连着十次落地，手都没碰垫子。", "Ten landings in a row, and no hand touched the mat.", "Zehn Landungen am Stück, und keine Hand berührt die Matte."),
      helps: t("每一条线都要下来", "every climb ends on the way down", "nach jedem Boulder geht es runter"),
      when: t(
        "每条线都用得上：爬完要下来，没爬完可能突然掉下来。抱石没有绳子，落地就靠自己。",
        "You need it on every climb: you have to come down when you are done, and you may fall before. There is no rope in bouldering, so the landing is yours.",
        "Das brauchst du bei jedem Boulder: Danach musst du herunter, und vorher kannst du fallen. Beim Bouldern gibt es kein Seil, die Landung liegt bei dir.",
      ),
      after: {
        lesson: "ground-map",
        text: t("知道爬哪条、到哪算完了，可是到了顶还得下来。", "You know which climb is yours and where it ends. But from the top you still have to get down.", "Du weißt, welcher Boulder deiner ist und wo er endet. Aber vom Top musst du auch wieder herunter."),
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
      open: { scene: "warmup", mistake: "cold" },
      at: 1.6,
      works: { scene: "warmup", beat: "ramp" },
      stuck: t("一到馆就爬难的，手指还没准备好。", "Straight onto the hard one, with fingers that are not ready.", "Gleich an den schweren, und die Finger sind nicht so weit."),
      sure: t("身上是热的，手指弯伸不发僵。", "You are warm, and your fingers bend without stiffness.", "Dir ist warm, und die Finger beugen sich ohne Steifheit."),
      helps: t("每次去，第一条线之前", "every visit, before the first climb", "jedes Mal, vor dem ersten Boulder"),
      when: t(
        "每次进馆都先热身。就算一眼看中了难线，也先从容易的爬起，再慢慢加难。",
        "The same on every visit, above all when you walk in and see the hard climb you want. Easy ones first, then harder bit by bit.",
        "Bei jedem Besuch gleich, vor allem wenn du hereinkommst und den schweren Boulder siehst, den du willst. Erst leichte, dann Schritt für Schritt schwerer.",
      ),
      after: {
        lesson: "ground-down",
        text: t("学会了落地，上墙前还得热身。手指没热开就猛拉，容易受伤。", "You’ve practised landing. Now warm up your fingers before you pull hard.", "Du hast das Landen geübt. Wärm die Finger auf, bevor du kräftig ziehst."),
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
