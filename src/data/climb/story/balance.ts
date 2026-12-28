import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const BALANCE_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "balance-door": {
    why: {
      kind: "stay",
      works: { scene: "door", beat: "reach" },
      text: t(
        "同一边的手脚撑着，去够另一边的点，人会像门一样转开。这一课用“旗”压住它。",
        "Held on one side only, you swing open like a door when you reach across. A flag stops that.",
        "Nur an einer Seite gehalten, klappst du beim Greifen auf wie eine Tür. Eine Flagge verhindert es.",
      ),
      told: [
        t("下一个点在左上方", "The next hold is up to the left", "Der nächste Griff ist links oben"),
        t("右手右脚撑着，直接松左手", "Held on the right, you let your left hand go", "Rechts gehalten, lässt du links los"),
        t("人像门一样转开", "You swing open like a door", "Du klappst auf wie eine Tür"),
        t("左腿从右腿后面伸到右边", "Left leg goes behind the right, and across", "Linkes Bein hinter dem rechten hindurch"),
        t("重心拉回来，再松左手", "Your weight is back. Now reach", "Das Gewicht ist zurück. Jetzt greifen"),
      ],
      helps: t("只靠同侧的手脚撑着", "only one side holds you", "nur eine Seite hält dich"),
      when: t(
        "只剩同一边的手脚撑着，下一个点在另一边。直壁上有，仰角上更常见。",
        "Only the hand and foot of one side hold you, and the next hold is on the other side. You meet it on vertical walls and more often on overhangs.",
        "Nur Hand und Fuß einer Seite halten dich, der nächste Griff liegt auf der anderen. Das gibt es an der Senkrechten, im Überhang noch öfter.",
      ),
      after: {
        lesson: "feet-toes",
        text: t(
          "能换脚就先换脚：右手左脚成了对角，会稳得多。脚点太小换不了，或者下一步又得换回来，才用旗。",
          "Swapping feet works too: right hand and left foot are diagonal, and you are much steadier. But if the foothold is too small to swap on, or you would have to swap straight back, reach your left leg behind the right one and out to the right.",
          "Ein Fußwechsel geht auch: Rechte Hand und linker Fuß liegen über Kreuz, das ist viel stabiler. Ist der Tritt dafür zu klein oder müsstest du gleich zurückwechseln, streck das linke Bein hinter dem rechten nach rechts.",
        ),
      },
      sure: t("伸手的时候，身体不转。", "You can reach without swinging out.", "Du greifst, ohne aufzuklappen."),
      care: t("落地处两边都留空", "Keep both sides of the landing clear", "Auch seitlich Platz lassen"),
    },
    captions: {
      door: {
        steps: {
          axis: t("右手和右脚连成门轴，重心在它左边。", "Right hand and right foot: a hinge. Your weight is left of it.", "Rechte Hand, rechter Fuß: die Achse. Dein Gewicht liegt links."),
          swing: t("松开左手，身体就绕着这条线往外转。", "Release your left hand and you swing out round that line.", "Lass links los, und du drehst dich um diese Linie nach außen."),
          flag: t("左腿从右腿后面往右伸，鞋尖点墙。", "Cross your left leg behind your right, toe against the wall.", "Linkes Bein hinten kreuzen, Fußspitze rechts an die Wand."),
          reach: t("左手够下一个点，身体不再往外转。", "Reach with your left hand. You no longer swing out.", "Greif mit links. Du drehst dich nicht mehr nach außen."),
          side: t("左脚踩稳，右腿往右伸直，左手往左够。", "Left foot on, right leg out to the right, reach left.", "Linker Fuß am Tritt, rechtes Bein nach rechts, links greifen."),
        },
        slips: {
          limp: [
            t("左腿没伸远，身体还是往外转。", "Your left leg just hangs, so you still swing out.", "Das linke Bein hängt nur, du klappst trotzdem auf."),
            t("左腿伸直，再往右伸远一点。", "Straighten your left leg and reach further right.", "Streck das linke Bein weiter nach rechts aus."),
          ],
          wrongway: [
            t("左腿往左伸，身体反而转得更快。", "Your left leg sticks out to the left, so you swing faster.", "Mit dem linken Bein links außen drehst du noch schneller."),
            t("左腿从右腿后面往右伸。", "Cross your left leg behind your right, out to the right.", "Streck das linke Bein hinter dem rechten nach rechts."),
          ],
        },
      },
    },
  },
  "balance-turn": {
    why: {
      kind: "reach",
      works: { scene: "turnin", beat: "reach" },
      text: t(
        "正面伸手差一点，光转肩膀也够不到。把伸手那一侧的胯转向墙，肩跟过去，就能多够一截。",
        "Just short, and turning your shoulders won’t do it. Turn that hip to the wall to reach further.",
        "Knapp zu kurz, und Schultern drehen reicht nicht. Dreh diese Hüfte zur Wand, dann geht es.",
      ),
      told: [
        t("正面伸手，就差这一点", "Facing the wall, you are just short", "Frontal zur Wand fehlt ein kleines Stück"),
        t("只转肩膀，胯没动，还是够不着", "Turn only your shoulders: still short", "Nur die Schultern gedreht: reicht nicht"),
        t("伸哪只手，哪边的胯转向墙", "Turn the hip on that side to the wall", "Dreh die Hüfte dieser Seite zur Wand"),
        t("肩跟过去，手就够到了", "The shoulder follows, and you get there", "Die Schulter folgt, und du kommst hin"),
      ],
      sure: t("侧过身，左胳膊就不用弯那么多了。", "You bend your left arm less than when facing the wall.", "Eingedreht beugst du den linken Arm weniger als frontal."),
      helps: t("正面差一点够不着", "just out of reach face-on", "frontal knapp zu weit"),
      when: t(
        "直壁和仰角上，正面伸手差一点的时候。两个脚点左右分得开的仰角上，还可以用折膝。",
        "On vertical and overhanging walls, when you are just short facing the wall. On an overhang with footholds set wide apart there is also the drop knee.",
        "An der Senkrechten und im Überhang, wenn frontal ein Stück fehlt. Liegen im Überhang die Tritte weit auseinander, geht auch der Ägypter.",
      ),
      after: {
        lesson: "feet-hips",
        text: t("膝盖打开，胯已经贴墙了，可伸手那边的肩还是离墙远。", "With your knees open your hips are at the wall, but the shoulder you reach with is still away from it. Turn that hip in and the shoulder follows.", "Mit offenen Knien ist die Hüfte an der Wand, aber die greifende Schulter noch weg. Dreh diese Hüftseite ein, dann kommt die Schulter mit."),
      },
      care: t("折膝时膝盖一疼，就退出来", "Knee hurts in a drop knee? Come out", "Schmerzt das Knie beim Ägypter: raus"),
    },
    captions: {
      turnin: {
        steps: {
          front: t("正对着墙伸手，指尖差一点。", "Face the wall and reach: your fingertips are just short.", "Greif frontal: Den Fingerspitzen fehlt ein Stück."),
          edge: t("右脚换成小趾那一边踩点。", "Stand on the little-toe side of your right shoe.", "Steh rechts auf der Schuhseite beim kleinen Zeh."),
          turn: t("右胯和右肩转向墙，左臂伸直。", "Right hip and shoulder to the wall, left arm straight.", "Rechte Hüfte und Schulter zur Wand, linker Arm lang."),
          reach: t("腿蹬起来，右手往上够。", "Push with your legs, right hand up.", "Aus den Beinen hoch, rechte Hand nach oben."),
          knee: t("两脚往两边撑，右膝慢慢往里、往下压。", "Feet pressed apart, right knee inward and down.", "Füße auseinanderdrücken, rechtes Knie nach innen unten."),
          out: t("抓稳了，再慢慢转回正面。", "Once you have it, turn back slowly.", "Hast du den Griff sicher, dreh dich langsam zurück."),
        },
        slips: {
          shoulders: [
            t("只有肩膀转了，胯还留在外面。", "Only the shoulders turned. The hips stayed out.", "Nur die Schultern sind gedreht, die Hüfte blieb draußen."),
            t("从胯开始转，让胯骨碰到墙。", "Begin with the hip, until the bone touches the wall.", "Fang mit der Hüfte an, bis der Knochen die Wand berührt."),
          ],
          wrongside: [
            t("左胯贴墙，右手反而离墙更远了。", "The left hip went in, and the right hand is further off.", "Die linke Hüfte ging ran, die rechte Hand ist weiter weg."),
            t("伸哪只手，就转哪边的胯。", "Turn in the hip on the side you reach with.", "Dreh die Hüfte der Seite ein, mit der du greifst."),
          ],
        },
      },
    },
  },
  "balance-high": {
    why: {
      kind: "reach",
      works: { scene: "high", beat: "over" },
      text: t(
        "脚点高到了腰，踩上去硬拉，人起不来。膝盖先朝外打开，胯挪到脚上方，再蹬起来。",
        "Foothold at your waist: hauling won’t do. Open the knee, hips over the foot, then stand up.",
        "Tritt auf Hüfthöhe: Ziehen hilft nicht. Knie nach außen, Hüfte über den Fuß, aufstehen.",
      ),
      told: [
        t("下一个脚点，跟腰一样高", "The next foothold is as high as your waist", "Der nächste Tritt liegt auf Hüfthöhe"),
        t("胯还没移过去，硬拉起不来", "Hips not over it yet: hauling won’t do", "Hüfte noch nicht drüber: Ziehen hilft nicht"),
        t("膝盖先朝外打开", "First open your knee outward", "Öffne erst das Knie nach außen"),
        t("胯挪到这只脚上方", "Bring your hips over that foot", "Bring die Hüfte über diesen Fuß"),
        t("腿再一蹬，就站起来了", "Now push, and you stand up", "Jetzt drücken, und du stehst"),
      ],
      sure: t("手几乎不用力，就能站起来。", "You stand up with hardly any pull from your hands.", "Du stehst auf, fast ohne mit den Händen zu ziehen."),
      helps: t("只有一个很高的脚点", "one foothold, and it is high", "nur ein Tritt, und der ist hoch"),
      when: t(
        "只有一个高脚点可踩的时候。直壁和斜板上很常见，翻上墙顶也要用。",
        "When there is nothing in between and the only foothold is high. Common on vertical walls and slabs, and again when you go over the top.",
        "Wenn dazwischen nichts ist und der einzige Tritt hoch liegt. Häufig an der Senkrechten und auf Platten, und wieder beim Ausstieg.",
      ),
      after: {
        lesson: "feet-stand",
        text: t("还是“脚、移、站、手”的顺序。只是脚点太高，膝盖不先打开，重心就移不过去。", "Foot, shift, stand, reach: the order stays. But with the foothold at your waist, your weight cannot get over it until the knee opens.", "Fuß, verlagern, aufstehen, greifen: Die Reihenfolge bleibt. Liegt der Tritt aber auf Hüfthöhe, kommst du erst darüber, wenn das Knie aufgeht."),
      },
      care: t("膝盖受力大，疼就停", "Hard on the knee: stop if it hurts", "Belastet das Knie: bei Schmerz aufhören"),
    },
    captions: {
      high: {
        steps: {
          prep: t("手臂伸直，左脚先往上踩一步。", "Arms straight. Move your standing foot up a little first.", "Arme lang. Stell den Standfuß zuerst etwas höher."),
          lift: t("右膝朝外，右脚尖踩上高点。", "Open the hip, toe on the hold, knee pointing out.", "Hüfte öffnen, Spitze auf den Tritt, Knie nach außen."),
          rock: t("把胯往右脚那边移。", "Push your hips towards this foot.", "Schieb die Hüfte zu diesem Fuß."),
          over: t("重心移到右脚上，左脚就能离开了。", "Hips above the foot: the other one comes free.", "Hüfte über dem Fuß: Der andere wird frei."),
          stand: t("用右腿蹬起来，双手只管扶稳。", "Rise on one leg. The hands only steady you.", "Mit einem Bein hoch. Die Hände halten nur das Gleichgewicht."),
          reach: t("站稳了，右手再去够上面的点。", "You are up. Only now do you reach.", "Du stehst. Erst jetzt greifst du."),
        },
        slips: {
          knee: [
            t("膝盖朝前顶着墙，把自己推开。", "The knee points at the wall and pushes you off it.", "Das Knie zeigt zur Wand und drückt dich weg."),
            t("先把膝盖朝外打开，再压过去。", "Turn the knee out first, then move across.", "Erst das Knie nach außen, dann rüberschieben."),
          ],
          haul: [
            t("胯还没到脚上方，就靠手往上拽。", "Hips not over the foot yet, so the hands have to haul.", "Die Hüfte ist noch nicht über dem Fuß, die Hände zerren."),
            t("等另一只脚变轻了，再起身。", "Wait until the other foot is light, then stand up.", "Warte, bis der andere Fuß leicht ist, dann steh auf."),
          ],
        },
      },
    },
  },
};
