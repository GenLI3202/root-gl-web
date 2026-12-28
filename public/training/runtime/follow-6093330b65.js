(() => {
  /* where the shared runtime was loaded from (its sound files sit beside it); a standalone page has none */
  const RUNTIME_URL = (document.currentScript && document.currentScript.src) || location.href;
  const $ = (s) => document.querySelector(s);
  /* language: Chinese is the source text; English and German come from src/en.json and src/de.json, keyed by the
     Chinese string. Order: ?lang=, the visitor's last choice, the host page's data-train-lang, else Chinese. */
  const EN = {"推拉平衡": "Push-pull balance", "身体张力": "Body tension", "专项·抱石": "Focus · bouldering", "哑铃推举": "Overhead press", "俯卧 Y 字举": "Prone Y raise", "反向腕弯举": "Reverse wrist curl", "空心支撑": "Hollow hold", "死虫式": "Dead bug", "伸出": "Reach out", "斜方肌下束": "Lower traps", "前臂伸肌": "Forearm extensors", "腹横肌": "Transversus abdominis", "站直，两脚与髋同宽，两手各拿一只哑铃举在肩旁、掌心朝前、前臂竖直；收紧腹部、夹臀，把哑铃推到头顶正上方、手臂伸直，肋骨不外翻、腰不后仰，再慢慢放回肩旁。": "Stand tall, feet hip-width apart, a dumbbell in each hand at the shoulders, palms forward, forearms upright. Brace and squeeze the glutes, press the dumbbells to straight over your head with the arms straight, ribs down and no arch in the low back, then lower slowly back to the shoulders.", "俯卧，额头垫条毛巾，双臂斜向前伸过头顶成 Y 字（和身体约成 135°）、拇指朝上；先把肩胛往后、往下收，再带着手臂抬离地面几厘米，不耸肩、不抬头，停一下再慢慢放下。": "Face down, forehead on a towel, arms reaching forward past the head in a Y (about 135° from the body), thumbs up. Set the shoulder blades back and down first, then lift the arms a few centimetres, no shrug and head down; pause, then lower slowly.", "坐在椅子上，身体前倾，两前臂放在大腿上、手腕伸出膝盖外，掌心朝下，每只手握一只很轻的哑铃（或一瓶水）；前臂贴住大腿不动，只用手腕把手背慢慢抬起，停一下，再慢慢放到手腕略低于前臂。": "Sit on a chair leaning forward, both forearms on the thighs with the wrists past the knees, palms down, a very light dumbbell (or a water bottle) in each hand. Keep the forearms on the thighs and lift the backs of the hands slowly with the wrists alone; pause, then lower slowly until the hands are a little below the forearms.", "仰卧，先把下背压住地面，再把肩膀和伸直的双腿一起抬离地面一点，双臂伸到头顶、贴着耳朵，下巴微收，正常呼吸；腰一离地就把腿抬高一点或屈膝，双手放在身体两侧会容易些。": "On your back, press the low back into the floor first, then lift the shoulders and the straight legs just off the floor together, arms overhead by the ears, chin slightly tucked, breathing normally. If the low back comes up, raise the legs a little or bend the knees; arms by your sides makes it easier.", "仰卧，双臂伸直朝向天花板，髋和膝都弯 90°、小腿和地面平行；下背压住地面，呼气时把一侧手臂往头顶方向、对侧腿往前慢慢伸远，手脚都不碰地，停一下再收回，换另一侧。": "On your back, arms straight up to the ceiling, hips and knees bent 90° with the shins level with the floor. Press the low back down; breathing out, slowly reach one arm back past your head and the opposite leg out long, neither touching the floor, pause, then bring them back and switch sides.", "依据：站姿哑铃推举的三角肌肌电在几种推举里最高 [R44]（只读到摘要）": "Source: the standing dumbbell press gave the highest deltoid EMG of the shoulder-press variants [R44] (abstract only)", "依据：俯卧、手臂顺着斜方肌下束方向举过头时，斜方肌下束肌电最高 [R43]；多练斜方肌中下束、少用上束 [R20]；肩是攀岩第二常见的伤处 [R46][R47]（都只读到摘要）": "Source: the prone overhead raise in line with the lower trapezius gave the highest lower-trapezius EMG [R43]; favour the middle and lower trapezius over the upper [R20]; the shoulder is climbing's second most common injury site [R46][R47] (all abstract only)", "依据：攀岩者的手指屈肌比不攀岩的人强约 37%，伸肌没有差别 [R45]（只读到摘要）；练伸肌能不能防伤，没有试验证据": "Source: climbers' finger flexors were about 37% stronger than non-climbers', their extensors no different [R45] (abstract only); no trial shows that extensor work prevents injury", "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]；空心支撑本身是体操和攀岩的常见练法，没有找到专门研究它的论文": "Source: isometric and dynamic core training both improved climbers' climbing-specific core tests [R42]; the hollow hold itself is common practice in gymnastics and climbing, and I found no study of it", "依据：死虫式练腰盆稳定 [R49]（只读到摘要）；等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]": "Source: the dead bug for lumbopelvic stability [R49] (abstract only); isometric and dynamic core training both improved climbers' climbing-specific core tests [R42]", "推到头顶正上方": "Press straight up", "收腹，腰不后仰": "Brace, no back arch", "慢慢放回肩旁": "Slowly to the shoulders", "两臂成 Y 字": "Arms in a Y", "只动手腕": "Only the wrist moves", "掌心朝下": "Palm down", "手背抬到最高": "Hand up high", "前臂贴住大腿": "Forearms stay down", "下背压住地面": "Low back pressed down", "腿伸直，离地一点": "Legs straight, just up", "手臂贴着耳朵": "Arms by the ears", "腿慢慢伸远": "Leg out slowly", "手脚都不碰地": "Hand, foot off the floor", "慢慢收回": "Back in slowly", "✕ 腰往后仰": "✕ Low back arches", "✕ 抬前臂、身体借力": "✕ Forearms lift, body swings", "✕ 腰离开地面": "✕ Low back comes off the floor", "✕ 腿放太低，腰离地": "✕ Legs too low, back lifts", "侧面": "Side", "从上方 45° 看": "45° FROM ABOVE", "正面": "Front", "鸟狗式": "Bird dog", "抬起": "Lift", "停": "Hold", "放回": "Lower", "右手左腿": "Right arm, left leg", "左手右腿": "Left arm, right leg", "臀大肌": "Glute max", "腹斜肌": "Obliques", "竖脊肌": "Spinal erectors", "肩部": "Shoulders", "脊柱中立、下巴微收，对侧手脚只抬到与身体齐平，停 2 秒，骨盆不转、腰不塌。": "Neutral spine, chin slightly tucked. Lift the opposite arm and leg only to body height and hold 2 s; keep the pelvis from turning and the lower back from sagging.", "依据：Doyle 第 9 章 p.146–151；臀大肌肌电 [R11][R12]（只读到摘要）": "Source: Doyle ch. 9 pp. 146–151; glute max EMG [R11][R12] (abstract only)", "从侧面看": "SIDE", "臀部发力": "Drive with the glutes", "骨盆保持水平": "Keep the pelvis level", "只抬到与身体齐平": "Only to body height", "骨盆不转": "Pelvis stays square", "腰不塌，慢慢放回": "No sag, lower slowly", "✕ 骨盆翻转": "✕ Pelvis rolls open", "平板支撑": "Plank", "腹直肌": "Rectus abdominis", "臀肌": "Glutes", "手肘在肩正下方，绷紧核心（不是吸肚子）、夹紧臀部，下巴微收，头到脚跟一直线，能正常呼吸说话。": "Elbows right under the shoulders. Brace the core (don't suck the belly in), squeeze the glutes, tuck the chin slightly; one straight line from head to heels, and you can still breathe and talk.", "依据：Doyle 第 9 章 p.146–149；腹肌与竖脊肌肌电 [R16]": "Source: Doyle ch. 9 pp. 146–149; abdominal and erector EMG [R16]", "肘在肩正下方": "Elbow under shoulder", "绷紧核心，不吸肚子": "Brace, don't suck in", "夹紧臀部": "Squeeze the glutes", "下巴微收": "Chin slightly tucked", "头到脚跟一直线": "Head to heels in line", "✕ 塌腰": "✕ Sagging back", "侧平板": "Side plank", "左手撑": "Left arm down", "右手撑": "Right arm down", "臀中肌": "Glute med", "腹外斜肌": "External obliques", "腰方肌": "Quadratus lumborum", "手肘在肩正下方，绷紧核心，髋部上下叠起、不前后翻，身体成直线不塌髋；觉得轻松可以抬起上侧腿。": "Elbow right under the shoulder, core braced, hips stacked and not rolling forward or back; body in a straight line, hips don't drop. If it feels easy, lift the top leg.", "依据：Doyle 第 9 章 p.149–150；臀中肌与腹外斜肌肌电 [R14][R12]": "Source: Doyle ch. 9 pp. 149–150; glute med and external oblique EMG [R14][R12]", "从正面看": "FRONT", "髋别往下掉": "Don't let the hips drop", "下侧腰腹发力": "Bottom side works", "两髋上下叠起": "Hips stacked", "✕ 塌髋": "✕ Hips sag", "臀桥": "Glute bridge", "顶髋": "Hips up", "下放": "Lower", "腘绳肌": "Hamstrings", "核心": "Core", "双脚与肩同宽，先绷紧核心、夹臀再顶髋，顶到膝-髋-肩一直线，不过度挺腰；每次下放轻触地面。觉得轻松就改单腿。": "Feet shoulder-width. Brace, squeeze the glutes, then drive the hips up until knee, hip and shoulder line up, without arching the back; touch the floor lightly each time. If it feels easy, go single-leg.", "依据：Doyle 第 9 章 p.150–151；臀肌选择 [R11][R12]（只读到摘要）": "Source: Doyle ch. 9 pp. 150–151; glute exercise selection [R11][R12] (abstract only)", "夹臀，顶髋": "Squeeze, hips up", "膝-髋-肩一直线": "Knee-hip-shoulder line", "慢放，轻触地": "Slow down, light touch", "✕ 挺腰顶过头": "✕ Over-arched back", "俯卧撑": "Push-up", "推起": "Push", "胸大肌": "Pecs", "肱三头肌": "Triceps", "三角肌前束": "Front delts", "前锯肌": "Serratus anterior", "手放在最低点时前臂竖直的位置，身体保持平板一线，下放到底再推起。做不满就把手撑在床沿或桌边。": "Place the hands where the forearms are vertical at the bottom. Keep the body in one plank line, lower all the way, then push up. If you can't finish the set, put your hands on a bed edge or table.", "依据：Doyle 第 8 章 p.131–132；胸大肌、三头、前锯肌肌电 [R18]": "Source: Doyle ch. 8 pp. 131–132; pec, triceps and serratus EMG [R18]", "前臂竖直": "Forearms vertical", "身体一条线": "Body in one line", "胸和三头发力": "Chest and triceps push", "单腿蹲触地": "Single-leg touchdown", "右腿": "Right leg", "左腿": "Left leg", "条腿": "leg", "下蹲伸手": "Reach down", "站起": "Stand", "股四头肌": "Quads", "单腿站，屈髋前倾，手伸向对侧脚的大脚趾，脊柱中立，支撑腿膝盖对准脚尖；悬空脚回到支撑脚旁。": "Stand on one leg, hinge forward at the hip and reach for the big toe of the opposite foot. Neutral spine, standing knee tracks over the toes; bring the free foot back beside the standing foot.", "依据：Doyle 第 7 章 p.114、p.120–121；单腿动作的臀大肌肌电 [R13]（只读到摘要）": "Source: Doyle ch. 7 p. 114, pp. 120–121; glute max EMG in single-leg moves [R13] (abstract only)", "膝对脚尖": "Knee over toes", "伸向对侧大脚趾": "Reach to opposite big toe", "脊柱中立": "Neutral spine", "臀腿发力站起": "Glutes and legs stand you up", "✕ 膝盖内扣": "✕ Knee caves in", "高脚杯深蹲": "Goblet squat", "下蹲": "Squat", "内收肌": "Adductors", "哑铃竖着抱在胸前，下蹲到膝盖约 80°（大腿接近水平），膝盖对第二脚趾，背不弓、胸不塌，脚跟踩实。": "Hold the dumbbell upright at your chest. Squat until the knees are at about 80° (thighs near level), knees over the second toe, back not rounded, chest up, heels planted.", "依据：Doyle 第 7 章 p.113–115；屈膝角度与膝关节负荷 [R26]（只读到摘要）": "Source: Doyle ch. 7 pp. 113–115; knee angle and joint load [R26] (abstract only)", "脚跟踩实": "Heels planted", "大腿接近水平": "Thighs near level", "膝盖别内扣": "Knees don't cave", "罗马尼亚硬拉": "Romanian deadlift", "屈髋下放": "Hinge down", "伸髋起身": "Hips through", "膝盖微屈，臀部向后推、上身折叠，背始终平直不弓，抬头，哑铃贴着腿走；起身时臀腿发力，站直但不后仰。": "Soft knees. Push the hips back and fold the torso, back flat the whole time, eyes up, dumbbells sliding along the legs. Stand up with the glutes and hamstrings, tall but not leaning back.", "依据：Doyle 第 7 章 p.116–118；硬拉与 RDL 的肌电对比 [R07][R08]": "Source: Doyle ch. 7 pp. 116–118; deadlift vs RDL EMG [R07][R08]", "臀部向后推": "Push the hips back", "背平，别弓": "Flat back, no rounding", "腘绳肌和臀发力": "Hamstrings and glutes work", "✕ 蹲下去了": "✕ Turned into a squat", "登阶": "Step-up", "右腿在上": "Right leg up", "左腿在上": "Left leg up", "踩上去": "Step up", "慢慢下": "Step down slowly", "台阶高度让膝盖约成 90°；只用上面那只脚的脚跟发力站起，后脚不蹬地；上身直立，下来时慢慢放。膝盖疼就跳过这个动作。": "Pick a step that puts the knee at about 90°. Stand up through the heel of the top foot only, without pushing off the back foot; torso upright, lower slowly. Skip this one if your knee hurts.", "依据：Doyle 第 7 章 p.121–122；侧向登阶的肌电 [R09][R12]": "Source: Doyle ch. 7 pp. 121–122; lateral step-up EMG [R09][R12]", "脚跟发力": "Push through the heel", "上身直立": "Torso upright", "慢慢放，别砸地": "Lower slowly, don't drop", "后脚抬高分腿蹲": "Rear-foot-elevated split squat", "右腿在前": "Right leg in front", "左腿在前": "Left leg in front", "后脚脚背搭在凳上，上身直立、收紧腹部，前膝蹲到约 80°、不远超脚尖，前膝对脚尖；用前腿站起，别蹬后脚。": "Rest the top of the back foot on a bench. Torso upright, abs tight; lower until the front knee is at about 80°, not far past the toes and tracking over them. Stand up with the front leg, don't push off the back foot.", "依据：Doyle 第 7 章 p.120；单腿动作肌电对比 [R10]（只读到摘要）[R09]": "Source: Doyle ch. 7 p. 120; single-leg exercise EMG [R10] (abstract only) [R09]", "前膝约 80°": "Front knee ~80°", "前腿发力站起": "Front leg stands you up", "✕ 上身前趴": "✕ Torso collapses forward", "提踵": "Calf raise", "踮起": "Rise", "慢放": "Lower slowly", "腓肠肌": "Gastrocnemius", "比目鱼肌": "Soleus", "最好站在台阶边缘，全幅度踮到最高、顶端停住，再慢慢放下；膝盖基本伸直，别弹。扶墙保持平衡没问题。": "Ideally stand on the edge of a step. Rise as high as you can, pause at the top, then lower slowly; knees mostly straight, no bouncing. Holding a wall for balance is fine.", "依据：Doyle 第 7 章 p.124–125；提踵肌电 [R23]": "Source: Doyle ch. 7 pp. 124–125; calf raise EMG [R23]", "小腿发力踮到顶": "Calves rise all the way", "顶端停住": "Pause at the top", "膝盖伸直，慢放": "Knees straight, lower slowly", "✕ 屈膝借力": "✕ Bending the knees for help", "滑盘腘绳肌屈腿": "Slider hamstring curl", "脚跟滑出": "Slide out", "收回": "Pull in", "仰卧，脚跟踩毛巾或滑盘，先夹臀把髋顶起；保持髋部不掉，脚跟慢慢滑出再收回，脚尖朝上。": "Lie on your back with the heels on a towel or sliders. Squeeze the glutes and lift the hips first; keep the hips up while the heels slide slowly out and back in, toes pointing up.", "依据：Doyle 第 7 章 p.123–124；腘绳肌募集 [R22]": "Source: Doyle ch. 7 pp. 123–124; hamstring recruitment [R22]", "慢慢滑出": "Slide out slowly", "腘绳肌收回": "Hamstrings pull in", "✕ 臀部掉下去": "✕ Hips drop", "单臂哑铃划船": "One-arm dumbbell row", "右手划": "Right arm rows", "左手划": "Left arm rows", "侧": "side", "拉起": "Pull", "放下": "Lower", "背阔肌": "Lats", "菱形肌": "Rhomboids", "三角肌后束": "Rear delts", "肱二头肌": "Biceps", "一只手撑在椅子上、前后脚站，背平、核心收紧，手腕在肘下方；把肘拉到躯干旁边，肩胛往后下收，躯干不扭、不甩重量，再慢慢放下。": "One hand on a chair, feet staggered, back flat, core tight, wrist under the elbow. Pull the elbow to your side, shoulder blade back and down, no twisting or swinging, then lower slowly.", "依据：Doyle 第 8 章 p.136–137": "Source: Doyle ch. 8 pp. 136–137", "肘拉向髋": "Elbow toward the hip", "躯干不扭": "No twisting", "肩胛往后下收": "Blade back and down", "背平，慢慢放": "Flat back, lower slowly", "髋保持水平": "Hips level", "✕ 躯干扭转": "✕ Torso twists", "单臂地板卧推": "One-arm floor press", "右手推": "Right arm presses", "左手推": "Left arm presses", "仰卧屈膝，手腕在肘正上方；下放到上臂轻碰地面（地板就是限位），肘约 45° 不外张，不在地上弹；推起时绷紧核心、夹臀，身体别往推的一侧转。": "Lie on your back, knees bent, wrist right above the elbow. Lower until the upper arm lightly touches the floor (the floor is the stop), elbow at about 45°, not flared, no bouncing. Brace and squeeze the glutes as you press; don't roll toward the pressing side.", "依据：Doyle 第 8 章 p.133–134（Doyle 写的是肘向外，45° 是课表的写法）": "Source: Doyle ch. 8 pp. 133–134 (Doyle has elbows out; the 45° is the plan's choice)", "肘约 45°": "Elbow ~45°", "上臂轻碰地，别弹": "Light touch, no bounce", "胸和三头推起": "Chest and triceps press", "✕ 肘外张成 90°": "✕ Elbow flared to 90°", "侧卧肩外旋": "Side-lying external rotation", "右臂": "Right arm", "左臂": "Left arm", "向外转": "Rotate out", "冈下肌": "Infraspinatus", "小圆肌": "Teres minor", "斜方肌中束": "Mid traps", "侧躺，上面那只手肘弯 90° 贴在身侧（腋下可夹条毛巾），前臂向上转开，身体不转；用很轻的哑铃，慢慢放回。": "Lie on your side, top elbow bent 90° and tucked against your side (a rolled towel under the arm helps). Rotate the forearm up and out without turning the body; use a very light dumbbell and lower slowly.", "依据：Doyle 第 8 章 p.129–130、第 11 章 p.188；外旋动作肌电 [R19][R20]（R20 只读到摘要）": "Source: Doyle ch. 8 pp. 129–130, ch. 11 p. 188; external rotation EMG [R19][R20] (R20 abstract only)", "从脚端看": "FROM THE FEET", "脚端": "Feet", "肩袖发力": "Rotator cuff works", "肘贴身侧": "Elbow on your side", "肘不离开身体": "Elbow stays on the body", "身体不转": "Body doesn't turn", "慢慢放回": "Lower slowly", "✕ 肘离开身体": "✕ Elbow leaves the body", "斜向劈砍": "Wood chop", "右上→左下": "High right → low left", "左上→右下": "High left → low right", "劈下": "Chop", "回到高处": "Back up high", "双手握一只哑铃，从一侧肩上方斜向劈到对侧膝外，躯干带动旋转、髋膝跟着蹲，不是只甩手臂；回去时控制住，别借惯性。": "Hold one dumbbell in both hands and chop diagonally from above one shoulder to outside the opposite knee. The torso drives the turn and the hips and knees bend with it; it's not just the arms. Control the way back, no momentum.", "依据：Doyle 第 6 章 p.104–105、第 9 章 p.146、第 11 章 p.188（由高到低和脚跟转是课表写法）": "Source: Doyle ch. 6 pp. 104–105, ch. 9 p. 146, ch. 11 p. 188 (high-to-low and the heel pivot are the plan's choice)", "躯干带动转": "Torso drives the turn", "控制着回去": "Controlled return", "✕ 只甩手臂": "✕ Arms only", "单车卷腹": "Bicycle crunch", "转体": "Twist", "回中": "Center", "左肘向右膝": "Left elbow to right knee", "右肘向左膝": "Right elbow to left knee", "髂腰肌": "Hip flexors", "仰卧，指尖轻贴耳朵，不用手拉脖子；躯干转向对侧膝盖，另一条腿伸出，核心一直收紧，下背不离地，别憋气。": "Lie on your back, fingertips lightly at the ears, never pulling on the neck. Turn the torso toward the opposite knee while the other leg extends; core tight throughout, lower back on the floor, keep breathing.", "依据：Doyle 第 9 章 p.152、p.154，第 11 章 p.190–192": "Source: Doyle ch. 9 p. 152, p. 154, ch. 11 pp. 190–192", "腹斜肌转体": "Obliques twist", "下背贴地": "Lower back down", "✕ 手拉脖子": "✕ Pulling the neck", "反向卷腹": "Reverse crunch", "卷起骨盆": "Curl the pelvis", "腹直肌（下部）": "Rectus abdominis (lower)", "腹内斜肌": "Internal obliques", "仰卧，膝盖弯 90°、大腿竖直；用下腹把骨盆向肋骨卷起，膝盖靠向胸口，顶端停一下，再匀速放回；不甩腿，正常呼吸。": "Lie on your back, knees bent 90°, thighs vertical. Use the lower abs to curl the pelvis toward the ribs, knees toward the chest, pause at the top, then lower at an even pace; no leg swinging, breathe normally.", "依据：Doyle 第 9 章 p.154；斜板反向卷腹肌电 [R17]（只读到摘要）": "Source: Doyle ch. 9 p. 154; incline reverse crunch EMG [R17] (abstract only)", "下腹卷起骨盆": "Lower abs curl the pelvis", "膝盖靠向胸口": "Knees toward the chest", "匀速放回": "Lower at an even pace", "✕ 甩腿，骨盆没卷": "✕ Swinging legs, no curl", "登山者": "Mountain climber", "收膝": "Knee in", "蹬回": "Kick back", "右膝": "Right knee", "左膝": "Left knee", "俯卧撑顶端姿势，手在肩下、核心收紧；一侧膝盖向胸口收，再蹬回，左右交替；髋部保持水平，快但可控。": "Top of a push-up, hands under the shoulders, core tight. Drive one knee toward the chest and kick it back, alternating sides; hips level, quick but controlled.", "依据：Doyle 第 9 章 p.152、第 11 章 p.192": "Source: Doyle ch. 9 p. 152, ch. 11 p. 192", "核心收紧": "Core tight", "髋部保持水平": "Hips level", "✕ 屁股撅高": "✕ Hips pike up", "平板哑铃划船": "Plank row", "划起": "Row", "双手撑在哑铃上成高位平板，两脚分开站宽；一只手把哑铃划到肋旁，髋不晃、躯干不扭，肩不耸，慢慢放回再换手。": "High plank with your hands on the dumbbells, feet wide. Row one dumbbell to your ribs without rocking the hips, twisting the torso or shrugging; lower slowly, then switch hands.", "依据：Doyle 第 8 章 p.136；平板肌电 [R16]": "Source: Doyle ch. 8 p. 136; plank EMG [R16]", "划到肋旁": "Row to the ribs", "髋不晃": "Hips stay still", "✕ 髋部翻转": "✕ Hips rotate", "深蹲跳": "Squat jump", "向上爆发": "Explode up", "轻落地": "Land softly", "小腿": "Calves", "双手放在肩前，下蹲到膝盖约 90°，向上爆发、手臂举过头；落地先脚掌再脚跟，踝膝髋一起弯曲缓冲，膝盖不左右晃。": "Hands in front of the shoulders, squat to about 90° at the knee, then explode up with the arms overhead. Land on the balls of the feet, then the heels, bending ankles, knees and hips together to absorb it; knees don't wobble.", "依据：Doyle 第 10 章 p.171–173、p.177–179（先练够 8 周力量再做跳跃）": "Source: Doyle ch. 10 pp. 171–173, pp. 177–179 (do 8 weeks of strength work before jumping)", "蹲到约 90°": "Squat to ~90°", "臀腿爆发": "Glutes and legs explode", "脚掌先落，屈膝缓冲": "Balls first, bend to absorb", "✕ 落地膝内扣": "✕ Knees cave on landing", "分腿跳": "Split jump", "右腿在前起跳": "Right leg in front", "左腿在前起跳": "Left leg in front", "下沉": "Sink", "跳起换腿": "Jump and switch", "弓步站，前膝约 90°，双手叉腰；向上爆发、空中换腿，落地先脚掌中部再脚跟，回到弓步；前膝不内扣，后膝别砸地。": "Lunge stance, front knee at about 90°, hands on hips. Explode up, switch legs in the air, land midfoot then heel back into the lunge; front knee doesn't cave, back knee doesn't slam the floor.", "依据：Doyle 第 10 章 p.171、p.178（空中换腿是课表写法，Doyle 的版本落回原位）": "Source: Doyle ch. 10 p. 171, p. 178 (switching in the air is the plan's choice; Doyle lands in the same stance)", "向上爆发换腿": "Explode and switch", "轻落地，后膝别砸": "Soft landing, back knee light", "多方向跳": "Multiplanar hop", "向前": "Forward", "向后": "Back", "向右": "Right", "向左": "Left", "蓄力": "Load", "跳！": "Hop!", "落地站稳": "Stick it", "依次向前、向后、向右、向左跳一小步；落在脚掌中部，踝膝髋一起弯曲缓冲，侧跳时脚尖朝前，膝盖不左右晃，每次落地站稳停一下。": "Hop a small step forward, back, right, then left. Land midfoot, bending ankles, knees and hips together; toes point forward on the side hops, knees don't wobble, and stick each landing for a moment.", "依据：Doyle 第 10 章 p.176–177、第 11 章 p.188": "Source: Doyle ch. 10 pp. 176–177, ch. 11 p. 188", "屈膝缓冲，站稳": "Bend to absorb, stick it", "膝盖不晃": "Knees steady", "臀腿发力": "Glutes and legs work", "已暂停": "Paused", "后退 5 秒": "Back 5 seconds", "重做这一组": "Redo this set", "开始": "Start", "暂停": "Pause", "跳到下一段": "Skip to the next part", "声音": "Sound", "易错点": "Mistakes", "小捣乱": "Critters", "预览": "Preview", "下一个": "Next", "全屏": "Full screen", "退出全屏": "Exit full screen", "退出": "Exit", "已暂停 · 点画面继续": "Paused · tap to resume", "最后一个动作": "Last exercise", "参考文献": "References", "页面里的 [R11] 等标号对应下表。标\"只读到摘要\"的结论只依据论文摘要。肌电数据来自 20–30 人的实验室样本，说明哪块肌肉在工作，不是训练处方。": "Tags such as [R11] on the page point to this list. Claims marked \"abstract only\" rest on the abstract alone. The EMG data come from lab samples of 20–30 people: they show which muscles work, not a training prescription.", "音效：Freesound 上的 CC0 素材，编号 243748、538149、521645、583142、333916、459341、172631、320139、411462。": "Sound effects: CC0 clips from Freesound, IDs 243748, 538149, 521645, 583142, 333916, 459341, 172631, 320139, 411462.", "…好无聊": "…so bored", "靠墙喘口气": "Catching my breath", "走两步，抖抖腿": "Walk it off", "咕咚咕咚": "Glug glug", "耶！": "Yay!", "收工！": "Done!", "谢谢观看~": "Thanks for watching~", "汪！": "Woof!", "喵~": "Meow~", "加油！": "Go go go!", "再来一个！": "One more!", "慢…慢…来…": "Slow… and… steady…", "哈啊——！！": "Haaaa——!!", "稳住！": "Steady!", "追不上我！": "Can't catch me!", "喵~？": "Meow~?", "汪？": "Woof?", "准备": "Get ready", "完成": "Done", "接着上次": "Resume", "休息": "Rest", "换边": "Switch sides", "保持": "Hold", "练完啦": "All done", "休息一下": "Take a breather", "练完了！": "Workout done!", "练完了": "Done", "右下角是下一个动作": "Next exercise in the corner", "3 小时内补 10–25 g 优质蛋白：2 个鸡蛋，或 250 ml 牛奶，或一份酸奶。按 ▶ 可以从头再来一遍。": "Within 3 hours, get 10–25 g of good protein: 2 eggs, 250 ml of milk, or a yogurt. Press ▶ to go again from the top.", "地板唤醒": "Floor wake-up", "全身打地基": "Full-body foundation", "单边过渡": "One-side bridge", "腿部加载": "Leg loading", "质量课前夜": "Night before intervals", "重腿日": "Heavy leg day", "赛季保养": "In-season tune-up", "弹簧腿": "Spring legs", "核心快闪": "Core flash", "解剖适应·轻量": "Anatomical adaptation · light", "解剖适应·全身": "Anatomical adaptation · full body", "过渡·轻量": "Transition · light", "过渡·腿部": "Transition · legs", "力量·轻量(次日有质量课)": "Strength · light (intervals tomorrow)", "力量·重腿日": "Strength · heavy leg day", "维持·全身": "Maintenance · full body", "爆发力·跳跃+力量": "Power · jumps + strength", "核心循环": "Core circuit", "俯卧眼镜蛇": "Prone cobra", "徒手深蹲（蹲到椅子）": "a bodyweight squat (to a chair)", "✕ 下巴贴胸": "✕ Chin on the chest", "✕ 举过肩、身体后仰": "✕ Above the shoulder, leaning back", "✕ 仰头看前方": "✕ Head up, looking ahead", "✕ 悬空侧的髋往下掉": "✕ Free-side hip drops", "✕ 抬头耸肩": "✕ Head up, shoulders shrugged", "✕ 腿往前带、脚尖朝上": "✕ Leg swings forward, toes up", "✕ 骨盆往后翻": "✕ Pelvis rolls back", "三角肌": "Deltoids", "三面核心": "Three-plane core", "上举": "Raise", "不耸肩": "No shrug", "专项·核心": "Focus · core", "专项·肩部": "Focus · shoulders", "专项·背部": "Focus · back", "专项·髋臀": "Focus · hips", "两侧髋一样高": "Hips level", "仰卧，一只脚踩地、另一条腿伸直和大腿保持平行；绷紧核心、夹臀，用踩地那条腿把髋顶到肩-髋-膝一直线，两侧髋一样高，停一下再慢慢放下。": "On your back, one foot on the floor, the other leg straight and parallel to that thigh. Brace, squeeze the glutes and drive the hips up off the planted leg until shoulder, hip and knee line up, both hips level; pause, then lower slowly.", "仰卧，一条腿屈膝踩地、另一条伸直，双手垫在腰下护住腰椎的自然弧度；收紧腹部，把头和肩当成一个整体微微抬离地面几厘米，下巴不贴胸，停住再慢慢放下；每次换一条腿屈。": "On your back, one knee bent and the other leg straight, hands under the low back to keep its natural curve. Brace and lift head and shoulders a few centimetres as one piece, chin off the chest; hold, then lower slowly. Switch the bent leg every rep.", "依据：Doyle 第 8 章 p.130（空罐练习的举臂方向）；拇指朝上是实践做法，Doyle 原书拇指朝下": "Source: Doyle ch. 8 p. 130 (the arm path of the empty-can raise); thumbs up is a practice choice, Doyle has the thumbs down", "依据：Doyle 第 8 章 p.131–132；俯卧撑加强时前锯肌肌电最高 [R18]": "Source: Doyle ch. 8 pp. 131–132; serratus EMG highest in the push-up plus [R18]", "依据：Doyle 第 9 章 p.151、第 11 章 p.194（单腿臀桥）；单腿臀桥的臀肌与阔筋膜张肌比 [R11]（只读到摘要）": "Source: Doyle ch. 9 p. 151, ch. 11 p. 194 (one-leg bridge); the unilateral bridge's glute-to-TFL ratio [R11] (abstract only)", "依据：Doyle 第 9 章 p.153、第 11 章 p.188；斜方肌中下束占比 [R20]（只读到摘要）；骑车时腰椎屈曲 [R31]": "Source: Doyle ch. 9 p. 153, ch. 11 p. 188; middle and lower trapezius share [R20] (abstract only); lumbar flexion while pedalling [R31]", "依据：侧卧抬腿的臀中肌肌电最高 [R13]（只读到摘要）；髋外侧力量 Doyle 第 7 章 p.125": "Source: side-lying abduction gives the highest glute-med EMG [R13] (abstract only); lateral hip strength, Doyle ch. 7 p. 125", "依据：俯卧水平外展（拇指朝上）的斜方肌下束占比 [R20]（只读到摘要）；肩胛后收提高斜方肌下束 [R21]": "Source: lower-trapezius share in prone horizontal abduction, thumbs up [R20] (abstract only); scapular retraction raises lower-trapezius activity [R21]", "依据：卷腹、侧桥、鸟狗的进阶 [R15]（只读到摘要）；Doyle 第 9 章 p.146–147（腹部绷紧）、p.154（卷腹要领）": "Source: curl-up, side bridge and bird dog progressions [R15] (abstract only); Doyle ch. 9 pp. 146–147 (bracing), p. 154 (crunch form)", "依据：蚌式开合的臀肌与阔筋膜张肌比 [R11]（只读到摘要）；髋外侧力量与髌骨轨迹 Doyle 第 7 章 p.125": "Source: clamshell's glute-to-TFL ratio [R11] (abstract only); lateral hip strength and kneecap tracking, Doyle ch. 7 p. 125", "侧卧抬腿": "Side-lying leg raise", "侧躺，下面的腿屈膝稳住身体，上面的腿伸直、和身体成一条线、略往后一点；脚尖朝前不朝上，用臀部侧面把腿抬起约 30°，骨盆不往后翻，停一下再慢慢放下。": "Lie on your side, bottom knee bent for balance, top leg straight, in line with the body and slightly behind it. Toes point forward, not up; lift the leg about 30° with the side of the hip, pelvis not rolling back; pause, then lower slowly.", "侧躺，髋和膝都弯曲，双脚并拢、脚跟和臀部在一条线上；绷紧核心，双脚贴住不分开，把上面那条腿的膝盖像蚌壳一样慢慢打开，骨盆不往后翻，停一下再慢慢合上。": "Lie on your side, hips and knees bent, feet together, heels in line with the hips. Brace, keep the feet touching and slowly open the top knee like a shell without rolling the pelvis back; pause, then close slowly.", "俯卧 T 字举": "Prone T raise", "俯卧撑加强": "Push-up plus", "俯卧，双臂放在身体两侧、拇指朝外朝上；先夹紧臀部，再把胸口一节一节慢慢抬离地面，同时双臂抬起、肩胛往后下收；眼睛一直看地面，停一下再慢慢放下。": "Face down, arms by your sides, thumbs out and up. Squeeze the glutes, then peel the chest slowly off the floor while the arms lift and the shoulder blades draw back and down; keep your eyes on the floor, pause, then lower slowly.", "俯卧，额头垫条毛巾，双臂向两侧伸直成 T 字、拇指朝上；先把肩胛往中间、往下收，再带着手臂抬离地面几厘米，不耸肩、不抬头，停一下再慢慢放下。": "Face down, forehead on a towel, arms straight out to the sides in a T, thumbs up. Draw the shoulder blades in and down first, then lift the arms a few centimetres, no shrug and head down; pause, then lower slowly.", "做一个标准俯卧撑；推到顶后手臂保持伸直，再用力把地面推远一点，让两块肩胛骨向两侧分开、上背微微拱起，停一下，再开始下一次。做不满就把手撑在床沿。": "Do a standard push-up; at the top keep the arms straight and push the floor a little further away so the shoulder blades spread apart and the upper back rounds slightly; pause, then start the next one. Can't do them all? Put your hands on the edge of the bed.", "停一下": "Pause", "停住": "Hold", "停在肩高以下": "Stop below the shoulder", "冈上肌": "Supraspinatus", "再推远": "Push further", "单腿臀桥": "Single-leg bridge", "右腿屈": "Right knee bent", "左腿屈": "Left knee bent", "合上": "Close", "头端": "Head", "从头端看": "FROM THE HEAD", "头肩一起抬，几厘米就够": "Head and shoulders together, a few cm", "慢慢合上": "Close slowly", "慢慢放下": "Lower slowly", "手臂和地面平行": "Arms level with the floor", "打开": "Open", "抬几厘米就够": "A few cm is enough", "抬腿": "Lift", "拇指朝上": "Thumbs up", "挺背回正": "Back to upright", "改良卷腹": "Curl-up", "斜方肌中下束": "Mid & lower traps", "朝前 30° 的方向举": "Raise 30° forward", "看地面，颈部中立": "Eyes down, neck neutral", "稳髋护膝": "Steady hips", "站直，两手各拿一只很轻的哑铃（没有就拿两瓶水）垂在身侧、拇指朝上；手臂伸直，朝身体前方约 30° 的方向慢慢举起，举到略低于肩高就停，不耸肩，再慢慢放下。": "Stand tall with a very light dumbbell in each hand (or two water bottles), arms at your sides, thumbs up. With straight arms, raise them slowly about 30° forward of straight out, stop just below shoulder height without shrugging, then lower slowly.", "肩胛向两侧推开": "Spread the shoulder blades", "肩胛往中间、往下收": "Blades in and down", "肩胛面上举": "Scaption", "肩袖护航": "Cuff guard", "胸口一节一节抬起": "Peel the chest up", "脚尖朝前": "Toes forward", "腰下保持弧度": "Keep the low-back curve", "腿和身体一条线": "Leg in line with the body", "膝盖打开，双脚贴住": "Knee opens, feet together", "臀小肌": "Glute min", "臀部侧面发力": "Side of the hip works", "蚌式开合": "Clamshell", "额头贴地，不耸肩": "Forehead down, no shrug", "骨盆不后翻": "Pelvis stays", "髋外旋肌": "Hip external rotators", "专项·篮球": "Focus · basketball", "落地刹车": "Stick the landing", "横移变向": "Slide and cut", "单腿提踵": "Single-leg calf raise", "靠墙静蹲": "Wall sit", "滑冰跳": "Skater hop", "侧弓步": "Lateral lunge", "哥本哈根侧撑": "Copenhagen plank", "单腿硬拉": "Single-leg deadlift", "单脚站在台阶边缘或平地上，一只手轻扶墙保持平衡，另一只脚勾在后面；脚跟直上直下踮到最高，顶端停一下，再慢慢放下；膝盖基本伸直，脚踝不往外歪。": "Stand on one foot on the edge of a step or on the floor, one hand lightly on the wall for balance, the other foot hooked behind. Rise straight up onto the toes as high as you can, pause at the top, then lower slowly; knee nearly straight, ankle not rolling out.", "背贴墙，双脚与髋同宽、离墙约一脚半；顺着墙滑下去，蹲到大腿接近水平，膝盖对着脚尖；双手抱在胸前，不撑大腿，正常呼吸。膝盖疼就站高一点，停在不疼的深度。": "Back against the wall, feet hip-width and about a foot and a half from it. Slide down until your thighs are about level, knees over the toes; arms folded on the chest, not pushing on the thighs, and keep breathing. If the knee hurts, stay higher, at a depth that doesn't.", "单腿站，屈髋屈膝往下沉，向侧面蹬出去，落在另一条腿上；脚掌中部着地，踝、膝、髋一起弯曲缓冲，膝盖对着脚尖不内扣，后脚收在身后不着地，站稳 1–2 秒再跳回来。先跳小一点，稳了再加距离。": "Stand on one leg, bend hip and knee to sink, then push off sideways and land on the other leg. Land on the mid-foot with ankle, knee and hip bending to absorb, the knee over the toes and not caving in, the trailing foot held behind off the floor; stick it for 1–2 s, then bound back. Start small and add distance once you land steadily.", "双脚并拢站直，一条腿向侧面跨一大步，脚尖朝前；臀部往后、往跨出的那条腿上坐，膝盖对着脚尖，另一条腿伸直，两只脚跟都踩实，背平；再用跨出那条腿蹬地回到站姿。": "Stand tall with the feet together and take a long step out to the side, toes forward. Sit the hips back and over the stepping leg, knee over the toes, the other leg straight, both heels down and the back flat; then push off the stepping leg back to standing.", "侧躺，下面的手肘撑在肩正下方，上面那条腿的膝盖和小腿放在椅面上（膝盖搭椅面是短力臂的简单版）；上面的腿往下压椅面，把髋抬起来，头、髋、膝成一条直线，下面的腿悬空；保持住，正常呼吸，别塌髋。腹股沟疼就停。": "Lie on your side, the bottom elbow right under the shoulder, the top knee and shin on a chair seat (the knee on the seat is the easier short-lever version). Press the top leg down into the seat to lift the hips until head, hips and knee are in one line, the bottom leg hanging free. Hold it, keep breathing, don't let the hips sag. Stop if the groin hurts.", "单腿站，膝盖微屈；上身向前折叠，另一条腿向后抬起，和上身成一条直线，背平、髋部朝地面不翻开；双手垂在肩下（可以在对侧手拿一只哑铃）；放到大腿后侧有拉伸感就停，再用臀腿发力起身。": "Stand on one leg, knee soft. Fold the trunk forward as the other leg rises behind in one line with it, back flat and hips facing the floor, not opening up; hands hang under the shoulders (a dumbbell in the opposite hand if you like). Stop when the back of the thigh feels a stretch, then drive up with the glutes and hamstrings.", "依据：Doyle 第 7 章 p.124–125（提踵）；平衡训练降低了高中篮球、足球运动员的踝扭伤率 [R36]（只读到摘要；研究练的是单腿平衡，不是提踵）": "Source: Doyle ch. 7 pp. 124–125 (calf raise); balance training lowered the ankle-sprain rate of high-school basketball and soccer players [R36] (abstract only; the study trained single-leg balance, not calf raises)", "依据：一次等长收缩当场减轻了髌腱痛，至少维持 45 分钟 [R35]（只读到摘要；研究是 6 名排球运动员在实验室做的等长收缩，靠墙静蹲只是家里的替代做法）；膝对脚尖 Doyle 第 7 章 p.114": "Source: one bout of isometric contractions eased patellar tendon pain at once and for at least 45 min [R35] (abstract only; 6 volleyball players doing isometric contractions in a lab, the wall sit is only a home stand-in); knee over the toes, Doyle ch. 7 p. 114", "依据：Doyle 第 10 章 p.176–177（侧向跳的落地要领）；做过专门跳跃训练的女运动员膝伤率更低 [R37]（只读到摘要；不是随机分组）": "Source: Doyle ch. 10 pp. 176–177 (landing the sideways hop); female athletes who did a specific jump-training programme had fewer knee injuries [R37] (abstract only; not randomised)", "依据：膝对脚尖 Doyle 第 7 章 p.114；侧弓步本身这里没有找到研究，动作要领是实践做法": "Source: knee over the toes, Doyle ch. 7 p. 114; no study found for the lateral lunge itself, the form points are practice", "依据：只练哥本哈根内收这一个动作的计划，让男足球员报告的腹股沟问题少了约四成 [R34]（只读到摘要；研究分三级进阶，膝盖搭椅面的短力臂版是家里的入门做法）；侧撑要领 Doyle 第 9 章 p.149": "Source: a programme of the Copenhagen adduction exercise alone cut the groin problems male football players reported by about 40% [R34] (abstract only; the study used three progression levels, the knee-on-a-chair short lever is the home starting version); side-plank form, Doyle ch. 9 p. 149", "依据：硬拉要领 Doyle 第 7 章 p.116–118；单腿硬拉的臀大肌肌电在 12 个动作里最高 [R13]（只读到摘要）": "Source: deadlift form, Doyle ch. 7 pp. 116–118; the single-leg deadlift gave the highest glute-max EMG of 12 exercises [R13] (abstract only)", "✕ 脚踝往外歪": "✕ Ankle rolls out", "✕ 髋部翻开": "✕ Hip opens up", "上腿往下压椅面": "Top leg presses the seat", "侧向蹬出": "Push off sideways", "侧跨下蹲": "Step out and sit", "单腿站稳": "Stick it", "另一条腿伸直": "Other leg straight", "向右跳": "Bound right", "向左跳": "Bound left", "头-髋-膝一直线": "Head, hips, knee in line", "正常呼吸": "Keep breathing", "站稳 1–2 秒": "Hold it 1–2 s", "背贴墙": "Back on the wall", "脚掌着地，屈膝缓冲": "Mid-foot down, bend to absorb", "脚跟直上直下": "Heel straight up and down", "腓骨肌": "Peroneals", "臀腿发力起身": "Glutes and hamstrings bring you up", "臀部往后坐": "Sit the hips back", "跨出的腿蹬回": "Push back off the stepping leg", "髋部朝下，不翻开": "Hips face down, not opening", "✕ 脚跟离地": "✕ Heels lift", "2 秒慢放": "Lower over 2 s", "20 mm 边，半握：手指前两节弯、拇指不压在食指上。站在箱子上抓好，屈膝离箱，挂 10 秒；起步用能稳稳挂 15 秒以上的难度（必要时脚踩一点箱子减重），每组之间休息 3 分钟。手指根部或手掌有一点疼就停，今天到此为止。": "A 20 mm edge, half crimp: the first two finger joints bent, the thumb not pressed over the index finger. Take hold standing on the box, bend the knees to come off it and hang 10 s. Start where you could hang steadily for 15 s or more (keep a toe on the box to take off weight if needed), and rest 3 min between sets. Any pain at the base of the fingers or in the palm: stop, and that's it for today.", "2–3 秒慢放": "Lower over 2–3 s", "3 秒慢慢下": "3 s on the way down", "3 秒慢慢蹲": "3 s down", "3 秒慢放": "Lower over 3 s", "4 秒匀速放下": "Lower evenly over 4 s", "7/3 间歇悬挂": "7/3 repeaters", "90/90 髋转换": "90/90 hip switch", "90° 停": "Hold at 90°", "L 撑": "L-sit", "✕ 两边一起拉，重心没过去": "✕ Both arms pull, weight stays in the middle", "✕ 停住时耸肩": "✕ Shrugging in the hold", "✕ 后仰耸肩": "✕ Leaning back, shrugging", "✕ 屈膝甩腿": "✕ Bent knees, swinging legs", "✕ 弯肘借力": "✕ Bending the elbows", "✕ 弯肘耸肩硬拽": "✕ Yanking with elbow and shoulder", "✕ 往后仰、靠手撑着": "✕ Leaning back onto the hands", "✕ 手腕往下折": "✕ Wrist bends down", "✕ 挂到耸肩、手臂弯": "✕ Shrugged, arms bending", "✕ 放到一半肩膀松掉": "✕ Shoulders let go halfway", "✕ 放到底耸肩挂死": "✕ Dropping into a dead hang", "✕ 耸肩、弯肘": "✕ Shrugged, elbows bent", "✕ 耸肩挂死": "✕ Hanging on shrugged shoulders", "✕ 肩膀下沉、屁股掉": "✕ Shoulders sink, hips drop", "✕ 肩膀松掉挂死": "✕ Shoulders let go", "✕ 脚跟离地、弓背": "✕ Heels up, back rounds", "✕ 膝盖弯了": "✕ Knees bend", "✕ 蹬腿甩身": "✕ Kicking and swinging", "✕ 身体前后荡": "✕ Body swings", "✕ 髋往下掉": "✕ Hips drop", "一只脚踩在膝盖高的箱子上，上身前倾到胸口在脚的上方，用上面这条腿把自己推上去站直，后腿高抬膝再落到箱子上；用 3 秒慢慢下来。后脚不蹬地借力，膝盖对准脚尖。箱子太高先用低一点的。": "One foot on a knee-high box. Lean in until your chest is over that foot, then push yourself up to standing with the top leg; drive the back knee high before that foot lands on the box. Come down over 3 s. Don't push off with the back foot; keep the knee over the toes. If the box is too high, use a lower one first.", "上身坐直": "Sit tall", "上面的腿发力": "Top leg does the work", "下巴过杠": "Chin over the bar", "下斜方肌": "Lower traps", "不悬挂提拉": "No-hang lift", "不甩不蹬": "No swing, no kick", "两脚站得很宽，脚尖微朝外；重心移到一条腿上慢慢蹲低，另一条腿伸直、脚跟着地、脚尖朝上；胸口抬起，停一下再推回中间。蹲不深就只蹲到大腿内侧有拉伸感。": "Feet very wide, toes turned out a little. Shift onto one leg and sit down slowly while the other leg straightens, heel down and toes up. Keep the chest up, pause, then push back to the middle. If you can't go deep, go only until you feel a stretch along the inner thigh.", "两膝一起倒": "Both knees fall together", "中斜方肌": "Middle traps", "主动悬挂": "Active hang", "主动悬挂开始，肩膀下沉；把膝盖收到髋以上，同时骨盆往上卷，停 1 秒；用 2 秒慢放，身体不前后荡。晃起来就停一下，等身体静止再做下一次。": "Start from an active hang, shoulders down. Bring the knees above hip height while curling the pelvis up, hold 1 s, and lower over 2 s without swinging. If you start to swing, pause until you're still before the next rep.", "举腿触杠": "Toes to the bar", "从挂直开始，手臂一直伸直，只用肩胛把身体往上带几厘米：肩膀往下、往后沉，停 1 秒，再慢慢放回挂直。肘一弯就变成了小引体，重来。": "Start from a straight hang and keep the arms straight; use only the shoulder blades to lift yourself a few centimetres: shoulders down and back, hold 1 s, then slowly let back down to the hang. If the elbows bend it has become a small pull-up: start that rep again.", "从箱子上跳起": "Jump from the box", "伸直膝盖提起": "Straighten the knees to lift", "依据：4 周指力板训练让高水平抱石者的握力和悬挂成绩提高得比只抱石多 [R50]（只读到摘要）；大把手悬挂是正式指力训练前的适应，属于保守起步": "Source: 4 weeks of fingerboard training raised advanced boulderers' grip strength and hang scores more than bouldering alone [R50] (abstract only); jug hangs are a conservative way to get used to hanging before real finger training", "依据：力量训练能提高攀岩者的握力和上肢力量 [R58]（只读到摘要）；不悬挂提拉是家里没有单杠和指力板时的替代，没有找到专门比较它的对照研究": "Source: strength training improves climbers' grip and upper-body strength [R58] (abstract only); the no-hang lift stands in when there is no bar or fingerboard at home, and I found no controlled study comparing it", "依据：单腿动作肌电对比 [R10]（只读到摘要）；扶着门框做是单腿蹲的常见降阶": "Source: muscle activity in single-leg exercises [R10] (abstract only); holding a door frame is a common way to scale the single-leg squat", "依据：单腿动作肌电对比 [R10]（只读到摘要）；高台阶对应攀岩里的高位踩脚，箱子高度以能控制为准": "Source: muscle activity in single-leg exercises [R10] (abstract only); the high step matches high footholds in climbing; use a box height you can control", "依据：带吊带的悬垂屈膝举腿，腹直肌和腹内外斜肌的激活在测试的动作里属于最高的一组 [R17]；等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（都只读到摘要）": "Source: the hanging knee-up with straps was among the highest of the tested exercises for rectus abdominis and both obliques [R17]; isometric and dynamic core training both improved climbers' climbing-specific core tests [R42] (both abstract only)", "依据：引体向上时背阔肌最活跃、其次是肱二头肌，正握时斜方肌下束更活跃 [R55]；几种握法的激活大体相近 [R56]（都只读到摘要）": "Source: in the pull-up the lats are the most active muscle, then the biceps, and the overhand grip works the lower traps more [R55]; activation is broadly similar across grips [R56] (both abstract only)", "依据：引体向上的肌电 [R55][R56]（只读到摘要）；锁定悬停是攀岩训练的常见练法，没有找到专门研究它的论文": "Source: muscle activity in the pull-up [R55][R56] (abstract only); lock-offs are common practice in climbing training, and I found no study of them", "依据：引体向上的肌电 [R55]（只读到摘要）；做不了标准引体时先练离心是常见进阶，没有找到专门比较它的对照研究": "Source: muscle activity in the pull-up [R55] (abstract only); training the lowering first is a common progression before a full pull-up, and I found no controlled study comparing it", "依据：引体向上的肌电 [R55]（只读到摘要）；弓箭手引体是单臂引体之前的进阶，没有找到专门研究它的论文": "Source: muscle activity in the pull-up [R55] (abstract only); the archer pull-up is a step toward the one-arm pull-up, and I found no study of it", "依据：引体时背阔肌在几种握法里都最活跃，正握时斜方肌下束比反握更活跃 [R55]（只读到摘要）；肩胛引体是从引体里拆出来的入门练习，没有找到专门研究它的论文": "Source: the lats are the most active muscle in every pull-up grip, and the overhand grip works the lower traps more than the underhand one [R55] (abstract only); the scapular pull-up is a beginner drill taken out of the pull-up, and I found no study of it", "依据：悬垂屈膝举腿的腹肌激活 [R17]（只读到摘要；研究测的是带吊带的屈膝版，脚触杠没有找到专门的研究）": "Source: abdominal activity in the hanging knee-up [R17] (abstract only; the study tested the strap version with bent knees, and I found no study of toes to bar)", "依据：护肩多练斜方肌中下束、少用上束 [R20]（只读到摘要）；弹力带拉开是常见做法，没有找到专门研究它的论文": "Source: for healthy shoulders, train the middle and lower traps and spare the upper traps [R20] (abstract only); the band pull-apart is common practice, and I found no study of it", "依据：按最大指力的 80–100% 练 4 周，最大指力提高了，60% 没有 [R52]；抓边的 crimp 握法时，屈指肌腱对 A2 滑车的压力最大 [R53]；滑车伤是攀岩最常见的伤 [R54]（以上只读到摘要）；用不同深度的边做最大悬挂 [R51]（只读到题目）": "Source: 4 weeks at 80–100% of maximal finger strength raised maximal strength, 60% did not [R52]; on edges the crimp grip puts the most load from the flexor tendons on the A2 pulley [R53]; pulley injuries are the most common climbing injury [R54] (these three abstract only); maximal hangs on edges of different depths [R51] (title only)", "依据：按最大指力约 80% 做的间歇悬挂，4 周后最大指力和耐力都提高了 [R52]（只读到摘要）；7 秒挂 3 秒歇是常用节奏，挂多久、歇多久没有统一标准": "Source: 4 weeks of intermittent hangs at about 80% of maximal finger strength improved both maximal strength and endurance [R52] (abstract only); 7 s on, 3 s off is a common rhythm, and there is no agreed standard for the hang and rest times", "依据：没有找到专门研究它的论文；侧向深蹲练髋的侧向活动度和内收肌，攀岩里高位侧踩脚会用到": "Source: I found no study of it; the side-to-side squat trains sideways hip mobility and the adductors, which high side footholds in climbing call for", "依据：没有找到专门研究它的论文；这是常见的热身活动，让髋和踝在后面的蹲、跨步之前先活动开": "Source: I found no study of it; it is a common warm-up drill that loosens the hips and ankles before the squats and steps that follow", "依据：没有找到专门研究它的论文；这是常见的髋旋转活动度练习": "Source: I found no study of it; it is a common hip rotation mobility drill", "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（只读到摘要）；L 撑是体操的基础练法，没有找到专门研究它的论文": "Source: isometric and dynamic core training both improved climbers' climbing-specific core tests [R42] (abstract only); the L-sit is a gymnastics basic, and I found no study of it", "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（只读到摘要）；团身前水平是体操和攀岩的常见练法，没有找到专门研究它的论文": "Source: isometric and dynamic core training both improved climbers' climbing-specific core tests [R42] (abstract only); the tuck front lever is common practice in gymnastics and climbing, and I found no study of it", "依据：肩是攀岩第二常见的伤处 [R46][R47]（都只读到摘要）；挂杠时把肩胛往下沉是常见的入门做法，没有找到专门研究它的论文": "Source: the shoulder is the second most common injury site in climbing [R46][R47] (both abstract only); setting the shoulder blades down while hanging is a common beginner practice, and I found no study of it", "倒向右侧": "Knees to the right", "倒向左侧": "Knees to the left", "停 1 秒": "Hold 1 s", "停住呼吸": "Hold and breathe", "停住，身体不晃": "Hold, body still", "前臂屈肌": "Forearm flexors", "半握提住 7 秒": "Half crimp, hold 7 s", "半握最大悬挂": "Half-crimp max hang", "半握，拇指不压上去": "Half crimp, thumb off", "双手扶住门框或器械架，单腿站，另一条腿往前伸；用 3 秒慢慢蹲到能控制的最低处，脚跟踩实、膝盖对准脚尖，停一下，用手帮一点忙站起来。随着变强手上越来越轻。": "Hold a door frame or a rig with both hands, stand on one leg and reach the other forward. Take 3 s to squat as low as you can control, heel down and knee over the toes, pause, then stand up with a little help from the hands. As you get stronger, use the hands less and less.", "双手握住两个双杠架（或两块瑜伽砖），手臂伸直、肩膀往下压，把屁股撑离地面；两腿并拢伸直抬到和地面平行。做不到就屈膝团身撑，或者一次只伸直一条腿。保持住，正常呼吸。": "Grip two parallettes (or two yoga blocks), arms straight and shoulders pushed down, and lift your seat off the floor; hold the legs together, straight and level with the floor. If you can't yet, tuck the knees in, or straighten one leg at a time. Hold it and breathe normally.", "双手正握单杠，约与肩同宽，先挂直；再把肩膀从耳朵边往下拉、胸口微微挺起，手臂一直伸直，身体不晃。正常呼吸，挂满时间就下来。肩膀或手指疼就停。": "Overhand grip on the bar, about shoulder width, and hang straight. Then pull the shoulders down away from the ears and lift the chest slightly; arms stay straight, body still. Breathe normally and come down when the time is up. Stop if the shoulders or fingers hurt.", "双脚比肩稍宽、脚尖微微朝外，蹲到最低，脚跟踩实；双手在胸前合掌，用手肘把膝盖往外撑，胸口抬起，慢慢左右挪一挪重心。哪里卡住就停在那里多呼吸几次，别硬压。": "Feet a little wider than the shoulders, toes slightly out; squat all the way down with the heels flat. Palms together in front of the chest, use the elbows to push the knees out, lift the chest and slowly shift your weight side to side. Where it feels stuck, stay and breathe a few times; don't force it.", "只手": "hand", "右手": "Right hand", "右脚在上": "Right foot up", "哥萨克蹲": "Cossack squat", "回到中间": "Back to the middle", "团身前水平": "Tuck front lever", "坐在地上，两脚比肩宽踩地，双手撑在身后；两个膝盖一起慢慢倒向一侧，尽量贴近地面，停住呼吸两次，再一起转到另一侧。上身尽量坐直，不是靠手往后撑。髋前面夹着疼就缩小幅度。": "Sit on the floor with the feet planted wider than the shoulders and the hands behind you. Let both knees fall slowly to one side, as close to the floor as they go, hold for two breaths, then swing both over to the other side. Sit as tall as you can rather than leaning back on the hands. If the front of the hip pinches, make the movement smaller.", "大把手悬挂": "Jug hang", "大边或好抓的边，挂 7 秒、踩回箱子休息 3 秒，算 1 次，连做 6 次是一组。选一个最后一次还能挂稳的难度，不追求挂到力竭。手指有一点疼或者握不住了就停。": "On a big, comfortable edge: hang 7 s, step back onto the box and rest 3 s; that's one rep, and 6 in a row make a set. Pick a hold you can still hang steadily on the last rep; never hang to failure. Stop at any finger pain, or when you can no longer hold on.", "家里没有单杠或指力板时用。一只手用半握抓住一块带边的木块，木块下面挂重物（水壶、哑铃都行），重物放在凳子上；膝盖微屈、手臂伸直，伸直膝盖把重物提离凳面几厘米，提住 7 秒再放下。手臂一直伸直，不弯肘、不耸肩。从很轻的重量起步，手指疼就停。": "For when there is no bar or fingerboard at home. Hold a wooden block with an edge in a half crimp, with a weight hanging under it (a jug of water or a dumbbell) resting on a stool. With the knees slightly bent and the arm straight, straighten the knees to lift the weight a few centimetres off the stool, hold 7 s, then set it down. The arm stays straight: no bent elbow, no shrug. Start very light, and stop if the fingers hurt.", "小腿后侧": "Calves", "屁股离地": "Seat off the floor", "屈膝挂上": "Knees bent, hang on", "屈膝放下": "Bend the knees to lower", "屈膝，脚离开箱子": "Knees bent, feet off the box", "左手": "Left hand", "左脚在上": "Left foot up", "幅度能控制就好": "Only as far as you control", "弓箭手引体": "Archer pull-up", "引体向上": "Pull-up", "张开": "Open", "弹力带拉开": "Band pull-apart", "悬垂屈膝举腿": "Hanging knee raise", "悬垂屈膝举腿能稳做 10 次再练这个。手臂伸直、肩膀往下压杠，上身往后倒，腿伸直举起让脚背碰到杠；用 3 秒慢放回垂直，不甩、不蹬。碰不到就举到能控制的高度。": "Start this once you can do 10 steady hanging knee raises. Arms straight, press the bar down with the shoulders, let the upper body tip back and lift straight legs until the tops of the feet touch the bar; lower over 3 s back to vertical, no swing, no kick. If you can't reach the bar, lift as high as you can control.", "悬垂开始，手臂伸直，肩膀往下压杠，把身体翻成脸朝上、背和地面平行，膝盖收到胸前。保持住，正常呼吸。背平不下来就先只练抬到能控制的角度；肩膀前面疼就停。": "From a hang, arms straight, press the bar down with the shoulders and turn the body face-up with the back level with the floor and the knees pulled to the chest. Hold it and breathe normally. If you can't get the back level yet, only rise as far as you can control; stop if the front of the shoulder hurts.", "慢慢回到中间": "Slowly back to the middle", "慢慢左右挪": "Shift slowly side to side", "慢慢放": "Lower slowly", "慢慢放回挂直": "Slowly back to a straight hang", "慢慢放松": "Let go slowly", "慢慢蹲下": "Squat down slowly", "慢放 4 秒": "Lower over 4 s", "慢放到底": "Lower all the way", "手可以不松开": "Hands can stay on", "手指伸肌": "Finger extensions", "手指尽力张开": "Spread the fingers wide", "手肘把膝盖撑开": "Elbows push the knees out", "手肘贴身": "Elbows by your sides", "手腕平直": "Wrists straight", "手臂一直伸直": "Arms stay straight", "手臂下压杠": "Arms press the bar down", "手臂伸直": "Arms straight", "手臂伸直下压": "Straight arms press down", "手臂伸直不锁死": "Arms straight, not locked", "把一根橡皮筋或弹力指环套在五个指尖上，手肘贴身、小臂向前；手指尽力张开，停 1 秒，再慢慢合上。手腕保持平直，不往下折。攀岩主要练屈指，这个用来平衡。": "Loop a rubber band or a finger ring around all five fingertips, elbows by your sides and forearms forward. Spread the fingers as wide as you can, hold 1 s, then close them slowly. Keep the wrists straight; don't let them bend down. Climbing trains the finger flexors; this balances them.", "拉到一字": "Pull out to a T", "拉到顶": "Pull to the top", "拉向一侧": "Pull to one side", "拉向右手": "Toward the right hand", "拉向左手": "Toward the left hand", "拉向这只手": "Pull toward this hand", "拉开": "Pull apart", "挂 7 秒": "Hang 7 s", "挂上": "Hang on", "挂住": "Hang", "指伸肌": "Finger extensors", "指浅屈肌": "FDS", "指深屈肌": "FDP", "推回中间": "Push back to the middle", "提住": "Hold it up", "提起": "Lift", "握距比肩宽很多；把身体拉向一只手，另一只手臂沿着杠子慢慢伸直，只帮一点忙；到顶停一下再慢放回中间。能做 5 个标准引体再练这个；拉不到顶就只拉到一半。": "Grip much wider than the shoulders. Pull yourself toward one hand while the other arm slowly straightens along the bar and only helps a little; pause at the top, then lower slowly back to the middle. Start this once you can do 5 strict pull-ups; if you can't reach the top, pull halfway.", "放到臂直、肩不松": "Arms straight, shoulders still set", "整只手握住大把手": "Whole hand around the jug", "斜方肌": "Traps", "正握与肩同宽，从主动悬挂开始：先沉肩，再把肘往下、往身体两侧拉，下巴过杠，停一下；用 2–3 秒放回到手臂伸直但肩膀不松。腿并拢、核心收紧，不蹬腿、不甩身体。": "Overhand grip, shoulder width, starting from an active hang: set the shoulders first, then pull the elbows down and to your sides until the chin clears the bar, and pause. Take 2–3 s to lower to straight arms without letting the shoulders go. Legs together, core tight, no kicking or swinging.", "正握与肩同宽，拉到下巴过杠停 3 秒；慢慢降到手肘约 90° 再停 3 秒；最后慢放到手臂伸直。停住的时候身体不晃、肩膀不耸。停不满 3 秒就只做顶端那一停。": "Overhand grip, shoulder width: pull until the chin clears the bar and hold 3 s; lower slowly to about 90° at the elbows and hold 3 s more; then lower slowly to straight arms. In the holds, keep the body still and the shoulders down. If you can't hold 3 s, do only the top hold.", "深蹲开髋": "Deep squat pry", "疼就停": "Stop if it hurts", "离心引体": "Negative pull-up", "站在单杠下的箱子上，正握与肩同宽，跳或踩到下巴过杠的位置，停 1 秒；然后用 4 秒匀速放下到手臂伸直，全程肩膀不松。脚踩回箱子再做下一次，不在底部直接往上拉。": "Stand on a box under the bar, overhand grip at shoulder width; jump or step up to the chin-over-bar position and hold 1 s. Then take 4 s to lower evenly to straight arms, shoulders set the whole way. Put your feet back on the box before the next rep rather than pulling up from the bottom.", "站在指力板下的箱子上，双手抓住最深、最好抓的大把手，约与肩同宽；屈膝把脚抬离箱子，挂住。肩膀往下沉、手臂伸直但不锁死。手指或手腕有一点疼就踩回箱子。": "Standing on the box under the fingerboard, take the deepest, easiest jugs with both hands, about shoulder width; bend the knees to lift the feet off the box and hang. Shoulders down, arms straight but not locked. Any pain in the fingers or wrists: step back onto the box.", "站直": "Stand tall", "站直，双手与肩同宽握住弹力带举到胸前，手臂伸直；把带子向两边拉开到手臂成一字，肩胛往中间夹、往下沉，停 1 秒，再慢慢收回。身体不后仰，肩膀不耸。": "Stand tall holding a band at chest height, hands shoulder-width apart, arms straight. Pull the band apart until the arms form a T, squeezing the shoulder blades together and down; hold 1 s, then return slowly. Don't lean back or shrug.", "肘不弯": "Elbows stay straight", "肘往下、往两侧拉": "Elbows down and out", "肘往下拉": "Pull the elbows down", "肩往下沉": "Shoulders down", "肩胛引体": "Scapular pull-up", "肩胛往下沉": "Shoulder blades down", "肩胛往中间夹": "Squeeze the shoulder blades", "肩膀下沉": "Shoulders down", "肩膀不松": "Shoulders stay set", "肩膀不耸": "No shrugging", "肩膀往下压": "Press the shoulders down", "肩膀往下沉": "Shoulders down", "肩膀远离耳朵": "Shoulders away from the ears", "肩袖": "Rotator cuff", "肱肌": "Brachialis", "背和地面平行": "Back level with the floor", "胸口微微挺起": "Chest lifted slightly", "胸口微挺": "Chest up a little", "胸口抬起": "Chest up", "脚尖朝上": "Toes up", "脚背碰杠": "Feet touch the bar", "脚触杠": "Toes to bar", "腿伸直": "Legs straight", "腿伸直并拢": "Legs straight and together", "腿发力站起": "Stand up with the leg", "腿并拢": "Legs together", "腿并拢不蹬": "Legs together, no kick", "膝盖倒向另一侧": "Knees over to the other side", "膝盖对准脚尖": "Knee over the toes", "膝盖收到胸前": "Knees to the chest", "膝盖收过髋": "Knees above the hips", "跳到顶端": "Jump to the top", "踩回箱子": "Back onto the box", "踩回箱子休息 3 秒": "On the box, rest 3 s", "蹲向一侧": "Squat to one side", "蹲向右": "To the right", "蹲向左": "To the left", "身体不后仰": "Don't lean back", "身体不扭": "No twisting", "身体不晃": "Body still", "身体不荡": "No swinging", "辅助单腿蹲": "Assisted single-leg squat", "这只手臂伸直": "This arm straightens", "锁定悬停": "Lock-off", "降到 90°": "Down to 90°", "顶端停": "Hold at the top", "顶端停 1 秒": "Hold 1 s at the top", "骨盆往上卷": "Curl the pelvis up", "髋内旋肌群": "Hip internal rotators", "髋外旋肌群": "Hip external rotators", "高抬腿上台阶": "High step-up", "上墙之前": "Before the wall", "减量": "Ease off", "加课": "More sessions", "加频": "More often", "岩馆·拉力": "Climbing gym · pulling", "岩馆·指力": "Climbing gym · fingers", "岩馆·核心": "Climbing gym · core", "岩馆·热身": "Climbing gym · warm-up", "岩馆·髋腿": "Climbing gym · hips & legs", "岩馆四周": "Four weeks at the climbing gym", "悬垂张力": "Hanging tension", "拉力进阶": "Pulling strength", "指力板": "Fingerboard", "高脚开髋": "High feet, open hips", "适应": "Get used to it", "按一周爬 2 次来排：每次上墙前做「上墙之前」，另外每周 2 天补强，第 4 周减量。这是实践安排，不是研究里的方案。": "Built around climbing twice a week: do \"Before the wall\" before each climb, add 2 strength days a week, and ease off in week 4. A practical schedule, not a protocol from a study.", "每次爬之前做「上墙之前」和「手指热身」；另外两天各做一节「拉力进阶」和「推拉平衡」。引体做不满 5 个就只做离心和锁定顶端那一停；指力只挂大把手（「指力板」的第一个动作，做完就收）。": "Do \"Before the wall\" and \"Finger warm-up\" before each climb; on two other days, one \"Pulling strength\" and one \"Push-pull balance\". If you can't do 5 pull-ups, do only the negatives and the top hold of the lock-off; for the fingers, only the jug hang (the first move of \"Fingerboard\", then stop).", "每节课只做一半组数（做完就按 → 跳过），这周不练指力和悬垂，让手指和肩缓一缓；下一轮从第 2 周开始。": "Do only half the sets in each session (then press → to skip), and no finger or hanging work this week, so the fingers and shoulders get a break; start the next round from week 2.", "补强的两天：一天「拉力进阶」，满足指力门槛就先做「指力板」再拉；另一天「悬垂张力」加「高脚开髋」。不满足门槛的继续只挂大把手。": "The two strength days: one \"Pulling strength\", with \"Fingerboard\" first if you meet the finger gate; the other \"Hanging tension\" plus \"High feet, open hips\". If you don't meet the gate yet, keep to the jug hang.", "课和第 2 周一样，「拉力进阶」加到 2 次、隔至少 2 天，第二次换成「推拉平衡」也行；「指力板」最多 2 次、隔 48 小时。手指或肩有一点不舒服就退回第 2 周。": "Same sessions as week 2, with \"Pulling strength\" twice, at least 2 days apart (the second can be \"Push-pull balance\" instead); \"Fingerboard\" at most twice, 48 hours apart. Any discomfort in the fingers or shoulders: go back to week 2.", "上场之前": "Before tip-off", "离地": "Off the floor", "膝盖铠甲": "Knee armour", "第一步": "First step", "抗旋转": "Anti-rotation", "球场·热身": "Court · warm-up", "球场·弹跳": "Court · jumps", "球场·落地": "Court · landing", "球场·变向": "Court · change of direction", "球场·核心": "Court · core", "球场四周": "Four weeks on the court", "加跳": "Add jumps", "按一周打 1–2 次球来排：每次上场前做「上场之前」，另外每周 2 天补强；跳跃课一周最多 2 节，第 4 周减量。这是实践安排，不是研究里的方案。": "Built around playing once or twice a week: do \"Before tip-off\" before each game, add 2 strength days a week, at most 2 jump sessions a week, and ease off in week 4. A practical schedule, not a protocol from a study.", "每次打球前做「上场之前」；另外两天各做一节「膝盖铠甲」和「抗旋转」。这周先不跳：北欧腿弯举第一次做完，腿酸两三天很正常。": "Do \"Before tip-off\" before each game; on two other days, one \"Knee armour\" and one \"Anti-rotation\". No jumps this week: two or three days of sore legs after the first Nordic curls is normal.", "补强的两天：一天「离地」，先只做反向跳、跳箱和倒数第二步，跳深、单腿跨跳和团身跳先跳过（按 → 跳到下一个动作）；另一天「膝盖铠甲」加「抗旋转」。": "The two strength days: one \"Off the floor\", doing only the countermovement jumps, box jumps and penultimate steps for now and skipping the depth jumps, bounds and tuck jumps (press → for the next move); the other \"Knee armour\" plus \"Anti-rotation\".", "补强的两天：一天「离地」全做（跳深从 30 cm 左右的低箱开始）再接「第一步」，另一天「膝盖铠甲」加「抗旋转」。比赛当天和前一天不跳；膝盖或跟腱有一点不舒服就退回第 2 周。": "The two strength days: one with all of \"Off the floor\" (depth jumps from a low box of about 30 cm) followed by \"First step\", the other \"Knee armour\" plus \"Anti-rotation\". No jumps on game day or the day before; any discomfort in a knee or Achilles: go back to week 2.", "每节课只做一半组数（做完就按 → 跳过），这周不跳，让膝盖和跟腱缓一缓；下一轮从第 2 周开始。": "Do only half the sets in each session (then press → to skip), and no jumps this week, so the knees and Achilles get a break; start the next round from week 2.", "✕ 一迈步就站直了": "✕ Standing up on the first step", "✕ 上身往前扑": "✕ Chest dives forward", "✕ 先站直了再跑": "✕ Stand up, then run", "✕ 前膝内扣": "✕ Front knee caves in", "✕ 只用手臂，髋没转": "✕ Arms only, hips don't turn", "✕ 屁股后坐、上身前趴": "✕ Hips shoot back, chest drops forward", "✕ 屁股往后撅、髋弯了": "✕ Backside sticks out, hips bend", "✕ 屁股离墙、屈膝借力": "✕ Hips leave the wall, knees bend to help", "✕ 弯腰去够膝盖": "✕ Bending over to reach the knees", "✕ 步子短、髋没降": "✕ Short step, hips don't drop", "✕ 站高了、手放下来": "✕ Standing too tall, hands drop", "✕ 箱子太高，落成深蹲": "✕ Box too high, landing in a deep squat", "✕ 脚跟砸地、蹲太深": "✕ Heels slam down, squat too deep", "✕ 膝盖伸直了": "✕ Knees locked out", "✕ 膝盖往前跑、小腿没竖直": "✕ Knees drift forward, shins not vertical", "✕ 触地太久、蹲太深": "✕ Too long on the ground, squat too deep", "✕ 起身、两脚并拢": "✕ Rising up, feet together", "✕ 身体往负重一侧歪": "✕ Leaning toward the loaded side", "✕ 身体被带子拉着转": "✕ Body pulled round by the band", "一只手提一只较重的哑铃或壶铃垂在身体侧面，另一只手自然摆动；站直，肩膀放平，不往负重那边歪，也不往另一边倒；小步慢慢走，正常呼吸。走完一侧换手。腰疼或者握不住了就放下。": "Hold one heavier dumbbell or kettlebell hanging at your side, the other arm swinging naturally. Stand tall, shoulders level, not leaning toward the loaded side or tipping the other way. Walk with small, slow steps, breathing normally. Switch hands after each side. Put the weight down if your lower back hurts or you can't hold it.", "一只脚一只脚走下来": "Walk down one foot at a time", "一碰地就跳": "Bounce as soon as you touch the ground", "一触地就跳": "Jump the moment you touch down", "上身低，往前倾": "Torso low, leaning forward", "上身保持直立": "Torso stays upright", "上身直立，正常呼吸": "Torso upright, breathe normally", "上身稍微前倾": "Torso leans slightly forward", "上身转向前腿": "Torso turns to the front leg", "下沉蓄力": "Sink and load", "下蹲摆臂": "Squat, swing arms", "两脚比肩宽很多，屈髋屈膝把重心压低，背挺直、抬头看前方，双手张开（一只手高、一只手低）；朝移动方向的脚先迈，另一只脚蹬地推过去再跟上，两脚不并拢、不交叉，头的高度不变。累到姿态变高就先停一下。脚踝、膝盖或腹股沟疼就停。": "Feet much wider than the shoulders. Bend the hips and knees to lower your centre of gravity, back straight, head up looking ahead, hands out (one high, one low). Step first with the foot in the direction of travel, push off the other foot to slide over and follow it; the feet don't come together or cross, and your head height stays the same. Pause if you get tired and your stance rises. Stop if the ankle, knee or groin hurts.", "交叉步启动": "Crossover start", "依据：12 周加练药球的高中棒球运动员，躯干转体力量提高得更多 [R69]（49 人的随机对照试验；只读到摘要）": "Evidence: 12 weeks of added medicine-ball training raised trunk rotation power more in high-school baseball players [R69] (a randomised controlled trial of 49 people; abstract only)", "依据：一次等长收缩当场减轻了髌腱痛，至少维持 45 分钟 [R35]（只读到摘要；6 名排球运动员在实验室里做的，不是西班牙蹲）；西班牙蹲本身没有找到专门研究它的论文": "Evidence: a single isometric contraction relieved patellar tendon pain on the spot, for at least 45 minutes [R35] (abstract only; done in the lab with 6 volleyball players, not with the Spanish squat); no study of the Spanish squat itself was found", "依据：侧步、交叉步和分腿步几种变向技术的力学差别和教学要点 [R66]（只读到摘要）": "Evidence: the mechanical differences and teaching points of several change-of-direction techniques, the side step, crossover step and split step [R66] (abstract only)", "依据：几种大力士项目（包括单侧负重行走）对躯干肌肉的要求和常规举重不一样 [R67]（只读到摘要）": "Evidence: several strongman events (including the one-sided loaded carry) demand different things of the trunk muscles than regular lifting [R67] (abstract only)", "依据：包含北欧腿弯举的预防计划，大约让腘绳肌拉伤减少了一半 [R61]（只读到摘要；荟萃分析看的是包含它的整套计划）": "Evidence: prevention programmes that include the Nordic hamstring curl cut hamstring strains by about half [R61] (abstract only; the meta-analysis looked at whole programmes that include it)", "依据：变向越急、越快，膝关节受力越大，减速是其中的关键 [R65]（只读到摘要）；急停弓步是练减速的常见做法，没有找到专门研究它的论文": "Evidence: the sharper and faster the change of direction, the greater the knee load, and deceleration is the key part [R65] (abstract only); the deceleration lunge is a common way to train deceleration, and no study of it itself was found", "依据：在 25° 斜板上做离心深蹲，比平地深蹲更能减轻髌腱痛 [R62]（17 名患者的非随机预试验）；斜板离心深蹲和重负荷慢速力量训练都改善了髌腱病 [R63]；斜板 15° 以上时，单腿蹲的膝关节力矩增加约 40%，髋和踝的力矩下降 [R64]（5 人）（以上只读到摘要）": "Evidence: eccentric squats on a 25° slant board relieved patellar tendon pain more than flat-ground squats [R62] (a non-randomised pilot study of 17 patients); slant-board eccentric squats and heavy slow resistance training both improved patellar tendinopathy [R63]; with the board at 15° or more, the knee moment in a single-leg squat rises by about 40% while the hip and ankle moments fall [R64] (5 people) (all abstract only)", "依据：增强式训练提高了纵跳高度 [R59]（只读到摘要）；团身跳本身没有找到专门研究它的论文": "Evidence: plyometric training raised vertical jump height [R59] (abstract only); no study of the tuck jump itself was found", "依据：增强式训练提高了纵跳高度 [R59]（只读到摘要；跳箱是其中常见的一种，没有单独比较）；跳上去、走下来是常见做法，没有找到专门研究它的论文": "Evidence: plyometric training raised vertical jump height [R59] (abstract only; box jumps are a common type of it, not compared separately); jumping up and stepping down is common practice, and no study of it was found", "依据：增强式训练提高了纵跳高度 [R59]；做过专门跳跃训练的女运动员膝伤率更低 [R37]（都只读到摘要；后者不是随机分组）；单腿跨跳本身没有找到专门研究它的论文": "Evidence: plyometric training raised vertical jump height [R59]; female athletes who had done dedicated jump training had a lower knee injury rate [R37] (both abstract only; the latter was not randomised); no study of the single-leg bound itself was found", "依据：增强式训练让纵跳高度平均提高，反向跳约 8.7%，带摆臂的反向跳约 7.5% [R59]；做过专门跳跃训练的女运动员膝伤率更低 [R37]（都只读到摘要；后者不是随机分组）": "Evidence: plyometric training raised vertical jump height on average, by about 8.7% for the countermovement jump and about 7.5% for the countermovement jump with arm swing [R59]; female athletes who had done dedicated jump training had a lower knee injury rate [R37] (both abstract only; the latter was not randomised)", "依据：增强式（跳跃）训练让纵跳高度提高，反向跳平均约 8.7% [R59]（只读到摘要；没有单独看踝弹跳）；踝弹跳是常见的跳跃热身，没有找到专门研究它的论文": "Evidence: plyometric (jump) training raised vertical jump height, by about 8.7% on average for the countermovement jump [R59] (abstract only; the ankle pogo was not looked at on its own); the ankle pogo is a common jump warm-up, and no study of it was found", "依据：屈膝 45° 提踵时，比目鱼肌的活动比直膝时稍多、腓肠肌稍少 [R68]（48 名成人；只读到摘要）；提踵时小腿肌肉的肌电 [R23]": "Evidence: in a bent-knee (45°) calf raise, soleus activity is slightly higher and gastrocnemius slightly lower than with straight knees [R68] (48 adults; abstract only); calf muscle EMG during calf raises [R23]", "依据：没有找到专门研究侧滑步的论文；它是篮球防守的基本步法，放在热身里让髋、膝、踝先适应侧向移动。成套的热身计划（FIFA 11+）降低了青少年精英男篮球员的受伤率 [R38]（只读到摘要；看的是整套计划）": "Evidence: no study of the lateral shuffle was found; it is a basic basketball defensive step, and in a warm-up it lets the hips, knees and ankles get used to sideways movement first. A full warm-up programme (FIFA 11+) lowered the injury rate in young elite male basketball players [R38] (abstract only; it looked at the whole programme)", "依据：没有找到专门研究助跑起跳步法的论文；倒数第二步长而低、最后一步短而快，是跳高和篮球起跳常教的节奏，这里是实践做法": "Evidence: no study of the run-up take-off steps was found; a long, low penultimate step and a short, fast last step is the rhythm commonly taught for high-jump and basketball take-offs, so this is a practice choice", "依据：没有找到专门研究半跪启动的论文；它把加速的第一步单独拿出来练，是常见的启动练习": "Evidence: no study of the half-kneeling start was found; it isolates the first step of acceleration and is a common starting drill", "依据：没有找到专门研究它的论文；它练小腿前侧，和练小腿后侧的提踵相对，是常见的辅助练习": "Evidence: no study of it was found; it trains the front of the lower leg, the counterpart to calf raises for the back of the lower leg, and is a common accessory exercise", "依据：没有找到专门研究帕洛夫推的论文；抗旋转属于脊柱稳定练习，进阶思路参考 [R15]（只读到摘要）": "Evidence: no study of the Pallof press was found; anti-rotation is a kind of spinal stability work, and the progression ideas draw on [R15] (abstract only)", "依据：没有找到专门研究弓步转体的论文；它是常见的动态热身动作。成套的热身计划（FIFA 11+）降低了青少年精英男篮球员的受伤率 [R38]（只读到摘要；看的是整套计划，不是这一个动作）": "Evidence: no study of the lunge with a twist was found; it is a common dynamic warm-up move. A full warm-up programme (FIFA 11+) lowered the injury rate in young elite male basketball players [R38] (abstract only; it looked at the whole programme, not this one move)", "依据：没有找到专门研究防守滑步的论文；这是篮球的基本防守步法，这里练的是侧向蹬地时髋、膝的控制": "Evidence: no study of the defensive slide was found; it is a basic basketball defensive step, and here it trains hip and knee control when pushing off sideways", "依据：跳深能提高跳跃能力，但普通跳跃和负重训练可能一样有用；这篇综述建议先练普通跳跃、再练负重、最后才加跳深，并指出跳深的技术是关键 [R60]；增强式训练让跳深成绩平均提高约 4.7% [R59]（都只读到摘要）": "Evidence: depth jumps can improve jumping ability, but ordinary jumping and loaded training may be just as useful; this review suggests starting with ordinary jumps, then loaded work, and adding depth jumps last, and points out that depth jump technique is key [R60]; plyometric training raised depth jump performance by about 4.7% on average [R59] (both abstract only)", "侧对墙站，离墙一两米，两脚比肩宽、膝盖微屈，双手把软药球抱在胸前；先把球转到离墙远的那一侧髋旁，后脚蹬地、髋先转，带动上身和手臂把球甩向墙，接住弹回来的球再做下一次。用轻的软药球，球太重就会变成用腰硬扭。腰或肩疼就停。": "Stand side-on to the wall, one to two metres away, feet wider than your shoulders and knees slightly bent, a soft medicine ball held at your chest. First turn the ball to beside the hip farthest from the wall. Push off the back foot, hips turning first, so the torso and arms drive the ball at the wall, then catch the rebound and go again. Use a light soft ball; if it's too heavy you'll just be twisting with the lower back. Stop if your lower back or shoulder hurts.", "侧对弹力带的固定点站好，固定点和胸口一样高；双手握住带子贴在胸前，两脚与肩同宽、膝盖微屈，收紧腹部；把手直直推到胸前正前方，停 2 秒，身体不被带子拉着转，再收回胸前。拉不住就站得离固定点近一点，或换细一点的带子。腰疼就停。": "Stand side-on to the band's anchor point, the anchor at chest height. Hold the band with both hands against your chest, feet shoulder-width apart, knees slightly bent, abs tight. Press the hands straight out in front of your chest, hold for 2 seconds without the band turning you, then bring them back to the chest. If you can't hold against the pull, stand closer to the anchor or use a thinner band. Stop if your lower back hurts.", "侧滑步": "Lateral shuffle", "保持前倾冲出去": "Stay leaning forward and drive out", "倒数第二步：长而低": "Penultimate step: long and low", "停住不转": "Stop, don't rotate", "前脚掌先落，屈膝缓冲": "Land on the ball of the foot, bend to absorb", "前脚掌着地": "Land on the ball of the foot", "前脚掌转、髋打开": "Pivot on the ball of the foot, hips open", "前脚猛蹬地": "Drive hard off the front foot", "前脚蹬回站直": "Push back off the front foot and stand", "前膝对准脚尖": "Front knee over toes", "助跑起跳倒数第二步": "Penultimate step", "勾到最高停一下": "Hold the toes up high and pause", "勾起脚尖": "Pull the toes up", "北欧腿弯举": "Nordic hamstring curl", "半跪准备": "Half-kneeling, ready", "半跪启动": "Half-kneeling start", "半跪：前脚全脚掌踩地，后膝着地，后脚脚尖勾住地面，上身稍微前倾，手臂一前一后摆好；用前脚猛蹬地，后腿膝盖往前提，身体保持前倾冲出两三步，不要先站直再跑。走回来重新跪好再做下一次。跪着膝盖疼就垫软垫；髋前侧或大腿后侧发紧、疼就停。": "Half-kneeling: front foot flat on the floor, back knee on the ground, back toes hooked into the floor, torso leaning slightly forward, arms set one forward and one back. Drive hard off the front foot, bring the back knee forward, and burst out two or three steps keeping the lean; don't stand up first and then run. Walk back and kneel again before the next rep. Pad the knee with a soft mat if kneeling hurts; stop if the front of the hip or the back of the thigh feels tight or painful.", "半蹲的运动姿态，两脚比肩宽，重心在前脚掌，背挺直；内侧脚蹬地，外侧脚往侧面跨一步，内侧脚马上跟上，两脚不并拢、不交叉，头和髋保持同一高度。先慢后快，左右来回。脚踝或膝盖不舒服就停。": "In an athletic half-squat stance, feet wider than your shoulders, weight on the balls of the feet, back straight. Push off the inside foot and step the outside foot out to the side, then bring the inside foot straight in after it; the feet don't come together or cross, and head and hips stay at the same height. Slow first, then faster, side to side. Stop if the ankle or knee feels uncomfortable.", "单侧负重行走": "Suitcase carry", "单脚站在约 25° 的斜板上，脚跟在高处、脚尖朝下坡，另一只脚离开斜板；上身直立，用 3 秒慢慢蹲到能控制的深度，膝盖对准脚尖、可以超过脚尖，停一下再站起来（可以用另一条腿帮忙）。髌腱有一点疼可以继续；越做越疼或者第二天更疼就减量，疼得厉害就停。": "Stand on one foot on a slant board at about 25°, heel high, toes pointing downhill, the other foot off the board. Keep the torso upright and take 3 seconds to squat down slowly to a depth you can control, knee over the toes (it may pass them); pause, then stand back up (you may use the other leg to help). A little patellar tendon pain is fine to continue; if it keeps getting worse or is worse the next day, do less, and stop if it hurts a lot.", "单腿下沉": "Single-leg sink", "单腿慢蹲": "Slow single-leg squat", "单腿站，另一条腿屈膝离地；下沉后向前上方蹬出去，用同一条腿落地：前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖，单腿站稳 2 秒，再走回起点。先跳近一点，稳了再加距离。落不稳、膝盖往里倒，或者膝盖、跟腱疼就停。": "Stand on one leg, the other knee bent off the floor. Sink, then drive forward and up and land on the same leg: ball of the foot first, ankle, knee and hip bending together to absorb, knee over the toes. Hold the single-leg stance steady for 2 seconds, then walk back to the start. Jump a short distance first, add distance once you're stable. Stop if you can't land steadily, the knee caves in, or the knee or Achilles hurts.", "单腿落地站稳": "Land and hold on one leg", "单腿跨跳": "Single-leg bound", "双手张开": "Hands out", "双手撑地接住": "Catch yourself with both hands", "双脚与髋同宽站直；手臂往后摆的同时快速下蹲到大约四分之一到半蹲，不停顿，立刻蹬地往上跳，手臂往上甩；落地时前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖。每次落稳再跳下一次。有髌腱炎或膝盖不稳先别跳；膝盖或跟腱疼就停。": "Stand with feet hip-width apart. As the arms swing back, drop quickly to about a quarter to half squat with no pause, then immediately push off the floor and jump up, swinging the arms up. Land on the balls of the feet first, ankles, knees and hips bending together to absorb, knees over the toes. Land steadily before each next jump. Don't jump yet if you have patellar tendinitis or an unstable knee; stop if the knee or Achilles hurts.", "双脚与髋同宽，膝盖弯着（大约 45°）并一直保持这个角度，手叉腰或扶墙；脚跟直上直下踮到最高，停一下，再慢慢放下。整个过程膝盖角度不变，不靠上下颠。站在台阶边缘可以加大幅度。跟腱疼就停。": "Feet hip-width apart, knees bent (about 45°) and held at that angle throughout, hands on hips or on the wall. Rise straight up onto the toes as high as you can, pause, then lower slowly. Keep the knee angle the same the whole time; don't bob up and down. Stand on the edge of a step for more range. Stop if the Achilles hurts.", "双脚与髋同宽，膝盖微屈、不再往下蹲，只靠脚踝连续小幅地弹：前脚掌着地，脚跟不砸地，一碰地就弹起来。先跳低一点，节奏稳了再加高度。跟腱有旧伤的先别做；跟腱或小腿疼就停。": "Feet hip-width apart, knees slightly bent and not sinking any lower, bouncing continuously in small hops from the ankles only: land on the ball of the foot, heels don't slam down, spring up the moment you touch. Start with low hops, add height once the rhythm is steady. Skip it for now if you have an old Achilles injury; stop if the Achilles or calf hurts.", "双脚与髋同宽；下沉后向上跳，到最高点把两个膝盖往胸口提，上身保持直立，双手可以往前碰一下膝盖；落地前把腿伸开，前脚掌先着地，屈膝缓冲，膝盖对准脚尖。先一次一次地跳、每次落稳，稳了再连跳。有髌腱炎先别跳；膝盖疼或者落地站不稳就停。": "Feet hip-width apart. Sink, then jump up and, at the top, bring both knees up toward the chest, torso upright, hands may tap the knees in front. Straighten the legs before landing, land on the balls of the feet first and bend to absorb, knees over the toes. Do single jumps first, landing steadily each time, then link them once you're stable. Don't jump yet if you have patellar tendinitis; stop if the knee hurts or you can't land steadily.", "双脚同时落地": "Land on both feet together", "双脚同时落箱": "Land on the box with both feet together", "双脚起跳": "Take off from both feet", "双脚蹬地，手臂上甩": "Push off both feet, swing arms up", "双臂往后摆": "Swing both arms back", "反向跳": "Countermovement jump", "右手提": "Right hand carries", "右脚在前": "Right foot forward", "右脚踩停": "Right foot plants to stop", "右脚迈倒数第二步": "Right foot takes the penultimate step", "同一条腿落地站稳": "Land on the same leg and hold", "后脚跟上": "Back foot follows", "后脚蹬地、髋先转": "Push off back foot, hips turn first", "后脚蹬地推过去": "Push off the back foot to slide over", "后腿从前面交叉": "Back leg crosses in front", "后膝悬空不着地": "Back knee hovers, no touch", "后膝着地，脚尖勾地": "Back knee down, toes hooked", "向上、向前跳": "Jump up and forward", "向上跳": "Jump up", "向前上方蹬出": "Drive forward and up", "向前冲一步": "Burst one step forward", "向前蹬出": "Drive forward", "向右启动": "Start to the right", "向右滑": "Slide right", "向左启动": "Start to the left", "向左滑": "Slide left", "回到准备姿势": "Back to the ready stance", "回到胸前": "Back to the chest", "团身跳": "Tuck jump", "固定点在右": "Anchor on the right", "固定点在左": "Anchor on the left", "墙在右边": "Wall on the right", "墙在左边": "Wall on the left", "外侧脚先跨": "Outside foot steps first", "大腿后侧刹住": "Hamstrings brake", "头的高度不变": "Head height stays the same", "小步慢慢走": "Small, slow steps", "小腿保持竖直": "Shins stay vertical", "屈膝提踵": "Bent-knee calf raise", "屈膝缓冲再站直": "Bend to absorb, then stand", "屈膝缓冲站稳": "Bend to absorb, hold steady", "左手提": "Left hand carries", "左脚在前": "Left foot forward", "左脚踩停": "Left foot plants to stop", "左脚迈倒数第二步": "Left foot takes the penultimate step", "帕洛夫推": "Pallof press", "带动上身甩出": "Torso follows and whips the throw", "带子勒在膝盖后侧": "Band sits behind the knees", "弓步转体": "Lunge with a twist", "弹起": "Spring up", "快速冲出一步": "Quick burst of one step", "急停下沉": "Stop and sink", "急停弓步": "Deceleration lunge", "慢慢前倒": "Fall forward slowly", "手撑住": "Hands catch", "手直直推出去": "Press the hands straight out", "手臂往后摆": "Arms swing back", "把一根很粗的弹力带固定在身前膝盖高度的柱子或架子上，两腿套进去，让带子勒在膝盖后侧；往后退到带子绷紧，再往后坐，小腿一直保持竖直，蹲到大腿接近水平，上身直立，双手前伸，保持住、正常呼吸。膝盖前面疼得比开始时明显就站高一点；越蹲越疼或者第二天更疼就停。": "Fix a very thick resistance band to a post or rack at knee height in front of you and loop it round both legs so it sits behind the knees. Walk back until the band is taut, then sit back, keeping the shins vertical the whole time, and squat until the thighs are nearly horizontal, torso upright, hands out in front. Hold it, breathing normally. If the pain at the front of the knee is clearly worse than when you started, stand a little higher; stop if it hurts more as you go or is worse the next day.", "换另一边": "Switch sides", "接住反弹": "Catch the rebound", "接住弹回的球": "Catch the returning ball", "推出去": "Press out", "推回跪直": "Push back up to kneeling", "摆臂下蹲": "Swing arms, squat", "收回胸前": "Bring back to the chest", "收紧腹部，停 2 秒": "Abs tight, hold 2 seconds", "斜板单腿蹲": "Slant-board single-leg squat", "最后一步并脚": "Last step, feet together", "球转到后侧髋旁": "Ball to the back hip", "用手推回跪直": "Push back up to kneeling with the hands", "稳住": "Hold steady", "稳住，胸口不往前扑": "Hold steady, chest doesn't dive forward", "站在一个矮箱子上，向前迈出一步自然落下（不是往下跳）；双脚同时用前脚掌着地，一碰地就立刻往上跳到最高，触地越短越好；再落地屈膝站稳，走回箱子上。先把反向跳和跳箱练熟再做这个，每组次数少，每次都做到最好。膝盖或跟腱疼、落地站不稳就停。": "Stand on a low box and take one step forward, letting yourself drop naturally (don't jump down). Land on both feet together on the balls of the feet and spring straight up as high as you can the moment you touch, with ground contact as short as possible; land again, bend to absorb and hold steady, then walk back up onto the box. Get the countermovement jump and box jump well practised before this one. Few reps per set, each one as well as you can do it. Stop if the knee or Achilles hurts or you can't land steadily.", "站在箱子前大约一脚远；摆臂下蹲，向上、向前跳上箱子，双脚同时落在箱面中间，屈膝缓冲后站直；再一只脚一只脚地走下来，不要从箱子上往下跳。箱子选能轻松落稳的高度：落在箱上时不该比起跳时蹲得更深。膝盖或跟腱疼就停。": "Stand about a foot-length from the box. Swing the arms, squat, and jump up and forward onto the box, both feet landing together in the middle of the box top, bend to absorb, then stand tall. Then walk down one foot at a time; don't jump down off the box. Choose a box height you can land on easily: you shouldn't be in a deeper squat on the box than at take-off. Stop if the knee or Achilles hurts.", "站直，不往一边歪": "Stand tall, don't lean to one side", "站直，双臂向前伸直、双手合在胸前；一条腿向前迈一大步成弓步，后膝往地面沉但不碰地，同时上身和手臂转向前腿那一侧，髋保持朝前；停一下，转回正前方，前脚蹬地收回站直，换另一条腿。前膝对准脚尖不内扣。膝盖疼就缩小步子、蹲浅一点，还疼就停。": "Stand tall, arms straight out in front, hands together at the chest. Take a big step forward into a lunge, the back knee sinking toward the floor without touching it, while the torso and arms turn toward the front leg and the hips stay facing forward. Pause, turn back to the front, push off the front foot to come back up, and switch legs. Front knee over the toes, not caving in. If the knee hurts, take a shorter step and go less deep; stop if it still hurts.", "箱上站稳": "Stand steady on the box", "肩膀放平": "Shoulders level", "肩膀朝前": "Shoulders face front", "背靠墙站，脚跟离墙大约一脚半远，臀部和上背贴住墙；脚跟踩地不动，把脚尖往小腿方向勾到最高，停一下，再慢慢放下，脚尖快碰地时再勾起。脚离墙越远越难。小腿前侧疼就停。": "Stand with your back to the wall, heels about one and a half foot-lengths from it, hips and upper back against the wall. Keep the heels planted and pull the toes up toward the shins as high as you can, pause, then lower slowly, and pull the toes up again just before they touch the floor. The farther the feet are from the wall, the harder it gets. Stop if the front of the lower leg hurts.", "胫骨前肌": "Tibialis anterior", "胫骨前肌抬": "Tibialis raise", "脚尖勾向小腿": "Toes pull toward the shins", "脚跟不砸地": "Heels don't slam down", "脚跟踩地不动": "Heels stay planted", "脚跟踩实斜板": "Heel firm on the board", "脚踝发力弹起": "Spring up from the ankles", "膝到头一条直线": "Knees to head in one line", "膝盖一直弯着": "Knees stay bent", "膝盖不往里倒": "Knees don't cave in", "膝盖可以过脚尖": "Knees may pass the toes", "膝盖微屈": "Knees slightly bent", "膝盖微屈，不往下蹲": "Knees slightly bent, no deeper", "膝盖提到胸口": "Knees up to the chest", "膝盖角度不变": "Knee angle stays the same", "臀部压低": "Hips low", "臀部夹紧": "Squeeze the glutes", "臀部往后坐进带子": "Sit back into the band", "臀部贴墙": "Hips against the wall", "药球转体砸墙": "Medicine-ball rotational throw", "落下": "Drop down", "落得轻，不深蹲": "Land softly, no deep squat", "落稳再跳": "Land steady, then jump", "西班牙蹲": "Spanish squat", "触地越短越好": "The shorter the ground contact, the better", "走下来": "Walk down", "走两三步助跑：倒数第二步迈得又长又低，脚跟先着地、髋往下沉，双臂往后摆；最后一步短而快，并到另一只脚旁边，双脚同时蹬地向上跳，手臂往上甩；落地屈膝站稳，再走回起点。先慢速走着练节奏，熟了再加速。单脚起跳（上篮）的倒数第二步也是这样。膝盖疼就停。": "Take a two- or three-step run-up. The penultimate step is long and low, heel first, hips sinking, arms swinging back; the last step is short and fast, closing beside the other foot, then push off both feet together and jump up, swinging the arms up. Land bending the knees and hold steady, then walk back to the start. Walk through the rhythm slowly first, then speed up. The penultimate step is the same for a one-foot take-off (a layup). Stop if the knee hurts.", "走回半跪": "Walk back to half-kneeling", "走回来重新跪好": "Walk back and kneel again", "走回箱子上": "Walk back onto the box", "走回起点": "Walk back to the start", "走回起点再来": "Walk back to the start and go again", "起跳收膝": "Take off, knees up", "趾长伸肌": "Extensor digitorum longus", "跟上，两脚不并拢": "Follow, feet don't come together", "跪在软垫上，脚踝固定在重物或器械下面，或请人按住；从膝盖到头保持一条直线，臀部夹紧，用大腿后侧刹住，尽量慢地往前倒；刹不住时双手撑地接住，再用手推回跪直。刚开始只倒一小段也行，每组少做几次：练完一两天大腿后侧会很酸。大腿后侧拉伤还没好就先别做；练的时候大腿后侧突然刺痛就停。": "Kneel on a soft mat with the ankles fixed under something heavy or under apparatus, or have someone hold them. Keep a straight line from knees to head, glutes squeezed, brake with the hamstrings and fall forward as slowly as you can. When you can't hold it, catch yourself with both hands, then push back up to kneeling with them. At first a short fall is fine, and do fewer reps per set: your hamstrings will be very sore for a day or two afterwards. Don't do it if a hamstring strain hasn't healed yet; stop if you feel a sudden stab in the back of the thigh.", "跳上箱子": "Jump onto the box", "跳深": "Depth jump", "跳箱": "Box jump", "踝弹跳": "Ankle pogo", "蹬出去": "Drive out", "蹬回站直": "Push back to standing", "蹬回起点": "Push back to the start", "蹬地冲出": "Drive off and sprint out", "蹬地滑出": "Push off and slide out", "蹬地跨出": "Push off and step out", "蹬地，手臂上甩": "Push off, swing arms up", "转体蓄力": "Rotate and load", "转髋交叉迈步": "Turn the hips, cross over", "转髋甩出": "Hips turn and throw", "迈下去，不是跳下去": "Step off, don't jump", "迈下箱子": "Step off the box", "运动姿态站好，向前快速冲出一大步，前脚全脚掌踩实，髋往下沉、往后坐，用前腿刹住；上身稍微前倾但不往前扑，前膝对准脚尖，稳住 1–2 秒，再蹬回起点，左右交替。先慢速练刹车，稳了再加快。膝盖疼或者刹不住就停。": "Stand in an athletic stance and burst one big step forward, planting the whole front foot, hips dropping and sitting back, and brake with the front leg. The torso leans slightly forward but doesn't dive, front knee over the toes. Hold steady for 1–2 seconds, then push back to the start, alternating sides. Practise braking slowly first, then speed up once you're stable. Stop if the knee hurts or you can't brake.", "运动姿态站好；要往右走，就以右脚前脚掌为轴，把右脚和髋转向右边，左腿从身体前面交叉迈过去，左膝往前上方提，落地后用力蹬出去；上身保持低，往移动方向倾。先慢做，节奏对了再加速；每次回到准备姿势，左右交替。膝盖或脚踝疼就停。": "Stand in an athletic stance. To go right, pivot on the ball of the right foot, turning the right foot and hips to the right, and step the left leg across in front of the body, the left knee driving forward and up; after landing, push out hard. Keep the torso low, leaning in the direction of travel. Go slowly first, speed up once the rhythm is right; return to the ready stance each time, alternating sides. Stop if the knee or ankle hurts.", "重心压低": "Stay low", "重新跪好": "Kneel again", "长步，髋往下沉": "Long step, hips sink", "防守滑步": "Defensive slide", "髋下沉，前腿刹住": "Hips sink, front leg brakes", "✕ 上身后仰借力": "✕ Leaning back to heave it", "✕ 上身抬起来甩": "✕ Trunk rises to swing it", "✕ 下得太深，肩膀前扣": "✕ Too deep, shoulders roll forward", "✕ 只用手臂，身体没转": "✕ Arms only, the body doesn't turn", "✕ 屁股先抬起来": "✕ Hips shoot up first", "✕ 屁股往后坐，用髋弯腰": "✕ Sitting back, bending at the hips", "✕ 屁股离开凳子": "✕ Hips lift off the bench", "✕ 屈膝借力弹起": "✕ Bending the knees to bounce", "✕ 底部骨盆后卷、腰弓起": "✕ Pelvis tucks under, back rounds at the bottom", "✕ 弯肘变成推": "✕ Elbows bend, it becomes a press", "✕ 拉向脖子，不是下肋": "✕ Pulling to the neck, not the lower ribs", "✕ 杠铃砸胸借力反弹": "✕ Bouncing the bar off the chest", "✕ 杠铃离腿太远": "✕ Bar too far from the legs", "✕ 杠铃离腿往前飘": "✕ Bar drifts away from the legs", "✕ 杠铃绕着脸往前走": "✕ Bar loops forward around the face", "✕ 耸肩、弯腰": "✕ Shrugging, bending over", "✕ 耸肩、身体后仰甩起来": "✕ Shrugging, swinging back to fling them up", "✕ 肘往两边张开": "✕ Elbows flare out", "✕ 肘往前跑": "✕ Elbows drift forward", "✕ 肘往前跑、肩膀帮忙压": "✕ Elbows drift forward, shoulders push down", "✕ 肘掉下来，变成划船": "✕ Elbows drop, it becomes a row", "✕ 背弓起来了": "✕ Back rounds", "✕ 脚跟没放下去，幅度太小": "✕ Heels never go down, range too short", "✕ 脚跟离地、膝盖前冲": "✕ Heels lift, knees shoot forward", "✕ 腰往上拱，不是髋发力": "✕ Arching the low back, not driving with the hips", "✕ 膝盖弯成深蹲": "✕ Knees bend into a squat", "✕ 起始时肘在杠铃后面": "✕ Elbows behind the bar at the start", "✕ 蹲下去了，不是屈髋": "✕ Squatting down, not hinging", "✕ 身体后仰甩起来": "✕ Leaning back to swing it up", "✕ 身体大幅后仰，变成划船": "✕ Leaning far back, it becomes a row", "✕ 顶端往后拱腰": "✕ Arching back at the top", "三角肌中束": "Side delts", "上斜哑铃卧推": "Incline dumbbell press", "上臂不动": "Upper arms still", "上臂约和地面平行": "Upper arms about level", "上臂贴住身体": "Upper arms against your sides", "上臂贴近耳朵": "Upper arms by your ears", "上身接近竖直": "Trunk nearly vertical", "上身稍往前倾": "Lean forward slightly", "上身角度不变": "Trunk angle stays the same", "不后仰": "Don't lean back", "不靠屈膝弹": "No bouncing with the knees", "两手各拿一只哑铃垂在身体两侧，站直；一条腿向前迈一大步，后膝往地面沉、快碰地时停，前膝对准脚尖、小腿接近竖直，上身直立；前脚踩实往上蹬，后脚往前收到前脚旁边站直，再换另一条腿迈步，一步一步往前走。场地不够就走一段再转身。膝盖疼就缩小步子或减重，站不稳就先不拿哑铃。": "Hold a dumbbell in each hand at your sides and stand tall. Take a long step forward with one leg and sink the back knee toward the floor, stopping just before it touches; the front knee points over the toes, the front shin nearly vertical, the trunk upright. Push up through the front foot and bring the back foot forward beside it to stand, then step with the other leg, walking forward step by step. If there isn't room, walk a stretch and turn around. If your knees hurt, take shorter steps or go lighter; if you are unsteady, start without dumbbells.", "两手各拿一只轻哑铃，膝盖微屈，屁股往后推，上身前倾到接近水平，背平，哑铃垂在肩膀下方；肘微屈，把手臂往两侧抬到大约和背齐平，肩胛骨轻轻往中间收，停一下再慢慢放下。上身角度不变，不靠起身甩。腰疼就停；腰撑不住可以趴在上斜凳上做。": "Hold a light dumbbell in each hand, knees soft, push your hips back and lean the trunk forward until it is nearly level, back flat, the dumbbells hanging under your shoulders. With the elbows slightly bent, raise the arms out to the sides until they are about level with your back, gently drawing the shoulder blades together; pause, then lower slowly. Keep the trunk angle the same and don't swing up with your body. Stop if your lower back hurts; if it can't hold the position, lie face down on an incline bench instead.", "两手各提一只重哑铃（或壶铃）垂在身体两侧，站直，肩膀往下沉、往后收，收紧腹部；小步、稳稳地往前走，正常呼吸，不耸肩、不弯腰、身体不左右晃。走完放下时屈髋屈膝，背平地放到地上。握不住或腰疼就放下。": "Pick up a heavy dumbbell (or kettlebell) in each hand, hanging at your sides. Stand tall, shoulders down and back, brace your abs, and walk forward with small, steady steps, breathing normally: no shrugging, no bending over, no swaying side to side. When you finish, hinge at the hips and bend the knees to set them down with a flat back. Put them down if you can't hold on or your lower back hurts.", "两手往两边分开": "Pull the hands apart", "两手稍往两边分开": "Spread the hands slightly", "两脚与髋同宽，杠铃在脚掌中间的正上方，小腿离杠一两厘米；屈髋屈膝弯下去，双手在腿外侧握杠，肩膀在杠铃正上方或稍靠前，背平。吸一口气收紧腹部，把胸口抬起、手臂拉直，先把杠上的松动拉掉；脚往地上蹬，杠铃贴着小腿和大腿往上走，髋和肩一起升，站直时臀部夹紧、不后仰；再屁股往后推、沿原路放回地面，每次都重新绷紧再拉。腰疼就停；背弓着拉不起来就减重，没练过的先练哑铃罗马尼亚硬拉。": "Feet hip-width, the bar over the middle of your feet, shins an inch or so from it. Hinge and bend the knees to reach down and grip the bar just outside your legs, shoulders over or slightly in front of the bar, back flat. Take a breath and brace, lift your chest and straighten your arms to take the slack out of the bar; then push the floor away, the bar sliding up your shins and thighs, hips and shoulders rising together. Stand tall with the glutes squeezed and don't lean back. Then push the hips back and lower it the same way to the floor, bracing again before every rep. Stop if your lower back hurts; if your back rounds, go lighter, and if you are new to it, learn the dumbbell Romanian deadlift first.", "两脚与髋同宽，膝盖微屈，屁股往后推，上身前倾到大约和地面成 30–45°，背平、收紧腹部，杠铃在肩膀下方垂着；把肘往后上方拉，杠铃拉到下肋或上腹，肩胛骨往中间夹，停一下，再慢慢放到手臂伸直。上身角度整组不变，不靠起身甩。拉的时候呼气。腰疼就停；腰背撑不住的先换成单臂哑铃划船。": "Feet hip-width, knees soft, push your hips back and lean the trunk forward to about 30–45° from the floor, back flat and abs braced, the bar hanging under your shoulders. Pull the elbows back and up to bring the bar to your lower ribs or upper belly, squeeze the shoulder blades together, pause, then lower slowly until the arms are straight. Keep the trunk angle the same for the whole set and don't swing up with your body. Breathe out as you pull. Stop if your lower back hurts; if your back can't hold the position, switch to the one-arm dumbbell row.", "两脚踩实": "Feet planted", "举起": "Raise", "从站立开始（从架子上取杠），两脚与髋同宽，双手在腿外侧握杠；膝盖微屈并保持这个角度，屁股往后推、上身前倾，杠铃贴着大腿往下滑，背始终平直；放到大腿后侧有明显拉伸、杠铃在膝盖下方一点就停，再用臀部和大腿后侧发力把髋往前送、站直。下放时吸气、站起时呼气。腰疼或大腿后侧突然刺痛就停；做不到背平就减重，先练哑铃罗马尼亚硬拉。": "Start standing (take the bar from a rack), feet hip-width, hands gripping just outside your legs. Unlock the knees and keep that angle; push your hips back and lean forward, the bar sliding down your thighs with the back flat the whole time. Stop when you feel a clear stretch in the back of your thighs and the bar is just below your knees, then drive the hips forward with your glutes and hamstrings to stand tall. Breathe in on the way down and out on the way up. Stop if your lower back hurts or you feel a sudden sharp pain in the back of the thigh; if you can't keep your back flat, go lighter and learn the dumbbell Romanian deadlift first.", "仰卧在平凳上，眼睛在杠铃正下方，两脚踩实地面；握距比肩略宽，肩胛骨往后往下收紧、上背轻微拱起，屁股贴凳。取杠后把杠铃停在肩膀正上方，吸气，慢慢放到胸口下沿（乳头附近），前臂竖直、上臂和身体约成 45–60°；轻碰胸口不弹，再推回肩膀上方。重量大时一定要有人保护，或者在有安全杆的架子里做。肩前侧疼就停；肩不舒服的先换成哑铃。": "Lie on a flat bench with your eyes under the bar and your feet planted. Grip a little wider than your shoulders, pull the shoulder blades back and down so the upper back arches slightly, and keep your hips on the bench. Unrack the bar and hold it over your shoulders, breathe in, and lower it slowly to the bottom of your chest (around nipple level), forearms vertical, upper arms about 45–60° from your body. Touch the chest lightly without bouncing, then press back up over your shoulders. With heavy weights always have a spotter or use a rack with safety bars. Stop if the front of your shoulder hurts; if your shoulders feel off, switch to dumbbells.", "伸直": "Straighten", "伸直举回头顶": "Straighten back overhead", "依据：几种大力士项目（包括负重行走）对躯干肌肉的要求和常规举重不一样 [R67]（只读到摘要）": "Evidence: several strongman events (including loaded carries) demand different things of the trunk muscles than regular lifting [R67] (abstract only)", "依据：屈膝提踵时，比目鱼肌的活动比直膝时稍多、腓肠肌稍少 [R68]（48 名成人；只读到摘要）": "Evidence: in bent-knee heel raises the soleus works slightly more and the gastrocnemius slightly less than with straight knees [R68] (48 adults; abstract only)", "依据：提踵时小腿肌肉的肌电 [R23]；直膝提踵时腓肠肌参与更多 [R68]（只读到摘要）": "Evidence: calf muscle EMG in heel raises [R23]; the gastrocnemius works more in straight-knee heel raises [R68] (abstract only)", "依据：握距小于肩峰宽度的 1.5 倍、肩胛骨后收时，模型算出的肩关节受力更低 [R87]（10 名力量运动员的模型研究，没有受伤数据；只读到摘要）；肘部角度是常见的教法": "Evidence: with a grip under 1.5 times shoulder (acromion) width and the shoulder blades pulled back, modelled shoulder joint loads were lower [R87] (a modelling study of 10 strength athletes, no injury data; abstract only); the elbow angle is common coaching practice", "依据：水平更高的举重者杠铃离身体更近、竖直行程少约 15% [R86]（40 名特奥会举重运动员的录像分析；没有测脊柱受力）；硬拉和几种变式的肌电对比 [R07]（系统综述）（只读到摘要）": "Evidence: more skilled lifters kept the bar closer to the body, with about 15% less vertical bar travel [R86] (video analysis of 40 Special Olympics powerlifters; spinal loading not measured); EMG comparison of the deadlift and several variants [R07] (systematic review) (abstract only)", "依据：没有找到专门研究俯身反向飞鸟的论文；多练斜方肌中下束、少用上束的思路参考 [R20]（只读到摘要；看的不是这个动作）": "Evidence: no study of the bent-over rear-delt fly itself was found; the idea of training the middle and lower traps more than the upper traps follows [R20] (abstract only; it did not look at this move)", "依据：没有找到专门研究绳索面拉的论文；多练斜方肌中下束、少用上束的思路参考 [R20]（只读到摘要；看的不是这个动作）": "Evidence: no study of the cable face pull itself was found; the idea of training the middle and lower traps more than the upper traps follows [R20] (abstract only; it did not look at this move)", "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法": "Evidence: no study of this move itself was found; this is common gym practice", "依据：没有找到直接研究杠铃划船技术的论文；要领和单臂哑铃划船一样，是常见的教法": "Evidence: no study of barbell row technique itself was found; the points match the one-arm dumbbell row and are common coaching practice", "依据：站姿推举的三角肌肌电在几种推举里最高 [R44]（看的是哑铃和杠铃推举；只读到摘要）": "Evidence: standing presses gave the highest deltoid EMG of several press variants [R44] (dumbbell and barbell presses; abstract only)", "依据：罗马尼亚硬拉和直腿硬拉的肌电对比 [R08]；硬拉变式的肌电综述 [R07]": "Evidence: EMG comparison of the Romanian and stiff-leg deadlifts [R08]; EMG review of deadlift variants [R07]", "依据：髌骨后方的压力在屈膝约 90° 时最高，再蹲深反而下降；在指导下学好技术、循序加重，深蹲并不更伤关节 [R83]（综述）；脚尖朝外 30° 和朝前，膝关节受力没有差别，屈膝越多受力越大 [R88]（10 名有经验的男性）；深蹲的膝关节力学 [R26]（以上只读到摘要）": "Evidence: pressure behind the kneecap peaks at about 90° of knee bend and drops with deeper squatting; with technique learned under guidance and gradual loading, deep squats are no harder on the joints [R83] (review); toes turned out 30° or straight ahead made no difference to knee forces, which rose with knee bend [R88] (10 experienced men); knee biomechanics of the squat [R26] (all abstract only)", "俯身反向飞鸟": "Bent-over rear-delt fly", "健腹轮": "Ab wheel", "像深蹲一样从架子上取杠，杠铃压在后背上方，两脚与髋同宽，可以把前脚掌踩在杠铃片上加大幅度；膝盖伸直但不锁死，脚跟直上直下踮到最高，停一下，再慢慢放到最低。不靠屈膝弹。站不稳就先用哑铃或扶着东西做；跟腱疼就停。": "Take the bar from the rack as for a squat, resting on your upper back, feet hip-width; you can stand with the balls of your feet on a plate for more range. Keep the knees straight but not locked, rise straight up onto your toes as high as you can, pause, then lower slowly all the way down. Don't bounce with your knees. If you are unsteady, start with dumbbells or hold on to something; stop if your Achilles tendon hurts.", "农夫行走": "Farmer's carry", "到一条线就停": "Stop when you're in line", "前脚蹬起": "Push up through the front foot", "卷下去": "Curl down", "卷到最高": "Curl up as high as you can", "卷起": "Curl", "压下": "Press down", "压到手臂伸直": "Press until the arms are straight", "双手交叉在胸前": "Arms crossed on the chest", "双手划弧线合拢": "Sweep the hands together in an arc", "双手撑在双杠上，手臂伸直，肩膀往下沉、远离耳朵，膝盖弯曲、脚在身后；上身稍往前倾，屈肘慢慢下放，肘往后，下到上臂大约和地面平行（肩膀不比肘低太多）就停，再撑起到手臂伸直。下放吸气、撑起呼气。肩前侧疼就停；撑不起来的先用弹力带辅助或做俯卧撑，肩不稳的先别做。": "Support yourself on the parallel bars with straight arms, shoulders pushed down away from your ears, knees bent and feet behind you. Lean the trunk forward a little and bend the elbows to lower slowly, elbows going back, until your upper arms are about level with the floor (shoulders not much below the elbows), then press back up to straight arms. Breathe in on the way down and out on the way up. Stop if the front of your shoulder hurts; if you can't press up yet, use a band for help or do push-ups, and skip this move if your shoulders are unstable.", "双杠臂屈伸": "Parallel-bar dip", "反握弯举": "Reverse curl", "发力": "Drive", "只弯肘": "Bend only at the elbows", "只滚到能控制的距离": "Roll only as far as you can control", "合拢": "Bring together", "后脚收到前脚旁": "Bring the back foot beside the front", "后脚跟跟着转": "Back heel turns with you", "后膝快碰地": "Back knee almost touches", "后臂有拉伸感": "Stretch in the back of the arm", "向两侧抬起": "Raise out to the sides", "向前迈一大步": "Take a long step forward", "吸气，收紧腹部": "Breathe in, brace", "呼气，停一下": "Breathe out, pause", "哑铃侧平举": "Dumbbell lateral raise", "哑铃弯举": "Dumbbell curl", "哑铃行进弓步": "Dumbbell walking lunge", "哑铃过头臂屈伸": "Dumbbell overhead triceps extension", "坐在凳上，两脚踩住踏板，膝盖微屈，双手握住把手，背挺直；把肘贴着身体往后拉，把手拉到肚脐上方，肩胛骨往中间夹，停一下，再慢慢伸回到手臂伸直、肩胛骨被往前带。上身只在开始时稍往前、拉的时候回到直立，不前后摆着借力。拉的时候呼气。腰疼就停。": "Sit on the seat with your feet on the footplate, knees slightly bent, hands on the handle, back straight. Pull the elbows back along your body to bring the handle to just above your navel, squeezing the shoulder blades together; pause, then reach back slowly until the arms are straight and the shoulder blades are drawn forward. The trunk leans forward a little only at the start and comes upright as you pull; don't rock back and forth for momentum. Breathe out as you pull. Stop if your lower back hurts.", "坐在凳子上，大腿水平，前脚掌踩在一块杠铃片或木块上，脚跟悬空；两只哑铃（或一个杠铃片）放在膝盖上，用手扶稳。先让脚跟慢慢放到最低，小腿有拉伸感，再把脚跟抬到最高，停一下，再慢慢放下。膝盖一直弯着，这样练的主要是比目鱼肌。跟腱疼就停。": "Sit on a bench with your thighs level and the balls of your feet on a plate or block, heels hanging off. Rest two dumbbells (or a plate) on your knees and steady them with your hands. First let the heels sink slowly as low as they go until you feel a stretch in the calves, then raise the heels as high as you can, pause, and lower slowly. The knees stay bent throughout, which mainly works the soleus. Stop if your Achilles tendon hurts.", "坐在凳子上，身体前倾，两前臂放在大腿上、手腕伸出膝盖外，掌心朝上，每只手握一只轻哑铃；前臂贴住大腿不动，先让哑铃慢慢垂到手腕往下弯，再只用手腕把哑铃往上卷到最高，停一下，再慢慢放下。手腕或前臂疼就停。": "Sit on a bench leaning forward, forearms resting on your thighs with the wrists past your knees, palms up, a light dumbbell in each hand. Keep the forearms on your thighs; first let the dumbbells sink slowly so the wrists bend down, then curl them up as high as you can with the wrists alone, pause, and lower slowly. Stop if your wrists or forearms hurt.", "坐好，大腿卡在护垫下，双手比肩宽握住横杆；上身稍往后仰一点，胸口抬起。先把肩膀往下沉，再把肘往下、往后拉，横杆拉到锁骨或上胸，停一下，再慢慢放回到手臂伸直。上身角度不变，不靠后仰把杆拽下来；拉的时候呼气。肩膀疼就停；横杆不要拉到脖子后面。": "Sit with your thighs locked under the pad and grip the bar wider than your shoulders. Lean back slightly and lift your chest. First draw your shoulders down, then pull the elbows down and back to bring the bar to your collarbone or upper chest; pause, then let it rise slowly until your arms are straight. Keep the trunk angle the same; don't lean back to drag the bar down. Breathe out as you pull. Stop if your shoulders hurt, and never pull the bar behind your neck.", "坐姿提踵": "Seated calf raise", "坐姿绳索划船": "Seated cable row", "大腿后侧拉伸": "Stretch in the back of the thighs", "头从手臂中间穿过": "Head comes through between the arms", "头稍往后让开": "Move the head back slightly", "夹一下胸": "Squeeze the chest", "小步稳稳地走": "Small, steady steps", "小腿有拉伸感": "Stretch in the calves", "小腿竖直": "Shins vertical", "屁股往后坐": "Sit the hips back", "屁股往后推": "Push the hips back", "屁股贴凳": "Hips on the bench", "屈髋慢慢下放": "Hinge and lower slowly", "山羊挺身": "45° back extension", "底部": "Bottom", "弯举": "Curl", "慢慢下放": "Lower slowly", "慢慢伸回": "Reach back slowly", "慢慢回": "Return slowly", "慢慢回到胸前": "Return slowly to the chest", "慢慢展开": "Uncurl slowly", "慢慢往前滚": "Roll forward slowly", "慢慢打开": "Open slowly", "慢慢放到上胸两侧": "Lower slowly beside the upper chest", "慢慢放到伸直": "Lower slowly to straight arms", "慢慢放到手臂伸直": "Lower slowly until the arms are straight", "慢慢放到最低": "Lower slowly all the way", "慢慢放到脑后": "Lower slowly behind the head", "慢慢放回肩前": "Lower slowly to the shoulders", "慢慢滚出": "Roll out slowly", "慢慢起来": "Come up slowly", "手停在下胸前": "Hands stop in front of the lower chest", "手只是扶着绳子": "Hands only hold the rope", "手扶稳哑铃": "Hands steady the dumbbells", "手臂只是挂着": "Arms just hang", "手臂基本伸直": "Arms nearly straight", "手臂往两侧抬": "Raise the arms out to the sides", "把两边的滑轮调到比肩高，两手各握一个把手，站在中间、一只脚稍往前，上身微微前倾；手臂张开，肘微屈并保持这个角度。像抱一棵大树一样，把两只手从两边划弧线合到下胸前方，夹一下胸，再慢慢打开到胸口有拉伸感。整组只动肩关节，肘的弯度不变，不是推出去。肩前侧疼就停；打开时别拉过肩膀后面太多。": "Set both pulleys above shoulder height and take a handle in each hand. Stand in the middle with one foot slightly forward, leaning the trunk forward a little; open your arms with the elbows slightly bent and keep that angle. As if hugging a big tree, sweep both hands in an arc to meet in front of your lower chest, squeeze the chest, then open slowly until you feel a stretch across the chest. Only the shoulders move for the whole set, the elbow bend doesn't change; it is not a press. Stop if the front of your shoulder hurts, and don't let the arms go far behind your shoulders when opening.", "把凳子调到大约 30°，坐好后背和头靠在凳上，两脚踩实地面；两手各拿一只哑铃放在上胸两侧，前臂竖直，肘在手腕下方、和身体约成 45–60°。肩胛骨往后往下收，呼气把哑铃推到肩膀正上方，不要互相撞，再用 2 秒慢慢放回上胸两侧。凳子角度太高会变成推肩。肩前侧疼就停；肩有旧伤的先用更轻的重量或改平板。": "Set the bench to about 30° and sit with your back and head against it, feet planted. Hold a dumbbell beside each side of your upper chest, forearms vertical, elbows under the wrists and about 45–60° from your body. Pull the shoulder blades back and down, breathe out and press the dumbbells up over your shoulders without knocking them together, then take 2 seconds to lower them back beside the upper chest. A bench set too steep turns it into a shoulder press. Stop if the front of your shoulder hurts; with an old shoulder injury go lighter or use a flat bench.", "把滑轮调到比头稍高，装上绳索，双手掌心相对握住两端，后退一步站稳；把绳子拉向脸，同时把两手往两边分开，肘抬高、比手腕略低或齐平，停一下感觉肩胛骨往中间夹，再慢慢伸回。用轻重量、慢慢做，不耸肩、不后仰。肩膀疼就停。": "Set the pulley a little above head height with a rope attachment, hold the two ends with palms facing each other, and step back to stand steady. Pull the rope toward your face while pulling your hands apart, elbows high, level with or a little below the wrists; pause and feel the shoulder blades squeeze together, then reach back slowly. Use a light weight and move slowly, no shrugging and no leaning back. Stop if your shoulders hurt.", "把滑轮调到高处，侧对器械站好，两脚比肩宽，双手握住把手举在靠近器械一侧的肩上方；手臂基本伸直，由髋和躯干带动转身，把把手斜着拉到对侧膝盖外侧，后脚脚跟跟着转，停一下，再控制着回到高处。不是只用手臂拉。做完一侧换另一侧。腰疼就停。": "Set the pulley high and stand side-on to the machine, feet wider than your shoulders, both hands on the handle above the shoulder nearer the machine. With the arms nearly straight, let your hips and trunk turn you as you pull the handle diagonally down to the outside of the opposite knee, the back heel turning with you; pause, then return under control to the top. Don't pull with the arms alone. Finish one side, then switch. Stop if your lower back hurts.", "抬到和肩差不多高": "Raise to about shoulder height", "抬到和背齐平": "Raise to level with the back", "拉下": "Pull down", "拉到上胸": "Pull to the upper chest", "拉到下肋": "Pull to the lower ribs", "拉到肚脐上方": "Pull to just above the navel", "拉到脸前": "Pull to the face", "拉向腹部": "Pull to the belly", "掌心朝上": "Palms up", "掌心朝下弯起": "Curl with palms down", "掌心相对弯起": "Curl with palms facing in", "控制着回到高处": "Return to the top under control", "推到肩膀正上方": "Press up over the shoulders", "推回肩膀上方": "Press back up over the shoulders", "握紧哑铃": "Grip the dumbbells hard", "撑起": "Press up", "撑起到手臂伸直": "Press up to straight arms", "收紧腹部": "Brace your abs", "收紧腹部，夹臀": "Brace, squeeze the glutes", "收紧腹部，腰不塌": "Brace, don't let the back sag", "放到胸口下沿": "Lower to the bottom of the chest", "斜着拉到对侧膝外": "Pull diagonally past the opposite knee", "杠在脚掌中间上方": "Bar over mid-foot", "杠铃划船": "Barbell row", "杠铃卧推": "Barbell bench press", "杠铃压在后背": "Bar on the upper back", "杠铃在头顶正上方": "Bar right over the head", "杠铃在肩膀正上方": "Bar right over the shoulders", "杠铃在脚掌中间上方": "Bar over the middle of the feet", "杠铃弯举": "Barbell curl", "杠铃放在深蹲架上，高度在胸口附近；钻到杠下，杠铃压在后背上方（斜方肌上），双手握紧，起杠后退两三步，两脚比肩略宽、脚尖稍朝外。吸一大口气、收紧腹部，屁股往后、膝盖朝脚尖方向一起弯，杠铃始终在脚掌中间的正上方；蹲到大腿接近水平或能保持背平的深度，脚跟踩实，再发力站起，站稳后换气。一定要设好安全杆，高度在最低点杠铃下方一点。腰疼、膝盖疼就停；没练过的先把高脚杯深蹲练熟。": "Set the bar in a squat rack at about chest height. Step under it so it rests on your upper back (on the traps), grip it firmly, lift it off and walk back two or three steps, feet a little wider than your shoulders and toes turned slightly out. Take a big breath and brace, then sit the hips back while the knees bend in the direction of the toes, keeping the bar over the middle of your feet the whole time. Go down until your thighs are about level, or as deep as you can keep your back flat, heels planted, then drive up and breathe again once you are standing. Always set the safety bars just below the bar's lowest point. Stop if your lower back or knees hurt; if you are new to it, master the goblet squat first.", "杠铃深蹲": "Barbell back squat", "杠铃直直往上": "Press the bar straight up", "杠铃站姿推举": "Standing barbell overhead press", "杠铃站姿提踵": "Standing barbell calf raise", "杠铃罗马尼亚硬拉": "Barbell Romanian deadlift", "杠铃臀推": "Barbell hip thrust", "杠铃贴着大腿滑": "Bar slides down the thighs", "杠铃贴着腿走": "Bar stays against the legs", "杠铃走直线": "Bar moves in a straight line", "沿原路放回": "Lower it the same way", "用腹部拉回来": "Pull back with the abs", "硬拉": "Deadlift", "站位": "Set up", "站直不后仰": "Stand tall, don't lean back", "站直或坐在有靠背的凳上，双手托住一只哑铃的一端，举到头顶正上方；上臂贴近耳朵、肘朝前上方，只弯肘把哑铃慢慢放到脑后，后臂（三头肌）有拉伸感就停，再伸直手臂把哑铃举回头顶。收紧腹部，腰不后仰，肘不往两边张。肘或肩疼就停；肩举不过头的先换成绳索下压。": "Stand, or sit on a bench with a backrest, and hold one end of a dumbbell in both hands straight over your head. Keep the upper arms by your ears with the elbows pointing forward and up, and bend only at the elbows to lower the dumbbell slowly behind your head until you feel a stretch in the back of the arms (the triceps), then straighten your arms to raise it back overhead. Brace your abs, don't arch your lower back, and don't let the elbows flare. Stop if your elbows or shoulders hurt; if you can't raise your arms fully overhead, do cable pushdowns instead.", "站直，两手各拿一只哑铃垂在身体两侧，掌心朝前；上臂贴住身体，只弯肘把哑铃弯到肩前，停一下，再用 2 秒慢慢放到手臂伸直。肘不要往前跑，身体不晃。也可以左右交替。弯起时呼气。肘内侧疼就停。": "Stand tall with a dumbbell in each hand at your sides, palms facing forward. Keep the upper arms against your body and bend only at the elbows to curl the dumbbells up to your shoulders; pause, then take 2 seconds to lower until the arms are straight. Don't let the elbows drift forward or the body sway. You can also alternate arms. Breathe out as you curl. Stop if the inside of your elbow hurts.", "站直，两手各拿一只哑铃垂在身体两侧，掌心相对（像握锤子）；上臂贴住身体，只弯肘把哑铃弯到肩前，掌心一直相对，停一下，再慢慢放下。身体不前后晃。弯起时呼气。肘或前臂疼就停。": "Stand tall with a dumbbell in each hand at your sides, palms facing each other (like holding a hammer). Keep the upper arms against your body and bend only at the elbows to curl the dumbbells up to your shoulders, palms still facing each other; pause, then lower slowly. Don't sway back and forth. Breathe out as you curl. Stop if your elbows or forearms hurt.", "站直，两手各拿一只轻哑铃垂在身体两侧，上身稍往前倾，肘微屈；把手臂往两侧抬到和肩膀差不多高，肘略高于手，停一下，再用 2 秒慢慢放下。用能控制的轻重量，不耸肩、不甩身体。肩膀疼就停，或者只举到不疼的高度。": "Stand tall with a light dumbbell in each hand at your sides, the trunk leaning forward a little and the elbows slightly bent. Raise the arms out to the sides to about shoulder height, elbows a little higher than the hands; pause, then take 2 seconds to lower. Use a light weight you can control, no shrugging, no swinging. Stop if your shoulders hurt, or raise only as high as is pain-free.", "站直，两脚与髋同宽，掌心朝前、与肩同宽握住杠铃，垂在大腿前；上臂贴住身体两侧不动，只弯肘把杠铃弯到胸前，停一下，再用 2 秒慢慢放到手臂伸直。身体不前后晃，不靠甩腰。弯起时呼气。手腕或肘内侧疼就停，可以改用曲杆或哑铃。": "Stand tall, feet hip-width, holding the bar shoulder-width with palms facing forward, hanging in front of your thighs. Keep the upper arms still against your sides and bend only at the elbows to curl the bar up to your chest; pause, then take 2 seconds to lower until the arms are straight. Don't sway or swing with your back. Breathe out as you curl. Stop if your wrists or the inside of your elbows hurt; an EZ bar or dumbbells may feel better.", "站直，两脚与髋同宽，杠铃从架子上取下放在锁骨和肩前，握距比肩略宽，手腕在肘的正上方或稍靠前。吸气收紧腹部、夹臀，头稍往后让开，把杠铃直直往上推，过了额头就把头从手臂中间送回来，在头顶正上方锁定，杠铃、肩、髋、脚掌中间在一条竖线上；再慢慢放回肩前。腰往后仰说明太重了。腰疼或肩疼就停；肩举不过头的先别做。": "Stand tall, feet hip-width, with the bar taken from the rack and resting on your collarbones and front shoulders, grip a little wider than the shoulders, wrists over or slightly in front of the elbows. Breathe in, brace your abs and squeeze the glutes, move your head back slightly and press the bar straight up; once it passes your forehead, bring your head through between your arms and lock out directly overhead, with the bar, shoulders, hips and mid-foot on one vertical line. Then lower slowly back to your shoulders. Leaning back means it's too heavy. Stop if your lower back or shoulders hurt; if you can't raise your arms fully overhead, skip this move for now.", "站直，掌心朝下、与肩同宽握住杠铃（或曲杆），垂在大腿前；上臂贴住身体，手腕保持平直，只弯肘把杠铃弯到胸前，停一下再慢慢放下。重量比正握弯举轻得多。手腕不要往下垂，肘不往前跑。手腕或肘外侧疼就停。": "Stand tall, holding the bar (or an EZ bar) shoulder-width with palms facing down, hanging in front of your thighs. Keep the upper arms against your body and the wrists straight, and bend only at the elbows to curl the bar up to your chest; pause, then lower slowly. Use much less weight than a regular curl. Don't let the wrists droop or the elbows drift forward. Stop if your wrists or the outside of your elbows hurt.", "站直，正常呼吸": "Stand tall, breathe normally", "站直，臀部夹紧": "Stand tall, glutes squeezed", "绳索下压": "Cable triceps pushdown", "绳索伐木": "Cable wood chop", "绳索卷腹": "Kneeling cable crunch", "绳索夹胸": "Cable fly", "绳索面拉": "Cable face pull", "绳索髋屈伸": "Cable pull-through", "绷紧": "Brace", "肋骨往骨盆卷": "Curl the ribs toward the pelvis", "肘不动": "Elbows still", "肘不往两边张": "Elbows don't flare", "肘不往前跑": "Elbows don't drift forward", "肘固定在身体两侧": "Elbows pinned at your sides", "肘在杠铃下方稍前": "Elbows under and slightly ahead of the bar", "肘往下往后拉": "Pull the elbows down and back", "肘往后": "Elbows back", "肘往后上方拉": "Pull the elbows back and up", "肘微屈": "Elbows slightly bent", "肘微屈，角度不变": "Elbows slightly bent, angle fixed", "肘抬高": "Elbows high", "肘略高于手": "Elbows a little above the hands", "肘约 45–60°": "Elbows about 45–60°", "肘贴着身体往后拉": "Pull the elbows back along your body", "肩在杠铃正上方": "Shoulders over the bar", "肩胛骨往中间夹": "Squeeze the shoulder blades together", "肩胛骨轻轻收": "Shoulder blades draw in gently", "肩膀不往下压": "Don't push down with the shoulders", "肩髋膝一条线": "Shoulders, hips and knees in line", "肱桡肌": "Brachioradialis", "背对低滑轮站好，绳索从两腿之间穿过，双手握住两端，往前走两步让绳子绷紧，两脚比肩略宽；膝盖微屈，屁股往后推、上身前倾，手臂放松跟着被拉到两腿之间，背平；再用臀部发力把髋往前送、站直，臀部夹紧，不后仰。手臂只是挂着，不用手拉。腰疼就停。": "Stand with your back to a low pulley, the rope running between your legs, holding both ends; walk forward two steps to tension the cable, feet a little wider than your shoulders. With the knees soft, push your hips back and lean forward, letting the relaxed arms be drawn back between your legs, back flat. Then drive the hips forward with your glutes to stand tall, glutes squeezed, without leaning back. The arms just hang; don't pull with them. Stop if your lower back hurts.", "背平": "Back flat", "背平，收紧腹部": "Back flat, abs braced", "背挺直": "Back straight", "背靠一张稳的凳子坐在地上，凳子边缘顶在肩胛骨下方，杠铃（套上护垫）放在髋部折痕上，双手扶住；两脚踩地、比髋略宽，顶到最高时小腿竖直。收紧腹部、下巴微收，用脚跟把髋往上顶到肩、髋、膝成一条线，臀部夹紧停一下，再慢慢放下。最高点不要靠腰往上拱。腰疼就停；没练过的先做单腿臀桥或徒手臀推。": "Sit on the floor with your back against a sturdy bench, its edge just below your shoulder blades, and the bar (with a pad) across the crease of your hips, hands steadying it. Feet flat, a little wider than the hips, placed so the shins are vertical at the top. Brace your abs and tuck your chin slightly, then drive through your heels to raise the hips until shoulders, hips and knees are in line; squeeze the glutes and pause, then lower slowly. Don't arch your lower back to get higher at the top. Stop if your lower back hurts; if you are new to it, start with single-leg glute bridges or bodyweight hip thrusts.", "胸口抬起，拉直手臂": "Chest up, arms straight", "胸口有拉伸感就停": "Stop when you feel a chest stretch", "脚在身后": "Feet behind you", "脚往地上蹬": "Push the floor away", "脚跟往下踩": "Drive down through the heels", "脚跟抬到最高": "Heels as high as they go", "脚跟踩实站起": "Heels planted, stand up", "腕弯举": "Wrist curl", "腰不后仰": "Don't arch the low back", "膝盖伸直": "Knees straight", "膝盖微屈，角度不变": "Knees soft, angle fixed", "膝盖朝脚尖方向": "Knees follow the toes", "臀发力，髋往前送": "Glutes drive the hips forward", "臀和背发力抬起": "Glutes and back lift you", "臀部发力往前送": "Drive the hips forward with the glutes", "调好 45° 山羊挺身凳，护垫在髋骨下方（不顶住肚子），脚跟卡在滚轴下；双手交叉放在胸前，从头到脚成一条直线开始，屈髋慢慢往下放到上身接近竖直，再用臀部和背部把上身抬回到和腿成一条线就停。顶端不往后拱腰。腰疼就停；刚开始只做小幅度，熟练后再抱杠铃片加重。": "Set the 45° back-extension bench so the pad sits below your hip bones (not pressing into your belly), heels hooked under the rollers. Cross your arms on your chest and start with your body in one line from head to feet. Hinge at the hips to lower slowly until the trunk is nearly vertical, then use your glutes and back to raise it until it is in line with your legs, and stop there. Don't arch back past the line at the top. Stop if your lower back hurts; start with a small range and add a plate held to the chest only once you are comfortable.", "跪在软垫上，双手握住健腹轮放在肩膀正下方；收紧腹部、臀部夹紧，让骨盆微微后倾，慢慢把轮子往前滚，身体跟着放长，只滚到还能保持腰不塌的距离，停一下，再用腹部把轮子拉回来。刚开始只滚一小段，或者对着墙滚。腰往下塌或腰疼就停；没练过的先练死虫式和平板支撑。": "Kneel on a soft mat holding the ab wheel directly under your shoulders. Brace your abs and squeeze your glutes so the pelvis tilts back slightly, then roll the wheel forward slowly, your body lengthening with it, only as far as you can keep your lower back from sagging; pause, then pull the wheel back with your abs. At first roll out only a little, or roll toward a wall. Stop if your lower back sags or hurts; if you are new to it, practise dead bugs and planks first.", "蹬起，后脚跟上": "Push up, bring the back foot through", "身体不甩": "Don't swing the body", "轮子回到肩下": "Wheel back under the shoulders", "轻碰胸口，不弹": "Touch the chest lightly, no bounce", "迈步下蹲": "Step and sink", "锁定": "Lock out", "锤式弯举": "Hammer curl", "面对高滑轮站好，装上绳索，双手掌心相对握住；上身稍往前倾，上臂贴住身体两侧、肘固定不动，从胸前把绳子往下压到手臂伸直，最低点把两只手稍往两边分开，停一下，再慢慢回到前臂接近水平。只动肘关节，肩膀不往下压。肘疼就停。": "Stand facing a high pulley with a rope attachment, holding it with palms facing each other. Lean the trunk forward a little, upper arms against your sides and elbows fixed, and press the rope down from your chest until your arms are straight, spreading your hands slightly apart at the bottom; pause, then return slowly until the forearms are nearly level. Only the elbows move; don't push down with your shoulders. Stop if your elbows hurt.", "面对高滑轮跪下，双手握住绳索两端放在头两侧；髋固定在膝盖正上方不动，呼气，用腹部把肋骨往骨盆方向卷，背弓成圆弧、头跟着往下，停一下，再慢慢展开回到上身直立。是脊柱卷起来，不是屁股往后坐、用髋弯腰；手只是扶着绳子，不用手拉。腰疼就停。": "Kneel facing a high pulley, holding the two ends of a rope beside your head. Keep the hips fixed over the knees, breathe out, and use your abs to curl the ribs toward the pelvis, the back rounding and the head following down; pause, then uncurl slowly back to an upright trunk. The spine curls; you don't sit the hips back and bend at the hips. The hands just hold the rope; don't pull with them. Stop if your lower back hurts.", "髋和躯干带动转身": "Hips and trunk turn you", "髋固定不动": "Hips stay put", "髋在膝盖正上方": "Hips over the knees", "髋往上顶": "Drive the hips up", "髋往前送": "Drive the hips forward", "高位下拉": "Lat pulldown", "胸": "Chest", "铁馆·推": "Iron gym · push", "背": "Back", "铁馆·拉": "Iron gym · pull", "肩": "Shoulders", "铁馆·肩": "Iron gym · shoulders", "臂": "Arms", "铁馆·臂": "Iron gym · arms", "股四与臀": "Quads and glutes", "铁馆·腿": "Iron gym · legs", "后链": "Posterior chain", "铁馆·髋铰链": "Iron gym · hinge", "铁馆·核心": "Iron gym · core", "小腿与前臂": "Calves and forearms", "铁馆·小腿前臂": "Iron gym · calves, forearms", "铁馆四周": "Four weeks in the iron gym", "先在下面挑一种分化排进一周，再按这四周走：前三周慢慢加，第 4 周减量。这是实践安排，不是研究里的方案。": "Pick a split below to fill your week, then follow these four weeks: build for three, ease off in the fourth. A practical schedule, not a protocol from a study.", "按挑好的分化练，每组停在还能再做 3 次的地方。杠铃动作用能轻松做够次数的重量，先把动作做对；头一周酸痛很正常。": "Train your chosen split and end each set with about 3 reps left. Use barbell weights you can move easily and get the form right first; soreness in the first week is normal.", "加组": "More sets", "每节课前两个动作各多做 1 组（做完按 ↺ 重做这一组），其余照旧；每组还剩 2 次左右就停。": "Add one set to the first two moves of each session (press ↺ to redo the set), the rest as before; stop each set with about 2 reps left.", "加重": "More weight", "上周做够次数还剩 2 次以上的动作，这周加一点重量：哑铃加一档，杠铃每边加 1.25–2.5 kg；每组还剩 1–2 次就停。": "Where you finished last week's reps with 2 or more to spare, add a little weight: one dumbbell step, or 1.25–2.5 kg a side on the bar; stop each set with 1–2 reps left.", "每节课只做一半组数（做完就按 → 跳过），重量不变，每组还剩 3 次以上。下一轮从第 2 周的组数开始，重量用第 3 周的。": "Do half the sets in each session (press → to skip the rest) at the same weights, with 3 or more reps left. Start the next round at week 2's sets with week 3's weights.", "第 1 天": "Day 1", "第 2 天": "Day 2", "第 3 天": "Day 3", "上下肢四练": "Upper/lower, 4 days", "上肢 1": "Upper 1", "下肢 1": "Lower 1", "上肢 2": "Upper 2", "下肢 2": "Lower 2", "推拉腿": "Push, pull, legs", "推": "Push", "拉": "Pull", "腿": "Legs", "骑行赛季保持": "Cycling season upkeep", "比赛季里一周 1–2 节，放在轻松骑之后或休息日，比赛前两天不练；每个动作只做 2 组，重量不减，保住力量就够。研究没有给出赛季里该练多少，这是实践安排；表里按整节课算，赛季里减半。": "In race season, 1–2 sessions a week after an easy ride or on a rest day, none in the two days before a race; 2 sets per move at the same weights is enough to keep strength. No study gives an in-season dose, so this is a practical choice; the table counts whole sessions, so halve it in season.", "一周三练": "Three days a week", "一周 3 天、隔天练，每天两节、50 分钟左右，6 个肌群各练一次；核心、小腿和前臂想练就加在第 3 天后面。": "Three days a week, a day apart, two sessions of about 50 minutes a day, so six groups get one session each; add core, calves and forearms after day 3 if you want them.", "一周 4 天，上肢、下肢轮着来，每天两节、45 分钟左右，8 个肌群各练一次；连练两天就歇一天。": "Four days a week, alternating upper and lower body, two sessions of about 45 minutes a day, so all eight groups get one session each; rest a day after two days in a row.", "推、拉、腿各一天，每天两节、50 分钟左右。练满一个四周计划、恢复得过来，再考虑一周转两轮（6 天，组数翻倍）。": "A push, a pull and a legs day, two sessions of about 50 minutes each. Once you have finished a four-week plan and recover well, you can go round twice in 6 days, doubling the sets.", "✕ 只做半程": "✕ Half rep", "✕ 挺腰后仰": "✕ Back arches", "✕ 重心偏向一只手": "✕ Weight on one hand", "✕ 脚踩得太远": "✕ Feet too far out", "✕ 直腿硬落地": "✕ Stiff-legged landing", "✕ 手臂没摆": "✕ No arm swing", "✕ 前脚跟离地": "✕ Front heel lifts", "✕ 倒得太快、砸到地上": "✕ Drops too fast, hits the floor", "✕ 塌腰挺肚子": "✕ Back arches, belly pushes out", "背面": "Back", "从背面看": "BACK", "自由视角": "FREE VIEW", "视角": "Viewing angle", "复位": "Reset", "复位，回到默认角度": "Reset to the default view", "双视角": "Two views", "左右拖动换角度": "Drag sideways to turn", "上雪之前": "Before the first run", "雪场·热身": "Snow · warm-up", "运动后拉伸": "Stretching after sport", "通用·拉伸": "General · stretching", "高抬腿踏步": "High-knee march", "手臂画圈": "Arm circles", "站姿转体": "Stance rotation", "前后摆腿": "Leg swings", "提膝开髋": "Knee lift and open", "下蹲举手": "Squat to reach", "左右移重心": "Weight shift", "踮脚勾脚": "Toe and heel rocks", "小跳软着陆": "Soft hops", "握拳转手腕": "Wrist circles", "小腿拉伸": "Calf stretch", "大腿前侧拉伸": "Quad stretch", "半跪髋前侧拉伸": "Kneeling hip flexor stretch", "仰卧四字拉伸": "Figure-four stretch", "坐姿蝴蝶式": "Seated butterfly", "婴儿式": "Child's pose", "仰卧扭转": "Lying twist", "背后扣手扩胸": "Chest opener", "合掌压腕": "Prayer stretch", "手背对压": "Reverse prayer stretch", "右腿在后": "Right leg back", "左腿在后": "Left leg back", "右膝跪地": "Right knee down", "左膝跪地": "Left knee down", "右脚搭上来": "Right foot on top", "左脚搭上来": "Left foot on top", "膝盖倒向右边": "Knees to the right", "膝盖倒向左边": "Knees to the left", "转向板头": "Toward the nose", "转向板尾": "Toward the tail", "移向前脚": "Onto the front foot", "移向后脚": "Onto the rear foot", "往上抬": "Up", "往下落": "Down", "转过去": "Turn", "转回中间": "Back to the middle", "往前摆": "Swing forward", "往后摆": "Swing back", "提膝": "Knee up", "向外打开": "Open out", "收回放下": "Back and down", "站起举手": "Stand and reach", "移过去": "Shift over", "踮起脚跟": "Heels up", "屈膝": "Bend", "轻轻跳起": "Small hop", "软着陆": "Soft landing", "膝盖抬到髋的高度": "Knees to hip height", "上身站直": "Stand tall", "手臂跟着摆": "Arms swing along", "脚轻轻落地": "Put the feet down softly", "✕ 上身往后仰": "✕ Leaning back", "手臂伸直画大圈": "Long arms, big circles", "腰不往前挺": "Don't arch the low back", "肩膀放松不耸": "Shoulders relaxed, not shrugged", "✕ 弯着肘画小圈": "✕ Bent elbows, tiny circles", "膝盖不跟着转": "Knees don't turn along", "肩膀带着手臂转": "The shoulders carry the arms", "髋朝前不动": "Hips stay facing ahead", "✕ 髋和膝盖一起转": "✕ Hips and knees turn too", "支撑腿膝盖微屈": "Standing knee soft", "由小到大往前摆": "Swing forward, small to big", "上身不跟着晃": "Trunk stays still", "✕ 上身跟着前后晃": "✕ Trunk swings along", "骨盆朝正前方": "Pelvis faces forward", "膝盖抬高再打开": "Knee up, then open", "支撑腿站稳": "Steady standing leg", "✕ 上身往另一边歪": "✕ Leaning to the other side", "臀部往后往下坐": "Sit back and down", "脚踩地站起来": "Push the floor, stand up", "从中间慢慢经过": "Slowly through the middle", "上身不歪": "Trunk stays upright", "这条腿用力": "This leg works", "髋平着移过去": "Slide the hips across, level", "✕ 只歪上身，髋没过去": "✕ Only the trunk leans, hips stay", "脚跟离地，像前刃": "Heels up, like the toe edge", "脚尖勾起，像后刃": "Toes up, like the heel edge", "髋往后坐": "Sit the hips back", "手帮忙平衡": "Hands help you balance", "✕ 膝盖伸直，只弯腰": "✕ Straight knees, bending at the waist", "跳几厘米就够": "A few centimetres is enough", "弯膝接住，声音要轻": "Bend to catch it, land quietly", "✕ 直着腿砸下来": "✕ Landing on stiff legs", "只有手腕在转": "Only the wrists move", "手肘贴着身体": "Elbows by your sides", "肩膀放松": "Shoulders relaxed", "✕ 手肘离开身体，整条手臂在晃": "✕ Elbows away, whole arm waving", "小腿肚有拉紧感": "Stretch in the calf", "后脚跟踩实": "Back heel down", "后腿伸直": "Back leg straight", "前腿弯着": "Front leg bent", "✕ 后脚跟抬起来": "✕ Back heel lifts", "大腿前面有拉紧感": "Stretch in the front of the thigh", "脚跟往臀部带": "Heel toward the seat", "膝盖朝正下方": "Knee points straight down", "站直，别挺腰": "Stand tall, no arching", "✕ 膝盖往外跑": "✕ Knee drifts out", "大腿后面有拉紧感": "Stretch in the back of the thigh", "前腿膝盖伸直": "Front knee straight", "背拉长不弓": "Long back, no rounding", "臀部往后推": "Push the hips back", "✕ 膝盖弯了，弓背往下够": "✕ Knee bent, back rounded to reach down", "髋前面有拉紧感": "Stretch in the front of the hip", "夹紧这侧臀部": "Squeeze this glute", "膝盖下面垫软": "Pad under the knee", "✕ 腰往前挺，髋没往前送": "✕ Back arches, hips stay behind", "臀部有拉紧感": "Stretch in the glute", "抱着大腿往胸口拉": "Draw the thigh to the chest", "头和肩放在地上": "Head and shoulders down", "膝盖向外打开": "Knee opens out", "✕ 抬起头和肩去够": "✕ Head and shoulders lift to reach", "大腿内侧有拉紧感": "Stretch in the inner thighs", "背拉长坐直": "Sit tall, long back", "膝盖自然打开，不去压": "Knees fall open, no pressing", "脚底相对": "Soles together", "✕ 弓背低头": "✕ Rounded back, head down", "背两侧拉长": "Long sides of the back", "两手往前伸远": "Reach far ahead", "臀部坐回脚跟": "Seat back on the heels", "额头放到地上": "Forehead on the floor", "✕ 臀部抬离脚跟": "✕ Seat lifts off the heels", "腰侧被拉长": "Side of the waist gets long", "这边肩膀贴地": "This shoulder stays down", "两膝并拢倒下去": "Knees together, let them drop", "慢慢呼吸": "Breathe slowly", "✕ 肩膀翘离地面": "✕ Shoulder lifts off the floor", "胸口有拉紧感": "Stretch across the chest", "手往后抬离身体": "Lift the hands away behind you", "肩膀往后往下放": "Shoulders back and down", "不挺腰": "No arching", "✕ 挺腰，肚子往前顶": "✕ Arching, belly pushed forward", "小臂内侧有拉紧感": "Stretch on the inside of the forearm", "掌根贴住": "Heels of the hands together", "手肘抬平": "Elbows level", "✕ 手肘垂下去": "✕ Elbows drop", "小臂外侧有拉紧感": "Stretch on the back of the forearm", "手背贴手背": "Back of hand to back of hand", "依据：热身让多数运动表现指标变好 [R89]（只读到摘要；看的是整套热身，没有单独看这一个动作）；原地踏步是常见的开场动作": "Evidence: warming up improved most performance measures [R89] (abstract only; it looked at whole warm-ups, not at this move alone); marching on the spot is a common opener", "依据：常见的动态热身动作，这里没有引用专门研究它的论文；动态拉伸之后运动表现平均好约 1.3% [R91]（只读到摘要）": "Evidence: a common dynamic warm-up move, no study of it is cited here; after dynamic stretching performance was about 1.3% better on average [R91] (abstract only)", "依据：站姿照单板滑行时的样子做，属于专项动作；这里没有引用专门研究它的论文。画面按左脚在前画，右脚在前的人方向相反": "Evidence: the stance copies riding, so this is a sport-specific move; no study of it is cited here. The picture has the left foot in front; if you ride right foot first, it is the other way round", "依据：照单板上前后移动重心的样子做，属于专项动作；这里没有引用专门研究它的论文。画面按左脚在前画，右脚在前的人方向相反": "Evidence: it copies moving your weight along the board, so this is a sport-specific move; no study of it is cited here. The picture has the left foot in front; if you ride right foot first, it is the other way round", "依据：照单板换前后刃时的脚底压力做，属于专项动作；这里没有引用专门研究它的论文": "Evidence: it copies how the pressure under your feet moves between the two edges, so this is a sport-specific move; no study of it is cited here", "依据：膝对脚尖 Doyle 第 7 章 p.114；把下蹲和举手连起来是常见的热身做法，这里没有引用专门研究它的论文": "Evidence: knees over the toes, Doyle ch. 7 p. 114; joining a squat and a reach is common in warm-ups, no study of it is cited here", "依据：膝对脚尖 Doyle 第 7 章 p.114；低幅度小跳放在热身最后是常见安排，这里没有引用专门研究它的论文": "Evidence: knees over the toes, Doyle ch. 7 p. 114; ending a warm-up with small hops is common practice, no study of it is cited here", "依据：常见的关节活动，这里没有引用专门研究它的论文；它不能代替护腕": "Evidence: a common joint-loosening move, no study of it is cited here; it does not replace wrist guards", "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文": "Evidence: static stretching increases range of motion [R96] (abstract only); how to do this one is common practice, no study of it is cited here", "原地快走，膝盖抬到髋的高度，对侧手臂跟着摆；上身站直，脚轻轻落地。穿着雪板靴抬不高没关系，节奏走起来就行。做完应该觉得身上发热、呼吸变快，但还能说话；喘得说不出话就放慢。": "March briskly on the spot, knees up to hip height, the opposite arm swinging along; stand tall and put the feet down softly. In snowboard boots they won't go that high, and that's fine: keep the rhythm. You should end up warm and breathing faster but still able to talk; if you can't get a sentence out, slow down.", "双脚与髋同宽站直，两条手臂伸直，一起画大圈：先往前画 6 圈，再往后画 6 圈。圈尽量大，肩膀放松不耸，肚子轻轻收住。雪服紧就画小一点；肩膀里面卡或疼就缩小圈，还疼就跳过。": "Stand with your feet hip-width, both arms long, and draw big circles with them: 6 forward, then 6 backward. Make them as big as you can, shoulders relaxed, belly gently in. If your jacket is tight, go smaller; if a shoulder catches or hurts, shrink the circle, and skip it if it still hurts.", "像站在板上：两脚比髋宽一点、脚尖微朝外，膝盖弯着对准脚尖，两臂向两侧打开。肩膀带着手臂转向板头（前脚那一侧），回到中间，再转向板尾；髋和膝盖尽量不动。转到觉得腰侧拉紧就回，不用猛甩；腰疼就停。": "Stand as you would on the board: feet a little wider than the hips and turned out slightly, knees bent over the toes, arms out to the sides. Let the shoulders carry the arms toward the nose (your front-foot side), come back to the middle, then turn toward the tail; keep the hips and knees as still as you can. Turn until your waist feels tight, then come back, no flinging. Stop if your low back hurts.", "一条腿站稳、膝盖微屈，另一条腿像钟摆一样前后摆，由小到大；上身不跟着晃，两手打开保持平衡，站不稳就扶一下栏杆或同伴的肩。摆到大腿后侧有一点拉紧就够，不硬甩。": "Stand on one leg with the knee soft and swing the other like a pendulum, front to back, starting small. Keep the trunk still and the arms out for balance; hold a railing or a friend's shoulder if you wobble. A light pull at the back of the thigh is enough, don't fling it.", "两手叉腰，一条腿站稳。另一条腿提膝到髋的高度，再把膝盖向外打开，然后原路收回、放下。骨盆朝正前方，上身不歪，只有大腿在转。站不稳就扶着做；髋前面夹着疼就提低一点。": "Hands on your hips, steady on one leg. Lift the other knee to hip height, open it out to the side, then come back the same way and put the foot down. The pelvis faces forward and the trunk doesn't tip; only the thigh turns. Hold on to something if you need to. If the front of the hip pinches, lift lower.", "双脚比髋宽一点、脚尖微朝外。臀部往后往下坐，两手放低到身体前面；然后脚踩地站直，双手举过头顶。膝盖对准脚尖，脚跟不离地。雪板靴会限制脚踝，蹲到大腿半高就够；膝盖疼就蹲浅一点。": "Feet a little wider than the hips, toes slightly out. Sit back and down with your hands low in front of you; then push into the floor, stand up and reach overhead. Knees over the toes, heels down. Boots limit the ankles, so halfway down is enough. If a knee hurts, go less deep.", "两脚站得很宽、膝盖弯着，把髋平平地移到前脚上方，再回中间、移到后脚上方。肩膀跟着髋一起走，头的高度差不多不变，两只脚都踩实。应该觉得被压住的那条大腿在用力；膝盖疼就站高一点。": "Stand very wide with the knees bent. Slide your hips level over the front foot, back to the middle, then over the rear foot. The shoulders travel with the hips, the head stays at about the same height, and both feet stay flat. You should feel the thigh you are standing over working. If a knee hurts, stand taller.", "膝盖弯着站稳。先把髋往前送，踮到前脚掌上，这是前刃的感觉；再把髋往后坐、手往前伸，脚跟踩住、脚尖勾起，这是后刃的感觉。膝盖全程弯着，慢慢来回。雪板靴里幅度很小，能感觉到脚底压力前后换就行。": "Stand with the knees bent. Move the hips forward and rise onto the balls of your feet: that is the toe edge. Then sit the hips back with the hands reaching ahead, weight on the heels and toes up: that is the heel edge. Keep the knees bent and go slowly. In boots the movement is tiny; feeling the pressure move under your feet is enough.", "双脚与髋同宽，屈一点膝，原地跳起几厘米；前脚掌先着地，脚跟跟着放下，膝盖和髋马上弯下去接住，站稳再跳下一次。落地越轻越好。先看脚下滑不滑，雪压实、结冰就跳过；膝盖或脚踝疼也跳过。": "Feet hip-width, bend a little and hop a few centimetres on the spot. Land on the forefoot, let the heels follow, bend knees and hips at once to catch it, and stand still before the next one. The quieter, the better. Check the ground first: skip this on packed or icy snow, and with a sore knee or ankle.", "手肘贴着身体两侧，小臂向前，轻轻握拳，只用手腕慢慢画圈，隔几圈换个方向。应该觉得手腕越转越松。戴了护腕就先转手腕再戴上；手腕疼或肿就别转，今天也先别滑。": "Elbows by your sides, forearms forward, loose fists. Draw slow circles from the wrists only and change direction every few turns. The wrists should feel looser as you go. If you wear wrist guards, do this before you put them on. If a wrist hurts or is swollen, leave it alone, and don't ride today.", "面对墙，双手扶墙，一条腿往后退一大步。后腿伸直、脚跟踩实、脚尖朝前，身体从脚跟到头一直线往墙那边靠，直到后腿小腿肚有拉紧的感觉，停住慢慢呼吸。跟腱疼就把步子收小，还疼就停。": "Face a wall, both hands on it, and take a long step back with one leg. Keep that leg straight, heel down, toes forward, and lean toward the wall in one line from heel to head until you feel a stretch in the calf; stay and breathe slowly. If the Achilles tendon hurts, shorten the step; if it still hurts, stop.", "一只手扶墙站直，另一只手抓住同侧脚背，把脚跟往臀部带。膝盖朝正下方、靠着另一条腿，夹一下臀部，直到大腿前面有拉紧的感觉。抓不到脚就用毛巾套住脚背；膝盖疼就把脚放低，还疼就停。": "Stand tall with one hand on the wall, hold the top of the same-side foot with the other and bring the heel toward your seat. The knee points straight down beside the other leg; squeeze the glute a little until you feel a stretch in the front of the thigh. Can't reach the foot? Loop a towel round it. If the knee hurts, lower the foot; if it still hurts, stop.", "一只脚往前放，脚跟着地、脚尖勾起、膝盖伸直；后面那条腿弯着。从髋折下去，臀部往后推、背拉长，两手轻搭在大腿上，直到前腿大腿后面有拉紧的感觉。拉的是大腿，不是腰；膝盖窝或腿上发麻就起来一点。": "Put one foot ahead, heel down, toes up, knee straight; keep the back leg bent. Fold at the hips, push your seat back and make your back long, hands resting on the thighs, until you feel a stretch at the back of the front thigh. The stretch belongs in the thigh, not the low back. If the back of the knee or the leg tingles, come up a little.", "一条腿跪地，膝盖下面垫一点东西，另一只脚踩在前面。上身直立，先夹紧跪地那一侧的臀部，再把髋整个往前送一点，直到那一侧髋前面有拉紧的感觉。腰不往前挺；膝盖跪着疼就垫厚，还疼就换成站着拉大腿前侧。": "Kneel on one leg with something soft under the knee, the other foot planted in front. Trunk upright, first squeeze the glute of the kneeling side, then move the hips forward a little until you feel a stretch at the front of that hip. Don't arch your back. If kneeling hurts, add padding; if it still hurts, do the standing quad stretch instead.", "仰卧，一只脚的脚踝搭在另一条大腿上，摆成“4”字。两手从后面抱住下面那条大腿，慢慢拉向胸口，直到搭着的那条腿臀部有拉紧的感觉。头和肩膀放在地上，够不到就用毛巾绕过大腿；搭着的膝盖疼就停。": "Lie on your back and put one ankle across the other thigh, in the shape of a 4. Hold the lower thigh from behind with both hands and slowly draw it to your chest until you feel a stretch in the glute of the crossed leg. Head and shoulders stay down; use a towel round the thigh if you can't reach. Stop if the knee of the crossed leg hurts.", "坐直，两个脚底相对，膝盖向两边自然打开，两手握住脚。坐骨往下坐稳，背拉长，上身从髋往前倾一点，直到大腿内侧有拉紧的感觉。不用手肘压膝盖，也不上下弹；坐不直就在臀下垫高一点。": "Sit tall, soles together, let the knees fall open and hold your feet. Sit down into your sit bones, make your back long and tip forward a little from the hips until you feel a stretch in the inner thighs. Don't push the knees down with your elbows and don't bounce. If you can't sit tall, put something under your seat.", "跪在垫子上，两膝分开，臀部坐回脚跟，上身趴在两腿之间，额头放到地上，两手往前伸远。每次呼气让胸口再沉一点，直到腋下和背两侧有拉长的感觉。坐不到脚跟就在中间夹个枕头；膝盖疼就停。": "Kneel on the mat with the knees apart, sit back on your heels, lay your trunk between your thighs, forehead down, and reach your hands far ahead. Let the chest sink a little with each breath out until the armpits and the sides of the back feel long. If you can't reach your heels, put a pillow in between. Stop if a knee hurts.", "仰卧，两臂向两边打开，屈膝并拢，让两个膝盖一起慢慢倒向一侧，两边肩膀都留在地上。停住慢慢呼吸，觉得腰侧和臀部外侧被拉长。膝盖够不到地就垫个枕头；腰疼或腿发麻就把膝盖收回来。": "Lie on your back with your arms out to the sides, knees bent and together, and let both knees slowly drop to one side while both shoulders stay on the floor. Stay and breathe slowly; the side of your waist and the outside of your hip should feel long. If the knees don't reach the floor, rest them on a pillow. If your low back hurts or a leg goes numb, bring the knees back.", "站直，两手在背后十指相扣，手臂伸长。肩膀先往后、往下放，再把手慢慢往后抬离身体，直到胸口和肩膀前面有拉紧的感觉。肚子轻轻收住，不挺腰；扣不到手就两手拉一条毛巾。肩膀前面刺痛就放低。": "Stand tall, clasp your hands behind your back and make your arms long. Bring the shoulders back and down first, then slowly lift the hands away from your body until you feel a stretch across the chest and the front of the shoulders. Keep the belly gently in and don't arch. Can't clasp your hands? Hold a towel between them. Lower the hands if the front of a shoulder stabs.", "双手在胸前合掌，手指朝上，手肘向两边抬平。掌根贴住不分开，两手慢慢往下放，直到小臂内侧有拉紧的感觉。今天摔倒撑过地、手腕疼或肿，就跳过这个。": "Put your palms together in front of your chest, fingers up, elbows lifted level out to the sides. Keep the heels of the hands together and lower both hands slowly until you feel a stretch on the inside of the forearms. If you caught a fall on your hands today, or a wrist hurts or is swollen, skip this one.", "两只手背在胸前贴在一起，手指朝下，手肘向两边抬平。手背轻轻对着压，直到小臂外侧有拉紧的感觉；贴不拢就只压到能到的地方。手腕背面夹着疼就把手肘放低一点，还疼就停。": "Put the backs of your hands together in front of your chest, fingers down, elbows lifted level out to the sides. Press them gently against each other until you feel a stretch on the back of the forearms; if they don't meet, go only as far as they will. If the back of a wrist pinches, lower the elbows a little; if it still hurts, stop.", "站姿腿后侧拉伸": "Hamstring stretch", "手指热身": "Finger warm-up", "岩馆·手指": "Climbing gym · fingers", "手指是攀岩最常伤的地方。手没活动开就去抠小点，肌腱会一下子吃满力。先花 6 分钟，从空手慢慢加到挂点。": "Fingers get hurt more than anything else in climbing. Pull on small holds with stiff hands and the tendons take the full load at once. Take 6 minutes to build up, from empty hands to holding on.", "手指正疼、肿着或刚受伤，今天别做。": "Finger sore, swollen or just hurt? Not today.", "只转手腕": "Wrist only", "全身": "Body", "手心": "Palm", "看手心": "Looking at the palm", "手背": "Back", "看手背": "Looking at the back of the hand", "斜着": "Angle", "斜着看": "Seen at an angle", "上方": "Above", "从上面看": "Seen from above", "握拳张开": "Fists and stars", "慢慢握紧": "Close slowly", "握住": "Hold", "张到最开": "Open wide", "两只手一起做，举到胸前。慢慢握成拳，握紧停一下；再张开，手指尽量伸直、分开。手还凉就先搓一搓、揣一会儿兜，再开始。": "Both hands together, up in front of your chest. Close them slowly into fists and hold for a moment; then open, fingers as straight and as wide as they go. If your hands are still cold, rub them or keep them in your pockets for a while first.", "依据：德国登山协会的攀岩热身里就有这一步，入门是 5 次：用力握拳，再把手指伸到最直、张到最开 [R97]": "Based on: the German Alpine Club’s warm-up for climbers has this very step, 5 times for beginners: make strong fists, then stretch and spread the fingers as far as they go [R97]", "五根手指一起握": "All five together", "拇指也要张开": "The thumb opens too", "✕ 只动指尖，没握到底": "✕ The fist never closes", "勾指握拳": "Hook and fist", "勾起指尖": "Hook the tips", "握成拳": "Make a fist", "两只手一起做，手腕保持平直。先只弯指尖那两节，像个钩子，手指根部的指节不动；伸直；再整个握成拳；伸直。慢一点，不用力，每一节都弯到、伸到。": "Both hands together, wrists straight. First bend only the two joints near the fingertips, like a hook, while the big knuckles stay put; straighten; then close the whole fist; straighten. Slowly and without force, every joint all the way there and back.", "依据：勾指和握拳交替时，手指里两条屈指肌腱之间滑动得最多 [R98]，自己用力握拳比别人帮着弯，深层那条肌腱滑得更远，约 24 毫米对 14 毫米 [R99]（都只读到摘要，对象是手术中的手和 10 个健康人；没有研究看过它当热身有多大用）；次数是常见做法": "Based on: going from hook to fist makes the two bending tendons of a finger glide past each other the most [R98], and the deep tendon travels further when you close the fist yourself than when someone bends it for you, about 24 mm against 14 mm [R99] (abstracts only; hands during surgery, and 10 healthy people; no study has looked at how much it does as a warm-up). The number of repeats is common practice", "指根不动": "Big knuckles still", "每一节都弯到": "Bend every joint", "✕ 勾指的时候，整只手一起弯": "✕ The whole hand bends", "松手转腕": "Loose wrist circles", "手指放松，小臂不动，只让手腕慢慢画圈。十秒一个方向，再换过来。圈大小以不疼为准。": "Loose fingers, still forearms, and slow circles from the wrists only. Ten seconds one way, then the other. Make the circle as big as it goes without pain.", "依据：常见的关节活动，没有找到专门研究它的论文": "Based on: a common way to move the joint; we found no study of it", "手指放松": "Loose fingers", "✕ 整条小臂跟着晃": "✕ The forearm swings too", "手掌推墙": "Palm on the wall", "慢慢往里靠": "Lean in", "松开": "Ease off", "整个手掌平贴在墙上，指尖朝上，手肘伸直。身体慢慢往前靠，让手腕多弯一点，小臂内侧有一点拉紧就停；再松开。只是活动开，不久拉，不压到疼。": "Put the whole palm flat on the wall, fingertips up, elbow straight. Lean in slowly so the wrist bends a little more, stop when the inside of the forearm feels slightly tight, and ease off. This only loosens the wrist: no long stretch, no pain.", "依据：德国登山协会的攀岩热身里，小臂的动态拉伸入门是每侧 5 次 [R97]，这里改成推墙来做；停得短，是因为每块肌肉静态拉 60 秒以上，随后的力量会暂时下降 [R91]（只读到摘要）": "Based on: the German Alpine Club’s warm-up for climbers starts with 5 moving stretches of each forearm [R97]; here a wall helps. The stops are short because holding a muscle for 60 s or more lowers strength for a while afterwards [R91] (abstract only)", "掌根贴住墙": "Heel stays on the wall", "手肘伸直": "Elbow straight", "✕ 掌根离开墙": "✕ The heel comes off", "撑开手指": "Finger spread", "撑开": "Open", "撑住": "Hold it open", "慢慢收": "Close slowly", "五个指尖并拢，套一根松一点的橡皮筋。五根手指一起往外撑，撑到最开停两秒，再慢慢收回来。没有橡皮筋就空手做，照样撑到最开。": "Bring all five fingertips together with a loose rubber band round them. Open all five against it, hold for two seconds at the widest, and let them close slowly. No band? Do it without, just as wide.", "依据：攀岩者屈指的力气远大于伸指 [R100]（78 人）；用橡皮筋撑手指是攀岩圈的常见做法，没有研究测过它，也没有证明能少受伤": "Based on: climbers’ fingers are much stronger at closing than at opening [R100] (78 people). Opening the hand against a rubber band is common practice among climbers; no study has tested it, and it has not been shown to prevent injury", "小指也要出力": "Little finger too", "拇指往外撑": "Thumb out", "五根一起往外撑": "All five push out", "✕ 只有拇指和食指在动": "✕ Only two fingers work", "大点后坐": "Sit back on jugs", "慢慢往后坐": "Sit back", "慢慢站回来": "Stand up", "挑墙上最大、最好抓、胸口那么高的两个点。整只手握住，手臂伸直，两脚一直踩实，踩地或者踩大的脚点；屁股慢慢往后坐，让手接一点体重，停住，再站回来。每一次比上一次坐低一点，始终不吃力。": "Pick the two biggest, friendliest holds at chest height. Take them with the whole hand, arms straight, both feet planted all the time, on the ground or on big footholds. Sit back slowly so the hands take a little of your weight, stay, and stand up again. Go a little lower each time; it never feels hard.", "依据：由轻到重再上难度，是手外科医生和攀岩协会一致的建议 [R97][R102]；脚踩地、坐几次、停几秒是常见做法，没有研究比较过": "Based on: going from light to heavy before anything hard is what both a hand surgeon and the Alpine Club advise [R97][R102]. Feet on the ground, how often and how long are common practice; no study has compared them", "第 1 次：只是搭着": "1st: just resting", "第 2 次：坐低一点": "2nd: a bit lower", "第 3 次：再低一点": "3rd: lower still", "第 4 次：有点分量": "4th: some weight", "最后一次：不吃力": "Last: still easy", "✕ 捏得太死": "✕ Squeezed too hard", "张手挂大边": "Open hand on a big edge", "换两个能放下整节手指的宽边。四根手指搭上去，微微弯着，指节不拱起来，拇指不压食指。脚还是踩实，照刚才那样一次比一次坐低一点。找不到宽边，就还用刚才的大点。": "Move to two edges wide enough for the whole last joint of your fingers. Lay four fingers over them, slightly bent, knuckles not arched up, thumb not on the index finger. Feet stay planted; sit back a little lower each time, as before. No wide edges? Stay on the jugs.", "依据：模型估算里，指节拱起来满抠时，手指根部滑车受的力比张开手大得多 [R105]；所以热身用张开手。次数和秒数是常见做法": "Based on: in a model, the full crimp with arched knuckles loads the pulley at the root of the finger far more than the open hand [R105], so the warm-up uses an open hand. Repeats and seconds are common practice", "手指张开，指节不拱起": "Open hand", "✕ 满抠：指节拱起，拇指压上去": "✕ Full crimp, thumb on top", "手热了就别歇太久：接着爬最容易的线，一条比一条难一点。": "Don’t rest long now your hands are warm: go on to the easiest climbs, each a little harder than the last.", "按 ▶ 可以从头再来一遍。": "Press ▶ to go again from the top."};
  const DE = {"推拉平衡": "Push-Pull-Balance", "身体张力": "Körperspannung", "专项·抱石": "Schwerpunkt · Bouldern", "哑铃推举": "Kurzhantel-Schulterdrücken", "俯卧 Y 字举": "Y-Heben in Bauchlage", "反向腕弯举": "Reverse Wrist Curl", "空心支撑": "Hollow Hold", "死虫式": "Dead Bug", "伸出": "Ausstrecken", "斜方肌下束": "Unterer Trapezmuskel", "前臂伸肌": "Unterarmstrecker", "腹横肌": "querer Bauchmuskel", "站直，两脚与髋同宽，两手各拿一只哑铃举在肩旁、掌心朝前、前臂竖直；收紧腹部、夹臀，把哑铃推到头顶正上方、手臂伸直，肋骨不外翻、腰不后仰，再慢慢放回肩旁。": "Steh aufrecht, Füße hüftbreit, in jeder Hand eine Kurzhantel an den Schultern, Handflächen nach vorn, Unterarme senkrecht. Spann den Rumpf an und press das Gesäß zusammen, drück die Kurzhanteln mit gestreckten Armen gerade über den Kopf, Rippen unten und kein Hohlkreuz im unteren Rücken, und senk sie dann langsam zurück zu den Schultern.", "俯卧，额头垫条毛巾，双臂斜向前伸过头顶成 Y 字（和身体约成 135°）、拇指朝上；先把肩胛往后、往下收，再带着手臂抬离地面几厘米，不耸肩、不抬头，停一下再慢慢放下。": "Leg dich auf den Bauch, die Stirn auf einem Handtuch, die Arme schräg nach vorn über den Kopf als Y gestreckt (etwa 135° zum Körper), Daumen nach oben. Stell zuerst die Schulterblätter nach hinten und unten, dann hebst du die Arme wenige Zentimeter vom Boden, ohne die Schultern hochzuziehen und ohne den Kopf zu heben; kurz halten, dann langsam absenken.", "坐在椅子上，身体前倾，两前臂放在大腿上、手腕伸出膝盖外，掌心朝下，每只手握一只很轻的哑铃（或一瓶水）；前臂贴住大腿不动，只用手腕把手背慢慢抬起，停一下，再慢慢放到手腕略低于前臂。": "Setz dich auf einen Stuhl und lehn dich nach vorn, beide Unterarme auf den Oberschenkeln, die Handgelenke ragen über die Knie, Handflächen nach unten, in jeder Hand eine sehr leichte Kurzhantel (oder eine Wasserflasche). Die Unterarme bleiben auf den Oberschenkeln, heb die Handrücken langsam nur mit den Handgelenken an; kurz halten, dann langsam absenken, bis die Hände etwas unter den Unterarmen sind.", "仰卧，先把下背压住地面，再把肩膀和伸直的双腿一起抬离地面一点，双臂伸到头顶、贴着耳朵，下巴微收，正常呼吸；腰一离地就把腿抬高一点或屈膝，双手放在身体两侧会容易些。": "Auf dem Rücken, drück zuerst den unteren Rücken in den Boden, dann heb Schultern und gestreckte Beine zusammen knapp vom Boden ab, Arme über dem Kopf an den Ohren, Kinn leicht eingezogen, normal atmen. Hebt sich der untere Rücken, heb die Beine etwas höher oder beuge die Knie; mit den Armen seitlich am Körper wird es leichter.", "仰卧，双臂伸直朝向天花板，髋和膝都弯 90°、小腿和地面平行；下背压住地面，呼气时把一侧手臂往头顶方向、对侧腿往前慢慢伸远，手脚都不碰地，停一下再收回，换另一侧。": "Auf dem Rücken, Arme gestreckt zur Decke, Hüfte und Knie 90° gebeugt, die Unterschenkel waagerecht. Drück den unteren Rücken nach unten; atme aus und streck langsam einen Arm über den Kopf nach hinten und das gegenüberliegende Bein lang aus, beide berühren den Boden nicht, kurz halten, dann zurückholen und die Seite wechseln.", "依据：站姿哑铃推举的三角肌肌电在几种推举里最高 [R44]（只读到摘要）": "Grundlage: Das stehende Schulterdrücken mit Kurzhanteln gab von den Varianten des Schulterdrückens das höchste Deltamuskel-EMG [R44] (nur Abstract gelesen)", "依据：俯卧、手臂顺着斜方肌下束方向举过头时，斜方肌下束肌电最高 [R43]；多练斜方肌中下束、少用上束 [R20]；肩是攀岩第二常见的伤处 [R46][R47]（都只读到摘要）": "Grundlage: Beim Armheben über Kopf in Bauchlage, in Richtung des unteren Trapezmuskels, war das EMG des unteren Trapezmuskels am höchsten [R43]; trainiere den mittleren und unteren Trapezmuskel mehr als den oberen [R20]; die Schulter ist die zweithäufigste Verletzungsstelle beim Klettern [R46][R47] (alle nur Abstract gelesen)", "依据：攀岩者的手指屈肌比不攀岩的人强约 37%，伸肌没有差别 [R45]（只读到摘要）；练伸肌能不能防伤，没有试验证据": "Grundlage: Die Fingerbeuger von Kletterern waren etwa 37% stärker als die von Nichtkletterern, die Strecker unterschieden sich nicht [R45] (nur Abstract gelesen); keine Studie zeigt, dass Streckertraining Verletzungen vorbeugt", "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]；空心支撑本身是体操和攀岩的常见练法，没有找到专门研究它的论文": "Grundlage: Isometrisches und dynamisches Rumpftraining verbesserten beide die kletterspezifischen Rumpftests von Kletterern [R42]; die Hohlkörperspannung selbst ist gängige Praxis im Turnen und Klettern, und ich habe keine Studie dazu gefunden", "依据：死虫式练腰盆稳定 [R49]（只读到摘要）；等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]": "Grundlage: Dead Bug für die Stabilität von Lendenwirbelsäule und Becken [R49] (nur Abstract gelesen); isometrisches und dynamisches Rumpftraining verbesserten beide die kletterspezifischen Rumpftests von Kletterern [R42]", "推到头顶正上方": "Gerade nach oben über den Kopf drücken", "收腹，腰不后仰": "Bauch anspannen, kein Hohlkreuz", "慢慢放回肩旁": "Langsam zurück neben die Schultern", "两臂成 Y 字": "Arme im Y", "只动手腕": "Nur das Handgelenk bewegt sich", "掌心朝下": "Handfläche nach unten", "手背抬到最高": "Hand ganz hoch", "前臂贴住大腿": "Unterarme bleiben unten", "下背压住地面": "Unteren Rücken in den Boden drücken", "腿伸直，离地一点": "Beine gestreckt, knapp vom Boden", "手臂贴着耳朵": "Arme an den Ohren", "腿慢慢伸远": "Bein langsam ausstrecken", "手脚都不碰地": "Hand und Fuß berühren den Boden nicht", "慢慢收回": "Langsam wieder einziehen", "✕ 腰往后仰": "✕ Unterer Rücken wölbt sich", "✕ 抬前臂、身体借力": "✕ Unterarme heben, Körper schwingt mit", "✕ 腰离开地面": "✕ Unterer Rücken hebt vom Boden ab", "✕ 腿放太低，腰离地": "✕ Beine zu tief, Rücken hebt ab", "侧面": "Seite", "从上方 45° 看": "45° VON OBEN", "正面": "Vorne", "鸟狗式": "Bird Dog", "抬起": "Anheben", "停": "Halten", "放回": "Zurücksenken", "右手左腿": "Rechter Arm, linkes Bein", "左手右腿": "Linker Arm, rechtes Bein", "臀大肌": "großer Gesäßmuskel", "腹斜肌": "schräge Bauchmuskeln", "竖脊肌": "Rückenstrecker", "肩部": "Schultern", "脊柱中立、下巴微收，对侧手脚只抬到与身体齐平，停 2 秒，骨盆不转、腰不塌。": "Neutrale Wirbelsäule, Kinn leicht eingezogen. Hebe den gegenüberliegenden Arm und das Bein nur bis auf Körperhöhe und halte 2 s; das Becken dreht sich nicht, der untere Rücken sackt nicht durch.", "依据：Doyle 第 9 章 p.146–151；臀大肌肌电 [R11][R12]（只读到摘要）": "Grundlage: Doyle Kap. 9 S. 146–151; EMG des großen Gesäßmuskels [R11][R12] (nur Abstract gelesen)", "从侧面看": "SEITE", "臀部发力": "Mit dem Gesäß drücken", "骨盆保持水平": "Becken waagrecht halten", "只抬到与身体齐平": "Nur bis auf Körperhöhe", "骨盆不转": "Becken bleibt gerade", "腰不塌，慢慢放回": "Nicht durchhängen, langsam zurück", "✕ 骨盆翻转": "✕ Becken dreht auf", "平板支撑": "Unterarmstütz", "腹直肌": "gerader Bauchmuskel", "臀肌": "Gesäßmuskeln", "手肘在肩正下方，绷紧核心（不是吸肚子）、夹紧臀部，下巴微收，头到脚跟一直线，能正常呼吸说话。": "Ellbogen direkt unter den Schultern. Spann den Rumpf an (zieh den Bauch nicht ein), press das Gesäß zusammen, Kinn leicht einziehen; eine gerade Linie von Kopf bis Ferse, und du kannst noch normal atmen und sprechen.", "依据：Doyle 第 9 章 p.146–149；腹肌与竖脊肌肌电 [R16]": "Grundlage: Doyle Kap. 9 S. 146–149; EMG von Bauchmuskeln und Rückenstrecker [R16]", "肘在肩正下方": "Ellbogen unter der Schulter", "绷紧核心，不吸肚子": "Rumpf anspannen, Bauch nicht einziehen", "夹紧臀部": "Gesäß anspannen", "下巴微收": "Kinn leicht einziehen", "头到脚跟一直线": "Kopf bis Ferse in einer Linie", "✕ 塌腰": "✕ Durchhängender Rücken", "侧平板": "Seitstütz", "左手撑": "Linker Arm stützt", "右手撑": "Rechter Arm stützt", "臀中肌": "mittlerer Gesäßmuskel", "腹外斜肌": "äußere schräge Bauchmuskeln", "腰方肌": "quadratischer Lendenmuskel", "手肘在肩正下方，绷紧核心，髋部上下叠起、不前后翻，身体成直线不塌髋；觉得轻松可以抬起上侧腿。": "Ellbogen direkt unter der Schulter, Rumpf angespannt, Hüften übereinander und nicht nach vorn oder hinten gedreht; Körper in einer geraden Linie, die Hüfte sackt nicht ab. Ist es leicht, heb das obere Bein.", "依据：Doyle 第 9 章 p.149–150；臀中肌与腹外斜肌肌电 [R14][R12]": "Grundlage: Doyle Kap. 9 S. 149–150; EMG des mittleren Gesäßmuskels und der äußeren schrägen Bauchmuskeln [R14][R12]", "从正面看": "VORNE", "髋别往下掉": "Hüfte nicht absacken lassen", "下侧腰腹发力": "Untere Rumpfseite arbeitet", "两髋上下叠起": "Hüften übereinander", "✕ 塌髋": "✕ Hüfte hängt durch", "臀桥": "Glute Bridge", "顶髋": "Hüfte hoch", "下放": "Absenken", "腘绳肌": "hintere Oberschenkelmuskeln", "核心": "Rumpf", "双脚与肩同宽，先绷紧核心、夹臀再顶髋，顶到膝-髋-肩一直线，不过度挺腰；每次下放轻触地面。觉得轻松就改单腿。": "Füße schulterbreit. Spann den Rumpf an, drück das Gesäß zusammen und heb dann die Hüfte, bis Knie, Hüfte und Schulter eine Linie bilden, ohne ins Hohlkreuz zu gehen; berühre bei jeder Wiederholung kurz den Boden. Wenn es leicht wirkt, wechsle auf einbeinig.", "依据：Doyle 第 9 章 p.150–151；臀肌选择 [R11][R12]（只读到摘要）": "Grundlage: Doyle Kap. 9 S. 150–151; Auswahl der Gesäßübungen [R11][R12] (nur Abstract gelesen)", "夹臀，顶髋": "Anspannen, Hüfte hoch", "膝-髋-肩一直线": "Knie-Hüfte-Schulter auf einer Linie", "慢放，轻触地": "Langsam, den Boden leicht berühren", "✕ 挺腰顶过头": "✕ Überstrecktes Hohlkreuz", "俯卧撑": "Liegestütz", "推起": "Hochdrücken", "胸大肌": "großer Brustmuskel", "肱三头肌": "Trizeps", "三角肌前束": "Vorderer Deltamuskel", "前锯肌": "Vorderer Sägemuskel", "手放在最低点时前臂竖直的位置，身体保持平板一线，下放到底再推起。做不满就把手撑在床沿或桌边。": "Setz die Hände dorthin, wo die Unterarme unten senkrecht stehen. Halte den Körper in einer Linie wie ein Brett, senk dich ganz ab und drück dich dann hoch. Schaffst du den Satz nicht, stütz die Hände auf eine Bettkante oder einen Tisch.", "依据：Doyle 第 8 章 p.131–132；胸大肌、三头、前锯肌肌电 [R18]": "Grundlage: Doyle Kap. 8 S. 131–132; EMG von großem Brustmuskel, Trizeps und vorderem Sägemuskel [R18]", "前臂竖直": "Unterarme senkrecht", "身体一条线": "Körper in einer Linie", "胸和三头发力": "Brust und Trizeps drücken", "单腿蹲触地": "Einbeinig zum Boden tippen", "右腿": "Rechtes Bein", "左腿": "Linkes Bein", "条腿": "Bein", "下蹲伸手": "Hocke, Hände nach unten", "站起": "Aufstehen", "股四头肌": "Quadrizeps", "单腿站，屈髋前倾，手伸向对侧脚的大脚趾，脊柱中立，支撑腿膝盖对准脚尖；悬空脚回到支撑脚旁。": "Steh auf einem Bein, beug dich aus der Hüfte nach vorn und greif mit der Hand zum großen Zeh des gegenüberliegenden Fußes. Wirbelsäule neutral, das Standknie über den Zehen; bring den freien Fuß wieder neben den Standfuß.", "依据：Doyle 第 7 章 p.114、p.120–121；单腿动作的臀大肌肌电 [R13]（只读到摘要）": "Grundlage: Doyle Kap. 7 S. 114, S. 120–121; EMG des großen Gesäßmuskels bei einbeinigen Übungen [R13] (nur Abstract gelesen)", "膝对脚尖": "Knie über den Zehen", "伸向对侧大脚趾": "Zur gegenüberliegenden großen Zehe greifen", "脊柱中立": "Neutrale Wirbelsäule", "臀腿发力站起": "Gesäß und Beine bringen dich hoch", "✕ 膝盖内扣": "✕ Knie fällt nach innen", "高脚杯深蹲": "Goblet Squat", "下蹲": "Kniebeuge", "内收肌": "Adduktoren", "哑铃竖着抱在胸前，下蹲到膝盖约 80°（大腿接近水平），膝盖对第二脚趾，背不弓、胸不塌，脚跟踩实。": "Halte die Kurzhantel aufrecht an der Brust. Geh in die Kniebeuge, bis die Knie etwa 80° haben (Oberschenkel fast waagerecht), Knie über dem zweiten Zeh, Rücken nicht rund, Brust oben, Fersen am Boden.", "依据：Doyle 第 7 章 p.113–115；屈膝角度与膝关节负荷 [R26]（只读到摘要）": "Grundlage: Doyle Kap. 7 S. 113–115; Kniewinkel und Gelenkbelastung [R26] (nur Abstract gelesen)", "脚跟踩实": "Fersen fest am Boden", "大腿接近水平": "Oberschenkel fast waagerecht", "膝盖别内扣": "Knie nicht nach innen kippen", "罗马尼亚硬拉": "Rumänisches Kreuzheben", "屈髋下放": "Hüfte beugen", "伸髋起身": "Hüfte nach vorn schieben", "膝盖微屈，臀部向后推、上身折叠，背始终平直不弓，抬头，哑铃贴着腿走；起身时臀腿发力，站直但不后仰。": "Knie leicht gebeugt. Schiebe die Hüfte nach hinten und klappe den Oberkörper nach vorn, der Rücken bleibt die ganze Zeit gerade, Blick nach vorn, die Kurzhanteln gleiten an den Beinen entlang. Steh mit Gesäß und hinteren Oberschenkelmuskeln auf, aufrecht, aber ohne ins Hohlkreuz zu gehen.", "依据：Doyle 第 7 章 p.116–118；硬拉与 RDL 的肌电对比 [R07][R08]": "Grundlage: Doyle Kap. 7 S. 116–118; EMG-Vergleich von Kreuzheben und Rumänischem Kreuzheben [R07][R08]", "臀部向后推": "Hüfte nach hinten schieben", "背平，别弓": "Rücken gerade, nicht rund machen", "腘绳肌和臀发力": "Hintere Oberschenkelmuskeln und Gesäß arbeiten", "✕ 蹲下去了": "✕ Wird zur Kniebeuge", "登阶": "Step-up", "右腿在上": "Rechtes Bein oben", "左腿在上": "Linkes Bein oben", "踩上去": "Hinaufsteigen", "慢慢下": "Langsam hinuntergehen", "台阶高度让膝盖约成 90°；只用上面那只脚的脚跟发力站起，后脚不蹬地；上身直立，下来时慢慢放。膝盖疼就跳过这个动作。": "Wähl eine Stufe, bei der das Knie etwa 90° hat. Steh nur über die Ferse des oberen Fußes auf, ohne dich vom hinteren Fuß abzudrücken; Oberkörper aufrecht, senk dich langsam ab. Lass die Übung aus, wenn das Knie wehtut.", "依据：Doyle 第 7 章 p.121–122；侧向登阶的肌电 [R09][R12]": "Grundlage: Doyle Kap. 7 S. 121–122; EMG beim seitlichen Step-up [R09][R12]", "脚跟发力": "Über die Ferse drücken", "上身直立": "Oberkörper aufrecht", "慢慢放，别砸地": "Langsam absenken, nicht fallen lassen", "后脚抬高分腿蹲": "Bulgarische Kniebeuge", "右腿在前": "Rechtes Bein vorn", "左腿在前": "Linkes Bein vorn", "后脚脚背搭在凳上，上身直立、收紧腹部，前膝蹲到约 80°、不远超脚尖，前膝对脚尖；用前腿站起，别蹬后脚。": "Leg den Rist des hinteren Fußes auf eine Bank. Oberkörper aufrecht, Bauch angespannt; geh runter, bis das vordere Knie etwa 80° hat, nicht weit über die Zehen hinaus und über ihnen ausgerichtet. Steh mit dem vorderen Bein auf, drück dich nicht vom hinteren Fuß ab.", "依据：Doyle 第 7 章 p.120；单腿动作肌电对比 [R10]（只读到摘要）[R09]": "Grundlage: Doyle Kap. 7 S. 120; EMG-Vergleich einbeiniger Übungen [R10] (nur Abstract gelesen) [R09]", "前膝约 80°": "Vorderes Knie ~80°", "前腿发力站起": "Das vordere Bein richtet dich auf", "✕ 上身前趴": "✕ Oberkörper kippt nach vorn", "提踵": "Wadenheben", "踮起": "Auf die Zehenspitzen", "慢放": "Langsam absenken", "腓肠肌": "Zwillingswadenmuskel", "比目鱼肌": "Schollenmuskel", "最好站在台阶边缘，全幅度踮到最高、顶端停住，再慢慢放下；膝盖基本伸直，别弹。扶墙保持平衡没问题。": "Stell dich am besten auf den Rand einer Stufe. Heb dich so hoch wie möglich, halte oben kurz und senk dich dann langsam; Knie fast gestreckt, nicht wippen. Zum Gleichgewicht an der Wand festhalten ist in Ordnung.", "依据：Doyle 第 7 章 p.124–125；提踵肌电 [R23]": "Grundlage: Doyle Kap. 7 S. 124–125; EMG beim Wadenheben [R23]", "小腿发力踮到顶": "Waden drücken ganz hoch", "顶端停住": "Oben pausieren", "膝盖伸直，慢放": "Knie gestreckt, langsam absenken", "✕ 屈膝借力": "✕ Mit den Knien nachhelfen", "滑盘腘绳肌屈腿": "Beinbeugen mit Gleitpad", "脚跟滑出": "Hinausgleiten", "收回": "Zurückziehen", "仰卧，脚跟踩毛巾或滑盘，先夹臀把髋顶起；保持髋部不掉，脚跟慢慢滑出再收回，脚尖朝上。": "Auf dem Rücken, Fersen auf einem Handtuch oder Gleitpads. Drück das Gesäß zusammen und heb zuerst die Hüfte; halte die Hüfte oben, während die Fersen langsam hinaus- und wieder hineingleiten, Zehen zeigen nach oben.", "依据：Doyle 第 7 章 p.123–124；腘绳肌募集 [R22]": "Grundlage: Doyle Kap. 7 S. 123–124; Aktivierung der hinteren Oberschenkelmuskeln [R22]", "慢慢滑出": "Langsam herausgleiten", "腘绳肌收回": "Hintere Oberschenkelmuskeln ziehen zurück", "✕ 臀部掉下去": "✕ Hüfte sackt ab", "单臂哑铃划船": "Einarmiges Kurzhantelrudern", "右手划": "Rechter Arm rudert", "左手划": "Linker Arm rudert", "侧": "Seite", "拉起": "Ziehen", "放下": "Absenken", "背阔肌": "Latissimus", "菱形肌": "Rautenmuskeln", "三角肌后束": "Hinterer Deltamuskel", "肱二头肌": "Bizeps", "一只手撑在椅子上、前后脚站，背平、核心收紧，手腕在肘下方；把肘拉到躯干旁边，肩胛往后下收，躯干不扭、不甩重量，再慢慢放下。": "Eine Hand auf einem Stuhl, Füße versetzt, Rücken gerade, Rumpf angespannt, Handgelenk unter dem Ellbogen. Zieh den Ellbogen an die Körperseite, Schulterblatt nach hinten unten, ohne Verdrehen und ohne Schwung, dann senke langsam ab.", "依据：Doyle 第 8 章 p.136–137": "Grundlage: Doyle Kap. 8 S. 136–137", "肘拉向髋": "Ellbogen zur Hüfte", "躯干不扭": "Rumpf verdreht sich nicht", "肩胛往后下收": "Schulterblätter nach hinten unten", "背平，慢慢放": "Rücken gerade, langsam absenken", "髋保持水平": "Hüfte waagrecht", "✕ 躯干扭转": "✕ Oberkörper verdreht sich", "单臂地板卧推": "Einarmiges Floor Press", "右手推": "Rechter Arm drückt", "左手推": "Linker Arm drückt", "仰卧屈膝，手腕在肘正上方；下放到上臂轻碰地面（地板就是限位），肘约 45° 不外张，不在地上弹；推起时绷紧核心、夹臀，身体别往推的一侧转。": "Lieg auf dem Rücken, Knie gebeugt, Handgelenk direkt über dem Ellbogen. Senke ab, bis der Oberarm den Boden leicht berührt (der Boden ist der Anschlag), Ellbogen etwa 45°, nicht abgespreizt, kein Abprallen. Spann beim Drücken den Rumpf an und drück das Gesäß zusammen; roll nicht zur drückenden Seite.", "依据：Doyle 第 8 章 p.133–134（Doyle 写的是肘向外，45° 是课表的写法）": "Grundlage: Doyle Kap. 8 S. 133–134 (bei Doyle zeigen die Ellbogen nach außen; die 45° sind die Wahl des Plans)", "肘约 45°": "Ellbogen ~45°", "上臂轻碰地，别弹": "Oberarm berührt leicht den Boden, kein Abfedern", "胸和三头推起": "Brust und Trizeps drücken hoch", "✕ 肘外张成 90°": "✕ Ellbogen auf 90° abgespreizt", "侧卧肩外旋": "Schulteraußenrotation im Seitliegen", "右臂": "Rechter Arm", "左臂": "Linker Arm", "向外转": "Nach außen drehen", "冈下肌": "Infraspinatus", "小圆肌": "Kleiner Rundmuskel", "斜方肌中束": "Mittlerer Trapezmuskel", "侧躺，上面那只手肘弯 90° 贴在身侧（腋下可夹条毛巾），前臂向上转开，身体不转；用很轻的哑铃，慢慢放回。": "Leg dich auf die Seite, der obere Ellbogen ist 90° gebeugt und liegt am Körper an (ein zusammengerolltes Handtuch unter dem Arm hilft). Dreh den Unterarm nach oben und außen, ohne den Körper mitzudrehen; nimm eine sehr leichte Kurzhantel und senk sie langsam ab.", "依据：Doyle 第 8 章 p.129–130、第 11 章 p.188；外旋动作肌电 [R19][R20]（R20 只读到摘要）": "Grundlage: Doyle Kap. 8 S. 129–130, Kap. 11 S. 188; EMG bei Außenrotationsübungen [R19][R20] (bei R20 nur Abstract gelesen)", "从脚端看": "VOM FUSSENDE", "脚端": "Füße", "肩袖发力": "Rotatorenmanschette arbeitet", "肘贴身侧": "Ellbogen an der Seite", "肘不离开身体": "Ellbogen bleibt am Körper", "身体不转": "Körper dreht sich nicht", "慢慢放回": "Langsam zurücksenken", "✕ 肘离开身体": "✕ Ellbogen löst sich vom Körper", "斜向劈砍": "Wood Chop", "右上→左下": "Rechts oben → links unten", "左上→右下": "Links oben → rechts unten", "劈下": "Hacken", "回到高处": "Zurück nach oben", "双手握一只哑铃，从一侧肩上方斜向劈到对侧膝外，躯干带动旋转、髋膝跟着蹲，不是只甩手臂；回去时控制住，别借惯性。": "Halte eine Kurzhantel mit beiden Händen und hack sie diagonal von über einer Schulter nach außen neben das gegenüberliegende Knie. Der Oberkörper treibt die Drehung an und Hüfte und Knie beugen sich mit; es sind nicht nur die Arme. Kontrolliere den Rückweg, ohne Schwung.", "依据：Doyle 第 6 章 p.104–105、第 9 章 p.146、第 11 章 p.188（由高到低和脚跟转是课表写法）": "Grundlage: Doyle Kap. 6 S. 104–105, Kap. 9 S. 146, Kap. 11 S. 188 (von hoch nach tief und das Drehen auf der Ferse sind die Wahl des Plans)", "躯干带动转": "Rumpf führt die Drehung", "控制着回去": "Kontrolliert zurück", "✕ 只甩手臂": "✕ Nur die Arme schwingen", "单车卷腹": "Fahrrad-Crunch", "转体": "Drehung", "回中": "Mitte", "左肘向右膝": "Linker Ellbogen zum rechten Knie", "右肘向左膝": "Rechter Ellbogen zum linken Knie", "髂腰肌": "Hüftbeuger", "仰卧，指尖轻贴耳朵，不用手拉脖子；躯干转向对侧膝盖，另一条腿伸出，核心一直收紧，下背不离地，别憋气。": "Auf dem Rücken, Fingerspitzen locker an den Ohren, zieh nie am Nacken. Dreh den Oberkörper zum gegenüberliegenden Knie, während sich das andere Bein streckt; Rumpf die ganze Zeit angespannt, unterer Rücken am Boden, atme weiter.", "依据：Doyle 第 9 章 p.152、p.154，第 11 章 p.190–192": "Grundlage: Doyle Kap. 9 S. 152, S. 154, Kap. 11 S. 190–192", "腹斜肌转体": "Schräge Bauchmuskeln drehen", "下背贴地": "Unterer Rücken am Boden", "✕ 手拉脖子": "✕ Am Nacken ziehen", "反向卷腹": "Reverse Crunch", "卷起骨盆": "Becken einrollen", "腹直肌（下部）": "gerader Bauchmuskel (unten)", "腹内斜肌": "innere schräge Bauchmuskeln", "仰卧，膝盖弯 90°、大腿竖直；用下腹把骨盆向肋骨卷起，膝盖靠向胸口，顶端停一下，再匀速放回；不甩腿，正常呼吸。": "Auf dem Rücken, Knie 90° gebeugt, Oberschenkel senkrecht. Roll mit den unteren Bauchmuskeln das Becken zu den Rippen, Knie zur Brust, oben kurz halten, dann gleichmäßig absenken; keine Beine schwingen, normal atmen.", "依据：Doyle 第 9 章 p.154；斜板反向卷腹肌电 [R17]（只读到摘要）": "Grundlage: Doyle Kap. 9 S. 154; EMG beim umgekehrten Crunch auf dem Schrägbrett [R17] (nur Abstract gelesen)", "下腹卷起骨盆": "Untere Bauchmuskeln rollen das Becken ein", "膝盖靠向胸口": "Knie Richtung Brust", "匀速放回": "Gleichmäßig absenken", "✕ 甩腿，骨盆没卷": "✕ Beine schwingen, Becken rollt nicht ein", "登山者": "Bergsteiger", "收膝": "Knie heranziehen", "蹬回": "Zurückstoßen", "右膝": "Rechtes Knie", "左膝": "Linkes Knie", "俯卧撑顶端姿势，手在肩下、核心收紧；一侧膝盖向胸口收，再蹬回，左右交替；髋部保持水平，快但可控。": "Oben in der Liegestützposition, Hände unter den Schultern, Rumpf angespannt. Zieh ein Knie zur Brust und stoß es zurück, im Wechsel; Hüfte bleibt waagerecht, schnell, aber kontrolliert.", "依据：Doyle 第 9 章 p.152、第 11 章 p.192": "Grundlage: Doyle Kap. 9 S. 152, Kap. 11 S. 192", "核心收紧": "Rumpf anspannen", "髋部保持水平": "Hüfte waagrecht", "✕ 屁股撅高": "✕ Gesäß ragt nach oben", "平板哑铃划船": "Plank-Rudern", "划起": "Rudern", "双手撑在哑铃上成高位平板，两脚分开站宽；一只手把哑铃划到肋旁，髋不晃、躯干不扭，肩不耸，慢慢放回再换手。": "Stütz dich mit den Händen auf den Kurzhanteln im Hochstütz ab, die Füße weit auseinander. Rudere eine Kurzhantel zu den Rippen, ohne die Hüfte zu wackeln, den Oberkörper zu verdrehen oder die Schultern hochzuziehen; senk sie langsam ab und wechsle dann die Hand.", "依据：Doyle 第 8 章 p.136；平板肌电 [R16]": "Grundlage: Doyle Kap. 8 S. 136; EMG beim Unterarmstütz [R16]", "划到肋旁": "Zu den Rippen rudern", "髋不晃": "Hüfte bleibt ruhig", "✕ 髋部翻转": "✕ Hüfte rotiert", "深蹲跳": "Kniebeugensprung", "向上爆发": "Explosiv hoch", "轻落地": "Weich landen", "小腿": "Waden", "双手放在肩前，下蹲到膝盖约 90°，向上爆发、手臂举过头；落地先脚掌再脚跟，踝膝髋一起弯曲缓冲，膝盖不左右晃。": "Die Hände vor den Schultern, geh in die Kniebeuge bis etwa 90° im Knie, spring dann explosiv hoch und streck die Arme über den Kopf. Lande erst auf den Fußballen, dann auf den Fersen, Knöchel, Knie und Hüfte beugen sich gemeinsam zum Abfedern; die Knie wackeln nicht.", "依据：Doyle 第 10 章 p.171–173、p.177–179（先练够 8 周力量再做跳跃）": "Grundlage: Doyle Kap. 10 S. 171–173, S. 177–179 (erst 8 Wochen Krafttraining, dann Sprünge)", "蹲到约 90°": "Bis etwa 90° absenken", "臀腿爆发": "Gesäß und Beine explosiv", "脚掌先落，屈膝缓冲": "Ballen zuerst, Knie beugen und abfedern", "✕ 落地膝内扣": "✕ Knie fallen bei der Landung nach innen", "分腿跳": "Split Jump", "右腿在前起跳": "Rechtes Bein vorn", "左腿在前起跳": "Linkes Bein vorn", "下沉": "Absinken", "跳起换腿": "Springen und Bein wechseln", "弓步站，前膝约 90°，双手叉腰；向上爆发、空中换腿，落地先脚掌中部再脚跟，回到弓步；前膝不内扣，后膝别砸地。": "Ausfallschritt-Position, vorderes Knie etwa 90°, Hände an der Hüfte. Spring explosiv hoch, wechsle in der Luft die Beine, lande auf dem Mittelfuß, dann auf der Ferse, zurück im Ausfallschritt; das vordere Knie fällt nicht nach innen, das hintere Knie schlägt nicht auf den Boden.", "依据：Doyle 第 10 章 p.171、p.178（空中换腿是课表写法，Doyle 的版本落回原位）": "Grundlage: Doyle Kap. 10 S. 171, S. 178 (der Beinwechsel in der Luft ist die Wahl des Plans; bei Doyle landest du in derselben Stellung)", "向上爆发换腿": "Explosiv hoch und wechseln", "轻落地，后膝别砸": "Weich landen, hinteres Knie sanft", "多方向跳": "Sprünge in mehrere Richtungen", "向前": "Vorwärts", "向后": "Zurück", "向右": "Rechts", "向左": "Links", "蓄力": "Ausholen", "跳！": "Hopp!", "落地站稳": "Stabil landen", "依次向前、向后、向右、向左跳一小步；落在脚掌中部，踝膝髋一起弯曲缓冲，侧跳时脚尖朝前，膝盖不左右晃，每次落地站稳停一下。": "Hüpfe einen kleinen Schritt nach vorn, zurück, nach rechts, dann nach links. Lande auf dem Mittelfuß und federe Knöchel, Knie und Hüfte zusammen ab; bei den Seitsprüngen zeigen die Zehen nach vorn, die Knie wackeln nicht, und steh nach jeder Landung kurz ruhig.", "依据：Doyle 第 10 章 p.176–177、第 11 章 p.188": "Grundlage: Doyle Kap. 10 S. 176–177, Kap. 11 S. 188", "屈膝缓冲，站稳": "Abfedern, Stand halten", "膝盖不晃": "Knie ruhig", "臀腿发力": "Gesäß und Beine arbeiten", "已暂停": "Pausiert", "后退 5 秒": "5 Sekunden zurück", "重做这一组": "Diesen Satz wiederholen", "开始": "Start", "暂停": "Pause", "跳到下一段": "Zum nächsten Abschnitt springen", "声音": "Ton", "易错点": "Typische Fehler", "小捣乱": "Störenfriede", "预览": "Vorschau", "下一个": "Nächste", "全屏": "Vollbild", "退出全屏": "Vollbild beenden", "退出": "Beenden", "已暂停 · 点画面继续": "Pausiert · zum Weitermachen tippen", "最后一个动作": "Letzte Übung", "参考文献": "Quellen", "页面里的 [R11] 等标号对应下表。标\"只读到摘要\"的结论只依据论文摘要。肌电数据来自 20–30 人的实验室样本，说明哪块肌肉在工作，不是训练处方。": "Kürzel wie [R11] auf der Seite verweisen auf diese Liste. Aussagen mit „nur Abstract gelesen“ stützen sich nur auf das Abstract. Die EMG-Daten stammen aus Laborstichproben mit 20–30 Personen: Sie zeigen, welche Muskeln arbeiten, sind aber keine Trainingsempfehlung.", "音效：Freesound 上的 CC0 素材，编号 243748、538149、521645、583142、333916、459341、172631、320139、411462。": "Soundeffekte: CC0-Material von Freesound, IDs 243748, 538149, 521645, 583142, 333916, 459341, 172631, 320139, 411462.", "…好无聊": "…so langweilig", "靠墙喘口气": "Kurz verschnaufen", "走两步，抖抖腿": "Beine ausschütteln", "咕咚咕咚": "Gluck gluck", "耶！": "Jippie!", "收工！": "Feierabend!", "谢谢观看~": "Danke fürs Zuschauen~", "汪！": "Wau!", "喵~": "Miau~", "加油！": "Weiter so!", "再来一个！": "Noch eins!", "慢…慢…来…": "Langsam… ruhig… und stetig…", "哈啊——！！": "Haaaa——!!", "稳住！": "Stabil bleiben!", "追不上我！": "Du kriegst mich nicht!", "喵~？": "Miau~?", "汪？": "Wau?", "准备": "Bereit machen", "完成": "Fertig", "接着上次": "Weitermachen", "休息": "Pause", "换边": "Seite wechseln", "保持": "Halten", "练完啦": "Fertig", "休息一下": "Kurz durchatmen", "练完了！": "Geschafft!", "练完了": "Geschafft", "右下角是下一个动作": "Nächste Übung unten rechts", "3 小时内补 10–25 g 优质蛋白：2 个鸡蛋，或 250 ml 牛奶，或一份酸奶。按 ▶ 可以从头再来一遍。": "Innerhalb von 3 Stunden 10–25 g hochwertiges Protein: 2 Eier, 250 ml Milch oder ein Joghurt. Mit ▶ geht es noch einmal von vorn los.", "地板唤醒": "Aufwecken am Boden", "全身打地基": "Ganzkörper-Grundlage", "单边过渡": "Einseitige Brücke", "腿部加载": "Beinbelastung", "质量课前夜": "Abend vor den Intervallen", "重腿日": "Schwerer Beintag", "赛季保养": "Pflege in der Saison", "弹簧腿": "Federbeine", "核心快闪": "Rumpf-Blitz", "解剖适应·轻量": "Anatomische Anpassung · leicht", "解剖适应·全身": "Anatomische Anpassung · Ganzkörper", "过渡·轻量": "Übergang · leicht", "过渡·腿部": "Übergang · Beine", "力量·轻量(次日有质量课)": "Kraft · leicht (morgen Intervalle)", "力量·重腿日": "Kraft · schwerer Beintag", "维持·全身": "Erhalt · Ganzkörper", "爆发力·跳跃+力量": "Schnellkraft · Sprünge + Kraft", "核心循环": "Rumpf-Zirkel", "俯卧眼镜蛇": "Kobra in Bauchlage", "徒手深蹲（蹲到椅子）": "eine Kniebeuge ohne Geräte (bis zum Stuhl)", "✕ 下巴贴胸": "✕ Kinn auf der Brust", "✕ 举过肩、身体后仰": "✕ Über Schulterhöhe, nach hinten gelehnt", "✕ 仰头看前方": "✕ Kopf hoch, Blick nach vorn", "✕ 悬空侧的髋往下掉": "✕ Hüfte der freien Seite sackt ab", "✕ 抬头耸肩": "✕ Kopf hoch, Schultern hochgezogen", "✕ 腿往前带、脚尖朝上": "✕ Bein schwingt nach vorn, Zehen zeigen nach oben", "✕ 骨盆往后翻": "✕ Becken rollt nach hinten", "三角肌": "Deltamuskel", "三面核心": "Rumpf in drei Ebenen", "上举": "Anheben", "不耸肩": "Schultern nicht hochziehen", "专项·核心": "Schwerpunkt · Rumpf", "专项·肩部": "Schwerpunkt · Schultern", "专项·背部": "Schwerpunkt · Rücken", "专项·髋臀": "Schwerpunkt · Hüfte und Gesäß", "两侧髋一样高": "Hüften auf gleicher Höhe", "仰卧，一只脚踩地、另一条腿伸直和大腿保持平行；绷紧核心、夹臀，用踩地那条腿把髋顶到肩-髋-膝一直线，两侧髋一样高，停一下再慢慢放下。": "Auf dem Rücken, ein Fuß am Boden, das andere Bein gestreckt und parallel zu diesem Oberschenkel. Rumpf anspannen, Gesäß zusammendrücken und die Hüfte über das aufgestellte Bein hochdrücken, bis Schulter, Hüfte und Knie eine Linie bilden, beide Hüften auf gleicher Höhe; kurz halten, dann langsam absenken.", "仰卧，一条腿屈膝踩地、另一条伸直，双手垫在腰下护住腰椎的自然弧度；收紧腹部，把头和肩当成一个整体微微抬离地面几厘米，下巴不贴胸，停住再慢慢放下；每次换一条腿屈。": "Auf dem Rücken, ein Knie gebeugt, das andere Bein gestreckt, die Hände unter dem unteren Rücken, damit er seine natürliche Wölbung behält. Spann an und heb Kopf und Schultern als ein Stück ein paar Zentimeter an, Kinn nicht auf die Brust; halten, dann langsam absenken. Wechsle bei jeder Wiederholung das gebeugte Bein.", "依据：Doyle 第 8 章 p.130（空罐练习的举臂方向）；拇指朝上是实践做法，Doyle 原书拇指朝下": "Grundlage: Doyle Kap. 8 S. 130 (der Armweg beim Empty-Can-Heben); Daumen nach oben ist eine Praxiswahl, bei Doyle zeigt der Daumen nach unten", "依据：Doyle 第 8 章 p.131–132；俯卧撑加强时前锯肌肌电最高 [R18]": "Grundlage: Doyle Kap. 8 S. 131–132; EMG des vorderen Sägemuskels beim Liegestütz plus am höchsten [R18]", "依据：Doyle 第 9 章 p.151、第 11 章 p.194（单腿臀桥）；单腿臀桥的臀肌与阔筋膜张肌比 [R11]（只读到摘要）": "Grundlage: Doyle Kap. 9 S. 151, Kap. 11 S. 194 (einbeiniges Glute Bridge); Verhältnis von Gesäßmuskeln zu Spanner der Oberschenkelfaszie (TFL) beim einbeinigen Glute Bridge [R11] (nur Abstract gelesen)", "依据：Doyle 第 9 章 p.153、第 11 章 p.188；斜方肌中下束占比 [R20]（只读到摘要）；骑车时腰椎屈曲 [R31]": "Grundlage: Doyle Kap. 9 S. 153, Kap. 11 S. 188; Anteil des mittleren und unteren Trapezmuskels [R20] (nur Abstract gelesen); Beugung der Lendenwirbelsäule beim Radfahren [R31]", "依据：侧卧抬腿的臀中肌肌电最高 [R13]（只读到摘要）；髋外侧力量 Doyle 第 7 章 p.125": "Grundlage: Seitliches Beinheben im Liegen gibt das höchste EMG des mittleren Gesäßmuskels [R13] (nur Abstract gelesen); Kraft der seitlichen Hüfte, Doyle Kap. 7 S. 125", "依据：俯卧水平外展（拇指朝上）的斜方肌下束占比 [R20]（只读到摘要）；肩胛后收提高斜方肌下束 [R21]": "Grundlage: Anteil des unteren Trapezmuskels beim horizontalen Abspreizen in Bauchlage, Daumen nach oben [R20] (nur Abstract gelesen); das Zurückziehen der Schulterblätter erhöht die Aktivität des unteren Trapezmuskels [R21]", "依据：卷腹、侧桥、鸟狗的进阶 [R15]（只读到摘要）；Doyle 第 9 章 p.146–147（腹部绷紧）、p.154（卷腹要领）": "Grundlage: Steigerungen von Crunch, Seitstütz und Bird Dog [R15] (nur Abstract gelesen); Doyle Kap. 9 S. 146–147 (Bauch anspannen), S. 154 (Ausführung des Crunch)", "依据：蚌式开合的臀肌与阔筋膜张肌比 [R11]（只读到摘要）；髋外侧力量与髌骨轨迹 Doyle 第 7 章 p.125": "Grundlage: Verhältnis von Gesäßmuskeln zu Spanner der Oberschenkelfaszie (TFL) beim Clamshell [R11] (nur Abstract gelesen); Kraft der seitlichen Hüfte und Lauf der Kniescheibe, Doyle Kap. 7 S. 125", "侧卧抬腿": "Seitliches Beinheben im Liegen", "侧躺，下面的腿屈膝稳住身体，上面的腿伸直、和身体成一条线、略往后一点；脚尖朝前不朝上，用臀部侧面把腿抬起约 30°，骨盆不往后翻，停一下再慢慢放下。": "Leg dich auf die Seite, das untere Knie ist zur Stabilität gebeugt, das obere Bein gestreckt, in einer Linie mit dem Körper und etwas weiter hinten. Die Zehen zeigen nach vorn, nicht nach oben; heb das Bein mit der Seite der Hüfte etwa 30° an, ohne das Becken nach hinten zu kippen; kurz halten, dann langsam absenken.", "侧躺，髋和膝都弯曲，双脚并拢、脚跟和臀部在一条线上；绷紧核心，双脚贴住不分开，把上面那条腿的膝盖像蚌壳一样慢慢打开，骨盆不往后翻，停一下再慢慢合上。": "Leg dich auf die Seite, Hüfte und Knie gebeugt, Füße zusammen, Fersen auf einer Linie mit der Hüfte. Spann den Rumpf an, lass die Füße aneinander und öffne das obere Knie langsam wie eine Muschel, ohne das Becken nach hinten zu kippen; kurz halten, dann langsam schließen.", "俯卧 T 字举": "T-Heben in Bauchlage", "俯卧撑加强": "Liegestütz plus", "俯卧，双臂放在身体两侧、拇指朝外朝上；先夹紧臀部，再把胸口一节一节慢慢抬离地面，同时双臂抬起、肩胛往后下收；眼睛一直看地面，停一下再慢慢放下。": "Leg dich auf den Bauch, die Arme neben dem Körper, Daumen nach außen und oben. Spann zuerst das Gesäß an, dann hebst du die Brust Stück für Stück langsam vom Boden, während sich die Arme heben und die Schulterblätter nach hinten unten ziehen; schau die ganze Zeit zum Boden, kurz halten, dann langsam absenken.", "俯卧，额头垫条毛巾，双臂向两侧伸直成 T 字、拇指朝上；先把肩胛往中间、往下收，再带着手臂抬离地面几厘米，不耸肩、不抬头，停一下再慢慢放下。": "Leg dich auf den Bauch, die Stirn auf einem Handtuch, die Arme seitlich als T gestreckt, Daumen nach oben. Zieh zuerst die Schulterblätter zur Mitte und nach unten, dann hebst du die Arme wenige Zentimeter vom Boden, ohne die Schultern hochzuziehen und ohne den Kopf zu heben; kurz halten, dann langsam absenken.", "做一个标准俯卧撑；推到顶后手臂保持伸直，再用力把地面推远一点，让两块肩胛骨向两侧分开、上背微微拱起，停一下，再开始下一次。做不满就把手撑在床沿。": "Mach einen normalen Liegestütz; halte oben die Arme gestreckt und drück den Boden noch ein Stück weiter weg, sodass die Schulterblätter auseinandergehen und der obere Rücken sich leicht rundet; kurz halten, dann der nächste. Schaffst du nicht alle? Stütz die Hände auf die Bettkante.", "停一下": "Kurz halten", "停住": "Halten", "停在肩高以下": "Unterhalb der Schulterhöhe stoppen", "冈上肌": "Supraspinatus", "再推远": "Weiter wegdrücken", "单腿臀桥": "Einbeiniges Glute Bridge", "右腿屈": "Rechtes Knie gebeugt", "左腿屈": "Linkes Knie gebeugt", "合上": "Schließen", "头端": "Kopf", "从头端看": "VOM KOPFENDE", "头肩一起抬，几厘米就够": "Kopf und Schultern zusammen, wenige cm", "慢慢合上": "Langsam schließen", "慢慢放下": "Langsam absenken", "手臂和地面平行": "Arme parallel zum Boden", "打开": "Öffnen", "抬几厘米就够": "Ein paar cm reichen", "抬腿": "Bein heben", "拇指朝上": "Daumen nach oben", "挺背回正": "Rücken wieder aufrichten", "改良卷腹": "Curl-up", "斜方肌中下束": "Mittlerer und unterer Trapezmuskel", "朝前 30° 的方向举": "30° nach vorn anheben", "看地面，颈部中立": "Blick zum Boden, Nacken neutral", "稳髋护膝": "Stabile Hüften", "站直，两手各拿一只很轻的哑铃（没有就拿两瓶水）垂在身侧、拇指朝上；手臂伸直，朝身体前方约 30° 的方向慢慢举起，举到略低于肩高就停，不耸肩，再慢慢放下。": "Steh aufrecht, in jeder Hand eine sehr leichte Kurzhantel (oder zwei Wasserflaschen), Arme seitlich, Daumen nach oben. Heb die gestreckten Arme langsam in eine Richtung etwa 30° vor der Seite an, bis kurz unter Schulterhöhe, ohne die Schultern hochzuziehen, und senk sie dann langsam.", "肩胛向两侧推开": "Schulterblätter auseinanderschieben", "肩胛往中间、往下收": "Schulterblätter zusammen und nach unten", "肩胛面上举": "Scaption", "肩袖护航": "Manschettenschutz", "胸口一节一节抬起": "Brust Stück für Stück aufrollen", "脚尖朝前": "Zehen nach vorn", "腰下保持弧度": "Natürliche Krümmung im unteren Rücken halten", "腿和身体一条线": "Bein in einer Linie mit dem Körper", "膝盖打开，双脚贴住": "Knie öffnet sich, Füße bleiben zusammen", "臀小肌": "kleiner Gesäßmuskel", "臀部侧面发力": "Seite der Hüfte arbeitet", "蚌式开合": "Clamshell", "额头贴地，不耸肩": "Stirn am Boden, Schultern nicht hochziehen", "骨盆不后翻": "Becken kippt nicht nach hinten", "髋外旋肌": "Hüftaußenrotatoren", "专项·篮球": "Schwerpunkt · Basketball", "落地刹车": "Landung abbremsen", "横移变向": "Seitschritt und Richtungswechsel", "单腿提踵": "Einbeiniges Wadenheben", "靠墙静蹲": "Wandsitzen", "滑冰跳": "Skater-Sprung", "侧弓步": "Seitlicher Ausfallschritt", "哥本哈根侧撑": "Copenhagen Plank", "单腿硬拉": "Einbeiniges Kreuzheben", "单脚站在台阶边缘或平地上，一只手轻扶墙保持平衡，另一只脚勾在后面；脚跟直上直下踮到最高，顶端停一下，再慢慢放下；膝盖基本伸直，脚踝不往外歪。": "Steh auf einem Fuß auf einer Stufenkante oder auf dem Boden, eine Hand leicht an der Wand fürs Gleichgewicht, der andere Fuß hinten eingehakt. Steig gerade nach oben auf die Zehen, so hoch du kannst, halte oben kurz und senk dich langsam ab; das Knie bleibt fast gestreckt, der Knöchel knickt nicht nach außen.", "背贴墙，双脚与髋同宽、离墙约一脚半；顺着墙滑下去，蹲到大腿接近水平，膝盖对着脚尖；双手抱在胸前，不撑大腿，正常呼吸。膝盖疼就站高一点，停在不疼的深度。": "Rücken an die Wand, Füße hüftbreit und etwa anderthalb Fußlängen von der Wand entfernt. Rutsche an der Wand nach unten, bis die Oberschenkel ungefähr waagrecht sind, Knie über den Zehen; Arme vor der Brust verschränkt, nicht auf die Oberschenkel stützen, und atme normal weiter. Wenn das Knie schmerzt, bleib höher, in einer Tiefe, die nicht wehtut.", "单腿站，屈髋屈膝往下沉，向侧面蹬出去，落在另一条腿上；脚掌中部着地，踝、膝、髋一起弯曲缓冲，膝盖对着脚尖不内扣，后脚收在身后不着地，站稳 1–2 秒再跳回来。先跳小一点，稳了再加距离。": "Steh auf einem Bein, beug Hüfte und Knie zum Absinken, drück dich dann seitlich ab und lande auf dem anderen Bein. Lande auf dem Mittelfuß, Knöchel, Knie und Hüfte beugen sich zum Abfedern, das Knie über den Zehen und nicht nach innen fallend, der hintere Fuß bleibt hinter dir in der Luft; halte 1–2 s den Stand und spring dann zurück. Fang klein an und steigere die Weite, sobald du sicher landest.", "双脚并拢站直，一条腿向侧面跨一大步，脚尖朝前；臀部往后、往跨出的那条腿上坐，膝盖对着脚尖，另一条腿伸直，两只脚跟都踩实，背平；再用跨出那条腿蹬地回到站姿。": "Steh aufrecht mit den Füßen zusammen und mach einen großen Schritt zur Seite, Zehen nach vorn. Setz die Hüfte nach hinten über das Schrittbein, das Knie über den Zehen, das andere Bein gestreckt, beide Fersen am Boden und der Rücken flach; drück dich dann mit dem Schrittbein zurück in den Stand.", "侧躺，下面的手肘撑在肩正下方，上面那条腿的膝盖和小腿放在椅面上（膝盖搭椅面是短力臂的简单版）；上面的腿往下压椅面，把髋抬起来，头、髋、膝成一条直线，下面的腿悬空；保持住，正常呼吸，别塌髋。腹股沟疼就停。": "Leg dich auf die Seite, der untere Ellbogen direkt unter der Schulter, Knie und Schienbein des oberen Beins auf einer Stuhlfläche (das Knie auf der Fläche ist die leichtere Variante mit kurzem Hebel). Drück das obere Bein in die Fläche und heb die Hüfte, bis Kopf, Hüfte und Knie eine Linie bilden; das untere Bein hängt frei. Halte die Position, atme weiter, lass die Hüfte nicht durchhängen. Hör auf, wenn die Leiste wehtut.", "单腿站，膝盖微屈；上身向前折叠，另一条腿向后抬起，和上身成一条直线，背平、髋部朝地面不翻开；双手垂在肩下（可以在对侧手拿一只哑铃）；放到大腿后侧有拉伸感就停，再用臀腿发力起身。": "Steh auf einem Bein, das Knie leicht gebeugt. Beug den Oberkörper nach vorn, während das andere Bein hinten in einer Linie mit ihm hochgeht, Rücken flach und Hüfte zum Boden zeigend, nicht aufgedreht; die Hände hängen unter den Schultern (auf Wunsch eine Kurzhantel in der gegenüberliegenden Hand). Hör auf, wenn du hinten am Oberschenkel eine Dehnung spürst, und richte dich dann mit Gesäß und hinteren Oberschenkelmuskeln auf.", "依据：Doyle 第 7 章 p.124–125（提踵）；平衡训练降低了高中篮球、足球运动员的踝扭伤率 [R36]（只读到摘要；研究练的是单腿平衡，不是提踵）": "Grundlage: Doyle Kap. 7 S. 124–125 (Wadenheben); Gleichgewichtstraining senkte die Rate von Knöchelverstauchungen bei Basketball- und Fußballspielern an der High School [R36] (nur Abstract gelesen; die Studie trainierte das Gleichgewicht auf einem Bein, nicht Wadenheben)", "依据：一次等长收缩当场减轻了髌腱痛，至少维持 45 分钟 [R35]（只读到摘要；研究是 6 名排球运动员在实验室做的等长收缩，靠墙静蹲只是家里的替代做法）；膝对脚尖 Doyle 第 7 章 p.114": "Grundlage: Eine Runde isometrischer Anspannungen linderte den Patellasehnenschmerz sofort, mindestens 45 min lang [R35] (nur Abstract gelesen; 6 Volleyballspieler machten isometrische Anspannungen im Labor, die Wandsitz-Übung ist nur der Ersatz für zu Hause); Knie über den Zehen, Doyle Kap. 7 S. 114", "依据：Doyle 第 10 章 p.176–177（侧向跳的落地要领）；做过专门跳跃训练的女运动员膝伤率更低 [R37]（只读到摘要；不是随机分组）": "Grundlage: Doyle Kap. 10 S. 176–177 (Landehinweise für den Seitsprung); Sportlerinnen mit gezieltem Sprungtraining hatten weniger Knieverletzungen [R37] (nur Abstract gelesen; nicht randomisiert)", "依据：膝对脚尖 Doyle 第 7 章 p.114；侧弓步本身这里没有找到研究，动作要领是实践做法": "Grundlage: Knie über den Zehen, Doyle Kap. 7 S. 114; zum seitlichen Ausfallschritt selbst wurde keine Studie gefunden, die Hinweise zur Ausführung sind Praxis", "依据：只练哥本哈根内收这一个动作的计划，让男足球员报告的腹股沟问题少了约四成 [R34]（只读到摘要；研究分三级进阶，膝盖搭椅面的短力臂版是家里的入门做法）；侧撑要领 Doyle 第 9 章 p.149": "Grundlage: Ein Programm allein mit der Copenhagen-Adduktorenübung senkte die von männlichen Fußballspielern gemeldeten Leistenprobleme um etwa 40% [R34] (nur Abstract gelesen; die Studie nutzte drei Stufen, die Version mit dem Knie auf einem Stuhl und kurzem Hebel ist der Einstieg für zu Hause); Ausführung des Seitstütz, Doyle Kap. 9 S. 149", "依据：硬拉要领 Doyle 第 7 章 p.116–118；单腿硬拉的臀大肌肌电在 12 个动作里最高 [R13]（只读到摘要）": "Grundlage: Ausführung des Kreuzhebens, Doyle Kap. 7 S. 116–118; das einbeinige Kreuzheben gab von 12 Übungen das höchste EMG des großen Gesäßmuskels [R13] (nur Abstract gelesen)", "✕ 脚踝往外歪": "✕ Knöchel knickt nach außen", "✕ 髋部翻开": "✕ Hüfte klappt auf", "上腿往下压椅面": "Oberes Bein drückt auf die Sitzfläche", "侧向蹬出": "Seitlich abdrücken", "侧跨下蹲": "Seitschritt und hinsetzen", "单腿站稳": "Sicher stehen", "另一条腿伸直": "Anderes Bein gestreckt", "向右跳": "Nach rechts springen", "向左跳": "Nach links springen", "头-髋-膝一直线": "Kopf, Hüfte, Knie in einer Linie", "正常呼吸": "Normal weiteratmen", "站稳 1–2 秒": "1–2 s stabil stehen", "背贴墙": "Rücken an der Wand", "脚掌着地，屈膝缓冲": "Mit dem Mittelfuß aufsetzen, Knie beugen und abfedern", "脚跟直上直下": "Ferse gerade hoch und runter", "腓骨肌": "Wadenbeinmuskeln", "臀腿发力起身": "Gesäß und hintere Oberschenkel bringen dich hoch", "臀部往后坐": "Gesäß nach hinten setzen", "跨出的腿蹬回": "Mit dem Schrittbein zurückdrücken", "髋部朝下，不翻开": "Hüfte zeigt nach unten, öffnet sich nicht", "✕ 脚跟离地": "✕ Fersen heben ab", "2 秒慢放": "2 s langsam absenken", "20 mm 边，半握：手指前两节弯、拇指不压在食指上。站在箱子上抓好，屈膝离箱，挂 10 秒；起步用能稳稳挂 15 秒以上的难度（必要时脚踩一点箱子减重），每组之间休息 3 分钟。手指根部或手掌有一点疼就停，今天到此为止。": "Leiste mit 20 mm Tiefe, halber Crimp: die vorderen zwei Fingergelenke gebeugt, der Daumen liegt nicht über dem Zeigefinger. Greif im Stand auf der Box, beuge die Knie, um die Box zu verlassen, und hänge 10 s. Starte mit einer Schwierigkeit, bei der du mindestens 15 s ruhig hängen könntest (setz bei Bedarf eine Fußspitze auf die Box, um Gewicht abzunehmen), und mach zwischen den Sätzen 3 min Satzpause. Schmerzt es an den Fingerwurzeln oder in der Handfläche: abbrechen, das war's für heute.", "2–3 秒慢放": "2–3 s langsam absenken", "3 秒慢慢下": "3 s langsam nach unten", "3 秒慢慢蹲": "3 s langsam in die Hocke", "3 秒慢放": "3 s langsam absenken", "4 秒匀速放下": "4 s gleichmäßig absenken", "7/3 间歇悬挂": "7/3-Intervallhänge", "90/90 髋转换": "90/90-Hüftwechsel", "90° 停": "Bei 90° halten", "L 撑": "L-Sitz", "✕ 两边一起拉，重心没过去": "✕ Beide Arme ziehen, Gewicht bleibt in der Mitte", "✕ 停住时耸肩": "✕ Schultern hochziehen beim Halten", "✕ 后仰耸肩": "✕ Zurücklehnen, Schultern hochziehen", "✕ 屈膝甩腿": "✕ Gebeugte Knie, Beine schwingen", "✕ 弯肘借力": "✕ Ellbogen beugen, um nachzuhelfen", "✕ 弯肘耸肩硬拽": "✕ Mit Ellbogen und Schulter reißen", "✕ 往后仰、靠手撑着": "✕ Zurücklehnen, auf die Hände stützen", "✕ 手腕往下折": "✕ Handgelenk knickt nach unten", "✕ 挂到耸肩、手臂弯": "✕ Schultern hochgezogen, Arme gebeugt", "✕ 放到一半肩膀松掉": "✕ Schultern geben auf halbem Weg nach", "✕ 放到底耸肩挂死": "✕ In den schlaffen Hang fallen lassen", "✕ 耸肩、弯肘": "✕ Schultern hochgezogen, Ellbogen gebeugt", "✕ 耸肩挂死": "✕ Auf hochgezogenen Schultern hängen", "✕ 肩膀下沉、屁股掉": "✕ Schultern sinken ab, Hüfte hängt durch", "✕ 肩膀松掉挂死": "✕ Schultern lassen los", "✕ 脚跟离地、弓背": "✕ Fersen heben ab, Rücken rundet sich", "✕ 膝盖弯了": "✕ Knie beugen sich", "✕ 蹬腿甩身": "✕ Mit den Beinen kicken und schwingen", "✕ 身体前后荡": "✕ Körper schwingt", "✕ 髋往下掉": "✕ Hüfte sackt ab", "一只脚踩在膝盖高的箱子上，上身前倾到胸口在脚的上方，用上面这条腿把自己推上去站直，后腿高抬膝再落到箱子上；用 3 秒慢慢下来。后脚不蹬地借力，膝盖对准脚尖。箱子太高先用低一点的。": "Ein Fuß auf einer kniehohen Box. Neige dich vor, bis die Brust über diesem Fuß ist, und drück dich mit dem oberen Bein bis zum Stand hoch; zieh das hintere Knie hoch, bevor dieser Fuß auf der Box landet. Komm in 3 s wieder nach unten. Drück dich nicht mit dem hinteren Fuß ab; das Knie bleibt über den Zehen. Ist die Box zu hoch, nimm zuerst eine niedrigere.", "上身坐直": "Sitz aufrecht", "上面的腿发力": "Das obere Bein arbeitet", "下巴过杠": "Kinn über die Stange", "下斜方肌": "Unterer Trapezmuskel", "不悬挂提拉": "Heben ohne Hängen", "不甩不蹬": "Kein Schwung, kein Kicken", "两脚站得很宽，脚尖微朝外；重心移到一条腿上慢慢蹲低，另一条腿伸直、脚跟着地、脚尖朝上；胸口抬起，停一下再推回中间。蹲不深就只蹲到大腿内侧有拉伸感。": "Füße sehr weit auseinander, Zehen leicht nach außen. Verlagere das Gewicht auf ein Bein und setz dich langsam ab, während das andere Bein gestreckt bleibt, Ferse am Boden, Zehen nach oben. Brust bleibt oben, kurz halten, dann zurück in die Mitte drücken. Kommst du nicht tief, geh nur so weit, bis du eine Dehnung an der Oberschenkelinnenseite spürst.", "两膝一起倒": "Beide Knie fallen zusammen zur Seite", "中斜方肌": "Mittlerer Trapezmuskel", "主动悬挂": "Aktiver Hang", "主动悬挂开始，肩膀下沉；把膝盖收到髋以上，同时骨盆往上卷，停 1 秒；用 2 秒慢放，身体不前后荡。晃起来就停一下，等身体静止再做下一次。": "Starte im aktiven Hang, Schultern unten. Zieh die Knie über Hüfthöhe und roll dabei das Becken nach oben ein, 1 s halten, und senke in 2 s ab, ohne zu schwingen. Fängst du an zu schwingen, mach eine Pause, bis du ruhig bist, bevor die nächste Wiederholung kommt.", "举腿触杠": "Zehen zur Stange", "从挂直开始，手臂一直伸直，只用肩胛把身体往上带几厘米：肩膀往下、往后沉，停 1 秒，再慢慢放回挂直。肘一弯就变成了小引体，重来。": "Starte im gestreckten Hang und halte die Arme gestreckt; hebe dich nur mit den Schulterblättern ein paar Zentimeter: Schultern nach unten und hinten, 1 s halten, dann langsam zurück in den Hang. Beugen sich die Ellbogen, ist es ein kleiner Klimmzug geworden: Wiederholung neu beginnen.", "从箱子上跳起": "Von der Box abspringen", "伸直膝盖提起": "Knie strecken und anheben", "依据：4 周指力板训练让高水平抱石者的握力和悬挂成绩提高得比只抱石多 [R50]（只读到摘要）；大把手悬挂是正式指力训练前的适应，属于保守起步": "Grundlage: 4 Wochen Griffbrett-Training steigerten bei fortgeschrittenen Boulderern Griffkraft und Hangleistung stärker als Bouldern allein [R50] (nur Abstract gelesen); Hänge an großen Henkeln sind eine vorsichtige Gewöhnung ans Hängen vor dem eigentlichen Fingertraining", "依据：力量训练能提高攀岩者的握力和上肢力量 [R58]（只读到摘要）；不悬挂提拉是家里没有单杠和指力板时的替代，没有找到专门比较它的对照研究": "Grundlage: Krafttraining verbessert Griffkraft und Oberkörperkraft von Kletterern [R58] (nur Abstract gelesen); das Heben ohne Hängen ist der Ersatz, wenn du zu Hause keine Klimmzugstange oder kein Griffbrett hast, und ich habe keine kontrollierte Studie dazu gefunden", "依据：单腿动作肌电对比 [R10]（只读到摘要）；扶着门框做是单腿蹲的常见降阶": "Grundlage: Muskelaktivität bei einbeinigen Übungen [R10] (nur Abstract gelesen); sich an einem Türrahmen festzuhalten ist eine gängige Erleichterung der einbeinigen Kniebeuge", "依据：单腿动作肌电对比 [R10]（只读到摘要）；高台阶对应攀岩里的高位踩脚，箱子高度以能控制为准": "Grundlage: Muskelaktivität bei einbeinigen Übungen [R10] (nur Abstract gelesen); die hohe Stufe entspricht hohen Tritten beim Klettern; wähle eine Boxhöhe, die du kontrollieren kannst", "依据：带吊带的悬垂屈膝举腿，腹直肌和腹内外斜肌的激活在测试的动作里属于最高的一组 [R17]；等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（都只读到摘要）": "Grundlage: Das hängende Knieheben mit Schlingen gehörte bei den getesteten Übungen zu den höchsten für den geraden Bauchmuskel und beide schrägen Bauchmuskeln [R17]; isometrisches und dynamisches Rumpftraining verbesserten beide die kletterspezifischen Rumpftests von Kletterern [R42] (beide nur Abstract gelesen)", "依据：引体向上时背阔肌最活跃、其次是肱二头肌，正握时斜方肌下束更活跃 [R55]；几种握法的激活大体相近 [R56]（都只读到摘要）": "Grundlage: Beim Klimmzug ist der Latissimus am aktivsten, danach der Bizeps, und der Obergriff beansprucht den unteren Trapezmuskel stärker [R55]; die Aktivierung ist bei verschiedenen Griffen weitgehend ähnlich [R56] (beide nur Abstract gelesen)", "依据：引体向上的肌电 [R55][R56]（只读到摘要）；锁定悬停是攀岩训练的常见练法，没有找到专门研究它的论文": "Grundlage: Muskelaktivität beim Klimmzug [R55][R56] (nur Abstract gelesen); Lock-offs sind gängige Praxis im Klettertraining, und ich habe keine Studie dazu gefunden", "依据：引体向上的肌电 [R55]（只读到摘要）；做不了标准引体时先练离心是常见进阶，没有找到专门比较它的对照研究": "Grundlage: Muskelaktivität beim Klimmzug [R55] (nur Abstract gelesen); zuerst das Absenken zu trainieren ist eine gängige Steigerung vor dem vollen Klimmzug, und ich habe keine kontrollierte Vergleichsstudie dazu gefunden", "依据：引体向上的肌电 [R55]（只读到摘要）；弓箭手引体是单臂引体之前的进阶，没有找到专门研究它的论文": "Grundlage: Muskelaktivität beim Klimmzug [R55] (nur Abstract gelesen); der Archer-Klimmzug ist eine Vorstufe zum einarmigen Klimmzug, und ich habe keine Studie dazu gefunden", "依据：引体时背阔肌在几种握法里都最活跃，正握时斜方肌下束比反握更活跃 [R55]（只读到摘要）；肩胛引体是从引体里拆出来的入门练习，没有找到专门研究它的论文": "Grundlage: Der Latissimus ist bei jedem Klimmzuggriff der aktivste Muskel, und der Obergriff beansprucht den unteren Trapezmuskel stärker als der Untergriff [R55] (nur Abstract gelesen); der Schulterblatt-Klimmzug ist eine Anfängerübung, die aus dem Klimmzug herausgelöst wurde, und ich habe keine Studie dazu gefunden", "依据：悬垂屈膝举腿的腹肌激活 [R17]（只读到摘要；研究测的是带吊带的屈膝版，脚触杠没有找到专门的研究）": "Grundlage: Bauchmuskelaktivität beim hängenden Knieheben [R17] (nur Abstract gelesen; die Studie testete die Version mit Schlingen und gebeugten Knien, und ich habe keine Studie zu Toes to Bar gefunden)", "依据：护肩多练斜方肌中下束、少用上束 [R20]（只读到摘要）；弹力带拉开是常见做法，没有找到专门研究它的论文": "Grundlage: Für gesunde Schultern den mittleren und unteren Trapezmuskel trainieren und den oberen schonen [R20] (nur Abstract gelesen); das Auseinanderziehen des Bands ist gängige Praxis, und ich habe keine Studie dazu gefunden", "依据：按最大指力的 80–100% 练 4 周，最大指力提高了，60% 没有 [R52]；抓边的 crimp 握法时，屈指肌腱对 A2 滑车的压力最大 [R53]；滑车伤是攀岩最常见的伤 [R54]（以上只读到摘要）；用不同深度的边做最大悬挂 [R51]（只读到题目）": "Grundlage: 4 Wochen mit 80–100% der maximalen Fingerkraft steigerten die Maximalkraft, 60% nicht [R52]; beim Crimp-Griff an Leisten belastet die Beugesehne das A2-Ringband am stärksten [R53]; Ringbandverletzungen sind die häufigste Kletterverletzung [R54] (diese drei nur Abstract gelesen); maximale Hänge an Leisten unterschiedlicher Tiefe [R51] (nur Titel gelesen)", "依据：按最大指力约 80% 做的间歇悬挂，4 周后最大指力和耐力都提高了 [R52]（只读到摘要）；7 秒挂 3 秒歇是常用节奏，挂多久、歇多久没有统一标准": "Grundlage: 4 Wochen Intervallhänge mit etwa 80% der maximalen Fingerkraft verbesserten Maximalkraft und Ausdauer [R52] (nur Abstract gelesen); 7 s hängen, 3 s Pause ist ein gängiger Rhythmus, und es gibt keinen einheitlichen Standard für Hang- und Pausenzeiten", "依据：没有找到专门研究它的论文；侧向深蹲练髋的侧向活动度和内收肌，攀岩里高位侧踩脚会用到": "Grundlage: Ich habe keine Studie dazu gefunden; die seitliche Kniebeuge trainiert die seitliche Beweglichkeit der Hüfte und die Adduktoren, die hohe seitliche Tritte beim Klettern verlangen", "依据：没有找到专门研究它的论文；这是常见的热身活动，让髋和踝在后面的蹲、跨步之前先活动开": "Grundlage: Ich habe keine Studie dazu gefunden; es ist eine gängige Aufwärmübung, die Hüfte und Knöchel vor den folgenden Kniebeugen und Schritten lockert", "依据：没有找到专门研究它的论文；这是常见的髋旋转活动度练习": "Grundlage: Ich habe keine Studie dazu gefunden; es ist eine gängige Mobilitätsübung für die Hüftrotation", "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（只读到摘要）；L 撑是体操的基础练法，没有找到专门研究它的论文": "Grundlage: Isometrisches und dynamisches Rumpftraining verbesserten beide die kletterspezifischen Rumpftests von Kletterern [R42] (nur Abstract gelesen); der L-Sitz ist eine Grundübung im Turnen, und ich habe keine Studie dazu gefunden", "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（只读到摘要）；团身前水平是体操和攀岩的常见练法，没有找到专门研究它的论文": "Grundlage: Isometrisches und dynamisches Rumpftraining verbesserten beide die kletterspezifischen Rumpftests von Kletterern [R42] (nur Abstract gelesen); der Front Lever mit angezogenen Knien ist gängige Praxis im Turnen und Klettern, und ich habe keine Studie dazu gefunden", "依据：肩是攀岩第二常见的伤处 [R46][R47]（都只读到摘要）；挂杠时把肩胛往下沉是常见的入门做法，没有找到专门研究它的论文": "Grundlage: Die Schulter ist die zweithäufigste Verletzungsstelle beim Klettern [R46][R47] (beide nur Abstract gelesen); die Schulterblätter beim Hängen nach unten zu setzen ist eine gängige Anfängerpraxis, und ich habe keine Studie dazu gefunden", "倒向右侧": "Knie nach rechts", "倒向左侧": "Knie nach links", "停 1 秒": "Halten 1 s", "停住呼吸": "Halten und atmen", "停住，身体不晃": "Halten, Körper ruhig", "前臂屈肌": "Unterarmbeuger", "半握提住 7 秒": "Halber Crimp, 7 s halten", "半握最大悬挂": "Max-Hang im halben Crimp", "半握，拇指不压上去": "Halber Crimp, Daumen nicht aufdrücken", "双手扶住门框或器械架，单腿站，另一条腿往前伸；用 3 秒慢慢蹲到能控制的最低处，脚跟踩实、膝盖对准脚尖，停一下，用手帮一点忙站起来。随着变强手上越来越轻。": "Halte dich mit beiden Händen an einem Türrahmen oder einem Gestell fest, steh auf einem Bein und streck das andere nach vorn. Beug dich in 3 s langsam so tief, wie du es kontrollieren kannst, Ferse unten und Knie über den Zehen, kurz halten, dann steh mit etwas Hilfe der Hände auf. Mit wachsender Kraft brauchst du die Hände immer weniger.", "双手握住两个双杠架（或两块瑜伽砖），手臂伸直、肩膀往下压，把屁股撑离地面；两腿并拢伸直抬到和地面平行。做不到就屈膝团身撑，或者一次只伸直一条腿。保持住，正常呼吸。": "Greif zwei Parallettes (oder zwei Yogablöcke), die Arme gestreckt und die Schultern nach unten gedrückt, und heb das Gesäß vom Boden; halte die Beine zusammen, gestreckt und waagerecht. Wenn das noch nicht geht, zieh die Knie an oder streck jeweils nur ein Bein. Halte die Position und atme normal.", "双手正握单杠，约与肩同宽，先挂直；再把肩膀从耳朵边往下拉、胸口微微挺起，手臂一直伸直，身体不晃。正常呼吸，挂满时间就下来。肩膀或手指疼就停。": "Greif die Stange im Obergriff, etwa schulterbreit, und häng dich gerade hin. Zieh dann die Schultern von den Ohren weg nach unten und heb die Brust leicht; die Arme bleiben gestreckt, der Körper ruhig. Atme normal und komm herunter, wenn die Zeit um ist. Hör auf, wenn Schultern oder Finger wehtun.", "双脚比肩稍宽、脚尖微微朝外，蹲到最低，脚跟踩实；双手在胸前合掌，用手肘把膝盖往外撑，胸口抬起，慢慢左右挪一挪重心。哪里卡住就停在那里多呼吸几次，别硬压。": "Füße etwas breiter als schulterbreit, Zehen leicht nach außen; geh ganz nach unten in die Hocke, Fersen flach am Boden. Handflächen vor der Brust zusammen, drück mit den Ellbogen die Knie nach außen, heb die Brust und verlagere dein Gewicht langsam von Seite zu Seite. Wo es klemmt, bleib dort und atme ein paar Mal; erzwing nichts.", "只手": "Hand", "右手": "Rechte Hand", "右脚在上": "Rechter Fuß oben", "哥萨克蹲": "Cossack Squat", "回到中间": "Zurück in die Mitte", "团身前水平": "Angehockter Front Lever", "坐在地上，两脚比肩宽踩地，双手撑在身后；两个膝盖一起慢慢倒向一侧，尽量贴近地面，停住呼吸两次，再一起转到另一侧。上身尽量坐直，不是靠手往后撑。髋前面夹着疼就缩小幅度。": "Setz dich auf den Boden, die Füße breiter als die Schultern aufgestellt, die Hände hinter dir aufgestützt. Lass beide Knie langsam zu einer Seite fallen, so nah am Boden, wie sie kommen, halte zwei Atemzüge, dann schwing beide zur anderen Seite. Sitz so aufrecht wie möglich, statt dich auf die Hände zurückzulehnen. Wenn es vorn an der Hüfte klemmt, mach die Bewegung kleiner.", "大把手悬挂": "Jug-Hang", "大边或好抓的边，挂 7 秒、踩回箱子休息 3 秒，算 1 次，连做 6 次是一组。选一个最后一次还能挂稳的难度，不追求挂到力竭。手指有一点疼或者握不住了就停。": "An einer großen, bequemen Leiste: 7 s hängen, zurück auf die Box steigen und 3 s ruhen; das ist eine Wiederholung, und 6 hintereinander sind ein Satz. Wähl einen Griff, an dem du bei der letzten Wiederholung noch sicher hängen kannst; hänge nie bis zum Muskelversagen. Hör bei jedem Fingerschmerz auf oder wenn du dich nicht mehr halten kannst.", "家里没有单杠或指力板时用。一只手用半握抓住一块带边的木块，木块下面挂重物（水壶、哑铃都行），重物放在凳子上；膝盖微屈、手臂伸直，伸直膝盖把重物提离凳面几厘米，提住 7 秒再放下。手臂一直伸直，不弯肘、不耸肩。从很轻的重量起步，手指疼就停。": "Für zu Hause, wenn du keine Stange oder kein Griffbrett hast. Halte einen Holzblock mit Kante im halben Crimp, daran hängt ein Gewicht (ein Wasserkanister oder eine Kurzhantel), das auf einem Hocker steht. Mit leicht gebeugten Knien und gestrecktem Arm streckst du die Knie und hebst das Gewicht einige Zentimeter vom Hocker, hältst 7 s und setzt es wieder ab. Der Arm bleibt gestreckt: kein gebeugter Ellbogen, keine hochgezogenen Schultern. Fang sehr leicht an und hör auf, wenn die Finger wehtun.", "小腿后侧": "Waden", "屁股离地": "Gesäß vom Boden", "屈膝挂上": "Knie gebeugt, einhängen", "屈膝放下": "Zum Absenken die Knie beugen", "屈膝，脚离开箱子": "Knie gebeugt, Füße von der Box", "左手": "Linke Hand", "左脚在上": "Linker Fuß oben", "幅度能控制就好": "Nur so weit, wie du es kontrollierst", "弓箭手引体": "Bogenschützen-Klimmzug", "引体向上": "Klimmzug", "张开": "Öffnen", "弹力带拉开": "Widerstandsband auseinanderziehen", "悬垂屈膝举腿": "Hängendes Knieheben", "悬垂屈膝举腿能稳做 10 次再练这个。手臂伸直、肩膀往下压杠，上身往后倒，腿伸直举起让脚背碰到杠；用 3 秒慢放回垂直，不甩、不蹬。碰不到就举到能控制的高度。": "Fang hiermit an, wenn du 10 saubere hängende Knieheben schaffst. Arme gestreckt, drück die Stange mit den Schultern nach unten, lass den Oberkörper nach hinten kippen und heb die gestreckten Beine, bis die Fußrücken die Stange berühren; senk sie in 3 s zurück in die Senkrechte, ohne Schwung, ohne Tritt. Kommst du nicht bis zur Stange, heb nur so hoch, wie du es kontrollieren kannst.", "悬垂开始，手臂伸直，肩膀往下压杠，把身体翻成脸朝上、背和地面平行，膝盖收到胸前。保持住，正常呼吸。背平不下来就先只练抬到能控制的角度；肩膀前面疼就停。": "Starte im Hang, Arme gestreckt, drück die Stange mit den Schultern nach unten und dreh den Körper mit dem Gesicht nach oben, bis der Rücken waagerecht ist und die Knie an der Brust sind. Halte die Position und atme normal. Wird der Rücken noch nicht waagerecht, geh nur so weit hoch, wie du es kontrollieren kannst; hör auf, wenn die Schulter vorn wehtut.", "慢慢回到中间": "Langsam zurück in die Mitte", "慢慢左右挪": "Langsam von Seite zu Seite verlagern", "慢慢放": "Langsam absenken", "慢慢放回挂直": "Langsam zurück in den gestreckten Hang", "慢慢放松": "Langsam loslassen", "慢慢蹲下": "Langsam in die Hocke gehen", "慢放 4 秒": "In 4 s absenken", "慢放到底": "Langsam ganz absenken", "手可以不松开": "Hände können dranbleiben", "手指伸肌": "Fingerstrecken", "手指尽力张开": "Finger weit spreizen", "手肘把膝盖撑开": "Ellbogen drücken die Knie auseinander", "手肘贴身": "Ellbogen am Körper", "手腕平直": "Handgelenke gerade", "手臂一直伸直": "Arme bleiben gestreckt", "手臂下压杠": "Arme drücken die Stange nach unten", "手臂伸直": "Arme gestreckt", "手臂伸直下压": "Gestreckte Arme drücken nach unten", "手臂伸直不锁死": "Arme gestreckt, nicht durchgedrückt", "把一根橡皮筋或弹力指环套在五个指尖上，手肘贴身、小臂向前；手指尽力张开，停 1 秒，再慢慢合上。手腕保持平直，不往下折。攀岩主要练屈指，这个用来平衡。": "Leg ein Gummiband oder einen Fingerring um alle fünf Fingerspitzen, Ellbogen am Körper, Unterarme nach vorn. Spreize die Finger so weit du kannst, halte 1 s und schließe sie dann langsam. Halte die Handgelenke gerade, lass sie nicht nach unten knicken. Klettern trainiert vor allem die Fingerbeuger; das hier gleicht sie aus.", "拉到一字": "Zu einem T auseinanderziehen", "拉到顶": "Ganz nach oben ziehen", "拉向一侧": "Zu einer Seite ziehen", "拉向右手": "Zur rechten Hand", "拉向左手": "Zur linken Hand", "拉向这只手": "Zu dieser Hand ziehen", "拉开": "Auseinanderziehen", "挂 7 秒": "7 s hängen", "挂上": "Einhängen", "挂住": "Hängen", "指伸肌": "Fingerstrecker", "指浅屈肌": "Oberflächlicher Fingerbeuger", "指深屈肌": "Tiefer Fingerbeuger", "推回中间": "Zurück in die Mitte drücken", "提住": "Oben halten", "提起": "Anheben", "握距比肩宽很多；把身体拉向一只手，另一只手臂沿着杠子慢慢伸直，只帮一点忙；到顶停一下再慢放回中间。能做 5 个标准引体再练这个；拉不到顶就只拉到一半。": "Greif deutlich weiter als schulterbreit. Zieh dich zu einer Hand hin, während sich der andere Arm langsam an der Stange entlang streckt und nur ein wenig hilft; halte oben kurz und senk dich dann langsam zurück in die Mitte. Fang damit an, wenn du 5 saubere Klimmzüge schaffst; kommst du nicht ganz hoch, zieh nur bis zur Hälfte.", "放到臂直、肩不松": "Arme gestreckt, Schultern bleiben fest", "整只手握住大把手": "Ganze Hand um den Henkel", "斜方肌": "Trapezmuskel", "正握与肩同宽，从主动悬挂开始：先沉肩，再把肘往下、往身体两侧拉，下巴过杠，停一下；用 2–3 秒放回到手臂伸直但肩膀不松。腿并拢、核心收紧，不蹬腿、不甩身体。": "Obergriff, schulterbreit, Start im aktiven Hang: Zieh zuerst die Schultern nach unten, zieh dann die Ellbogen nach unten und zu den Seiten, bis das Kinn über der Stange ist, und halte kurz. Lass dich in 2–3 s bis zu gestreckten Armen ab, ohne die Schultern locker zu lassen. Beine zusammen, Rumpf angespannt, nicht treten oder schwingen.", "正握与肩同宽，拉到下巴过杠停 3 秒；慢慢降到手肘约 90° 再停 3 秒；最后慢放到手臂伸直。停住的时候身体不晃、肩膀不耸。停不满 3 秒就只做顶端那一停。": "Obergriff, schulterbreit: Zieh dich hoch, bis das Kinn über der Stange ist, und halte 3 s; senk dich langsam, bis die Ellbogen etwa 90° gebeugt sind, und halte noch einmal 3 s; senk dich dann langsam bis zu gestreckten Armen. Bleib beim Halten ruhig und halte die Schultern unten. Schaffst du keine 3 s, mach nur das Halten oben.", "深蹲开髋": "Tiefe Hocke mit Hüftöffnung", "疼就停": "Bei Schmerz aufhören", "离心引体": "Exzentrischer Klimmzug", "站在单杠下的箱子上，正握与肩同宽，跳或踩到下巴过杠的位置，停 1 秒；然后用 4 秒匀速放下到手臂伸直，全程肩膀不松。脚踩回箱子再做下一次，不在底部直接往上拉。": "Steh auf einer Box unter der Stange, Obergriff, schulterbreit; spring oder steig hoch in die Position mit dem Kinn über der Stange und halte 1 s. Senk dich dann in 4 s gleichmäßig bis zu gestreckten Armen, die Schultern die ganze Zeit fest. Stell die Füße wieder auf die Box, bevor du die nächste Wiederholung machst, statt unten hochzuziehen.", "站在指力板下的箱子上，双手抓住最深、最好抓的大把手，约与肩同宽；屈膝把脚抬离箱子，挂住。肩膀往下沉、手臂伸直但不锁死。手指或手腕有一点疼就踩回箱子。": "Steh auf der Box unter dem Griffbrett, greif mit beiden Händen die tiefsten, am leichtesten zu haltenden Henkel, etwa schulterbreit; beug die Knie, heb die Füße von der Box und häng dich ein. Schultern nach unten, Arme gestreckt, aber nicht durchgedrückt. Bei jedem Schmerz in Fingern oder Handgelenken: zurück auf die Box.", "站直": "Aufrecht stehen", "站直，双手与肩同宽握住弹力带举到胸前，手臂伸直；把带子向两边拉开到手臂成一字，肩胛往中间夹、往下沉，停 1 秒，再慢慢收回。身体不后仰，肩膀不耸。": "Steh aufrecht und halte ein Widerstandsband auf Brusthöhe, Hände schulterbreit, Arme gestreckt. Zieh das Band auseinander, bis die Arme ein T bilden, Schulterblätter zusammen und nach unten; halte 1 s und führ es dann langsam zurück. Nicht nach hinten lehnen, Schultern nicht hochziehen.", "肘不弯": "Ellbogen bleiben gestreckt", "肘往下、往两侧拉": "Ellbogen nach unten und außen", "肘往下拉": "Ellbogen nach unten ziehen", "肩往下沉": "Schultern nach unten", "肩胛引体": "Schulterblatt-Klimmzug", "肩胛往下沉": "Schulterblätter nach unten", "肩胛往中间夹": "Schulterblätter zusammenpressen", "肩膀下沉": "Schultern nach unten", "肩膀不松": "Schultern bleiben fest", "肩膀不耸": "Schultern nicht hochziehen", "肩膀往下压": "Schultern nach unten drücken", "肩膀往下沉": "Schultern nach unten", "肩膀远离耳朵": "Schultern weg von den Ohren", "肩袖": "Rotatorenmanschette", "肱肌": "Oberarmmuskel (Brachialis)", "背和地面平行": "Rücken parallel zum Boden", "胸口微微挺起": "Brust leicht anheben", "胸口微挺": "Brust leicht heben", "胸口抬起": "Brust heben", "脚尖朝上": "Zehen nach oben", "脚背碰杠": "Füße berühren die Stange", "脚触杠": "Toes to Bar", "腿伸直": "Beine gestreckt", "腿伸直并拢": "Beine gestreckt und zusammen", "腿发力站起": "Mit dem Bein aufstehen", "腿并拢": "Beine zusammen", "腿并拢不蹬": "Beine zusammen, nicht treten", "膝盖倒向另一侧": "Knie zur anderen Seite", "膝盖对准脚尖": "Knie genau über den Zehen", "膝盖收到胸前": "Knie zur Brust", "膝盖收过髋": "Knie über die Hüfte", "跳到顶端": "Nach oben springen", "踩回箱子": "Zurück auf die Box", "踩回箱子休息 3 秒": "Auf der Box 3 s Pause", "蹲向一侧": "Zur Seite in die Hocke", "蹲向右": "Nach rechts", "蹲向左": "Nach links", "身体不后仰": "Nicht nach hinten lehnen", "身体不扭": "Nicht verdrehen", "身体不晃": "Körper ruhig", "身体不荡": "Kein Schwingen", "辅助单腿蹲": "Unterstützte Einbein-Kniebeuge", "这只手臂伸直": "Dieser Arm wird gestreckt", "锁定悬停": "Lock-off", "降到 90°": "Bis 90° absenken", "顶端停": "Oben halten", "顶端停 1 秒": "Oben 1 s halten", "骨盆往上卷": "Becken nach oben einrollen", "髋内旋肌群": "Hüftinnenrotatoren", "髋外旋肌群": "Hüftaußenrotatoren", "高抬腿上台阶": "Hoher Step-up", "上墙之前": "Vor der Wand", "减量": "Entlastung", "加课": "Mehr Einheiten", "加频": "Häufiger", "岩馆·拉力": "Kletterhalle · Ziehen", "岩馆·指力": "Kletterhalle · Finger", "岩馆·核心": "Kletterhalle · Rumpf", "岩馆·热身": "Kletterhalle · Aufwärmen", "岩馆·髋腿": "Kletterhalle · Hüfte & Beine", "岩馆四周": "Vier Wochen in der Kletterhalle", "悬垂张力": "Spannung im Hang", "拉力进阶": "Zugkraft", "指力板": "Griffbrett", "高脚开髋": "Füße hoch, Hüfte öffnen", "适应": "Eingewöhnen", "按一周爬 2 次来排：每次上墙前做「上墙之前」，另外每周 2 天补强，第 4 周减量。这是实践安排，不是研究里的方案。": "Ausgelegt auf zweimal Klettern pro Woche: Mach vor jedem Klettern „Vor der Wand“, dazu 2 Krafttage pro Woche und in Woche 4 eine Entlastung. Ein praktischer Plan, kein Protokoll aus einer Studie.", "每次爬之前做「上墙之前」和「手指热身」；另外两天各做一节「拉力进阶」和「推拉平衡」。引体做不满 5 个就只做离心和锁定顶端那一停；指力只挂大把手（「指力板」的第一个动作，做完就收）。": "Mach vor jedem Klettern „Vor der Wand“ und „Finger aufwärmen“; an zwei weiteren Tagen je eine Einheit „Zugkraft“ und „Push-Pull-Balance“. Schaffst du keine 5 Klimmzüge, mach nur die exzentrischen Wiederholungen und das Halten oben im Lock-off; für die Finger nur das Hängen am Henkel (die erste Übung von „Griffbrett“, danach Schluss).", "每节课只做一半组数（做完就按 → 跳过），这周不练指力和悬垂，让手指和肩缓一缓；下一轮从第 2 周开始。": "Mach in jeder Einheit nur die Hälfte der Sätze (danach → drücken zum Überspringen) und diese Woche kein Finger- und Hängetraining, damit sich Finger und Schultern erholen; die nächste Runde beginnt mit Woche 2.", "补强的两天：一天「拉力进阶」，满足指力门槛就先做「指力板」再拉；另一天「悬垂张力」加「高脚开髋」。不满足门槛的继续只挂大把手。": "Die zwei Krafttage: ein Tag „Zugkraft“, mit dem „Griffbrett“ zuerst, wenn du die Fingerkraft-Voraussetzung erfüllst; der andere „Spannung im Hang“ plus „Füße hoch, Hüfte öffnen“. Wenn du die Voraussetzung noch nicht erfüllst, bleib beim Hängen an großen Griffen.", "课和第 2 周一样，「拉力进阶」加到 2 次、隔至少 2 天，第二次换成「推拉平衡」也行；「指力板」最多 2 次、隔 48 小时。手指或肩有一点不舒服就退回第 2 周。": "Gleiche Einheiten wie in Woche 2, mit „Zugkraft“ zweimal, mindestens 2 Tage Abstand (das zweite Mal kann auch „Push-Pull-Balance“ sein); „Griffbrett“ höchstens zweimal, 48 Stunden Abstand. Bei Beschwerden in Fingern oder Schultern geh zurück zu Woche 2.", "上场之前": "Vor dem Spiel", "离地": "Vom Boden lösen", "膝盖铠甲": "Knie-Rüstung", "第一步": "Erster Schritt", "抗旋转": "Anti-Rotation", "球场·热身": "Basketballplatz · Aufwärmen", "球场·弹跳": "Basketballplatz · Sprünge", "球场·落地": "Basketballplatz · Landung", "球场·变向": "Basketballplatz · Richtungswechsel", "球场·核心": "Basketballplatz · Rumpf", "球场四周": "Vier Wochen auf dem Basketballplatz", "加跳": "Mehr Sprünge", "按一周打 1–2 次球来排：每次上场前做「上场之前」，另外每周 2 天补强；跳跃课一周最多 2 节，第 4 周减量。这是实践安排，不是研究里的方案。": "Ausgelegt auf ein- bis zweimal Spielen pro Woche: Mach vor jedem Spiel „Vor dem Spiel“, dazu 2 Krafttage pro Woche, höchstens 2 Sprungeinheiten pro Woche und in Woche 4 eine Entlastung. Ein praktischer Plan, kein Protokoll aus einer Studie.", "每次打球前做「上场之前」；另外两天各做一节「膝盖铠甲」和「抗旋转」。这周先不跳：北欧腿弯举第一次做完，腿酸两三天很正常。": "Mach vor jedem Spiel „Vor dem Spiel“; an zwei weiteren Tagen je eine Einheit „Knie-Rüstung“ und „Anti-Rotation“. Diese Woche noch keine Sprünge: Nach den ersten Nordic Curls sind zwei, drei Tage Muskelkater in den Beinen normal.", "补强的两天：一天「离地」，先只做反向跳、跳箱和倒数第二步，跳深、单腿跨跳和团身跳先跳过（按 → 跳到下一个动作）；另一天「膝盖铠甲」加「抗旋转」。": "Die zwei Krafttage: ein Tag „Vom Boden lösen“, vorerst nur mit Countermovement Jumps, Box Jumps und dem vorletzten Schritt, ohne Drop Jumps, Sprungläufe und Hocksprünge (drücke → für die nächste Übung); der andere „Knie-Rüstung“ plus „Anti-Rotation“.", "补强的两天：一天「离地」全做（跳深从 30 cm 左右的低箱开始）再接「第一步」，另一天「膝盖铠甲」加「抗旋转」。比赛当天和前一天不跳；膝盖或跟腱有一点不舒服就退回第 2 周。": "Die zwei Krafttage: ein Tag alles aus „Vom Boden lösen“ (Drop Jumps von einer niedrigen Box mit etwa 30 cm) und danach „Erster Schritt“, der andere „Knie-Rüstung“ plus „Anti-Rotation“. Am Spieltag und am Tag davor keine Sprünge; bei Beschwerden in Knie oder Achillessehne geh zurück zu Woche 2.", "每节课只做一半组数（做完就按 → 跳过），这周不跳，让膝盖和跟腱缓一缓；下一轮从第 2 周开始。": "Mach in jeder Einheit nur die Hälfte der Sätze (danach → drücken zum Überspringen) und diese Woche keine Sprünge, damit sich Knie und Achillessehnen erholen; die nächste Runde beginnt mit Woche 2.", "✕ 一迈步就站直了": "✕ Beim ersten Schritt aufrichten", "✕ 上身往前扑": "✕ Brust kippt nach vorn", "✕ 先站直了再跑": "✕ Erst aufrichten, dann loslaufen", "✕ 前膝内扣": "✕ Vorderes Knie fällt nach innen", "✕ 只用手臂，髋没转": "✕ Nur die Arme, die Hüfte dreht nicht mit", "✕ 屁股后坐、上身前趴": "✕ Gesäß schießt nach hinten, Brust kippt nach vorn", "✕ 屁股往后撅、髋弯了": "✕ Gesäß streckt sich nach hinten, Hüfte knickt ein", "✕ 屁股离墙、屈膝借力": "✕ Hüfte löst sich von der Wand, Knie beugen zur Hilfe", "✕ 弯腰去够膝盖": "✕ Nach vorn beugen, um die Knie zu erreichen", "✕ 步子短、髋没降": "✕ Kurzer Schritt, Hüfte sinkt nicht ab", "✕ 站高了、手放下来": "✕ Zu aufrecht, Hände sinken ab", "✕ 箱子太高，落成深蹲": "✕ Box zu hoch, Landung in tiefer Hocke", "✕ 脚跟砸地、蹲太深": "✕ Fersen knallen auf den Boden, Hocke zu tief", "✕ 膝盖伸直了": "✕ Knie sind durchgestreckt", "✕ 膝盖往前跑、小腿没竖直": "✕ Knie wandern nach vorn, Schienbeine nicht senkrecht", "✕ 触地太久、蹲太深": "✕ Zu lange am Boden, Hocke zu tief", "✕ 起身、两脚并拢": "✕ Aufrichten, Füße zusammen", "✕ 身体往负重一侧歪": "✕ Zur belasteten Seite lehnen", "✕ 身体被带子拉着转": "✕ Das Band dreht den Körper mit", "一只手提一只较重的哑铃或壶铃垂在身体侧面，另一只手自然摆动；站直，肩膀放平，不往负重那边歪，也不往另一边倒；小步慢慢走，正常呼吸。走完一侧换手。腰疼或者握不住了就放下。": "Halte eine schwerere Kurzhantel oder Kettlebell in einer Hand seitlich am Körper hängend, der andere Arm schwingt locker mit. Steh aufrecht, Schultern waagerecht, lehne dich weder zur belasteten Seite noch zur anderen. Geh mit kleinen, langsamen Schritten und atme normal. Wechsle nach jeder Seite die Hand. Stell das Gewicht ab, wenn der untere Rücken schmerzt oder du nicht mehr halten kannst.", "一只脚一只脚走下来": "Fuß für Fuß hinuntergehen", "一碰地就跳": "Sofort abspringen, sobald du den Boden berührst", "一触地就跳": "Spring ab, sobald du aufsetzt", "上身低，往前倾": "Oberkörper tief, nach vorn geneigt", "上身保持直立": "Oberkörper bleibt aufrecht", "上身直立，正常呼吸": "Oberkörper aufrecht, normal atmen", "上身稍微前倾": "Oberkörper leicht nach vorn geneigt", "上身转向前腿": "Oberkörper dreht zum vorderen Bein", "下沉蓄力": "Absinken und Spannung aufbauen", "下蹲摆臂": "Hocke, Arme schwingen", "两脚比肩宽很多，屈髋屈膝把重心压低，背挺直、抬头看前方，双手张开（一只手高、一只手低）；朝移动方向的脚先迈，另一只脚蹬地推过去再跟上，两脚不并拢、不交叉，头的高度不变。累到姿态变高就先停一下。脚踝、膝盖或腹股沟疼就停。": "Füße viel breiter als die Schultern. Beuge Hüfte und Knie, um den Schwerpunkt tief zu halten, Rücken gerade, Kopf oben mit Blick nach vorn, Hände seitlich ausgestreckt (eine hoch, eine tief). Setz zuerst den Fuß in Bewegungsrichtung, drück dich mit dem anderen Fuß ab, gleite hinüber und zieh ihn nach; die Füße kommen weder zusammen noch kreuzen sie sich, die Kopfhöhe bleibt gleich. Mach eine Pause, wenn du müde wirst und dein Stand höher wird. Stopp bei Schmerzen im Knöchel, Knie oder in der Leiste.", "交叉步启动": "Start mit Kreuzschritt", "依据：12 周加练药球的高中棒球运动员，躯干转体力量提高得更多 [R69]（49 人的随机对照试验；只读到摘要）": "Grundlage: 12 Wochen zusätzliches Medizinballtraining steigerten bei Baseballspielern an der High School die Rotationskraft des Rumpfs stärker [R69] (randomisierte kontrollierte Studie mit 49 Personen; nur Abstract gelesen)", "依据：一次等长收缩当场减轻了髌腱痛，至少维持 45 分钟 [R35]（只读到摘要；6 名排球运动员在实验室里做的，不是西班牙蹲）；西班牙蹲本身没有找到专门研究它的论文": "Grundlage: Eine einzelne isometrische Anspannung linderte den Patellasehnenschmerz sofort, mindestens 45 Minuten lang [R35] (nur Abstract gelesen; im Labor mit 6 Volleyballspielern, nicht mit der Spanischen Kniebeuge); zur Spanischen Kniebeuge selbst wurde keine eigene Studie gefunden", "依据：侧步、交叉步和分腿步几种变向技术的力学差别和教学要点 [R66]（只读到摘要）": "Grundlage: die mechanischen Unterschiede und Lernhinweise mehrerer Richtungswechsel-Techniken, Seitschritt, Kreuzschritt und Split Step [R66] (nur Abstract gelesen)", "依据：几种大力士项目（包括单侧负重行走）对躯干肌肉的要求和常规举重不一样 [R67]（只读到摘要）": "Grundlage: Mehrere Strongman-Disziplinen (darunter das einseitig belastete Tragen) fordern die Rumpfmuskeln anders als normales Heben [R67] (nur Abstract gelesen)", "依据：包含北欧腿弯举的预防计划，大约让腘绳肌拉伤减少了一半 [R61]（只读到摘要；荟萃分析看的是包含它的整套计划）": "Grundlage: Vorbeugeprogramme mit Nordic Curl halbierten die Zerrungen der hinteren Oberschenkelmuskeln etwa [R61] (nur Abstract gelesen; die Metaanalyse betrachtete ganze Programme, die ihn enthalten)", "依据：变向越急、越快，膝关节受力越大，减速是其中的关键 [R65]（只读到摘要）；急停弓步是练减速的常见做法，没有找到专门研究它的论文": "Grundlage: Je schärfer und schneller der Richtungswechsel, desto größer die Kniebelastung, und das Abbremsen ist der entscheidende Teil [R65] (nur Abstract gelesen); der abbremsende Ausfallschritt ist eine gängige Art, das Abbremsen zu trainieren, und eine eigene Studie dazu wurde nicht gefunden", "依据：在 25° 斜板上做离心深蹲，比平地深蹲更能减轻髌腱痛 [R62]（17 名患者的非随机预试验）；斜板离心深蹲和重负荷慢速力量训练都改善了髌腱病 [R63]；斜板 15° 以上时，单腿蹲的膝关节力矩增加约 40%，髋和踝的力矩下降 [R64]（5 人）（以上只读到摘要）": "Grundlage: Exzentrische Kniebeugen auf einem 25°-Schrägbrett linderten den Patellasehnenschmerz stärker als Kniebeugen auf ebenem Boden [R62] (nicht randomisierte Pilotstudie mit 17 Patienten); exzentrische Kniebeugen auf dem Schrägbrett und schweres, langsames Krafttraining besserten beide die Patellasehnenerkrankung [R63]; bei einem Brett ab 15° steigt das Kniemoment bei der einbeinigen Kniebeuge um etwa 40%, während die Momente in Hüfte und Knöchel sinken [R64] (5 Personen) (alles nur Abstract gelesen)", "依据：增强式训练提高了纵跳高度 [R59]（只读到摘要）；团身跳本身没有找到专门研究它的论文": "Grundlage: Plyometrisches Training steigerte die Sprunghöhe [R59] (nur Abstract gelesen); zum Hocksprung selbst wurde keine eigene Studie gefunden", "依据：增强式训练提高了纵跳高度 [R59]（只读到摘要；跳箱是其中常见的一种，没有单独比较）；跳上去、走下来是常见做法，没有找到专门研究它的论文": "Grundlage: Plyometrisches Training steigerte die Sprunghöhe [R59] (nur Abstract gelesen; Box Jumps sind eine gängige Form davon, nicht einzeln verglichen); hochspringen und hinuntergehen ist gängige Praxis, und eine Studie dazu wurde nicht gefunden", "依据：增强式训练提高了纵跳高度 [R59]；做过专门跳跃训练的女运动员膝伤率更低 [R37]（都只读到摘要；后者不是随机分组）；单腿跨跳本身没有找到专门研究它的论文": "Grundlage: Plyometrisches Training steigerte die Sprunghöhe [R59]; Sportlerinnen mit eigenem Sprungtraining hatten weniger Knieverletzungen [R37] (beide nur Abstract gelesen; Letzteres war nicht randomisiert); zum einbeinigen Weitsprung selbst wurde keine eigene Studie gefunden", "依据：增强式训练让纵跳高度平均提高，反向跳约 8.7%，带摆臂的反向跳约 7.5% [R59]；做过专门跳跃训练的女运动员膝伤率更低 [R37]（都只读到摘要；后者不是随机分组）": "Grundlage: Plyometrisches Training steigerte die Sprunghöhe im Schnitt, beim Countermovement Jump um etwa 8.7%, beim Countermovement Jump mit Armschwung um etwa 7.5% [R59]; Sportlerinnen mit eigenem Sprungtraining hatten weniger Knieverletzungen [R37] (beide nur Abstract gelesen; Letzteres war nicht randomisiert)", "依据：增强式（跳跃）训练让纵跳高度提高，反向跳平均约 8.7% [R59]（只读到摘要；没有单独看踝弹跳）；踝弹跳是常见的跳跃热身，没有找到专门研究它的论文": "Grundlage: Plyometrisches (Sprung-)Training steigerte die Sprunghöhe, beim Countermovement Jump im Schnitt um etwa 8.7% [R59] (nur Abstract gelesen; der Ankle Pogo wurde nicht einzeln betrachtet); der Ankle Pogo ist ein gängiges Sprung-Aufwärmen, und eine Studie dazu wurde nicht gefunden", "依据：屈膝 45° 提踵时，比目鱼肌的活动比直膝时稍多、腓肠肌稍少 [R68]（48 名成人；只读到摘要）；提踵时小腿肌肉的肌电 [R23]": "Grundlage: Beim Wadenheben mit gebeugtem Knie (45°) ist die Aktivität des Schollenmuskels etwas höher und die des Zwillingswadenmuskels etwas niedriger als mit gestreckten Knien [R68] (48 Erwachsene; nur Abstract gelesen); EMG der Wadenmuskeln beim Wadenheben [R23]", "依据：没有找到专门研究侧滑步的论文；它是篮球防守的基本步法，放在热身里让髋、膝、踝先适应侧向移动。成套的热身计划（FIFA 11+）降低了青少年精英男篮球员的受伤率 [R38]（只读到摘要；看的是整套计划）": "Grundlage: Zum Seitwärts-Shuffle wurde keine eigene Studie gefunden; es ist ein grundlegender Verteidigungsschritt im Basketball und lässt Hüfte, Knie und Knöchel sich beim Aufwärmen zuerst an Seitwärtsbewegungen gewöhnen. Ein vollständiges Aufwärmprogramm (FIFA 11+) senkte die Verletzungsrate bei jungen männlichen Elite-Basketballspielern [R38] (nur Abstract gelesen; betrachtet wurde das ganze Programm)", "依据：没有找到专门研究助跑起跳步法的论文；倒数第二步长而低、最后一步短而快，是跳高和篮球起跳常教的节奏，这里是实践做法": "Grundlage: Zu den Absprungschritten nach dem Anlauf wurde keine eigene Studie gefunden; ein langer, flacher vorletzter Schritt und ein kurzer, schneller letzter Schritt ist der Rhythmus, der beim Absprung im Hochsprung und Basketball üblicherweise gelehrt wird, es ist also eine Praxiswahl", "依据：没有找到专门研究半跪启动的论文；它把加速的第一步单独拿出来练，是常见的启动练习": "Grundlage: Zum Start aus dem halben Kniestand wurde keine eigene Studie gefunden; er isoliert den ersten Beschleunigungsschritt und ist eine gängige Startübung", "依据：没有找到专门研究它的论文；它练小腿前侧，和练小腿后侧的提踵相对，是常见的辅助练习": "Grundlage: Zu dieser Übung wurde keine Studie gefunden; sie trainiert die Vorderseite des Unterschenkels, das Gegenstück zum Wadenheben für die Rückseite, und ist eine gängige Zusatzübung", "依据：没有找到专门研究帕洛夫推的论文；抗旋转属于脊柱稳定练习，进阶思路参考 [R15]（只读到摘要）": "Grundlage: Zum Pallof Press wurde keine eigene Studie gefunden; Anti-Rotation gehört zur Wirbelsäulenstabilisierung, und die Ideen zur Steigerung stützen sich auf [R15] (nur Abstract gelesen)", "依据：没有找到专门研究弓步转体的论文；它是常见的动态热身动作。成套的热身计划（FIFA 11+）降低了青少年精英男篮球员的受伤率 [R38]（只读到摘要；看的是整套计划，不是这一个动作）": "Grundlage: Zum Ausfallschritt mit Drehung wurde keine eigene Studie gefunden; es ist eine gängige dynamische Aufwärmübung. Ein vollständiges Aufwärmprogramm (FIFA 11+) senkte die Verletzungsrate bei jungen männlichen Elite-Basketballspielern [R38] (nur Abstract gelesen; betrachtet wurde das ganze Programm, nicht diese eine Übung)", "依据：没有找到专门研究防守滑步的论文；这是篮球的基本防守步法，这里练的是侧向蹬地时髋、膝的控制": "Grundlage: Zum Defensivschritt (Slide) wurde keine Studie gefunden; er ist ein grundlegender Verteidigungsschritt im Basketball, und hier trainiert er die Kontrolle von Hüfte und Knie beim seitlichen Abdrücken", "依据：跳深能提高跳跃能力，但普通跳跃和负重训练可能一样有用；这篇综述建议先练普通跳跃、再练负重、最后才加跳深，并指出跳深的技术是关键 [R60]；增强式训练让跳深成绩平均提高约 4.7% [R59]（都只读到摘要）": "Grundlage: Drop Jumps können die Sprungfähigkeit verbessern, aber normale Sprünge und Training mit Gewicht sind vielleicht ebenso nützlich; diese Übersichtsarbeit rät, mit normalen Sprüngen zu beginnen, dann belastet zu trainieren und Drop Jumps zuletzt zu ergänzen, und betont, dass die Technik beim Drop Jump entscheidend ist [R60]; plyometrisches Training steigerte die Leistung beim Drop Jump im Schnitt um etwa 4.7% [R59] (beide nur Abstract gelesen)", "侧对墙站，离墙一两米，两脚比肩宽、膝盖微屈，双手把软药球抱在胸前；先把球转到离墙远的那一侧髋旁，后脚蹬地、髋先转，带动上身和手臂把球甩向墙，接住弹回来的球再做下一次。用轻的软药球，球太重就会变成用腰硬扭。腰或肩疼就停。": "Steh seitlich zur Wand, ein bis zwei Meter entfernt, Füße breiter als die Schultern, Knie leicht gebeugt, einen weichen Medizinball vor der Brust. Dreh den Ball zuerst neben die Hüfte, die am weitesten von der Wand entfernt ist. Drück dich mit dem hinteren Fuß ab, die Hüfte dreht zuerst, sodass Oberkörper und Arme den Ball an die Wand schleudern, fang den Rückprall und beginne von vorn. Nimm einen leichten, weichen Ball; ist er zu schwer, drehst du nur mit dem unteren Rücken. Stopp, wenn der untere Rücken oder die Schulter schmerzt.", "侧对弹力带的固定点站好，固定点和胸口一样高；双手握住带子贴在胸前，两脚与肩同宽、膝盖微屈，收紧腹部；把手直直推到胸前正前方，停 2 秒，身体不被带子拉着转，再收回胸前。拉不住就站得离固定点近一点，或换细一点的带子。腰疼就停。": "Steh seitlich zum Befestigungspunkt des Bands, der Punkt auf Brusthöhe. Halte das Band mit beiden Händen an der Brust, Füße schulterbreit, Knie leicht gebeugt, Bauch angespannt. Drück die Hände gerade nach vorn vor die Brust, halte 2 Sekunden, ohne dass das Band dich dreht, und führe sie dann zurück zur Brust. Kannst du dem Zug nicht standhalten, stell dich näher an den Befestigungspunkt oder nimm ein dünneres Band. Stopp, wenn der untere Rücken schmerzt.", "侧滑步": "Seitlicher Shuffle", "保持前倾冲出去": "Vorgebeugt bleiben und losstürmen", "倒数第二步：长而低": "Vorletzter Schritt: lang und tief", "停住不转": "Stopp, nicht drehen", "前脚掌先落，屈膝缓冲": "Auf dem Fußballen landen, zum Abfedern beugen", "前脚掌着地": "Auf dem Fußballen landen", "前脚掌转、髋打开": "Auf dem Fußballen drehen, Hüfte öffnen", "前脚猛蹬地": "Kräftig vom vorderen Fuß abdrücken", "前脚蹬回站直": "Mit dem vorderen Fuß zurückdrücken und aufstehen", "前膝对准脚尖": "Vorderes Knie über den Zehen", "助跑起跳倒数第二步": "Vorletzter Schritt", "勾到最高停一下": "Zehen ganz hochziehen und kurz halten", "勾起脚尖": "Zehen hochziehen", "北欧腿弯举": "Nordic Curl", "半跪准备": "Halber Kniestand, bereit", "半跪启动": "Start aus dem halben Kniestand", "半跪：前脚全脚掌踩地，后膝着地，后脚脚尖勾住地面，上身稍微前倾，手臂一前一后摆好；用前脚猛蹬地，后腿膝盖往前提，身体保持前倾冲出两三步，不要先站直再跑。走回来重新跪好再做下一次。跪着膝盖疼就垫软垫；髋前侧或大腿后侧发紧、疼就停。": "Halber Kniestand: Der vordere Fuß steht flach auf dem Boden, das hintere Knie liegt am Boden, die hinteren Zehen sind in den Boden eingehakt, der Oberkörper leicht nach vorn geneigt, ein Arm vorn und einer hinten. Drück dich kräftig vom vorderen Fuß ab, zieh das hintere Knie nach vorn und sprinte zwei, drei Schritte los, ohne die Vorlage zu verlieren; richte dich nicht erst auf und lauf dann los. Geh zurück und knie dich neu hin, bevor die nächste Wiederholung kommt. Polstere das Knie mit einer weichen Matte, wenn das Knien wehtut; hör auf, wenn die Hüftvorderseite oder die Oberschenkelrückseite spannt oder wehtut.", "半蹲的运动姿态，两脚比肩宽，重心在前脚掌，背挺直；内侧脚蹬地，外侧脚往侧面跨一步，内侧脚马上跟上，两脚不并拢、不交叉，头和髋保持同一高度。先慢后快，左右来回。脚踝或膝盖不舒服就停。": "Halbe Kniebeuge in sportlicher Haltung, Füße breiter als die Schultern, Gewicht auf den Fußballen, Rücken gerade. Drück dich vom inneren Fuß ab und setz den äußeren Fuß seitlich auf, dann holst du den inneren Fuß direkt nach; die Füße kommen nicht zusammen und kreuzen nicht, Kopf und Hüfte bleiben auf gleicher Höhe. Erst langsam, dann schneller, hin und her. Hör auf, wenn Knöchel oder Knie sich nicht gut anfühlen.", "单侧负重行走": "Suitcase Carry", "单脚站在约 25° 的斜板上，脚跟在高处、脚尖朝下坡，另一只脚离开斜板；上身直立，用 3 秒慢慢蹲到能控制的深度，膝盖对准脚尖、可以超过脚尖，停一下再站起来（可以用另一条腿帮忙）。髌腱有一点疼可以继续；越做越疼或者第二天更疼就减量，疼得厉害就停。": "Steh auf einem Bein auf einem Schrägbrett mit etwa 25°, Ferse oben, Zehen bergab, der andere Fuß ist vom Brett weg. Halte den Oberkörper aufrecht und beuge dich in 3 Sekunden langsam bis zu einer Tiefe, die du kontrollieren kannst, das Knie über den Zehen (es darf darüber hinausgehen); kurz halten, dann steh wieder auf (du darfst mit dem anderen Bein helfen). Ein bisschen Schmerz an der Patellasehne ist okay, du kannst weitermachen; wird er stärker oder ist er am nächsten Tag schlimmer, mach weniger, und hör auf, wenn es stark wehtut.", "单腿下沉": "Einbeiniges Absinken", "单腿慢蹲": "Langsame einbeinige Kniebeuge", "单腿站，另一条腿屈膝离地；下沉后向前上方蹬出去，用同一条腿落地：前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖，单腿站稳 2 秒，再走回起点。先跳近一点，稳了再加距离。落不稳、膝盖往里倒，或者膝盖、跟腱疼就停。": "Steh auf einem Bein, das andere Knie gebeugt vom Boden gelöst. Sink ab, drück dich dann nach vorn und oben ab und lande auf demselben Bein: zuerst auf dem Fußballen, Knöchel, Knie und Hüfte beugen sich gemeinsam zum Abfedern, das Knie über den Zehen. Halte den Einbeinstand 2 Sekunden ruhig und geh dann zum Start zurück. Spring erst eine kurze Strecke, steigere die Weite, wenn du stabil bist. Hör auf, wenn du nicht ruhig landen kannst, das Knie nach innen fällt oder Knie oder Achillessehne wehtun.", "单腿落地站稳": "Auf einem Bein landen und halten", "单腿跨跳": "Einbeiniger Bound", "双手张开": "Hände auseinander", "双手撑地接住": "Mit beiden Händen abfangen", "双脚与髋同宽站直；手臂往后摆的同时快速下蹲到大约四分之一到半蹲，不停顿，立刻蹬地往上跳，手臂往上甩；落地时前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖。每次落稳再跳下一次。有髌腱炎或膝盖不稳先别跳；膝盖或跟腱疼就停。": "Steh mit hüftbreiten Füßen. Während die Arme nach hinten schwingen, geh schnell in eine Viertel- bis halbe Kniebeuge, ohne Pause, drück dich sofort vom Boden ab und spring hoch, die Arme schwingen nach oben. Lande zuerst auf den Fußballen, Knöchel, Knie und Hüfte beugen sich gemeinsam zum Abfedern, die Knie über den Zehen. Lande sicher, bevor du den nächsten Sprung machst. Spring noch nicht, wenn du eine Patellasehnenentzündung oder ein instabiles Knie hast; hör auf, wenn Knie oder Achillessehne wehtun.", "双脚与髋同宽，膝盖弯着（大约 45°）并一直保持这个角度，手叉腰或扶墙；脚跟直上直下踮到最高，停一下，再慢慢放下。整个过程膝盖角度不变，不靠上下颠。站在台阶边缘可以加大幅度。跟腱疼就停。": "Füße hüftbreit, die Knie gebeugt (etwa 45°) und die ganze Zeit in diesem Winkel gehalten, die Hände an der Hüfte oder an der Wand. Steig gerade auf die Zehen, so hoch du kannst, kurz halten, dann langsam absenken. Der Kniewinkel bleibt die ganze Zeit gleich; wippe nicht auf und ab. Mit einer Stufenkante unter den Füßen wird die Bewegung größer. Hör auf, wenn die Achillessehne wehtut.", "双脚与髋同宽，膝盖微屈、不再往下蹲，只靠脚踝连续小幅地弹：前脚掌着地，脚跟不砸地，一碰地就弹起来。先跳低一点，节奏稳了再加高度。跟腱有旧伤的先别做；跟腱或小腿疼就停。": "Füße hüftbreit, die Knie leicht gebeugt und nicht tiefer, spring nur aus den Knöcheln in kleinen, fortlaufenden Hüpfern: Landung auf dem Fußballen, die Fersen schlagen nicht auf, sobald du den Boden berührst, federst du wieder hoch. Fang mit niedrigen Hüpfern an, steigere die Höhe, wenn der Rhythmus stabil ist. Lass es vorerst aus, wenn du eine alte Verletzung an der Achillessehne hast; hör auf, wenn Achillessehne oder Wade wehtun.", "双脚与髋同宽；下沉后向上跳，到最高点把两个膝盖往胸口提，上身保持直立，双手可以往前碰一下膝盖；落地前把腿伸开，前脚掌先着地，屈膝缓冲，膝盖对准脚尖。先一次一次地跳、每次落稳，稳了再连跳。有髌腱炎先别跳；膝盖疼或者落地站不稳就停。": "Füße hüftbreit. Sink ab, spring hoch und zieh oben beide Knie zur Brust, der Oberkörper bleibt aufrecht, die Hände dürfen vorn die Knie antippen. Streck die Beine vor der Landung, lande zuerst auf den Fußballen und federe ab, die Knie über den Zehen. Mach erst einzelne Sprünge und lande jedes Mal sicher, verbinde sie erst, wenn du stabil bist. Spring noch nicht, wenn du eine Patellasehnenentzündung hast; hör auf, wenn das Knie wehtut oder du nicht sicher landen kannst.", "双脚同时落地": "Auf beiden Füßen gleichzeitig landen", "双脚同时落箱": "Gleichzeitig mit beiden Füßen auf der Box landen", "双脚起跳": "Von beiden Füßen abspringen", "双脚蹬地，手臂上甩": "Mit beiden Füßen abdrücken, Arme hochschwingen", "双臂往后摆": "Beide Arme nach hinten schwingen", "反向跳": "Countermovement Jump", "右手提": "Rechte Hand trägt", "右脚在前": "Rechter Fuß vorn", "右脚踩停": "Rechter Fuß setzt zum Stoppen auf", "右脚迈倒数第二步": "Rechter Fuß macht den vorletzten Schritt", "同一条腿落地站稳": "Auf demselben Bein landen und halten", "后脚跟上": "Hinterer Fuß folgt", "后脚蹬地、髋先转": "Vom hinteren Fuß abdrücken, Hüfte dreht zuerst", "后脚蹬地推过去": "Vom hinteren Fuß abdrücken und hinübergleiten", "后腿从前面交叉": "Hinteres Bein kreuzt vorn", "后膝悬空不着地": "Hinteres Knie schwebt, kein Bodenkontakt", "后膝着地，脚尖勾地": "Hinteres Knie am Boden, Zehen eingehakt", "向上、向前跳": "Nach oben und vorn springen", "向上跳": "Hochspringen", "向前上方蹬出": "Nach vorn und oben abdrücken", "向前冲一步": "Einen Schritt nach vorn explodieren", "向前蹬出": "Nach vorn abdrücken", "向右启动": "Start nach rechts", "向右滑": "Nach rechts gleiten", "向左启动": "Start nach links", "向左滑": "Nach links gleiten", "回到准备姿势": "Zurück in die Ausgangshaltung", "回到胸前": "Zurück zur Brust", "团身跳": "Hocksprung", "固定点在右": "Befestigung rechts", "固定点在左": "Befestigung links", "墙在右边": "Wand rechts", "墙在左边": "Wand links", "外侧脚先跨": "Äußerer Fuß geht zuerst", "大腿后侧刹住": "Hintere Oberschenkelmuskeln bremsen", "头的高度不变": "Kopfhöhe bleibt gleich", "小步慢慢走": "Kleine, langsame Schritte", "小腿保持竖直": "Schienbeine bleiben senkrecht", "屈膝提踵": "Wadenheben mit gebeugten Knien", "屈膝缓冲再站直": "Abfedern, dann aufrichten", "屈膝缓冲站稳": "Abfedern, sicher stehen", "左手提": "Linke Hand trägt", "左脚在前": "Linker Fuß vorn", "左脚踩停": "Linker Fuß setzt zum Stoppen auf", "左脚迈倒数第二步": "Linker Fuß macht den vorletzten Schritt", "帕洛夫推": "Pallof Press", "带动上身甩出": "Der Oberkörper folgt und schleudert den Wurf", "带子勒在膝盖后侧": "Das Band liegt hinter den Knien", "弓步转体": "Ausfallschritt mit Rumpfdrehung", "弹起": "Hochfedern", "快速冲出一步": "Schneller Antritt über einen Schritt", "急停下沉": "Abstoppen und absinken", "急停弓步": "Abbrems-Ausfallschritt", "慢慢前倒": "Langsam nach vorn kippen", "手撑住": "Hände fangen ab", "手直直推出去": "Hände gerade nach vorn drücken", "手臂往后摆": "Arme schwingen nach hinten", "把一根很粗的弹力带固定在身前膝盖高度的柱子或架子上，两腿套进去，让带子勒在膝盖后侧；往后退到带子绷紧，再往后坐，小腿一直保持竖直，蹲到大腿接近水平，上身直立，双手前伸，保持住、正常呼吸。膝盖前面疼得比开始时明显就站高一点；越蹲越疼或者第二天更疼就停。": "Befestige ein sehr dickes Widerstandsband in Kniehöhe vor dir an einem Pfosten oder Ständer und schlinge es um beide Beine, sodass es hinter den Knien sitzt. Geh rückwärts, bis das Band straff ist, setz dich dann nach hinten und halte die Unterschenkel die ganze Zeit senkrecht; beug dich, bis die Oberschenkel fast waagerecht sind, Oberkörper aufrecht, Hände nach vorn gestreckt. Halte die Position und atme normal. Ist der Schmerz vorn am Knie deutlich stärker als am Anfang, stell dich etwas höher hin; hör auf, wenn es beim Beugen immer mehr wehtut oder am nächsten Tag schlimmer ist.", "换另一边": "Auf die andere Seite wechseln", "接住反弹": "Den Rückprall fangen", "接住弹回的球": "Den zurückprallenden Ball fangen", "推出去": "Wegdrücken", "推回跪直": "Zurück in den aufrechten Kniestand drücken", "摆臂下蹲": "Arme schwingen, in die Hocke", "收回胸前": "Zur Brust zurückführen", "收紧腹部，停 2 秒": "Bauch anspannen, 2 Sekunden halten", "斜板单腿蹲": "Einbeinige Kniebeuge auf dem Schrägbrett", "最后一步并脚": "Letzter Schritt, Füße zusammen", "球转到后侧髋旁": "Ball zur hinteren Hüfte führen", "用手推回跪直": "Mit den Händen zurück in den Kniestand drücken", "稳住": "Stabilisieren", "稳住，胸口不往前扑": "Stabilisieren, Brust kippt nicht nach vorn", "站在一个矮箱子上，向前迈出一步自然落下（不是往下跳）；双脚同时用前脚掌着地，一碰地就立刻往上跳到最高，触地越短越好；再落地屈膝站稳，走回箱子上。先把反向跳和跳箱练熟再做这个，每组次数少，每次都做到最好。膝盖或跟腱疼、落地站不稳就停。": "Steh auf einer niedrigen Box und mach einen Schritt nach vorn, lass dich natürlich fallen (nicht hinunterspringen). Lande mit beiden Füßen gleichzeitig auf den Fußballen und spring in dem Moment, in dem du den Boden berührst, so hoch du kannst nach oben, mit möglichst kurzem Bodenkontakt; lande erneut, federe in den Knien ab und steh stabil, geh dann zurück auf die Box. Beherrsche zuerst den Countermovement Jump und den Box Jump, bevor du das machst. Wenige Wiederholungen pro Satz, jede so gut wie möglich. Hör auf, wenn Knie oder Achillessehne wehtun oder du nicht stabil landest.", "站在箱子前大约一脚远；摆臂下蹲，向上、向前跳上箱子，双脚同时落在箱面中间，屈膝缓冲后站直；再一只脚一只脚地走下来，不要从箱子上往下跳。箱子选能轻松落稳的高度：落在箱上时不该比起跳时蹲得更深。膝盖或跟腱疼就停。": "Steh etwa eine Fußlänge vor der Box. Schwing die Arme, geh in die Hocke und spring nach oben und vorn auf die Box, beide Füße landen gleichzeitig in der Mitte der Boxfläche, federe ab und steh dann aufrecht. Geh danach Fuß für Fuß hinunter; spring nicht von der Box. Wähl eine Boxhöhe, auf der du leicht stabil landen kannst: Auf der Box solltest du nicht tiefer in der Hocke sein als beim Absprung. Hör auf, wenn Knie oder Achillessehne wehtun.", "站直，不往一边歪": "Aufrecht stehen, nicht zur Seite lehnen", "站直，双臂向前伸直、双手合在胸前；一条腿向前迈一大步成弓步，后膝往地面沉但不碰地，同时上身和手臂转向前腿那一侧，髋保持朝前；停一下，转回正前方，前脚蹬地收回站直，换另一条腿。前膝对准脚尖不内扣。膝盖疼就缩小步子、蹲浅一点，还疼就停。": "Steh aufrecht, Arme gerade nach vorn, Hände vor der Brust zusammen. Mach einen großen Schritt nach vorn in den Ausfallschritt, das hintere Knie sinkt Richtung Boden, ohne ihn zu berühren, während sich Oberkörper und Arme zum vorderen Bein drehen und die Hüften nach vorn zeigen. Halte kurz, dreh zurück nach vorn, drück dich mit dem vorderen Fuß wieder hoch und wechsle das Bein. Vorderes Knie über den Zehen, nicht nach innen fallen. Tut das Knie weh, mach einen kürzeren Schritt und geh weniger tief; hör auf, wenn es trotzdem wehtut.", "箱上站稳": "Stabil auf der Box stehen", "肩膀放平": "Schultern gerade", "肩膀朝前": "Schultern zeigen nach vorn", "背靠墙站，脚跟离墙大约一脚半远，臀部和上背贴住墙；脚跟踩地不动，把脚尖往小腿方向勾到最高，停一下，再慢慢放下，脚尖快碰地时再勾起。脚离墙越远越难。小腿前侧疼就停。": "Stell dich mit dem Rücken zur Wand, die Fersen etwa anderthalb Fußlängen von der Wand entfernt, Gesäß und oberer Rücken an der Wand. Die Fersen bleiben am Boden; zieh die Zehen so hoch wie möglich Richtung Schienbein, kurz halten, dann langsam absenken und die Zehen wieder anziehen, kurz bevor sie den Boden berühren. Je weiter die Füße von der Wand weg sind, desto schwerer wird es. Hör auf, wenn die Vorderseite des Unterschenkels schmerzt.", "胫骨前肌": "vorderer Schienbeinmuskel", "胫骨前肌抬": "Schienbeinheben", "脚尖勾向小腿": "Zehen zum Schienbein ziehen", "脚跟不砸地": "Fersen nicht auf den Boden knallen", "脚跟踩地不动": "Fersen bleiben am Boden", "脚跟踩实斜板": "Ferse fest auf dem Schrägbrett", "脚踝发力弹起": "Aus den Knöcheln abfedern", "膝到头一条直线": "Von den Knien bis zum Kopf eine Linie", "膝盖一直弯着": "Knie bleiben gebeugt", "膝盖不往里倒": "Knie fallen nicht nach innen", "膝盖可以过脚尖": "Knie dürfen über die Zehen", "膝盖微屈": "Knie leicht gebeugt", "膝盖微屈，不往下蹲": "Knie leicht gebeugt, nicht tiefer", "膝盖提到胸口": "Knie zur Brust hochziehen", "膝盖角度不变": "Kniewinkel bleibt gleich", "臀部压低": "Hüfte tief", "臀部夹紧": "Gesäß anspannen", "臀部往后坐进带子": "Ins Band zurücksetzen", "臀部贴墙": "Hüfte an der Wand", "药球转体砸墙": "Medizinball-Rotationswurf an die Wand", "落下": "Fallen lassen", "落得轻，不深蹲": "Leise landen, nicht tief in die Hocke", "落稳再跳": "Sicher landen, dann springen", "西班牙蹲": "Spanische Kniebeuge", "触地越短越好": "Je kürzer der Bodenkontakt, desto besser", "走下来": "Hinuntergehen", "走两三步助跑：倒数第二步迈得又长又低，脚跟先着地、髋往下沉，双臂往后摆；最后一步短而快，并到另一只脚旁边，双脚同时蹬地向上跳，手臂往上甩；落地屈膝站稳，再走回起点。先慢速走着练节奏，熟了再加速。单脚起跳（上篮）的倒数第二步也是这样。膝盖疼就停。": "Nimm einen Anlauf von zwei oder drei Schritten. Der vorletzte Schritt ist lang und tief, zuerst die Ferse, die Hüfte sinkt, die Arme schwingen nach hinten; der letzte Schritt ist kurz und schnell, du schließt neben dem anderen Fuß auf, dann drückst du dich mit beiden Füßen gleichzeitig ab und springst nach oben, die Arme schwingen nach oben. Lande mit gebeugten Knien und steh sicher, dann geh zurück zum Start. Geh den Rhythmus erst langsam durch, dann werde schneller. Der vorletzte Schritt ist beim Absprung von einem Bein (Korbleger) genauso. Hör auf, wenn das Knie schmerzt.", "走回半跪": "Zurück zum halb knienden Stand gehen", "走回来重新跪好": "Zurückgehen und wieder hinknien", "走回箱子上": "Zurück auf die Box gehen", "走回起点": "Zurück zum Start gehen", "走回起点再来": "Zurück zum Start gehen und nochmal", "起跳收膝": "Absprung, Knie hoch", "趾长伸肌": "langer Zehenstrecker", "跟上，两脚不并拢": "Nachsetzen, Füße kommen nicht zusammen", "跪在软垫上，脚踝固定在重物或器械下面，或请人按住；从膝盖到头保持一条直线，臀部夹紧，用大腿后侧刹住，尽量慢地往前倒；刹不住时双手撑地接住，再用手推回跪直。刚开始只倒一小段也行，每组少做几次：练完一两天大腿后侧会很酸。大腿后侧拉伤还没好就先别做；练的时候大腿后侧突然刺痛就停。": "Knie dich auf eine weiche Matte, die Knöchel unter etwas Schwerem oder unter einem Gerät fixiert, oder lass sie von jemandem festhalten. Halte von den Knien bis zum Kopf eine gerade Linie, Gesäß fest, bremse mit den hinteren Oberschenkelmuskeln und lass dich so langsam wie möglich nach vorn fallen. Wenn du nicht mehr halten kannst, fang dich mit beiden Händen ab und drücke dich damit zurück in den Kniestand. Am Anfang reicht auch ein kurzes Stück, und mach weniger Wiederholungen pro Satz: Du bekommst danach ein bis zwei Tage starken Muskelkater in den hinteren Oberschenkeln. Mach die Übung nicht, wenn eine Zerrung der hinteren Oberschenkelmuskeln noch nicht verheilt ist; hör auf, wenn du plötzlich einen Stich in der Oberschenkelrückseite spürst.", "跳上箱子": "Auf die Box springen", "跳深": "Drop Jump", "跳箱": "Box Jump", "踝弹跳": "Ankle Pogo", "蹬出去": "Nach vorn abdrücken", "蹬回站直": "Zurück in den Stand drücken", "蹬回起点": "Zurück zum Start drücken", "蹬地冲出": "Abdrücken und lossprinten", "蹬地滑出": "Abdrücken und hinausgleiten", "蹬地跨出": "Abdrücken und hinaustreten", "蹬地，手臂上甩": "Abdrücken, Arme nach oben schwingen", "转体蓄力": "Eindrehen und ausholen", "转髋交叉迈步": "Hüfte drehen, kreuzen", "转髋甩出": "Hüfte dreht und wirft", "迈下去，不是跳下去": "Hinuntertreten, nicht springen", "迈下箱子": "Von der Box heruntertreten", "运动姿态站好，向前快速冲出一大步，前脚全脚掌踩实，髋往下沉、往后坐，用前腿刹住；上身稍微前倾但不往前扑，前膝对准脚尖，稳住 1–2 秒，再蹬回起点，左右交替。先慢速练刹车，稳了再加快。膝盖疼或者刹不住就停。": "Stell dich in sportlicher Haltung hin und mach schnell einen großen Schritt nach vorn, setze den ganzen vorderen Fuß fest auf, die Hüfte sinkt und setzt sich nach hinten, und bremse mit dem vorderen Bein. Der Oberkörper neigt sich leicht nach vorn, kippt aber nicht vornüber, das vordere Knie steht über den Zehen. Halte 1–2 Sekunden stabil, dann drücke dich zurück zum Start, im Wechsel die Seiten. Übe das Bremsen erst langsam, dann schneller, wenn du stabil stehst. Hör auf, wenn das Knie schmerzt oder du nicht bremsen kannst.", "运动姿态站好；要往右走，就以右脚前脚掌为轴，把右脚和髋转向右边，左腿从身体前面交叉迈过去，左膝往前上方提，落地后用力蹬出去；上身保持低，往移动方向倾。先慢做，节奏对了再加速；每次回到准备姿势，左右交替。膝盖或脚踝疼就停。": "Stell dich in sportlicher Haltung hin. Willst du nach rechts, drehst du dich auf dem Ballen des rechten Fußes, drehst rechten Fuß und Hüfte nach rechts und kreuzt das linke Bein vor dem Körper vorbei, das linke Knie zieht nach vorn und oben; nach der Landung drückst du dich kräftig ab. Halte den Oberkörper tief und neige ihn in Bewegungsrichtung. Mach es erst langsam, dann schneller, wenn der Rhythmus stimmt; geh jedes Mal zurück in die Bereitschaftshaltung, im Wechsel die Seiten. Hör auf, wenn Knie oder Knöchel schmerzen.", "重心压低": "Tief bleiben", "重新跪好": "Wieder hinknien", "长步，髋往下沉": "Langer Schritt, Hüfte sinkt", "防守滑步": "Defensiver Seitwärtsschritt", "髋下沉，前腿刹住": "Hüfte sinkt, vorderes Bein bremst", "✕ 上身后仰借力": "✕ Zurücklehnen, um Schwung zu holen", "✕ 上身抬起来甩": "✕ Oberkörper hebt sich und schwingt", "✕ 下得太深，肩膀前扣": "✕ Zu tief, Schultern rollen nach vorn", "✕ 只用手臂，身体没转": "✕ Nur die Arme, der Körper dreht nicht mit", "✕ 屁股先抬起来": "✕ Das Gesäß geht zuerst hoch", "✕ 屁股往后坐，用髋弯腰": "✕ Gesäß zurück, aus der Hüfte gebeugt", "✕ 屁股离开凳子": "✕ Hüfte hebt von der Bank ab", "✕ 屈膝借力弹起": "✕ Knie beugen, um hochzufedern", "✕ 底部骨盆后卷、腰弓起": "✕ Unten kippt das Becken ein, der Rücken rundet sich", "✕ 弯肘变成推": "✕ Ellbogen beugen sich, es wird ein Drücken", "✕ 拉向脖子，不是下肋": "✕ Zum Nacken gezogen, nicht zu den unteren Rippen", "✕ 杠铃砸胸借力反弹": "✕ Stange prallt von der Brust ab", "✕ 杠铃离腿太远": "✕ Stange zu weit von den Beinen", "✕ 杠铃离腿往前飘": "✕ Stange driftet von den Beinen weg", "✕ 杠铃绕着脸往前走": "✕ Stange kreist vorn um das Gesicht", "✕ 耸肩、弯腰": "✕ Schultern hochgezogen, nach vorn gebeugt", "✕ 耸肩、身体后仰甩起来": "✕ Schultern hoch, mit Rücklage hochschleudern", "✕ 肘往两边张开": "✕ Ellbogen spreizen zur Seite", "✕ 肘往前跑": "✕ Ellbogen wandern nach vorn", "✕ 肘往前跑、肩膀帮忙压": "✕ Ellbogen wandern nach vorn, Schultern drücken mit", "✕ 肘掉下来，变成划船": "✕ Ellbogen sinken ab, es wird ein Rudern", "✕ 背弓起来了": "✕ Rücken rundet sich", "✕ 脚跟没放下去，幅度太小": "✕ Fersen kommen nie nach unten, Bewegungsweg zu kurz", "✕ 脚跟离地、膝盖前冲": "✕ Fersen heben ab, Knie schieben nach vorn", "✕ 腰往上拱，不是髋发力": "✕ Aus dem Hohlkreuz statt mit der Hüfte", "✕ 膝盖弯成深蹲": "✕ Knie beugen sich zur Kniebeuge", "✕ 起始时肘在杠铃后面": "✕ Ellbogen zu Beginn hinter der Stange", "✕ 蹲下去了，不是屈髋": "✕ In die Hocke gehen, statt die Hüfte zu beugen", "✕ 身体后仰甩起来": "✕ Mit Rücklage hochschwingen", "✕ 身体大幅后仰，变成划船": "✕ Weit zurücklehnen, es wird ein Rudern", "✕ 顶端往后拱腰": "✕ Oben ins Hohlkreuz gehen", "三角肌中束": "Seitlicher Deltamuskel", "上斜哑铃卧推": "Schrägbankdrücken mit Kurzhanteln", "上臂不动": "Oberarme bleiben ruhig", "上臂约和地面平行": "Oberarme etwa waagerecht", "上臂贴住身体": "Oberarme am Körper", "上臂贴近耳朵": "Oberarme an den Ohren", "上身接近竖直": "Oberkörper fast senkrecht", "上身稍往前倾": "Leicht nach vorn lehnen", "上身角度不变": "Oberkörperwinkel bleibt gleich", "不后仰": "Nicht zurücklehnen", "不靠屈膝弹": "Nicht mit den Knien abfedern", "两手各拿一只哑铃垂在身体两侧，站直；一条腿向前迈一大步，后膝往地面沉、快碰地时停，前膝对准脚尖、小腿接近竖直，上身直立；前脚踩实往上蹬，后脚往前收到前脚旁边站直，再换另一条腿迈步，一步一步往前走。场地不够就走一段再转身。膝盖疼就缩小步子或减重，站不稳就先不拿哑铃。": "Nimm in jede Hand eine Kurzhantel, lass sie seitlich hängen und steh aufrecht. Mach mit einem Bein einen großen Schritt nach vorn und senke das hintere Knie Richtung Boden, halte kurz vor der Berührung an; das vordere Knie zeigt über die Zehen, das vordere Schienbein ist fast senkrecht, der Oberkörper aufrecht. Drück dich über den vorderen Fuß hoch, zieh den hinteren Fuß neben den vorderen und steh aufrecht, dann geh mit dem anderen Bein vor, Schritt für Schritt nach vorn. Ist zu wenig Platz, geh eine Strecke und dreh dich um. Schmerzen die Knie, mach kleinere Schritte oder nimm weniger Gewicht; stehst du unsicher, starte ohne Kurzhanteln.", "两手各拿一只轻哑铃，膝盖微屈，屁股往后推，上身前倾到接近水平，背平，哑铃垂在肩膀下方；肘微屈，把手臂往两侧抬到大约和背齐平，肩胛骨轻轻往中间收，停一下再慢慢放下。上身角度不变，不靠起身甩。腰疼就停；腰撑不住可以趴在上斜凳上做。": "Nimm in jede Hand eine leichte Kurzhantel, Knie leicht gebeugt, schieb das Gesäß nach hinten und neige den Oberkörper fast bis waagerecht nach vorn, Rücken gerade, die Kurzhanteln hängen unter den Schultern. Mit leicht gebeugten Ellbogen hebst du die Arme seitlich, bis sie etwa auf Rückenhöhe sind, und ziehst die Schulterblätter sanft zusammen; kurz halten, dann langsam absenken. Der Oberkörperwinkel bleibt gleich, schwinge nicht mit dem Körper hoch. Stopp, wenn der untere Rücken schmerzt; trägt er die Position nicht, leg dich stattdessen bäuchlings auf eine Schrägbank.", "两手各提一只重哑铃（或壶铃）垂在身体两侧，站直，肩膀往下沉、往后收，收紧腹部；小步、稳稳地往前走，正常呼吸，不耸肩、不弯腰、身体不左右晃。走完放下时屈髋屈膝，背平地放到地上。握不住或腰疼就放下。": "Nimm in jede Hand eine schwere Kurzhantel (oder Kettlebell), seitlich hängend. Steh aufrecht, Schultern nach unten und hinten, Bauch anspannen, und geh mit kleinen, ruhigen Schritten nach vorn, normal atmend: nicht die Schultern hochziehen, nicht vorbeugen, nicht seitlich schwanken. Beim Abstellen beugst du Hüfte und Knie und setzt sie mit geradem Rücken ab. Stell sie ab, wenn du nicht mehr halten kannst oder der untere Rücken schmerzt.", "两手往两边分开": "Hände auseinanderziehen", "两手稍往两边分开": "Hände leicht auseinander", "两脚与髋同宽，杠铃在脚掌中间的正上方，小腿离杠一两厘米；屈髋屈膝弯下去，双手在腿外侧握杠，肩膀在杠铃正上方或稍靠前，背平。吸一口气收紧腹部，把胸口抬起、手臂拉直，先把杠上的松动拉掉；脚往地上蹬，杠铃贴着小腿和大腿往上走，髋和肩一起升，站直时臀部夹紧、不后仰；再屁股往后推、沿原路放回地面，每次都重新绷紧再拉。腰疼就停；背弓着拉不起来就减重，没练过的先练哑铃罗马尼亚硬拉。": "Füße hüftbreit, die Stange über der Fußmitte, Schienbeine ein bis zwei Zentimeter von ihr entfernt. Beuge Hüfte und Knie, greife die Stange knapp außerhalb der Beine, Schultern über oder leicht vor der Stange, Rücken gerade. Atme ein und spann an, hebe die Brust und strecke die Arme, um die Spannung aus der Stange zu nehmen; dann drück den Boden weg, die Stange gleitet an Schienbeinen und Oberschenkeln hoch, Hüfte und Schultern steigen zusammen. Steh aufrecht mit angespanntem Gesäß, ohne dich zurückzulehnen. Dann schieb die Hüfte nach hinten und senke die Stange auf demselben Weg zum Boden; spann vor jeder Wiederholung neu an. Stopp, wenn der untere Rücken schmerzt; rundet sich der Rücken, nimm weniger Gewicht, und wenn du neu dabei bist, lerne zuerst das Rumänische Kreuzheben mit Kurzhanteln.", "两脚与髋同宽，膝盖微屈，屁股往后推，上身前倾到大约和地面成 30–45°，背平、收紧腹部，杠铃在肩膀下方垂着；把肘往后上方拉，杠铃拉到下肋或上腹，肩胛骨往中间夹，停一下，再慢慢放到手臂伸直。上身角度整组不变，不靠起身甩。拉的时候呼气。腰疼就停；腰背撑不住的先换成单臂哑铃划船。": "Füße hüftbreit, Knie leicht gebeugt, schieb die Hüfte nach hinten und neige den Oberkörper nach vorn auf etwa 30–45° zum Boden, Rücken gerade und Bauch angespannt, die Stange hängt unter den Schultern. Zieh die Ellbogen nach hinten oben, bis die Stange an den unteren Rippen oder am oberen Bauch ist, drück die Schulterblätter zusammen, kurz halten, dann langsam absenken, bis die Arme gestreckt sind. Der Oberkörperwinkel bleibt den ganzen Satz gleich; schwinge nicht mit dem Körper hoch. Atme beim Ziehen aus. Stopp, wenn der untere Rücken schmerzt; trägt dein Rücken die Position nicht, wechsle zum einarmigen Kurzhantelrudern.", "两脚踩实": "Füße fest am Boden", "举起": "Anheben", "从站立开始（从架子上取杠），两脚与髋同宽，双手在腿外侧握杠；膝盖微屈并保持这个角度，屁股往后推、上身前倾，杠铃贴着大腿往下滑，背始终平直；放到大腿后侧有明显拉伸、杠铃在膝盖下方一点就停，再用臀部和大腿后侧发力把髋往前送、站直。下放时吸气、站起时呼气。腰疼或大腿后侧突然刺痛就停；做不到背平就减重，先练哑铃罗马尼亚硬拉。": "Starte im Stand (nimm die Stange aus dem Ständer), Füße hüftbreit, die Hände greifen knapp außerhalb der Beine. Entsperre die Knie und behalte diesen Winkel; schieb die Hüfte nach hinten und neige dich nach vorn, die Stange gleitet an den Oberschenkeln nach unten, der Rücken bleibt die ganze Zeit gerade. Stopp, wenn du eine deutliche Dehnung hinten an den Oberschenkeln spürst und die Stange knapp unter den Knien ist, dann schieb die Hüfte mit Gesäß und hinteren Oberschenkelmuskeln nach vorn und steh aufrecht. Atme beim Absenken ein und beim Hochkommen aus. Stopp, wenn der untere Rücken schmerzt oder du hinten im Oberschenkel plötzlich einen stechenden Schmerz spürst; schaffst du keinen geraden Rücken, nimm weniger Gewicht und lerne zuerst das Rumänische Kreuzheben mit Kurzhanteln.", "仰卧在平凳上，眼睛在杠铃正下方，两脚踩实地面；握距比肩略宽，肩胛骨往后往下收紧、上背轻微拱起，屁股贴凳。取杠后把杠铃停在肩膀正上方，吸气，慢慢放到胸口下沿（乳头附近），前臂竖直、上臂和身体约成 45–60°；轻碰胸口不弹，再推回肩膀上方。重量大时一定要有人保护，或者在有安全杆的架子里做。肩前侧疼就停；肩不舒服的先换成哑铃。": "Leg dich auf eine flache Bank, die Augen unter der Stange, Füße fest am Boden. Greife etwas weiter als schulterbreit, zieh die Schulterblätter nach hinten unten, sodass sich der obere Rücken leicht wölbt, und lass das Gesäß auf der Bank. Heb die Stange aus dem Ständer, halte sie über den Schultern, atme ein und senke sie langsam zum unteren Rand der Brust (etwa auf Brustwarzenhöhe), Unterarme senkrecht, Oberarme etwa 45–60° zum Körper. Berühre die Brust nur leicht, ohne abzuprallen, dann drück zurück über die Schultern. Bei schwerem Gewicht immer eine Person zum Sichern dabeihaben oder einen Ständer mit Sicherheitsablagen nutzen. Stopp, wenn die Schulter vorn schmerzt; fühlen sich die Schultern nicht gut an, wechsle zu Kurzhanteln.", "伸直": "Strecken", "伸直举回头顶": "Strecken und über den Kopf heben", "依据：几种大力士项目（包括负重行走）对躯干肌肉的要求和常规举重不一样 [R67]（只读到摘要）": "Grundlage: Mehrere Strongman-Disziplinen (darunter belastetes Tragen) fordern die Rumpfmuskeln anders als normales Heben [R67] (nur Abstract gelesen)", "依据：屈膝提踵时，比目鱼肌的活动比直膝时稍多、腓肠肌稍少 [R68]（48 名成人；只读到摘要）": "Grundlage: Beim Wadenheben mit gebeugtem Knie arbeitet der Schollenmuskel etwas mehr und der Zwillingswadenmuskel etwas weniger als mit gestreckten Knien [R68] (48 Erwachsene; nur Abstract gelesen)", "依据：提踵时小腿肌肉的肌电 [R23]；直膝提踵时腓肠肌参与更多 [R68]（只读到摘要）": "Grundlage: EMG der Wadenmuskeln beim Wadenheben [R23]; der Zwillingswadenmuskel arbeitet beim Wadenheben mit gestreckten Knien mehr [R68] (nur Abstract gelesen)", "依据：握距小于肩峰宽度的 1.5 倍、肩胛骨后收时，模型算出的肩关节受力更低 [R87]（10 名力量运动员的模型研究，没有受伤数据；只读到摘要）；肘部角度是常见的教法": "Grundlage: Bei einer Griffweite unter dem 1.5-Fachen der Schulterbreite (Akromion) und nach hinten gezogenen Schulterblättern waren die modellierten Belastungen des Schultergelenks niedriger [R87] (Modellstudie mit 10 Kraftsportlern, keine Verletzungsdaten; nur Abstract gelesen); der Ellbogenwinkel ist gängige Trainingspraxis", "依据：水平更高的举重者杠铃离身体更近、竖直行程少约 15% [R86]（40 名特奥会举重运动员的录像分析；没有测脊柱受力）；硬拉和几种变式的肌电对比 [R07]（系统综述）（只读到摘要）": "Grundlage: Geübtere Heber hielten die Stange näher am Körper, mit etwa 15% weniger senkrechtem Stangenweg [R86] (Videoanalyse von 40 Kraftdreikämpfern der Special Olympics; Wirbelsäulenbelastung nicht gemessen); EMG-Vergleich von Kreuzheben und mehreren Varianten [R07] (systematische Übersichtsarbeit) (nur Abstract gelesen)", "依据：没有找到专门研究俯身反向飞鸟的论文；多练斜方肌中下束、少用上束的思路参考 [R20]（只读到摘要；看的不是这个动作）": "Grundlage: Zum vorgebeugten Reverse Fly selbst wurde keine eigene Studie gefunden; die Idee, den mittleren und unteren Trapezmuskel mehr zu trainieren als den oberen, folgt [R20] (nur Abstract gelesen; betrachtet wurde nicht diese Übung)", "依据：没有找到专门研究绳索面拉的论文；多练斜方肌中下束、少用上束的思路参考 [R20]（只读到摘要；看的不是这个动作）": "Grundlage: Zum Face Pull am Kabelzug selbst wurde keine eigene Studie gefunden; die Idee, den mittleren und unteren Trapezmuskel mehr zu trainieren als den oberen, folgt [R20] (nur Abstract gelesen; betrachtet wurde nicht diese Übung)", "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法": "Grundlage: Zu dieser Übung selbst wurde keine Studie gefunden; so wird sie im Fitnessstudio üblicherweise gemacht", "依据：没有找到直接研究杠铃划船技术的论文；要领和单臂哑铃划船一样，是常见的教法": "Grundlage: Zur Technik des Langhantelruderns selbst wurde keine Studie gefunden; die Hinweise entsprechen denen beim einarmigen Kurzhantelrudern und sind gängige Trainingspraxis", "依据：站姿推举的三角肌肌电在几种推举里最高 [R44]（看的是哑铃和杠铃推举；只读到摘要）": "Grundlage: Stehendes Schulterdrücken gab von mehreren Varianten das höchste Deltamuskel-EMG [R44] (Schulterdrücken mit Kurzhanteln und Langhantel; nur Abstract gelesen)", "依据：罗马尼亚硬拉和直腿硬拉的肌电对比 [R08]；硬拉变式的肌电综述 [R07]": "Grundlage: EMG-Vergleich von Rumänischem und gestrecktem Kreuzheben [R08]; EMG-Übersicht zu Varianten des Kreuzhebens [R07]", "依据：髌骨后方的压力在屈膝约 90° 时最高，再蹲深反而下降；在指导下学好技术、循序加重，深蹲并不更伤关节 [R83]（综述）；脚尖朝外 30° 和朝前，膝关节受力没有差别，屈膝越多受力越大 [R88]（10 名有经验的男性）；深蹲的膝关节力学 [R26]（以上只读到摘要）": "Grundlage: Der Druck hinter der Kniescheibe ist bei etwa 90° Kniebeugung am höchsten und sinkt bei tieferem Beugen; mit unter Anleitung erlernter Technik und schrittweiser Steigerung sind tiefe Kniebeugen für die Gelenke nicht belastender [R83] (Übersichtsarbeit); Zehen 30° nach außen oder geradeaus machten für die Kniekräfte keinen Unterschied, sie stiegen mit der Kniebeugung [R88] (10 erfahrene Männer); Biomechanik des Knies bei der Kniebeuge [R26] (alles nur Abstract gelesen)", "俯身反向飞鸟": "Vorgebeugtes Reverse Fly", "健腹轮": "Bauchroller", "像深蹲一样从架子上取杠，杠铃压在后背上方，两脚与髋同宽，可以把前脚掌踩在杠铃片上加大幅度；膝盖伸直但不锁死，脚跟直上直下踮到最高，停一下，再慢慢放到最低。不靠屈膝弹。站不稳就先用哑铃或扶着东西做；跟腱疼就停。": "Nimm die Stange wie bei der Kniebeuge aus dem Kniebeugenständer, sie liegt auf dem oberen Rücken, die Füße hüftbreit; für mehr Bewegungsumfang kannst du mit den Fußballen auf einer Hantelscheibe stehen. Halte die Knie gestreckt, aber nicht durchgedrückt, steig gerade nach oben auf die Zehenspitzen, so hoch du kannst, kurz halten, dann langsam ganz nach unten absenken. Nicht mit den Knien abfedern. Wenn du unsicher stehst, fang mit Kurzhanteln an oder halte dich fest; hör auf, wenn die Achillessehne wehtut.", "农夫行走": "Farmer's Walk", "到一条线就停": "Stopp, sobald alles in einer Linie ist", "前脚蹬起": "Über den vorderen Fuß hochdrücken", "卷下去": "Abrollen", "卷到最高": "So hoch wie möglich einrollen", "卷起": "Einrollen", "压下": "Runterdrücken", "压到手臂伸直": "Drücken, bis die Arme gestreckt sind", "双手交叉在胸前": "Arme vor der Brust gekreuzt", "双手划弧线合拢": "Hände im Bogen zusammenführen", "双手撑在双杠上，手臂伸直，肩膀往下沉、远离耳朵，膝盖弯曲、脚在身后；上身稍往前倾，屈肘慢慢下放，肘往后，下到上臂大约和地面平行（肩膀不比肘低太多）就停，再撑起到手臂伸直。下放吸气、撑起呼气。肩前侧疼就停；撑不起来的先用弹力带辅助或做俯卧撑，肩不稳的先别做。": "Stütz dich mit gestreckten Armen auf dem Barren, die Schultern nach unten weg von den Ohren gedrückt, die Knie gebeugt und die Füße hinter dir. Neig den Oberkörper etwas nach vorn und beuge die Ellbogen, um dich langsam abzusenken, die Ellbogen gehen nach hinten, bis die Oberarme etwa waagerecht sind (die Schultern nicht viel tiefer als die Ellbogen), dann drück dich zurück bis zu gestreckten Armen. Beim Absenken einatmen, beim Hochdrücken ausatmen. Hör auf, wenn die Schultervorderseite wehtut; wenn du dich noch nicht hochdrücken kannst, nimm ein Band zur Hilfe oder mach Liegestütze, und lass die Übung aus, wenn deine Schultern instabil sind.", "双杠臂屈伸": "Dips am Barren", "反握弯举": "Reverse Curl", "发力": "Hochdrücken", "只弯肘": "Nur im Ellbogen beugen", "只滚到能控制的距离": "Nur so weit rollen, wie du kontrollieren kannst", "合拢": "Zusammenführen", "后脚收到前脚旁": "Hinteren Fuß neben den vorderen setzen", "后脚跟跟着转": "Hintere Ferse dreht mit", "后膝快碰地": "Hinteres Knie fast am Boden", "后臂有拉伸感": "Dehnung hinten im Arm", "向两侧抬起": "Seitlich anheben", "向前迈一大步": "Einen großen Schritt nach vorn", "吸气，收紧腹部": "Einatmen, Rumpf anspannen", "呼气，停一下": "Ausatmen, kurz halten", "哑铃侧平举": "Kurzhantel-Seitheben", "哑铃弯举": "Kurzhantel-Curl", "哑铃行进弓步": "Kurzhantel-Ausfallschritt im Gehen", "哑铃过头臂屈伸": "Kurzhantel-Trizepsstrecken über Kopf", "坐在凳上，两脚踩住踏板，膝盖微屈，双手握住把手，背挺直；把肘贴着身体往后拉，把手拉到肚脐上方，肩胛骨往中间夹，停一下，再慢慢伸回到手臂伸直、肩胛骨被往前带。上身只在开始时稍往前、拉的时候回到直立，不前后摆着借力。拉的时候呼气。腰疼就停。": "Setz dich auf den Sitz, die Füße auf der Fußplatte, Knie leicht gebeugt, Hände am Griff, Rücken gerade. Zieh die Ellbogen am Körper entlang nach hinten, bis der Griff knapp über dem Bauchnabel ist, und drück die Schulterblätter zusammen; kurz halten, dann streck langsam zurück, bis die Arme gestreckt sind und die Schulterblätter nach vorn gezogen werden. Der Oberkörper lehnt sich nur am Anfang etwas nach vorn und kommt beim Ziehen in die Aufrechte; schaukle nicht vor und zurück, um Schwung zu holen. Atme beim Ziehen aus. Hör auf, wenn der untere Rücken wehtut.", "坐在凳子上，大腿水平，前脚掌踩在一块杠铃片或木块上，脚跟悬空；两只哑铃（或一个杠铃片）放在膝盖上，用手扶稳。先让脚跟慢慢放到最低，小腿有拉伸感，再把脚跟抬到最高，停一下，再慢慢放下。膝盖一直弯着，这样练的主要是比目鱼肌。跟腱疼就停。": "Setz dich auf eine Bank, die Oberschenkel waagerecht, die Fußballen auf einer Hantelscheibe oder einem Block, die Fersen hängen frei. Leg zwei Kurzhanteln (oder eine Hantelscheibe) auf die Knie und halte sie mit den Händen fest. Lass zuerst die Fersen langsam so tief sinken, bis du eine Dehnung in den Waden spürst, heb sie dann so hoch du kannst, kurz halten und langsam absenken. Die Knie bleiben die ganze Zeit gebeugt, so trainierst du vor allem den Schollenmuskel. Hör auf, wenn die Achillessehne wehtut.", "坐在凳子上，身体前倾，两前臂放在大腿上、手腕伸出膝盖外，掌心朝上，每只手握一只轻哑铃；前臂贴住大腿不动，先让哑铃慢慢垂到手腕往下弯，再只用手腕把哑铃往上卷到最高，停一下，再慢慢放下。手腕或前臂疼就停。": "Setz dich auf eine Bank und lehn dich nach vorn, die Unterarme liegen auf den Oberschenkeln, die Handgelenke ragen über die Knie, Handflächen nach oben, in jeder Hand eine leichte Kurzhantel. Die Unterarme bleiben auf den Oberschenkeln; lass die Hanteln zuerst langsam sinken, sodass die Handgelenke nach unten knicken, rolle sie dann nur mit den Handgelenken so hoch du kannst, kurz halten und langsam absenken. Hör auf, wenn Handgelenke oder Unterarme wehtun.", "坐好，大腿卡在护垫下，双手比肩宽握住横杆；上身稍往后仰一点，胸口抬起。先把肩膀往下沉，再把肘往下、往后拉，横杆拉到锁骨或上胸，停一下，再慢慢放回到手臂伸直。上身角度不变，不靠后仰把杆拽下来；拉的时候呼气。肩膀疼就停；横杆不要拉到脖子后面。": "Setz dich, die Oberschenkel unter dem Polster eingeklemmt, und greif die Stange breiter als schulterbreit. Lehn dich leicht zurück und heb die Brust. Zieh zuerst die Schultern nach unten, dann die Ellbogen nach unten und hinten, bis die Stange Schlüsselbein oder obere Brust erreicht; kurz halten, dann lass sie langsam hochgehen, bis die Arme gestreckt sind. Der Winkel des Oberkörpers bleibt gleich; lehn dich nicht zurück, um die Stange herunterzureißen. Atme beim Ziehen aus. Hör auf, wenn die Schultern wehtun, und zieh die Stange nie hinter den Nacken.", "坐姿提踵": "Sitzendes Wadenheben", "坐姿绳索划船": "Sitzendes Kabelrudern", "大腿后侧拉伸": "Dehnung hinten im Oberschenkel", "头从手臂中间穿过": "Der Kopf kommt zwischen den Armen durch", "头稍往后让开": "Kopf leicht nach hinten nehmen", "夹一下胸": "Brust zusammendrücken", "小步稳稳地走": "Kleine, sichere Schritte", "小腿有拉伸感": "Dehnung in den Waden", "小腿竖直": "Schienbeine senkrecht", "屁股往后坐": "Hüfte nach hinten setzen", "屁股往后推": "Hüfte nach hinten schieben", "屁股贴凳": "Hüfte an der Bank", "屈髋慢慢下放": "Hüfte beugen und langsam absenken", "山羊挺身": "Rückenstrecken (45°)", "底部": "Unten", "弯举": "Curl", "慢慢下放": "Langsam absenken", "慢慢伸回": "Langsam zurückstrecken", "慢慢回": "Langsam zurück", "慢慢回到胸前": "Langsam zurück zur Brust", "慢慢展开": "Langsam aufrollen", "慢慢往前滚": "Langsam nach vorn rollen", "慢慢打开": "Langsam öffnen", "慢慢放到上胸两侧": "Langsam neben die obere Brust absenken", "慢慢放到伸直": "Langsam bis zu gestreckten Armen absenken", "慢慢放到手臂伸直": "Langsam absenken, bis die Arme gestreckt sind", "慢慢放到最低": "Langsam ganz nach unten absenken", "慢慢放到脑后": "Langsam hinter den Kopf absenken", "慢慢放回肩前": "Langsam zurück zu den Schultern senken", "慢慢滚出": "Langsam herausrollen", "慢慢起来": "Langsam hochkommen", "手停在下胸前": "Hände stoppen vor der unteren Brust", "手只是扶着绳子": "Hände halten das Seil nur", "手扶稳哑铃": "Hände halten die Kurzhanteln ruhig", "手臂只是挂着": "Arme hängen nur", "手臂基本伸直": "Arme fast gestreckt", "手臂往两侧抬": "Arme seitlich anheben", "把两边的滑轮调到比肩高，两手各握一个把手，站在中间、一只脚稍往前，上身微微前倾；手臂张开，肘微屈并保持这个角度。像抱一棵大树一样，把两只手从两边划弧线合到下胸前方，夹一下胸，再慢慢打开到胸口有拉伸感。整组只动肩关节，肘的弯度不变，不是推出去。肩前侧疼就停；打开时别拉过肩膀后面太多。": "Stell beide Seilzüge höher als die Schultern ein und nimm in jede Hand einen Griff. Steh in der Mitte, ein Fuß etwas vorn, Oberkörper leicht nach vorn geneigt; öffne die Arme mit leicht gebeugten Ellbogen und behalte diesen Winkel bei. Zieh beide Hände wie beim Umarmen eines großen Baums im Bogen vor der unteren Brust zusammen, press die Brust kurz zusammen und öffne dann langsam, bis du eine Dehnung in der Brust spürst. Den ganzen Satz über bewegen sich nur die Schultergelenke, die Ellbogenbeugung bleibt gleich; es ist kein Drücken. Hör auf, wenn die Schulter vorn wehtut, und lass die Arme beim Öffnen nicht weit hinter die Schultern gehen.", "把凳子调到大约 30°，坐好后背和头靠在凳上，两脚踩实地面；两手各拿一只哑铃放在上胸两侧，前臂竖直，肘在手腕下方、和身体约成 45–60°。肩胛骨往后往下收，呼气把哑铃推到肩膀正上方，不要互相撞，再用 2 秒慢慢放回上胸两侧。凳子角度太高会变成推肩。肩前侧疼就停；肩有旧伤的先用更轻的重量或改平板。": "Stell die Bank auf etwa 30° und setz dich so, dass Rücken und Kopf anliegen und beide Füße fest am Boden stehen. Halte je eine Kurzhantel neben der oberen Brust, Unterarme senkrecht, Ellbogen unter den Handgelenken und etwa 45–60° vom Körper weg. Zieh die Schulterblätter zurück und nach unten, drück die Kurzhanteln beim Ausatmen über die Schultern, ohne dass sie aneinanderstoßen, und senk sie dann in 2 Sekunden zurück neben die obere Brust. Ist die Bank zu steil, wird es zum Schulterdrücken. Hör auf, wenn die Schulter vorn wehtut; bei einer alten Schulterverletzung nimm weniger Gewicht oder eine flache Bank.", "把滑轮调到比头稍高，装上绳索，双手掌心相对握住两端，后退一步站稳；把绳子拉向脸，同时把两手往两边分开，肘抬高、比手腕略低或齐平，停一下感觉肩胛骨往中间夹，再慢慢伸回。用轻重量、慢慢做，不耸肩、不后仰。肩膀疼就停。": "Stell den Kabelzug etwas höher als den Kopf ein, mit Seilgriff; fass beide Enden mit den Handflächen zueinander und geh einen Schritt zurück in einen sicheren Stand. Zieh das Seil zum Gesicht und zieh dabei die Hände auseinander, Ellbogen hoch, auf Höhe der Handgelenke oder etwas darunter; halte kurz und spür, wie die Schulterblätter zur Mitte zusammenrücken, dann streck langsam zurück. Nimm wenig Gewicht und bewege dich langsam, Schultern nicht hochziehen, nicht nach hinten lehnen. Hör auf, wenn die Schultern wehtun.", "把滑轮调到高处，侧对器械站好，两脚比肩宽，双手握住把手举在靠近器械一侧的肩上方；手臂基本伸直，由髋和躯干带动转身，把把手斜着拉到对侧膝盖外侧，后脚脚跟跟着转，停一下，再控制着回到高处。不是只用手臂拉。做完一侧换另一侧。腰疼就停。": "Stell den Kabelzug hoch ein und stell dich seitlich zum Gerät, Füße breiter als die Schultern, beide Hände am Griff über der Schulter, die näher am Gerät ist. Mit fast gestreckten Armen drehst du dich aus Hüfte und Rumpf und ziehst den Griff diagonal nach unten außen am gegenüberliegenden Knie vorbei; die hintere Ferse dreht mit; halte kurz und kehre dann kontrolliert nach oben zurück. Zieh nicht nur mit den Armen. Mach erst eine Seite fertig, dann wechsle. Hör auf, wenn der untere Rücken wehtut.", "抬到和肩差不多高": "Bis etwa auf Schulterhöhe heben", "抬到和背齐平": "Bis auf Höhe des Rückens heben", "拉下": "Herunterziehen", "拉到上胸": "Zur oberen Brust ziehen", "拉到下肋": "Zu den unteren Rippen ziehen", "拉到肚脐上方": "Knapp über den Bauchnabel ziehen", "拉到脸前": "Zum Gesicht ziehen", "拉向腹部": "Zum Bauch ziehen", "掌心朝上": "Handflächen nach oben", "掌心朝下弯起": "Mit Handflächen nach unten curlen", "掌心相对弯起": "Mit Handflächen zueinander curlen", "控制着回到高处": "Kontrolliert nach oben zurück", "推到肩膀正上方": "Über die Schultern nach oben drücken", "推回肩膀上方": "Zurück über die Schultern drücken", "握紧哑铃": "Kurzhanteln fest greifen", "撑起": "Hochdrücken", "撑起到手臂伸直": "Hochdrücken bis die Arme gestreckt sind", "收紧腹部": "Bauch anspannen", "收紧腹部，夹臀": "Bauch anspannen, Gesäß zusammenpressen", "收紧腹部，腰不塌": "Bauch anspannen, Rücken nicht durchhängen", "放到胸口下沿": "Bis zum unteren Brustrand absenken", "斜着拉到对侧膝外": "Diagonal am gegenüberliegenden Knie vorbeiziehen", "杠在脚掌中间上方": "Stange über der Fußmitte", "杠铃划船": "Langhantel-Rudern", "杠铃卧推": "Langhantel-Bankdrücken", "杠铃压在后背": "Stange auf dem oberen Rücken", "杠铃在头顶正上方": "Stange direkt über dem Kopf", "杠铃在肩膀正上方": "Stange direkt über den Schultern", "杠铃在脚掌中间上方": "Stange über der Fußmitte", "杠铃弯举": "Langhantel-Curl", "杠铃放在深蹲架上，高度在胸口附近；钻到杠下，杠铃压在后背上方（斜方肌上），双手握紧，起杠后退两三步，两脚比肩略宽、脚尖稍朝外。吸一大口气、收紧腹部，屁股往后、膝盖朝脚尖方向一起弯，杠铃始终在脚掌中间的正上方；蹲到大腿接近水平或能保持背平的深度，脚跟踩实，再发力站起，站稳后换气。一定要设好安全杆，高度在最低点杠铃下方一点。腰疼、膝盖疼就停；没练过的先把高脚杯深蹲练熟。": "Leg die Stange in einem Kniebeugenständer auf etwa Brusthöhe ab. Tritt unter die Stange, sodass sie auf dem oberen Rücken (auf dem Trapezmuskel) liegt, greif fest zu, heb sie aus dem Ständer und geh zwei oder drei Schritte zurück, Füße etwas breiter als die Schultern, Fußspitzen leicht nach außen. Atme tief ein und spann an, setz dann die Hüfte nach hinten, während die Knie in Richtung der Fußspitzen beugen, und halte die Stange die ganze Zeit über der Fußmitte. Geh runter, bis die Oberschenkel etwa waagerecht sind oder so tief, wie du den Rücken gerade halten kannst, Fersen fest am Boden, drück dich dann hoch und atme erst wieder, wenn du stehst. Stell die Sicherheitsablagen immer knapp unter den tiefsten Punkt der Stange. Hör auf, wenn der untere Rücken oder die Knie wehtun; wenn du neu dabei bist, beherrsche zuerst den Goblet Squat.", "杠铃深蹲": "Langhantel-Kniebeuge", "杠铃直直往上": "Stange gerade nach oben drücken", "杠铃站姿推举": "Stehendes Langhantel-Schulterdrücken", "杠铃站姿提踵": "Stehendes Wadenheben mit Langhantel", "杠铃罗马尼亚硬拉": "Rumänisches Kreuzheben mit Langhantel", "杠铃臀推": "Hip Thrust mit Langhantel", "杠铃贴着大腿滑": "Stange gleitet an den Oberschenkeln entlang", "杠铃贴着腿走": "Stange bleibt nah an den Beinen", "杠铃走直线": "Stange bewegt sich auf gerader Linie", "沿原路放回": "Auf demselben Weg zurücksenken", "用腹部拉回来": "Mit dem Bauch zurückziehen", "硬拉": "Kreuzheben", "站位": "Aufstellen", "站直不后仰": "Aufrecht stehen, nicht zurücklehnen", "站直或坐在有靠背的凳上，双手托住一只哑铃的一端，举到头顶正上方；上臂贴近耳朵、肘朝前上方，只弯肘把哑铃慢慢放到脑后，后臂（三头肌）有拉伸感就停，再伸直手臂把哑铃举回头顶。收紧腹部，腰不后仰，肘不往两边张。肘或肩疼就停；肩举不过头的先换成绳索下压。": "Steh oder sitz auf einer Bank mit Rückenlehne und halte ein Ende einer Kurzhantel mit beiden Händen gerade über dem Kopf. Halte die Oberarme nah an den Ohren, die Ellbogen zeigen nach vorn oben, und beug nur die Ellbogen, um die Kurzhantel langsam hinter den Kopf zu senken, bis du eine Dehnung hinten in den Armen (Trizeps) spürst; streck dann die Arme und heb sie wieder über den Kopf. Spann den Bauch an, geh nicht ins Hohlkreuz und lass die Ellbogen nicht nach außen ausweichen. Hör auf, wenn Ellbogen oder Schultern wehtun; kannst du die Arme nicht ganz über den Kopf heben, mach stattdessen Trizepsdrücken am Kabelzug.", "站直，两手各拿一只哑铃垂在身体两侧，掌心朝前；上臂贴住身体，只弯肘把哑铃弯到肩前，停一下，再用 2 秒慢慢放到手臂伸直。肘不要往前跑，身体不晃。也可以左右交替。弯起时呼气。肘内侧疼就停。": "Steh aufrecht, in jeder Hand eine Kurzhantel seitlich am Körper, Handflächen nach vorn. Halte die Oberarme am Körper und beug nur die Ellbogen, um die Kurzhanteln bis zu den Schultern zu curlen; halte kurz, senk dann in 2 Sekunden, bis die Arme gestreckt sind. Lass die Ellbogen nicht nach vorn wandern und den Körper nicht schwingen. Du kannst auch abwechselnd die Arme nehmen. Atme beim Curlen aus. Hör auf, wenn die Innenseite des Ellbogens wehtut.", "站直，两手各拿一只哑铃垂在身体两侧，掌心相对（像握锤子）；上臂贴住身体，只弯肘把哑铃弯到肩前，掌心一直相对，停一下，再慢慢放下。身体不前后晃。弯起时呼气。肘或前臂疼就停。": "Steh aufrecht, in jeder Hand eine Kurzhantel seitlich am Körper, Handflächen zueinander (wie beim Halten eines Hammers). Halte die Oberarme am Körper und beug nur die Ellbogen, um die Kurzhanteln bis zu den Schultern zu curlen, die Handflächen zeigen weiter zueinander; halte kurz, senk dann langsam. Schwing nicht vor und zurück. Atme beim Curlen aus. Hör auf, wenn Ellbogen oder Unterarme wehtun.", "站直，两手各拿一只轻哑铃垂在身体两侧，上身稍往前倾，肘微屈；把手臂往两侧抬到和肩膀差不多高，肘略高于手，停一下，再用 2 秒慢慢放下。用能控制的轻重量，不耸肩、不甩身体。肩膀疼就停，或者只举到不疼的高度。": "Steh aufrecht, in jeder Hand eine leichte Kurzhantel seitlich am Körper, der Oberkörper leicht nach vorn geneigt, die Ellbogen leicht gebeugt. Heb die Arme seitlich bis etwa auf Schulterhöhe, Ellbogen etwas höher als die Hände; halte kurz und senk sie dann in 2 Sekunden. Nimm ein leichtes Gewicht, das du kontrollieren kannst, Schultern nicht hochziehen, nicht schwingen. Hör auf, wenn die Schultern wehtun, oder heb nur so hoch, wie es schmerzfrei geht.", "站直，两脚与髋同宽，掌心朝前、与肩同宽握住杠铃，垂在大腿前；上臂贴住身体两侧不动，只弯肘把杠铃弯到胸前，停一下，再用 2 秒慢慢放到手臂伸直。身体不前后晃，不靠甩腰。弯起时呼气。手腕或肘内侧疼就停，可以改用曲杆或哑铃。": "Steh aufrecht, Füße hüftbreit, greif die Stange schulterbreit mit den Handflächen nach vorn, sie hängt vor den Oberschenkeln. Halte die Oberarme ruhig an den Seiten und beug nur die Ellbogen, um die Stange bis zur Brust zu curlen; halte kurz und senk sie dann in 2 Sekunden, bis die Arme gestreckt sind. Schwing nicht und hol keinen Schwung aus dem Rücken. Atme beim Curlen aus. Hör auf, wenn Handgelenke oder die Innenseite der Ellbogen wehtun; eine SZ-Stange oder Kurzhanteln können angenehmer sein.", "站直，两脚与髋同宽，杠铃从架子上取下放在锁骨和肩前，握距比肩略宽，手腕在肘的正上方或稍靠前。吸气收紧腹部、夹臀，头稍往后让开，把杠铃直直往上推，过了额头就把头从手臂中间送回来，在头顶正上方锁定，杠铃、肩、髋、脚掌中间在一条竖线上；再慢慢放回肩前。腰往后仰说明太重了。腰疼或肩疼就停；肩举不过头的先别做。": "Steh aufrecht, Füße hüftbreit; nimm die Stange aus dem Ständer und leg sie auf Schlüsselbeine und vordere Schultern, Griff etwas breiter als schulterbreit, Handgelenke über oder leicht vor den Ellbogen. Atme ein, spann den Bauch an und press das Gesäß zusammen, nimm den Kopf leicht zurück und drück die Stange gerade nach oben; sobald sie an der Stirn vorbei ist, schieb den Kopf zwischen den Armen durch und fixiere sie direkt über dem Kopf, sodass Stange, Schultern, Hüfte und Fußmitte auf einer senkrechten Linie liegen. Senk sie dann langsam zurück zu den Schultern. Wenn du nach hinten lehnst, ist es zu schwer. Hör auf, wenn der untere Rücken oder die Schultern wehtun; kannst du die Arme nicht ganz über den Kopf heben, lass diese Übung vorerst aus.", "站直，掌心朝下、与肩同宽握住杠铃（或曲杆），垂在大腿前；上臂贴住身体，手腕保持平直，只弯肘把杠铃弯到胸前，停一下再慢慢放下。重量比正握弯举轻得多。手腕不要往下垂，肘不往前跑。手腕或肘外侧疼就停。": "Steh aufrecht und halte die Stange (oder eine SZ-Stange) schulterbreit mit den Handflächen nach unten, sie hängt vor den Oberschenkeln. Halte die Oberarme am Körper und die Handgelenke gerade und beug nur die Ellbogen, um die Stange bis zur Brust zu curlen; halte kurz und senk sie dann langsam. Nimm deutlich weniger Gewicht als beim normalen Curl. Lass die Handgelenke nicht abknicken und die Ellbogen nicht nach vorn wandern. Hör auf, wenn Handgelenke oder die Außenseite der Ellbogen wehtun.", "站直，正常呼吸": "Aufrecht stehen, normal atmen", "站直，臀部夹紧": "Aufrecht stehen, Gesäß fest", "绳索下压": "Trizepsdrücken am Kabelzug", "绳索伐木": "Wood Chop am Kabelzug", "绳索卷腹": "Kniender Crunch am Kabelzug", "绳索夹胸": "Fliegende am Kabelzug", "绳索面拉": "Face Pull am Kabelzug", "绳索髋屈伸": "Pull-through am Kabelzug", "绷紧": "Anspannen", "肋骨往骨盆卷": "Rippen zum Becken rollen", "肘不动": "Ellbogen bleiben ruhig", "肘不往两边张": "Ellbogen nicht nach außen", "肘不往前跑": "Ellbogen wandern nicht nach vorn", "肘固定在身体两侧": "Ellbogen fest an den Seiten", "肘在杠铃下方稍前": "Ellbogen unter und leicht vor der Stange", "肘往下往后拉": "Ellbogen nach unten und hinten ziehen", "肘往后": "Ellbogen nach hinten", "肘往后上方拉": "Ellbogen nach hinten oben ziehen", "肘微屈": "Ellbogen leicht gebeugt", "肘微屈，角度不变": "Ellbogen leicht gebeugt, Winkel bleibt", "肘抬高": "Ellbogen hoch", "肘略高于手": "Ellbogen etwas über den Händen", "肘约 45–60°": "Ellbogen etwa 45–60°", "肘贴着身体往后拉": "Ellbogen am Körper entlang nach hinten ziehen", "肩在杠铃正上方": "Schultern über der Stange", "肩胛骨往中间夹": "Schulterblätter zusammenpressen", "肩胛骨轻轻收": "Schulterblätter sanft zusammenziehen", "肩膀不往下压": "Schultern nicht nach unten drücken", "肩髋膝一条线": "Schultern, Hüfte und Knie auf einer Linie", "肱桡肌": "Oberarm-Speichen-Muskel", "背对低滑轮站好，绳索从两腿之间穿过，双手握住两端，往前走两步让绳子绷紧，两脚比肩略宽；膝盖微屈，屁股往后推、上身前倾，手臂放松跟着被拉到两腿之间，背平；再用臀部发力把髋往前送、站直，臀部夹紧，不后仰。手臂只是挂着，不用手拉。腰疼就停。": "Stell dich mit dem Rücken zu einem tiefen Kabelzug, das Seil läuft zwischen deinen Beinen durch, du hältst beide Enden; geh zwei Schritte nach vorn, bis das Seil gespannt ist, die Füße etwas breiter als schulterbreit. Knie leicht gebeugt, schiebe die Hüfte nach hinten und neige den Oberkörper nach vorn; die entspannten Arme werden zwischen den Beinen nach hinten gezogen, Rücken gerade. Dann schiebst du die Hüfte mit dem Gesäß nach vorn und richtest dich auf, Gesäß fest angespannt, ohne ins Hohlkreuz zu gehen. Die Arme hängen nur; zieh nicht mit ihnen. Hör auf, wenn der untere Rücken schmerzt.", "背平": "Rücken gerade", "背平，收紧腹部": "Rücken gerade, Bauch angespannt", "背挺直": "Rücken aufrecht", "背靠一张稳的凳子坐在地上，凳子边缘顶在肩胛骨下方，杠铃（套上护垫）放在髋部折痕上，双手扶住；两脚踩地、比髋略宽，顶到最高时小腿竖直。收紧腹部、下巴微收，用脚跟把髋往上顶到肩、髋、膝成一条线，臀部夹紧停一下，再慢慢放下。最高点不要靠腰往上拱。腰疼就停；没练过的先做单腿臀桥或徒手臀推。": "Setz dich mit dem Rücken an eine stabile Bank auf den Boden, die Kante knapp unter den Schulterblättern, die Langhantel (mit Polster) liegt in der Hüftfalte, die Hände halten sie. Füße flach, etwas breiter als die Hüfte, so aufgestellt, dass die Schienbeine oben senkrecht stehen. Spann den Bauch an, zieh das Kinn leicht ein und drücke dich über die Fersen nach oben, bis Schultern, Hüfte und Knie auf einer Linie sind; Gesäß fest anspannen und kurz halten, dann langsam absenken. Geh oben nicht ins Hohlkreuz, um höher zu kommen. Hör auf, wenn der untere Rücken schmerzt; wenn du neu dabei bist, beginne mit dem einbeinigen Glute Bridge oder mit Hip Thrust ohne Geräte.", "胸口抬起，拉直手臂": "Brust heben, Arme strecken", "胸口有拉伸感就停": "Stopp, sobald du eine Dehnung in der Brust spürst", "脚在身后": "Füße hinter dir", "脚往地上蹬": "Boden wegdrücken", "脚跟往下踩": "Über die Fersen nach unten drücken", "脚跟抬到最高": "Fersen so hoch wie möglich", "脚跟踩实站起": "Fersen fest, aufstehen", "腕弯举": "Handgelenkcurl", "腰不后仰": "Nicht ins Hohlkreuz gehen", "膝盖伸直": "Knie gestreckt", "膝盖微屈，角度不变": "Knie weich, Winkel bleibt gleich", "膝盖朝脚尖方向": "Knie folgen den Zehen", "臀发力，髋往前送": "Gesäß schiebt die Hüfte nach vorn", "臀和背发力抬起": "Gesäß und Rücken heben dich", "臀部发力往前送": "Hüfte mit dem Gesäß nach vorn schieben", "调好 45° 山羊挺身凳，护垫在髋骨下方（不顶住肚子），脚跟卡在滚轴下；双手交叉放在胸前，从头到脚成一条直线开始，屈髋慢慢往下放到上身接近竖直，再用臀部和背部把上身抬回到和腿成一条线就停。顶端不往后拱腰。腰疼就停；刚开始只做小幅度，熟练后再抱杠铃片加重。": "Stell die 45°-Hyperextension-Bank so ein, dass das Polster unter den Hüftknochen liegt (nicht in den Bauch drückt), die Fersen unter den Rollen eingehakt. Verschränke die Arme vor der Brust und starte mit dem Körper in einer Linie von Kopf bis Fuß. Beuge dich in der Hüfte und senke den Oberkörper langsam ab, bis er fast senkrecht ist, dann hebe ihn mit Gesäß und Rücken wieder an, bis er mit den Beinen auf einer Linie ist, und höre dort auf. Geh oben nicht über die Linie hinaus ins Hohlkreuz. Hör auf, wenn der untere Rücken schmerzt; fang mit kleinem Bewegungsradius an und halte erst mit zunehmender Sicherheit eine Hantelscheibe vor die Brust.", "跪在软垫上，双手握住健腹轮放在肩膀正下方；收紧腹部、臀部夹紧，让骨盆微微后倾，慢慢把轮子往前滚，身体跟着放长，只滚到还能保持腰不塌的距离，停一下，再用腹部把轮子拉回来。刚开始只滚一小段，或者对着墙滚。腰往下塌或腰疼就停；没练过的先练死虫式和平板支撑。": "Knie dich auf eine weiche Matte und halte den Bauchroller direkt unter den Schultern. Spann den Bauch an und das Gesäß fest an, sodass sich das Becken leicht nach hinten kippt, dann roll den Roller langsam nach vorn, dein Körper streckt sich mit, nur so weit, wie du den unteren Rücken vom Durchhängen abhalten kannst; kurz halten, dann zieh den Roller mit dem Bauch zurück. Roll am Anfang nur ein kleines Stück oder gegen eine Wand. Hör auf, wenn der untere Rücken durchhängt oder schmerzt; wenn du neu dabei bist, übe zuerst Dead Bugs und Unterarmstütz.", "蹬起，后脚跟上": "Hochdrücken, hinteren Fuß nachziehen", "身体不甩": "Körper nicht schwingen", "轮子回到肩下": "Rad zurück unter die Schultern", "轻碰胸口，不弹": "Brust nur leicht berühren, nicht abfedern", "迈步下蹲": "Schritt und absenken", "锁定": "Fixieren", "锤式弯举": "Hammer Curl", "面对高滑轮站好，装上绳索，双手掌心相对握住；上身稍往前倾，上臂贴住身体两侧、肘固定不动，从胸前把绳子往下压到手臂伸直，最低点把两只手稍往两边分开，停一下，再慢慢回到前臂接近水平。只动肘关节，肩膀不往下压。肘疼就停。": "Stell dich vor einen hohen Kabelzug mit Seilgriff und halte ihn mit den Handflächen zueinander. Neige den Oberkörper leicht nach vorn, die Oberarme am Körper, die Ellbogen fixiert, und drücke das Seil von der Brust nach unten, bis die Arme gestreckt sind; unten die Hände leicht auseinanderziehen, kurz halten, dann langsam zurück, bis die Unterarme fast waagrecht sind. Nur die Ellbogen bewegen sich; drück nicht mit den Schultern nach unten. Hör auf, wenn die Ellbogen schmerzen.", "面对高滑轮跪下，双手握住绳索两端放在头两侧；髋固定在膝盖正上方不动，呼气，用腹部把肋骨往骨盆方向卷，背弓成圆弧、头跟着往下，停一下，再慢慢展开回到上身直立。是脊柱卷起来，不是屁股往后坐、用髋弯腰；手只是扶着绳子，不用手拉。腰疼就停。": "Knie dich vor einen hohen Kabelzug und halte die beiden Seilenden neben dem Kopf. Die Hüfte bleibt fest über den Knien; atme aus und rolle mit dem Bauch die Rippen Richtung Becken, der Rücken rundet sich und der Kopf folgt nach unten; kurz halten, dann langsam wieder aufrollen, bis der Oberkörper aufrecht ist. Die Wirbelsäule rollt sich ein; du setzt nicht die Hüfte nach hinten und beugst dich aus der Hüfte. Die Hände halten das Seil nur; zieh nicht mit ihnen. Hör auf, wenn der untere Rücken schmerzt.", "髋和躯干带动转身": "Hüfte und Rumpf drehen dich", "髋固定不动": "Hüfte bleibt fix", "髋在膝盖正上方": "Hüfte über den Knien", "髋往上顶": "Hüfte nach oben drücken", "髋往前送": "Hüfte nach vorn schieben", "高位下拉": "Latzug", "胸": "Brust", "铁馆·推": "Kraftraum · Drücken", "背": "Rücken", "铁馆·拉": "Kraftraum · Ziehen", "肩": "Schultern", "铁馆·肩": "Kraftraum · Schultern", "臂": "Arme", "铁馆·臂": "Kraftraum · Arme", "股四与臀": "Oberschenkel vorne und Gesäß", "铁馆·腿": "Kraftraum · Beine", "后链": "Hintere Kette", "铁馆·髋铰链": "Kraftraum · Hip Hinge", "铁馆·核心": "Kraftraum · Rumpf", "小腿与前臂": "Waden und Unterarme", "铁馆·小腿前臂": "Kraftraum · Waden, Unterarme", "铁馆四周": "Vier Wochen im Kraftraum", "先在下面挑一种分化排进一周，再按这四周走：前三周慢慢加，第 4 周减量。这是实践安排，不是研究里的方案。": "Such dir unten einen Split für deine Woche aus und folge dann diesen vier Wochen: drei Wochen langsam steigern, in Woche 4 Entlastung. Das ist ein praktischer Plan, kein Protokoll aus einer Studie.", "按挑好的分化练，每组停在还能再做 3 次的地方。杠铃动作用能轻松做够次数的重量，先把动作做对；头一周酸痛很正常。": "Trainiere nach dem gewählten Split und beende jeden Satz mit etwa 3 Wiederholungen in Reserve. Nimm bei Langhantelübungen Gewichte, die du locker bewältigst, und lerne zuerst die saubere Technik; Muskelkater in der ersten Woche ist normal.", "加组": "Mehr Sätze", "每节课前两个动作各多做 1 组（做完按 ↺ 重做这一组），其余照旧；每组还剩 2 次左右就停。": "Mach bei den ersten beiden Übungen jeder Einheit je 1 Satz mehr (drück ↺, um den Satz zu wiederholen), den Rest wie gehabt; beende jeden Satz mit etwa 2 Wiederholungen in Reserve.", "加重": "Mehr Gewicht", "上周做够次数还剩 2 次以上的动作，这周加一点重量：哑铃加一档，杠铃每边加 1.25–2.5 kg；每组还剩 1–2 次就停。": "Wenn du letzte Woche die Wiederholungen mit 2 oder mehr in Reserve geschafft hast, nimm etwas mehr Gewicht: eine Stufe bei Kurzhanteln oder 1.25–2.5 kg pro Seite an der Langhantel; beende jeden Satz mit 1–2 Wiederholungen in Reserve.", "每节课只做一半组数（做完就按 → 跳过），重量不变，每组还剩 3 次以上。下一轮从第 2 周的组数开始，重量用第 3 周的。": "Mach in jeder Einheit die Hälfte der Sätze (→ drücken, um den Rest zu überspringen) mit gleichem Gewicht und mit 3 oder mehr Wiederholungen in Reserve. Beginne die nächste Runde mit den Sätzen von Woche 2 und den Gewichten von Woche 3.", "第 1 天": "Tag 1", "第 2 天": "Tag 2", "第 3 天": "Tag 3", "上下肢四练": "Oberkörper/Unterkörper, 4 Tage", "上肢 1": "Oberkörper 1", "下肢 1": "Unterkörper 1", "上肢 2": "Oberkörper 2", "下肢 2": "Unterkörper 2", "推拉腿": "Push, Pull, Beine", "推": "Drücken", "拉": "Ziehen", "腿": "Beine", "骑行赛季保持": "Erhaltung in der Radsaison", "比赛季里一周 1–2 节，放在轻松骑之后或休息日，比赛前两天不练；每个动作只做 2 组，重量不减，保住力量就够。研究没有给出赛季里该练多少，这是实践安排；表里按整节课算，赛季里减半。": "In der Wettkampfsaison 1–2 Einheiten pro Woche, nach einer lockeren Ausfahrt oder an einem Ruhetag, keine in den zwei Tagen vor einem Rennen; 2 Sätze pro Übung mit unverändertem Gewicht reichen, um die Kraft zu halten. Keine Studie gibt eine Dosis für die Saison an, das ist eine praktische Wahl; die Tabelle rechnet mit ganzen Einheiten, in der Saison halbierst du sie.", "一周三练": "Drei Tage pro Woche", "一周 3 天、隔天练，每天两节、50 分钟左右，6 个肌群各练一次；核心、小腿和前臂想练就加在第 3 天后面。": "Drei Tage pro Woche, jeweils mit einem Tag Abstand, pro Tag zwei Einheiten von etwa 50 Minuten, sodass sechs Muskelgruppen je eine Einheit bekommen; Rumpf, Waden und Unterarme hängst du bei Bedarf an Tag 3 an.", "一周 4 天，上肢、下肢轮着来，每天两节、45 分钟左右，8 个肌群各练一次；连练两天就歇一天。": "Vier Tage pro Woche, Oberkörper und Unterkörper im Wechsel, pro Tag zwei Einheiten von etwa 45 Minuten, sodass alle acht Muskelgruppen je eine Einheit bekommen; nach zwei Tagen am Stück gibt es einen Ruhetag.", "推、拉、腿各一天，每天两节、50 分钟左右。练满一个四周计划、恢复得过来，再考虑一周转两轮（6 天，组数翻倍）。": "Je ein Tag für Drücken, Ziehen und Beine, jeweils zwei Einheiten von etwa 50 Minuten. Wenn du einen Vierwochenplan durchgezogen hast und dich gut erholst, kannst du in 6 Tagen zweimal durchlaufen und die Sätze verdoppeln.", "✕ 只做半程": "✕ Nur halbe Bewegung", "✕ 挺腰后仰": "✕ Hohlkreuz", "✕ 重心偏向一只手": "✕ Gewicht auf einer Hand", "✕ 脚踩得太远": "✕ Füße zu weit vorn", "✕ 直腿硬落地": "✕ Harte Landung, Beine gestreckt", "✕ 手臂没摆": "✕ Kein Armschwung", "✕ 前脚跟离地": "✕ Vordere Ferse hebt ab", "✕ 倒得太快、砸到地上": "✕ Zu schnell, ungebremst auf den Boden", "✕ 塌腰挺肚子": "✕ Hohlkreuz, Bauch nach vorn", "背面": "Hinten", "从背面看": "HINTEN", "自由视角": "FREIE ANSICHT", "视角": "Blickwinkel", "复位": "Reset", "复位，回到默认角度": "Reset: zurück zum Standardwinkel", "双视角": "Zwei Ansichten", "左右拖动换角度": "Ziehen zum Drehen", "上雪之前": "Vor der ersten Abfahrt", "雪场·热身": "Schnee · Aufwärmen", "运动后拉伸": "Dehnen nach dem Sport", "通用·拉伸": "Allgemein · Dehnen", "高抬腿踏步": "Kniehebemarsch", "手臂画圈": "Armkreisen", "站姿转体": "Rumpfdrehen im Boardstand", "前后摆腿": "Beine schwingen", "提膝开髋": "Knie heben und öffnen", "下蹲举手": "Kniebeuge mit Armheben", "左右移重心": "Gewicht verlagern", "踮脚勾脚": "Zehen-Fersen-Wippe", "小跳软着陆": "Weiche kleine Sprünge", "握拳转手腕": "Handgelenke kreisen", "小腿拉伸": "Wadendehnung", "大腿前侧拉伸": "Dehnung Oberschenkel vorne", "半跪髋前侧拉伸": "Hüftbeugerdehnung im Halbkniestand", "仰卧四字拉伸": "Vierer-Dehnung im Liegen", "坐姿蝴蝶式": "Schmetterlingssitz", "婴儿式": "Kindhaltung", "仰卧扭转": "Drehdehnung im Liegen", "背后扣手扩胸": "Brustöffner", "合掌压腕": "Gebetsdehnung", "手背对压": "Umgekehrte Gebetsdehnung", "右腿在后": "Rechtes Bein hinten", "左腿在后": "Linkes Bein hinten", "右膝跪地": "Rechtes Knie am Boden", "左膝跪地": "Linkes Knie am Boden", "右脚搭上来": "Rechter Fuß oben", "左脚搭上来": "Linker Fuß oben", "膝盖倒向右边": "Knie nach rechts", "膝盖倒向左边": "Knie nach links", "转向板头": "Richtung Nose", "转向板尾": "Richtung Tail", "移向前脚": "Auf den vorderen Fuß", "移向后脚": "Auf den hinteren Fuß", "往上抬": "Hoch", "往下落": "Runter", "转过去": "Drehen", "转回中间": "Zurück zur Mitte", "往前摆": "Nach vorn", "往后摆": "Nach hinten", "提膝": "Knie hoch", "向外打开": "Nach außen öffnen", "收回放下": "Zurück und ab", "站起举手": "Aufstehen, Arme hoch", "移过去": "Verlagern", "踮起脚跟": "Fersen hoch", "屈膝": "Knie beugen", "轻轻跳起": "Leicht abspringen", "软着陆": "Weich landen", "膝盖抬到髋的高度": "Knie auf Hüfthöhe", "上身站直": "Aufrecht bleiben", "手臂跟着摆": "Arme schwingen mit", "脚轻轻落地": "Füße leise aufsetzen", "✕ 上身往后仰": "✕ Oberkörper lehnt zurück", "手臂伸直画大圈": "Arme lang, große Kreise", "腰不往前挺": "Kein Hohlkreuz", "肩膀放松不耸": "Schultern locker, nicht hochziehen", "✕ 弯着肘画小圈": "✕ Ellbogen gebeugt, kleine Kreise", "膝盖不跟着转": "Knie drehen nicht mit", "肩膀带着手臂转": "Schultern nehmen die Arme mit", "髋朝前不动": "Hüfte bleibt nach vorn", "✕ 髋和膝盖一起转": "✕ Hüfte und Knie drehen mit", "支撑腿膝盖微屈": "Standbein leicht gebeugt", "由小到大往前摆": "Nach vorn, erst klein, dann größer", "上身不跟着晃": "Oberkörper bleibt ruhig", "✕ 上身跟着前后晃": "✕ Oberkörper schwingt mit", "骨盆朝正前方": "Becken zeigt nach vorn", "膝盖抬高再打开": "Knie hoch, dann öffnen", "支撑腿站稳": "Standbein stabil", "✕ 上身往另一边歪": "✕ Oberkörper kippt zur anderen Seite", "臀部往后往下坐": "Gesäß nach hinten unten", "脚踩地站起来": "Boden wegdrücken, aufstehen", "从中间慢慢经过": "Langsam durch die Mitte", "上身不歪": "Oberkörper bleibt gerade", "这条腿用力": "Dieses Bein arbeitet", "髋平着移过去": "Hüfte waagerecht verschieben", "✕ 只歪上身，髋没过去": "✕ Nur der Oberkörper kippt, Hüfte bleibt", "脚跟离地，像前刃": "Fersen hoch, wie auf der Zehenkante", "脚尖勾起，像后刃": "Zehen hoch, wie auf der Fersenkante", "髋往后坐": "Hüfte nach hinten setzen", "手帮忙平衡": "Hände helfen beim Balancieren", "✕ 膝盖伸直，只弯腰": "✕ Knie gestreckt, nur der Rumpf beugt", "跳几厘米就够": "Ein paar Zentimeter reichen", "弯膝接住，声音要轻": "Knie beugen, leise landen", "✕ 直着腿砸下来": "✕ Landung mit steifen Beinen", "只有手腕在转": "Nur die Handgelenke drehen", "手肘贴着身体": "Ellbogen am Körper", "肩膀放松": "Schultern locker", "✕ 手肘离开身体，整条手臂在晃": "✕ Ellbogen weg vom Körper, ganzer Arm wackelt", "小腿肚有拉紧感": "Zug in der Wade", "后脚跟踩实": "Hintere Ferse am Boden", "后腿伸直": "Hinteres Bein gestreckt", "前腿弯着": "Vorderes Bein gebeugt", "✕ 后脚跟抬起来": "✕ Hintere Ferse hebt ab", "大腿前面有拉紧感": "Zug vorne im Oberschenkel", "脚跟往臀部带": "Ferse zum Gesäß", "膝盖朝正下方": "Knie zeigt nach unten", "站直，别挺腰": "Aufrecht, kein Hohlkreuz", "✕ 膝盖往外跑": "✕ Knie wandert nach außen", "大腿后面有拉紧感": "Zug hinten im Oberschenkel", "前腿膝盖伸直": "Vorderes Knie gestreckt", "背拉长不弓": "Rücken lang, nicht rund", "臀部往后推": "Gesäß nach hinten schieben", "✕ 膝盖弯了，弓背往下够": "✕ Knie gebeugt, mit rundem Rücken nach unten", "髋前面有拉紧感": "Zug vorne in der Hüfte", "夹紧这侧臀部": "Diese Gesäßseite anspannen", "膝盖下面垫软": "Knie weich unterlegen", "✕ 腰往前挺，髋没往前送": "✕ Hohlkreuz, Hüfte bleibt hinten", "臀部有拉紧感": "Zug im Gesäß", "抱着大腿往胸口拉": "Oberschenkel zur Brust ziehen", "头和肩放在地上": "Kopf und Schultern am Boden", "膝盖向外打开": "Knie öffnet nach außen", "✕ 抬起头和肩去够": "✕ Kopf und Schultern heben ab", "大腿内侧有拉紧感": "Zug innen im Oberschenkel", "背拉长坐直": "Aufrecht sitzen, Rücken lang", "膝盖自然打开，不去压": "Knie sinken lassen, nicht drücken", "脚底相对": "Fußsohlen aneinander", "✕ 弓背低头": "✕ Runder Rücken, Kopf hängt", "背两侧拉长": "Rückenseiten werden lang", "两手往前伸远": "Hände weit nach vorn", "臀部坐回脚跟": "Gesäß auf die Fersen", "额头放到地上": "Stirn auf den Boden", "✕ 臀部抬离脚跟": "✕ Gesäß hebt von den Fersen ab", "腰侧被拉长": "Taille wird lang", "这边肩膀贴地": "Diese Schulter bleibt unten", "两膝并拢倒下去": "Knie zusammen sinken lassen", "慢慢呼吸": "Langsam atmen", "✕ 肩膀翘离地面": "✕ Schulter hebt vom Boden ab", "胸口有拉紧感": "Zug in der Brust", "手往后抬离身体": "Hände hinten vom Körper weg heben", "肩膀往后往下放": "Schultern nach hinten unten", "不挺腰": "Kein Hohlkreuz", "✕ 挺腰，肚子往前顶": "✕ Hohlkreuz, Bauch nach vorn", "小臂内侧有拉紧感": "Zug an der Unterarminnenseite", "掌根贴住": "Handballen aneinander", "手肘抬平": "Ellbogen auf einer Höhe", "✕ 手肘垂下去": "✕ Ellbogen sinken ab", "小臂外侧有拉紧感": "Zug an der Unterarmaußenseite", "手背贴手背": "Handrücken an Handrücken", "依据：热身让多数运动表现指标变好 [R89]（只读到摘要；看的是整套热身，没有单独看这一个动作）；原地踏步是常见的开场动作": "Grundlage: Aufwärmen verbesserte die meisten Leistungsmaße [R89] (nur Abstract gelesen; betrachtet wurden ganze Aufwärmprogramme, nicht diese Übung allein); Marschieren auf der Stelle ist ein üblicher Einstieg", "依据：常见的动态热身动作，这里没有引用专门研究它的论文；动态拉伸之后运动表现平均好约 1.3% [R91]（只读到摘要）": "Grundlage: eine übliche dynamische Aufwärmübung, eine Studie eigens dazu wird hier nicht zitiert; nach dynamischem Dehnen war die Leistung im Schnitt etwa 1,3 % besser [R91] (nur Abstract gelesen)", "依据：站姿照单板滑行时的样子做，属于专项动作；这里没有引用专门研究它的论文。画面按左脚在前画，右脚在前的人方向相反": "Grundlage: Der Stand entspricht dem beim Fahren, also eine sportartspezifische Übung; eine Studie dazu wird hier nicht zitiert. Im Bild steht der linke Fuß vorn; wer mit rechts vorn fährt, macht es andersherum", "依据：照单板上前后移动重心的样子做，属于专项动作；这里没有引用专门研究它的论文。画面按左脚在前画，右脚在前的人方向相反": "Grundlage: Die Bewegung entspricht dem Verlagern des Gewichts entlang des Boards, also eine sportartspezifische Übung; eine Studie dazu wird hier nicht zitiert. Im Bild steht der linke Fuß vorn; wer mit rechts vorn fährt, macht es andersherum", "依据：照单板换前后刃时的脚底压力做，属于专项动作；这里没有引用专门研究它的论文": "Grundlage: Die Übung ahmt nach, wie der Druck unter den Füßen zwischen den Kanten wechselt, also sportartspezifisch; eine Studie dazu wird hier nicht zitiert", "依据：膝对脚尖 Doyle 第 7 章 p.114；把下蹲和举手连起来是常见的热身做法，这里没有引用专门研究它的论文": "Grundlage: Knie über den Zehen, Doyle Kap. 7 S. 114; Kniebeuge und Armheben zu verbinden ist beim Aufwärmen üblich, eine Studie dazu wird hier nicht zitiert", "依据：膝对脚尖 Doyle 第 7 章 p.114；低幅度小跳放在热身最后是常见安排，这里没有引用专门研究它的论文": "Grundlage: Knie über den Zehen, Doyle Kap. 7 S. 114; kleine Sprünge am Ende des Aufwärmens sind üblich, eine Studie dazu wird hier nicht zitiert", "依据：常见的关节活动，这里没有引用专门研究它的论文；它不能代替护腕": "Grundlage: eine übliche Gelenkmobilisation, eine Studie dazu wird hier nicht zitiert; Handgelenkschoner ersetzt sie nicht", "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文": "Grundlage: Statisches Dehnen vergrößert den Bewegungsumfang [R96] (nur Abstract gelesen); die Ausführung ist gängige Praxis, eine Studie eigens dazu wird hier nicht zitiert", "原地快走，膝盖抬到髋的高度，对侧手臂跟着摆；上身站直，脚轻轻落地。穿着雪板靴抬不高没关系，节奏走起来就行。做完应该觉得身上发热、呼吸变快，但还能说话；喘得说不出话就放慢。": "Zügig auf der Stelle marschieren, Knie auf Hüfthöhe, der Gegenarm schwingt mit; aufrecht bleiben, Füße leise aufsetzen. In Snowboardboots geht es nicht so hoch, das macht nichts, Hauptsache der Rhythmus stimmt. Am Ende solltest du warm sein und schneller atmen, aber noch reden können; geht das nicht mehr, langsamer machen.", "双脚与髋同宽站直，两条手臂伸直，一起画大圈：先往前画 6 圈，再往后画 6 圈。圈尽量大，肩膀放松不耸，肚子轻轻收住。雪服紧就画小一点；肩膀里面卡或疼就缩小圈，还疼就跳过。": "Hüftbreit stehen, beide Arme lang, große Kreise ziehen: erst 6 nach vorn, dann 6 nach hinten. So groß wie möglich, Schultern locker, Bauch leicht angespannt. Spannt die Jacke, kleiner kreisen; hakt oder schmerzt die Schulter, den Kreis verkleinern, und wenn es weiter wehtut, auslassen.", "像站在板上：两脚比髋宽一点、脚尖微朝外，膝盖弯着对准脚尖，两臂向两侧打开。肩膀带着手臂转向板头（前脚那一侧），回到中间，再转向板尾；髋和膝盖尽量不动。转到觉得腰侧拉紧就回，不用猛甩；腰疼就停。": "Stehen wie auf dem Board: Füße etwas breiter als die Hüfte und leicht nach außen, Knie gebeugt über den Zehen, Arme zur Seite. Die Schultern nehmen die Arme mit Richtung Nose (die Seite des vorderen Fußes), zurück zur Mitte, dann Richtung Tail; Hüfte und Knie möglichst ruhig halten. Drehen, bis es in der Taille zieht, dann zurück, ohne Schwung zu holen. Bei Schmerzen im unteren Rücken aufhören.", "一条腿站稳、膝盖微屈，另一条腿像钟摆一样前后摆，由小到大；上身不跟着晃，两手打开保持平衡，站不稳就扶一下栏杆或同伴的肩。摆到大腿后侧有一点拉紧就够，不硬甩。": "Auf einem Bein stehen, Knie leicht gebeugt, das andere wie ein Pendel vor und zurück schwingen, erst klein, dann größer. Oberkörper ruhig, Arme zum Balancieren offen; wer wackelt, hält sich an einem Geländer oder einer Schulter fest. Ein leichter Zug hinten im Oberschenkel reicht, nicht schleudern.", "两手叉腰，一条腿站稳。另一条腿提膝到髋的高度，再把膝盖向外打开，然后原路收回、放下。骨盆朝正前方，上身不歪，只有大腿在转。站不稳就扶着做；髋前面夹着疼就提低一点。": "Hände in die Hüften, stabil auf einem Bein. Das andere Knie auf Hüfthöhe heben, zur Seite öffnen, auf demselben Weg zurück und absetzen. Das Becken zeigt nach vorn, der Oberkörper kippt nicht; nur der Oberschenkel dreht. Bei Bedarf festhalten. Zwickt es vorne in der Hüfte, weniger hoch heben.", "双脚比髋宽一点、脚尖微朝外。臀部往后往下坐，两手放低到身体前面；然后脚踩地站直，双手举过头顶。膝盖对准脚尖，脚跟不离地。雪板靴会限制脚踝，蹲到大腿半高就够；膝盖疼就蹲浅一点。": "Füße etwas breiter als die Hüfte, Zehen leicht nach außen. Gesäß nach hinten unten, Hände tief vor dem Körper; dann die Füße in den Boden drücken, aufstehen und die Arme über den Kopf strecken. Knie über den Zehen, Fersen am Boden. Boots bremsen das Sprunggelenk, halb tief reicht. Schmerzt ein Knie, weniger tief gehen.", "两脚站得很宽、膝盖弯着，把髋平平地移到前脚上方，再回中间、移到后脚上方。肩膀跟着髋一起走，头的高度差不多不变，两只脚都踩实。应该觉得被压住的那条大腿在用力；膝盖疼就站高一点。": "Sehr breit stehen, Knie gebeugt. Die Hüfte waagerecht über den vorderen Fuß schieben, zurück zur Mitte, dann über den hinteren. Die Schultern wandern mit, der Kopf bleibt etwa auf gleicher Höhe, beide Füße bleiben flach am Boden. Du solltest den Oberschenkel spüren, über dem du stehst. Schmerzt ein Knie, höher stehen.", "膝盖弯着站稳。先把髋往前送，踮到前脚掌上，这是前刃的感觉；再把髋往后坐、手往前伸，脚跟踩住、脚尖勾起，这是后刃的感觉。膝盖全程弯着，慢慢来回。雪板靴里幅度很小，能感觉到脚底压力前后换就行。": "Mit gebeugten Knien stehen. Die Hüfte nach vorn bringen und auf die Fußballen steigen: So fühlt sich die Zehenkante an. Dann die Hüfte nach hinten setzen, Hände nach vorn, Gewicht auf die Fersen, Zehen hoch: So fühlt sich die Fersenkante an. Die Knie bleiben gebeugt, langsam wechseln. In Boots ist die Bewegung winzig; es reicht, wenn du spürst, wie der Druck unter den Füßen wandert.", "双脚与髋同宽，屈一点膝，原地跳起几厘米；前脚掌先着地，脚跟跟着放下，膝盖和髋马上弯下去接住，站稳再跳下一次。落地越轻越好。先看脚下滑不滑，雪压实、结冰就跳过；膝盖或脚踝疼也跳过。": "Hüftbreit stehen, leicht in die Knie, ein paar Zentimeter auf der Stelle hüpfen. Auf dem Vorfuß landen, Fersen folgen lassen, Knie und Hüfte sofort beugen, dann erst wieder springen, wenn du stabil stehst. Je leiser, desto besser. Vorher den Boden prüfen: auf festgetretenem oder vereistem Schnee und bei Knie- oder Knöchelschmerzen auslassen.", "手肘贴着身体两侧，小臂向前，轻轻握拳，只用手腕慢慢画圈，隔几圈换个方向。应该觉得手腕越转越松。戴了护腕就先转手腕再戴上；手腕疼或肿就别转，今天也先别滑。": "Ellbogen am Körper, Unterarme nach vorn, lockere Fäuste. Nur aus den Handgelenken langsam kreisen und alle paar Runden die Richtung wechseln. Die Handgelenke sollten sich immer lockerer anfühlen. Wer Handgelenkschoner trägt, kreist vor dem Anlegen. Schmerzt ein Handgelenk oder ist es geschwollen, nicht kreisen und heute auch nicht fahren.", "面对墙，双手扶墙，一条腿往后退一大步。后腿伸直、脚跟踩实、脚尖朝前，身体从脚跟到头一直线往墙那边靠，直到后腿小腿肚有拉紧的感觉，停住慢慢呼吸。跟腱疼就把步子收小，还疼就停。": "Vor eine Wand stellen, beide Hände daran, mit einem Bein einen großen Schritt zurück. Dieses Bein gestreckt, Ferse am Boden, Zehen nach vorn; in einer Linie von der Ferse bis zum Kopf zur Wand lehnen, bis es in der Wade zieht, dann bleiben und langsam atmen. Schmerzt die Achillessehne, den Schritt verkürzen; hilft das nicht, aufhören.", "一只手扶墙站直，另一只手抓住同侧脚背，把脚跟往臀部带。膝盖朝正下方、靠着另一条腿，夹一下臀部，直到大腿前面有拉紧的感觉。抓不到脚就用毛巾套住脚背；膝盖疼就把脚放低，还疼就停。": "Aufrecht stehen, eine Hand an der Wand, mit der anderen den Fußrücken derselben Seite greifen und die Ferse zum Gesäß bringen. Das Knie zeigt nach unten, neben dem anderen Bein; das Gesäß etwas anspannen, bis es vorne im Oberschenkel zieht. Kommst du nicht an den Fuß, leg ein Handtuch darum. Schmerzt das Knie, den Fuß tiefer halten; hilft das nicht, aufhören.", "一只脚往前放，脚跟着地、脚尖勾起、膝盖伸直；后面那条腿弯着。从髋折下去，臀部往后推、背拉长，两手轻搭在大腿上，直到前腿大腿后面有拉紧的感觉。拉的是大腿，不是腰；膝盖窝或腿上发麻就起来一点。": "Einen Fuß nach vorn stellen, Ferse am Boden, Zehen hoch, Knie gestreckt; das hintere Bein bleibt gebeugt. Aus der Hüfte beugen, Gesäß nach hinten, Rücken lang, Hände locker auf den Oberschenkeln, bis es hinten im vorderen Oberschenkel zieht. Der Zug gehört in den Oberschenkel, nicht in den unteren Rücken. Kribbelt es in der Kniekehle oder im Bein, etwas höher kommen.", "一条腿跪地，膝盖下面垫一点东西，另一只脚踩在前面。上身直立，先夹紧跪地那一侧的臀部，再把髋整个往前送一点，直到那一侧髋前面有拉紧的感觉。腰不往前挺；膝盖跪着疼就垫厚，还疼就换成站着拉大腿前侧。": "Auf ein Bein knien, etwas Weiches unter dem Knie, der andere Fuß steht vorn. Oberkörper aufrecht, erst das Gesäß der knienden Seite anspannen, dann die Hüfte ein Stück nach vorn schieben, bis es vorne in dieser Hüfte zieht. Kein Hohlkreuz. Schmerzt das Knien, dicker unterlegen; hilft das nicht, stattdessen im Stehen den Oberschenkel vorne dehnen.", "仰卧，一只脚的脚踝搭在另一条大腿上，摆成“4”字。两手从后面抱住下面那条大腿，慢慢拉向胸口，直到搭着的那条腿臀部有拉紧的感觉。头和肩膀放在地上，够不到就用毛巾绕过大腿；搭着的膝盖疼就停。": "Auf den Rücken legen, einen Knöchel über den anderen Oberschenkel, sodass eine 4 entsteht. Den unteren Oberschenkel mit beiden Händen von hinten fassen und langsam zur Brust ziehen, bis es im Gesäß des übergeschlagenen Beins zieht. Kopf und Schultern bleiben liegen; reichen die Arme nicht, ein Handtuch um den Oberschenkel legen. Schmerzt das Knie des übergeschlagenen Beins, aufhören.", "坐直，两个脚底相对，膝盖向两边自然打开，两手握住脚。坐骨往下坐稳，背拉长，上身从髋往前倾一点，直到大腿内侧有拉紧的感觉。不用手肘压膝盖，也不上下弹；坐不直就在臀下垫高一点。": "Aufrecht sitzen, Fußsohlen aneinander, Knie nach außen sinken lassen, Füße halten. Fest auf den Sitzknochen sitzen, Rücken lang, aus der Hüfte etwas nach vorn neigen, bis es innen in den Oberschenkeln zieht. Die Knie nicht mit den Ellbogen drücken und nicht federn. Klappt aufrechtes Sitzen nicht, etwas unter das Gesäß legen.", "跪在垫子上，两膝分开，臀部坐回脚跟，上身趴在两腿之间，额头放到地上，两手往前伸远。每次呼气让胸口再沉一点，直到腋下和背两侧有拉长的感觉。坐不到脚跟就在中间夹个枕头；膝盖疼就停。": "Auf der Matte knien, Knie auseinander, Gesäß auf die Fersen, Oberkörper zwischen die Oberschenkel, Stirn auf den Boden, Hände weit nach vorn. Mit jedem Ausatmen die Brust etwas tiefer sinken lassen, bis Achseln und Rückenseiten lang werden. Reicht das Gesäß nicht bis zu den Fersen, ein Kissen dazwischenlegen. Schmerzt ein Knie, aufhören.", "仰卧，两臂向两边打开，屈膝并拢，让两个膝盖一起慢慢倒向一侧，两边肩膀都留在地上。停住慢慢呼吸，觉得腰侧和臀部外侧被拉长。膝盖够不到地就垫个枕头；腰疼或腿发麻就把膝盖收回来。": "Auf den Rücken legen, Arme zur Seite, Knie gebeugt und zusammen; beide Knie langsam zu einer Seite sinken lassen, beide Schultern bleiben am Boden. Bleiben und langsam atmen; Taille und Außenseite der Hüfte werden lang. Kommen die Knie nicht bis zum Boden, ein Kissen unterlegen. Bei Schmerzen im unteren Rücken oder Taubheit im Bein die Knie zurückholen.", "站直，两手在背后十指相扣，手臂伸长。肩膀先往后、往下放，再把手慢慢往后抬离身体，直到胸口和肩膀前面有拉紧的感觉。肚子轻轻收住，不挺腰；扣不到手就两手拉一条毛巾。肩膀前面刺痛就放低。": "Aufrecht stehen, Hände hinter dem Rücken falten, Arme lang. Erst die Schultern nach hinten unten, dann die Hände langsam vom Körper weg heben, bis es in der Brust und vorne in den Schultern zieht. Bauch leicht anspannen, kein Hohlkreuz. Kommen die Hände nicht zusammen, ein Handtuch dazwischen halten. Sticht es vorne in der Schulter, tiefer gehen.", "双手在胸前合掌，手指朝上，手肘向两边抬平。掌根贴住不分开，两手慢慢往下放，直到小臂内侧有拉紧的感觉。今天摔倒撑过地、手腕疼或肿，就跳过这个。": "Handflächen vor der Brust aneinanderlegen, Finger nach oben, Ellbogen seitlich auf eine Höhe heben. Die Handballen bleiben zusammen; die Hände langsam senken, bis es an der Unterarminnenseite zieht. Wer heute einen Sturz mit den Händen abgefangen hat oder ein schmerzendes oder geschwollenes Handgelenk hat, lässt das aus.", "两只手背在胸前贴在一起，手指朝下，手肘向两边抬平。手背轻轻对着压，直到小臂外侧有拉紧的感觉；贴不拢就只压到能到的地方。手腕背面夹着疼就把手肘放低一点，还疼就停。": "Handrücken vor der Brust aneinanderlegen, Finger nach unten, Ellbogen seitlich auf eine Höhe heben. Leicht gegeneinander drücken, bis es an der Unterarmaußenseite zieht; berühren sie sich nicht, nur so weit gehen, wie es geht. Zwickt es oben im Handgelenk, die Ellbogen etwas senken; hilft das nicht, aufhören.", "站姿腿后侧拉伸": "Dehnung Oberschenkel hinten", "手指热身": "Finger aufwärmen", "岩馆·手指": "Kletterhalle · Finger", "手指是攀岩最常伤的地方。手没活动开就去抠小点，肌腱会一下子吃满力。先花 6 分钟，从空手慢慢加到挂点。": "Beim Klettern verletzen sich die Finger am häufigsten. Wer mit steifen Händen an kleine Griffe geht, belastet die Sehnen auf einen Schlag voll. Nimm dir 6 Minuten: erst mit leeren Händen, dann nach und nach am Griff.", "手指正疼、肿着或刚受伤，今天别做。": "Finger tut weh, ist geschwollen oder frisch verletzt? Heute nicht.", "只转手腕": "Nur das Handgelenk", "全身": "Körper", "手心": "Innen", "看手心": "Blick auf die Handfläche", "手背": "Außen", "看手背": "Blick auf den Handrücken", "斜着": "Schräg", "斜着看": "Schräg gesehen", "上方": "Oben", "从上面看": "Von oben gesehen", "握拳张开": "Faust und Stern", "慢慢握紧": "Schließen", "握住": "Halten", "张到最开": "Weit öffnen", "两只手一起做，举到胸前。慢慢握成拳，握紧停一下；再张开，手指尽量伸直、分开。手还凉就先搓一搓、揣一会儿兜，再开始。": "Beide Hände zusammen, vor der Brust. Langsam zur Faust schließen und kurz halten; dann öffnen, die Finger so gerade und so weit wie möglich. Sind die Hände noch kalt, erst reiben oder eine Weile in die Taschen stecken.", "依据：德国登山协会的攀岩热身里就有这一步，入门是 5 次：用力握拳，再把手指伸到最直、张到最开 [R97]": "Grundlage: Das Aufwärmprogramm des Deutschen Alpenvereins enthält genau diesen Schritt, auf der ersten Stufe 5-mal: Fäuste kraftvoll schließen, dann die Finger maximal strecken und spreizen [R97]", "五根手指一起握": "Alle fünf zusammen", "拇指也要张开": "Daumen auch auf", "✕ 只动指尖，没握到底": "✕ Die Faust bleibt offen", "勾指握拳": "Haken und Faust", "勾起指尖": "Haken", "握成拳": "Faust", "两只手一起做，手腕保持平直。先只弯指尖那两节，像个钩子，手指根部的指节不动；伸直；再整个握成拳；伸直。慢一点，不用力，每一节都弯到、伸到。": "Beide Hände zusammen, Handgelenke gerade. Erst nur die zwei vorderen Fingergelenke beugen, wie ein Haken, die Grundgelenke bleiben ruhig; strecken; dann die ganze Faust schließen; strecken. Langsam und ohne Kraft, jedes Gelenk ganz hin und ganz zurück.", "依据：勾指和握拳交替时，手指里两条屈指肌腱之间滑动得最多 [R98]，自己用力握拳比别人帮着弯，深层那条肌腱滑得更远，约 24 毫米对 14 毫米 [R99]（都只读到摘要，对象是手术中的手和 10 个健康人；没有研究看过它当热身有多大用）；次数是常见做法": "Grundlage: Beim Wechsel von Haken zu Faust gleiten die beiden Beugesehnen eines Fingers am weitesten aneinander vorbei [R98]; schließt man die Faust selbst, bewegt sich die tiefe Sehne weiter, als wenn jemand den Finger beugt, etwa 24 mm statt 14 mm [R99] (nur Abstracts gelesen; operierte Hände und 10 gesunde Personen; wie viel es beim Aufwärmen bringt, hat keine Studie untersucht). Die Zahl der Wiederholungen ist gängige Praxis", "指根不动": "Grundgelenke ruhig", "每一节都弯到": "Jedes Gelenk beugen", "✕ 勾指的时候，整只手一起弯": "✕ Die ganze Hand beugt sich", "松手转腕": "Lockere Handgelenkkreise", "手指放松，小臂不动，只让手腕慢慢画圈。十秒一个方向，再换过来。圈大小以不疼为准。": "Finger locker, Unterarme ruhig, nur die Handgelenke kreisen langsam. Zehn Sekunden in die eine Richtung, dann in die andere. Der Kreis ist so groß, wie es ohne Schmerz geht.", "依据：常见的关节活动，没有找到专门研究它的论文": "Grundlage: eine übliche Bewegung für das Gelenk; eine Studie dazu haben wir nicht gefunden", "手指放松": "Finger locker", "✕ 整条小臂跟着晃": "✕ Der Unterarm schwingt mit", "手掌推墙": "Hand an die Wand", "慢慢往里靠": "Anlehnen", "松开": "Lösen", "整个手掌平贴在墙上，指尖朝上，手肘伸直。身体慢慢往前靠，让手腕多弯一点，小臂内侧有一点拉紧就停；再松开。只是活动开，不久拉，不压到疼。": "Die ganze Handfläche flach an die Wand, Fingerspitzen nach oben, Ellbogen gestreckt. Langsam nach vorn lehnen, bis das Handgelenk etwas weiter beugt und die Innenseite des Unterarms leicht zieht, dann wieder lösen. Nur beweglich machen: nicht lange dehnen, nicht in den Schmerz.", "依据：德国登山协会的攀岩热身里，小臂的动态拉伸入门是每侧 5 次 [R97]，这里改成推墙来做；停得短，是因为每块肌肉静态拉 60 秒以上，随后的力量会暂时下降 [R91]（只读到摘要）": "Grundlage: Das Aufwärmprogramm des Deutschen Alpenvereins beginnt mit 5 dynamischen Dehnungen je Unterarm [R97]; hier hilft die Wand. Die Pausen sind kurz, weil ein Muskel, den man 60 s oder länger dehnt, danach eine Weile weniger Kraft hat [R91] (nur Abstract gelesen)", "掌根贴住墙": "Ballen bleibt dran", "手肘伸直": "Ellbogen gestreckt", "✕ 掌根离开墙": "✕ Handballen hebt ab", "撑开手指": "Finger spreizen", "撑开": "Öffnen", "撑住": "Offen halten", "慢慢收": "Schließen", "五个指尖并拢，套一根松一点的橡皮筋。五根手指一起往外撑，撑到最开停两秒，再慢慢收回来。没有橡皮筋就空手做，照样撑到最开。": "Alle fünf Fingerspitzen zusammen, ein lockeres Gummiband darum. Alle fünf gegen das Band öffnen, zwei Sekunden ganz weit halten, langsam wieder schließen. Kein Gummiband? Dann ohne, genauso weit.", "依据：攀岩者屈指的力气远大于伸指 [R100]（78 人）；用橡皮筋撑手指是攀岩圈的常见做法，没有研究测过它，也没有证明能少受伤": "Grundlage: Kletterfinger sind beim Beugen viel stärker als beim Strecken [R100] (78 Personen). Das Öffnen gegen ein Gummiband ist unter Kletternden üblich; untersucht hat es keine Studie, und dass es Verletzungen verhindert, ist nicht belegt", "小指也要出力": "Kleiner Finger auch", "拇指往外撑": "Daumen nach außen", "五根一起往外撑": "Alle fünf nach außen", "✕ 只有拇指和食指在动": "✕ Nur zwei Finger arbeiten", "大点后坐": "Am Henkel zurücksetzen", "慢慢往后坐": "Zurück", "慢慢站回来": "Aufstehen", "挑墙上最大、最好抓、胸口那么高的两个点。整只手握住，手臂伸直，两脚一直踩实，踩地或者踩大的脚点；屁股慢慢往后坐，让手接一点体重，停住，再站回来。每一次比上一次坐低一点，始终不吃力。": "Such dir die zwei größten, besten Griffe auf Brusthöhe. Mit der ganzen Hand greifen, Arme gestreckt, beide Füße stehen die ganze Zeit fest, am Boden oder auf großen Tritten. Langsam mit dem Po zurück, bis die Hände etwas Gewicht tragen, bleiben und wieder aufstehen. Jedes Mal etwas tiefer, ohne dass es anstrengend wird.", "依据：由轻到重再上难度，是手外科医生和攀岩协会一致的建议 [R97][R102]；脚踩地、坐几次、停几秒是常见做法，没有研究比较过": "Grundlage: Erst leicht, dann schwerer, dann schwierig, das raten ein Handchirurg und der Alpenverein [R97][R102]. Füße am Boden, wie oft und wie lange sind gängige Praxis; verglichen hat das keine Studie", "第 1 次：只是搭着": "1.: nur auflegen", "第 2 次：坐低一点": "2.: etwas tiefer", "第 3 次：再低一点": "3.: noch tiefer", "第 4 次：有点分量": "4.: etwas Gewicht", "最后一次：不吃力": "Letzte: noch leicht", "✕ 捏得太死": "✕ Zu fest gedrückt", "张手挂大边": "Offene Hand an der breiten Leiste", "换两个能放下整节手指的宽边。四根手指搭上去，微微弯着，指节不拱起来，拇指不压食指。脚还是踩实，照刚才那样一次比一次坐低一点。找不到宽边，就还用刚才的大点。": "Nimm zwei Leisten, auf die das ganze vordere Fingerglied passt. Vier Finger auflegen, leicht gebeugt, die Gelenke nicht aufgestellt, der Daumen nicht auf dem Zeigefinger. Die Füße stehen fest; wie eben jedes Mal etwas tiefer setzen. Keine breite Leiste? Dann bleib am Henkel.", "依据：模型估算里，指节拱起来满抠时，手指根部滑车受的力比张开手大得多 [R105]；所以热身用张开手。次数和秒数是常见做法": "Grundlage: Im Modell belastet der voll aufgestellte Griff das Ringband an der Fingerwurzel viel stärker als die offene Hand [R105], darum wärmst du mit offener Hand auf. Wiederholungen und Sekunden sind gängige Praxis", "手指张开，指节不拱起": "Offene Hand", "✕ 满抠：指节拱起，拇指压上去": "✕ Voll aufgestellt, Daumen drauf", "手热了就别歇太久：接着爬最容易的线，一条比一条难一点。": "Mach jetzt keine lange Pause: weiter mit den leichtesten Bouldern, jeder etwas schwerer als der letzte.", "按 ▶ 可以从头再来一遍。": "Mit ▶ geht es noch einmal von vorn los."};
  const MUSCLES = {"box":[100,220],"outline":"M50,26 L45,27 L44,33 L36,36 L27,38 C22,40 19.5,45 19,52 L18,66 L16,84 L13,104 L11.2,123.6 C9.4,127.6 9.4,134 12.4,137.8 C15.6,138.6 17.8,133.4 19,124 L22,104 L24.5,86 L27,70 L29,60 L31,72 L34,92 L32,106 L31,118 L32,140 L34,160 L34,170 L36,190 L38,204 L35,212 L46,213 L45,204 L46,190 L47,170 L47,160 L48,140 L50,121 Z","head":[50,16,10.5],"groups":[{"id":"chest","zh":"胸","en":"Chest","de":"Brust"},{"id":"back","zh":"背","en":"Back","de":"Rücken"},{"id":"shoulders","zh":"肩","en":"Shoulders","de":"Schultern"},{"id":"arms","zh":"臂","en":"Arms","de":"Arme"},{"id":"quads_glutes","zh":"股四与臀","en":"Quads and glutes","de":"Oberschenkel vorne und Gesäß"},{"id":"posterior","zh":"后链","en":"Posterior chain","de":"Hintere Kette"},{"id":"core","zh":"核心","en":"Core","de":"Rumpf"},{"id":"calves_forearms","zh":"小腿与前臂","en":"Calves and forearms","de":"Waden und Unterarme"}],"regions":[{"id":"chest","zh":"胸大肌","en":"Chest","de":"Brust","group":"chest","front":"M49,41 C42,40 35,40 31.5,44 C29.5,50 30.5,57 34,61 C39,64 45,63 49,61 Z"},{"id":"front_delt","zh":"三角肌前束","en":"Front delts","de":"Vordere Schulter","group":"shoulders","front":"M28,39 C25,40 24,44 23,49 C25,52 28.5,50 30.5,45.5 C31.2,42.5 30.4,39.8 28,39 Z"},{"id":"side_delt","zh":"三角肌中束","en":"Side delts","de":"Seitliche Schulter","group":"shoulders","front":"M25,39.3 C21,41 19.6,46 19.6,53 C21.4,52 22.6,48 23.6,44 Z","back":"M25,39.3 C21,41 19.6,46 19.6,53 C21.4,52 22.6,48 23.6,44 Z"},{"id":"biceps","zh":"肱二头肌","en":"Biceps","de":"Bizeps","group":"arms","front":"M23.5,53 C21,60 20,70 20.2,80 L24.4,82 C25.4,72 26.6,62 27.3,55 Z"},{"id":"forearm_flex","zh":"前臂屈肌","en":"Forearm flexors","de":"Unterarmbeuger","group":"calves_forearms","front":"M16.5,90 C14.5,100 13.4,110 13,120 L17.4,120 C18.8,110 20.6,100 22.6,90 Z"},{"id":"serratus","zh":"前锯肌","en":"Serratus","de":"Sägemuskel","group":"shoulders","front":"M30.6,60 C30.3,63 30.8,66 31.8,68.5 L35.6,66.5 L34.6,61.5 Z"},{"id":"abs","zh":"腹直肌","en":"Abs","de":"Gerader Bauch","group":"core","front":"M49,64.5 L44.5,64.5 C43.6,73 43.6,87 44.6,99 L49,101 Z"},{"id":"obliques","zh":"腹斜肌","en":"Obliques","de":"Schräge Bauchmuskeln","group":"core","front":"M42.6,66 C38.5,67 35,69.5 34,73.5 C34.5,83 35.4,92 37,100 L43,99.5 C42.2,88 42,76 42.6,66 Z"},{"id":"hip_flexors","zh":"髂腰肌","en":"Hip flexors","de":"Hüftbeuger","group":"core","front":"M37.5,104 C39.5,108.5 42.5,113.5 46.8,117 L49,113.5 C46,109.5 43.2,105.5 41.4,102.6 Z"},{"id":"quads","zh":"股四头肌","en":"Quads","de":"Quadrizeps","group":"quads_glutes","front":"M33,117 C31.6,129 32.4,145 35.2,158 C38.2,161 42,161 44.2,158 C45.8,146 45.9,132 45,121.5 C42,118 37.4,116 33,117 Z"},{"id":"adductors","zh":"内收肌","en":"Adductors","de":"Adduktoren","group":"quads_glutes","front":"M46.4,121 C47.2,131 47.4,141 47,152 C48.6,147 49.6,136 49.6,121.5 Z"},{"id":"shins","zh":"小腿前侧","en":"Shins","de":"Schienbein","group":"calves_forearms","front":"M36.6,166 C35.6,176 36.4,188 38.4,198 L41.2,198 C41.2,188 40.8,176 40.4,166 Z"},{"id":"upper_traps","zh":"斜方肌上部","en":"Upper traps","de":"Oberer Trapez","group":"back","back":"M50,27.5 L45.5,29.5 C42.5,34 36.5,36.2 30,38.4 C36.5,40.4 43.4,42.4 50,44 Z"},{"id":"mid_back","zh":"中背","en":"Mid back","de":"Mittlerer Rücken","group":"back","back":"M50,45 L41.2,45.6 C40.6,53 44,62.5 50,72.5 Z"},{"id":"rear_delt","zh":"三角肌后束","en":"Rear delts","de":"Hintere Schulter","group":"shoulders","back":"M28,39 C25,40 24,44 23,49 C25,52 28.5,50 30.5,45.5 C31.2,42.5 30.4,39.8 28,39 Z"},{"id":"rotator_cuff","zh":"肩袖","en":"Rotator cuff","de":"Rotatorenmanschette","group":"shoulders","back":"M38.6,46.2 C34.4,46.6 31.8,49 31.8,53 C32.6,57.4 36,59 39.6,57.2 C40.2,53.2 39.8,49.2 38.6,46.2 Z"},{"id":"lats","zh":"背阔肌","en":"Lats","de":"Latissimus","group":"back","back":"M31,58.5 C30.6,67 33,78.5 38.2,88.5 L46.6,82.6 C44,75 41.4,67 40.4,60 C37.2,61.6 33.6,61 31,58.5 Z"},{"id":"triceps","zh":"肱三头肌","en":"Triceps","de":"Trizeps","group":"arms","back":"M23.5,53 C21,60 20,70 20.2,80 L24.4,82 C25.4,72 26.6,62 27.3,55 Z"},{"id":"forearm_ext","zh":"前臂伸肌","en":"Forearm extensors","de":"Unterarmstrecker","group":"calves_forearms","back":"M16.5,90 C14.5,100 13.4,110 13,120 L17.4,120 C18.8,110 20.6,100 22.6,90 Z"},{"id":"lower_back","zh":"下背","en":"Lower back","de":"Unterer Rücken","group":"posterior","back":"M49,75 L45.4,78.5 C44.4,86.5 44.4,96 45.2,103.5 L49,103.5 Z"},{"id":"glute_med","zh":"臀中肌","en":"Side glutes","de":"Seitliches Gesäß","group":"quads_glutes","back":"M33,103.4 C32,107 32,111 33.4,114 C36.2,111 40.2,108.2 44.6,106 C41,103.2 37,102.4 33,103.4 Z"},{"id":"glute_max","zh":"臀大肌","en":"Glutes","de":"Gesäß","group":"quads_glutes","back":"M45.4,107 C40.4,109 36.2,112.4 34.2,116.4 C34,124.2 37,130.2 42,132 C46,133 49,131 49.6,127 L49.6,107 Z"},{"id":"hamstrings","zh":"腘绳肌","en":"Hamstrings","de":"Hintere Oberschenkel","group":"posterior","back":"M34,136 C33,145 34,152 36,158 L45,158 C46,150 47,142 47.2,136 C43,134 38,134 34,136 Z"},{"id":"calves","zh":"小腿后侧","en":"Calves","de":"Waden","group":"calves_forearms","back":"M36.2,165 C34.4,172 35.2,180 38,186.4 C40,188.4 42.4,188.4 44.2,186.4 C46.2,180 46.6,172 45.2,165 C42.2,162.4 39.2,162.4 36.2,165 Z"}],"names":{"胸大肌":["chest"],"胸小肌":["chest"],"三角肌":["front_delt","side_delt","rear_delt"],"肩部":["front_delt","side_delt","rear_delt"],"三角肌前束":["front_delt"],"三角肌中束":["side_delt"],"三角肌后束":["rear_delt"],"肩袖":["rotator_cuff"],"冈上肌":["rotator_cuff"],"冈下肌":["rotator_cuff"],"小圆肌":["rotator_cuff"],"斜方肌":["upper_traps","mid_back"],"斜方肌上束":["upper_traps"],"斜方肌中束":["mid_back"],"中斜方肌":["mid_back"],"斜方肌中下束":["mid_back"],"下斜方肌":["mid_back"],"斜方肌下束":["mid_back"],"菱形肌":["mid_back"],"背阔肌":["lats"],"前锯肌":["serratus"],"肱二头肌":["biceps"],"肱肌":["biceps"],"肱三头肌":["triceps"],"肱桡肌":["forearm_flex"],"前臂屈肌":["forearm_flex"],"指深屈肌":["forearm_flex"],"指浅屈肌":["forearm_flex"],"前臂伸肌":["forearm_ext"],"指伸肌":["forearm_ext"],"腹直肌":["abs"],"腹直肌（下部）":["abs"],"腹横肌":["abs","obliques"],"腹斜肌":["obliques"],"腹外斜肌":["obliques"],"腹内斜肌":["obliques"],"核心":["abs","obliques","lower_back"],"竖脊肌":["lower_back"],"腰方肌":["lower_back"],"髂腰肌":["hip_flexors"],"臀大肌":["glute_max"],"臀肌":["glute_max","glute_med"],"臀中肌":["glute_med"],"臀小肌":["glute_med"],"髋外旋肌":["glute_med"],"髋外旋肌群":["glute_med"],"髋内旋肌群":["glute_med","adductors"],"股四头肌":["quads"],"腘绳肌":["hamstrings"],"内收肌":["adductors"],"小腿":["calves"],"小腿后侧":["calves"],"腓肠肌":["calves"],"比目鱼肌":["calves"],"胫骨前肌":["shins"],"趾长伸肌":["shins"],"腓骨肌":["shins"]}};
  const LANG_KEY = "training-lang";
  let LANG = (() => {
    const ok = (v) => (v === "zh" || v === "en" || v === "de" ? v : null);
    let v = ok(new URLSearchParams(location.search).get("lang"));
    try { v = v || ok(localStorage.getItem(LANG_KEY)); } catch (_) {}
    return v || ok(document.documentElement.dataset.trainLang) || "zh";
  })();
  const DICT = { en: EN, de: DE };
  const tr = (s) => (LANG !== "zh" && s != null ? DICT[LANG][s] ?? s : s);
  /* text the engine composes itself (counts, set numbers, spoken lines), in the current language */
  const pick = (zh, en, de) => (LANG === "en" ? en : LANG === "de" ? de : zh);
  const latin = () => LANG !== "zh";
  /* how wide words in the picture come out, in the page's own faces (follow.css: --font 800, --hand 700). Where there is
     nothing to measure with, CJK glyphs are one em and Latin about 0.6 */
  const RULER = document.createElement("canvas").getContext("2d"), widths = new Map();
  function textW(s, px, face = "font") {
    const key = face + s;
    if (!widths.has(key)) {
      if (RULER) RULER.font = `${face === "hand" ? 700 : 800} 100px ${getComputedStyle($(".wrap")).getPropertyValue("--" + face)}`;
      widths.set(key, RULER ? RULER.measureText(s).width / 100 : [...String(s)].reduce((w, c) => w + (/[\u2e80-\uffff]/.test(c) ? 1 : 0.6), 0));
    }
    return widths.get(key) * px;
  }
  const INK = "#1b1330", LAV = "#b6a2ff", ORG = "#ff7a2d", LIME = "#d4ff3f", PINK = "#ff9ec7", SKIN = "#ffd9c2", LEG = "#3b2f6b";
  const deg = Math.PI / 180, REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 3D skeleton: x forward (or toward the head on the floor), y up, z lateral (+z = right side) ── */
  const V = (x, y, z) => ({ x, y, z });
  const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z);
  const mul = (a, k) => V(a.x * k, a.y * k, a.z * k), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const len = (a) => Math.hypot(a.x, a.y, a.z), norm = (a) => mul(a, 1 / (len(a) || 1));
  const lerp = (a, b, t) => a + (b - a) * t, lv = (a, b, t) => V(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
  const ease = (t) => t * t * (3 - 2 * t);
  const D = { shank: 42, thigh: 44, torso: 52, uarm: 28, farm: 26, hipW: 9, shW: 18 };

  /* two-bone IK: root→mid has length s, mid→end has length t; the joint bends toward `pole`; an out-of-reach end is pulled in */
  function ik(root, end, s, t, pole) {
    const d = sub(end, root), L = Math.min(len(d), s + t - 0.01), u = norm(d);
    const a = (s * s - t * t + L * L) / (2 * L), h = Math.sqrt(Math.max(0, s * s - a * a));
    const n = norm(sub(pole, mul(u, dot(pole, u))));
    const mid = add(add(root, mul(u, a)), mul(n, h));
    return { mid, end: add(mid, mul(norm(sub(end, mid)), t)) };
  }

  /* pelvis + chest + lateral axis + hand/ankle targets → full skeleton */
  function build(o) {
    const P = { pel: o.pel, sc: o.sc };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const s = o[k], hip = add(o.pel, mul(o.lat, sg * D.hipW)), sh = add(o.sc, mul(o.lat, sg * D.shW));
      const lg = ik(hip, s.ankle, D.thigh, D.shank, s.kp);
      const arm = s.elbow ? { mid: s.elbow, end: s.hand } : ik(sh, s.hand, D.uarm, D.farm, s.ep);
      const toe = add(lg.end, sub(s.toe, s.ankle));
      P[k] = { hip, knee: lg.mid, ankle: lg.end, toe, sh, elbow: arm.mid, hand: arm.end };
    }
    P.head = o.head || add(o.sc, mul(norm(sub(o.sc, o.pel)), 19));
    legsApart(P, o.lat);
    return P;
  }
  /* the shortest way between two bones */
  function boneGap(a, b, c, d) {
    const u = sub(b, a), v = sub(d, c), w = sub(a, c), A = dot(u, u), B = dot(u, v), C = dot(v, v), E = dot(u, w), F = dot(v, w), den = A * C - B * B, at = (x) => Math.min(1, Math.max(0, x));
    let s = den > 1e-9 ? at((B * F - C * E) / den) : 0, t = C > 1e-9 ? (B * s + F) / C : 0;
    if (t < 0) { t = 0; s = A > 1e-9 ? at(-E / A) : 0; } else if (t > 1) { t = 1; s = A > 1e-9 ? at((B - E) / A) : 0; }
    return len(sub(lv(a, b, s), lv(c, d, t)));
  }
  /* knees that fall in meet and go no further: hips and feet stay where they are, and both knees are swung out about the line
     between them until the legs, as thick as they are drawn, only touch. lat: from the left hip to the right one */
  const LEG_THICK = { thigh: 5.75, shank: 4.25 };
  function legsApart(P, lat) {
    const { thigh: a, shank: b } = LEG_THICK, legs = ["L", "R"].map((k, i) => { const s = P[k], line = sub(s.ankle, s.hip), u = norm(line), m = add(s.hip, mul(u, dot(sub(s.knee, s.hip), u))); return { s, u, m, r: sub(s.knee, m), out: mul(lat, i ? 1 : -1) }; });
    const swung = ({ s, u, m, r, out }, w) => { const q = cross3(u, r), x = Math.sign(dot(q, out)) || 1, at = (v) => add(m, add(mul(r, Math.cos(v)), mul(q, x * Math.sin(v)))), low = Math.min(s.knee.y, a); let v = w; while (v > 0 && at(v).y < low - 1e-6) v = Math.max(0, v - 0.02); return at(v); };   /* and not into the floor */
    const deep = (w) => { const [K, J] = legs.map((l) => swung(l, w)), [l, r] = legs.map((x) => x.s), tl = lv(l.hip, K, 0.35), tr = lv(r.hip, J, 0.35); return Math.max(2 * a - boneGap(tl, K, tr, J), a + b - boneGap(l.hip, K, J, r.ankle), a + b - boneGap(r.hip, J, K, l.ankle), 2 * b - boneGap(K, l.ankle, J, r.ankle)); };
    if (deep(0) <= 0.3) return; let lo = 0, hi = 0, best = [deep(0), 0];
    for (let w = 0.05; w <= 1.8; w += 0.05) { const d = deep(w); if (d < best[0]) best = [d, w]; if (d <= 0.3) { hi = w; break; } lo = w; }
    if (hi) { for (let i = 0; i < 8; i++) { const w = (lo + hi) / 2; if (deep(w) <= 0.3) hi = w; else lo = w; } } else hi = best[1];
    legs.forEach((l) => (l.s.knee = swung(l, hi)));
  }
  const cross3 = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const mz = (v) => V(v.x, v.y, -v.z);
  function mirror(P) {
    const side = (s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, mz(v)]));
    return { pel: mz(P.pel), sc: mz(P.sc), head: mz(P.head), L: side(P.R), R: side(P.L) };
  }
  const mid = (a, b, t = 0.5) => lv(a, b, t);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));

  /* ── the camera: an orthographic eye at any yaw and pitch ──
     yaw 0 stands on the figure's right (+z), 90 in front (+x), 180 on the left, 270 behind; pitch 0 is level with the floor,
     90 straight above. R and U are the screen's right and up, C points at the eye, H is C laid flat on the floor.
     p(v) → where a point lands on screen, d(v) → how near the eye it is. ── */
  function camera(yaw, pitch) {
    const a = yaw * deg, b = pitch * deg, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
    const R = V(ca, 0, -sa), U = V(-sb * sa, cb, -sb * ca), C = V(cb * sa, sb, cb * ca);
    return { yaw, pitch, R, U, C, H: V(sa, 0, ca), p: (v) => [dot(v, R), -dot(v, U)], d: (v) => dot(v, C) };
  }
  /* the eye never goes under the floor, and stops short of straight above, where every limb hides under the shoulders */
  const PITCH_MAX = 80;
  /* the four angles the moves are written for; iso looks down the (1, 1, 1) diagonal, from the front right */
  const ANGLES = { iso: [45, Math.atan(Math.SQRT1_2) / deg], front: [90, 0], side: [0, 0], behind: [270, 0] };
  const ISO = camera(...ANGLES.iso);
  const turn = (a) => ((a % 360) + 540) % 360 - 180;                  /* an angle as −180 … 180 */
  /* one of a move's written angles as a yaw and a pitch. A move with isoYaw is seen in the 45° view from that much further
     round, so the body lies across the screen: seen along the body, a raised leg or forearm would point straight up the
     screen and a lifted chest would hardly show. A per-side move's other side is mirrored, so the eye goes to the far side. */
  function angleOf(ex, key, s = 1) {
    if (ex.eyes) { const [yaw, pitch] = ex.eyes[key]; return { yaw: turn(s < 0 && ex.perSide ? 540 - yaw : yaw), pitch }; }   /* a hand from close by has angles of its own */
    const [y, pitch] = ANGLES[key];
    return { yaw: key === "iso" && ex.isoYaw != null ? turn(y - ex.isoYaw - (s < 0 && ex.perSide ? 180 : 0)) : turn(y), pitch };
  }
  /* how far apart two angles are, in degrees */
  const apart = (a, b) => Math.acos(Math.min(1, Math.max(-1, dot(camera(a.yaw, a.pitch).C, camera(b.yaw, b.pitch).C)))) / deg;

  /* which way the figure faces, from its first pose, to the nearest quarter turn: a standing, sitting, kneeling or hanging
     figure has a front, a back and a side; one lying on its front or back has a head end and a foot end instead; one lying
     on its side has a front, a back and a foot end. `lie`: the figure lies on a bench or hangs level, off the floor. */
  function facing(ex, s = 1) {
    const P = ex.pose(0, s, 0, 0, 0), Q = ex.pose(1, s, 0, 0, 0), up = norm(sub(P.sc, P.pel)), chest = cross(up, norm(sub(P.R.hip, P.L.hip)));
    const quarter = (v) => turn(Math.round(Math.atan2(v.x, v.z) / deg / 90) * 90), flat = (R) => Math.abs(norm(sub(R.sc, R.pel)).y) < 0.55;
    const lying = flat(P) && flat(Q) && (ex.lie || P.pel.y < 45);
    if (!lying) return { kind: "up", yaw: quarter(chest) };
    return Math.hypot(chest.x, chest.z) > 0.7 ? { kind: "flank", yaw: quarter(chest), head: quarter(up) } : { kind: "flat", yaw: quarter(up) };
  }
  /* the four preset angles of a move, each named for what the figure shows there: [the name on its button, the label in the
     corner of the picture]. The side is the one the move was written for, else the one nearer to its 45° view. */
  const ANGLE_NAMES = { iso: ["45°", "从上方 45° 看"], front: ["正面", "从正面看"], side: ["侧面", "从侧面看"], back: ["背面", "从背面看"],
    head: ["头端", "从头端看"], feet: ["脚端", "从脚端看"], free: ["", "自由视角"], palm: ["手心", "看手心"], knuckles: ["手背", "看手背"], slant: ["斜着", "斜着看"], over: ["上方", "从上面看"] };
  function presetsOf(ex, s = 1) {
    if (ex.eyes) return [["iso", "slant"], ["front", ex.onWall ? "front" : "palm"], ["side", "side"], ["back", ex.onWall ? "over" : "knuckles"]].map(([id, n]) => ({ id, name: ANGLE_NAMES[n][0], label: ANGLE_NAMES[n][1], ...angleOf(ex, id, s) }));
    const f = facing(ex, s), home = angleOf(ex, "iso", s), own = ex.views.filter((k) => k !== "iso").map((k) => angleOf(ex, k, s).yaw);
    const pickYaw = (...ys) => ys.find((y) => own.some((o) => Math.abs(turn(o - y)) < 1)) ?? ys.reduce((a, b) => (Math.abs(turn(b - home.yaw)) < Math.abs(turn(a - home.yaw)) ? b : a));
    const at = (id, name, yaw, pitch = 0) => ({ id, name: ANGLE_NAMES[name][0], label: ANGLE_NAMES[name][1], yaw: turn(yaw), pitch });
    const iso = at("iso", "iso", home.yaw, home.pitch);
    if (f.kind === "flank") return [iso, at("front", "front", f.yaw), at("side", ...(pickYaw(f.head + 180, f.head) === turn(f.head) ? ["head", f.head] : ["feet", f.head + 180])), at("back", "back", f.yaw + 180)];
    const lie = f.kind === "flat";
    return [iso, at("front", lie ? "head" : "front", f.yaw), at("side", "side", pickYaw(f.yaw - 90, f.yaw + 90)), at("back", lie ? "feet" : "back", f.yaw + 180)];
  }
  /* ── parts: a picture is a list of them, placed in the figure's own space, so any camera can draw it ──
     draw(cam, veil) gives the SVG; the painter places a part by where it is: `caps`, thick segments [a, b, radius], or `pts`
     and `planes`, a convex solid's corners and faces. `z` settles two parts that touch: 0 kit, 1 legs, 2 trunk, 3 arms,
     4 head, 5 what the hands hold. `floor` parts lie on the ground under everything, `top` ones are notes drawn last. */
  const rod = (a, b, w, fill, op = 1) => ({ z: 0, caps: [[a, b, w / 2 + 1.6]], draw: (cam) => cap(cam.p(a), cam.p(b), w, fill, op) });
  /* a long bar in n pieces without a visible seam, so it can pass in front of one arm and behind the other */
  const longRod = (a, b, w, fill, n = 4) => [...Array(n)].map((_, i) => { const p = lv(a, b, i / n), q = lv(a, b, (i + 1) / n);
    return { z: 0, caps: [[p, q, w / 2 + 1.6]], draw: (cam) => { const [x0, y0] = cam.p(p), [x1, y1] = cam.p(q), line = (col, wd, end) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${wd}" stroke-linecap="${end}"/>`;
      return line(INK, f1(w + 3.2), "butt") + line(fill, w, "round"); } }; });
  /* a convex solid from its corners and faces (corner indices, counter-clockwise seen from outside): a camera sees the faces
     that turn toward it. A solid that stands between the eye and the figure is drawn as a veil, so it never hides the move. */
  const VEIL = 0.16;
  function solid(pts, faces, fill = LAV, op = 0.5) {
    const planes = faces.map((f) => { const n = norm(cross(sub(pts[f[1]], pts[f[0]]), sub(pts[f[2]], pts[f[0]]))); return { n, k: dot(n, pts[f[0]]) }; });
    const draw = (cam, veil = 0) => {
      const two = clamp01(4 * Math.abs(cam.H.x * cam.H.z));          /* two upright faces in sight: tell them apart */
      return faces.map((f, i) => {
        const n = planes[i].n;
        if (dot(n, cam.C) <= 1e-6) return "";
        const o = Math.min(1, op * (n.y > 0.5 ? 0.7 : Math.abs(n.x) > Math.abs(n.z) ? 1 + 0.3 * two : 1));
        return `<polygon points="${pts2(f.map((j) => cam.p(pts[j])))}" fill="${fill}" fill-opacity="${lerp(o, Math.min(o, VEIL), veil).toFixed(2)}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      }).join("");
    };
    return { z: 0, pts, planes, draw };
  }
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  /* a box: [x0, x1, y0, y1, z0, z1] */
  const BOX_FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const box = (b, fill, op) => solid([0, 1, 2, 3, 4, 5, 6, 7].map((i) => V(b[i & 4 ? 1 : 0], b[i & 2 ? 3 : 2], b[i & 1 ? 5 : 4])), BOX_FACES, fill, op);
  /* the convex hull of 2-D points (monotone chain) */
  function hull2(ps) {
    const p = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  /* a disc (a plate, a wheel): centre c, axle along the unit vector u, radius r, thickness t; seen edge-on it is a thin bar,
     face-on a circle. The face toward the eye gets a hub. For the painter it is an eight-sided solid. */
  function disc(c, u, r, t, fill = LEG, op = 1, hub = STEEL) {
    const a = norm(Math.abs(u.y) < 0.9 ? cross(u, V(0, 1, 0)) : cross(u, V(1, 0, 0))), b = cross(u, a), p0 = add(c, mul(u, -t / 2)), p1 = add(c, mul(u, t / 2));
    const spoke = (w) => add(mul(a, Math.cos(w)), mul(b, Math.sin(w))), ring = (o, rr, n) => [...Array(n)].map((_, i) => add(o, mul(spoke((i / n) * 2 * Math.PI), rr)));
    const rim = [...ring(p0, r, 28), ...ring(p1, r, 28)], hubs = [ring(p0, Math.max(2.2, r * 0.22), 16), ring(p1, Math.max(2.2, r * 0.22), 16)];
    const planes = [{ n: u, k: dot(u, p1) }, { n: mul(u, -1), k: -dot(u, p0) }, ...[...Array(8)].map((_, i) => { const n = spoke((i / 8) * 2 * Math.PI); return { n, k: dot(n, c) + r }; })];
    const draw = (cam, veil = 0) => { const o = lerp(op, Math.min(op, 0.12), veil);
      return `<polygon points="${pts2(hull2(rim.map(cam.p)))}" fill="${fill}" fill-opacity="${o.toFixed(2)}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`
        + `<polygon points="${pts2(hull2(hubs[dot(u, cam.C) >= 0 ? 1 : 0].map(cam.p)))}" fill="${hub}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" opacity="${Math.max(o, 0.6).toFixed(2)}"/>`; };
    return { z: 0, pts: [...ring(p0, r, 8), ...ring(p1, r, 8)], planes, draw };
  }

  /* the head: a ball with hair on it and the face left free, so that one sees which way somebody looks and tells their back from
     their front. The face is a round window on the ball, a little under the way they look; from behind only the nape shows of
     it. gaze: the way they look, up: out of the top of the head */
  const HAIR_TONE = "#3a2d5c", FACE_OF = { low: 0.5, wide: 76 };
  function headBall(cam, at, gaze, up, r = 9.5, op = 1) {
    const [x, y] = cam.p(at), g = norm(sub(gaze, mul(up, dot(gaze, up)))), axis = norm(sub(g, mul(up, FACE_OF.low))), u = norm(cross(axis, cross(g, up))), v = cross(axis, u), k = Math.cos(FACE_OF.wide * deg), h = Math.sin(FACE_OF.wide * deg), n = 40;
    const rim = [...Array(n)].map((_, i) => { const a = (i / n) * 2 * Math.PI; return add(mul(axis, k), mul(add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), h)); }), on = (d) => { const q = cam.p(d); return [x + q[0] * r, y + q[1] * r]; }, z = (d) => dot(d, cam.C);
    let ps = [];
    if (rim.every((d) => z(d) >= 0)) ps = rim.map(on);
    else if (rim.some((d) => z(d) >= 0)) {
      /* the window runs over the edge of the ball: along the edge, on the side that lies in the window */
      const first = rim.findIndex((d, i) => z(d) >= 0 && z(rim[(i + n - 1) % n]) < 0), seen = []; for (let i = 0; i < n && z(rim[(first + i) % n]) >= 0; i++) seen.push(rim[(first + i) % n]);
      const angle = (d) => { const q = cam.p(d); return Math.atan2(q[1], q[0]); }, a = angle(seen[seen.length - 1]), b = angle(seen[0]), edge = (w) => add(mul(cam.R, Math.cos(w)), mul(cam.U, -Math.sin(w))); let turnBy = b - a; while (turnBy < 0) turnBy += 2 * Math.PI; if (dot(edge(a + turnBy / 2), axis) < k) turnBy -= 2 * Math.PI;
      ps = seen.map(on); for (let i = 0; i <= 12; i++) { const w = a + (turnBy * i) / 12; ps.push([x + r * Math.cos(w), y + r * Math.sin(w)]); }
    } else if (z(axis) > 0) ps = null;
    const ball = (fill, line) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" stroke="${line}" stroke-width="1.8"/>`;
    return `<g opacity="${op.toFixed(2)}">${ball(HAIR_TONE, INK)}${ps && ps.length ? `<path d="${ps.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("")}Z" fill="${SKIN}"/>` : ""}${ball("none", INK)}</g>`;
  }

  /* an upper arm grows out of the trunk, so its depth alone does not say which of the two hides the other. What does is where it goes from the
     plate of the trunk, in front of the chest or behind the back, out to its side, up over the shoulders, and whether the eye is there too:
     from behind, what somebody does in front of their chest is done beyond their back. The painter asks for it before it sorts */
  const chestOf = (P) => P.chest || norm(cross(sub(P.sc, P.pel), sub(P.R.sh, P.L.sh)));
  function armsRound(P, parts) {
    const chest = chestOf(P), lat = norm(sub(P.R.sh, P.L.sh)), up = norm(sub(P.sc, P.pel)), over0 = (v) => Math.max(0, v), arms = [["L", -1], ["R", 1]].map(([k, sg]) => [parts.find((x) => x.key === k + ".upper"), sub(lv(P[k].sh, P[k].elbow, 0.75), P.sc), mul(lat, sg)]).filter(([x]) => x);
    return (cam) => arms.forEach(([x, d, side]) => { const near = 3 * dot(d, chest) * dot(cam.C, chest) + over0(dot(d, side) - 15) * dot(cam.C, side) + over0(dot(d, up) - 5) * dot(cam.C, up); x.over = near >= 0 ? "torso" : null; x.beyond = near < 0 ? "torso" : null; });
  }

  /* the figure: every bone its own part, so a forearm can pass behind the trunk while its upper arm is in front of it.
     The far side is drawn half see-through, so left and right stay apart: the limb on the side of the body away from the
     eye, and a limb that reaches away behind the trunk, unless it is the nearer one of its pair. All of it comes and goes
     gradually as the picture turns. wear: "snow" puts it in winter clothes (coat.js), with the same keys and more. */
  const past3 = (d) => clamp01((d - 3) / 3);
  function figureParts(P, hot = [], act = 0, wear = null) {
    const tm = mid(P.pel, P.sc), out = [], from = (...ps) => sub(mul(ps.reduce(add), 1 / ps.length), tm);
    const part = (key, limb, z, fade, bones) => out.push({ key, limb, z, fade, hot: [], caps: bones.map(([a, b, w]) => [a, b, w / 2 + 1.6]),
      draw(cam) { const op = 1 - 0.5 * fade(cam); return bones.map(([a, b, w, fill]) => cap(cam.p(a), cam.p(b), w, fill, op)).join("") + this.hot.map((h) => glow(cam, h, op * act)).join(""); } });
    const leg = { L: from(P.L.hip, P.L.knee, P.L.ankle), R: from(P.R.hip, P.R.knee, P.R.ankle) }, arm = { L: from(P.L.sh, P.L.elbow, P.L.hand), R: from(P.R.sh, P.R.elbow, P.R.hand) };
    const fadeOf = (q, other, lat) => (cam) => { const c = dot(lat, cam.C), away = -dot(q, cam.H);
      return Math.max(past3(-dot(q, lat) * Math.sign(c) * clamp01(2 * Math.abs(c) - 0.35)), past3(away - 1) * clamp01((6 + dot(sub(other, q), cam.C)) / 6)); };
    const dress = (x, fade) => out.push({ ...x, key: x.key.replace("boot", "foot"), limb: x.limb.replace("boot", "leg"), fade, hot: [],
      draw(cam) { const op = 1 - 0.5 * fade(cam); return `<g opacity="${op.toFixed(2)}">${x.draw(cam)}</g>` + this.hot.map((g) => glow(cam, g, op * act)).join(""); } });
    const clothes = wear === "snow" ? riderParts(geared(P)) : [];
    for (const [k, o] of [["L", "R"], ["R", "L"]]) {
      const s = P[k], legs = fadeOf(leg[k], leg[o], norm(sub(P.R.hip, P.L.hip))), arms = fadeOf(arm[k], arm[o], norm(sub(P.R.sh, P.L.sh)));
      if (wear) { for (const x of clothes) if (x.key[0] === k) dress(x, x.limb === k + ".arm" ? arms : legs); continue; }
      part(k + ".foot", k + ".leg", 1, legs, [[s.ankle, s.toe, 5, INK]]);
      part(k + ".shank", k + ".leg", 1.1, legs, [[s.ankle, s.knee, 8.5, LEG]]);
      part(k + ".thigh", k + ".leg", 1.2, legs, [[s.knee, s.hip, 11.5, LEG]]);
      part(k + ".upper", k + ".arm", 3, arms, [[s.sh, s.elbow, 6.5, LAV]]);
      part(k + ".fore", k + ".arm", 3.1, arms, [[s.elbow, s.hand, 5.8, SKIN]]);
    }
    if (wear) for (const x of clothes) { if (x.key === "torso") dress(x, () => 0); else if (x.key === "head") out.push(x); }
    else part("torso", "torso", 2, () => 0, [[P.L.hip, P.R.hip, 10, LAV], [P.L.sh, P.R.sh, 9, LAV], [P.pel, P.sc, 17, LAV]]);
    const h = sub(P.head, tm);
    if (!wear) out.push({ key: "head", limb: "head", z: 4, caps: [[P.head, P.head, 10.4]], draw: (cam) => headBall(cam, P.head, chestOf(P), norm(sub(P.head, P.sc)), 9.5, 1 - 0.5 * past3(-dot(h, cam.H)) * (1 - clamp01(cam.pitch / 20)))});
    if (!wear) out.find((x) => x.key === "torso").round = armsRound(P, out);
    /* a highlight along a bone is drawn with that bone; a dot at a joint stands by itself, a little proud of the trunk it
       sits in, and always shows through its own limb */
    for (const g of hot) {
      const m = g.dot || mid(...g.seg), off = (x) => Math.min(...x.caps.map(([a, b]) => { const u = sub(b, a), l = dot(u, u); return len(sub(m, add(a, mul(u, l ? clamp01(dot(sub(m, a), u) / l) : 0)))); }));
      const on = out.filter((x) => x.limb === g.on).reduce((a, b) => (off(b) <= off(a) + 0.5 ? b : a));
      if (g.dot) out.push({ key: "dot", over: g.on, lift: 3, z: Math.max(2.5, on.z + 0.05), caps: [[m, m, g.r]], draw: (cam) => glow(cam, g, (1 - 0.5 * (on.fade ? on.fade(cam) : 0)) * act) }); else on.hot.push(g);
    }
    return out;
  }
  const joints = (cam, P, parts) => { const seen = (key) => 1 - parts.find((x) => x.key === key).fade(cam);
    return [P.pel, mid(P.pel, P.sc), P.sc, P.head].map((q) => [q, 1]).concat(["L", "R"].flatMap((k) => { const leg = seen(k + ".shank"), arm = seen(k + ".fore"); return [[P[k].knee, leg], [P[k].elbow, arm], [P[k].hand, arm]]; })); };
  const glow = (cam, h, op) => (h.dot ? dotSvg(cam.p(h.dot), h.r, ORG, op * 0.95)
    : cap(lerp2(cam.p(h.seg[0]), cam.p(h.seg[1]), 0.12), lerp2(cam.p(h.seg[0]), cam.p(h.seg[1]), 0.88), h.w, ORG, op * (h.a || 1)));

  /* ── the painter: far parts first ──
     Two parts matter to each other only where their pictures overlap, and there the nearer one goes on top. One depth per
     part would not do: from above, a hanging arm is lower than the trunk and so further away, yet it hangs beside it. */
  /* thick segments a against b: the depth between them where they overlap on screen (> 0: a is nearer), averaged so that a
     wide gap counts for more than the joint they share; null when they do not overlap */
  function capsOver(a, b) {
    let w = 0, d = 0;
    const scan = (u, v, sg) => {
      const n = Math.min(10, Math.max(1, Math.ceil(Math.hypot(u.bx - u.ax, u.by - u.ay) / 5))), vx = v.bx - v.ax, vy = v.by - v.ay, vv = vx * vx + vy * vy;
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = u.ax + (u.bx - u.ax) * t, y = u.ay + (u.by - u.ay) * t, k = vv < 1 ? 0.5 : clamp01(((x - v.ax) * vx + (y - v.ay) * vy) / vv);
        const g = u.r + v.r - Math.hypot(x - v.ax - vx * k, y - v.ay - vy * k);
        if (g > 0) { const z = sg * (u.ad + (u.bd - u.ad) * t - v.ad - (v.bd - v.ad) * k), q = g * (0.1 + Math.abs(z)); w += q; d += q * z; }
      }
    };
    for (const u of a.caps) for (const v of b.caps) { scan(u, v, 1); scan(v, u, -1); }
    return w ? d / w : null;
  }
  /* points against a convex solid. A face with all of them on its outer side settles it: if it looks at the eye, nothing of
     the solid can hide them (1); if it looks away, they cannot hide the solid (−1); both, or a face seen edge-on, and their
     pictures do not meet (0). null: no face keeps them apart. */
  const SURE = 50, TOUCH = -0.01;
  function apartBy(cam, s, pts) {
    let f = false, b = false;
    for (const { n, k } of s.planes) {
      if (pts.some((q) => dot(n, q) - k < TOUCH)) continue;
      const c = dot(n, cam.C);
      if (c > 1e-3) f = true; else if (c < -1e-3) b = true; else return 0;
    }
    return f ? (b ? 0 : 1) : b ? -1 : null;
  }
  /* the line from q straight at the eye: the stretch of it inside a solid, measured from q (> 0 is nearer the eye), or null */
  function inside(cam, s, q) {
    let a = -1e9, b = 1e9;
    for (const { n, k } of s.planes) {
      const c = dot(n, cam.C), g = k - dot(n, q);
      if (Math.abs(c) < 1e-6) { if (g < 0) return null; } else if (c > 0) b = Math.min(b, g / c); else a = Math.max(a, g / c);
      if (a >= b) return null;
    }
    return [a, b];
  }
  /* parts that touch or run into each other are compared point by point: how far the points of one stand clear of the other,
     on average, wide gaps counting for more */
  function clearance(gaps) {
    let w = 0, d = 0;
    for (const z of gaps) { w += 0.1 + Math.abs(z); d += z * (0.1 + Math.abs(z)); }
    return w ? d / w : 0;
  }
  const gap = ([a, b]) => (a > 0 ? -a : b < 0 ? -b : b < -a ? 0.1 : -0.1);
  function capsSolid(cam, caps, s) {
    const gaps = [];
    for (const [a, b, r] of caps) {
      const u = sub(b, a), side = cross(u, cam.C), l = len(side), o = l > 1e-6 ? mul(side, (r * 0.7) / l) : mul(cam.R, r * 0.7);
      for (let i = 0; i <= 6; i++) for (const k of [0, 1, -1]) { const h = inside(cam, s, add(add(a, mul(u, i / 6)), mul(o, k))); if (h) gaps.push(gap(h)); }
    }
    return clearance(gaps);
  }
  function solidSolid(cam, a, b) {
    const m = mul(a.pts.reduce(add), 1 / a.pts.length), gaps = [];
    for (const q of a.pts) for (const t of [0.35, 0.7, 0.98]) {
      const x = lv(m, q, t), h = inside(cam, b, x), own = inside(cam, a, x);
      if (h && own) gaps.push(h[0] >= own[1] ? own[1] - h[0] : h[1] <= own[0] ? own[0] - h[1] : 0.1 * Math.sign(own[1] - h[1]));
    }
    return clearance(gaps);
  }
  /* do the pictures of two parts meet, at least one of them a solid? No, if an edge of an outline keeps them apart */
  const outline = (cam, x) => x.rim || (x.rim = hull2(x.part.pts.map(cam.p)));
  const beyond = (rim, pts, r) => rim.some(([ax, ay], i) => { const [bx, by] = rim[(i + 1) % rim.length], ux = by - ay, uy = ax - bx, l = Math.hypot(ux, uy) || 1; return pts.every(([x, y]) => (x - ax) * ux + (y - ay) * uy >= r * l); });
  function meets(cam, a, b) {
    if (a.caps && !b.caps) return meets(cam, b, a);
    const rim = outline(cam, a);
    if (!b.caps) { const o = outline(cam, b); return !beyond(rim, o, 0) && !beyond(o, rim, 0); }
    return b.caps.some((c) => { const p = [c.ax, c.ay], q = [c.bx, c.by]; return !beyond(rim, [p, q], c.r) && !beyond([p, q], rim, c.r); });
  }
  /* a over b: > 0 a goes on top, < 0 b does, 0 either way will do; the larger, the surer */
  function over(cam, a, b) {
    if (a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0) return 0;
    if (a.part.over && a.part.over === b.part.limb) return SURE;
    if (b.part.over && b.part.over === a.part.limb) return -SURE;
    if (a.part.beyond && a.part.beyond === b.part.limb) return -SURE;
    if (b.part.beyond && b.part.beyond === a.part.limb) return SURE;
    if (a.caps && b.caps) { const d = capsOver(a, b); return d == null ? 0 : Math.abs(d) > 1 ? d : 0.1 * Math.sign(a.part.z - b.part.z || a.i - b.i); }
    if (!meets(cam, a, b)) return 0;
    if (a.caps) { const c = apartBy(cam, b.part, a.ends); return c == null ? capsSolid(cam, a.part.caps, b.part) : c * SURE; }
    if (b.caps) return -over(cam, b, a);
    const p = apartBy(cam, b.part, a.part.pts), q = p == null ? apartBy(cam, a.part, b.part.pts) : null;
    return p != null ? p * SURE : q != null ? -q * SURE : solidSolid(cam, a.part, b.part);
  }
  /* how much a solid stands in the way of the body's joints: 1 when one of them is right behind it, 0 from a hand's width
     beside its outline */
  function covers(cam, x, body) {
    const s = x.part;
    let c = 0;
    for (const [q, w] of body) {
      if (w <= c || apartBy(cam, s, [q]) !== -1) continue;
      const rim = outline(cam, x), [px, py] = cam.p(q);
      let out = -1e9;
      rim.forEach(([ax, ay], i) => { const [bx, by] = rim[(i + 1) % rim.length], l = Math.hypot(bx - ax, by - ay); if (l > 1e-6) out = Math.max(out, ((px - ax) * (by - ay) - (py - ay) * (bx - ax)) / l); });
      c = Math.max(c, w * clamp01(1 - out / 7));
    }
    return c;
  }
  /* body: the figure's joints that a solid in front of them must not hide, each with its weight (a far limb may be hidden) */
  function paint(cam, parts, body = []) {
    const low = [], high = [], xs = [];
    for (const part of parts) if (part.round) part.round(cam);
    for (const part of parts) {
      if (part.floor) { low.push(part.draw(cam)); continue; }
      if (part.top) { high.push(part.draw(cam)); continue; }
      const x = { part, i: xs.length, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, under: [], wait: 0, hold: 0, done: false };
      const see = ([px, py], r) => { x.x0 = Math.min(x.x0, px - r); x.x1 = Math.max(x.x1, px + r); x.y0 = Math.min(x.y0, py - r); x.y1 = Math.max(x.y1, py + r); };
      if (part.caps) {
        const up = part.lift || 0;
        x.ends = part.caps.flatMap(([a, b]) => [a, b]);
        x.caps = part.caps.map(([a, b, r]) => { const p = cam.p(a), q = cam.p(b); see(p, r); see(q, r); return { ax: p[0], ay: p[1], ad: cam.d(a) + up, bx: q[0], by: q[1], bd: cam.d(b) + up, r }; });
      } else part.pts.forEach((q) => see(cam.p(q), 1.1));
      xs.push(x);
    }
    for (const a of xs) for (const b of xs) if (a.i < b.i) {
      const c = over(cam, a, b);
      const [low, top] = c > 0 ? [b, a] : [a, b];
      if (c) { low.under.push([top, Math.abs(c)]); top.wait++; top.hold += Math.abs(c); }
    }
    /* each time, of the parts with nothing left to wait for, the lowest z; when parts wait for each other in a ring, the one
       held back by the least sure of the comparisons goes first */
    const out = [];
    for (let left = xs.length; left; left--) {
      let n = null;
      for (const x of xs) if (!x.done && !x.wait && (!n || x.part.z < n.part.z)) n = x;
      if (!n) for (const x of xs) if (!x.done && (!n || x.hold < n.hold)) n = x;
      n.done = true; n.under.forEach(([x, c]) => { x.wait--; x.hold -= c; });
      out.push(n.part.draw(cam, n.part.planes ? covers(cam, n, body) : 0));
    }
    return low.join("") + out.join("") + high.join("");
  }

  /* ── the ground ── */
  /* the floor: level with the eye it is a line across the picture; from above, an exercise mat [x0, x1, z0, z1] with a hard
     ink edge and faint tile lines, so it reads as a plane. On "snow" the same slab is white with blue lines. */
  function floorSvg(cam, vb, mat, wear = null) {
    const [top, edge, lines, seen] = wear === "snow" ? [SNOW.top, SNOW.side, SNOW.line, 0.6] : ["#e9e0ff", INK, INK, 0.14];
    const line = clamp01(1 - cam.pitch / 8), thick = 4 * clamp01(cam.pitch / 12);
    let s = line ? `<line x1="${f1(vb[0] - 50)}" y1="0" x2="${f1(vb[0] + vb[2] + 50)}" y2="0" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" opacity="${line.toFixed(2)}"/>` : "";
    if (cam.pitch < 0.5) return s;
    const [x0, x1, z0, z1] = mat, pt = (x, z) => cam.p(V(x, 0, z)), rim = pts2([pt(x0, z0), pt(x1, z0), pt(x1, z1), pt(x0, z1)]);
    s += `<polygon points="${rim}" fill="${edge}" transform="translate(0 ${f1(thick)})" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<polygon points="${rim}" fill="${top}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const tile = (a, b) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"/>`;
    let g = "";
    for (let x = Math.ceil((x0 + 4) / 24) * 24; x < x1 - 4; x += 24) g += tile(pt(x, z0), pt(x, z1));
    for (let z = Math.ceil((z0 + 4) / 24) * 24; z < z1 - 4; z += 24) g += tile(pt(x0, z), pt(x1, z));
    return s + `<g stroke="${lines}" stroke-width="1.2" opacity="${(seen * clamp01(cam.pitch / 12)).toFixed(2)}">${g}</g>`;
  }
  /* the figure's soft shadow, right under the pelvis */
  function shadowSvg(cam, P) {
    const [x, y] = cam.p(V(P.pel.x, 0, P.pel.z)), k = clamp01(cam.pitch / 20);
    return `<ellipse cx="${f1(x)}" cy="${f1(y + 1 - k)}" rx="${f1(lerp(30, 36, k))}" ry="${f1(Math.max(3, 36 * cam.C.y))}" fill="${INK}" opacity=".12"/>`;
  }
  /* a landing mark on the floor */
  const mark = (p) => ({ floor: true, draw: (cam) => { const q = cam.p(p);
    if (cam.pitch < 3) return `<line x1="${f1(q[0] - 7)}" y1="-1" x2="${f1(q[0] + 7)}" y2="-1" stroke="${ORG}" stroke-width="3.2" stroke-linecap="round"/>`;
    return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="9" ry="${f1(9 * cam.C.y)}" fill="${ORG}" fill-opacity=".25" stroke="${ORG}" stroke-width="3"/>`; } });
  /* the arrow of a hop from a to b: it lies on the floor just in front of the feet (just under the line when the floor is a
     line), and is left out when it would point at the eye */
  const hopArrow = (a, b) => ({ floor: true, draw: (cam) => {
    const u = norm(sub(b, a)), sh = mul(cam.H, 22), low = 9 * (1 - clamp01(cam.pitch / 25)), at = (v) => { const [x, y] = cam.p(add(v, sh)); return [x, y + low]; };
    const p = at(add(a, mul(u, 6))), q = at(add(b, mul(u, -1))), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 9) return "";
    const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, h1 = [q[0] - ux * 8 - uy * 5.5, q[1] - uy * 8 + ux * 5.5], h2 = [q[0] - ux * 8 + uy * 5.5, q[1] - uy * 8 - ux * 5.5];
    return `<g stroke="${ORG}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/><polyline points="${pts2([h1, q, h2])}"/></g>`; } });

  /* ── the frame ──
     what a move reaches over its whole range, both sides and every repeat: the points a picture must hold, and the mat under
     them. A per-side move whose 45° view changes sides is framed one side at a time. */
  function reach(ex, s) {
    const one = ex.isoYaw != null && ex.perSide ? s : 0;
    ex.reach = ex.reach || {};
    if (ex.reach[one]) return ex.reach[one];
    const pts = [], all = [], seen = new Set();
    for (const e of [0, 0.25, 0.5, 0.75, 1]) for (const sd of [1, -1]) for (const rp of [0, 1, 2, 3]) {
      const P = ex.pose(e, sd, 0, 0, rp);
      for (const q of [P.pel, P.sc, P.head, ...["L", "R"].flatMap((k) => Object.values(P[k])), ...(ex.fitPts ? ex.fitPts(P, sd) : [])]) {
        const id = f1(q.x) + f1(q.y) + f1(q.z) + (one ? sd : "");
        if (seen.has(id)) continue;
        seen.add(id); all.push(q); if (!one || sd === one) pts.push(q);
      }
    }
    const xs = all.map((q) => q.x), zs = all.map((q) => q.z);
    const mat = [Math.min(...xs) - 22, Math.max(...xs) + 22, Math.min(Math.min(...zs) - 18, -36), Math.max(Math.max(...zs) + 18, 36)];
    return (ex.reach[one] = { pts, mat });
  }
  /* the view box that holds it from this angle, always with the same room above and beside. The mat's width comes in
     gradually, so nothing jumps when the camera leaves the floor (level with it, the mat is a line without depth).
     `low`: how far the move itself reaches to either side near the ground, where the stage has its corner pieces. */
  function frame(ex, cam, s = 1) {
    const { pts, mat } = reach(ex, s), { R, U } = cam;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of pts) {
      const x = q.x * R.x + q.z * R.z, y = -(q.x * U.x + q.y * U.y + q.z * U.z);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (y > -70) { l0 = Math.min(l0, x); l1 = Math.max(l1, x); }
    }
    const k = clamp01(cam.pitch / 12), rim = [[mat[0], mat[2]], [mat[1], mat[2]], [mat[1], mat[3]], [mat[0], mat[3]]].map(([x, z]) => cam.p(V(x, 0, z)));
    const X = rim.map((q) => q[0]), Y = rim.map((q) => q[1]);
    x0 = lerp(x0, Math.min(x0, ...X), k); x1 = lerp(x1, Math.max(x1, ...X), k); y0 = Math.min(y0, ...Y); y1 = Math.max(y1, ...Y);
    const h = Math.max(-y0 + 62, 120), w = Math.max(x1 - x0 + 56, 150);
    const c = (x0 + x1) / 2;
    return { vb: [c - w / 2, -h, w, h + Math.max(14, y1 + 12)], low: Math.max(1, c - l0, l1 - c) + 6 };
  }
/* ── winter clothes, for the snow school's rider (docs/app/snow) and for a follow-along session done on the snow ── */
  const SNOW = { top: "#f6fbff", line: "#a9c9ee", side: "#bcd8f7", side2: "#a3c6ef", deep: "#13264a", heel: "#1769ff", toe: "#ff6a1f", ice: "#8fd8ff" };
  const PANTS = LEG, COAT = LAV, HELMET = LIME, GLOVE = "#2a2350", SHOE = "#4a4470", LENS = "#64d2ff";
  /* how thick the padded bones are; the ghost of a mistake is drawn as thick as the clothes it belongs to */
  const BULK = { shank: 11, thigh: 13.5, hips: 12.5, trunk: 19.5, upper: 8.8 };
  const path2 = (ps, close = true) => "M" + ps.map((q) => f1(q[0]) + " " + f1(q[1])).join("L") + (close ? "Z" : "");
  const line2 = (ps, stroke, w, more = "") => `<path d="${path2(ps, false)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

  /* the rider: the follow-along figure's bones in winter clothes. Bones are a little thicker (padding), the hands are
     mittens, the feet are boots, and the head has a helmet and goggles that show where it looks. Besides the bones P needs
     each foot's heel and boot.n (up out of its sole), gaze and headUp; P.palm, where the fingers point from each wrist, bends
     the mittens. */
  function riderParts(P) {
    const out = [], part = (key, limb, z, bones, extra) => out.push({ key, limb, z, caps: bones.map(([a, b, w]) => [a, b, w / 2 + 1.6]), draw: (cam) => bones.map(([a, b, w, fill]) => cap(cam.p(a), cam.p(b), w, fill)).join("") + (extra ? extra(cam) : "") });
    for (const k of ["L", "R"]) {
      const s = P[k], n = s.boot.n, sole = (v) => add(v, mul(n, 1.6)), up = norm(sub(s.knee, s.ankle)), cuff = add(s.ankle, mul(up, 13));
      part(k + ".boot", k + ".boot", 1, [[sole(s.heel), sole(s.toe), 7.4, SHOE], [add(s.ankle, mul(n, -1)), cuff, 11, SHOE]]);
      part(k + ".shank", k + ".leg", 1.1, [[add(s.ankle, mul(up, 15)), s.knee, BULK.shank, PANTS]]);
      part(k + ".thigh", k + ".leg", 1.2, [[s.knee, s.hip, BULK.thigh, PANTS]]);
      const palm = P.palm && P.palm[k], wrist = lv(s.hand, s.elbow, palm ? 0.08 : 0.2);
      part(k + ".upper", k + ".arm", 3, [[s.sh, s.elbow, BULK.upper, COAT]]);
      part(k + ".fore", k + ".arm", 3.1, [[s.elbow, wrist, 8, COAT]]);
      part(k + ".hand", k + ".arm", 3.2, [palm ? [s.hand, add(s.hand, palm), 8.6, GLOVE] : [lv(s.hand, s.elbow, 0.12), s.hand, 8.6, GLOVE]], (cam) => { const a = cam.p(wrist), c = cam.p(s.elbow), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, x = (-(c[1] - a[1]) / l) * 4.4, y = ((c[0] - a[0]) / l) * 4.4; return l < 3 ? "" : line2([[a[0] - x, a[1] - y], [a[0] + x, a[1] + y]], LIME, 2.6); });
    }
    part("torso", "torso", 2, [[P.L.hip, P.R.hip, BULK.hips, PANTS], [P.L.sh, P.R.sh, 11, COAT], [lv(P.pel, P.sc, 0.08), P.sc, BULK.trunk, COAT]]);
    out.push({ key: "head", limb: "head", z: 4, caps: [[P.head, P.head, 12]], draw: (cam) => headSvg(cam, P) });
    return out;
  }
  /* the head as a ball with things painted on it: a patch is a window of directions around the gaze. Where it runs over the
     ball's edge it is cut there, and closed along the outline. */
  function headSvg(cam, P) {
    const g = P.gaze, side = norm(cross(g, P.headUp)), up = cross(side, g), c = cam.p(P.head);
    const dirOf = (az, el) => { const a = az * deg, e = el * deg; return add(add(mul(g, Math.cos(e) * Math.cos(a)), mul(side, Math.cos(e) * Math.sin(a))), mul(up, Math.sin(e))); };
    const to = (v, r) => { const q = cam.p(mul(v, r)); return [c[0] + q[0], c[1] + q[1]]; }, z = (v) => dot(v, cam.C);
    const cut = (u, v) => { const a = z(u), b = z(v); return norm(sub(lv(u, v, a / (a - b)), mul(cam.C, 0))); };
    function patch(az, lo, hi, r, fill, more) {
      const ring = []; for (let i = -6; i <= 6; i++) ring.push(dirOf((az * i) / 6, hi)); for (let i = 6; i >= -6; i--) ring.push(dirOf((az * i) / 6, lo));
      const start = ring.findIndex((v, i) => z(v) < 0 && z(ring[(i + 1) % ring.length]) >= 0), n = ring.length;
      if (start < 0) return z(ring[0]) < 0 ? "" : `<path d="${path2(ring.map((v) => to(v, r)))}" fill="${fill}" ${more}/>`;
      const ps = []; let out = null, first = null;
      for (let k = 0; k < n; k++) { const u = ring[(start + k) % n], v = ring[(start + k + 1) % n], a = z(u) >= 0, b = z(v) >= 0;
        if (a === b) { if (b) ps.push(to(v, r)); continue; }
        const e = cut(u, v), q = cam.p(e), w = Math.atan2(q[1], q[0]);
        if (b) { if (out != null) arc(ps, out, w, r); else first = w; ps.push(to(e, r), to(v, r)); } else { ps.push(to(e, r)); out = w; } }
      arc(ps, out, first, r);
      return `<path d="${path2(ps)}" fill="${fill}" ${more}/>`;
    }
    const arc = (ps, a, b, r) => { const d = turn(((b - a) / deg)) * deg; for (let i = 1; i < 6; i++) ps.push([c[0] + r * Math.cos(a + (d * i) / 6), c[1] + r * Math.sin(a + (d * i) / 6)]); };
    let strap = ""; for (const sg of [1, -1]) { let run = []; const end = () => { if (run.length > 1) strap += line2(run, INK, 4.4); run = []; }; for (let i = 0; i <= 14; i++) { const v = dirOf(sg * lerp(58, 180, i / 14), 7); if (z(v) > 0) run.push(to(v, 11.2)); else end(); } end(); }
    const glint = dirOf(-24, 13), rim = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"`;
    return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="11.6" fill="${HELMET}" stroke="${INK}" stroke-width="1.9"/>` + patch(66, -70, 16, 10.8, SKIN, `stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`) + strap
      + patch(60, -11, 23, 12, LENS, rim) + (z(glint) > 0.3 ? `<circle cx="${f1(to(glint, 11.6)[0])}" cy="${f1(to(glint, 11.6)[1])}" r="1.7" fill="#fff"/>` : "");
  }

  /* what the clothes need and a bare skeleton does not say. The boots: their sole runs 6.5 below the ankle, from 7 behind it
     to the toe 16 ahead, upright on level ground however the shin leans. The eyes go where the chest points, but a head
     bent forward looks up a little, as anyone does. A pose may set its own gaze. */
  function geared(P) {
    const out = { ...P }, UP = V(0, 1, 0), headUp = norm(sub(P.head, P.sc)), chest = norm(cross(sub(P.sc, P.pel), sub(P.R.sh, P.L.sh)));
    for (const k of ["L", "R"]) {
      const s = P[k], v = norm(sub(s.toe, s.ankle)), level = cross(v, UP), shin = cross(v, norm(sub(s.knee, s.ankle)));
      const side = norm(add(mul(level, Math.sign(dot(level, shin))), mul(shin, 0.1))), w = cross(side, v), l = Math.hypot(16, 6.5);
      const d = mul(add(mul(v, 16), mul(w, 6.5)), 1 / l), n = mul(sub(mul(w, 16), mul(v, 6.5)), 1 / l);
      out[k] = { ...s, heel: add(s.ankle, add(mul(d, -7), mul(n, -6.5))), boot: { n } };
    }
    return { ...out, headUp, gaze: P.gaze || norm(V(chest.x, chest.y * 0.5, chest.z)) };
  }
/* Exercise poses and library for the follow-along pages. Inlined into src/shell.html by build.py. */
  /* ── poses: (e 0…1, side ±1, m 0 good … 1 the common mistake, t seconds for breathing) ── */
  function birdDog(e, s, m) {
    const r = m * e * 16 * deg, lat = V(0, -s * Math.sin(r), Math.cos(r));
    const pel = V(0, 49.5 + 1.6 * m * e, 0), sc = add(pel, mul(norm(V(54, 4 - 3.6 * m * e, 0)), D.torso));
    const o = { pel, sc, lat };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const armMoves = sg === s, legMoves = sg === -s, z = sg * D.hipW;
      const sh = add(sc, mul(lat, sg * D.shW)), a = lerp(-92, 2, armMoves ? e : 0) * deg;
      const hand = armMoves ? add(sh, V(lerp(50, 53, e) * Math.cos(a), lerp(50, 53, e) * Math.sin(a), -sg * 2 * e)) : V(sc.x, 2, sg * 17);
      const k0 = legMoves ? e : 0;
      o[k] = { hand, ep: V(-0.2, 0, sg), ankle: lv(V(-40, 4, z), V(-85, 49, z), k0),
        toe: lv(V(-48, 1, z), V(-89, 42, z), k0), kp: V(1, -0.7, 0) };
    }
    return build(o);
  }
  function plankBase(shY, m, breathe) {
    const base = V(-7, 10, 0), dy = shY - 10, dx = Math.sqrt(138 * 138 - dy * dy), u = norm(V(dx, dy, 0));
    const sc = add(base, V(dx, dy + breathe * 0.3, 0)), pel = add(add(base, mul(u, 86)), V(0, breathe - 10 * m, 0));
    return { base, sc, pel, lat: V(0, 0, 1) };
  }
  const feet = (sg) => ({ ankle: V(-7, 10, sg * 8), toe: V(0, 0.5, sg * 8), kp: V(0, -1, 0) });
  function plank(e, s, m, t) {
    const b = plankBase(30, m, Math.sin(t * Math.PI / 2) * 0.7), o = { pel: b.pel, sc: b.sc, lat: b.lat };
    for (const [k, sg] of [["L", -1], ["R", 1]]) o[k] = { ...feet(sg), elbow: V(b.sc.x + 1, 4, sg * 15), hand: V(b.sc.x + 25, 3, sg * 7) };
    return build(o);
  }
  function pushup(e, s, m) {
    const b = plankBase(lerp(50, 20, e), m * Math.max(0.35, e), 0), o = { pel: b.pel, sc: b.sc, lat: b.lat };
    for (const [k, sg] of [["L", -1], ["R", 1]]) o[k] = { ...feet(sg), hand: V(106, 1.5, sg * 22), ep: V(-1, 0.6, sg * 0.8) };
    return build(o);
  }
  function sidePlank(e, s, m, t) {
    const fc = V(0, 12, 0), dy = 36.4, dx = Math.sqrt(138 * 138 - dy * dy), u = norm(V(dx, dy, 0)), lat = V(-u.y, u.x, 0);
    const br = Math.sin(t * Math.PI / 2) * 0.7, sc = add(fc, V(dx, dy, 0)), pel = add(add(fc, mul(u, 86)), V(0, br - 13 * m, 0));
    const shL = add(sc, mul(lat, -D.shW));
    const o = { pel, sc, lat,
      L: { ankle: add(fc, mul(lat, -7)), toe: add(add(fc, mul(lat, -7)), V(3, -1, 13)), kp: V(0, 0, 1), elbow: V(shL.x + 1, 3, 2), hand: V(shL.x + 3, 3, 24) },
      R: { ankle: add(fc, mul(lat, 7)), toe: add(add(fc, mul(lat, 7)), V(3, -1, 13)), kp: V(0, 0, 1), hand: add(pel, add(mul(lat, 13), V(5, 0, 7))), ep: V(0, 1, -0.6) } };
    const P = build(o);
    return s < 0 ? mirror(P) : P;
  }
  function bridge(e, s, m) {
    const a = lerp(0, 25, e) * deg, sc = V(112, 9, 0), pel = V(112 - 52 * Math.cos(a), 9 + 52 * Math.sin(a) + 9 * m * e, 0);
    const o = { pel, sc, lat: V(0, 0, 1), head: V(131, 10, 0) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) o[k] = { ankle: V(31, 8, sg * 10), toe: V(17, 1.5, sg * 10), kp: V(0.2, 1, sg * 0.15), hand: V(59, 2.5, sg * 24), ep: V(0, -0.2, sg) };
    return build(o);
  }
  function touchdown(e, s, m) {
    const pel = V(lerp(-2, -28, e), lerp(91, 56, e), lerp(3, 4, e)), th = lerp(4, 81 - 15 * m, e) * deg;
    const sc = add(pel, mul(V(Math.sin(th), Math.cos(th), 0), D.torso)), lat = V(0, 0, 1);
    const hipL = add(pel, mul(lat, -D.hipW)), shL = add(sc, mul(lat, -D.shW)), shR = add(sc, mul(lat, D.shW)), ph = lerp(3, 70, e) * deg;
    const ankL = add(hipL, V(-82 * Math.sin(ph), -lerp(80, 82, e) * Math.cos(ph), 0));
    const P = build({ pel, sc, lat,
      R: { ankle: V(0, 8, 8), toe: V(17, 1.5, 8), kp: V(1, 0, lerp(0.12, -0.5, m)), hand: add(shR, V(3, -52, 3)), ep: V(-1, 0, 0.3) },
      L: { ankle: ankL, toe: add(ankL, V(lerp(13, 5, e), lerp(-4, -10, e), 0)), kp: V(1, -0.3, 0), hand: lv(add(shL, V(3, -52, 0)), V(15 + 10 * m, 3 + 8 * m, 6 - 14 * m), e), ep: V(-1, 0.3, 0) } });
    return s < 0 ? mirror(P) : P;
  }

  /* ── props: boxes, sliders, dumbbells, floor marks, as parts (scene.js) that any camera can draw ── */
  const boxPts = (x0, x1, y0, y1, z0, z1) => [x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [z0, z1].map((z) => V(x, y, z))));
  /* a dumbbell: handle along `axis`, a plate at each end; seen end-on it collapses to a round plate */
  function dumbbell(c, axis, half = 7.5) {
    const u = norm(axis), at = (k) => add(c, mul(u, k));
    return [rod(at(-half), at(half), 2.2, INK), ...[-1, 1].map((sg) => rod(at(sg * half - 2.2), at(sg * half + 2.2), 9, LEG))];
  }
  /* torso direction for a pitch `th` (deg) toward a horizontal heading `fwd` */
  const spine = (th, fwd = V(1, 0, 0)) => add(mul(fwd, Math.sin(th * deg)), V(0, Math.cos(th * deg), 0));
  const headAt = (sc, th, fwd = V(1, 0, 0)) => add(sc, mul(spine(th, fwd), 19));

  /* ── standing lifts ── */
  /* mistakes (mk): 0 the knees cave in, 1 the heels lift and the knees run forward over the toes */
  function squat(e, s, m, o = {}, rp = 0, mk = 0) {
    if (typeof o !== "object") o = {};
    const h = mk === 1 ? m * e : 0; m = mk === 0 ? m : 0;
    const pel = V(lerp(0, -24 + 16 * h, e), lerp(91, 52 + 3 * h, e), 0), th = lerp(4, 34 - 10 * h, e), lat = V(0, 0, 1);
    const sc = add(pel, mul(spine(th), D.torso)), fw = V(Math.cos(th * deg), -Math.sin(th * deg), 0), up = spine(th);
    const side = (sg) => {
      const a = V(4 * h, 8 + 10 * h, sg * 13), knee = lerp(0.35, -0.9, m * Math.max(0.3, e));
      const hand = o.armsFwd ? add(add(sc, mul(lat, sg * 15)), V(48, -6, 0)) : add(add(add(sc, mul(fw, 15)), mul(up, -13)), V(0, 0, sg * 4));
      return { ankle: a, toe: add(a, V(16 - 4 * h, -6.5 - 10 * h, sg * 3)), kp: V(1, 0, sg * knee), hand, ep: o.armsFwd ? V(0, -1, sg * 0.3) : V(0, -1, sg * 0.7) };
    };
    return build({ pel, sc, lat, head: headAt(sc, th * 0.55), L: side(-1), R: side(1) });
  }
  const gobletDb = (P) => dumbbell(add(mid(P.L.hand, P.R.hand), V(0, 4, 0)), V(0, 1, 0), 7);

  function rdl(e, s, m) {
    const th = lerp(2, lerp(72, 38, m), e), pel = V(lerp(0, -20, e), lerp(91, 85, e) - 24 * m * e, 0), lat = V(0, 0, 1);
    const sc = add(pel, mul(spine(th), D.torso));
    const side = (sg) => { const sh = add(sc, mul(lat, sg * D.shW)), a = V(0, 8, sg * 10);
      return { ankle: a, toe: add(a, V(16, -6.5, 0)), kp: V(1, 0, sg * 0.1), hand: add(sh, V(lerp(2, -10, e), -51.5, sg * (7 * m * e - 2))), ep: V(-1, 0, 0) }; };
    return build({ pel, sc, lat, head: headAt(sc, th - 16 * e), L: side(-1), R: side(1) });
  }
  const handDbs = (P, axis = V(0, 0, 1)) => [...dumbbell(P.L.hand, axis), ...dumbbell(P.R.hand, axis)];

  const STEP = { x0: 6, x1: 46, h: 35 };
  /* mistakes (mk): 0 the knee of the leg on the step caves in, 1 the trunk folds forward to heave the body up, 2 the push
     comes from the toes: the heel on the step lifts (the foot turns about its toes) and the knee runs forward */
  function stepUp(e, s, m, t, rp, mk = 0) {
    const cave = mk === 0 ? m : 0, fold = mk === 1 ? m : 0, toes = mk === 2 ? m : 0;
    const pel = V(lerp(2, 24, e) - 10 * fold * (1 - e) + 18 * toes, lerp(86, 126, e) + 6 * toes, 0), th = lerp(14, 3, e) + fold * lerp(50, 28, e), lat = V(0, 0, 1);
    const sc = add(pel, mul(spine(th), D.torso)), toe = V(42, STEP.h + 1.5, 9), up = Math.atan2(6.5, 16) + 58 * toes * deg;
    const lead = toes ? add(toe, mul(V(-Math.cos(up), Math.sin(up), 0), Math.hypot(16, 6.5))) : V(26, STEP.h + 8, 9);
    const tr = V(lerp(-16, 22, e), lerp(8, STEP.h + 12, e) + 14 * Math.sin(Math.PI * e), -9);
    const P = build({ pel, sc, lat, head: headAt(sc, th),
      R: { ankle: lead, toe: toes ? toe : add(lead, V(16, -6.5, 0)), kp: V(1, 0, lerp(0.15, -0.9, cave)), hand: add(add(sc, mul(lat, D.shW)), V(lerp(8, 2, e), -51, 3 + 9 * fold * (1 - e))), ep: V(-1, 0, 0.3) },
      L: { ankle: tr, toe: add(tr, e > 0.04 && e < 0.96 ? V(13, -10, 0) : V(16, -6.5, 0)), kp: V(1, 0, -0.1), hand: add(add(sc, mul(lat, -D.shW)), V(lerp(-6, 2, e), -51, -3)), ep: V(-1, 0, -0.3) } });
    return s < 0 ? mirror(P) : P;
  }
  const stepBox = () => [box([STEP.x0, STEP.x1, 0, STEP.h, -24, 24])];

  const BENCH = { x0: -86, x1: -52, h: 40 };
  /* mistakes (mk): 0 the trunk tips forward, 1 the front knee caves in, 2 the weight runs onto the front toes: the hips
     travel forward, the front heel comes up (the foot turns about its toes) and the knee passes the toes */
  function splitSquat(e, s, m, t, rp, mk = 0) {
    const tip = mk === 0 ? m * e : 0, cave = mk === 1 ? m * Math.max(0.3, e) : 0, toes = mk === 2 ? m * e : 0;
    const pel = V(lerp(-4, -10, e) + 18 * toes, lerp(86, 54, e) + 3 * toes, 0), th = lerp(6, 14, e) + 32 * tip, lat = V(0, 0, 1);
    const sc = add(pel, mul(spine(th), D.torso)), toe = V(40, 1.5, 9), up = Math.atan2(6.5, 16) + 36 * toes * deg;
    const a = toes ? add(toe, mul(V(-Math.cos(up), Math.sin(up), 0), Math.hypot(16, 6.5))) : V(24, 8, 9);
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.7),
      R: { ankle: a, toe, kp: V(1, 0, lerp(0.15, -0.6, cave)), hand: add(add(sc, mul(lat, D.shW)), V(2, -51, 3 + 4 * tip)), ep: V(-1, 0, 0.3) },
      L: { ankle: V(-62, BENCH.h + 8, -9), toe: V(-77, BENCH.h + 2, -9), kp: V(0.25, -1, 0), hand: add(add(sc, mul(lat, -D.shW)), V(2, -51, -3)), ep: V(-1, 0, -0.3) } });
    return s < 0 ? mirror(P) : P;
  }
  const benchBox = () => [box([BENCH.x0, BENCH.x1, 0, BENCH.h, -20, 20])];

  function calfRaise(e, s, m) {
    const lift = e, pel = V(lerp(0, 4, lift) + 10 * m, lerp(91, 100, lift) - 13 * m, 0), lat = V(0, 0, 1), sc = add(pel, mul(spine(2), D.torso));
    const side = (sg) => { const a = V(lerp(0, 5, lift), lerp(8, 17, lift), sg * 9);
      return { ankle: a, toe: V(16, 1.5, sg * 9), kp: V(1, 0, sg * 0.1), hand: add(add(sc, mul(lat, sg * D.shW)), V(3, -52, sg * 3)), ep: V(-1, 0, 0.3 * sg) }; };
    return build({ pel, sc, lat, L: side(-1), R: side(1) });
  }

  /* single-arm row: staggered stance, free hand on a chair seat, the rowing elbow drives up past the ribs */
  const CHAIR = { x0: 38, x1: 72, h: 46 };
  function dbRow(e, s, m) {
    const r = m * e * 24 * deg, lat = V(0, Math.sin(r), Math.cos(r)), pel = V(-6, 80, 0), sc = add(pel, mul(spine(65), D.torso));
    const shR = add(sc, mul(lat, D.shW));
    const P = build({ pel, sc, lat, head: headAt(sc, 58),
      L: { ankle: V(22, 8, -11), toe: V(38, 1.5, -11), kp: V(1, 0, -0.2), hand: V(54, CHAIR.h + 4, -16), ep: V(-1, 0, -0.5) },
      R: { ankle: V(-26, 8, 11), toe: V(-10, 1.5, 11), kp: V(1, 0, 0.2), hand: lv(add(shR, V(2, -52, 0)), add(shR, V(-15, -14, 2)), e), ep: V(-0.5, 1, 0.15) } });
    return s < 0 ? mirror(P) : P;
  }
  const chairBox = (s) => [box([CHAIR.x0, CHAIR.x1, 0, CHAIR.h, s > 0 ? -34 : 2, s > 0 ? -2 : 34])];  /* the seat sits on the free hand's side */

  /* ── lying lifts: head toward +x, shoulders at x≈112 ── */
  const supineLegs = (sg) => ({ ankle: V(31, 8, sg * 10), toe: V(17, 1.5, sg * 10), kp: V(0.2, 1, sg * 0.15) });
  function floorPress(e, s, m) {
    const sc = V(112, 9, 0), shR = V(112, 9, D.shW);
    const lo = lv(V(94, 32, 36), V(111, 32, 45), m), hand = lv(V(112, 62, 16), lo, e);
    const P = build({ pel: V(60, 9, 0), sc, lat: V(0, 0, 1), head: V(131, 10, 0),
      L: { ...supineLegs(-1), hand: V(59, 2.5, -24), ep: V(0, -0.2, -1) },
      R: { ...supineLegs(1), hand, ep: lv(V(-0.7, -1, 0.7), V(0, -1, 1), m) } });
    return s < 0 ? mirror(P) : P;
  }
  /* side-lying external rotation: lying on the left side (lat points up), right forearm swings from the belly to the ceiling */
  function extRot(e, s, m) {
    const pel = V(0, 15, 0), sc = V(52, 22, 0), lat = V(0, 1, 0), shR = add(sc, mul(lat, D.shW));
    const elbow = add(shR, mul(norm(V(-1, 0.55 * m * e, 0.12)), D.uarm)), a = lerp(-12, 78, e) * deg;
    const P = build({ pel, sc, lat, head: V(72, 17, 1),
      L: { ankle: V(-80, 6, 8), toe: V(-77, 4, 21), kp: V(0, 0, 1), hand: V(98, 5, 5), ep: V(0, 0.3, 1) },
      R: { ankle: V(-79, 22, 5), toe: V(-76, 20, 18), kp: V(0, 0, 1), elbow, hand: add(elbow, V(0, 25 * Math.sin(a), 25 * Math.cos(a))) } });
    return s < 0 ? mirror(P) : P;
  }
  /* slider hamstring curl: hips held up, heels slide away and back */
  function hamCurl(e, s, m) {
    const pel = V(lerp(64.9, 61.2, e), lerp(31, 21, e) - 13 * m * e, 0);
    const side = (sg) => { const a = V(lerp(30, -22, e), 8, sg * 10); return { ankle: a, toe: add(a, V(-3, 13, 0)), kp: V(0.2, 1, sg * 0.1), hand: V(64, 2.5, sg * 26), ep: V(0, -0.2, sg) }; };
    return build({ pel, sc: V(112, 9, 0), lat: V(0, 0, 1), head: V(131, 10, 0), L: side(-1), R: side(1) });
  }
  const sliders = (P) => ["L", "R"].map((k) => { const a = P[k].ankle; return box([a.x - 7, a.x + 6, 0, 2.6, a.z - 6, a.z + 6], ORG, 0.9); });

  /* ── trunk rotation ── */
  function woodChop(e, s, m) {
    const yaw = lerp(32, -38, e) * (1 - 0.85 * m) * deg, fwd = V(Math.cos(yaw), 0, Math.sin(yaw)), lat = V(-Math.sin(yaw), 0, Math.cos(yaw));
    const th = lerp(2, 45, e), pel = V(lerp(0, -8, e), lerp(90, 66, e), 0), sc = add(pel, mul(spine(th, fwd), D.torso));
    const c = add(lv(V(17, 166, 30), V(30, 56, -30), e), mul(fwd, 5 * Math.sin(Math.PI * e))), ax = norm(V(0.2, 1, 0.3));
    const side = (sg) => { const a = V(0, 8, sg * 16), py = yaw * (sg > 0 ? 0.7 : 0.25);
      return { ankle: a, toe: add(a, V(16 * Math.cos(py), -6.5, sg * 2 + 16 * Math.sin(py))), kp: add(mul(fwd, 1), V(0, 0, sg * 0.3)),
        hand: add(c, mul(ax, sg * 4)), ep: add(add(mul(lat, sg), mul(fwd, 0.6)), V(0, -0.6, 0)) }; };
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.6, fwd), L: side(-1), R: side(1) });
    return s < 0 ? mirror(P) : P;
  }
  const chopDb = (P) => dumbbell(mid(P.L.hand, P.R.hand), V(0.2, 1, 0.3), 8);

  /* ── jumps: one body for every hop. c = knee bend 0…1, h = flight height, arm 0 back … 1 up ── */
  function hopBody(base, c, h, arm, m, o = {}) {
    const lat = V(0, 0, 1), th = 6 + 30 * c, pel = add(base, V(-18 * c, 91 - 36 * c + h, 0)), sc = add(pel, mul(spine(th), D.torso));
    const lift = Math.min(1, h / 8), side = (sg) => {
      const a = add(base, V(0, 8 + h * 0.85, sg * 11)), sh = add(sc, mul(lat, sg * D.shW));
      const hand = o.shoulders ? lv(add(sh, V(12, 2, -sg * 4)), add(sh, V(3, 52, sg * 2)), arm) : lv(add(sh, V(-26, -44, sg * 4)), add(sh, V(16, 48, sg * 2)), arm);
      return { ankle: a, toe: add(a, lift > 0.3 ? V(13, -10, 0) : V(16, -6.5, sg * 2)), kp: V(1, 0, sg * lerp(0.25, -0.9, m * c)), hand, ep: o.shoulders ? V(0, -1, sg * 0.6) : V(-1, 0, sg * 0.4) };
    };
    return build({ pel, sc, lat, head: headAt(sc, th * 0.5), L: side(-1), R: side(1) });
  }
  /* dip 0….34, flight .34….66, land and stick .66…1 */
  function hopCurve(e, depth, land) {
    if (e < 0.34) { const k = ease(e / 0.34); return { c: depth * k, h: 0, arm: 0.5 - 0.5 * k, f: 0 }; }
    if (e < 0.66) { const f = (e - 0.34) / 0.32; return { c: depth * Math.max(0, 1 - f * 3) + 0.15 * Math.sin(Math.PI * f), h: 1 * Math.sin(Math.PI * f), arm: Math.min(1, f * 2), f }; }
    const g = (e - 0.66) / 0.34; return { c: land * Math.sin(Math.PI * Math.min(1, g * 1.4)) * (g < 0.72 ? 1 : 0), h: 0, arm: lerp(1, 0.5, ease(g)), f: 1 };
  }
  const HOPS = [[V(0, 0, 0), V(34, 0, 0)], [V(34, 0, 0), V(0, 0, 0)], [V(0, 0, 0), V(0, 0, 26)], [V(0, 0, 26), V(0, 0, 0)]];
  function multiHop(e, s, m, t, rep = 0) {
    const [a, b] = HOPS[rep % 4], k = hopCurve(e, 0.42, 0.5);
    return hopBody(lv(a, b, ease(k.f)), k.c, 16 * k.h, k.arm, m);
  }
  /* landing marks plus an arrow for the way the hop goes */
  const hopMarks = (P, s, rep) => { const [a, b] = HOPS[(rep || 0) % 4]; return [mark(a), mark(b), hopArrow(a, b)]; };
  function squatJump(e, s, m) {
    const k = hopCurve(e, 0.95, 0.6);
    return hopBody(V(0, 0, 0), k.c, 26 * k.h, k.arm, m, { shoulders: true });
  }
  /* split jump: lunge with the right foot ahead → jump → land with the left foot ahead; the next rep is the mirror */
  function splitJump(e, s, m) {
    let depth, h = 0, sw = 0;
    if (e < 0.35) depth = lerp(0.3, 1, ease(e / 0.35));
    else if (e < 0.65) { const f = (e - 0.35) / 0.3; depth = 0.1; h = 20 * Math.sin(Math.PI * f); sw = ease(f); }
    else { const g = (e - 0.65) / 0.35; depth = 0.3 + 0.5 * Math.sin(Math.PI * g); sw = 1; }
    const pel = V(-4, 82 - 26 * depth + h, 0), th = 4 + 26 * m, lat = V(0, 0, 1), sc = add(pel, mul(spine(th), D.torso));
    const front = V(26, 8, 0), back = V(-34, 13, 0), fp = V(1, 0, 0), bp = V(0.3, -1, 0);
    const leg = (w, sg) => { const a = add(lv(front, back, w), V(0, h * 0.8 + 10 * Math.sin(Math.PI * sw) * (sw > 0 && sw < 1 ? 1 : 0), sg * 9));
      return { ankle: a, toe: add(a, lv(V(16, -6.5, 0), V(11, -11, 0), w)), kp: lv(fp, bp, w), hand: add(pel, V(2, 10, sg * 16)), ep: V(-0.3, 0, sg) }; };
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.6), R: leg(sw, 1), L: leg(1 - sw, -1) });
    return s < 0 ? mirror(P) : P;
  }

  /* ── floor core ── */
  function climber(e, s, m) {
    const b = plankBase(50, 0, 0), pel = add(b.pel, V(0, 20 * m + 14 * Math.sin(Math.PI * e ** 1.4), 0)), o = { pel, sc: b.sc, lat: b.lat };  /* hips rise a little so the knee can pass under them */
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const drive = sg === s ? e : 0, f = feet(sg), a = add(lv(f.ankle, V(72, 14, sg * 9), drive), V(0, 16 * Math.sin(Math.PI * drive), 0));
      o[k] = { ankle: a, toe: add(a, lv(V(7, -9.5, 0), V(-5, -9, 0), drive)), kp: sg === s ? V(1, -0.3, 0) : V(0, -1, 0), hand: V(122, 1.5, sg * 20), ep: V(-1, 0, sg * 0.4) };
    }
    return build(o);
  }
  function plankRow(e, s, m) {
    const b = plankBase(52, 0, 0), r = m * e * 18 * deg, lat = V(0, s * Math.sin(r), Math.cos(r)), o = { pel: b.pel, sc: b.sc, lat };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const sh = add(b.sc, mul(lat, sg * D.shW)), rowing = sg === s;
      o[k] = { ankle: V(-7, 10, sg * 20), toe: V(0, 0.5, sg * 20), kp: V(0, -1, 0), hand: rowing ? lv(V(122, 6, sg * 20), add(sh, V(-30, -9, sg * 2)), e) : V(122, 6, sg * 20), ep: rowing ? V(-0.4, 1, sg * 0.3) : V(-1, 0, sg * 0.4) };
    }
    return build(o);
  }
  function bicycle(e, s, m) {
    const r = 22 * e * deg, lat = V(0, -s * Math.sin(r), Math.cos(r)), c = lerp(25, 32, e) * deg, pel = V(60, 9, 0);
    const sc = add(add(pel, V(Math.cos(c) * D.torso, Math.sin(c) * D.torso, 0)), V(0, 0, s * 6 * e)), ha = c + lerp(20, 58, m) * deg;
    const head = add(sc, V(Math.cos(ha) * 19, Math.sin(ha) * 19, 0)), o = { pel, sc, lat, head };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const tab = V(20, 52, sg * 10), drive = sg === s, a = lv(tab, drive ? V(32, 47, sg * 5) : V(-20, 24, sg * 10), e);
      o[k] = { ankle: a, toe: add(a, V(-12, 6, 0)), kp: drive ? lv(V(0.4, 1, 0), V(1, 0.6, 0), e) : V(0.4, 1, 0), hand: add(add(head, mul(lat, sg * 12.5)), V(-3 - 0.8 * e, -1 + 2.5 * e, 0)), ep: add(mul(lat, sg), V(0.3 - 1.5 * e, 0.4 + 0.8 * e, 0)) };
    }
    return build(o);
  }
  function revCrunch(e, s, m) {
    const a = lerp(0, 24, e * (1 - 0.85 * m)) * deg, pel = V(112 - 52 * Math.cos(a), 9 + 52 * Math.sin(a), 0), b = (lerp(0, 45, e) + 22 * m * e) * deg;
    const td = V(Math.sin(b), Math.cos(b), 0), sd = V(-Math.cos(b), Math.sin(b), 0), o = { pel, sc: V(112, 9, 0), lat: V(0, 0, 1), head: V(131, 10, 0) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const hip = add(pel, V(0, 0, sg * D.hipW)), ank = add(add(hip, mul(td, D.thigh)), mul(sd, D.shank));
      o[k] = { ankle: ank, toe: add(ank, mul(norm(add(sd, mul(td, 0.9))), 13)), kp: td, hand: V(78, 2.5, sg * 24), ep: V(0, -0.2, sg) };
    }
    return build(o);
  }

  /* ── bouldering sessions: pushing and shoulder care to balance the pulling, forearm extensors, trunk tension. The supine
     core moves are built head toward +x like the other floor lifts, then laid along z (sideOn), so the straight-on
     "front" view sees them from the side and isoYaw -45 turns them back across the 45° view. ── */
  const sideOn = (P) => mapP(P, (v) => V(v.z, v.y, -v.x));
  /* standing dumbbell press: from the shoulders (palms forward, forearms upright, elbows a little forward) to straight
     arms over the head; the mistake arches the low back and leans back */
  function overheadPress(e, s, m) {
    const pel = V(8 * m * e, 91, 0), th = -18 * m * e, lat = V(0, 0, 1), sc = add(pel, mul(spine(th), D.torso));
    const side = (sg) => {
      const sh = add(sc, mul(lat, sg * D.shW)), a = V(0, 8, sg * 11);
      return { ankle: a, toe: add(a, V(16, -6.5, 0)), kp: V(1, 0, sg * 0.1), hand: add(sh, lv(V(8, 10, sg * 22), V(2, 52, sg * 6), e)), ep: V(0.2, -1, sg * 0.4) };
    };
    return build({ pel, sc, lat, head: headAt(sc, th), L: side(-1), R: side(1) });
  }
  /* prone Y raise: as the T raise, but the arms reach forward past the head in a Y, about 135° from the body */
  function proneY(e, s, m) {
    const pel = V(60, 10, 0), lat = V(0, 0, 1), sc = V(112, 11 + 9 * m * e, 0), o = { pel, sc, lat, head: add(sc, mul(norm(V(1, lerp(-0.04, 0.8, m * e), 0)), 19)) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const sh = add(sc, mul(lat, sg * D.shW));
      o[k] = { ...proneLegs(sg), hand: add(sh, V(37, lerp(-7, 9, e), sg * 37)), ep: V(0, 1, 0) };
    }
    return build(o);
  }
  /* reverse wrist curl: seated on a chair, leaning forward, both forearms along the thighs with the wrists just past the
     knees, a light dumbbell in each hand. The rig ends at the wrist (`hand`), so the hand is drawn with the dumbbell
     (wristDbs) from the wrist to `fist`, which tips from below the forearm (e 0) to above it (e 1). Laid along z like the
     supine core moves, so the "front" view is the side view. The mistake lifts the forearms off the thighs. */
  function wristCurl(e, s, m) {
    const pel = V(0, 52, 0), th = 45 - 16 * m * e, lat = V(0, 0, 1), sc = add(pel, mul(spine(th), D.torso)), a = lerp(-55, 50, e) * deg;
    const o = { pel, sc, lat, head: add(sc, mul(spine(th + 14), 19)) }, fists = {};
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const elbow = V(28 - 4 * m * e, 62 + 18 * m * e, sg * 11), hand = V(54 - 2 * m * e, 60.5 + 12 * m * e, sg * 11), u = norm(sub(hand, elbow)), w = norm(sub(V(0, 1, 0), mul(u, u.y)));
      o[k] = { ankle: V(44, 8, sg * 11), toe: V(60, 1.5, sg * 11), kp: V(1, 0.4, 0), elbow, hand };
      fists[k] = add(hand, mul(add(mul(u, Math.cos(a)), mul(w, Math.sin(a))), 10));
    }
    const P = build(o);
    P.L.fist = fists.L; P.R.fist = fists.R;
    return sideOn(P);
  }
  /* each hand with its dumbbell, the handle across the palm (along the hip line); on the hand nearer to the eye a dashed arc
     shows the path of the fist around the wrist */
  const wristDbs = (P) => ["L", "R"].flatMap((k) => { const h = P[k].hand, far = P[k === "L" ? "R" : "L"].hand, d = norm(sub(P[k].fist, h)), u = norm(sub(h, P[k].elbow)), w = norm(sub(V(0, 1, 0), mul(u, u.y)));
    const arc = [...Array(12)].map((_, i) => { const b = lerp(-55, 50, i / 11) * deg; return add(h, mul(add(mul(u, Math.cos(b)), mul(w, Math.sin(b))), 15)); });
    return [rod(h, P[k].fist, 5.8, SKIN), ...dumbbell(add(h, mul(d, 7)), sub(P.R.hip, P.L.hip), 6.5),
      { top: true, draw: (cam) => (cam.d(h) > cam.d(far) ? `<polyline points="${pts2(arc.map(cam.p))}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="2.5 3" opacity=".55"/>` : "") }]; });
  /* the chair seat under the pelvis, turned with the figure */
  function seat(P) {
    const fwd = norm(V(P.R.knee.x + P.L.knee.x - 2 * P.pel.x, 0, P.R.knee.z + P.L.knee.z - 2 * P.pel.z)), rt = V(-fwd.z, 0, fwd.x), base = V(P.pel.x, 0, P.pel.z);
    return [solid([0, 1, 2, 3, 4, 5, 6, 7].map((i) => add(add(add(base, mul(fwd, i & 4 ? 14 : -22)), mul(rt, i & 1 ? 22 : -22)), V(0, i & 2 ? 46 : 0, 0))), BOX_FACES, LAV, 0.5)];
  }
  /* hollow hold: low back pressed down, shoulders and straight legs just off the floor, arms by the ears. The mistake lets
     the legs sink and the low back come off the floor. */
  function hollow(e, s, m, t) {
    const a = (12 + 0.6 * Math.sin(t * Math.PI / 2)) * deg, b = lerp(16, 5, m) * deg, pel = V(60, 9 + 6 * m, 0), lat = V(0, 0, 1);
    const sc = V(60 + 52 * Math.cos(a), 9 + 52 * Math.sin(a), 0), o = { pel, sc, lat, head: add(sc, mul(V(Math.cos(a + 8 * deg), Math.sin(a + 8 * deg), 0), 19)) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const ank = add(pel, V(-85 * Math.cos(b), 85 * Math.sin(b), sg * 6)), c = 14 * deg, f = b - 14 * deg;
      o[k] = { ankle: ank, toe: add(ank, V(-12 * Math.cos(f), 12 * Math.sin(f), 0)), kp: V(0, 1, 0),
        hand: add(add(sc, mul(lat, sg * D.shW)), mul(norm(V(Math.cos(c), Math.sin(c), -sg * 0.16)), 53)), ep: V(0, -1, 0) };
    }
    return sideOn(build(o));
  }
  /* dead bug: arms up to the ceiling, hips and knees at 90°; one arm lowers past the head while the opposite leg
     straightens toward the floor, neither touching down. Lying face up with the head toward +x, the rig's R side (+z) is
     the body's left, so s > 0 moves the left arm and the right leg. The mistake arches the low back. */
  function deadBug(e, s, m) {
    const pel = V(60, 9 + 9 * m * e, 0), sc = V(112, 9, 0), lat = V(0, 0, 1), o = { pel, sc, lat, head: V(131, 11, 0) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const sh = add(sc, mul(lat, sg * D.shW)), c = lerp(0, 78, sg === s ? e : 0) * deg, k0 = ease(sg === -s ? e : 0);
      const ankle = add(lv(V(18, 53, 0), V(-25, 17, 0), k0), V(0, 6 * Math.sin(Math.PI * k0), sg * 9));
      o[k] = { hand: add(sh, V(53 * Math.sin(c), 53 * Math.cos(c), -sg * 2)), ep: V(0, 0, sg), ankle, toe: add(ankle, V(-3, 12, 0)), kp: V(0.3, 1, 0) };
    }
    return sideOn(build(o));
  }

  /* ── focused sessions: shoulder care, prone back work and side-lying hip work. Prone and supine bodies lie with the
     head toward +x like the other floor lifts; side-lying ones lie on their left side (right side up, front toward +z),
     as in extRot, and mirror for the other side. ── */
  const proneLegs = (sg) => ({ ankle: V(-26, 5, sg * 9), toe: V(-30, 1.5, sg * 9), kp: V(0, -1, 0) });
  /* prone cobra: glutes tight, the chest peels up off the mat while the arms lift back along the body, eyes on the floor */
  function proneCobra(e, s, m) {
    const a = lerp(0, 24, e) * deg, pel = V(60, 10, 0), lat = V(0, 0, 1), sc = add(pel, V(D.torso * Math.cos(a), D.torso * Math.sin(a), 0));
    const ha = a + lerp(-6, 34, m * e) * deg, o = { pel, sc, lat, head: add(sc, V(19 * Math.cos(ha), 19 * Math.sin(ha), 0)) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const sh = add(sc, mul(lat, sg * D.shW));
      o[k] = { ...proneLegs(sg), hand: add(sh, V(-50, lerp(-8, -14, e), sg * lerp(5, 11, e))), ep: V(0, 1, sg * 0.3) };
    }
    return build(o);
  }
  /* prone T raise: face down, arms straight out to the sides with the thumbs up, lifted by drawing the shoulder blades in */
  function proneT(e, s, m) {
    const pel = V(60, 10, 0), lat = V(0, 0, 1), sc = V(112, 11 + 9 * m * e, 0), o = { pel, sc, lat, head: add(sc, mul(norm(V(1, lerp(-0.04, 0.8, m * e), 0)), 19)) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const sh = add(sc, mul(lat, sg * D.shW));
      o[k] = { ...proneLegs(sg), hand: add(sh, V(lerp(2, -3, e), lerp(-7, 9, e), sg * 52)), ep: V(0, 1, 0) };
    }
    return build(o);
  }
  /* scaption: standing, the arms rise in the shoulder-blade plane (30° forward of straight out), thumbs up, stopping just
     below shoulder height; the mistake goes above it and leans back */
  function scaption(e, s, m) {
    const th = -7 * m * e, pel = V(0, 91, 0), lat = V(0, 0, 1), sc = add(pel, mul(spine(th), D.torso)), up = lerp(6, lerp(78, 118, m), e) * deg;
    const side = (sg) => {
      const sh = add(sc, mul(lat, sg * D.shW)), a = V(0, 8, sg * 10), dir = add(V(0, -Math.cos(up), 0), mul(V(0.5, 0, sg * 0.866), Math.sin(up)));
      return { ankle: a, toe: add(a, V(16, -6.5, 0)), kp: V(1, 0, sg * 0.1), hand: add(sh, mul(dir, 53)), ep: V(-0.4, -0.2, sg) };
    };
    return build({ pel, sc, lat, head: headAt(sc, th), L: side(-1), R: side(1) });
  }
  const scaptionDbs = (P) => [...dumbbell(P.L.hand, V(0.85, 0.2, -0.5), 6), ...dumbbell(P.R.hand, V(0.85, 0.2, 0.5), 6)];
  /* push-up plus. e 0…0.25 = the plus at the top (0 = shoulder blades fully apart, the chest a little higher), 0.25…1 = the
     ordinary push-up from the top to the bottom */
  function pushupPlus(e, s, m) {
    const plus = e < 0.25 ? 1 - e / 0.25 : 0, d = e < 0.25 ? 0 : (e - 0.25) / 0.75;
    const b = plankBase(lerp(50, 20, d), m * Math.max(0.35, d), 0), o = { pel: b.pel, sc: add(b.sc, V(-0.6 * plus, 3 * plus, 0)), lat: b.lat };
    for (const [k, sg] of [["L", -1], ["R", 1]]) o[k] = { ...feet(sg), hand: V(106, 1.5, sg * 22), ep: V(-1, 0.6, sg * 0.8) };
    return build(o);
  }
  /* McGill curl-up: on the back, one knee bent (side s) and the other leg straight, hands under the low back; head and
     shoulders lift a few centimetres as one piece. The mistake tucks the chin to the chest. */
  function curlUp(e, s, m) {
    const pel = V(60, 9, 0), lat = V(0, 0, 1), sc = V(110, 9 + 7 * e, 0), o = { pel, sc, lat, head: add(sc, mul(norm(V(1, 0.08 + 0.3 * e + 1.2 * m * e, 0)), 19)) };
    for (const [k, sg] of [["L", -1], ["R", 1]]) {
      const leg = sg === s ? supineLegs(sg) : { ankle: V(-25, 6, sg * 11), toe: V(-29, 15, sg * 11), kp: V(0, 1, 0) };
      o[k] = { ...leg, elbow: V(84, 4, sg * 27), hand: V(68, 3.5, sg * 11) };
    }
    return build(o);
  }
  /* side-lying base: on the left side, hips under the ribs, the bottom arm under the head, the top hand on the floor in front */
  function sideLying(o, s, roll = 0) {
    const r = roll * deg, lat = V(0, Math.cos(r), -Math.sin(r)), pel = V(0, 15, 0), sc = add(V(52, 20, 0), mul(lat, 2));
    const P = build({ pel, sc, lat, head: V(72, 17, 1), ...o,
      L: { hand: V(98, 5, 5), ep: V(0, 0.3, 1), ...o.L }, R: { hand: V(42, 3, 26), ep: V(0, 1, 0.2), ...o.R } });
    return s < 0 ? mirror(P) : P;
  }
  /* clamshell: hips bent 45°, knees 90°, feet stacked in line with the back; the top knee opens like a shell, the pelvis stays */
  function clamshell(e, s, m) {
    const kneeOut = V(-0.707, 0, 0.707), footBack = V(-0.707, 0, -0.707), kL = add(V(0, 6, 0), mul(kneeOut, 44)), aL = add(kL, mul(footBack, 42));
    return sideLying({
      L: { ankle: aL, toe: add(aL, V(-5, -1, 12)), kp: V(0, 0, 1) },
      R: { ankle: add(aL, V(0, 9, 0)), toe: add(aL, V(-5, 8, 12)), kp: lv(V(0, -0.35, 1), V(0, 1, 0.45), e) },
    }, s, 28 * m * e);
  }
  /* side-lying hip abduction: the bottom knee bent for balance, the top leg straight and slightly behind the body, toes
     forward, raised about 30°. The mistake swings it forward with the toes turned up. */
  function sideAbduction(e, s, m) {
    const a = lerp(-8, 32, e) * deg, dir = norm(V(-Math.cos(a), Math.sin(a), -0.12 + 0.6 * m * e)), aR = add(V(0, 24, 0), mul(dir, 85.5));
    return sideLying({
      L: { ankle: V(-62, 4, 30), toe: V(-64, 3, 43), kp: V(0, 0, 1) },
      R: { ankle: aR, toe: add(aR, V(-2, lerp(0, 11, m * e), lerp(14, 6, m * e))), kp: V(0, 0, 1) },
    }, s, 10 * m * e);
  }
  /* single-leg bridge: the planted leg (side s) drives the hips up while the free leg stays straight in line with the
     working thigh; the mistake lets the free side of the pelvis drop */
  function singleBridge(e, s, m) {
    const a = lerp(0, 25, e) * deg, sc = V(112, 9, 0), pel = V(112 - 52 * Math.cos(a), 9 + 52 * Math.sin(a), 0), r = 14 * m * e * deg, lat = norm(V(0, s * Math.sin(r), Math.cos(r)));
    const work = s > 0 ? "R" : "L", free = s > 0 ? "L" : "R", ws = s > 0 ? 1 : -1;
    const hipW = add(pel, mul(lat, ws * D.hipW)), hipF = add(pel, mul(lat, -ws * D.hipW)), leg = supineLegs(ws);
    const knee = ik(hipW, leg.ankle, D.thigh, D.shank, leg.kp).mid, dir = norm(sub(knee, hipW)), aF = add(hipF, mul(dir, 85.5));
    const o = { pel, sc, lat, head: V(131, 10, 0) };
    o[work] = { ...leg, hand: V(59, 2.5, ws * 24), ep: V(0, -0.2, ws) };
    o[free] = { ankle: aF, toe: add(aF, mul(norm(V(-dir.y, dir.x, 0)), 13)), kp: V(0, 1, 0), hand: V(59, 2.5, -ws * 24), ep: V(0, -0.2, -ws) };
    return build(o);
  }

  /* ── basketball support: landing, deceleration and cutting. Standing moves face +x like the lifts above; the
     Copenhagen plank lies across the room (head toward −z, front toward +x) so the front view sees the whole body line. ── */
  const WALL_L = { x0: -30, x1: 40, h: 150, z0: -54, z1: -48 };   /* a wall at the figure's left, for a steadying hand */
  const wallL = () => [box([WALL_L.x0, WALL_L.x1, 0, WALL_L.h, WALL_L.z0, WALL_L.z1])];
  /* single-leg calf raise: the working foot (side s) rises straight up, the free foot hooked behind; the left hand rests
     on the wall whichever leg works, so the wall stays behind the figure in the 45° view. The mistake rolls the ankle out. */
  function singleCalf(e, s, m) {
    const pel = V(lerp(0, 4, e), lerp(91, 100, e), s * 5), lat = V(0, 0, 1), sc = add(pel, mul(spine(2), D.torso)), roll = 6 * m * e;
    const st = { ankle: V(lerp(0, 5, e), lerp(8, 17, e), s * (9 + roll)), toe: V(16, 1.5, s * 9), kp: V(1, 0, s * (0.1 + roll / 8)) };
    const fr = { ankle: V(-20, 30 + 9 * e, -s * 4), toe: V(-23, 18 + 9 * e, -s * 4), kp: V(1, 0, 0) };
    const L = { hand: V(10, lerp(128, 134, e), WALL_L.z1 + 5), ep: V(-0.3, -1, -0.5) }, R = { hand: add(add(sc, mul(lat, D.shW)), V(3, -52, 3)), ep: V(-1, 0, 0.3) };
    return build({ pel, sc, lat, L: { ...(s > 0 ? fr : st), ...L }, R: { ...(s > 0 ? st : fr), ...R } });
  }
  const WALL_B = { x0: -56, x1: -48, h: 150, z0: -32, z1: 32 };   /* the wall behind the wall sit */
  /* wall sit: back flat on the wall, thighs about level, shins vertical, arms folded; the mistake lets the knees cave in */
  function wallSit(e, s, m, t) {
    const br = Math.sin(t * Math.PI / 2) * 0.6, pel = V(-38, 52, 0), lat = V(0, 0, 1), sc = add(pel, V(0, D.torso + br, 0));
    const side = (sg) => { const a = V(6, 8, sg * 13);
      return { ankle: a, toe: add(a, V(16, -6.5, sg * 3)), kp: V(1, 0, sg * lerp(0.15, -0.7, m)), hand: add(add(sc, mul(lat, -sg * 7)), sg > 0 ? V(18, -14, 0) : V(11.5, -13, 0)), ep: V(0.5, -1, sg * 0.7) }; }; /* one arm lies over the other */
    return build({ pel, sc, lat, L: side(-1), R: side(1) });
  }
  /* skater hop: from one leg, a sideways bound onto the other, landing on the mid-foot and sticking it with the trailing
     foot held behind. Side +1 bounds to the right (left foot to right foot); the next rep is its mirror. The mistake lets
     the landing knee cave in. dip 0….34, flight .34….66, land and stick .66…1 */
  const SKATE = 38;
  function skaterHop(e, s, m) {
    /* c knee bend, h flight height, w 0 over the left foot … 1 over the right; in the air the right foot reaches for the
       landing early (wR) while the left foot stays on its push a little longer (wL); a = arm swing */
    let c, h = 0, w = 0, wL = 0, wR = 0, a;
    if (e < 0.34) { const k = ease(e / 0.34); c = lerp(0.3, 0.8, k); a = -0.25 * k; }
    else if (e < 0.66) { const f = (e - 0.34) / 0.32; w = ease(f); wR = ease(Math.min(1, f * 1.6)); wL = ease(Math.max(0, f * 1.5 - 0.5));
      c = lerp(0.8, 0.3, f); h = 12 * Math.sin(Math.PI * f); a = lerp(-0.25, 1, w); }
    else { const g = (e - 0.66) / 0.34; w = wL = wR = a = 1; c = 0.3 + 0.42 * (g < 0.2 ? ease(g / 0.2) : g < 0.7 ? 1 : 1 - ease((g - 0.7) / 0.3)); }
    const th = 10 + 34 * c, lat = V(0, 0, 1), pel = V(-16 * c, 91 - 34 * c + h, lerp(-SKATE + 7, SKATE - 7, w)), sc = add(pel, mul(spine(th), D.torso));
    const stand = (z) => V(0, 8, z), trail = (z) => add(V(pel.x, pel.y, z), mul(norm(V(-1, -0.8, 0)), 82));  /* reaching back, off the floor */
    const knee = (sg) => V(1, 0, sg * lerp(0.25, -0.9, m * c)), back = V(1, -0.5, 0);
    const arm = (sg, t) => { const sh = add(sc, mul(lat, sg * D.shW)); return lv(add(sh, V(-24, -40, sg * 8)), add(sh, V(30, -26, -sg * 20)), t); };
    const aL = add(lv(stand(-SKATE), trail(SKATE - 8), wL), V(0, 4 * Math.sin(Math.PI * wL), 0)), aR = add(lv(trail(-SKATE + 8), stand(SKATE), wR), V(0, 12 * Math.sin(Math.PI * wR), 0));
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.5),
      L: { ankle: aL, toe: add(aL, lv(V(16, -6.5, 0), V(-4, -12, 0), wL)), kp: lv(knee(-1), back, wL), hand: arm(-1, a), ep: V(-0.5, 0, -1) },
      R: { ankle: aR, toe: add(aR, lv(V(-4, -12, 0), V(16, -6.5, 0), wR)), kp: lv(back, knee(1), wR), hand: arm(1, 1 - a), ep: V(-0.5, 0, 1) } });
    return s < 0 ? mirror(P) : P;
  }
  const skaterMarks = (P, s) => [mark(V(0, 0, -SKATE)), mark(V(0, 0, SKATE)), hopArrow(V(0, 0, -s * SKATE), V(0, 0, s * SKATE))];
  /* lateral lunge: a long step out to the side (s = the stepping leg), the hips sit back over that foot, the other leg
     straight, both heels down. The step and the sit run together so neither leg is asked to reach past its length. */
  function lateralLunge(e, s, m) {
    const p = ease(e), st = ease(Math.min(1, e / 0.6)), lat = V(0, 0, 1), th = lerp(4, 36, p);
    const pel = V(-18 * p, lerp(91, 64, p), 60 * p), sc = add(pel, mul(spine(th), D.torso)), fw = V(Math.cos(th * deg), -Math.sin(th * deg), 0);
    const hand = (sg) => add(add(add(sc, mul(fw, 15)), mul(spine(th), -13)), V(0, 0, sg * 4)), aR = V(0, 8 + 8 * Math.sin(Math.PI * st), lerp(11, 76, st));
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.6),
      R: { ankle: aR, toe: add(aR, V(16, -6.5, 3)), kp: V(1, 0, lerp(0.3, -1, m * p)), hand: hand(1), ep: V(0, -1, 0.7) },
      L: { ankle: V(0, 8, -11), toe: V(16, 1.5, -12), kp: V(1, 0, -0.1), hand: hand(-1), ep: V(0, -1, -0.7) } });
    return s < 0 ? mirror(P) : P;
  }
  /* Copenhagen plank, short lever: on the left side, the left elbow under the shoulder, the top (right) knee and shin on
     a chair seat; the top leg presses down so head, hips and knee make one line while the bottom leg hangs free under the
     seat. Side −1 is the mirror (right side down, the chair at −z). The mistake lets the hips sag. */
  const COPEN = { x0: -22, x1: 14, h: 46, z0: 24, z1: 64 };
  function copenhagen(e, s, m, t) {
    const br = Math.sin(t * Math.PI / 2) * 0.6, ax = norm(V(0, 0.07, -1)), lat = V(0, -ax.z, ax.y), K = V(0, 53, 32);
    const base = add(add(K, mul(ax, D.thigh)), mul(lat, -D.hipW)), sc = add(base, mul(ax, D.torso)), pel = add(base, V(0, br * 0.5 - 12 * m, 0));
    const shL = add(sc, mul(lat, -D.shW)), hipL = add(pel, mul(lat, -D.hipW)), aR = add(K, V(0, -1, D.shank));
    const P = build({ pel, sc, lat, head: add(sc, mul(ax, 19)),
      L: { ankle: V(6, 12, 56), toe: V(17, 9, 59), kp: V(1, 0.2, 0), elbow: V(shL.x + 2, 3, shL.z), hand: V(shL.x + 25, 3, shL.z - 3) },
      R: { ankle: aR, toe: add(aR, V(12, 0, 4)), kp: V(1, 0, 0), hand: add(add(hipL, mul(lat, 2 * D.hipW + 5)), V(8, 0, -6)), ep: V(0.3, 1, 0) } });
    return s < 0 ? mirror(P) : P;
  }
  /* a chair: four legs and the seat */
  function copenChair(s) {
    const { x0, x1, h } = COPEN, z0 = s > 0 ? COPEN.z0 : -COPEN.z1, z1 = s > 0 ? COPEN.z1 : -COPEN.z0;
    const leg = (x, z) => box([x - 2, x + 2, 0, h - 4, z - 2, z + 2], LAV, 0.8);
    return [leg(x0 + 3, z0 + 3), leg(x0 + 3, z1 - 3), leg(x1 - 3, z0 + 3), leg(x1 - 3, z1 - 3), box([x0, x1, h - 4, h, z0, z1])];
  }
  const copenPts = (P, s) => boxPts(COPEN.x0, COPEN.x1, 0, COPEN.h, s > 0 ? COPEN.z0 : -COPEN.z1, s > 0 ? COPEN.z1 : -COPEN.z0);
  /* single-leg RDL: the standing knee (side s) stays soft, the trunk folds forward and the free leg rises behind in one
     line with it, hips square; the dumbbell hangs from the free side's hand. Mistakes (mk): 0 the hip opens to the side,
     1 the back rounds (drawn with a straight trunk, as on the barbell lifts: the shoulders come down and in towards the
     hips, and the head drops), 2 the standing knee bends into a squat: the hips sink, the trunk stays up and the free
     leg hangs behind */
  function singleRdl(e, s, m, t, rp, mk = 0) {
    const open = mk === 0 ? m * e : 0, round = mk === 1 ? m * e : 0, sq = mk === 2 ? m * e : 0;
    const th = lerp(4, 76, e) - 28 * sq, r = 30 * open * deg, lat = norm(V(0, -Math.sin(r), Math.cos(r))), out = norm(add(mul(spine(th), -1), V(0, 0, -0.6 * open)));
    const pel = V(-16 * e + 4 * sq, 91 - 5 * e - 24 * sq, 3), sc = add(pel, mul(spine(th + 26 * round), D.torso * (1 - 0.15 * round)));
    const hipL = add(pel, mul(lat, -D.hipW)), aL = lv(add(hipL, mul(out, lerp(83, 85.5, e))), add(hipL, V(-52, -36, 0)), sq);
    const hand = (sg) => add(add(sc, mul(lat, sg * D.shW)), V(lerp(2, -6, e), -51.5, sg * (7 * sq - 2)));
    const P = build({ pel, sc, lat, head: headAt(sc, th - 14 * e + 60 * round),
      R: { ankle: V(0, 8, 10), toe: V(16, 1.5, 10), kp: V(1, 0, 0.1), hand: hand(1), ep: V(-1, 0, 0.2) },
      L: { ankle: aL, toe: add(aL, mul(norm(V(Math.cos(th * deg), -Math.sin(th * deg), -1.3 * open)), 13)), kp: V(0, -1, 0), hand: hand(-1), ep: V(-1, 0, -0.2) } });
    return s < 0 ? mirror(P) : P;
  }

  /* ── exercise library: everything about a movement except the dose. The dose (sets, reps, tempo) comes from strength/strength.toml via build.py.
     order "con" = the rep starts with the lifting (concentric) phase, "ecc" = it starts by lowering. Cues follow knowledge/app/10-exercise-cues.md. ── */
  const LIB = {
    bird_dog: { name: "鸟狗式", pose: birdDog, order: "con", labels: { con: "抬起", hold: "停", ecc: "放回" }, alt: true, altLab: ["右手左腿", "左手右腿"],
      muscles: ["臀大肌", "腹斜肌", "竖脊肌", "肩部"],
      cue: "脊柱中立、下巴微收，对侧手脚只抬到与身体齐平，停 2 秒，骨盆不转、腰不塌。",
      src: "依据：Doyle 第 9 章 p.146–151；臀大肌肌电 [R11][R12]（只读到摘要）",
      views: ["iso", "behind"],
      hot: (P, s) => [{ on: s > 0 ? "L.leg" : "R.leg", dot: (s > 0 ? P.L : P.R).hip, r: 7 }, { on: "torso", seg: [P.pel, P.sc], w: 7, a: 0.55 }],
      notes: (P, k, s) => {
        const mv = s > 0 ? P.L : P.R;
        if (k === "con") return [["iso", mv.hip, [-30, -30], "臀部发力", ORG], ["behind", P.pel, [44, -40], "骨盆保持水平", LIME]];
        if (k === "hold") return [["iso", mid(mv.knee, mv.ankle), [10, -34], "只抬到与身体齐平", LIME], ["behind", P.pel, [44, -40], "骨盆不转", LIME]];
        return [["iso", mid(P.pel, P.sc), [8, -40], "腰不塌，慢慢放回", LIME], ["behind", P.pel, [44, -40], "骨盆保持水平", LIME]];
      },
      mistake: { view: "behind", at: (W, s) => (s > 0 ? W.L : W.R).hip, off: [-40, -46], text: "✕ 骨盆翻转" } },
    plank: { name: "平板支撑", pose: plank, perch: true, muscles: ["腹直肌", "腹斜肌", "竖脊肌", "臀肌"],
      cue: "手肘在肩正下方，绷紧核心（不是吸肚子）、夹紧臀部，下巴微收，头到脚跟一直线，能正常呼吸说话。",
      src: "依据：Doyle 第 9 章 p.146–149；腹肌与竖脊肌肌电 [R16]",
      views: ["iso"],
      hot: (P) => [{ on: "torso", seg: [P.pel, P.sc], w: 7, a: 0.75 }, { on: "torso", dot: P.pel, r: 7 }],
      cycle: (P) => [["iso", P.R.elbow, [-34, -40], "肘在肩正下方", LIME], ["iso", mid(P.pel, P.sc, 0.45), [-8, -42], "绷紧核心，不吸肚子", ORG],
        ["iso", P.pel, [-28, -40], "夹紧臀部", ORG], ["iso", P.head, [6, -34], "下巴微收", LIME], ["iso", P.R.knee, [-14, -44], "头到脚跟一直线", LIME]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-30, -42], text: "✕ 塌腰" } },
    side_plank: { name: "侧平板", pose: sidePlank, perSide: ["左手撑", "右手撑"], muscles: ["臀中肌", "腹外斜肌", "腰方肌"],
      cue: "手肘在肩正下方，绷紧核心，髋部上下叠起、不前后翻，身体成直线不塌髋；觉得轻松可以抬起上侧腿。",
      src: "依据：Doyle 第 9 章 p.149–150；臀中肌与腹外斜肌肌电 [R14][R12]",
      views: ["iso"],
      hot: (P) => [{ on: "torso", seg: [mid(P.L.hip, P.pel, 0.3), mid(P.L.sh, P.sc, 0.3)], w: 6, a: 0.8 }, { on: "L.leg", dot: P.L.hip, r: 6.5 }],
      cycle: (P) => [["iso", P.L.elbow, [-30, -34], "肘在肩正下方", LIME], ["iso", P.pel, [-20, -44], "髋别往下掉", LIME],
        ["iso", mid(P.L.hip, P.L.sh), [10, -52], "下侧腰腹发力", ORG], ["iso", P.R.hip, [-46, -30], "两髋上下叠起", LIME]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-26, -40], text: "✕ 塌髋" } },
    supine_bridge: { name: "臀桥", pose: bridge, order: "con", labels: { con: "顶髋", hold: "停", ecc: "下放" }, muscles: ["臀大肌", "腘绳肌", "核心"],
      cue: "双脚与肩同宽，先绷紧核心、夹臀再顶髋，顶到膝-髋-肩一直线，不过度挺腰；每次下放轻触地面。觉得轻松就改单腿。",
      src: "依据：Doyle 第 9 章 p.150–151；臀肌选择 [R11][R12]（只读到摘要）",
      views: ["iso"],
      hot: (P) => [{ on: "R.leg", dot: P.R.hip, r: 7.5 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5, a: 0.6 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.hip, [-24, -40], "夹臀，顶髋", ORG]]
        : k === "hold" ? [["iso", mid(P.R.hip, P.sc), [22, -36], "膝-髋-肩一直线", LIME]] : [["iso", P.R.hip, [-24, -40], "慢放，轻触地", LIME]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-30, -38], text: "✕ 挺腰顶过头" } },
    pushup: { name: "俯卧撑", pose: pushup, perch: true, order: "ecc", labels: { ecc: "下放", hold: "停", con: "推起" }, muscles: ["胸大肌", "肱三头肌", "三角肌前束", "前锯肌"],
      cue: "手放在最低点时前臂竖直的位置，身体保持平板一线，下放到底再推起。做不满就把手撑在床沿或桌边。",
      src: "依据：Doyle 第 8 章 p.131–132；胸大肌、三头、前锯肌肌电 [R18]",
      views: ["iso"],
      hot: (P) => [{ on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.8 }, { on: "torso", dot: mid(P.pel, P.sc, 0.86), r: 7 }],
      notes: (P, k) => k === "ecc" ? [["iso", mid(P.R.elbow, P.R.hand), [-34, -38], "前臂竖直", LIME]]
        : k === "hold" ? [["iso", P.pel, [-20, -40], "身体一条线", LIME]] : [["iso", P.R.sh, [-30, -44], "胸和三头发力", ORG]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-30, -40], text: "✕ 塌腰" } },
    single_leg_touchdown: { name: "单腿蹲触地", pose: touchdown, perSide: ["右腿", "左腿"], unit: "条腿", order: "ecc", labels: { ecc: "下蹲伸手", hold: "停", con: "站起" },
      muscles: ["臀大肌", "臀中肌", "腘绳肌", "股四头肌"],
      cue: "单腿站，屈髋前倾，手伸向对侧脚的大脚趾，脊柱中立，支撑腿膝盖对准脚尖；悬空脚回到支撑脚旁。",
      src: "依据：Doyle 第 7 章 p.114、p.120–121；单腿动作的臀大肌肌电 [R13]（只读到摘要）",
      views: ["iso", "front"],
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, dot: st.hip, r: 7.5 }, { on: key, seg: [st.knee, st.hip], w: 5.5, a: 0.7 }]; },
      notes: (P, k, s) => {
        const st = s > 0 ? P.R : P.L, rh = s > 0 ? P.L.hand : P.R.hand;
        const front = ["front", st.knee, [s > 0 ? -34 : 34, -30], "膝对脚尖", LIME];
        if (k === "ecc") return [["iso", rh, [-70, -62], "伸向对侧大脚趾", LIME], front];
        if (k === "hold") return [["iso", mid(P.pel, P.sc), [-10, -58], "脊柱中立", LIME], front];
        return [["iso", st.hip, [-34, -30], "臀腿发力站起", ORG], front];
      },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 膝盖内扣" } },

    /* ── legs ── */
    goblet_squat: { name: "高脚杯深蹲", pose: squat, order: "ecc", labels: { ecc: "下蹲", hold: "停", con: "站起" }, db: true,
      muscles: ["股四头肌", "臀大肌", "内收肌", "核心"],
      cue: "哑铃竖着抱在胸前，下蹲到膝盖约 80°（大腿接近水平），膝盖对第二脚趾，背不弓、胸不塌，脚跟踩实。",
      src: "依据：Doyle 第 7 章 p.113–115；屈膝角度与膝关节负荷 [R26]（只读到摘要）",
      views: ["iso", "front"], fore: gobletDb,
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.75 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.75 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.R.ankle, [-36, -26], "脚跟踩实", LIME], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]]
        : k === "hold" ? [["iso", P.R.knee, [30, -40], "大腿接近水平", LIME], ["front", P.L.knee, [34, -28], "膝盖别内扣", LIME]]
        : [["iso", P.R.hip, [-36, -34], "臀腿发力站起", ORG], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]],
      mistakes: [{ view: "front", at: (W) => W.R.knee, off: [-38, -26], text: "✕ 膝盖内扣" },
        { view: "iso", at: (W) => W.R.ankle, off: [-40, -30], text: "✕ 脚跟离地", e: 1 }] },
    rdl: { name: "罗马尼亚硬拉", pose: rdl, order: "ecc", labels: { ecc: "屈髋下放", hold: "停", con: "伸髋起身" }, db: true,
      muscles: ["腘绳肌", "臀大肌", "竖脊肌"],
      cue: "膝盖微屈，臀部向后推、上身折叠，背始终平直不弓，抬头，哑铃贴着腿走；起身时臀腿发力，站直但不后仰。",
      src: "依据：Doyle 第 7 章 p.116–118；硬拉与 RDL 的肌电对比 [R07][R08]",
      views: ["iso"], fore: (P) => handDbs(P),
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5.5, a: 0.85 }, { on: "R.leg", dot: P.R.hip, r: 7.5 }, { on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.6)], w: 6, a: 0.45 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.pel, [-38, -30], "臀部向后推", LIME]]
        : k === "hold" ? [["iso", mid(P.pel, P.sc), [6, -42], "背平，别弓", LIME]] : [["iso", mid(P.R.knee, P.R.hip), [-44, -10], "腘绳肌和臀发力", ORG]],
      mistake: { view: "iso", at: (W) => W.R.knee, off: [-40, -20], text: "✕ 蹲下去了" } },
    step_up: { name: "登阶", pose: stepUp, perSide: ["右腿在上", "左腿在上"], unit: "条腿", order: "con", labels: { con: "踩上去", hold: "停", ecc: "慢慢下" },
      muscles: ["股四头肌", "臀大肌", "腘绳肌"],
      cue: "台阶高度让膝盖约成 90°；只用上面那只脚的脚跟发力站起，后脚不蹬地；上身直立，下来时慢慢放。膝盖疼就跳过这个动作。",
      src: "依据：Doyle 第 7 章 p.121–122；侧向登阶的肌电 [R09][R12]",
      views: ["iso", "front"], props: stepBox, fitPts: () => boxPts(STEP.x0, STEP.x1, 0, STEP.h, -24, 24),
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.knee, st.hip], w: 6, a: 0.8 }, { on: key, dot: st.hip, r: 7 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, fr = ["front", st.knee, [s > 0 ? -36 : 36, -30], "膝对脚尖", LIME];
        return k === "con" ? [["iso", st.ankle, [-40, -46], "脚跟发力", ORG], fr] : k === "hold" ? [["iso", P.sc, [-30, -30], "上身直立", LIME], fr] : [["iso", (s > 0 ? P.L : P.R).ankle, [-30, -30], "慢慢放，别砸地", LIME], fr]; },
      mistakes: [{ view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 膝盖内扣" },
        { view: "iso", at: (W) => W.sc, off: [46, -22], text: "✕ 上身前趴", e: 0.2 },
        { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).ankle, off: [44, 36], text: "✕ 前脚跟离地", e: 0.3 }] },
    rear_foot_split_squat: { name: "后脚抬高分腿蹲", pose: splitSquat, perSide: ["右腿在前", "左腿在前"], unit: "条腿", order: "ecc", labels: { ecc: "下蹲", hold: "停", con: "站起" },
      muscles: ["股四头肌", "臀大肌", "臀中肌", "腘绳肌"],
      cue: "后脚脚背搭在凳上，上身直立、收紧腹部，前膝蹲到约 80°、不远超脚尖，前膝对脚尖；用前腿站起，别蹬后脚。",
      src: "依据：Doyle 第 7 章 p.120；单腿动作肌电对比 [R10]（只读到摘要）[R09]",
      views: ["iso", "front"], props: benchBox, fitPts: () => boxPts(BENCH.x0, BENCH.x1, 0, BENCH.h, -20, 20),
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.knee, st.hip], w: 6, a: 0.8 }, { on: key, dot: st.hip, r: 7 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, fr = ["front", st.knee, [s > 0 ? -36 : 36, -30], "膝对脚尖", LIME];
        return k === "ecc" ? [["iso", P.sc, [24, -30], "上身直立", LIME], fr] : k === "hold" ? [["iso", st.knee, [30, -36], "前膝约 80°", LIME], fr] : [["iso", st.hip, [30, -40], "前腿发力站起", ORG], fr]; },
      mistakes: [{ view: "iso", at: (W) => W.sc, off: [30, -24], text: "✕ 上身前趴" },
        { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [48, -36], text: "✕ 前膝内扣", e: 1 },
        { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).ankle, off: [-52, 20], text: "✕ 前脚跟离地", e: 1 }] },
    calf_raise: { name: "提踵", pose: calfRaise, order: "con", labels: { con: "踮起", hold: "停", ecc: "慢放" }, muscles: ["腓肠肌", "比目鱼肌"],
      cue: "最好站在台阶边缘，全幅度踮到最高、顶端停住，再慢慢放下；膝盖基本伸直，别弹。扶墙保持平衡没问题。",
      src: "依据：Doyle 第 7 章 p.124–125；提踵肌电 [R23]",
      views: ["iso"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.9 }, { on: "L.leg", seg: [P.L.ankle, P.L.knee], w: 5, a: 0.9 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.ankle, [-40, -30], "小腿发力踮到顶", ORG]] : k === "hold" ? [["iso", P.R.ankle, [-40, -30], "顶端停住", LIME]] : [["iso", P.R.knee, [-40, -30], "膝盖伸直，慢放", LIME]],
      mistake: { view: "iso", at: (W) => W.R.knee, off: [-40, -26], text: "✕ 屈膝借力" } },
    hamstring_curl: { name: "滑盘腘绳肌屈腿", pose: hamCurl, order: "ecc", labels: { ecc: "脚跟滑出", hold: "停", con: "收回" },
      muscles: ["腘绳肌", "臀大肌", "核心"],
      cue: "仰卧，脚跟踩毛巾或滑盘，先夹臀把髋顶起；保持髋部不掉，脚跟慢慢滑出再收回，脚尖朝上。",
      src: "依据：Doyle 第 7 章 p.123–124；腘绳肌募集 [R22]",
      views: ["iso"], props: sliders,
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5.5, a: 0.85 }, { on: "R.leg", dot: P.R.hip, r: 6.5 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.R.ankle, [10, -40], "慢慢滑出", LIME]] : k === "hold" ? [["iso", P.pel, [-10, -44], "髋别往下掉", LIME]] : [["iso", P.R.knee, [10, -40], "腘绳肌收回", ORG]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-10, -40], text: "✕ 臀部掉下去" } },

    /* ── upper body ── */
    db_row: { name: "单臂哑铃划船", pose: dbRow, perSide: ["右手划", "左手划"], unit: "侧", order: "con", labels: { con: "拉起", hold: "停", ecc: "放下" }, db: true,
      muscles: ["背阔肌", "菱形肌", "三角肌后束", "肱二头肌"],
      cue: "一只手撑在椅子上、前后脚站，背平、核心收紧，手腕在肘下方；把肘拉到躯干旁边，肩胛往后下收，躯干不扭、不甩重量，再慢慢放下。",
      src: "依据：Doyle 第 8 章 p.136–137",
      views: ["iso", "behind"], props: (P, s) => chairBox(s), fitPts: (P, s) => boxPts(CHAIR.x0, CHAIR.x1, 0, CHAIR.h, s > 0 ? -34 : 2, s > 0 ? -2 : 34),
      fore: (P, s) => dumbbell((s > 0 ? P.R : P.L).hand, V(1, 0, 0)),
      hot: (P, s) => { const a = s > 0 ? P.R : P.L, key = s > 0 ? "R.arm" : "L.arm"; return [{ on: key, seg: [a.sh, a.elbow], w: 4.5, a: 0.85 }, { on: "torso", dot: mid(a.sh, P.pel, 0.3), r: 7 }]; },
      notes: (P, k, s) => { const a = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", a.elbow, [-20, -40], "肘拉向髋", ORG], ["behind", P.sc, [40, -40], "躯干不扭", LIME]]
          : k === "hold" ? [["iso", a.sh, [26, -40], "肩胛往后下收", LIME], ["behind", P.sc, [40, -40], "躯干不扭", LIME]] : [["iso", mid(P.pel, P.sc), [-10, -44], "背平，慢慢放", LIME], ["behind", P.pel, [40, -40], "髋保持水平", LIME]]; },
      mistake: { view: "behind", at: (W, s) => (s > 0 ? W.R : W.L).sh, off: [40, -30], text: "✕ 躯干扭转" } },
    db_press: { name: "单臂地板卧推", pose: floorPress, perSide: ["右手推", "左手推"], unit: "侧", order: "ecc", labels: { ecc: "下放", hold: "停", con: "推起" }, db: true,
      muscles: ["胸大肌", "肱三头肌", "三角肌前束", "核心"],
      cue: "仰卧屈膝，手腕在肘正上方；下放到上臂轻碰地面（地板就是限位），肘约 45° 不外张，不在地上弹；推起时绷紧核心、夹臀，身体别往推的一侧转。",
      src: "依据：Doyle 第 8 章 p.133–134（Doyle 写的是肘向外，45° 是课表的写法）",
      views: ["iso"], fore: (P, s) => dumbbell((s > 0 ? P.R : P.L).hand, V(0.5, 0, s)),
      hot: (P, s) => { const a = s > 0 ? P.R : P.L, key = s > 0 ? "R.arm" : "L.arm"; return [{ on: key, seg: [a.sh, a.elbow], w: 4.5, a: 0.85 }, { on: "torso", dot: mid(P.pel, P.sc, 0.82), r: 7 }]; },
      notes: (P, k, s) => { const a = s > 0 ? P.R : P.L;
        return k === "ecc" ? [["iso", a.elbow, [-30, -40], "肘约 45°", LIME]] : k === "hold" ? [["iso", a.elbow, [-30, -40], "上臂轻碰地，别弹", LIME]] : [["iso", a.hand, [-40, -24], "胸和三头推起", ORG]]; },
      mistake: { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).elbow, off: [-40, -36], text: "✕ 肘外张成 90°" } },
    external_rotation: { name: "侧卧肩外旋", pose: extRot, isoYaw: 45, perSide: ["右臂", "左臂"], unit: "侧", order: "con", labels: { con: "向外转", hold: "停", ecc: "慢放" }, db: true,
      muscles: ["冈下肌", "小圆肌", "三角肌后束", "斜方肌中束"],
      cue: "侧躺，上面那只手肘弯 90° 贴在身侧（腋下可夹条毛巾），前臂向上转开，身体不转；用很轻的哑铃，慢慢放回。",
      src: "依据：Doyle 第 8 章 p.129–130、第 11 章 p.188；外旋动作肌电 [R19][R20]（R20 只读到摘要）",
      views: ["iso", "behind"], fore: (P, s) => dumbbell((s > 0 ? P.R : P.L).hand, norm(sub(P.sc, P.pel)), 6),
      hot: (P, s) => { const a = s > 0 ? P.R : P.L, key = s > 0 ? "R.arm" : "L.arm"; return [{ on: key, dot: a.sh, r: 6.5 }]; },
      notes: (P, k, s) => { const a = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", a.sh, [-10, -40], "肩袖发力", ORG], ["behind", a.elbow, [40, -26], "肘贴身侧", LIME]]
          : k === "hold" ? [["iso", a.elbow, [-34, -36], "肘不离开身体", LIME], ["behind", a.hand, [36, -20], "身体不转", LIME]] : [["iso", a.hand, [30, -30], "慢慢放回", LIME], ["behind", a.elbow, [40, -26], "肘贴身侧", LIME]]; },
      mistake: { view: "behind", at: (W, s) => (s > 0 ? W.R : W.L).elbow, off: [40, -30], text: "✕ 肘离开身体" } },

    /* ── trunk ── */
    wood_chop: { name: "斜向劈砍", pose: woodChop, perSide: ["右上→左下", "左上→右下"], unit: "侧", order: "con", labels: { con: "劈下", hold: "停", ecc: "回到高处" }, db: true,
      muscles: ["腹斜肌", "腹直肌", "臀大肌", "肩部"],
      cue: "双手握一只哑铃，从一侧肩上方斜向劈到对侧膝外，躯干带动旋转、髋膝跟着蹲，不是只甩手臂；回去时控制住，别借惯性。",
      src: "依据：Doyle 第 6 章 p.104–105、第 9 章 p.146、第 11 章 p.188（由高到低和脚跟转是课表写法）",
      views: ["front", "iso"], fore: chopDb,
      hot: (P) => [{ on: "torso", seg: [P.pel, P.sc], w: 7, a: 0.7 }, { on: "torso", dot: mid(P.pel, P.sc, 0.35), r: 7 }],
      notes: (P, k) => k === "con" ? [["front", mid(P.pel, P.sc), [44, -30], "躯干带动转", ORG]] : k === "hold" ? [["front", P.L.knee, [-40, -20], "膝对脚尖", LIME]] : [["front", mid(P.L.hand, P.R.hand), [40, -20], "控制着回去", LIME]],
      mistake: { view: "front", at: (W) => mid(W.L.hand, W.R.hand), off: [40, -26], text: "✕ 只甩手臂" } },
    bicycle_crunch: { name: "单车卷腹", pose: bicycle, order: "con", labels: { con: "转体", hold: "停", ecc: "回中" }, alt: true, altLab: ["左肘向右膝", "右肘向左膝"], tempo: "1/0/1",
      muscles: ["腹斜肌", "腹直肌", "髂腰肌"],
      cue: "仰卧，指尖轻贴耳朵，不用手拉脖子；躯干转向对侧膝盖，另一条腿伸出，核心一直收紧，下背不离地，别憋气。",
      src: "依据：Doyle 第 9 章 p.152、p.154，第 11 章 p.190–192",
      views: ["iso"],
      hot: (P) => [{ on: "torso", seg: [P.pel, P.sc], w: 7, a: 0.75 }, { on: "torso", dot: mid(P.pel, P.sc, 0.4), r: 6.5 }],
      notes: (P, k) => k === "con" ? [["iso", mid(P.pel, P.sc, 0.5), [-10, -50], "腹斜肌转体", ORG]] : [["iso", P.pel, [-30, -40], "下背贴地", LIME]],
      mistake: { view: "iso", at: (W) => W.head, off: [20, -34], text: "✕ 手拉脖子" } },
    reverse_crunch: { name: "反向卷腹", pose: revCrunch, order: "con", labels: { con: "卷起骨盆", hold: "停", ecc: "慢放" }, tempo: "2/1/1",
      muscles: ["腹直肌（下部）", "腹内斜肌", "髂腰肌"],
      cue: "仰卧，膝盖弯 90°、大腿竖直；用下腹把骨盆向肋骨卷起，膝盖靠向胸口，顶端停一下，再匀速放回；不甩腿，正常呼吸。",
      src: "依据：Doyle 第 9 章 p.154；斜板反向卷腹肌电 [R17]（只读到摘要）",
      views: ["iso"],
      hot: (P) => [{ on: "torso", dot: P.pel, r: 7.5 }, { on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.5)], w: 6.5, a: 0.75 }],
      notes: (P, k) => k === "con" ? [["iso", P.pel, [-30, -40], "下腹卷起骨盆", ORG]] : k === "hold" ? [["iso", P.L.knee, [-30, -30], "膝盖靠向胸口", LIME]] : [["iso", P.pel, [-30, -40], "匀速放回", LIME]],
      mistake: { view: "iso", at: (W) => W.L.ankle, off: [-36, -24], text: "✕ 甩腿，骨盆没卷" } },
    mountain_climber: { name: "登山者", pose: climber, order: "con", labels: { con: "收膝", hold: "停", ecc: "蹬回" }, alt: true, altLab: ["右膝", "左膝"],
      muscles: ["腹直肌", "腹斜肌", "髂腰肌", "肩部"],
      cue: "俯卧撑顶端姿势，手在肩下、核心收紧；一侧膝盖向胸口收，再蹬回，左右交替；髋部保持水平，快但可控。",
      src: "依据：Doyle 第 9 章 p.152、第 11 章 p.192",
      views: ["iso"],
      hot: (P, s) => [{ on: "torso", seg: [P.pel, P.sc], w: 7, a: 0.7 }, { on: s > 0 ? "R.leg" : "L.leg", dot: (s > 0 ? P.R : P.L).hip, r: 6.5 }],
      notes: (P, k) => k === "con" ? [["iso", mid(P.pel, P.sc, 0.4), [-10, -46], "核心收紧", ORG]] : [["iso", P.pel, [-30, -40], "髋部保持水平", LIME]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-30, -40], text: "✕ 屁股撅高" } },
    plank_row: { name: "平板哑铃划船", pose: plankRow, order: "con", labels: { con: "划起", hold: "停", ecc: "放下" }, alt: true, repsMul: 2, altLab: ["右手划", "左手划"], db: true,
      muscles: ["背阔肌", "菱形肌", "腹斜肌", "臀肌"],
      cue: "双手撑在哑铃上成高位平板，两脚分开站宽；一只手把哑铃划到肋旁，髋不晃、躯干不扭，肩不耸，慢慢放回再换手。",
      src: "依据：Doyle 第 8 章 p.136；平板肌电 [R16]",
      views: ["iso", "behind"], fore: (P) => handDbs(P, V(1, 0, 0)),
      hot: (P, s) => { const a = s > 0 ? P.R : P.L, key = s > 0 ? "R.arm" : "L.arm"; return [{ on: key, seg: [a.sh, a.elbow], w: 4.5, a: 0.85 }, { on: "torso", seg: [P.pel, P.sc], w: 7, a: 0.5 }]; },
      notes: (P, k, s) => { const a = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", a.elbow, [-20, -40], "划到肋旁", ORG], ["behind", P.pel, [40, -40], "髋不晃", LIME]] : [["iso", P.pel, [-30, -40], "身体一条线", LIME], ["behind", P.pel, [40, -40], "躯干不扭", LIME]]; },
      mistake: { view: "behind", at: (W) => W.pel, off: [40, -36], text: "✕ 髋部翻转" } },

    /* ── power: explosive phases are fixed, the toml only says "explosive" ── */
    squat_jump: { name: "深蹲跳", pose: squatJump, phases: [["ecc", "下蹲", 0.9, 0, 0.34], ["con", "向上爆发", 0.45, 0.34, 0.66], ["hold", "轻落地", 1.15, 0.66, 1]],
      muscles: ["股四头肌", "臀大肌", "小腿"],
      cue: "双手放在肩前，下蹲到膝盖约 90°，向上爆发、手臂举过头；落地先脚掌再脚跟，踝膝髋一起弯曲缓冲，膝盖不左右晃。",
      src: "依据：Doyle 第 10 章 p.171–173、p.177–179（先练够 8 周力量再做跳跃）",
      views: ["iso", "front"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.R.knee, [30, -36], "蹲到约 90°", LIME], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]]
        : k === "con" ? [["iso", P.R.hip, [-36, -30], "臀腿爆发", ORG], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]] : [["iso", P.R.ankle, [-36, -26], "脚掌先落，屈膝缓冲", LIME], ["front", P.L.knee, [34, -28], "膝盖别内扣", LIME]],
      mistake: { view: "front", at: (W) => W.R.knee, off: [-38, -26], text: "✕ 落地膝内扣" } },
    split_jump: { name: "分腿跳", pose: splitJump, alt: true, altLab: ["右腿在前起跳", "左腿在前起跳"], phases: [["ecc", "下沉", 0.7, 0, 0.35], ["con", "跳起换腿", 0.5, 0.35, 0.65], ["hold", "轻落地", 1.0, 0.65, 1]],
      muscles: ["股四头肌", "臀大肌", "髂腰肌"],
      cue: "弓步站，前膝约 90°，双手叉腰；向上爆发、空中换腿，落地先脚掌中部再脚跟，回到弓步；前膝不内扣，后膝别砸地。",
      src: "依据：Doyle 第 10 章 p.171、p.178（空中换腿是课表写法，Doyle 的版本落回原位）",
      views: ["iso"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.75 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.75 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.sc, [30, -30], "上身直立", LIME]] : k === "con" ? [["iso", P.pel, [-36, -36], "向上爆发换腿", ORG]] : [["iso", P.pel, [-36, -36], "轻落地，后膝别砸", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [30, -24], text: "✕ 上身前趴" } },
    multiplanar_hop: { name: "多方向跳", pose: multiHop, props: hopMarks, dirs: ["向前", "向后", "向右", "向左"], phases: [["ecc", "蓄力", 0.6, 0, 0.34], ["con", "跳！", 0.45, 0.34, 0.66], ["hold", "落地站稳", 1.4, 0.66, 1]],
      muscles: ["股四头肌", "臀大肌", "臀中肌", "小腿"],
      cue: "依次向前、向后、向右、向左跳一小步；落在脚掌中部，踝膝髋一起弯曲缓冲，侧跳时脚尖朝前，膝盖不左右晃，每次落地站稳停一下。",
      src: "依据：Doyle 第 10 章 p.176–177、第 11 章 p.188",
      views: ["iso", "front"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.75 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", dot: P.L.hip, r: 7 }],
      notes: (P, k) => k === "hold" ? [["iso", P.R.knee, [30, -36], "屈膝缓冲，站稳", LIME], ["front", P.R.knee, [-34, -28], "膝盖不晃", LIME]] : [["iso", P.R.hip, [-36, -30], "臀腿发力", ORG], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]],
      mistake: { view: "front", at: (W) => W.R.knee, off: [-38, -26], text: "✕ 落地膝内扣" } },
    /* ── focused sessions (shoulder, core, back, hips) ── */
    /* bouldering (专项·抱石): push-pull balance and body tension */
    overhead_press: { name: "哑铃推举", pose: overheadPress, isoYaw: 45, order: "con", labels: { con: "推起", hold: "停", ecc: "下放" }, db: true,
      muscles: ["三角肌", "肱三头肌", "前锯肌", "核心"],
      cue: "站直，两脚与髋同宽，两手各拿一只哑铃举在肩旁、掌心朝前、前臂竖直；收紧腹部、夹臀，把哑铃推到头顶正上方、手臂伸直，肋骨不外翻、腰不后仰，再慢慢放回肩旁。",
      src: "依据：站姿哑铃推举的三角肌肌电在几种推举里最高 [R44]（只读到摘要）",
      views: ["front", "iso"], fore: (P) => handDbs(P),
      hot: (P) => [{ on: "R.arm", dot: P.R.sh, r: 6.5 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.75 }],
      notes: (P, k) => k === "ecc" ? [["front", P.R.hand, [-12, -40], "慢慢放回肩旁", LIME], ["iso", mid(P.pel, P.sc, 0.4), [-44, -20], "收腹，腰不后仰", LIME]]
        : [["front", P.R.hand, [-12, -40], "推到头顶正上方", ORG], ["iso", mid(P.R.elbow, P.R.hand), [40, 0], "前臂竖直", LIME]],
      mistake: { view: "iso", at: (W) => mid(W.pel, W.sc, 0.4), off: [-44, -20], text: "✕ 腰往后仰" } },  /* the 45° view turns to a side-on look for the back */
    prone_y_raise: { name: "俯卧 Y 字举", pose: proneY, isoYaw: 45, order: "con", labels: { con: "抬起", hold: "停", ecc: "放下" },
      muscles: ["斜方肌下束", "斜方肌中束", "三角肌后束"],
      cue: "俯卧，额头垫条毛巾，双臂斜向前伸过头顶成 Y 字（和身体约成 135°）、拇指朝上；先把肩胛往后、往下收，再带着手臂抬离地面几厘米，不耸肩、不抬头，停一下再慢慢放下。",
      src: "依据：俯卧、手臂顺着斜方肌下束方向举过头时，斜方肌下束肌电最高 [R43]；多练斜方肌中下束、少用上束 [R20]；肩是攀岩第二常见的伤处 [R46][R47]（都只读到摘要）",
      views: ["iso", "front"],
      hot: (P) => [{ on: "torso", dot: add(mid(P.pel, P.sc, 0.72), V(0, 7, 0)), r: 7 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4, a: 0.6 }],
      notes: (P, k) => k === "con" ? [["iso", add(mid(P.pel, P.sc, 0.72), V(0, 8, 0)), [-30, -40], "肩胛往后下收", ORG], ["front", P.R.hand, [-30, -30], "拇指朝上", LIME]]
        : k === "hold" ? [["iso", P.L.hand, [10, -34], "两臂成 Y 字", LIME], ["front", P.R.hand, [-30, -30], "抬几厘米就够", LIME]]
        : [["iso", P.head, [10, -36], "额头贴地，不耸肩", LIME], ["front", P.R.hand, [-30, -30], "慢慢放下", LIME]],
      mistake: { view: "iso", at: (W) => W.head, off: [16, -38], text: "✕ 抬头耸肩" } },
    wrist_extension: { name: "反向腕弯举", pose: wristCurl, isoYaw: -115, order: "con", labels: { con: "抬起", hold: "停", ecc: "慢放" },
      muscles: ["前臂伸肌"],
      cue: "坐在椅子上，身体前倾，两前臂放在大腿上、手腕伸出膝盖外，掌心朝下，每只手握一只很轻的哑铃（或一瓶水）；前臂贴住大腿不动，只用手腕把手背慢慢抬起，停一下，再慢慢放到手腕略低于前臂。",
      src: "依据：攀岩者的手指屈肌比不攀岩的人强约 37%，伸肌没有差别 [R45]（只读到摘要）；练伸肌能不能防伤，没有试验证据",
      views: ["front", "iso"], props: seat, fore: wristDbs,
      hot: (P) => [{ on: "R.arm", seg: [P.R.elbow, P.R.hand], w: 4.5, a: 0.85 }, { on: "L.arm", seg: [P.L.elbow, P.L.hand], w: 4.5, a: 0.85 }],
      notes: (P, k) => k === "con" ? [["front", P.R.hand, [20, -60], "只动手腕", ORG], ["iso", P.R.fist, [36, -20], "掌心朝下", LIME]]
        : k === "hold" ? [["front", P.R.fist, [24, -56], "手背抬到最高", LIME], ["iso", P.R.elbow, [-50, 14], "前臂贴住大腿", LIME]]
        : [["front", P.R.fist, [24, -56], "慢慢放下", LIME], ["iso", P.R.elbow, [-50, 14], "前臂贴住大腿", LIME]],
      mistake: { view: "front", at: (W) => W.R.elbow, off: [-44, -40], text: "✕ 抬前臂、身体借力" } },
    hollow_hold: { name: "空心支撑", pose: hollow, isoYaw: -45, muscles: ["腹直肌", "腹斜肌", "髂腰肌"],
      cue: "仰卧，先把下背压住地面，再把肩膀和伸直的双腿一起抬离地面一点，双臂伸到头顶、贴着耳朵，下巴微收，正常呼吸；腰一离地就把腿抬高一点或屈膝，双手放在身体两侧会容易些。",
      src: "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]；空心支撑本身是体操和攀岩的常见练法，没有找到专门研究它的论文",
      views: ["iso", "front"],
      hot: (P) => [{ on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.7)], w: 7, a: 0.75 }, { on: "torso", dot: P.pel, r: 6.5 }],
      cycle: (P) => [["iso", mid(P.pel, P.sc, 0.3), [-20, -44], "下背压住地面", ORG], ["front", P.R.ankle, [30, -30], "腿伸直，离地一点", LIME],
        ["iso", P.head, [10, -36], "下巴微收", LIME], ["front", P.R.hand, [-30, -30], "手臂贴着耳朵", LIME]],
      mistake: { view: "front", at: (W) => mid(W.pel, W.sc, 0.25), off: [30, -34], text: "✕ 腿放太低，腰离地" } },
    dead_bug: { name: "死虫式", pose: deadBug, isoYaw: -45, order: "con", labels: { con: "伸出", hold: "停", ecc: "收回" }, alt: true, altLab: ["左手右腿", "右手左腿"],
      muscles: ["腹直肌", "腹斜肌", "腹横肌"],
      cue: "仰卧，双臂伸直朝向天花板，髋和膝都弯 90°、小腿和地面平行；下背压住地面，呼气时把一侧手臂往头顶方向、对侧腿往前慢慢伸远，手脚都不碰地，停一下再收回，换另一侧。",
      src: "依据：死虫式练腰盆稳定 [R49]（只读到摘要）；等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]",
      views: ["iso", "front"],
      hot: (P) => [{ on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.7)], w: 7, a: 0.75 }, { on: "torso", dot: P.pel, r: 6.5 }],
      notes: (P, k, s) => { const leg = s > 0 ? P.L : P.R, arm = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", mid(P.pel, P.sc, 0.3), [-20, -44], "下背压住地面", ORG], ["front", leg.ankle, [30, -30], "腿慢慢伸远", LIME]]
          : k === "hold" ? [["iso", arm.hand, [10, -34], "手脚都不碰地", LIME], ["front", mid(P.pel, P.sc, 0.3), [30, -36], "下背压住地面", LIME]]
          : [["iso", leg.knee, [-20, -40], "慢慢收回", LIME], ["front", mid(P.pel, P.sc, 0.3), [30, -36], "下背压住地面", LIME]]; },
      mistake: { view: "front", at: (W) => mid(W.pel, W.sc, 0.25), off: [30, -34], text: "✕ 腰离开地面" } },
    /* shoulder, core, back and hip sessions */
    prone_cobra: { name: "俯卧眼镜蛇", pose: proneCobra, isoYaw: 45, order: "con", labels: { con: "抬起", hold: "停", ecc: "放下" },
      muscles: ["竖脊肌", "斜方肌中下束", "菱形肌", "臀肌"],
      cue: "俯卧，双臂放在身体两侧、拇指朝外朝上；先夹紧臀部，再把胸口一节一节慢慢抬离地面，同时双臂抬起、肩胛往后下收；眼睛一直看地面，停一下再慢慢放下。",
      src: "依据：Doyle 第 9 章 p.153、第 11 章 p.188；斜方肌中下束占比 [R20]（只读到摘要）；骑车时腰椎屈曲 [R31]",
      views: ["iso"],
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.45), P.sc], w: 7, a: 0.75 }, { on: "torso", dot: P.pel, r: 6 }],
      notes: (P, k) => k === "con" ? [["iso", mid(P.pel, P.sc, 0.7), [-20, -40], "胸口一节一节抬起", ORG]]
        : k === "hold" ? [["iso", P.head, [10, -36], "看地面，颈部中立", LIME]] : [["iso", P.sc, [-20, -40], "慢慢放下", LIME]],
      mistake: { view: "iso", at: (W) => W.head, off: [16, -38], text: "✕ 仰头看前方" } },
    prone_t_raise: { name: "俯卧 T 字举", pose: proneT, order: "con", labels: { con: "抬起", hold: "停", ecc: "放下" },
      muscles: ["斜方肌中下束", "菱形肌", "三角肌后束"],
      cue: "俯卧，额头垫条毛巾，双臂向两侧伸直成 T 字、拇指朝上；先把肩胛往中间、往下收，再带着手臂抬离地面几厘米，不耸肩、不抬头，停一下再慢慢放下。",
      src: "依据：俯卧水平外展（拇指朝上）的斜方肌下束占比 [R20]（只读到摘要）；肩胛后收提高斜方肌下束 [R21]",
      views: ["iso", "front"],
      hot: (P) => [{ on: "torso", dot: add(mid(P.pel, P.sc, 0.8), V(0, 7, 0)), r: 7 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4, a: 0.6 }],
      notes: (P, k) => k === "con" ? [["iso", add(mid(P.pel, P.sc, 0.8), V(0, 8, 0)), [-30, -40], "肩胛往中间、往下收", ORG], ["front", P.R.hand, [-30, -30], "拇指朝上", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [10, -34], "抬几厘米就够", LIME], ["front", P.R.hand, [-30, -30], "手臂和地面平行", LIME]]
        : [["iso", P.head, [10, -36], "额头贴地，不耸肩", LIME], ["front", P.R.hand, [-30, -30], "慢慢放下", LIME]],
      mistake: { view: "iso", at: (W) => W.head, off: [16, -38], text: "✕ 抬头耸肩" } },
    scaption: { name: "肩胛面上举", pose: scaption, order: "con", labels: { con: "上举", hold: "停", ecc: "慢放" },
      muscles: ["冈上肌", "三角肌", "前锯肌"],
      cue: "站直，两手各拿一只很轻的哑铃（没有就拿两瓶水）垂在身侧、拇指朝上；手臂伸直，朝身体前方约 30° 的方向慢慢举起，举到略低于肩高就停，不耸肩，再慢慢放下。",
      src: "依据：Doyle 第 8 章 p.130（空罐练习的举臂方向）；拇指朝上是实践做法，Doyle 原书拇指朝下",
      views: ["front", "iso"], fore: scaptionDbs,
      hot: (P) => [{ on: "R.arm", dot: P.R.sh, r: 6.5 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.7 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [24, -30], "朝前 30° 的方向举", ORG], ["front", P.R.sh, [-36, -30], "不耸肩", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [24, -24], "停在肩高以下", LIME], ["front", P.L.hand, [34, -24], "拇指朝上", LIME]]
        : [["iso", P.R.elbow, [24, -28], "慢慢放下", LIME], ["front", P.R.sh, [-36, -30], "不耸肩", LIME]],
      mistake: { view: "front", at: (W) => W.R.hand, off: [-36, -26], text: "✕ 举过肩、身体后仰" } },  /* the 45° camera sees the near arm end-on, so front leads */
    pushup_plus: { name: "俯卧撑加强", pose: pushupPlus, perch: true,
      phases: [["con", "再推远", 0.8, 0.25, 0], ["hold", "停", 1, 0, 0], ["ecc", "下放", 2, 0, 1], ["con", "推起", 1.2, 1, 0.25]],
      muscles: ["前锯肌", "胸大肌", "肱三头肌"],
      cue: "做一个标准俯卧撑；推到顶后手臂保持伸直，再用力把地面推远一点，让两块肩胛骨向两侧分开、上背微微拱起，停一下，再开始下一次。做不满就把手撑在床沿。",
      src: "依据：Doyle 第 8 章 p.131–132；俯卧撑加强时前锯肌肌电最高 [R18]",
      views: ["iso"],
      hot: (P) => [{ on: "torso", dot: mid(P.R.sh, P.R.hip, 0.22), r: 6.5 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4, a: 0.6 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.sh, [-30, -44], "肩胛向两侧推开", ORG]]
        : k === "hold" ? [["iso", P.pel, [-20, -40], "身体一条线", LIME]] : [["iso", mid(P.R.elbow, P.R.hand), [-34, -38], "前臂竖直", LIME]],
      mistake: { view: "iso", at: (W) => W.pel, off: [-30, -40], text: "✕ 塌腰" } },
    curl_up: { name: "改良卷腹", pose: curlUp, isoYaw: 45, alt: true, altLab: ["右腿屈", "左腿屈"], order: "con", labels: { con: "抬起", hold: "停住", ecc: "放下" },
      muscles: ["腹直肌", "腹斜肌"],
      cue: "仰卧，一条腿屈膝踩地、另一条伸直，双手垫在腰下护住腰椎的自然弧度；收紧腹部，把头和肩当成一个整体微微抬离地面几厘米，下巴不贴胸，停住再慢慢放下；每次换一条腿屈。",
      src: "依据：卷腹、侧桥、鸟狗的进阶 [R15]（只读到摘要）；Doyle 第 9 章 p.146–147（腹部绷紧）、p.154（卷腹要领）",
      views: ["iso"],
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.3), mid(P.pel, P.sc, 0.85)], w: 7, a: 0.75 }],
      notes: (P, k) => k === "con" ? [["iso", P.head, [10, -36], "头肩一起抬，几厘米就够", ORG]]
        : k === "hold" ? [["iso", mid(P.pel, P.sc, 0.3), [-20, -40], "腰下保持弧度", LIME]] : [["iso", P.sc, [-20, -40], "慢慢放下", LIME]],
      mistake: { view: "iso", at: (W) => W.head, off: [20, -34], text: "✕ 下巴贴胸" } },
    clamshell: { name: "蚌式开合", pose: clamshell, isoYaw: 45, perSide: ["右腿", "左腿"], unit: "条腿", order: "con", labels: { con: "打开", hold: "停", ecc: "合上" },
      muscles: ["臀中肌", "臀小肌", "髋外旋肌"],
      cue: "侧躺，髋和膝都弯曲，双脚并拢、脚跟和臀部在一条线上；绷紧核心，双脚贴住不分开，把上面那条腿的膝盖像蚌壳一样慢慢打开，骨盆不往后翻，停一下再慢慢合上。",
      src: "依据：蚌式开合的臀肌与阔筋膜张肌比 [R11]（只读到摘要）；髋外侧力量与髌骨轨迹 Doyle 第 7 章 p.125",
      views: ["iso", "behind"],
      hot: (P, s) => { const t = s > 0 ? P.R : P.L; return [{ on: s > 0 ? "R.leg" : "L.leg", dot: t.hip, r: 7.5 }]; },
      notes: (P, k, s) => { const t = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", t.knee, [24, -36], "膝盖打开，双脚贴住", ORG], ["behind", P.pel, [40, -36], "骨盆不后翻", LIME]]
          : k === "hold" ? [["iso", t.hip, [-30, -36], "臀部侧面发力", ORG], ["behind", t.knee, [40, -30], "停一下", LIME]]
          : [["iso", t.knee, [24, -36], "慢慢合上", LIME], ["behind", P.pel, [40, -36], "骨盆不后翻", LIME]]; },
      mistake: { view: "behind", at: (W) => W.pel, off: [40, -30], text: "✕ 骨盆往后翻" } },
    side_hip_abduction: { name: "侧卧抬腿", pose: sideAbduction, isoYaw: 45, perSide: ["右腿", "左腿"], unit: "条腿", order: "con", labels: { con: "抬腿", hold: "停", ecc: "慢放" },
      muscles: ["臀中肌", "臀小肌"],
      cue: "侧躺，下面的腿屈膝稳住身体，上面的腿伸直、和身体成一条线、略往后一点；脚尖朝前不朝上，用臀部侧面把腿抬起约 30°，骨盆不往后翻，停一下再慢慢放下。",
      src: "依据：侧卧抬腿的臀中肌肌电最高 [R13]（只读到摘要）；髋外侧力量 Doyle 第 7 章 p.125",
      views: ["iso", "behind"],
      hot: (P, s) => { const t = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, dot: t.hip, r: 7.5 }, { on: key, seg: [t.hip, t.knee], w: 5, a: 0.6 }]; },
      notes: (P, k, s) => { const t = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", t.hip, [-30, -38], "臀部侧面发力", ORG], ["behind", t.ankle, [40, -30], "腿和身体一条线", LIME]]
          : k === "hold" ? [["iso", t.ankle, [24, -30], "脚尖朝前", LIME], ["behind", P.pel, [40, -36], "骨盆不后翻", LIME]]
          : [["iso", t.ankle, [24, -30], "慢慢放下", LIME], ["behind", t.ankle, [40, -30], "腿和身体一条线", LIME]]; },
      mistake: { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).ankle, off: [24, -30], text: "✕ 腿往前带、脚尖朝上" } },
    single_leg_bridge: { name: "单腿臀桥", pose: singleBridge, perSide: ["右腿", "左腿"], unit: "条腿", order: "con", labels: { con: "顶髋", hold: "停", ecc: "下放" },
      muscles: ["臀大肌", "腘绳肌", "臀中肌"],
      cue: "仰卧，一只脚踩地、另一条腿伸直和大腿保持平行；绷紧核心、夹臀，用踩地那条腿把髋顶到肩-髋-膝一直线，两侧髋一样高，停一下再慢慢放下。",
      src: "依据：Doyle 第 9 章 p.151、第 11 章 p.194（单腿臀桥）；单腿臀桥的臀肌与阔筋膜张肌比 [R11]（只读到摘要）",
      views: ["iso", "behind"],
      hot: (P, s) => { const w = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, dot: w.hip, r: 7.5 }, { on: key, seg: [w.knee, w.hip], w: 5, a: 0.6 }]; },
      notes: (P, k, s) => { const w = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", w.hip, [-24, -40], "夹臀，顶髋", ORG], ["behind", P.pel, [40, -36], "两侧髋一样高", LIME]]
          : k === "hold" ? [["iso", mid(w.hip, P.sc), [22, -36], "膝-髋-肩一直线", LIME], ["behind", P.pel, [40, -36], "两侧髋一样高", LIME]]
          : [["iso", w.hip, [-24, -40], "慢放，轻触地", LIME], ["behind", P.pel, [40, -36], "两侧髋一样高", LIME]]; },
      mistake: { view: "behind", at: (W, s) => (s > 0 ? W.L : W.R).hip, off: [40, -30], text: "✕ 悬空侧的髋往下掉" } },
    /* ── basketball support (landing and deceleration, sliding and cutting) ── */
    single_leg_calf_raise: { name: "单腿提踵", pose: singleCalf, perSide: ["右腿", "左腿"], unit: "条腿", order: "con", labels: { con: "踮起", hold: "停", ecc: "慢放" },
      muscles: ["腓肠肌", "比目鱼肌", "腓骨肌"],
      cue: "单脚站在台阶边缘或平地上，一只手轻扶墙保持平衡，另一只脚勾在后面；脚跟直上直下踮到最高，顶端停一下，再慢慢放下；膝盖基本伸直，脚踝不往外歪。",
      src: "依据：Doyle 第 7 章 p.124–125（提踵）；平衡训练降低了高中篮球、足球运动员的踝扭伤率 [R36]（只读到摘要；研究练的是单腿平衡，不是提踵）",
      views: ["iso", "behind"], props: wallL, fitPts: () => boxPts(WALL_L.x0, WALL_L.x1, 0, WALL_L.h, WALL_L.z0, WALL_L.z1),
      hot: (P, s) => { const st = s > 0 ? P.R : P.L; return [{ on: s > 0 ? "R.leg" : "L.leg", seg: [st.ankle, st.knee], w: 5, a: 0.9 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, bh = ["behind", st.ankle, [-48, -48], "脚跟直上直下", LIME];
        return k === "con" ? [["iso", st.ankle, [-40, -30], "小腿发力踮到顶", ORG], bh] : k === "hold" ? [["iso", st.ankle, [-40, -30], "顶端停住", LIME], bh]
          : [["iso", st.knee, [-40, -30], "膝盖伸直，慢放", LIME], bh]; },
      mistake: { view: "behind", at: (W, s) => (s > 0 ? W.R : W.L).ankle, off: [-48, -48], text: "✕ 脚踝往外歪" } },
    wall_sit: { name: "靠墙静蹲", pose: wallSit, muscles: ["股四头肌", "臀大肌"],
      cue: "背贴墙，双脚与髋同宽、离墙约一脚半；顺着墙滑下去，蹲到大腿接近水平，膝盖对着脚尖；双手抱在胸前，不撑大腿，正常呼吸。膝盖疼就站高一点，停在不疼的深度。",
      src: "依据：一次等长收缩当场减轻了髌腱痛，至少维持 45 分钟 [R35]（只读到摘要；研究是 6 名排球运动员在实验室做的等长收缩，靠墙静蹲只是家里的替代做法）；膝对脚尖 Doyle 第 7 章 p.114",
      views: ["iso", "front"], props: () => [box([WALL_B.x0, WALL_B.x1, 0, WALL_B.h, WALL_B.z0, WALL_B.z1])],
      fitPts: () => boxPts(WALL_B.x0, WALL_B.x1, 0, WALL_B.h, WALL_B.z0, WALL_B.z1),
      hot: (P) => [{ on: "R.leg", seg: [P.R.hip, P.R.knee], w: 6, a: 0.85 }, { on: "L.leg", seg: [P.L.hip, P.L.knee], w: 6, a: 0.85 }],
      cycle: (P) => [["iso", mid(P.pel, P.sc, 0.6), [-34, -40], "背贴墙", LIME], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME],
        ["iso", P.R.knee, [30, -40], "大腿接近水平", LIME], ["front", P.L.knee, [34, -28], "膝盖别内扣", LIME], ["iso", P.head, [14, -34], "正常呼吸", LIME]],
      mistake: { view: "front", at: (W) => W.R.knee, off: [-38, -26], text: "✕ 膝盖内扣" } },
    skater_hop: { name: "滑冰跳", pose: skaterHop, props: skaterMarks, alt: true, repsMul: 2, altLab: ["向右跳", "向左跳"],
      phases: [["ecc", "下沉", 0.6, 0, 0.34], ["con", "侧向蹬出", 0.45, 0.34, 0.66], ["hold", "单腿站稳", 1.5, 0.66, 1]],
      muscles: ["臀中肌", "臀大肌", "股四头肌", "小腿"],
      cue: "单腿站，屈髋屈膝往下沉，向侧面蹬出去，落在另一条腿上；脚掌中部着地，踝、膝、髋一起弯曲缓冲，膝盖对着脚尖不内扣，后脚收在身后不着地，站稳 1–2 秒再跳回来。先跳小一点，稳了再加距离。",
      src: "依据：Doyle 第 10 章 p.176–177（侧向跳的落地要领）；做过专门跳跃训练的女运动员膝伤率更低 [R37]（只读到摘要；不是随机分组）",
      views: ["iso", "front"],
      hot: (P) => { const k = P.R.ankle.y < P.L.ankle.y ? "R" : "L"; return [{ on: k + ".leg", seg: [P[k].knee, P[k].hip], w: 6, a: 0.8 }, { on: k + ".leg", dot: P[k].hip, r: 7 }]; },
      notes: (P, k) => { const st = P.R.ankle.y < P.L.ankle.y ? P.R : P.L, fr = ["front", st.knee, [-34, -28], "膝对脚尖", LIME];
        return k === "ecc" ? [["iso", st.hip, [-36, -30], "臀部往后坐", LIME], fr] : k === "con" ? [["iso", st.hip, [-36, -30], "侧向蹬出", ORG], fr]
          : [["iso", st.knee, [70, 24], "脚掌着地，屈膝缓冲", LIME], ["front", st.knee, [-34, -28], "站稳 1–2 秒", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 落地膝内扣" } },
    lateral_lunge: { name: "侧弓步", pose: lateralLunge, perSide: ["右腿", "左腿"], unit: "条腿", order: "ecc", labels: { ecc: "侧跨下蹲", hold: "停", con: "蹬回" },
      muscles: ["臀大肌", "股四头肌", "内收肌", "臀中肌"],
      cue: "双脚并拢站直，一条腿向侧面跨一大步，脚尖朝前；臀部往后、往跨出的那条腿上坐，膝盖对着脚尖，另一条腿伸直，两只脚跟都踩实，背平；再用跨出那条腿蹬地回到站姿。",
      src: "依据：膝对脚尖 Doyle 第 7 章 p.114；侧弓步本身这里没有找到研究，动作要领是实践做法",
      views: ["iso", "front"],
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, ot = s > 0 ? P.L : P.R, k1 = s > 0 ? "R.leg" : "L.leg", k2 = s > 0 ? "L.leg" : "R.leg";
        return [{ on: k1, seg: [st.knee, st.hip], w: 6, a: 0.8 }, { on: k1, dot: st.hip, r: 7 }, { on: k2, seg: [ot.knee, ot.hip], w: 4, a: 0.5 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, ot = s > 0 ? P.L : P.R, fr = ["front", st.knee, [s > 0 ? -36 : 36, -30], "膝对脚尖", LIME];
        return k === "ecc" ? [["iso", P.pel, [-38, -30], "臀部往后坐", LIME], fr] : k === "hold" ? [["iso", mid(ot.knee, ot.ankle), [-30, -30], "另一条腿伸直", LIME], fr]
          : [["iso", st.hip, [-36, -34], "跨出的腿蹬回", ORG], fr]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 膝盖内扣" } },
    copenhagen_plank: { name: "哥本哈根侧撑", pose: copenhagen, lie: true, perSide: ["右腿在上", "左腿在上"], muscles: ["内收肌", "腹斜肌", "臀中肌"],
      cue: "侧躺，下面的手肘撑在肩正下方，上面那条腿的膝盖和小腿放在椅面上（膝盖搭椅面是短力臂的简单版）；上面的腿往下压椅面，把髋抬起来，头、髋、膝成一条直线，下面的腿悬空；保持住，正常呼吸，别塌髋。腹股沟疼就停。",
      src: "依据：只练哥本哈根内收这一个动作的计划，让男足球员报告的腹股沟问题少了约四成 [R34]（只读到摘要；研究分三级进阶，膝盖搭椅面的短力臂版是家里的入门做法）；侧撑要领 Doyle 第 9 章 p.149",
      views: ["iso", "front"], props: (P, s) => copenChair(s), fitPts: copenPts,
      hot: (P) => { const k = P.R.knee.y > P.L.knee.y ? "R" : "L"; return [{ on: k + ".leg", seg: [P[k].hip, P[k].knee], w: 6, a: 0.8 }, { on: "torso", seg: [P.pel, mid(P.pel, P.sc)], w: 6, a: 0.5 }]; },
      cycle: (P) => { const top = P.R.knee.y > P.L.knee.y ? P.R : P.L, bot = top === P.R ? P.L : P.R;
        return [["iso", top.knee, [30, -34], "上腿往下压椅面", ORG], ["front", P.pel, [-30, -36], "头-髋-膝一直线", LIME],
          ["iso", bot.elbow, [-30, -34], "肘在肩正下方", LIME], ["front", P.pel, [-30, -36], "髋别往下掉", LIME]]; },
      mistake: { view: "front", at: (W) => W.pel, off: [-30, -36], text: "✕ 塌髋" } },
    single_leg_rdl: { name: "单腿硬拉", pose: singleRdl, perSide: ["右腿", "左腿"], unit: "条腿", order: "ecc", labels: { ecc: "屈髋下放", hold: "停", con: "伸髋起身" },
      muscles: ["腘绳肌", "臀大肌", "臀中肌", "竖脊肌"],
      cue: "单腿站，膝盖微屈；上身向前折叠，另一条腿向后抬起，和上身成一条直线，背平、髋部朝地面不翻开；双手垂在肩下（可以在对侧手拿一只哑铃）；放到大腿后侧有拉伸感就停，再用臀腿发力起身。",
      src: "依据：硬拉要领 Doyle 第 7 章 p.116–118；单腿硬拉的臀大肌肌电在 12 个动作里最高 [R13]（只读到摘要）",
      views: ["iso", "behind"], fore: (P, s) => dumbbell((s > 0 ? P.L : P.R).hand, V(1, 0, 0)),
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.knee, st.hip], w: 5.5, a: 0.85 }, { on: key, dot: st.hip, r: 7.5 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, bh = ["behind", P.pel, [40, -36], "髋部朝下，不翻开", LIME];
        return k === "ecc" ? [["iso", P.pel, [-38, -30], "臀部向后推", LIME], bh] : k === "hold" ? [["iso", mid(P.pel, P.sc), [6, -42], "背平，别弓", LIME], bh]
          : [["iso", mid(st.knee, st.hip), [-44, -10], "臀腿发力起身", ORG], bh]; },
      mistakes: [{ view: "behind", at: (W, s) => (s > 0 ? W.L : W.R).hip, off: [40, -30], text: "✕ 髋部翻开" },
        { view: "iso", at: (W) => mid(W.pel, W.sc, 0.8), off: [56, 52], text: "✕ 背弓起来了", e: 1 },
        { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [52, 20], text: "✕ 蹲下去了", e: 1 }] },
  };
/* ── equipment for the climbing gym and the court: a pull-up bar, a hangboard, resistance bands, a medicine ball and a
     wall, a plyo box, a slant board, parallettes. One unit is about a centimetre (the standing figure is ~172 tall).
     Each returns a list of parts (scene.js); where a part ends up in front or behind is the painter's business. ── */
  const STEEL = "#c9cede", WOOD = "#f6c993", BAND = "#ff5c8a", BALL = "#3b2f6b";

  /* the pull-up bar, along z, held up by two short brackets from above (a doorway or a gym rig) */
  const BAR = { x: 0, y: 218, z0: -50, z1: 50 };
  const pullBar = (bar = BAR) => { const p = (z, dy = 0) => V(bar.x, bar.y + dy, z);
    return [rod(p(bar.z0, 16), p(bar.z0), 3, STEEL), rod(p(bar.z1, 16), p(bar.z1), 3, STEEL), rod(p(bar.z0), p(bar.z1), 4.5, STEEL)]; };
  const barPts = (bar = BAR) => [V(bar.x, bar.y + 16, bar.z0), V(bar.x, bar.y + 16, bar.z1), V(bar.x, bar.y, bar.z0), V(bar.x, bar.y, bar.z1)];

  /* a hangboard on a wall panel at −x: the climber faces the wall and hangs from the rail along the board's front-bottom
     side. deep: a jug, a rounded lip that sticks out; otherwise a 20 mm edge, a line along the front */
  const BOARD = { x0: -10, x1: 4, y0: 214, y1: 238, z0: -34, z1: 34 };
  const RAIL_Y = BOARD.y0 + 3;
  function hangboard(deep = false, b = BOARD) {
    return [box([b.x0 - 4, b.x0, b.y0 - 14, b.y1 + 14, b.z0 - 14, b.z1 + 14], LAV, 0.35), box([b.x0, b.x1, b.y0, b.y1, b.z0, b.z1], WOOD, 0.85),
      deep ? box([b.x1, b.x1 + 5, RAIL_Y - 4, RAIL_Y, b.z0 + 6, b.z1 - 6], WOOD, 1) : rod(V(b.x1 + 0.2, RAIL_Y, b.z0 + 4), V(b.x1 + 0.2, RAIL_Y, b.z1 - 4), 1.6, INK, 0.6)];
  }
  const boardPts = (b = BOARD) => boxPts(b.x0 - 4, b.x1, b.y0 - 14, b.y1 + 14, b.z0 - 14, b.z1 + 14);
  /* the low box under the board: standing on it with straight arms the hands just reach the rail */
  const HB_STEP = { x0: 2, x1: 46, h: 22, z0: -24, z1: 24 };
  const hbStep = () => [box([HB_STEP.x0, HB_STEP.x1, 0, HB_STEP.h, HB_STEP.z0, HB_STEP.z1], LAV, 0.5)];

  /* a resistance band through a few points: thinner as it stretches */
  function band(pts, stretch = 0) {
    const w = lerp(5, 3, Math.min(1, stretch));
    return pts.slice(1).map((q, i) => rod(pts[i], q, w, BAND));
  }
  /* an upright post with the band's anchor on it (a door frame or a rack), at x, z */
  const post = (x, z, h = 150) => box([x - 4, x + 4, 0, h, z - 4, z + 4], LAV, 0.55);

  /* a medicine ball: a dark ball with one seam that turns with it */
  function ball(c, r = 11, spin = 0) {
    const a = spin % (2 * Math.PI);
    return { z: 0, caps: [[c, c, r + 1.1]], draw: (cam) => { const q = cam.p(c);
      return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${r}" fill="${BALL}" stroke="${INK}" stroke-width="2.2"/>`
        + `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(r * Math.abs(Math.cos(a)) + 0.6)}" ry="${r - 0.8}" fill="none" stroke="${ORG}" stroke-width="1.8"/>`; } };
  }

  /* a slant board: high at the heels (x0), low at the toes (x1) */
  function wedge(x0, x1, h, z0, z1, low = 2) {
    const pts = [V(x0, 0, z0), V(x1, 0, z0), V(x1, low, z0), V(x0, h, z0), V(x0, 0, z1), V(x1, 0, z1), V(x1, low, z1), V(x0, h, z1)];
    return [solid(pts, [[0, 3, 2, 1], [4, 5, 6, 7], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5], [0, 1, 5, 4]], WOOD, 0.8)];
  }

  /* ── hanging: the hands hold the bar (or the board's edge) and the body hangs from them, facing +x.
     pull 0 dead hang … 1 chin over the bar; scap 0 relaxed … 1 shoulder blades drawn down and back (active hang, about
     5 units), below 0 shrugged up to the ears; lean: torso pitch in degrees (+ the chest forward, − arched back); arm: how far the shoulders swing behind the
     hands, degrees from straight down; hip, knee: flexion in degrees; shift: the body's sideways offset; grip: half the
     hand spacing; under: palms toward the face (chin-up). Returns the skeleton. ── */
  function hangPose(o = {}) {
    const { bar = BAR, grip = 26, pull = 0, scap = 0, lean = 0, arm = 0, hip = 0, knee = 0, shift = 0, under = false, hold = null } = o;
    const lat = V(0, 0, 1), grab = hold || V(bar.x, bar.y - 1.5, 0), reach = lerp(52, 14, pull) - 5 * scap;
    const down = V(-Math.sin(arm * deg), -Math.cos(arm * deg), 0);
    const sc = add(add(grab, mul(down, reach)), V(-lerp(1, 8, pull), 0, shift));
    const pel = sub(sc, mul(spine(lean), D.torso)), aT = (-lean + hip) * deg, aS = aT - knee * deg;
    const side = (sg) => {
      const h = add(pel, mul(lat, sg * D.hipW)), dT = V(Math.sin(aT), -Math.cos(aT), 0), dS = V(Math.sin(aS), -Math.cos(aS), 0);
      const ankle = add(add(h, mul(dT, D.thigh)), mul(dS, D.shank));
      return { ankle, toe: add(ankle, mul(norm(add(mul(V(Math.cos(aS), Math.sin(aS), 0), 0.55), mul(dS, 0.84))), 13)), kp: V(Math.cos(aT), Math.sin(aT), 0),
        hand: add(grab, V(0, 0, sg * grip)), ep: under ? V(1, -0.6, sg * 0.35) : V(0.35, -0.7, sg * 1.1) };
    };
    const P = build({ pel, sc, lat, head: headAt(sc, lean), L: side(-1), R: side(1) });
    return o.L || o.R ? build({ pel, sc, lat, head: P.head, L: { ...side(-1), ...(o.L || {}) }, R: { ...side(1), ...(o.R || {}) } }) : P;
  }

  /* hanging from the hangboard: hangPose turned half a circle about the hands, so the climber faces the wall (−x) and
     shows the back to the 45° camera */
  function boardHang(o = {}) {
    const hold = V(BOARD.x1 + 1.5, RAIL_Y, 0);
    return mapP(hangPose({ grip: 20, ...o, hold }), (v) => rotY(v, Math.PI, hold));
  }

  /* parallettes: a low handle along x on two feet, one each side at z */
  const PB = { x: -2, h: 14, half: 13, z: 23 };
  function parallette(z, b = PB) {
    const foot = (x) => rod(V(x, 0, z), V(x, b.h, z), 3, STEEL);
    return [foot(b.x - b.half), foot(b.x + b.half), rod(V(b.x - b.half - 3, b.h, z), V(b.x + b.half + 3, b.h, z), 4.5, STEEL)];
  }
  /* a door frame or a rig: two uprights at x, z = ±half */
  const FRAME = { x: 54, half: 44, h: 196 };
  const doorFrame = (f = FRAME) => [post(f.x, -f.half, f.h), post(f.x, f.half, f.h)];

  /* ── the iron gym: a barbell with plates, a squat rack, a flat and an incline bench, a cable column, dip bars, an ab wheel
     and a 45° back-extension bench ── */
  const PLATE = LEG, PAD = "#8a7bd1";
  /* a box turned in the x–y plane: centre c, the side along the unit vector u (in x–y) hu long each way, the side across it
     hv each way, from z0 to z1 */
  const tiltBox = (c, u, hu, hv, z0, z1, fill, op) => solid(tiltPts(c, u, hu, hv, z0, z1), BOX_FACES, fill, op);
  const tiltPts = (c, u, hu, hv, z0, z1) => { const v = V(-u.y, u.x, 0);
    return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => add(add(add(V(c.x, c.y, 0), mul(u, i & 4 ? hu : -hu)), mul(v, i & 2 ? hv : -hv)), V(0, 0, i & 1 ? z1 : z0))); };
  const discPts = (c, u, r) => { const a = norm(Math.abs(u.y) < 0.9 ? cross(u, V(0, 1, 0)) : cross(u, V(1, 0, 0))), b = cross(u, a);
    return [add(c, mul(a, r)), add(c, mul(a, -r)), add(c, mul(b, r)), add(c, mul(b, -r))]; };

  /* the barbell: bar = { c: its centre, u: the unit axis }; a 200-long bar (the shaft between the collars 132 long) with
     one 45 cm plate on each sleeve. The plate on the eye's side is a veil, so the legs behind it still show. */
  const BB = { half: 102, in: 66, at: 70, r: 22.5, t: 7 };
  const barOf = (A, B) => ({ c: mid(A, B), u: len(sub(B, A)) > 2 ? norm(sub(B, A)) : V(0, 0, 1) });
  function barbell({ c, u, r = BB.r }) {
    const at = (k) => add(c, mul(u, k));
    return [...longRod(at(-BB.in - 1), at(BB.in + 1), 2.2, STEEL), ...[1, -1].flatMap((sg) => [rod(at(sg * BB.in), at(sg * (BB.at - BB.t / 2)), 3.6, STEEL),
      disc(at(sg * BB.at), u, r, BB.t, PLATE, 0.95), rod(at(sg * (BB.at + BB.t / 2)), at(sg * BB.half), 3.6, STEEL)])];
  }
  const barbellPts = (bar) => [1, -1].flatMap((sg) => [add(bar.c, mul(bar.u, sg * BB.half)), ...discPts(add(bar.c, mul(bar.u, sg * BB.at)), bar.u, bar.r || BB.r)]);

  /* the squat rack: two uprights at x, z = ±half, J-hooks at hook height on the side toward the lifter (−x), safety arms
     running back from the uprights at pin height */
  const RACK = { x: 22, half: 56, h: 168, hook: 132, pin: 66, back: -58 };
  const rack = (r = RACK) => [-r.half, r.half].flatMap((z) => [box([r.back - 4, r.x + 18, 0, 5, z - 4, z + 4], STEEL, 0.8), box([r.back, r.x - 4, r.pin - 4, r.pin, z - 2.5, z + 2.5], STEEL, 0.9),
    box([r.x - 4, r.x + 4, 5, r.h, z - 4, z + 4], LAV, 0.7), box([r.x - 10, r.x - 4, r.hook - 5, r.hook, z - 3, z + 3], STEEL, 0.95), box([r.x - 13, r.x - 10, r.hook - 5, r.hook + 4, z - 3, z + 3], STEEL, 0.95)]);
  const rackPts = (r = RACK) => boxPts(r.back - 4, r.x + 18, 0, r.h, -r.half - 4, r.half + 4);

  /* a flat bench: the pad from x0 to x1, its top at h, on two steel feet */
  const FLAT = { x0: 40, x1: 150, h: 44, w: 14 };
  function bench(b = FLAT) {
    const leg = (x) => [box([x - 3, x + 3, 3, b.h - 7, -b.w + 3, b.w - 3], STEEL, 0.9), box([x - 4, x + 4, 0, 3, -b.w - 4, b.w + 4], STEEL, 0.9)];
    return [...leg(b.x0 + 12), ...leg(b.x1 - 12), box([b.x0, b.x1, b.h - 7, b.h, -b.w, b.w], PAD, 0.75)];
  }
  const benchPts = (b = FLAT) => boxPts(b.x0, b.x1, 0, b.h, -b.w - 4, b.w + 4);
  /* an incline bench: a seat around x = seat, the back pad rising at `deg` degrees toward −x from just behind it */
  const INCL = { seat: 6, h: 44, deg: 30, pad: 104, w: 14 };
  function incline(b = INCL) {
    const u = V(-Math.cos(b.deg * deg), Math.sin(b.deg * deg), 0), o = V(b.seat - 16, b.h, 0), c = add(add(o, mul(u, b.pad / 2)), mul(V(-u.y, u.x, 0), -3.5));
    const top = add(o, mul(u, b.pad * 0.78));
    return [box([top.x - 6, b.seat + 30, 0, 3, -b.w - 4, b.w + 4], STEEL, 0.9), box([top.x - 3, top.x + 3, 3, top.y - 8, -3, 3], STEEL, 0.9),
      box([b.seat - 2, b.seat + 4, 3, b.h - 7, -3, 3], STEEL, 0.9), box([b.seat - 16, b.seat + 24, b.h - 7, b.h, -b.w, b.w], PAD, 0.75), tiltBox(c, u, b.pad / 2, 3.5, -b.w, b.w, PAD, 0.75)];
  }
  const inclinePts = (b = INCL) => { const u = V(-Math.cos(b.deg * deg), Math.sin(b.deg * deg), 0), e = add(V(b.seat - 16, b.h, 0), mul(u, b.pad));
    return [V(b.seat + 30, 0, -b.w - 4), V(b.seat + 30, 0, b.w + 4), V(e.x - 4, e.y + 2, -b.w), V(e.x - 4, e.y + 2, b.w)]; };

  /* a cable column: an upright at col { x, z, h }, a pulley at `pulley`, the cable from it to the handle at H */
  function cable(col, pulley, H) {
    return [box([col.x - 7, col.x + 7, 4, col.h, col.z - 7, col.z + 7], LAV, 0.55), box([col.x - 14, col.x + 14, 0, 4, col.z - 14, col.z + 14], STEEL, 0.85),
      { z: 0, caps: [[pulley, H, 0.9]], draw: (cam) => { const q = cam.p(pulley), h = cam.p(H);
        return `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(h[0])}" y2="${f1(h[1])}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`; } },
      { z: 0.1, caps: [[pulley, pulley, 5.5]], draw: (cam) => { const q = cam.p(pulley); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4.6" fill="${STEEL}" stroke="${INK}" stroke-width="1.8"/>`; } }];
  }
  const cablePts = (col) => boxPts(col.x - 14, col.x + 14, 0, col.h || 200, col.z - 14, col.z + 14);
  /* handles at the end of the cable: a rope (two short tails from the clip), a straight bar, a single D-handle */
  const rope = (clip, A, B) => [rod(clip, A, 2.6, WOOD), rod(clip, B, 2.6, WOOD)];
  const handleBar = (A, B, ext = 6) => { const u = norm(sub(B, A)); return [rod(add(A, mul(u, -ext)), add(B, mul(u, ext)), 3.2, STEEL)]; };

  /* dip bars: two bars along x at z = ±half, h high, each on two posts */
  const DIPS = { x0: -34, x1: 30, half: 25, h: 124 };
  const dipBars = (b = DIPS) => [-b.half, b.half].flatMap((z) => [...[b.x0 + 4, b.x1 - 4].map((x) => rod(V(x, 0, z), V(x, b.h, z), 3.4, STEEL)), rod(V(b.x0, b.h, z), V(b.x1, b.h, z), 4.4, STEEL)]);
  const dipPts = (b = DIPS) => boxPts(b.x0, b.x1, 0, b.h, -b.half - 3, b.half + 3);

  /* an ab wheel rolling along x: the wheel at c (its centre, r high), the handles out to both sides */
  const abWheel = (c, r = 9) => [...[-1, 1].map((z) => rod(add(c, V(0, 0, z * 4)), add(c, V(0, 0, z * 16)), 3.4, STEEL)), disc(c, V(0, 0, 1), r, 8, ORG, 0.95, STEEL)];

  /* the 45° back-extension bench: the feet on a plate low at the back, the heels under a roller, the thighs on a pad at the
     top; the legs lie along the unit vector u from the ankles A up to the hips */
  function backExtBench(A, u) {
    const n = V(-u.y, u.x, 0), padC = add(add(A, mul(u, 70)), mul(n, -10)), plate = add(add(A, mul(u, -3)), mul(n, -4)), roll = add(add(A, mul(u, 6)), mul(n, 11));
    /* the long strut runs through the foot plate: two pieces, one on each side of it */
    const a = V(A.x - 30, 6, 0), b = add(padC, mul(n, -6)), cut = (d) => lv(a, b, (dot(sub(plate, a), u) + d) / dot(sub(b, a), u));
    return [box([A.x - 40, padC.x + 26, 0, 4, -18, 18], STEEL, 0.85), rod(V(padC.x + 14, 6, 0), add(add(padC, mul(u, 8)), mul(n, -5)), 4.2, STEEL), rod(a, cut(-1.7), 4.2, STEEL), rod(cut(1.7), b, 4.2, STEEL),
      tiltBox(plate, n, 15, 1.6, -16, 16, STEEL, 0.9), tiltBox(padC, u, 15, 4.5, -15, 15, PAD, 0.75), rod(add(roll, V(0, 0, -15)), add(roll, V(0, 0, 15)), 7.5, PAD)];
  }
  const backExtPts = (A, u) => { const n = V(-u.y, u.x, 0), padC = add(add(A, mul(u, 70)), mul(n, -10)); return [V(A.x - 40, 0, -18), V(padC.x + 26, 0, 18), add(padC, mul(u, 18)), add(A, mul(n, 14))]; };
/* ── climbing gym: hanging, pulling, fingers, body tension and hips. Poses here, doses in strength/strength.toml. ── */
  const barProp = () => pullBar();
  const boardProp = (deep) => () => [...hbStep(), ...hangboard(deep)];

  /* active hang: straight arms, shoulders drawn down away from the ears. Mistake: hanging on the joints, shoulders up */
  function activeHang(e, s, m) { return hangPose({ scap: 1 - 1.7 * m, lean: -4 * (1 - m), knee: 8 }); }
  /* scapular pull-up: arms stay straight, only the shoulder blades move. Mistakes (mk): 0 the elbows bend and it turns
     into a small pull-up, 1 the body swings forward under the bar, 2 the low back arches and the trunk leans back in place
     of the shoulder blades moving */
  function scapPull(e, s, m, t, rp, mk = 0) {
    const bend = mk === 0 ? m : 0, sw = mk === 1 ? m : 0, arch = mk === 2 ? m : 0;
    return hangPose({ scap: e, pull: 0.32 * bend * e, arm: -14 * sw, lean: -4 * e - 12 * sw - 22 * arch, hip: 12 * sw - 22 * arch, knee: 8 + 8 * sw + 26 * arch });
  }
  /* pull-up from an active hang to the chin over the bar. Mistakes (mk): 0 the legs kick and swing up, 1 dropping into a
     dead hang between reps, 2 half reps: the next pull starts with the elbows still bent */
  function pullup(e, s, m, t, rp, mk = 0) {
    const kick = mk === 0 ? m : 0, sag = mk === 1 ? m : 0, half = mk === 2 ? m : 0;
    return hangPose({ pull: e + 0.42 * half * (1 - e), scap: 1 - 1.7 * sag, lean: -5 * e - 10 * kick, hip: 6 + 50 * kick * (1 - e * 0.3), knee: 12 + 70 * kick });
  }
  /* hangboard hangs: knees bent so the feet clear the box. Mistake: the shoulders creep up and the elbows bend */
  function jugHang(e, s, m) { return boardHang({ scap: 1 - 1.7 * m, pull: 0.18 * m, knee: 88, hip: 4, lean: -3 }); }

  /* negative pull-up: step off the box to the top, then lower slowly. Standing on the box the arms are straight and relaxed;
     on the bar the shoulders stay set until the feet are back down. Mistake: the shoulders let go halfway down */
  const BAR_BOX = { x0: -30, x1: 16, h: 22, z0: -24, z1: 24 };
  const barBoxProp = () => [box([BAR_BOX.x0, BAR_BOX.x1, 0, BAR_BOX.h, BAR_BOX.z0, BAR_BOX.z1]), ...pullBar()];
  function negativePull(e, s, m) {
    const set = Math.min(1, e * 4);
    return hangPose({ pull: e, scap: set * (1 - 1.7 * m), lean: -5 * e, hip: 6, knee: 10 + 18 * Math.sin(Math.PI * e) });
  }
  /* lock-off: pull to the top, hold, lower to elbows at 90° (about e .3), hold again. Mistake: the shoulders creep up */
  function lockOff(e, s, m) { return hangPose({ pull: e, scap: 1 - 1.7 * m, lean: -5 * e, hip: 6, knee: 12 }); }
  /* archer pull-up: a wide grip, the body travels toward the pulling hand (side s) while the other arm straightens along
     the bar. Mistake: both arms bend and the body stays in the middle */
  function archer(e, s, m) { return hangPose({ grip: 44, pull: 0.9 * e, scap: 1, shift: s * 26 * e * (1 - 0.65 * m), lean: -4 * e, hip: 6, knee: 12 }); }
  /* half-crimp on a 20 mm edge, knees bent so the feet clear the box. Mistakes (mk): 0 the shoulders let go, 1 the body
     hangs off-centre, most of the weight on one hand, 2 the body swings out from the wall */
  function crimpHang(e, s, m, t, rp, mk = 0) {
    const sag = mk === 0 ? m : 0, lop = mk === 1 ? m : 0, sw = mk === 2 ? m : 0;
    return boardHang({ scap: 1 - 1.7 * sag, shift: -13 * lop, arm: 15 * sw, knee: 88, hip: 4, lean: -3 + 14 * sw });
  }
  /* repeaters 7 on / 3 off: e 1 hanging with the knees bent, 0 standing on the box, hands still on the edge */
  function repeater(e, s, m) { return boardHang({ scap: e * (1 - 1.7 * m), knee: 88 * e, hip: 4 * e, lean: -3 * e }); }

  /* no-hang lift: standing, one hand holds an edge block with a weight hanging under it; straightening the slightly bent
     knees lifts the weight a few centimetres off its stand. The arm stays straight. Mistake: the elbow bends and the
     shoulder shrugs to yank the weight up */
  /* the stand's top is where the weight rests when the knees are bent: hand 84 high − block 4 − cord 16 − ball 18 */
  const LIFT = { cord: 16, r: 9, stand: 46 };
  function fingerLift(e, s, m) {
    const dip = lerp(6, 0, e), P = stand({ pel: V(0, 91 - dip, 0), th: 2,
      R: (sh) => ({ hand: add(sh, m ? V(8, -38 + 4 * m, 10) : V(1, -53, 7)), ep: m ? V(0.2, -0.3, 1) : V(-1, 0, 0.3) }) });
    return s < 0 ? mirror(P) : P;
  }
  function liftProp(P, s) {
    const h = (s > 0 ? P.R : P.L).hand, w = add(h, V(0, -4 - LIFT.cord - LIFT.r, 0));
    return [box([-9, 9, 0, LIFT.stand, h.z - 8, h.z + 8]), rod(add(h, V(0, -3, 0)), add(w, V(0, LIFT.r - 1, 0)), 1.6, INK), ball(w, LIFT.r)];
  }
  const liftBlock = (P, s) => { const h = (s > 0 ? P.R : P.L).hand; return [box([h.x - 4, h.x + 4, h.y - 4, h.y + 1, h.z - 5, h.z + 5], WOOD, 1)]; };

  /* hanging knee raise: the knees come up past hip height with the pelvis curling under, no swing. Mistake: the body
     swings back to throw the knees up */
  function kneeRaise(e, s, m) {
    return hangPose({ scap: 1, hip: lerp(4, 105, e), knee: lerp(10, 100, e), lean: lerp(-3, 6, e) - 18 * m * e, arm: 14 * m * e });
  }
  /* toes to bar: the torso tips back about 45° and the hips fold until the toes reach the bar. Mistake: bent knees and a
     kick */
  function toesToBar(e, s, m) {
    return hangPose({ scap: 1, lean: lerp(-3, -48, e), hip: lerp(4, 154, e) - 30 * m * e, knee: lerp(10, 12, e) + 75 * m * e });
  }
  /* tuck front lever: arms straight, the body turned face-up and level under the bar, knees pulled to the chest; the
     shoulders sit toward the head so the hips stay under the bar. Mistake: the hips drop */
  function tuckLever(e, s, m, t) {
    const br = Math.sin(t * Math.PI / 2) * 1.2;
    return hangPose({ lean: -90 + 24 * m + br, arm: 30, hip: 135 - 25 * m, knee: 135, scap: 1 });
  }
  /* L-sit on parallettes: arms straight and shoulders pushed down, the legs straight and level in front. Mistakes (mk):
     0 the knees bend, 1 the shoulders sink and the seat drops */
  function lSit(e, s, m, t, rp, mk = 0) {
    const bend = mk === 0 ? m : 0, sink = mk === 1 ? m : 0, br = Math.sin(t * Math.PI / 2) * 0.5, lat = V(0, 0, 1);
    const sc = V(PB.x - 1, PB.h + 2 + 53.4 - 7 * sink + br * 0.3, 0), pel = add(sc, V(1, -D.torso, 0));
    const side = (sg) => {
      const hip = add(pel, mul(lat, sg * D.hipW)), ankle = add(hip, lv(V(85, 1 + br, 0), V(58, -14, 0), bend)), toe = add(ankle, V(11, 6, 0));
      return { ankle, toe, kp: V(0, 1, 0), hand: V(PB.x, PB.h + 2, sg * PB.z), ep: V(-1, 0, sg * 0.1) };
    };
    return build({ pel, sc, lat, head: headAt(sc, 4), L: side(-1), R: side(1) });
  }
  const pbProp = () => [...parallette(-PB.z), ...parallette(PB.z)];

  /* assisted single-leg squat: hands on a door frame or a rig, one leg squats deep while the other reaches forward; side s
     is the standing leg. Mistake: the standing knee caves in */
  function assistedPistol(e, s, m) {
    const th = lerp(6, 34, e), lat = V(0, 0, 1), pel = V(lerp(0, -24, e), lerp(91, 44, e), 3), sc = add(pel, mul(spine(th), D.torso));
    const hipL = add(pel, mul(lat, -D.hipW)), a = lerp(70, 8, e) * deg, free = add(hipL, V(84 * Math.cos(a), -84 * Math.sin(a), -2 - 20 * m * e));
    const hand = (sg) => V(FRAME.x - 6, sc.y - 6, sg * (FRAME.half - 4));
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.5),
      R: { ankle: V(0, 8, 6), toe: V(16, 1.5, 7), kp: V(1, 0, lerp(0.1, -0.35, m * e)), hand: hand(1), ep: V(-0.3, -1, 0.6) },
      L: { ankle: free, toe: add(free, lv(V(13, -3, 0), V(2, 12, 0), e)), kp: V(0, 1, 0), hand: hand(-1), ep: V(-0.3, -1, -0.6) } });
    return s < 0 ? mirror(P) : P;
  }
  /* Cossack squat: a wide stance, the hips sink over one foot (side s) while the other leg straightens with its toes up.
     Mistake: the bent knee caves in */
  function cossack(e, s, m) {
    const th = lerp(6, 30, e), lat = V(0, 0, 1), pel = V(lerp(-4, -24, e), lerp(87, 46, e), lerp(0, 29, e)), sc = add(pel, mul(spine(th), D.torso));
    const hand = (sg) => add(sc, V(lerp(14, 30, e), lerp(-44, -10, e), sg * lerp(14, 9, e)));
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.5),
      R: { ankle: V(0, 8, 40), toe: V(14, 1.5, 46), kp: V(1, 0, lerp(0.35, -1.1, m * e)), hand: hand(1), ep: V(-0.5, -1, 0.5) },
      L: { ankle: V(0, 8, -40), toe: add(V(0, 8, -40), lv(V(14, -6.5, -6), V(2, 12, -3), e)), kp: V(1, 0, 0), hand: hand(-1), ep: V(-0.5, -1, -0.5) } });
    return s < 0 ? mirror(P) : P;
  }
  /* high step-up onto a knee-high box: the lead foot (side s) starts on top, the chest comes over it and the hips drive up;
     the back knee lifts high before the foot lands beside the lead one. Mistake: the lead knee caves in */
  const HIGH = { x0: 8, x1: 50, h: 55 };
  function highStep(e, s, m) {
    const th = lerp(30, 4, e), lat = V(0, 0, 1), pel = V(lerp(-2, 26, e), lerp(86, 143, e), 0), sc = add(pel, mul(spine(th), D.torso));
    const lead = V(28, HIGH.h + 8, 9), lift = Math.sin(Math.PI * Math.min(1, e * 1.25));
    const tr = V(lerp(-16, 24, e), lerp(8, HIGH.h + 8, e) + 30 * lift, -9 - 12 * m * lift);
    const P = build({ pel, sc, lat, head: headAt(sc, th * 0.8),
      R: { ankle: lead, toe: add(lead, V(16, -6.5, 0)), kp: V(1, 0.2, lerp(0.1, -0.4, m)), hand: add(add(sc, mul(lat, D.shW)), V(lerp(14, 2, e), -50, 3)), ep: V(-1, 0, 0.3) },
      L: { ankle: tr, toe: add(tr, e > 0.04 && e < 0.92 ? V(13, -10, 0) : V(16, -6.5, 0)), kp: V(1, 0.4, -0.1), hand: add(add(sc, mul(lat, -D.shW)), V(lerp(-8, 2, e), -50, -3)), ep: V(-1, 0, -0.3) } });
    return s < 0 ? mirror(P) : P;
  }
  const highBox = () => [box([HIGH.x0, HIGH.x1, 0, HIGH.h, -24, 24])];
  /* 90/90 hip switch: seated, hands behind, feet planted wide; both knees fall to one side, then swing over to the other
     (side s: toward +z, the right). Mistake: leaning far back onto the hands */
  function hip9090(e, s, m) {
    const ph = s * lerp(-1, 1, e) * 72 * deg, th = -14 - 22 * m, lat = V(0, 0, 1), pel = V(0, 12, 0), sc = add(pel, mul(spine(th), D.torso));
    const kp = V(0.25, Math.cos(ph), Math.sin(ph));
    const side = (sg) => ({ ankle: V(30, 5, sg * 34), toe: V(42, 3 + 3 * Math.cos(ph), sg * 34 + 6 * Math.sin(ph)), kp, hand: V(-34 - 8 * m, 3, sg * 22), ep: V(-0.2, 0, sg) });
    return build({ pel, sc, lat, head: headAt(sc, th + 12), L: side(-1), R: side(1) });
  }

  /* band pull-apart: arms straight at shoulder height, the band pulled from in front out to a T. Mistake: leaning back and
     shrugging to finish the pull */
  function pullApart(e, s, m) {
    const a = e * 88 * deg;
    return stand({ th: -12 * m * e, headTh: -8 * m * e, L: (sh) => ({ hand: add(sh, V(52 * Math.cos(a), -3 + 6 * m * e, -(52 * Math.sin(a) - 7 * Math.cos(a)))), ep: V(0, -1, 0) }),
      R: (sh) => ({ hand: add(sh, V(52 * Math.cos(a), -3 + 6 * m * e, 52 * Math.sin(a) - 7 * Math.cos(a))), ep: V(0, -1, 0) }) });
  }
  const pullBand = (P) => band([P.L.hand, P.R.hand], P.R.hand.z / 60);
  /* deep squat with the hands pressed together and the elbows prying the knees out; the hips sway slowly side to side.
     Mistake: the heels lift and the chest drops */
  function deepSquat(e, s, m, t) {
    const sw = Math.sin(t * 0.9) * 5, th = 24 + 20 * m, lat = V(0, 0, 1), pel = V(-20 + 6 * m, 40 + 6 * m, sw), sc = add(pel, mul(spine(th), D.torso));
    const fw = V(Math.cos(th * deg), -Math.sin(th * deg), 0), up = spine(th);
    const side = (sg) => { const a = V(0, 8 + 10 * m, sg * 19);
      return { ankle: a, toe: add(a, V(14 - 4 * m, -6.5 - 10 * m, sg * 7)), kp: V(1, 0, sg * 0.95), hand: add(add(add(sc, mul(fw, 17)), mul(up, -9)), V(0, 0, sg * 2.5)), ep: V(0.2, -1, sg * 0.5) }; };
    return build({ pel, sc, lat, head: headAt(sc, th * 0.5), L: side(-1), R: side(1) });
  }
  /* finger extensions against a rubber band: forearms forward, elbows by the sides, the hands open against the band.
     P.open carries how far the fingers are spread for the band drawing */
  function fingerExt(e, s, m) {
    const P = stand({ L: (sh, sc) => ({ hand: add(sc, V(27, -31, -11)), ep: V(-0.3, -1, -0.5) }), R: (sh, sc) => ({ hand: add(sc, V(27, -31, 11)), ep: V(-0.3, -1, 0.5) }) });
    P.open = e;
    return P;
  }
  const fingerBands = (P) => [P.L.hand, P.R.hand].map((h) => { const r = lerp(3.5, 8.5, P.open || 0);
    return { z: 0, caps: [[h, h, r]], draw: (cam) => { const q = cam.p(h), ring = (col, w) => `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(r)}" ry="${f1(r * 0.8)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
      return ring(INK, 5) + ring(BAND, 2.6); } }; });

  Object.assign(LIB, {
    active_hang: { name: "主动悬挂", pose: activeHang, muscles: ["下斜方肌", "背阔肌", "前臂屈肌", "肩袖"],
      cue: "双手正握单杠，约与肩同宽，先挂直；再把肩膀从耳朵边往下拉、胸口微微挺起，手臂一直伸直，身体不晃。正常呼吸，挂满时间就下来。肩膀或手指疼就停。",
      src: "依据：肩是攀岩第二常见的伤处 [R46][R47]（都只读到摘要）；挂杠时把肩胛往下沉是常见的入门做法，没有找到专门研究它的论文",
      views: ["iso", "front"], props: barProp,
      hot: (P) => [{ on: "torso", seg: [mid(P.sc, P.pel, 0.08), mid(P.sc, P.pel, 0.45)], w: 9, a: 0.6 }, { on: "L.arm", dot: P.L.sh, r: 6 }, { on: "R.arm", dot: P.R.sh, r: 6 }],
      cycle: (P) => [["front", P.R.sh, [-40, -26], "肩膀远离耳朵", ORG], ["iso", P.R.elbow, [-36, -20], "手臂伸直", LIME],
        ["iso", P.sc, [-40, -10], "胸口微微挺起", LIME], ["front", P.pel, [-40, -10], "身体不晃", LIME]],
      mistake: { view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 耸肩挂死" } },
    scap_pullup: { name: "肩胛引体", pose: scapPull, order: "con", labels: { con: "肩往下沉", hold: "停", ecc: "慢慢放松" }, tempo: "2/1/1",
      muscles: ["下斜方肌", "背阔肌", "菱形肌", "前锯肌"],
      cue: "从挂直开始，手臂一直伸直，只用肩胛把身体往上带几厘米：肩膀往下、往后沉，停 1 秒，再慢慢放回挂直。肘一弯就变成了小引体，重来。",
      src: "依据：引体时背阔肌在几种握法里都最活跃，正握时斜方肌下束比反握更活跃 [R55]（只读到摘要）；肩胛引体是从引体里拆出来的入门练习，没有找到专门研究它的论文",
      views: ["iso", "front"], props: barProp,
      hot: (P) => [{ on: "torso", seg: [mid(P.sc, P.pel, 0.08), mid(P.sc, P.pel, 0.45)], w: 9, a: 0.65 }, { on: "L.arm", dot: P.L.sh, r: 6 }, { on: "R.arm", dot: P.R.sh, r: 6 }],
      notes: (P, k) => k === "con" ? [["front", P.R.sh, [-44, -22], "肩胛往下沉", ORG], ["iso", P.R.elbow, [-36, -20], "肘不弯", LIME]]
        : k === "hold" ? [["front", P.R.sh, [-44, -22], "停 1 秒", LIME], ["iso", P.sc, [-40, -10], "胸口微挺", LIME]]
        : [["front", P.R.sh, [-44, -22], "慢慢放回挂直", LIME], ["iso", P.R.elbow, [-36, -20], "肘不弯", LIME]],
      mistakes: [{ view: "iso", at: (W) => W.R.elbow, off: [-44, -16], text: "✕ 弯肘借力" },
        { view: "iso", at: (W) => W.pel, off: [52, -26], text: "✕ 身体前后荡" },
        { view: "iso", at: (W) => W.pel, off: [50, -22], text: "✕ 挺腰后仰" }] },
    pullup: { name: "引体向上", pose: pullup, order: "con", labels: { con: "拉起", hold: "停", ecc: "慢放" },
      muscles: ["背阔肌", "肱二头肌", "肱肌", "下斜方肌", "菱形肌"],
      cue: "正握与肩同宽，从主动悬挂开始：先沉肩，再把肘往下、往身体两侧拉，下巴过杠，停一下；用 2–3 秒放回到手臂伸直但肩膀不松。腿并拢、核心收紧，不蹬腿、不甩身体。",
      src: "依据：引体向上时背阔肌最活跃、其次是肱二头肌，正握时斜方肌下束更活跃 [R55]；几种握法的激活大体相近 [R56]（都只读到摘要）",
      views: ["iso", "front"], props: barProp,
      hot: (P) => [{ on: "torso", seg: [mid(P.sc, P.pel, 0.1), mid(P.sc, P.pel, 0.5)], w: 10, a: 0.65 },
        { on: "L.arm", seg: [P.L.sh, P.L.elbow], w: 4.5, a: 0.8 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.8 }],
      notes: (P, k) => k === "con" ? [["front", P.R.elbow, [-44, 10], "肘往下、往两侧拉", ORG], ["iso", P.pel, [-44, -10], "腿并拢不蹬", LIME]]
        : k === "hold" ? [["front", P.head, [-44, -14], "下巴过杠", LIME], ["iso", P.pel, [-44, -10], "核心收紧", LIME]]
        : [["front", P.R.sh, [-44, -16], "放到臂直、肩不松", LIME], ["iso", P.R.elbow, [-36, -20], "2–3 秒慢放", LIME]],
      mistakes: [{ view: "iso", at: (W) => W.R.knee, off: [-46, 6], text: "✕ 蹬腿甩身" },
        { view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 放到底耸肩挂死", e: 0 },
        { view: "front", at: (W) => W.R.elbow, off: [-3, 50], text: "✕ 只做半程", e: 0 }] },
    jug_hang: { name: "大把手悬挂", pose: jugHang, muscles: ["前臂屈肌", "背阔肌", "下斜方肌"],
      cue: "站在指力板下的箱子上，双手抓住最深、最好抓的大把手，约与肩同宽；屈膝把脚抬离箱子，挂住。肩膀往下沉、手臂伸直但不锁死。手指或手腕有一点疼就踩回箱子。",
      src: "依据：4 周指力板训练让高水平抱石者的握力和悬挂成绩提高得比只抱石多 [R50]（只读到摘要）；大把手悬挂是正式指力训练前的适应，属于保守起步",
      views: ["iso", "front"], props: boardProp(true),
      hot: (P) => [{ on: "L.arm", seg: [P.L.elbow, P.L.hand], w: 4.5, a: 0.85 }, { on: "R.arm", seg: [P.R.elbow, P.R.hand], w: 4.5, a: 0.85 },
        { on: "torso", seg: [mid(P.sc, P.pel, 0.08), mid(P.sc, P.pel, 0.45)], w: 8, a: 0.45 }],
      cycle: (P) => [["front", P.R.hand, [-46, 20], "整只手握住大把手", ORG], ["front", P.R.sh, [-44, -10], "肩膀往下沉", LIME],
        ["iso", P.R.knee, [-40, 10], "屈膝，脚离开箱子", LIME], ["iso", P.R.elbow, [-40, -10], "手臂伸直不锁死", LIME]],
      mistake: { view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 耸肩、弯肘" } },
    band_pull_apart: { name: "弹力带拉开", pose: pullApart, order: "con", labels: { con: "拉开", hold: "停", ecc: "慢慢收回" }, tempo: "2/1/1",
      muscles: ["三角肌后束", "菱形肌", "中斜方肌", "肩袖"],
      cue: "站直，双手与肩同宽握住弹力带举到胸前，手臂伸直；把带子向两边拉开到手臂成一字，肩胛往中间夹、往下沉，停 1 秒，再慢慢收回。身体不后仰，肩膀不耸。",
      src: "依据：护肩多练斜方肌中下束、少用上束 [R20]（只读到摘要）；弹力带拉开是常见做法，没有找到专门研究它的论文",
      views: ["iso", "front"], fore: pullBand,
      hot: (P) => [{ on: "L.arm", dot: P.L.sh, r: 6.5 }, { on: "R.arm", dot: P.R.sh, r: 6.5 }, { on: "torso", seg: [mid(P.sc, P.pel, 0.05), mid(P.sc, P.pel, 0.3)], w: 9, a: 0.55 }],
      notes: (P, k) => k === "con" ? [["front", P.R.hand, [30, -30], "拉到一字", ORG], ["iso", P.sc, [-40, -20], "肩胛往中间夹", ORG]]
        : k === "hold" ? [["front", P.R.sh, [-40, -30], "肩膀下沉", LIME], ["iso", P.pel, [-40, -10], "身体不后仰", LIME]]
        : [["front", P.R.hand, [30, -30], "慢慢收回", LIME], ["iso", P.R.elbow, [-36, -24], "手臂一直伸直", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-46, -16], text: "✕ 后仰耸肩" } },
    deep_squat_pry: { name: "深蹲开髋", pose: deepSquat, isoYaw: 45, muscles: ["内收肌", "臀大肌", "股四头肌", "小腿后侧"],
      cue: "双脚比肩稍宽、脚尖微微朝外，蹲到最低，脚跟踩实；双手在胸前合掌，用手肘把膝盖往外撑，胸口抬起，慢慢左右挪一挪重心。哪里卡住就停在那里多呼吸几次，别硬压。",
      src: "依据：没有找到专门研究它的论文；这是常见的热身活动，让髋和踝在后面的蹲、跨步之前先活动开",
      views: ["iso", "front"],
      hot: (P) => [{ on: "L.leg", seg: [P.L.hip, P.L.knee], w: 5, a: 0.75 }, { on: "R.leg", seg: [P.R.hip, P.R.knee], w: 5, a: 0.75 }],
      cycle: (P) => [["front", P.R.knee, [-38, -30], "手肘把膝盖撑开", ORG], ["iso", P.R.ankle, [-40, 14], "脚跟踩实", LIME],
        ["iso", P.sc, [-40, -30], "胸口抬起", LIME], ["front", P.pel, [-38, 20], "慢慢左右挪", LIME]],
      mistake: { view: "iso", at: (W) => W.R.ankle, off: [-44, -20], text: "✕ 脚跟离地、弓背" } },
    negative_pullup: { name: "离心引体", pose: negativePull, phases: [["con", "跳到顶端", 1, 0, 1], ["hold", "顶端停住", 1, 1, 1], ["ecc", "慢放 4 秒", 4, 1, 0]],
      muscles: ["背阔肌", "肱二头肌", "肱肌", "下斜方肌"],
      cue: "站在单杠下的箱子上，正握与肩同宽，跳或踩到下巴过杠的位置，停 1 秒；然后用 4 秒匀速放下到手臂伸直，全程肩膀不松。脚踩回箱子再做下一次，不在底部直接往上拉。",
      src: "依据：引体向上的肌电 [R55]（只读到摘要）；做不了标准引体时先练离心是常见进阶，没有找到专门比较它的对照研究",
      views: ["iso", "front"], props: barBoxProp,
      hot: (P) => [{ on: "torso", seg: [mid(P.sc, P.pel, 0.1), mid(P.sc, P.pel, 0.5)], w: 10, a: 0.65 },
        { on: "L.arm", seg: [P.L.sh, P.L.elbow], w: 4.5, a: 0.8 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.8 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.ankle, [-44, -10], "从箱子上跳起", LIME], ["front", P.head, [-44, -14], "下巴过杠", LIME]]
        : k === "hold" ? [["front", P.head, [-44, -14], "顶端停 1 秒", LIME], ["iso", P.pel, [-44, -10], "腿并拢", LIME]]
        : [["front", P.R.elbow, [-46, 10], "4 秒匀速放下", ORG], ["iso", P.R.sh, [-44, -20], "肩膀不松", LIME]],
      mistake: { view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 放到一半肩膀松掉", e: 0.4 } },
    lock_off: { name: "锁定悬停", pose: lockOff,
      phases: [["con", "拉到顶", 1.2, 0, 1], ["hold", "顶端停", 3, 1, 1], ["ecc", "降到 90°", 1.2, 1, 0.3], ["hold", "90° 停", 3, 0.3, 0.3], ["ecc", "慢放到底", 1.6, 0.3, 0]],
      muscles: ["背阔肌", "肱二头肌", "肱肌", "前臂屈肌"],
      cue: "正握与肩同宽，拉到下巴过杠停 3 秒；慢慢降到手肘约 90° 再停 3 秒；最后慢放到手臂伸直。停住的时候身体不晃、肩膀不耸。停不满 3 秒就只做顶端那一停。",
      src: "依据：引体向上的肌电 [R55][R56]（只读到摘要）；锁定悬停是攀岩训练的常见练法，没有找到专门研究它的论文",
      views: ["iso", "front"], props: barProp,
      hot: (P) => [{ on: "L.arm", seg: [P.L.sh, P.L.elbow], w: 4.5, a: 0.85 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.85 },
        { on: "torso", seg: [mid(P.sc, P.pel, 0.1), mid(P.sc, P.pel, 0.5)], w: 10, a: 0.55 }],
      notes: (P, k) => k === "con" ? [["front", P.R.elbow, [-46, 10], "肘往下拉", ORG], ["iso", P.pel, [-44, -10], "腿并拢", LIME]]
        : k === "hold" ? [["front", P.R.elbow, [-46, 10], "停住，身体不晃", ORG], ["iso", P.R.sh, [-44, -20], "肩膀不耸", LIME]]
        : [["front", P.R.elbow, [-46, 10], "慢慢放", LIME], ["iso", P.R.sh, [-44, -20], "肩膀不松", LIME]],
      mistake: { view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 停住时耸肩" } },
    archer_pullup: { name: "弓箭手引体", pose: archer, perSide: ["拉向右手", "拉向左手"], unit: "侧", order: "con", labels: { con: "拉向一侧", hold: "停", ecc: "慢放" },
      muscles: ["背阔肌", "肱二头肌", "肱肌", "三角肌后束"],
      cue: "握距比肩宽很多；把身体拉向一只手，另一只手臂沿着杠子慢慢伸直，只帮一点忙；到顶停一下再慢放回中间。能做 5 个标准引体再练这个；拉不到顶就只拉到一半。",
      src: "依据：引体向上的肌电 [R55]（只读到摘要）；弓箭手引体是单臂引体之前的进阶，没有找到专门研究它的论文",
      views: ["front", "iso"], props: barProp,
      hot: (P, s) => { const a = s > 0 ? P.R : P.L, key = s > 0 ? "R.arm" : "L.arm"; return [{ on: key, seg: [a.sh, a.elbow], w: 4.5, a: 0.9 }, { on: "torso", seg: [mid(P.sc, P.pel, 0.1), mid(P.sc, P.pel, 0.5)], w: 10, a: 0.6 }]; },
      notes: (P, k, s) => { const a = s > 0 ? P.R : P.L, b = s > 0 ? P.L : P.R;
        return k === "con" ? [["front", a.elbow, [s > 0 ? 40 : -40, 20], "拉向这只手", ORG], ["iso", P.pel, [-44, -10], "腿并拢", LIME]]
          : k === "hold" ? [["front", b.elbow, [s > 0 ? -40 : 40, 20], "这只手臂伸直", LIME], ["iso", P.pel, [-44, -10], "身体不扭", LIME]]
          : [["front", P.head, [0, -30], "慢慢回到中间", LIME], ["iso", P.pel, [-44, -10], "身体不扭", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.L : W.R).elbow, off: [40, 20], text: "✕ 两边一起拉，重心没过去" } },
    half_crimp_hang: { name: "半握最大悬挂", pose: crimpHang, muscles: ["指深屈肌", "指浅屈肌", "下斜方肌"],
      cue: "20 mm 边，半握：手指前两节弯、拇指不压在食指上。站在箱子上抓好，屈膝离箱，挂 10 秒；起步用能稳稳挂 15 秒以上的难度（必要时脚踩一点箱子减重），每组之间休息 3 分钟。手指根部或手掌有一点疼就停，今天到此为止。",
      src: "依据：按最大指力的 80–100% 练 4 周，最大指力提高了，60% 没有 [R52]；抓边的 crimp 握法时，屈指肌腱对 A2 滑车的压力最大 [R53]；滑车伤是攀岩最常见的伤 [R54]（以上只读到摘要）；用不同深度的边做最大悬挂 [R51]（只读到题目）",
      views: ["iso", "front"], props: boardProp(false),
      hot: (P) => [{ on: "L.arm", seg: [P.L.elbow, P.L.hand], w: 4.5, a: 0.9 }, { on: "R.arm", seg: [P.R.elbow, P.R.hand], w: 4.5, a: 0.9 }],
      cycle: (P) => [["front", P.R.hand, [-46, 20], "半握，拇指不压上去", ORG], ["front", P.R.sh, [-44, -10], "肩膀往下沉", LIME],
        ["iso", P.R.knee, [-40, 10], "屈膝，脚离开箱子", LIME], ["front", P.R.hand, [-46, 20], "疼就停", LIME]],
      mistakes: [{ view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 肩膀松掉挂死" },
        { view: "front", at: (W) => W.L.knee, off: [-2, 36], text: "✕ 重心偏向一只手" },
        { view: "iso", at: (W) => W.pel, off: [50, -30], text: "✕ 身体前后荡" }] },
    repeaters: { name: "7/3 间歇悬挂", pose: repeater, phases: [["con", "挂上", 0.5, 0, 1], ["hold", "挂住", 6.5, 1, 1], ["ecc", "踩回箱子", 0.5, 1, 0], ["ecc", "休息", 2.5, 0, 0]],
      muscles: ["指深屈肌", "指浅屈肌", "前臂屈肌"],
      cue: "大边或好抓的边，挂 7 秒、踩回箱子休息 3 秒，算 1 次，连做 6 次是一组。选一个最后一次还能挂稳的难度，不追求挂到力竭。手指有一点疼或者握不住了就停。",
      src: "依据：按最大指力约 80% 做的间歇悬挂，4 周后最大指力和耐力都提高了 [R52]（只读到摘要）；7 秒挂 3 秒歇是常用节奏，挂多久、歇多久没有统一标准",
      views: ["iso", "front"], props: boardProp(true),
      hot: (P) => [{ on: "L.arm", seg: [P.L.elbow, P.L.hand], w: 4.5, a: 0.9 }, { on: "R.arm", seg: [P.R.elbow, P.R.hand], w: 4.5, a: 0.9 }],
      notes: (P, k) => k === "hold" ? [["front", P.R.hand, [-46, 20], "挂 7 秒", ORG], ["iso", P.R.knee, [-40, 10], "屈膝，脚离开箱子", LIME]]
        : k === "con" ? [["iso", P.R.knee, [-40, 10], "屈膝挂上", LIME], ["front", P.R.sh, [-44, -10], "肩膀往下沉", LIME]]
        : [["iso", P.R.ankle, [-40, 14], "踩回箱子休息 3 秒", LIME], ["front", P.R.hand, [-46, 20], "手可以不松开", LIME]],
      mistake: { view: "front", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 挂到耸肩、手臂弯" } },
    finger_lift: { name: "不悬挂提拉", pose: fingerLift, perSide: ["右手", "左手"], unit: "只手", order: "con", labels: { con: "提起", hold: "提住", ecc: "放下" },
      muscles: ["指深屈肌", "指浅屈肌", "前臂屈肌", "斜方肌"],
      cue: "家里没有单杠或指力板时用。一只手用半握抓住一块带边的木块，木块下面挂重物（水壶、哑铃都行），重物放在凳子上；膝盖微屈、手臂伸直，伸直膝盖把重物提离凳面几厘米，提住 7 秒再放下。手臂一直伸直，不弯肘、不耸肩。从很轻的重量起步，手指疼就停。",
      src: "依据：力量训练能提高攀岩者的握力和上肢力量 [R58]（只读到摘要）；不悬挂提拉是家里没有单杠和指力板时的替代，没有找到专门比较它的对照研究",
      views: ["iso", "front"], props: liftProp, fore: liftBlock,
      hot: (P, s) => { const a = s > 0 ? P.R : P.L, key = s > 0 ? "R.arm" : "L.arm"; return [{ on: key, seg: [a.elbow, a.hand], w: 4.5, a: 0.9 }]; },
      notes: (P, k, s) => { const a = s > 0 ? P.R : P.L;
        return k === "con" ? [["iso", P.R.knee, [-44, 0], "伸直膝盖提起", ORG], ["front", a.elbow, [-40, -10], "手臂伸直", LIME]]
          : k === "hold" ? [["front", a.hand, [-44, 10], "半握提住 7 秒", ORG], ["front", a.sh, [-40, -30], "不耸肩", LIME]]
          : [["iso", P.R.knee, [-44, 0], "屈膝放下", LIME], ["front", a.elbow, [-40, -10], "手臂伸直", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).elbow, off: [-44, -14], text: "✕ 弯肘耸肩硬拽" } },
    hanging_knee_raise: { name: "悬垂屈膝举腿", pose: kneeRaise, order: "con", labels: { con: "收膝", hold: "停", ecc: "慢放" }, tempo: "2/1/1",
      muscles: ["腹直肌", "髂腰肌", "腹斜肌", "前臂屈肌"],
      cue: "主动悬挂开始，肩膀下沉；把膝盖收到髋以上，同时骨盆往上卷，停 1 秒；用 2 秒慢放，身体不前后荡。晃起来就停一下，等身体静止再做下一次。",
      src: "依据：带吊带的悬垂屈膝举腿，腹直肌和腹内外斜肌的激活在测试的动作里属于最高的一组 [R17]；等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（都只读到摘要）",
      views: ["iso", "side"], props: barProp,
      hot: (P) => [{ on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.6)], w: 8, a: 0.8 }, { on: "L.leg", dot: P.L.hip, r: 6 }, { on: "R.leg", dot: P.R.hip, r: 6 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.knee, [30, 10], "膝盖收过髋", ORG], ["iso", P.pel, [-44, -10], "骨盆往上卷", ORG]]
        : k === "hold" ? [["iso", P.R.knee, [30, 10], "停 1 秒", LIME], ["side", P.R.sh, [-44, -16], "肩膀下沉", LIME]]
        : [["iso", P.R.ankle, [30, 0], "2 秒慢放", LIME], ["iso", P.sc, [-44, -14], "身体不荡", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-46, -16], text: "✕ 身体前后荡" } },
    toes_to_bar: { name: "脚触杠", pose: toesToBar, order: "con", labels: { con: "举腿触杠", hold: "停", ecc: "慢放" }, tempo: "3/0/2",
      muscles: ["腹直肌", "髂腰肌", "背阔肌", "腹斜肌"],
      cue: "悬垂屈膝举腿能稳做 10 次再练这个。手臂伸直、肩膀往下压杠，上身往后倒，腿伸直举起让脚背碰到杠；用 3 秒慢放回垂直，不甩、不蹬。碰不到就举到能控制的高度。",
      src: "依据：悬垂屈膝举腿的腹肌激活 [R17]（只读到摘要；研究测的是带吊带的屈膝版，脚触杠没有找到专门的研究）",
      views: ["iso", "side"], props: barProp,
      hot: (P) => [{ on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.6)], w: 8, a: 0.85 }, { on: "L.leg", dot: P.L.hip, r: 6 }, { on: "R.leg", dot: P.R.hip, r: 6 },
        { on: "torso", seg: [mid(P.sc, P.pel, 0.1), mid(P.sc, P.pel, 0.4)], w: 9, a: 0.4 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.ankle, [30, 10], "脚背碰杠", ORG], ["iso", P.R.elbow, [-44, -10], "手臂下压杠", ORG]]
        : k === "hold" ? [["iso", P.R.knee, [30, 10], "腿伸直", LIME], ["side", P.R.sh, [-44, -16], "肩膀下沉", LIME]]
        : [["iso", P.R.ankle, [30, 0], "3 秒慢放", LIME], ["iso", P.sc, [-44, -14], "不甩不蹬", LIME]],
      mistake: { view: "iso", at: (W) => W.R.knee, off: [36, 16], text: "✕ 屈膝甩腿" } },
    tuck_front_lever: { name: "团身前水平", pose: tuckLever, lie: true, muscles: ["背阔肌", "腹直肌", "三角肌后束", "下斜方肌"],
      cue: "悬垂开始，手臂伸直，肩膀往下压杠，把身体翻成脸朝上、背和地面平行，膝盖收到胸前。保持住，正常呼吸。背平不下来就先只练抬到能控制的角度；肩膀前面疼就停。",
      src: "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（只读到摘要）；团身前水平是体操和攀岩的常见练法，没有找到专门研究它的论文",
      views: ["side", "iso"], props: barProp,
      hot: (P) => [{ on: "torso", seg: [mid(P.sc, P.pel, 0.05), mid(P.sc, P.pel, 0.55)], w: 10, a: 0.75 },
        { on: "L.arm", seg: [P.L.sh, P.L.elbow], w: 4.5, a: 0.7 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.7 }],
      cycle: (P) => [["side", P.R.elbow, [-48, -18], "手臂伸直下压", ORG], ["side", P.pel, [34, 26], "背和地面平行", LIME],
        ["side", P.R.knee, [30, -24], "膝盖收到胸前", LIME], ["side", P.sc, [-44, 30], "正常呼吸", LIME],
        ["iso", P.R.elbow, [-44, -14], "手臂伸直下压", ORG]],
      mistake: { view: "side", at: (W) => W.pel, off: [36, 30], text: "✕ 髋往下掉" } },
    l_sit: { name: "L 撑", pose: lSit, muscles: ["髂腰肌", "股四头肌", "腹直肌", "肱三头肌", "下斜方肌"],
      cue: "双手握住两个双杠架（或两块瑜伽砖），手臂伸直、肩膀往下压，把屁股撑离地面；两腿并拢伸直抬到和地面平行。做不到就屈膝团身撑，或者一次只伸直一条腿。保持住，正常呼吸。",
      src: "依据：等长和动态的核心训练都提高了攀岩者的专项核心测试 [R42]（只读到摘要）；L 撑是体操的基础练法，没有找到专门研究它的论文",
      views: ["iso", "side"], props: pbProp,
      hot: (P) => [{ on: "L.leg", seg: [P.L.hip, P.L.knee], w: 5, a: 0.8 }, { on: "R.leg", seg: [P.R.hip, P.R.knee], w: 5, a: 0.8 }, { on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.5)], w: 8, a: 0.6 }],
      cycle: (P) => [["side", P.R.sh, [-40, -24], "肩膀往下压", ORG], ["iso", P.R.knee, [10, -36], "腿伸直并拢", LIME],
        ["iso", P.pel, [-44, -10], "屁股离地", LIME], ["side", P.R.hand, [-40, 10], "手臂伸直", LIME]],
      mistakes: [{ view: "iso", at: (W) => W.R.knee, off: [20, -34], text: "✕ 膝盖弯了" }, { view: "side", at: (W) => W.R.sh, off: [-44, -22], text: "✕ 肩膀下沉、屁股掉" }] },
    assisted_pistol: { name: "辅助单腿蹲", pose: assistedPistol, perSide: ["右腿", "左腿"], unit: "条腿", order: "ecc", labels: { ecc: "慢慢蹲下", hold: "停", con: "站起" }, tempo: "3/1/2",
      muscles: ["股四头肌", "臀大肌", "臀中肌", "小腿后侧"],
      cue: "双手扶住门框或器械架，单腿站，另一条腿往前伸；用 3 秒慢慢蹲到能控制的最低处，脚跟踩实、膝盖对准脚尖，停一下，用手帮一点忙站起来。随着变强手上越来越轻。",
      src: "依据：单腿动作肌电对比 [R10]（只读到摘要）；扶着门框做是单腿蹲的常见降阶",
      views: ["iso", "front"], props: () => doorFrame(),
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.hip, st.knee], w: 5.5, a: 0.85 }, { on: key, dot: st.hip, r: 7 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, fr = ["front", st.knee, [s > 0 ? -38 : 38, -26], "膝盖对准脚尖", LIME];
        return k === "ecc" ? [["iso", P.pel, [-44, -20], "3 秒慢慢蹲", LIME], fr] : k === "hold" ? [["iso", st.ankle, [-40, 14], "脚跟踩实", LIME], fr]
          : [["iso", st.hip, [-44, -20], "腿发力站起", ORG], fr]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 膝盖内扣" } },
    cossack_squat: { name: "哥萨克蹲", pose: cossack, perSide: ["蹲向右", "蹲向左"], unit: "侧", order: "ecc", labels: { ecc: "蹲向一侧", hold: "停", con: "回到中间" }, tempo: "3/1/2",
      muscles: ["内收肌", "股四头肌", "臀大肌", "腘绳肌"],
      cue: "两脚站得很宽，脚尖微朝外；重心移到一条腿上慢慢蹲低，另一条腿伸直、脚跟着地、脚尖朝上；胸口抬起，停一下再推回中间。蹲不深就只蹲到大腿内侧有拉伸感。",
      src: "依据：没有找到专门研究它的论文；侧向深蹲练髋的侧向活动度和内收肌，攀岩里高位侧踩脚会用到",
      views: ["front", "iso"],
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, ot = s > 0 ? P.L : P.R, k1 = s > 0 ? "R.leg" : "L.leg", k2 = s > 0 ? "L.leg" : "R.leg";
        return [{ on: k1, seg: [st.hip, st.knee], w: 5.5, a: 0.8 }, { on: k2, seg: [ot.hip, ot.knee], w: 5, a: 0.6 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, ot = s > 0 ? P.L : P.R;
        return k === "ecc" ? [["front", st.knee, [s > 0 ? -40 : 40, -26], "膝盖对准脚尖", LIME], ["iso", P.sc, [-44, -20], "胸口抬起", LIME]]
          : k === "hold" ? [["front", ot.ankle, [s > 0 ? 34 : -34, -30], "脚尖朝上", LIME], ["iso", P.pel, [-44, -10], "停一下", LIME]]
          : [["front", st.knee, [s > 0 ? -40 : 40, -26], "推回中间", ORG], ["iso", P.sc, [-44, -20], "胸口抬起", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-40, -26], text: "✕ 膝盖内扣" } },
    high_step_up: { name: "高抬腿上台阶", pose: highStep, perSide: ["右脚在上", "左脚在上"], unit: "条腿", order: "con", labels: { con: "踩上去", hold: "停", ecc: "慢慢下" }, tempo: "3/1/2",
      muscles: ["臀大肌", "股四头肌", "髂腰肌", "臀中肌"],
      cue: "一只脚踩在膝盖高的箱子上，上身前倾到胸口在脚的上方，用上面这条腿把自己推上去站直，后腿高抬膝再落到箱子上；用 3 秒慢慢下来。后脚不蹬地借力，膝盖对准脚尖。箱子太高先用低一点的。",
      src: "依据：单腿动作肌电对比 [R10]（只读到摘要）；高台阶对应攀岩里的高位踩脚，箱子高度以能控制为准",
      views: ["iso", "front"], props: highBox, fitPts: () => boxPts(HIGH.x0, HIGH.x1, 0, HIGH.h, -24, 24),
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.hip, st.knee], w: 5.5, a: 0.85 }, { on: key, dot: st.hip, r: 7.5 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, fr = ["front", st.knee, [s > 0 ? -38 : 38, -26], "膝盖对准脚尖", LIME];
        return k === "con" ? [["iso", st.hip, [-44, -20], "上面的腿发力", ORG], fr] : k === "hold" ? [["iso", P.sc, [-40, -26], "站直", LIME], fr]
          : [["iso", (s > 0 ? P.L : P.R).ankle, [-40, -10], "3 秒慢慢下", LIME], fr]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 膝盖内扣" } },
    hip_90_90: { name: "90/90 髋转换", pose: hip9090, alt: true, altLab: ["倒向右侧", "倒向左侧"], phases: [["con", "膝盖倒向另一侧", 2.5, 0, 1], ["hold", "停住呼吸", 2, 1, 1]],
      muscles: ["臀中肌", "髋外旋肌群", "髋内旋肌群", "内收肌"],
      cue: "坐在地上，两脚比肩宽踩地，双手撑在身后；两个膝盖一起慢慢倒向一侧，尽量贴近地面，停住呼吸两次，再一起转到另一侧。上身尽量坐直，不是靠手往后撑。髋前面夹着疼就缩小幅度。",
      src: "依据：没有找到专门研究它的论文；这是常见的髋旋转活动度练习",
      views: ["iso", "front"],
      hot: (P) => [{ on: "L.leg", dot: P.L.hip, r: 7 }, { on: "R.leg", dot: P.R.hip, r: 7 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.knee, [30, -30], "两膝一起倒", ORG], ["iso", P.sc, [-44, -20], "上身坐直", LIME]]
        : [["iso", P.R.knee, [30, -30], "停住呼吸", LIME], ["front", P.pel, [-40, -30], "幅度能控制就好", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-46, -20], text: "✕ 往后仰、靠手撑着" } },
    finger_extension: { name: "手指伸肌", pose: fingerExt, order: "con", labels: { con: "张开", hold: "停", ecc: "慢慢合上" }, tempo: "2/1/1",
      muscles: ["指伸肌", "前臂伸肌"],
      cue: "把一根橡皮筋或弹力指环套在五个指尖上，手肘贴身、小臂向前；手指尽力张开，停 1 秒，再慢慢合上。手腕保持平直，不往下折。攀岩主要练屈指，这个用来平衡。",
      src: "依据：攀岩者的手指屈肌比不攀岩的人强约 37%，伸肌没有差别 [R45]（只读到摘要）；练伸肌能不能防伤，没有试验证据",
      views: ["iso", "front"], fore: fingerBands,
      hot: (P) => [{ on: "L.arm", seg: [P.L.elbow, P.L.hand], w: 4.5, a: 0.85 }, { on: "R.arm", seg: [P.R.elbow, P.R.hand], w: 4.5, a: 0.85 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [30, -30], "手指尽力张开", ORG], ["front", P.R.elbow, [-40, 0], "手肘贴身", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [30, -30], "停 1 秒", LIME], ["front", P.R.hand, [-40, 10], "手腕平直", LIME]]
        : [["iso", P.R.hand, [30, -30], "慢慢合上", LIME], ["front", P.R.hand, [-40, 10], "手腕平直", LIME]],
      mistake: { view: "front", at: (W) => W.R.hand, off: [-44, 14], text: "✕ 手腕往下折" } },
  });
/* ── basketball court: RAMP warm-up, jumps, landing and knee armour, first step and change of direction, anti-rotation
     core. Poses here, doses in strength/strength.toml. Standing moves face +x like the lifts; the side view's camera sits on
     the figure's right. ── */
  const ctc = (x) => Math.min(1, Math.max(0, x));
  const ctFwd = (a) => V(Math.cos(a * deg), 0, Math.sin(a * deg)), ctLat = (a) => V(-Math.sin(a * deg), 0, Math.cos(a * deg));
  /* toes of a foot turned by yaw y (deg, + toward the right); lift raises the heel by that much */
  const ctToe = (y, lift = 0) => V(16 * Math.cos(y * deg), -6.5 - lift, 16 * Math.sin(y * deg));
  /* keyframes [[e, { key: number or point }], …]: each frame lists only what changes from the one before */
  function ctFrames(list) { let prev = {}; return list.map(([e, o]) => [e, (prev = { ...prev, ...o })]); }
  function ctKey(e, keys) {
    let i = 0;
    while (i < keys.length - 2 && e > keys[i + 1][0]) i++;
    const [e0, a] = keys[i], [e1, b] = keys[i + 1], t = ease(ctc((e - e0) / (e1 - e0 || 1))), o = {};
    for (const k of Object.keys(b)) o[k] = typeof b[k] === "number" ? lerp(a[k] ?? b[k], b[k], t) : lv(a[k] ?? b[k], b[k], t);
    return o;
  }

  /* a standing body. pel; th forward pitch (deg); yh / ys the yaw of the hips / the shoulders (deg, + toward the right);
     roll a sideways lean toward the right (deg). Legs: ankles aL/aR, toe offsets tL/tR, knee poles kL/kR (default ahead of
     the hips). Arms: hand offsets hL/hR from each shoulder in the shoulder frame (x ahead, y up, z out to that arm's side)
     with elbow poles eL/eR in the same frame, or hands HL/HR given in the room. */
  function ctBody(o) {
    const ys = o.ys || 0, yh = o.yh ?? ys, th = (o.th || 0) * deg, r = (o.roll || 0) * deg, fs = ctFwd(ys), lh = ctLat(yh), ls0 = ctLat(ys);
    const ls = add(mul(ls0, Math.cos(r)), V(0, -Math.sin(r), 0)), upR = add(V(0, Math.cos(r), 0), mul(ls0, Math.sin(r)));
    const tilt = (a) => add(mul(fs, Math.sin(a)), mul(upR, Math.cos(a)));
    const sc = add(o.pel, mul(tilt(th), D.torso)), head = add(sc, mul(tilt(th * 0.5), 19));
    const toW = (v, sg) => add(add(mul(fs, v.x), V(0, v.y, 0)), mul(ls, sg * v.z));
    const side = (k, sg) => {
      const a = o["a" + k], sh = add(sc, mul(ls, sg * D.shW));
      return { ankle: a, toe: add(a, o["t" + k] || add(mul(ctFwd(yh), 16), V(0, -6.5, 0))), kp: o["k" + k] || add(ctFwd(yh), mul(lh, sg * 0.15)),
        hand: o["H" + k] || add(sh, toW(o["h" + k] || V(3, -52, 3), sg)), ep: toW(o["e" + k] || V(-1, 0, 0.3), sg), sh };
    };
    const S = { L: side("L", -1), R: side("R", 1) }, P = build({ pel: o.pel, sc, lat: lh, head, L: S.L, R: S.R });
    /* the shoulders follow their own yaw and lean, not the hips' */
    for (const k of ["L", "R"]) { const a = ik(S[k].sh, S[k].hand, D.uarm, D.farm, S[k].ep); Object.assign(P[k], { sh: S[k].sh, elbow: a.mid, hand: a.end }); }
    return P;
  }

  /* every jump: base is the floor point under the feet, c the knee bend 0…1, h how high the feet are, a the straight-arm
     swing (deg from hanging: − back, + forward and up), m the knees caving in. o.tuck pulls the knees up to the chest,
     o.reach brings the hands to the knees, o.th adds trunk lean */
  function ctJump(base, c, h, a, m, o = {}) {
    const tk = o.tuck || 0, th = 6 + 30 * c + (o.th || 0), pel = add(base, V(-18 * c, 91 - 36 * c + h, 0)), sw = a * deg;
    const sc = add(pel, mul(spine(th), D.torso)), toe = h > 3 ? V(11, -11.5, 0) : V(16, -6.5, 0);
    const foot = (sg) => lv(add(base, V(0, 8 + h * 0.85, sg * 11)), add(pel, V(12, -30, sg * 11)), tk);
    const knee = (sg) => V(1, 0.9 * tk, sg * lerp(0.25, -0.9, m * c));
    const hand = (sg) => lv(add(add(sc, V(0, 0, sg * D.shW)), V(48 * Math.sin(sw), -48 * Math.cos(sw), sg * 4)), add(pel, V(38, 16, sg * 12)), o.reach || 0);
    return ctBody({ pel, th, aL: foot(-1), aR: foot(1), tL: toe, tR: toe, kL: knee(-1), kR: knee(1), HL: hand(-1), HR: hand(1), ...(o.reach && { eL: V(-1, -2 * o.reach, 0.3 + o.reach), eR: V(-1, -2 * o.reach, 0.3 + o.reach) }) });
  }
  /* the usual jump timeline: dip 0….34, flight .34….66, land and stick .66…1 */
  function ctHop(e, depth, land, hMax, back = -50) {
    if (e < 0.34) { const k = ease(e / 0.34); return { c: depth * k, h: 0, a: back * k, f: -1 }; }
    if (e < 0.66) { const f = (e - 0.34) / 0.32;
      return { c: depth * Math.max(0, 1 - f * 3) + 0.12 * Math.sin(Math.PI * f), h: hMax * Math.sin(Math.PI * f), a: lerp(back, 165, ease(Math.min(1, f * 1.7))), f }; }
    const g = (e - 0.66) / 0.34;
    return { c: land * Math.sin(Math.PI * Math.min(1, g * 1.4)), h: 0, a: lerp(165, 0, ease(Math.min(1, g * 1.25))), f: -1 };
  }

  /* ── RAMP warm-up ── */
  /* ankle pogo: e 0 on the balls of the feet at contact, 1 the top of a small bounce; knees soft but not bending further.
     Mistake (shown at contact): the heels drop to the floor and the knees fold */
  function pogoPose(e, s, m) {
    const sink = m * (1 - e), off = lv(lv(V(13.7, -10.5, 0), V(9.5, -13.5, 0), e), V(16, -6.5, 0), sink), ty = 1.5 + 9 * e;
    const ank = (sg) => sub(V(16, ty, sg * 10), off), hd = V(10 + 4 * e, -44 + 6 * e, 4);
    return ctBody({ pel: V(1.5 - 8 * sink, ty - off.y + 79 - 18 * sink, 0), th: 3 + 12 * sink, aL: ank(-1), tL: off, aR: ank(1), tR: off, hL: hd, hR: hd });
  }
  /* lunge with a twist: the front leg (side s) steps far forward, the back knee sinks toward the floor, then the chest and
     the straight arms turn toward the front leg while the hips stay square. Mistake: the front knee caves in */
  function lungeTwistPose(e, s, m) {
    const st = ease(ctc(e / 0.55)), p = ease(ctc(e / 0.85)), tw = ease(ctc((e - 0.4) / 0.6)), air = Math.sin(Math.PI * st), hd = V(45, -12, -15);
    const P = ctBody({ pel: V(38 * p, lerp(91, 56, p), 0), th: lerp(2, 4, p), ys: 40 * tw, yh: 0,
      aR: V(84 * st, 8 + 12 * air, 10), tR: V(16, -6.5 + 5 * air, 0), kR: V(1, 0, lerp(0.15, -0.95, m * p)),
      aL: V(-p, 8 + 7 * p, -10), tL: lv(V(16, -6.5, 0), V(11.5, -13, 0), p), kL: V(1, -0.3, -0.05),
      hL: hd, hR: hd, eL: V(0, -1, 0.3), eR: V(0, -1, 0.3) });
    return s < 0 ? mirror(P) : P;
  }
  /* a sideways slide step, side +1 to the right: the lead foot steps out, the trailing foot pushes and follows without
     closing up; the pelvis travels from z −14 to +14, so the mirrored next rep comes straight back. o: half the stance
     width, pelvis height, trunk pitch, hands. Mistake (at the end of the step): standing up with the feet together */
  function slidePose(e, s, m, o) {
    const W = o.half, k1 = ease(ctc(e / 0.55)), k2 = ease(ctc((e - 0.4) / 0.6)), up = m * e, hang = V(3, -51, 3);
    const lead = V(0, 8 + 5 * Math.sin(Math.PI * k1), -14 + W + 28 * k1);
    const trail = V(0, 8 + 4 * Math.sin(Math.PI * k2), lerp(-14 - W, lerp(14 - W, 14 + W - 16, up), k2));
    const P = ctBody({ pel: V(-10 + 6 * up, o.y + 16 * up, (lead.z + trail.z) / 2), th: o.th - 14 * up,
      aR: lead, tR: V(15.5, -6.5, 4), kR: V(1, 0, 0.35), aL: trail, tL: V(15.5, -6.5, -4), kL: V(1, 0, -0.35),
      hR: lv(o.hR, hang, up), hL: lv(o.hL, hang, up), eR: o.eR, eL: o.eL });
    return s < 0 ? mirror(P) : P;
  }
  const shufflePose = (e, s, m) => slidePose(e, s, m, { half: 24, y: 76, th: 20, hL: V(24, -34, 2), hR: V(24, -34, 2) });

  /* ── jumps ── */
  /* countermovement jump with an arm swing. Mistakes (mk): 0 the knees cave in on landing, 1 a stiff landing on almost
     straight legs, 2 the arms hang by the sides instead of swinging */
  function cmjPose(e, s, m, t, rp, mk = 0) {
    const k = ctHop(e, 0.7, 0.55, 30), stiff = mk === 1 && e > 0.66 ? m : 0, hang = mk === 2 ? m : 0;
    return ctJump(V(0, 0, 0), k.c * (1 - 0.88 * stiff), k.h, lerp(k.a, 3, hang), mk === 0 ? m : 0, { th: -5 * stiff });
  }
  /* box jump: swing and dip, jump up and forward onto the box, stick it and stand tall, then step down backwards one foot
     at a time. Mistake: a box too high, landing in a deep squat */
  const CT_BOX = { x0: 30, x1: 72, h: 40, z0: -26, z1: 26 };
  function boxJumpPose(e, s, m) {
    const top = CT_BOX.h;
    if (e < 0.25) { const k = ease(e / 0.25); return ctJump(V(0, 0, 0), 0.7 * k, 0, -50 * k, 0); }
    if (e < 0.55) { const f = (e - 0.25) / 0.3;
      return ctJump(V(42 * ease(ctc((f - 0.15) / 0.85)), top * Math.min(1, f * 1.4), 0), 0.7 * Math.max(0, 1 - f * 3) + 0.2 * Math.sin(Math.PI * f),
        20 * Math.sin(Math.PI * f), lerp(-50, 150, ease(Math.min(1, f * 1.6))), 0); }
    if (e < 0.8) { const g = (e - 0.55) / 0.25;
      return ctJump(V(42, top, 0), (0.55 + 0.55 * m) * Math.sin(Math.PI * Math.min(1, g * 1.3)), 0, lerp(150, 0, ease(Math.min(1, g * 1.2))), 0); }
    const g = (e - 0.8) / 0.2, k1 = ease(ctc(g / 0.5)), k2 = ease(ctc((g - 0.5) / 0.5)), hd = V(0, -48, 4);
    const step = (k, z) => V(lerp(42, 0, k), lerp(top + 8, 8, k) + 16 * Math.sin(Math.PI * k), z);
    const pel = g < 0.5 ? lv(V(42, top + 91, 0), V(20, 88, 0), k1) : lv(V(20, 88, 0), V(0, 91, 0), k2);
    return ctBody({ pel, th: 6 + 6 * Math.sin(Math.PI * g), aR: step(k1, 11), aL: step(k2, -11), hL: hd, hR: hd });
  }
  const boxJumpProp = () => [box([CT_BOX.x0, CT_BOX.x1, 0, CT_BOX.h, CT_BOX.z0, CT_BOX.z1])];
  /* depth jump: step off a low box behind, land on both feet and bounce straight up with a short contact, land and stick,
     then step back up. Mistake (at contact): a long, deep contact */
  const CT_DJ = { x0: -64, x1: -22, h: 30, z0: -26, z1: 26 };
  const CT_DJ_OFF = ctFrames([
    [0, { pel: V(-40, 121, 0), th: 4, aL: V(-40, 38, -11), aR: V(-40, 38, 11), tL: V(16, -6.5, 0), tR: V(16, -6.5, 0), hL: V(0, -48, 4), hR: V(0, -48, 4) }],
    [0.35, { pel: V(-32, 121, 0), th: 6, aR: V(-12, 44, 11), tR: V(15, -8, 0) }],
    [0.6, { pel: V(-16, 110, 0), aR: V(-8, 30, 11), tR: V(11, -11.5, 0), aL: V(-22, 33, -11), tL: V(11, -11.5, 0), hL: V(-18, -44, 4), hR: V(-18, -44, 4) }],
    [1, { pel: V(0, 91, 0), aR: V(0, 8, 11), aL: V(0, 8, -11), tR: V(16, -6.5, 0), tL: V(16, -6.5, 0), hL: V(-24, -41.6, 4), hR: V(-24, -41.6, 4) }],
  ]);
  const CT_DJ_BACK = ctFrames([
    [0, { pel: V(0, 91, 0), th: 6, aL: V(0, 8, -11), aR: V(0, 8, 11), tL: V(16, -6.5, 0), tR: V(16, -6.5, 0), hL: V(0, -48, 4), hR: V(0, -48, 4) }],
    [0.25, { pel: V(-8, 92, 0), aR: V(-20, 42, 11), tR: V(15, -8, 0) }],
    [0.5, { pel: V(-18, 92, 0), aR: V(-40, 38, 11), tR: V(16, -6.5, 0) }],
    [0.75, { pel: V(-30, 112, 0), aL: V(-22, 44, -11), tL: V(15, -8, 0) }],
    [1, { pel: V(-40, 121, 0), th: 4, aL: V(-40, 38, -11), tL: V(16, -6.5, 0) }],
  ]);
  function depthJumpPose(e, s, m) {
    if (e < 0.3) return ctBody(ctKey(e / 0.3, CT_DJ_OFF));
    if (e < 0.6) { const u = (e - 0.3) / 0.3;
      if (u < 0.3) { const k = Math.sin(Math.PI * u / 0.3); return ctJump(V(0, 0, 0), (0.4 + 0.6 * m) * k, 0, -30 - 20 * k, 0, { th: 8 * m * k }); }
      const f = (u - 0.3) / 0.7; return ctJump(V(0, 0, 0), 0.1 * Math.sin(Math.PI * f), 32 * Math.sin(Math.PI * f), lerp(-30, 165, ease(Math.min(1, f * 1.8))), 0); }
    if (e < 0.85) { const g = (e - 0.6) / 0.25; return ctJump(V(0, 0, 0), 0.55 * Math.sin(Math.PI * Math.min(1, g * 1.4)), 0, lerp(165, 0, ease(Math.min(1, g * 1.2))), 0); }
    return ctBody(ctKey((e - 0.85) / 0.15, CT_DJ_BACK));
  }
  const depthBoxProp = () => [box([CT_DJ.x0, CT_DJ.x1, 0, CT_DJ.h, CT_DJ.z0, CT_DJ.z1])];
  /* penultimate step into a two-foot take-off, side s takes the penultimate step: long and low, heel first, hips sinking,
     arms swinging back; the last step closes up fast beside it; jump, land, walk back to the start. Mistake: a short,
     high penultimate step */
  const CT_PEN = ctFrames([
    [0, { pel: V(-8, 89, 0), th: 8, aL: V(0, 8, -10), tL: V(16, -6.5, 0), aR: V(-32, 13, 10), tR: V(12, -11.5, 0), hL: V(-22, -44, 3), hR: V(22, -42, 3) }],
    [0.13, { pel: V(8, 89, 0), th: 6, aR: V(12, 24, 10), tR: V(14, -9, 0), aL: V(0, 11, -10), tL: V(13, -11, 0), hL: V(2, -50, 3), hR: V(2, -50, 3) }],
    [0.3, { pel: V(24, 79, 0), th: 2, aR: V(54, 9, 10), tR: V(15.5, -3, 0), aL: V(-4, 15, -10), tL: V(11.5, -13, 0), hL: V(-24, -42, 3), hR: V(-24, -42, 3) }],
    [0.42, { pel: V(42, 76, 0), th: 10, aR: V(54, 8, 10), tR: V(16, -6.5, 0), aL: V(36, 22, -10), tL: V(14, -9, 0), hL: V(-30, -38, 4), hR: V(-30, -38, 4) }],
    [0.5, { pel: V(48, 62, 0), th: 30, aL: V(62, 8, -10), tL: V(16, -6.5, 0), hL: V(-32, -32, 4), hR: V(-32, -32, 4) }],
    [0.58, { pel: V(56, 97, 0), th: 4, aL: V(67, 14.5, -10), tL: V(11, -13, 0), aR: V(59, 14.5, 10), tR: V(11, -13, 0), hL: V(16, 44, 3), hR: V(16, 44, 3) }],
    [0.68, { pel: V(60, 126, 0), th: 2, aL: V(64, 44, -10), tL: V(9, -14, 0), aR: V(58, 44, 10), tR: V(9, -14, 0), hL: V(6, 50, 2), hR: V(6, 50, 2) }],
    [0.78, { pel: V(62, 72, 0), th: 26, aL: V(66, 8, -10), tL: V(16, -6.5, 0), aR: V(60, 8, 10), tR: V(16, -6.5, 0), hL: V(28, -30, 3), hR: V(28, -30, 3) }],
    [0.85, { pel: V(62, 89, 0), th: 4, hL: V(2, -51, 3), hR: V(2, -51, 3) }],
    [0.885, { pel: V(54, 90, 0), aR: V(42, 17, 10), tR: V(15, -8, 0) }],
    [0.915, { pel: V(42, 89, 0), aR: V(24, 8, 10), tR: V(16, -6.5, 0) }],
    [0.94, { pel: V(30, 90, 0), aL: V(34, 18, -10), tL: V(15, -8, 0) }],
    [0.965, { pel: V(12, 89, 0), aL: V(0, 8, -10), tL: V(16, -6.5, 0) }],
    [0.985, { pel: V(2, 89, 0), aR: V(-6, 18, 10), tR: V(14, -9, 0), hL: V(-10, -48, 3), hR: V(10, -48, 3) }],
    [1, { pel: V(-8, 89, 0), th: 8, aR: V(-32, 13, 10), tR: V(12, -11.5, 0), hL: V(-22, -44, 3), hR: V(22, -42, 3) }],
  ]);
  function penultPose(e, s, m) {
    const o = ctKey(e, CT_PEN), w = m * ctc(1 - Math.abs(e - 0.3) / 0.2);
    if (w) { o.aR = add(o.aR, V(-24 * w, 0, 0)); o.pel = add(o.pel, V(-6 * w, 9 * w, 0)); o.th += 6 * w; }
    const P = ctBody(o);
    return s < 0 ? mirror(P) : P;
  }
  /* single-leg bound: from one leg (side s) forward onto the same leg, stick it, then walk back. The free knee stays bent.
     Mistake: the landing knee caves in */
  const CT_SLB = ctFrames([
    [0, { pel: V(0, 88, 4), th: 6, aR: V(0, 8, 9), tR: V(16, -6.5, 0), aL: V(-18, 34, -9), tL: V(5, -16, 0), kL: V(1, -0.2, 0), hL: V(6, -48, 3), hR: V(6, -48, 3) }],
    [0.3, { pel: V(-12, 66, 4), th: 32, aL: V(-34, 26, -9), hL: V(-30, -38, 4), hR: V(-30, -38, 4) }],
    [0.4, { pel: V(6, 92, 4), th: 18, aR: V(2, 15, 9), tR: V(11, -13, 0), aL: V(4, 50, -9), tL: V(8, -14, 0), kL: V(1, 0.4, 0), hL: V(26, 20, 3), hR: V(26, 20, 3) }],
    [0.6, { pel: V(46, 84, 4), th: 16, aR: V(50, 8, 9), tR: V(16, -6.5, 0), aL: V(34, 36, -9), tL: V(5, -16, 0), kL: V(1, -0.2, 0), hL: V(26, -20, 3), hR: V(26, -20, 3) }],
    [0.68, { pel: V(40, 70, 4), th: 30, aL: V(24, 30, -9), hL: V(22, -30, 3), hR: V(22, -30, 3) }],
    [0.8, { pel: V(42, 76, 4), th: 24, aL: V(26, 32, -9) }],
    [0.85, { pel: V(46, 88, 0), th: 6, aL: V(44, 8, -9), tL: V(16, -6.5, 0), hL: V(2, -51, 3), hR: V(2, -51, 3) }],
    [0.9, { pel: V(36, 89, 0), aR: V(24, 18, 9), tR: V(15, -8, 0) }],
    [0.93, { pel: V(24, 88, 0), aR: V(0, 8, 9), tR: V(16, -6.5, 0) }],
    [0.965, { pel: V(6, 88, 2), aL: V(6, 26, -9), tL: V(12, -12, 0) }],
    [1, { pel: V(0, 88, 4), th: 6, aL: V(-18, 34, -9), tL: V(5, -16, 0), hL: V(6, -48, 3), hR: V(6, -48, 3) }],
  ]);
  function slBoundPose(e, s, m) {
    const o = ctKey(e, CT_SLB), f = (e - 0.4) / 0.2, up = V(0, f > 0 && f < 1 ? 16 * Math.sin(Math.PI * f) : 0, 0);
    o.pel = add(o.pel, up); o.aR = add(o.aR, up); o.aL = add(o.aL, up);
    if (m) o.kR = V(1, 0, lerp(0.15, -0.95, m));
    const P = ctBody(o);
    return s < 0 ? mirror(P) : P;
  }
  const slbMarks = (P, s) => { const a = V(0, 0, s * 9), b = V(50, 0, s * 9); return [mark(a), mark(b), hopArrow(a, b)]; };
  /* tuck jump: at the top the knees come up to the chest while the trunk stays tall. Mistake: folding the trunk down to the
     knees instead */
  function tuckPose(e, s, m) {
    const k = ctHop(e, 0.55, 0.55, 40, -40), u = k.f >= 0 ? ctc(Math.sin(Math.PI * k.f) * 1.5) : 0;
    return ctJump(V(0, 0, 0), k.c, k.h, k.a, 0, { tuck: u * (1 - 0.45 * m), th: 38 * m * u, reach: 0.8 * u });
  }

  /* ── landing and knee armour ── */
  /* Spanish squat: a heavy band round the back of both knees, anchored to a post ahead at knee height; the hips sit back
     into it with the shins vertical. Mistake: the knees run forward */
  const CT_POST = { x: 84, y: 47, h: 72 };
  function spanishPose(e, s, m, t) {
    const br = Math.sin(t * Math.PI / 2) * 0.5, hd = V(44, -10, -6);
    return ctBody({ pel: V(lerp(-40, -20, m), 56 + 3 * m + br * 0.3, 0), th: 3 + 5 * m, aL: V(0, 8, -13), aR: V(0, 8, 13), tL: V(16, -6.5, -2), tR: V(16, -6.5, 2),
      kL: V(1, 0.3, -0.1), kR: V(1, 0.3, 0.1), hL: hd, hR: hd, eL: V(0, -1, 0.3), eR: V(0, -1, 0.3) });
  }
  /* the band from the post round the back of both knees and back to it */
  function spanBand(P) {
    const k = (q, sg) => [add(q, V(-1, -1, sg * 7)), add(q, V(-6, -1, sg * 3))], hook = V(CT_POST.x - 4, CT_POST.y, 0), L = k(P.L.knee, -1), R = k(P.R.knee, 1);
    return [hook, L[0], L[1], R[1], R[0], hook];
  }
  const spanProp = (P) => [post(CT_POST.x, 0, CT_POST.h), ...band(spanBand(P), 0.6)];
  /* single-leg squat on a 25° slant board, heel high, the free leg bent behind. Mistakes (mk): 0 the knee caves in, 1 the
     hips sit back and the chest drops */
  const CT_SLANT = { x0: -30, x1: 22, h: 26, z0: -24, z1: 24 };
  function slantPose(e, s, m, t, rp, mk = 0) {
    const cave = mk === 0 ? m : 0, fold = mk === 1 ? m : 0, hd = lv(V(3, -52, 3), V(40, -16, -8), e);
    const pel = V(lerp(-12, -17, e) - 14 * fold * e, lerp(108, 92, e) - 3 * fold * e, 3);
    const P = ctBody({ pel, th: lerp(3, 10, e) + 32 * fold * e, aR: V(-11, 27, 9), tR: V(11.75, -12.7, 0), kR: V(1, 0, lerp(0.1, -1, cave * e)),
      aL: add(pel, V(-20, -58, -12)), tL: V(4, -16, 0), kL: V(1, -0.2, 0), hL: hd, hR: hd, eL: V(-0.4, -1, 0.3), eR: V(-0.4, -1, 0.3) });
    return s < 0 ? mirror(P) : P;
  }
  const slantProp = () => wedge(CT_SLANT.x0, CT_SLANT.x1, CT_SLANT.h, CT_SLANT.z0, CT_SLANT.z1);
  /* Nordic curl: kneeling on a pad, the ankles under a padded roller; knees to head in one line, the body tips forward
     about the knees and the hands catch the floor near the bottom. Mistakes (mk): 0 the hips fold and the seat pokes back,
     1 no braking, the body drops flat onto the floor, 2 the low back arches and the belly pushes forward */
  function nordicPose(e, s, m, t, rp, mk = 0) {
    const bend = m * Math.sin(Math.PI * Math.min(1, e * 1.2)), pk = mk === 0 ? bend : 0, drop = mk === 1 ? m : 0, arch = mk === 2 ? bend : 0;
    const a = lerp(0, 72 + 12 * drop, e) * deg, thigh = a * (1 - 0.45 * pk) + 11 * deg * arch, trunk = a + (40 * pk - 27 * arch) * deg;
    const pel = V(44 * Math.sin(thigh), 7.5 + 2.5 * drop * e + 44 * Math.cos(thigh), 0), up = V(Math.sin(trunk), Math.cos(trunk), 0), sc = add(pel, mul(up, D.torso));
    const front = V(Math.cos(trunk), -Math.sin(trunk), 0), c = ease(ctc((e - 0.72) / 0.28));
    const ready = (sg) => add(add(add(sc, mul(front, 20)), mul(up, -14)), V(0, 0, sg * 12)), floor = (sg) => V(sc.x + 8 - 10 * drop, 3, sg * (16 + 4 * drop));
    const side = (sg) => ({ ankle: V(-41, 9, sg * 10), toe: V(-55, 2, sg * 10), kp: V(0.5, -1, 0), hand: lv(ready(sg), floor(sg), c),
      ep: lv(lv(V(0, -1, sg * 0.6), V(-1, 0.3, sg * 0.6), c), V(-1, 0.4, sg * 0.4), drop) });
    return build({ pel, sc, lat: V(0, 0, 1), head: add(sc, mul(up, 19)), L: side(-1), R: side(1) });
  }
  const nordicPad = () => [box([-10, 10, 0, 3, -22, 22], LAV, 0.6)];
  const nordicRoller = () => [box([-44, -36, 0, 13, -28, -24], STEEL, 0.9), box([-44, -36, 0, 13, 24, 28], STEEL, 0.9), rod(V(-40, 17, -26), V(-40, 17, 26), 9, WOOD)];
  /* bent-knee calf raise: the knees stay bent about 45° the whole way. Mistake: the knees straighten at the top */
  function bkCalfPose(e, s, m) {
    const str = m * e, a = (sg) => V(lerp(0, 5, e), lerp(8, 17, e), sg * 10), toe = V(16 - 5 * e, -6.5 - 9 * e, 0), hd = V(2, -44, -3);
    return ctBody({ pel: V(lerp(-9, -5, e) + 8 * str, lerp(85, 94, e) + 6 * str, 0), th: 6 - 3 * str, aL: a(-1), aR: a(1), tL: toe, tR: toe,
      kL: V(1, 0, -0.1), kR: V(1, 0, 0.1), hL: hd, hR: hd, eL: V(-0.3, 0, 1), eR: V(-0.3, 0, 1) });
  }
  /* tibialis raise: back on the wall, heels planted ahead of it, the toes lift toward the shins. Mistake: the hips come off
     the wall and the knees bend */
  const CT_TW = { x0: -68, x1: -58, h: 160, z0: -32, z1: 32 };
  function tibPose(e, s, m) {
    const ph = 32 * e * deg, c = Math.cos(ph), sn = Math.sin(ph), off = m * e, hd = V(11, -13, -25), el = V(0.5, -1, 0.7);
    const ank = (sg) => add(V(-10, 1.5, sg * 11), V(2 * c - 6.5 * sn, 2 * sn + 6.5 * c, 0)), toe = V(18 * c - (2 * c - 6.5 * sn), 18 * sn - (2 * sn + 6.5 * c), 0);
    return ctBody({ pel: V(-47.5 + 12 * off, 84 - 7 * off, 0), th: -1 + 8 * off, aL: ank(-1), tL: toe, aR: ank(1), tR: toe, kL: V(1, 0, -0.1), kR: V(1, 0, 0.1),
      hL: hd, hR: add(hd, V(6.5, -1, 0)), eL: el, eR: el }); /* one arm lies over the other */
  }
  const tibWall = () => [box([CT_TW.x0, CT_TW.x1, 0, CT_TW.h, CT_TW.z0, CT_TW.z1], LAV, 0.45)];

  /* ── first step and change of direction ── */
  /* deceleration lunge: from an athletic stance a fast step forward with side s, braking low on that foot, hold, push back.
     Mistakes (mk): 0 the front knee caves in, 1 the chest pitches forward over the front foot, 2 the front heel comes up and
     the knee runs past the toes */
  const CT_DECEL = ctFrames([
    [0, { pel: V(-6, 82, 0), th: 18, aL: V(0, 8, -12), aR: V(0, 8, 12), tL: V(16, -6.5, -2), tR: V(16, -6.5, 2), hL: V(20, -38, 3), hR: V(20, -38, 3) }],
    [0.2, { pel: V(12, 84, 0), th: 26, aR: V(18, 24, 12), tR: V(14, -9, 0), aL: V(0, 11, -12), tL: V(13, -9.5, 0), hL: V(24, -34, 3), hR: V(-20, -42, 3) }],
    [0.45, { pel: V(30, 70, 0), th: 22, aR: V(72, 8, 12), tR: V(16, -6.5, 2), aL: V(-2, 15, -12), tL: V(11.5, -13, 0) }],
    [0.75, { pel: V(34, 58, 0), th: 16, hL: V(18, -34, 3), hR: V(-14, -44, 3) }],
    [0.88, { pel: V(10, 80, 0), th: 20, aR: V(30, 22, 12), tR: V(14, -9, 0), aL: V(-1, 11, -12), tL: V(13, -9.5, 0), hL: V(20, -38, 3), hR: V(20, -38, 3) }],
    [1, { pel: V(-6, 82, 0), th: 18, aR: V(0, 8, 12), tR: V(16, -6.5, 2), aL: V(0, 8, -12), tL: V(16, -6.5, -2) }],
  ]);
  function decelPose(e, s, m, t, rp, mk = 0) {
    const o = ctKey(e, CT_DECEL);
    if (m && mk === 0) o.kR = V(1, 0, lerp(0.15, -0.95, m));
    if (m && mk === 1) { o.th += 30 * m; o.pel = add(o.pel, V(12 * m, -2 * m, 0)); }
    if (m && mk === 2) { o.aR = add(o.aR, V(7 * m, 9 * m, 0)); o.tR = lv(o.tR, V(9, -15.5, 2), m); o.pel = add(o.pel, V(22 * m, 6 * m, 0)); }
    const P = ctBody(o);
    return s < 0 ? mirror(P) : P;
  }
  const defSlidePose = (e, s, m) => slidePose(e, s, m, { half: 30, y: 66, th: 26, hR: V(14, -24, 28), hL: V(18, 38, 6), eR: V(0, -1, 0.5), eL: V(0, -1, 1) });
  /* crossover start toward side s: pivot on that foot, open the hips, the other leg crosses in front and drives; hold the
     push, come back to the stance. Mistake: standing tall on the first step */
  const CT_CROSS = ctFrames([
    [0, { pel: V(-8, 76, 0), th: 24, yh: 0, ys: 0, aL: V(0, 8, -22), aR: V(0, 8, 22), tL: ctToe(-8), tR: ctToe(8), hL: V(20, -36, 3), hR: V(20, -36, 3) }],
    [0.25, { pel: V(-4, 78, 10), th: 26, yh: 45, ys: 55, aR: V(0, 11, 22), tR: ctToe(60, 3), aL: V(12, 28, 4), tL: ctToe(30, 3), hL: V(-22, -40, 3), hR: V(24, -34, 3) }],
    [0.5, { pel: V(0, 80, 36), th: 30, yh: 70, ys: 70, aL: V(6, 8, 58), tL: ctToe(75), aR: V(-2, 13, 22), tR: ctToe(60, 4.5), hL: V(-24, -40, 3), hR: V(26, -30, 3) }],
    [0.62, {}],
    [0.82, { pel: V(-6, 78, 14), th: 26, yh: 35, ys: 35, aL: V(10, 26, 8), tL: ctToe(30, 3), aR: V(0, 9, 22), tR: ctToe(30), hL: V(20, -36, 3), hR: V(20, -36, 3) }],
    [1, { pel: V(-8, 76, 0), th: 24, yh: 0, ys: 0, aL: V(0, 8, -22), tL: ctToe(-8), aR: V(0, 8, 22), tR: ctToe(8) }],
  ]);
  function crossPose(e, s, m) {
    const o = ctKey(e, CT_CROSS);
    if (m) { o.pel = add(o.pel, V(-4 * m, 10 * m, 0)); o.th -= 20 * m; }
    const P = ctBody(o);
    return s < 0 ? mirror(P) : P;
  }
  /* half-kneeling start, side s's foot in front: drive off it, the back knee comes through and the body stays leaning,
     two steps out, then back and down into the kneel. Mistake: standing tall before running */
  const CT_KNEEL = ctFrames([
    [0, { pel: V(-10, 50, 0), th: 20, aR: V(30, 8, 10), tR: V(16, -6.5, 0), aL: V(-50, 13, -10), tL: V(11, -11.5, 0), kL: V(0.2, -1, 0), kR: V(1, 0, 0.1), hL: V(22, -34, 3), hR: V(-16, -42, 3) }],
    [0.25, { pel: V(14, 72, 0), th: 42, aR: V(33, 12, 10), tR: V(13, -10.5, 0), aL: V(6, 34, -10), tL: V(10, -12, 0), kL: V(1, 0.3, 0), hL: V(-26, -38, 3), hR: V(24, -22, 3) }],
    [0.5, { pel: V(46, 82, 0), th: 38, aL: V(62, 10, -10), tL: V(14, -8.5, 0), aR: V(35, 14.5, 10), tR: V(11, -13, 0), hL: V(-26, -36, 3), hR: V(26, -24, 3) }],
    [0.62, { pel: V(34, 86, 0), th: 20, aL: V(34, 24, -10), tL: V(14, -9, 0), aR: V(30, 8, 10), tR: V(16, -6.5, 0), hL: V(4, -50, 3), hR: V(4, -50, 3) }],
    [0.75, { pel: V(10, 88, 0), th: 8, aL: V(-6, 8, -10), tL: V(16, -6.5, 0) }],
    [0.88, { pel: V(-4, 66, 0), th: 14, aL: V(-44, 18, -10), tL: V(12, -12, 0), kL: V(0.2, -1, 0), hL: V(14, -40, 3), hR: V(-8, -46, 3) }],
    [1, { pel: V(-10, 50, 0), th: 20, aL: V(-50, 13, -10), tL: V(11, -11.5, 0), hL: V(22, -34, 3), hR: V(-16, -42, 3) }],
  ]);
  function kneelPose(e, s, m) {
    const o = ctKey(e, CT_KNEEL);
    if (m) { o.th -= 30 * m; o.pel = add(o.pel, V(0, 12 * m, 0)); }
    const P = ctBody(o);
    return s < 0 ? mirror(P) : P;
  }

  /* ── anti-rotation core ── */
  /* Pallof press: side-on to a band anchored at chest height on side s, press the hands straight out from the chest and
     back. Mistake: the band turns the trunk toward the anchor */
  const CT_PAL = { z: 82, y: 122, h: 150 };
  function pallofPose(e, s, m) {
    const tw = 28 * m * e, hd = lv(V(14, -18, -15), V(48, -16, -15), e), el = V(0, -1, 0.4);
    const P = ctBody({ pel: V(-2, 88, 0), th: 2, ys: tw, yh: tw * 0.3, aL: V(0, 8, -15), aR: V(0, 8, 15), tL: ctToe(-6), tR: ctToe(6), hL: hd, hR: hd, eL: el, eR: el });
    return s < 0 ? mirror(P) : P;
  }
  const pallofPost = (P, s) => [post(0, s * CT_PAL.z, CT_PAL.h)];
  const pallofBand = (P, s) => { const a = V(0, CT_PAL.y, s * (CT_PAL.z - 4)), h = mid(P.L.hand, P.R.hand); return band([a, h], len(sub(h, a)) / 120); };
  /* rotational medicine-ball throw, the wall on the figure's left for side +1: load the ball to the far hip, turn the hips
     first and sling it at the wall, catch the rebound at the chest. P.ball is where the ball is. Mistake (at the load): only
     the arms turn, the hips stay square */
  const CT_MBW = { x0: -40, x1: 70, h: 170, z0: -130, z1: -122 };
  const CT_MB = ctFrames([
    [0, { pel: V(-6, 84, 0), th: 8, ys: 0, yh: 0, bf: 26, by: -16, aL: V(0, 8, -22), aR: V(0, 8, 22), tL: ctToe(-6), tR: ctToe(6) }],
    [0.4, { pel: V(-8, 80, 6), th: 14, ys: 70, yh: 35, bf: 20, by: -40 }],
    [0.58, { pel: V(-4, 84, -8), th: 8, ys: -80, yh: -50, bf: 46, by: -12, aR: V(0, 11, 22), tR: ctToe(-35, 3) }],
    [0.75, {}],
    [1, { pel: V(-6, 84, 0), th: 8, ys: 0, yh: 0, bf: 26, by: -16, aR: V(0, 8, 22), tR: ctToe(6) }],
  ]);
  const mbHold = (o) => { const fs = ctFwd(o.ys), sc = add(o.pel, mul(spine(o.th, fs), D.torso)); return add(add(sc, mul(fs, o.bf)), V(0, o.by, 0)); };
  function mbThrowPose(e, s, m) {
    const o = ctKey(e, CT_MB);
    if (m) { o.ys *= 1 - 0.7 * m; o.yh *= 1 - m; }
    const B = mbHold(o), ls = ctLat(o.ys), el = V(-0.3, -1, 0.5);
    Object.assign(o, { HL: add(B, mul(ls, -11)), HR: add(B, mul(ls, 11)), eL: el, eR: el });
    let P = ctBody(o), ball = B;
    if (e > 0.58 && e < 0.92) {
      const R = mbHold(ctKey(0.58, CT_MB)), C = mbHold(ctKey(0.92, CT_MB)), W = V(R.x + 6, R.y + 4, CT_MBW.z1 + 11);
      ball = e < 0.72 ? lv(R, W, (e - 0.58) / 0.14) : add(lv(W, C, (e - 0.72) / 0.2), V(0, 10 * Math.sin(Math.PI * (e - 0.72) / 0.2), 0));
    }
    if (s < 0) { P = mirror(P); ball = mz(ball); }
    P.ball = ball; P.spin = e * 9;
    return P;
  }
  const mbWallBox = (s) => [CT_MBW.x0, CT_MBW.x1, 0, CT_MBW.h, s > 0 ? CT_MBW.z0 : -CT_MBW.z1, s > 0 ? CT_MBW.z1 : -CT_MBW.z0];
  /* suitcase carry: one weight in side s's hand, walking in place, trunk tall and level, the free arm swinging. Mistake:
     leaning toward the weight */
  function carryPose(e, s, m, t) {
    const ph = t * 0.8, bob = Math.cos(ph * 4 * Math.PI), sw = Math.cos(ph * 2 * Math.PI);
    const leg = (sg) => { const u = (((ph + (sg > 0 ? 0 : 0.5)) % 1) + 1) % 1;
      if (u < 0.55) return { a: V(lerp(13, -13, u / 0.55), 8, sg * 10), t: V(16, -6.5, 0) };
      const k = (u - 0.55) / 0.45; return { a: V(lerp(-13, 13, ease(k)), 8 + 8 * Math.sin(Math.PI * k), sg * 10), t: V(16, -6.5 + 3 * Math.sin(Math.PI * k), 0) }; };
    const L = leg(-1), R = leg(1);
    const P = ctBody({ pel: V(0, 89.5 + 1.2 * bob, 0), th: 3, roll: 12 * m, aL: L.a, tL: L.t, aR: R.a, tR: R.t,
      hR: V(2, -53, 3), eR: V(-1, 0, 0.2), hL: V(4 + 12 * sw, -49, 4), eL: V(-1, 0, 0.3) });
    return s < 0 ? mirror(P) : P;
  }

  Object.assign(LIB, {
    /* ── RAMP warm-up ── */
    ankle_pogo: { name: "踝弹跳", pose: pogoPose, phases: [["con", "弹起", 0.3, 0, 1], ["ecc", "落下", 0.3, 1, 0]],
      muscles: ["腓肠肌", "比目鱼肌", "股四头肌"],
      cue: "双脚与髋同宽，膝盖微屈、不再往下蹲，只靠脚踝连续小幅地弹：前脚掌着地，脚跟不砸地，一碰地就弹起来。先跳低一点，节奏稳了再加高度。跟腱有旧伤的先别做；跟腱或小腿疼就停。",
      src: "依据：增强式（跳跃）训练让纵跳高度提高，反向跳平均约 8.7% [R59]（只读到摘要；没有单独看踝弹跳）；踝弹跳是常见的跳跃热身，没有找到专门研究它的论文",
      views: ["iso", "side"],
      hot: (P) => [{ on: "L.leg", seg: [P.L.ankle, P.L.knee], w: 5, a: 0.9 }, { on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.9 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.ankle, [-46, -22], "脚踝发力弹起", ORG], ["side", P.R.knee, [-46, -20], "膝盖微屈，不往下蹲", LIME]]
        : [["iso", P.R.toe, [-46, -12], "前脚掌着地", LIME], ["side", P.R.ankle, [-44, -26], "脚跟不砸地", LIME]],
      mistake: { view: "side", at: (W) => W.R.ankle, off: [-46, -34], text: "✕ 脚跟砸地、蹲太深", e: 0 } },
    lunge_twist: { name: "弓步转体", pose: lungeTwistPose, alt: true, repsMul: 2, altLab: ["右腿在前", "左腿在前"],
      order: "ecc", labels: { ecc: "弓步转体", hold: "停", con: "蹬回站直" }, tempo: "2/1/2",
      muscles: ["股四头肌", "臀大肌", "腹斜肌", "髂腰肌"],
      cue: "站直，双臂向前伸直、双手合在胸前；一条腿向前迈一大步成弓步，后膝往地面沉但不碰地，同时上身和手臂转向前腿那一侧，髋保持朝前；停一下，转回正前方，前脚蹬地收回站直，换另一条腿。前膝对准脚尖不内扣。膝盖疼就缩小步子、蹲浅一点，还疼就停。",
      src: "依据：没有找到专门研究弓步转体的论文；它是常见的动态热身动作。成套的热身计划（FIFA 11+）降低了青少年精英男篮球员的受伤率 [R38]（只读到摘要；看的是整套计划，不是这一个动作）",
      views: ["iso", "front"],
      hot: (P, s) => { const f = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg";
        return [{ on: key, seg: [f.knee, f.hip], w: 6, a: 0.8 }, { on: "torso", seg: [mid(P.pel, P.sc, 0.2), mid(P.pel, P.sc, 0.7)], w: 9, a: 0.55 }]; },
      notes: (P, k, s) => { const f = s > 0 ? P.R : P.L, fr = ["front", f.knee, [s > 0 ? -38 : 38, -26], "前膝对准脚尖", LIME];
        return k === "ecc" ? [["iso", P.sc, [-46, -20], "上身转向前腿", ORG], fr] : k === "hold" ? [["iso", (s > 0 ? P.L : P.R).knee, [-40, 16], "后膝悬空不着地", LIME], fr]
          : [["iso", f.hip, [-44, -24], "前脚蹬回站直", ORG], fr]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 前膝内扣", e: 1 } },
    lateral_shuffle: { name: "侧滑步", pose: shufflePose, alt: true, repsMul: 2, altLab: ["向右滑", "向左滑"],
      phases: [["con", "蹬地跨出", 0.35, 0, 0.55], ["ecc", "后脚跟上", 0.3, 0.55, 1]],
      muscles: ["臀中肌", "股四头肌", "臀大肌", "内收肌"],
      cue: "半蹲的运动姿态，两脚比肩宽，重心在前脚掌，背挺直；内侧脚蹬地，外侧脚往侧面跨一步，内侧脚马上跟上，两脚不并拢、不交叉，头和髋保持同一高度。先慢后快，左右来回。脚踝或膝盖不舒服就停。",
      src: "依据：没有找到专门研究侧滑步的论文；它是篮球防守的基本步法，放在热身里让髋、膝、踝先适应侧向移动。成套的热身计划（FIFA 11+）降低了青少年精英男篮球员的受伤率 [R38]（只读到摘要；看的是整套计划）",
      views: ["front", "iso"],
      hot: (P) => [{ on: "L.leg", dot: P.L.hip, r: 7 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 5, a: 0.6 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5, a: 0.6 }],
      notes: (P, k, s) => { const ld = s > 0 ? P.R : P.L, tr = s > 0 ? P.L : P.R;
        return k === "con" ? [["front", ld.ankle, [s > 0 ? -30 : 30, -44], "外侧脚先跨", ORG], ["iso", P.pel, [-46, -16], "臀部压低", LIME]]
          : [["front", tr.ankle, [s > 0 ? 34 : -34, -44], "跟上，两脚不并拢", LIME], ["iso", P.head, [-44, -8], "头的高度不变", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.L : W.R).knee, off: [0, -40], text: "✕ 起身、两脚并拢", e: 1 } },

    /* ── jumps: explosive phases are fixed, the toml only says how many ── */
    cmj: { name: "反向跳", pose: cmjPose, phases: [["ecc", "下蹲摆臂", 0.55, 0, 0.34], ["con", "向上爆发", 0.45, 0.34, 0.66], ["hold", "落地站稳", 1.2, 0.66, 1]],
      muscles: ["股四头肌", "臀大肌", "小腿", "腘绳肌"],
      cue: "双脚与髋同宽站直；手臂往后摆的同时快速下蹲到大约四分之一到半蹲，不停顿，立刻蹬地往上跳，手臂往上甩；落地时前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖。每次落稳再跳下一次。有髌腱炎或膝盖不稳先别跳；膝盖或跟腱疼就停。",
      src: "依据：增强式训练让纵跳高度平均提高，反向跳约 8.7%，带摆臂的反向跳约 7.5% [R59]；做过专门跳跃训练的女运动员膝伤率更低 [R37]（都只读到摘要；后者不是随机分组）",
      views: ["iso", "front"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.R.hand, [-44, 14], "手臂往后摆", LIME], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]]
        : k === "con" ? [["iso", P.R.hip, [-40, -30], "蹬地，手臂上甩", ORG], ["front", P.R.knee, [-34, -28], "膝对脚尖", LIME]]
        : [["iso", P.R.ankle, [-40, -26], "前脚掌先落，屈膝缓冲", LIME], ["front", P.L.knee, [34, -28], "膝盖别内扣", LIME]],
      mistakes: [{ view: "front", at: (W) => W.R.knee, off: [-38, -26], text: "✕ 落地膝内扣" },
        { view: "iso", at: (W) => W.L.knee, off: [56, 4], text: "✕ 直腿硬落地", e: 0.78 },
        { view: "iso", at: (W) => W.R.elbow, off: [-44, -6], text: "✕ 手臂没摆", e: 0.5 }] },
    box_jump: { name: "跳箱", pose: boxJumpPose,
      phases: [["ecc", "下蹲摆臂", 0.6, 0, 0.25], ["con", "跳上箱子", 0.5, 0.25, 0.55], ["hold", "箱上站稳", 1.0, 0.55, 0.8], ["ecc", "走下来", 1.4, 0.8, 1]],
      muscles: ["股四头肌", "臀大肌", "小腿", "腘绳肌"],
      cue: "站在箱子前大约一脚远；摆臂下蹲，向上、向前跳上箱子，双脚同时落在箱面中间，屈膝缓冲后站直；再一只脚一只脚地走下来，不要从箱子上往下跳。箱子选能轻松落稳的高度：落在箱上时不该比起跳时蹲得更深。膝盖或跟腱疼就停。",
      src: "依据：增强式训练提高了纵跳高度 [R59]（只读到摘要；跳箱是其中常见的一种，没有单独比较）；跳上去、走下来是常见做法，没有找到专门研究它的论文",
      views: ["iso", "side"], props: boxJumpProp, fitPts: () => boxPts(CT_BOX.x0, CT_BOX.x1, 0, CT_BOX.h, CT_BOX.z0, CT_BOX.z1),
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.R.hand, [-44, 14], "摆臂下蹲", LIME], ["side", P.R.ankle, [-40, -30], "一只脚一只脚走下来", LIME]]
        : k === "con" ? [["iso", P.R.hip, [-40, -30], "向上、向前跳", ORG], ["side", P.R.knee, [-40, -20], "双脚同时落箱", LIME]]
        : [["iso", P.R.knee, [34, -30], "屈膝缓冲再站直", LIME], ["side", P.R.knee, [-40, -20], "落得轻，不深蹲", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [-44, -30], text: "✕ 箱子太高，落成深蹲", e: 0.62 } },
    depth_jump: { name: "跳深", pose: depthJumpPose,
      phases: [["ecc", "迈下箱子", 0.7, 0, 0.3], ["con", "一触地就跳", 0.5, 0.3, 0.6], ["hold", "落地站稳", 1.0, 0.6, 0.85], ["ecc", "走回箱子上", 1.4, 0.85, 1]],
      muscles: ["股四头肌", "小腿", "臀大肌", "腘绳肌"],
      cue: "站在一个矮箱子上，向前迈出一步自然落下（不是往下跳）；双脚同时用前脚掌着地，一碰地就立刻往上跳到最高，触地越短越好；再落地屈膝站稳，走回箱子上。先把反向跳和跳箱练熟再做这个，每组次数少，每次都做到最好。膝盖或跟腱疼、落地站不稳就停。",
      src: "依据：跳深能提高跳跃能力，但普通跳跃和负重训练可能一样有用；这篇综述建议先练普通跳跃、再练负重、最后才加跳深，并指出跳深的技术是关键 [R60]；增强式训练让跳深成绩平均提高约 4.7% [R59]（都只读到摘要）",
      views: ["iso", "side"], props: depthBoxProp, fitPts: () => boxPts(CT_DJ.x0, CT_DJ.x1, 0, CT_DJ.h, CT_DJ.z0, CT_DJ.z1),
      hot: (P) => [{ on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.8 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.R.ankle, [-40, -30], "迈下去，不是跳下去", LIME], ["side", P.R.knee, [-40, -20], "双脚同时落地", LIME]]
        : k === "con" ? [["iso", P.R.ankle, [-40, -30], "一碰地就跳", ORG], ["side", P.R.knee, [-40, -20], "触地越短越好", LIME]]
        : [["iso", P.R.knee, [34, -30], "屈膝缓冲站稳", LIME], ["side", P.R.knee, [-40, -20], "膝对脚尖", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [-44, -30], text: "✕ 触地太久、蹲太深", e: 0.33 } },
    penultimate_step: { name: "助跑起跳倒数第二步", pose: penultPose, alt: true, altLab: ["右脚迈倒数第二步", "左脚迈倒数第二步"],
      phases: [["ecc", "倒数第二步：长而低", 0.8, 0, 0.3], ["ecc", "最后一步并脚", 0.4, 0.3, 0.5], ["con", "双脚起跳", 0.4, 0.5, 0.68], ["hold", "落地站稳", 0.9, 0.68, 0.85], ["hold", "走回起点", 1.6, 0.85, 1]],
      muscles: ["臀大肌", "股四头肌", "小腿", "腘绳肌"],
      cue: "走两三步助跑：倒数第二步迈得又长又低，脚跟先着地、髋往下沉，双臂往后摆；最后一步短而快，并到另一只脚旁边，双脚同时蹬地向上跳，手臂往上甩；落地屈膝站稳，再走回起点。先慢速走着练节奏，熟了再加速。单脚起跳（上篮）的倒数第二步也是这样。膝盖疼就停。",
      src: "依据：没有找到专门研究助跑起跳步法的论文；倒数第二步长而低、最后一步短而快，是跳高和篮球起跳常教的节奏，这里是实践做法",
      views: ["iso", "side"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }, { on: "R.leg", dot: P.R.hip, r: 7 }],
      notes: (P, k) => k === "ecc" ? [["side", P.pel, [-44, -34], "长步，髋往下沉", LIME], ["iso", P.R.hand, [-40, 16], "双臂往后摆", LIME]]
        : k === "con" ? [["side", P.pel, [-44, -34], "双脚蹬地，手臂上甩", ORG], ["iso", P.R.hip, [-40, -30], "向上跳", ORG]]
        : [["side", P.R.knee, [-44, -20], "屈膝缓冲站稳", LIME], ["iso", P.head, [-40, -10], "走回起点再来", LIME]],
      mistake: { view: "side", at: (W) => W.pel, off: [-46, -34], text: "✕ 步子短、髋没降", e: 0.3 } },
    single_leg_bound: { name: "单腿跨跳", pose: slBoundPose, perSide: ["右腿", "左腿"], unit: "条腿", props: slbMarks,
      phases: [["ecc", "单腿下沉", 0.6, 0, 0.3], ["con", "向前蹬出", 0.5, 0.3, 0.6], ["hold", "单腿落地站稳", 1.6, 0.6, 0.8], ["hold", "走回起点", 1.2, 0.8, 1]],
      muscles: ["臀大肌", "股四头肌", "臀中肌", "小腿"],
      cue: "单腿站，另一条腿屈膝离地；下沉后向前上方蹬出去，用同一条腿落地：前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖，单腿站稳 2 秒，再走回起点。先跳近一点，稳了再加距离。落不稳、膝盖往里倒，或者膝盖、跟腱疼就停。",
      src: "依据：增强式训练提高了纵跳高度 [R59]；做过专门跳跃训练的女运动员膝伤率更低 [R37]（都只读到摘要；后者不是随机分组）；单腿跨跳本身没有找到专门研究它的论文",
      views: ["iso", "front"],
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.knee, st.hip], w: 6, a: 0.85 }, { on: key, dot: st.hip, r: 7.5 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L, fr = ["front", st.knee, [s > 0 ? -36 : 36, -28], "膝对脚尖", LIME];
        return k === "ecc" ? [["iso", P.pel, [-44, -24], "臀部往后坐", LIME], fr] : k === "con" ? [["iso", st.hip, [-44, -26], "向前上方蹬出", ORG], fr]
          : [["iso", st.knee, [36, -24], "同一条腿落地站稳", LIME], ["front", st.knee, [s > 0 ? -36 : 36, -28], "膝盖不往里倒", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 落地膝内扣", e: 0.68 } },
    tuck_jump: { name: "团身跳", pose: tuckPose, phases: [["ecc", "下沉", 0.5, 0, 0.34], ["con", "起跳收膝", 0.55, 0.34, 0.66], ["hold", "轻落地", 1.1, 0.66, 1]],
      muscles: ["股四头肌", "髂腰肌", "臀大肌", "小腿", "腹直肌"],
      cue: "双脚与髋同宽；下沉后向上跳，到最高点把两个膝盖往胸口提，上身保持直立，双手可以往前碰一下膝盖；落地前把腿伸开，前脚掌先着地，屈膝缓冲，膝盖对准脚尖。先一次一次地跳、每次落稳，稳了再连跳。有髌腱炎先别跳；膝盖疼或者落地站不稳就停。",
      src: "依据：增强式训练提高了纵跳高度 [R59]（只读到摘要）；团身跳本身没有找到专门研究它的论文",
      views: ["iso", "side"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }, { on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.5)], w: 7, a: 0.5 }],
      notes: (P, k) => k === "ecc" ? [["iso", P.pel, [-44, -20], "下沉蓄力", LIME], ["side", P.R.knee, [-40, -20], "膝对脚尖", LIME]]
        : k === "con" ? [["iso", P.R.knee, [36, -24], "膝盖提到胸口", ORG], ["side", P.sc, [-44, -20], "上身保持直立", LIME]]
        : [["iso", P.R.ankle, [-40, -26], "前脚掌先落，屈膝缓冲", LIME], ["side", P.R.knee, [-40, -20], "落稳再跳", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-46, -24], text: "✕ 弯腰去够膝盖", e: 0.5 } },

    /* ── landing and knee armour ── */
    spanish_squat: { name: "西班牙蹲", pose: spanishPose, muscles: ["股四头肌", "臀大肌"],
      cue: "把一根很粗的弹力带固定在身前膝盖高度的柱子或架子上，两腿套进去，让带子勒在膝盖后侧；往后退到带子绷紧，再往后坐，小腿一直保持竖直，蹲到大腿接近水平，上身直立，双手前伸，保持住、正常呼吸。膝盖前面疼得比开始时明显就站高一点；越蹲越疼或者第二天更疼就停。",
      src: "依据：一次等长收缩当场减轻了髌腱痛，至少维持 45 分钟 [R35]（只读到摘要；6 名排球运动员在实验室里做的，不是西班牙蹲）；西班牙蹲本身没有找到专门研究它的论文",
      views: ["iso", "side"], props: spanProp,
      fitPts: () => boxPts(CT_POST.x - 4, CT_POST.x + 4, 0, CT_POST.h, -4, 4),
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.85 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.85 }],
      cycle: (P) => [["side", mid(P.R.knee, P.R.ankle), [-50, -10], "小腿保持竖直", ORG], ["iso", P.pel, [-46, -18], "臀部往后坐进带子", LIME],
        ["iso", P.R.knee, [36, -26], "带子勒在膝盖后侧", LIME], ["side", P.sc, [-44, -20], "上身直立，正常呼吸", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [-50, -26], text: "✕ 膝盖往前跑、小腿没竖直" } },
    slant_board_squat: { name: "斜板单腿蹲", pose: slantPose, perSide: ["右腿", "左腿"], unit: "条腿",
      order: "ecc", labels: { ecc: "单腿慢蹲", hold: "停", con: "站起" }, tempo: "3/1/2",
      muscles: ["股四头肌", "臀大肌"],
      cue: "单脚站在约 25° 的斜板上，脚跟在高处、脚尖朝下坡，另一只脚离开斜板；上身直立，用 3 秒慢慢蹲到能控制的深度，膝盖对准脚尖、可以超过脚尖，停一下再站起来（可以用另一条腿帮忙）。髌腱有一点疼可以继续；越做越疼或者第二天更疼就减量，疼得厉害就停。",
      src: "依据：在 25° 斜板上做离心深蹲，比平地深蹲更能减轻髌腱痛 [R62]（17 名患者的非随机预试验）；斜板离心深蹲和重负荷慢速力量训练都改善了髌腱病 [R63]；斜板 15° 以上时，单腿蹲的膝关节力矩增加约 40%，髋和踝的力矩下降 [R64]（5 人）（以上只读到摘要）",
      views: ["iso", "side"], props: slantProp,
      hot: (P, s) => { const st = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [st.knee, st.hip], w: 6, a: 0.85 }, { on: key, dot: st.knee, r: 6 }]; },
      notes: (P, k, s) => { const st = s > 0 ? P.R : P.L;
        return k === "ecc" ? [["iso", P.pel, [-44, -24], "3 秒慢慢蹲", LIME], ["side", st.knee, [-44, -22], "膝盖可以过脚尖", LIME]]
          : k === "hold" ? [["iso", st.knee, [36, -26], "膝对脚尖", LIME], ["side", P.sc, [-44, -20], "上身直立", LIME]]
          : [["iso", st.hip, [-44, -24], "腿发力站起", ORG], ["side", st.ankle, [-44, -26], "脚跟踩实斜板", LIME]]; },
      mistakes: [{ view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-44, -24], text: "✕ 膝盖内扣" },
        { view: "side", at: (W) => W.sc, off: [-46, -22], text: "✕ 屁股后坐、上身前趴" }] },
    nordic_curl: { name: "北欧腿弯举", pose: nordicPose, order: "ecc", labels: { ecc: "慢慢前倒", hold: "手撑住", con: "推回跪直" }, tempo: "4/1/2",
      muscles: ["腘绳肌", "腓肠肌", "臀大肌"],
      cue: "跪在软垫上，脚踝固定在重物或器械下面，或请人按住；从膝盖到头保持一条直线，臀部夹紧，用大腿后侧刹住，尽量慢地往前倒；刹不住时双手撑地接住，再用手推回跪直。刚开始只倒一小段也行，每组少做几次：练完一两天大腿后侧会很酸。大腿后侧拉伤还没好就先别做；练的时候大腿后侧突然刺痛就停。",
      src: "依据：包含北欧腿弯举的预防计划，大约让腘绳肌拉伤减少了一半 [R61]（只读到摘要；荟萃分析看的是包含它的整套计划）",
      views: ["iso", "side"], props: nordicPad, fore: nordicRoller,
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.9 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.9 }],
      notes: (P, k) => k === "ecc" ? [["iso", mid(P.R.knee, P.R.hip), [-40, -30], "大腿后侧刹住", ORG], ["side", mid(P.pel, P.sc), [-30, -40], "膝到头一条直线", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [30, -30], "双手撑地接住", LIME], ["side", P.pel, [-40, -30], "臀部夹紧", LIME]]
        : [["iso", P.R.hand, [30, -30], "用手推回跪直", LIME], ["side", mid(P.pel, P.sc), [-30, -40], "身体一条线", LIME]],
      mistakes: [{ view: "side", at: (W) => W.pel, off: [-44, -34], text: "✕ 屁股往后撅、髋弯了", e: 0.6 },
        { view: "iso", at: (W) => mid(W.pel, W.sc), off: [-48, 44], text: "✕ 倒得太快、砸到地上", e: 1 },
        { view: "side", at: (W) => mid(W.pel, W.sc, 0.25), off: [-84, -52], text: "✕ 塌腰挺肚子", e: 0.6 }] },
    bent_knee_calf_raise: { name: "屈膝提踵", pose: bkCalfPose, order: "con", labels: { con: "踮起", hold: "停", ecc: "慢放" }, tempo: "2/1/2",
      muscles: ["比目鱼肌", "腓肠肌"],
      cue: "双脚与髋同宽，膝盖弯着（大约 45°）并一直保持这个角度，手叉腰或扶墙；脚跟直上直下踮到最高，停一下，再慢慢放下。整个过程膝盖角度不变，不靠上下颠。站在台阶边缘可以加大幅度。跟腱疼就停。",
      src: "依据：屈膝 45° 提踵时，比目鱼肌的活动比直膝时稍多、腓肠肌稍少 [R68]（48 名成人；只读到摘要）；提踵时小腿肌肉的肌电 [R23]",
      views: ["iso", "side"],
      hot: (P) => [{ on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.9 }, { on: "L.leg", seg: [P.L.ankle, P.L.knee], w: 5, a: 0.9 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.ankle, [-44, -26], "小腿发力踮到顶", ORG], ["side", P.R.knee, [-44, -22], "膝盖一直弯着", LIME]]
        : k === "hold" ? [["iso", P.R.ankle, [-44, -26], "顶端停住", LIME], ["side", P.R.knee, [-44, -22], "膝盖角度不变", LIME]]
        : [["iso", P.R.ankle, [-44, -26], "慢慢放下", LIME], ["side", P.R.knee, [-44, -22], "膝盖一直弯着", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [-44, -26], text: "✕ 膝盖伸直了", e: 1 } },
    tib_raise: { name: "胫骨前肌抬", pose: tibPose, order: "con", labels: { con: "勾起脚尖", hold: "停", ecc: "慢慢放下" }, tempo: "2/1/1",
      muscles: ["胫骨前肌", "趾长伸肌"],
      cue: "背靠墙站，脚跟离墙大约一脚半远，臀部和上背贴住墙；脚跟踩地不动，把脚尖往小腿方向勾到最高，停一下，再慢慢放下，脚尖快碰地时再勾起。脚离墙越远越难。小腿前侧疼就停。",
      src: "依据：没有找到专门研究它的论文；它练小腿前侧，和练小腿后侧的提踵相对，是常见的辅助练习",
      views: ["iso", "side"], props: tibWall, fitPts: () => boxPts(CT_TW.x0, CT_TW.x1, 0, CT_TW.h, CT_TW.z0, CT_TW.z1),
      hot: (P) => [{ on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.9 }, { on: "L.leg", seg: [P.L.ankle, P.L.knee], w: 5, a: 0.9 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.toe, [-40, -30], "脚尖勾向小腿", ORG], ["side", P.pel, [40, -30], "臀部贴墙", LIME]]
        : k === "hold" ? [["iso", P.R.toe, [-40, -30], "勾到最高停一下", LIME], ["side", P.R.ankle, [-40, -30], "脚跟踩地不动", LIME]]
        : [["iso", P.R.toe, [-40, -30], "慢慢放下", LIME], ["side", P.R.ankle, [-40, -30], "脚跟踩地不动", LIME]],
      mistake: { view: "side", at: (W) => W.pel, off: [40, -30], text: "✕ 屁股离墙、屈膝借力", e: 1 } },

    /* ── first step and change of direction ── */
    decel_lunge: { name: "急停弓步", pose: decelPose, alt: true, repsMul: 2, altLab: ["右脚踩停", "左脚踩停"],
      phases: [["con", "向前冲一步", 0.45, 0, 0.45], ["ecc", "急停下沉", 0.35, 0.45, 0.75], ["hold", "稳住", 1.2, 0.75, 0.75], ["con", "蹬回起点", 0.8, 0.75, 1]],
      muscles: ["股四头肌", "臀大肌", "腘绳肌", "臀中肌"],
      cue: "运动姿态站好，向前快速冲出一大步，前脚全脚掌踩实，髋往下沉、往后坐，用前腿刹住；上身稍微前倾但不往前扑，前膝对准脚尖，稳住 1–2 秒，再蹬回起点，左右交替。先慢速练刹车，稳了再加快。膝盖疼或者刹不住就停。",
      src: "依据：变向越急、越快，膝关节受力越大，减速是其中的关键 [R65]（只读到摘要）；急停弓步是练减速的常见做法，没有找到专门研究它的论文",
      views: ["iso", "front"],
      hot: (P, s) => { const f = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [f.knee, f.hip], w: 6, a: 0.85 }, { on: key, dot: f.hip, r: 7 }]; },
      notes: (P, k, s) => { const f = s > 0 ? P.R : P.L, fr = ["front", f.knee, [s > 0 ? -38 : 38, -26], "前膝对准脚尖", LIME];
        return k === "con" ? [["iso", P.pel, [-44, -26], "快速冲出一步", ORG], fr] : k === "ecc" ? [["iso", f.hip, [-44, -24], "髋下沉，前腿刹住", ORG], fr]
          : [["iso", P.sc, [-44, -22], "稳住，胸口不往前扑", LIME], fr]; },
      mistakes: [{ view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-38, -26], text: "✕ 前膝内扣", e: 0.75 },
        { view: "iso", at: (W) => W.sc, off: [-46, -22], text: "✕ 上身往前扑", e: 0.75 },
        { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).ankle, off: [-18, 30], text: "✕ 前脚跟离地", e: 0.75 }] },
    defensive_slide: { name: "防守滑步", pose: defSlidePose, alt: true, repsMul: 2, altLab: ["向右滑", "向左滑"],
      phases: [["con", "蹬地滑出", 0.4, 0, 0.55], ["ecc", "后脚跟上", 0.35, 0.55, 1]],
      muscles: ["臀中肌", "臀大肌", "股四头肌", "内收肌"],
      cue: "两脚比肩宽很多，屈髋屈膝把重心压低，背挺直、抬头看前方，双手张开（一只手高、一只手低）；朝移动方向的脚先迈，另一只脚蹬地推过去再跟上，两脚不并拢、不交叉，头的高度不变。累到姿态变高就先停一下。脚踝、膝盖或腹股沟疼就停。",
      src: "依据：没有找到专门研究防守滑步的论文；这是篮球的基本防守步法，这里练的是侧向蹬地时髋、膝的控制",
      views: ["front", "iso"],
      hot: (P) => [{ on: "L.leg", dot: P.L.hip, r: 7 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 5, a: 0.6 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5, a: 0.6 }],
      notes: (P, k, s) => { const ld = s > 0 ? P.R : P.L, tr = s > 0 ? P.L : P.R;
        return k === "con" ? [["front", tr.knee, [s > 0 ? 34 : -34, -40], "后脚蹬地推过去", ORG], ["iso", P.pel, [-46, -16], "重心压低", LIME]]
          : [["front", ld.hand, [s > 0 ? -20 : 20, -30], "双手张开", LIME], ["iso", P.head, [-44, -8], "头的高度不变", LIME]]; },
      mistake: { view: "front", at: (W) => W.pel, off: [-30, 34], text: "✕ 站高了、手放下来", e: 1 } },
    crossover_start: { name: "交叉步启动", pose: crossPose, alt: true, repsMul: 2, altLab: ["向右启动", "向左启动"],
      phases: [["con", "转髋交叉迈步", 0.5, 0, 0.5], ["hold", "蹬出去", 0.4, 0.5, 0.62], ["ecc", "回到准备姿势", 0.9, 0.62, 1]],
      muscles: ["臀大肌", "髂腰肌", "股四头肌", "臀中肌", "腹斜肌"],
      cue: "运动姿态站好；要往右走，就以右脚前脚掌为轴，把右脚和髋转向右边，左腿从身体前面交叉迈过去，左膝往前上方提，落地后用力蹬出去；上身保持低，往移动方向倾。先慢做，节奏对了再加速；每次回到准备姿势，左右交替。膝盖或脚踝疼就停。",
      src: "依据：侧步、交叉步和分腿步几种变向技术的力学差别和教学要点 [R66]（只读到摘要）",
      views: ["iso", "front"],
      hot: (P) => [{ on: "L.leg", dot: P.L.hip, r: 7 }, { on: "R.leg", dot: P.R.hip, r: 7 }, { on: "torso", seg: [P.pel, mid(P.pel, P.sc, 0.6)], w: 8, a: 0.5 }],
      notes: (P, k, s) => { const pv = s > 0 ? P.R : P.L, cr = s > 0 ? P.L : P.R;
        return k === "con" ? [["iso", pv.ankle, [40, -10], "前脚掌转、髋打开", ORG], ["front", cr.knee, [s > 0 ? -30 : 30, -34], "后腿从前面交叉", LIME]]
          : k === "hold" ? [["iso", P.pel, [-44, -24], "上身低，往前倾", LIME], ["front", pv.ankle, [s > 0 ? 34 : -34, -34], "蹬出去", ORG]]
          : [["iso", P.pel, [-44, -24], "回到准备姿势", LIME], ["front", P.pel, [0, -60], "换另一边", LIME]]; },
      mistake: { view: "iso", at: (W) => W.sc, off: [-46, -22], text: "✕ 一迈步就站直了", e: 0.5 } },
    half_kneel_start: { name: "半跪启动", pose: kneelPose, perSide: ["右脚在前", "左脚在前"], unit: "侧",
      phases: [["hold", "半跪准备", 0.8, 0, 0], ["con", "蹬地冲出", 0.6, 0, 0.5], ["ecc", "走回半跪", 1.8, 0.5, 1]],
      muscles: ["臀大肌", "股四头肌", "髂腰肌", "小腿"],
      cue: "半跪：前脚全脚掌踩地，后膝着地，后脚脚尖勾住地面，上身稍微前倾，手臂一前一后摆好；用前脚猛蹬地，后腿膝盖往前提，身体保持前倾冲出两三步，不要先站直再跑。走回来重新跪好再做下一次。跪着膝盖疼就垫软垫；髋前侧或大腿后侧发紧、疼就停。",
      src: "依据：没有找到专门研究半跪启动的论文；它把加速的第一步单独拿出来练，是常见的启动练习",
      views: ["iso", "side"],
      hot: (P, s) => { const f = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [f.knee, f.hip], w: 6, a: 0.85 }, { on: key, dot: f.hip, r: 7 }]; },
      notes: (P, k, s) => { const f = s > 0 ? P.R : P.L, b = s > 0 ? P.L : P.R;
        return k === "hold" ? [["iso", b.knee, [-40, 16], "后膝着地，脚尖勾地", LIME], ["side", P.sc, [-44, -20], "上身稍微前倾", LIME]]
          : k === "con" ? [["iso", f.ankle, [-44, -20], "前脚猛蹬地", ORG], ["side", P.sc, [-44, -20], "保持前倾冲出去", LIME]]
          : [["iso", P.pel, [-44, -24], "走回来重新跪好", LIME], ["side", P.pel, [-44, -24], "重新跪好", LIME]]; },
      mistake: { view: "side", at: (W) => W.sc, off: [-46, -22], text: "✕ 先站直了再跑", e: 0.3 } },

    /* ── anti-rotation core ── */
    pallof_press: { name: "帕洛夫推", pose: pallofPose, perSide: ["固定点在右", "固定点在左"], unit: "侧",
      order: "con", labels: { con: "推出去", hold: "停住不转", ecc: "收回胸前" }, tempo: "1/2/1",
      muscles: ["腹斜肌", "腹横肌", "腹直肌", "臀中肌"],
      cue: "侧对弹力带的固定点站好，固定点和胸口一样高；双手握住带子贴在胸前，两脚与肩同宽、膝盖微屈，收紧腹部；把手直直推到胸前正前方，停 2 秒，身体不被带子拉着转，再收回胸前。拉不住就站得离固定点近一点，或换细一点的带子。腰疼就停。",
      src: "依据：没有找到专门研究帕洛夫推的论文；抗旋转属于脊柱稳定练习，进阶思路参考 [R15]（只读到摘要）",
      views: ["iso", "front"], props: pallofPost, fore: pallofBand,
      fitPts: (P, s) => boxPts(-4, 4, 0, CT_PAL.h, s * CT_PAL.z - 4, s * CT_PAL.z + 4),
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.1), mid(P.pel, P.sc, 0.7)], w: 11, a: 0.75 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [30, -30], "手直直推出去", ORG], ["front", P.sc, [-40, -30], "身体不转", LIME]]
        : k === "hold" ? [["iso", P.pel, [-44, -20], "收紧腹部，停 2 秒", ORG], ["front", P.sc, [-40, -30], "肩膀朝前", LIME]]
        : [["iso", P.R.hand, [30, -30], "收回胸前", LIME], ["front", P.sc, [-40, -30], "身体不转", LIME]],
      mistake: { view: "front", at: (W) => W.sc, off: [-46, -30], text: "✕ 身体被带子拉着转", e: 1 } },
    med_ball_rotational_throw: { name: "药球转体砸墙", pose: mbThrowPose, perSide: ["墙在左边", "墙在右边"], unit: "侧",
      phases: [["ecc", "转体蓄力", 0.7, 0, 0.4], ["con", "转髋甩出", 0.35, 0.4, 0.58], ["hold", "接住反弹", 1.2, 0.58, 1]],
      muscles: ["腹斜肌", "臀大肌", "背阔肌", "三角肌"],
      cue: "侧对墙站，离墙一两米，两脚比肩宽、膝盖微屈，双手把软药球抱在胸前；先把球转到离墙远的那一侧髋旁，后脚蹬地、髋先转，带动上身和手臂把球甩向墙，接住弹回来的球再做下一次。用轻的软药球，球太重就会变成用腰硬扭。腰或肩疼就停。",
      src: "依据：12 周加练药球的高中棒球运动员，躯干转体力量提高得更多 [R69]（49 人的随机对照试验；只读到摘要）",
      views: ["iso", "front"],
      props: (P, s) => [box(mbWallBox(s), LAV, 0.45)], fore: (P) => [ball(P.ball, 11, P.spin || 0)],
      fitPts: (P, s) => { const b = mbWallBox(s); return boxPts(...b); },
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.1), mid(P.pel, P.sc, 0.7)], w: 10, a: 0.75 }, { on: "L.leg", dot: P.L.hip, r: 6.5 }, { on: "R.leg", dot: P.R.hip, r: 6.5 }],
      notes: (P, k, s) => { const bk = s > 0 ? P.R : P.L;
        return k === "ecc" ? [["iso", P.ball, [36, -20], "球转到后侧髋旁", LIME], ["front", P.pel, [0, -60], "膝盖微屈", LIME]]
          : k === "con" ? [["iso", bk.hip, [40, -20], "后脚蹬地、髋先转", ORG], ["front", P.sc, [0, -60], "带动上身甩出", ORG]]
          : [["iso", P.ball, [-40, -24], "接住弹回的球", LIME], ["front", P.sc, [0, -60], "回到胸前", LIME]]; },
      mistake: { view: "iso", at: (W) => W.pel, off: [-46, -20], text: "✕ 只用手臂，髋没转", e: 0.4 } },
    suitcase_carry: { name: "单侧负重行走", pose: carryPose, perSide: ["右手提", "左手提"],
      muscles: ["腹斜肌", "腰方肌", "臀中肌", "前臂屈肌"],
      cue: "一只手提一只较重的哑铃或壶铃垂在身体侧面，另一只手自然摆动；站直，肩膀放平，不往负重那边歪，也不往另一边倒；小步慢慢走，正常呼吸。走完一侧换手。腰疼或者握不住了就放下。",
      src: "依据：几种大力士项目（包括单侧负重行走）对躯干肌肉的要求和常规举重不一样 [R67]（只读到摘要）",
      views: ["iso", "front"], fore: (P, s) => dumbbell((s > 0 ? P.R : P.L).hand, V(1, 0, 0)),
      hot: (P, s) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.1), mid(P.pel, P.sc, 0.7)], w: 10, a: 0.7 }, { on: s > 0 ? "R.arm" : "L.arm", seg: [(s > 0 ? P.R : P.L).elbow, (s > 0 ? P.R : P.L).hand], w: 4.5, a: 0.8 }],
      cycle: (P) => [["front", P.sc, [-44, -30], "站直，不往一边歪", ORG], ["iso", P.R.sh, [-44, -26], "肩膀放平", LIME],
        ["iso", P.pel, [-44, -20], "小步慢慢走", LIME], ["front", P.head, [-40, -16], "正常呼吸", LIME]],
      mistake: { view: "front", at: (W) => W.sc, off: [-46, -30], text: "✕ 身体往负重一侧歪" } },
  });
/* ── iron gym (铁馆): barbell, bench, rack and cable lifts for muscle growth. Poses here, doses in strength/strength.toml.
     Standing moves face +x like the lifts; the side view's camera sits on the figure's right. A pose that holds a barbell sets
     P.bar ({ c, u }); props draw the far half of the kit behind the figure and fore the near half over it. The kit's corners
     go into P.L / P.R (keys k0, k1, …) so each view's box takes them in. Feet stand with the ankles at x −5, so mid-foot is
     at x 0: the bar of a squat or a pull stays over it. ── */
  const IR_ANK = -5;
  const irc = (x) => Math.min(1, Math.max(0, x));
  /* a body from world points: pel, sc, head (default in line with the trunk); ankles aL/aR with toe offsets tL/tR (default
     flat, pointing +x) and knee poles kL/kR; hands HL/HR with elbow poles eL/eR (world directions) */
  function irBody(o) {
    const lat = o.lat || V(0, 0, 1), up = norm(sub(o.sc, o.pel)), side = (k, sg) => {
      const a = o["a" + k];
      return { ankle: a, toe: add(a, o["t" + k] || V(16, -6.5, 0)), kp: o["k" + k] || V(1, 0, sg * 0.15), hand: o["H" + k], ep: o["e" + k] || V(-1, -0.3, sg * 0.4) };
    };
    return build({ pel: o.pel, sc: o.sc, lat, head: o.head || add(o.sc, mul(up, 19)), L: side("L", -1), R: side("R", 1) });
  }
  /* the trunk direction at pitch th (deg, + forward) and the point on the trunk a fraction f of the way up, pushed out
     along its front (+) or back (−) by n */
  const irUp = (th) => V(Math.sin(th * deg), Math.cos(th * deg), 0), irFront = (th) => V(Math.cos(th * deg), -Math.sin(th * deg), 0);
  const irOn = (pel, th, f, n) => add(add(pel, mul(irUp(th), D.torso * f)), mul(irFront(th), n));
  /* a rounded back, shown with a straight trunk: the shoulders come down and forward (the chord from pelvis to shoulders
     shortens and pitches over by a·14°) and the head drops */
  function irRound(pel, sc, a) {
    const v = sub(sc, pel), b = 14 * a * deg, r = V(v.x * Math.cos(b) + v.y * Math.sin(b), -v.x * Math.sin(b) + v.y * Math.cos(b), v.z);
    const s2 = add(pel, mul(r, 1 - 0.1 * a)), u = norm(r), c = Math.cos(28 * a * deg), s = Math.sin(28 * a * deg);
    return { sc: s2, head: add(s2, mul(V(u.x * c + u.y * s, -u.x * s + u.y * c, 0), 19)) };
  }
  /* kit points into the pose (for the view boxes), and the bar */
  function irKit(P, pts, bar) {
    pts.forEach((q, i) => (P[i % 2 ? "R" : "L"]["k" + i] = q));
    if (bar) P.bar = bar;
    return P;
  }
  const irBar = (P) => (P.bar ? barbell(P.bar) : []);
  /* hands on a bar along z: the bar's centre c, half the grip g */
  const irGrip = (c, g) => [add(c, V(0, 0, -g)), add(c, V(0, 0, g))];
  /* the shoulders over a bar held in straight arms: the centre of the shoulders sx ahead of the bar, the hands g out */
  const irHang = (bar, sx, g) => V(bar.x + sx, bar.y + Math.sqrt(Math.max(0, 53.4 * 53.4 - sx * sx - (g - D.shW) ** 2)), 0);
  const irFeet = (w = 11, x = IR_ANK) => ({ aL: V(x, 8, -w), aR: V(x, 8, w), tL: V(16, -6.5, -2), tR: V(16, -6.5, 2) });

  /* ── the six key barbell lifts ── */
  /* back squat (high bar): the bar on the upper back stays over mid-foot all the way down; e 0 standing … 1 thighs level.
     Mistakes (mk): 0 the knees cave in, 1 the heels lift and the knees run forward, 2 the pelvis tucks under and the low
     back rounds at the bottom */
  function backSquatPose(e, s, m, t, rp, mk = 0) {
    const cave = mk === 0 ? m : 0, heel = mk === 1 ? m * e : 0, wink = mk === 2 ? m * e : 0;
    const th = lerp(6, 42, e) - 8 * heel, py = lerp(91, 47, e) + 4 * heel - 3 * wink;
    const barOff = (a) => add(mul(irUp(a), D.torso - 4), mul(irFront(a), -7));
    let pel = V(-barOff(th).x + 14 * heel, py, 0), sc = add(pel, mul(irUp(th), D.torso)), head = null;
    if (wink) { pel = add(pel, V(6 * wink, -2 * wink, 0)); const r = irRound(pel, add(pel, mul(irUp(th), D.torso)), 1.8 * wink); sc = r.sc; head = r.head; }
    const bar = add(sc, sub(barOff(th), mul(irUp(th), D.torso))), f = irFeet(13), [HL, HR] = irGrip(bar, 38);
    const ank = (sg) => V(IR_ANK + 5 * heel, 8 + 11 * heel, sg * 13), toe = (z) => V(16 - 5 * heel, -6.5 - 11 * heel, z);
    const P = irBody({ pel, sc, head: head || add(sc, mul(irUp(th * 0.55), 19)), aL: ank(-1), aR: ank(1), tL: toe(f.tL.z), tR: toe(f.tR.z),
      kL: V(1, 0, lerp(-0.25, 0.9, cave)), kR: V(1, 0, lerp(0.25, -0.9, cave)), HL, HR, eL: V(-0.5, -1, -0.5), eR: V(-0.5, -1, 0.5) });
    return irKit(P, [...rackPts(), ...barbellPts(barOf(HL, HR))], barOf(HL, HR));
  }
  const squatProp = (P) => [...rack(), ...irBar(P)];

  /* deadlift: a timeline. e 1 set up over the bar on the floor (站位), 1 → .92 brace: hips settle, chest up (绷紧), .92 → 0
     the pull to lockout (发力), 0 lockout (锁定), 0 → 1 back down to the floor (下放). The shoulders stay over the bar and
     the bar stays over mid-foot. Mistakes (mk): 0 the bar drifts away from the legs, 1 the back rounds, 2 the hips shoot up
     first */
  const DL_LOCK = 143 - Math.sqrt(53.4 * 53.4 - 81 - 36);
  function deadliftPose(e, s, m, t, rp, mk = 0) {
    const brace = e > 0.92 ? (1 - e) / 0.08 : 1, q = Math.min(1, e / 0.92), drift = mk === 0 ? m : 0, round = mk === 1 ? m : 0, shoot = mk === 2 ? m : 0;
    const by = lerp(DL_LOCK, BB.r, q), bx = 13 * drift * Math.sin(Math.PI * q);
    let th = e > 0.92 ? lerp(66, 60, brace) : lerp(0, 60, Math.sqrt(q)), sx = e > 0.92 ? lerp(6, 3, brace) : lerp(-9, 3, q);
    th += 16 * shoot * Math.sin(Math.PI * Math.min(1, q * 1.15)) + 8 * drift * Math.sin(Math.PI * q);
    sx += 6 * drift * Math.sin(Math.PI * q);
    const bar = V(bx, by, 0), sc0 = irHang(bar, sx, 24), pel = sub(sc0, mul(irUp(th), D.torso));
    const r = round ? irRound(pel, sc0, round) : { sc: sc0, head: add(sc0, mul(irUp(th * 0.8), 19)) };
    const [HL, HR] = irGrip(bar, 25);
    const P = irBody({ pel, sc: r.sc, head: r.head, ...irFeet(10.5), kL: V(1, 0, -0.12), kR: V(1, 0, 0.12), HL, HR, eL: V(-1, 0, -0.3), eR: V(-1, 0, 0.3) });   /* the knees stay between the arms */
    return irKit(P, barbellPts(barOf(HL, HR)), barOf(HL, HR));
  }

  /* Romanian deadlift: from standing the hips push back with the knees softly bent (the hip-to-ankle distance hardly
     changes), the bar slides down the thighs to just below the knees. e 0 standing … 1 the bottom. Mistakes (mk): 0 the knees
     bend into a squat, 1 the back rounds, 2 the bar drifts forward */
  function rdlBarPose(e, s, m, t, rp, mk = 0) {
    const sq = mk === 0 ? m * e : 0, round = mk === 1 ? m * e : 0, drift = mk === 2 ? m * e : 0;
    const th = lerp(0, 76, e) - 26 * sq, sx = lerp(-9, 3, e) + 12 * drift, Dh = 84 - 22 * sq;
    const px = sx - D.torso * Math.sin(th * deg), pel = V(px, 8 + Math.sqrt(Dh * Dh - (px - IR_ANK) ** 2), 0), sc0 = add(pel, mul(irUp(th), D.torso));
    const bar = V(sc0.x - sx + 10 * drift, sc0.y - Math.sqrt(53.4 * 53.4 - (sx - 10 * drift) ** 2 - 36), 0);
    const r = round ? irRound(pel, sc0, 1.2 * round) : { sc: sc0, head: add(sc0, mul(irUp(th * 0.85), 19)) };
    const [HL, HR] = irGrip(bar, 24);
    const P = irBody({ pel, sc: r.sc, head: r.head, ...irFeet(11), kL: V(1, 0, -0.2), kR: V(1, 0, 0.2), HL, HR, eL: V(-1, 0, -0.3), eR: V(-1, 0, 0.3) });
    return irKit(P, barbellPts(barOf(HL, HR)), barOf(HL, HR));
  }

  /* barbell bench press on a flat bench, lying with the head toward +x: e 0 the bar locked out over the shoulders … 1 the
     bar on the lower chest, forearms upright, elbows about 45–60° from the trunk. Mistakes (mk): 0 the elbows flare to 90°
     and the bar comes down on the upper chest, 1 the bar bounces off the chest, 2 the hips lift off the bench */
  const BP_Y = FLAT.h + 8;
  function benchPose(e, s, m, t, rp, mk = 0) {
    const flare = mk === 0 ? m : 0, bounce = mk === 1 ? m * e : 0, bridge = mk === 2 ? m : 0;
    const pel = V(60, BP_Y + 15 * bridge, 0), sc = V(112, BP_Y + 2 - 3 * bounce, 0);
    const bc = V(lerp(110, 95 + 9 * flare, Math.pow(e, 0.8)), lerp(103.5, 63.5, e) - 5 * bounce, 0), [HL, HR] = irGrip(bc, 38);
    const ep = (sg) => lv(V(-0.55, -1, sg * 0.6), V(0, -0.3, sg), flare);
    const P = irBody({ pel, sc, head: V(131, BP_Y + 2, 0), aL: V(24, 8, -26), aR: V(24, 8, 26), tL: V(-15, -6.5, -3), tR: V(-15, -6.5, 3),
      kL: V(-0.4, 1, -0.3), kR: V(-0.4, 1, 0.3), HL, HR, eL: ep(-1), eR: ep(1) });
    return irKit(P, [...benchPts(), ...barbellPts(barOf(HL, HR))], barOf(HL, HR));
  }
  const benchProp = (P) => [...bench(), ...irBar(P)];

  /* standing barbell overhead press: e 0 the bar in the front rack on the shoulders … 1 locked out over the head, the head
     back a little as the bar passes the face and through under it at the top. Mistakes (mk): 0 the low back over-arches,
     1 the bar loops forward round the face, 2 the elbows stay behind the bar at the start */
  function ohpPose(e, s, m, t, rp, mk = 0) {
    const arch = mk === 0 ? m * e : 0, loop = mk === 1 ? m : 0, back = mk === 2 ? m : 0, face = Math.sin(Math.PI * irc(e / 0.7));
    const th = -16 * arch, pel = V(-3 + 9 * arch, 91, 0), sc = add(pel, mul(irUp(th), D.torso));
    const head = add(sc, mul(irUp(th - 10 * face + 4 * e * e), 19));
    const lift = Math.sqrt(53.4 * 53.4 - 64), bc = V(lerp(sc.x + 11, sc.x, e) + 24 * loop * face, lerp(sc.y - 3, sc.y + lift, e), 0), [HL, HR] = irGrip(bc, 26);
    const ep = (sg) => lv(lv(V(0.7, -1, sg * 0.25), V(0, -0.4, sg), e), V(-1, -1, sg * 0.2), back * (1 - e));
    const P = irBody({ pel, sc, head, ...irFeet(11), HL, HR, eL: ep(-1), eR: ep(1) });
    return irKit(P, barbellPts(barOf(HL, HR)), barOf(HL, HR));
  }

  /* bent-over barbell row: hinged to about 60° with soft knees, the bar hangs under the shoulders and is pulled to the lower
     ribs. e 0 arms long … 1 bar at the ribs. Mistakes (mk): 0 the trunk rises and swings, 1 the back rounds, 2 the bar goes
     to the neck with the elbows flared */
  function rowPose(e, s, m, t, rp, mk = 0) {
    const rise = mk === 0 ? m * e : 0, round = mk === 1 ? m : 0, neck = mk === 2 ? m * e : 0;
    const th = 62 - 28 * rise, pel = V(-45 + 14 * rise, 78 + 5 * rise, 0), sc0 = add(pel, mul(irUp(th), D.torso));
    const r = round ? irRound(pel, sc0, round) : { sc: sc0, head: add(sc0, mul(irUp(th * 0.8), 19)) };
    const low = irHang(V(0, 0, 0), 0, 27), bot = V(sc0.x + 1, sc0.y - low.y, 0), top = lv(irOn(pel, th, 0.62, 9.5), irOn(pel, th, 0.96, 10), neck);
    const bc = lv(bot, top, e), [HL, HR] = irGrip(bc, 27 + 6 * neck);
    const ep = (sg) => lv(lv(V(-0.2, -1, sg * 0.3), V(-1, 0.7, sg * 0.35), e), V(-0.2, 0.3, sg), neck);
    const P = irBody({ pel, sc: r.sc, head: r.head, ...irFeet(12), kL: V(1, 0, -0.25), kR: V(1, 0, 0.25), HL, HR, eL: ep(-1), eR: ep(1) });
    return irKit(P, barbellPts(barOf(HL, HR)), barOf(HL, HR));
  }

  const irThigh = (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 6, a: 0.8 }, { on: "L.leg", seg: [P.L.knee, P.L.hip], w: 6, a: 0.8 }];
  const irTrunk = (P, a = 0.1, b = 0.7, w = 9) => ({ on: "torso", seg: [mid(P.pel, P.sc, a), mid(P.pel, P.sc, b)], w, a: 0.7 });

  Object.assign(LIB, {
    /* ── the six key barbell lifts ── */
    back_squat: { name: "杠铃深蹲", pose: backSquatPose,
      phases: [["hold", "绷紧", 1.2, 0, 0], ["ecc", "下放", 2, 0, 1], ["hold", "底部", 0.6, 1, 1], ["con", "发力", 1.4, 1, 0], ["hold", "锁定", 0.8, 0, 0]],
      muscles: ["股四头肌", "臀大肌", "内收肌", "竖脊肌"],
      cue: "杠铃放在深蹲架上，高度在胸口附近；钻到杠下，杠铃压在后背上方（斜方肌上），双手握紧，起杠后退两三步，两脚比肩略宽、脚尖稍朝外。吸一大口气、收紧腹部，屁股往后、膝盖朝脚尖方向一起弯，杠铃始终在脚掌中间的正上方；蹲到大腿接近水平或能保持背平的深度，脚跟踩实，再发力站起，站稳后换气。一定要设好安全杆，高度在最低点杠铃下方一点。腰疼、膝盖疼就停；没练过的先把高脚杯深蹲练熟。",
      src: "依据：髌骨后方的压力在屈膝约 90° 时最高，再蹲深反而下降；在指导下学好技术、循序加重，深蹲并不更伤关节 [R83]（综述）；脚尖朝外 30° 和朝前，膝关节受力没有差别，屈膝越多受力越大 [R88]（10 名有经验的男性）；深蹲的膝关节力学 [R26]（以上只读到摘要）",
      views: ["iso", "side"], props: squatProp,
      hot: (P) => [...irThigh(P), { on: "R.leg", dot: P.R.hip, r: 7 }],
      notes: (P, k) => k === "hold" && P.bar.c.y > 120 ? [["iso", P.pel, [-46, -10], "吸气，收紧腹部", LIME], ["side", P.bar.c, [-50, -30], "杠铃在脚掌中间上方", LIME]]
        : k === "hold" ? [["iso", P.R.knee, [40, -24], "大腿接近水平", LIME], ["side", P.R.ankle, [-44, -26], "脚跟踩实", LIME]]
        : k === "ecc" ? [["iso", P.R.knee, [40, -24], "膝盖朝脚尖方向", LIME], ["side", P.pel, [-44, -26], "屁股往后坐", LIME]]
        : [["iso", P.R.hip, [-46, -20], "脚跟踩实站起", ORG], ["side", P.bar.c, [-50, -30], "杠铃走直线", LIME]],
      mistakes: [{ view: "iso", at: (W) => W.R.knee, off: [44, -20], text: "✕ 膝盖内扣", e: 1 },
        { view: "side", at: (W) => W.R.ankle, off: [-44, -26], text: "✕ 脚跟离地、膝盖前冲", e: 1 },
        { view: "side", at: (W) => mid(W.pel, W.sc, 0.3), off: [-50, -12], text: "✕ 底部骨盆后卷、腰弓起", e: 1 }] },
    deadlift: { name: "硬拉", pose: deadliftPose,
      phases: [["hold", "站位", 0.9, 1, 1], ["ecc", "绷紧", 1.0, 1, 0.92], ["con", "发力", 1.4, 0.92, 0], ["hold", "锁定", 0.8, 0, 0], ["ecc", "下放", 1.8, 0, 1]],
      muscles: ["臀大肌", "腘绳肌", "竖脊肌", "股四头肌", "前臂屈肌"],
      cue: "两脚与髋同宽，杠铃在脚掌中间的正上方，小腿离杠一两厘米；屈髋屈膝弯下去，双手在腿外侧握杠，肩膀在杠铃正上方或稍靠前，背平。吸一口气收紧腹部，把胸口抬起、手臂拉直，先把杠上的松动拉掉；脚往地上蹬，杠铃贴着小腿和大腿往上走，髋和肩一起升，站直时臀部夹紧、不后仰；再屁股往后推、沿原路放回地面，每次都重新绷紧再拉。腰疼就停；背弓着拉不起来就减重，没练过的先练哑铃罗马尼亚硬拉。",
      src: "依据：水平更高的举重者杠铃离身体更近、竖直行程少约 15% [R86]（40 名特奥会举重运动员的录像分析；没有测脊柱受力）；硬拉和几种变式的肌电对比 [R07]（系统综述）（只读到摘要）",
      views: ["iso", "side"], props: irBar,
      hot: (P) => [{ on: "R.leg", dot: P.R.hip, r: 7.5 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5.5, a: 0.8 }, irTrunk(P, 0.05, 0.5, 7)],
      notes: (P, k) => k === "hold" && P.bar.c.y < 30 ? [["iso", P.sc, [-46, -24], "肩在杠铃正上方", LIME], ["side", P.bar.c, [50, -40], "杠在脚掌中间上方", LIME]]
        : k === "ecc" && P.bar.c.y < 30 ? [["iso", P.sc, [-46, -24], "胸口抬起，拉直手臂", LIME], ["side", mid(P.pel, P.sc), [-30, -40], "背平，收紧腹部", LIME]]
        : k === "con" ? [["iso", P.R.ankle, [-46, -20], "脚往地上蹬", ORG], ["side", P.bar.c, [50, -30], "杠铃贴着腿走", LIME]]
        : k === "hold" ? [["iso", P.pel, [-46, -20], "站直，臀部夹紧", ORG], ["side", P.sc, [-40, -30], "不后仰", LIME]]
        : [["iso", P.pel, [-46, -20], "屁股往后推", LIME], ["side", P.bar.c, [50, -30], "沿原路放回", LIME]],
      mistakes: [{ view: "side", at: (W) => W.sc, off: [44, -30], text: "✕ 杠铃离腿太远", e: 0.45 },
        { view: "side", at: (W) => mid(W.pel, W.sc, 0.5), off: [-30, -44], text: "✕ 背弓起来了", e: 0.96 },
        { view: "side", at: (W) => W.pel, off: [-44, -30], text: "✕ 屁股先抬起来", e: 0.7 }] },
    barbell_rdl: { name: "杠铃罗马尼亚硬拉", pose: rdlBarPose,
      phases: [["hold", "绷紧", 1, 0, 0], ["ecc", "下放", 2.5, 0, 1], ["hold", "底部", 0.6, 1, 1], ["con", "发力", 1.4, 1, 0], ["hold", "锁定", 0.6, 0, 0]],
      muscles: ["腘绳肌", "臀大肌", "竖脊肌", "前臂屈肌"],
      cue: "从站立开始（从架子上取杠），两脚与髋同宽，双手在腿外侧握杠；膝盖微屈并保持这个角度，屁股往后推、上身前倾，杠铃贴着大腿往下滑，背始终平直；放到大腿后侧有明显拉伸、杠铃在膝盖下方一点就停，再用臀部和大腿后侧发力把髋往前送、站直。下放时吸气、站起时呼气。腰疼或大腿后侧突然刺痛就停；做不到背平就减重，先练哑铃罗马尼亚硬拉。",
      src: "依据：罗马尼亚硬拉和直腿硬拉的肌电对比 [R08]；硬拉变式的肌电综述 [R07]",
      views: ["iso", "side"], props: irBar,
      hot: (P) => [{ on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5.5, a: 0.85 }, { on: "R.leg", dot: P.R.hip, r: 7.5 }, irTrunk(P, 0.05, 0.55, 6)],
      notes: (P, k) => k === "hold" && P.bar.c.y > 80 ? [["iso", P.R.knee, [-46, -16], "膝盖微屈，角度不变", LIME], ["side", mid(P.pel, P.sc), [-30, -40], "收紧腹部", LIME]]
        : k === "ecc" ? [["iso", P.pel, [-46, -20], "屁股往后推", LIME], ["side", P.bar.c, [50, -30], "杠铃贴着大腿滑", LIME]]
        : k === "hold" ? [["iso", mid(P.R.knee, P.R.hip), [-46, -10], "大腿后侧拉伸", ORG], ["side", mid(P.pel, P.sc), [-30, -44], "背平，别弓", LIME]]
        : [["iso", P.R.hip, [-46, -20], "臀发力，髋往前送", ORG], ["side", P.sc, [-40, -30], "站直不后仰", LIME]],
      mistakes: [{ view: "side", at: (W) => W.R.knee, off: [44, -20], text: "✕ 膝盖弯成深蹲", e: 1 },
        { view: "side", at: (W) => mid(W.pel, W.sc, 0.5), off: [-30, -44], text: "✕ 背弓起来了", e: 1 },
        { view: "side", at: (W) => W.sc, off: [44, -30], text: "✕ 杠铃离腿往前飘", e: 0.85 }] },
    barbell_bench_press: { name: "杠铃卧推", pose: benchPose, lie: true,
      phases: [["hold", "绷紧", 1, 0, 0], ["ecc", "下放", 2, 0, 1], ["hold", "底部", 0.5, 1, 1], ["con", "发力", 1.2, 1, 0], ["hold", "锁定", 0.8, 0, 0]],
      muscles: ["胸大肌", "肱三头肌", "三角肌前束"],
      cue: "仰卧在平凳上，眼睛在杠铃正下方，两脚踩实地面；握距比肩略宽，肩胛骨往后往下收紧、上背轻微拱起，屁股贴凳。取杠后把杠铃停在肩膀正上方，吸气，慢慢放到胸口下沿（乳头附近），前臂竖直、上臂和身体约成 45–60°；轻碰胸口不弹，再推回肩膀上方。重量大时一定要有人保护，或者在有安全杆的架子里做。肩前侧疼就停；肩不舒服的先换成哑铃。",
      src: "依据：握距小于肩峰宽度的 1.5 倍、肩胛骨后收时，模型算出的肩关节受力更低 [R87]（10 名力量运动员的模型研究，没有受伤数据；只读到摘要）；肘部角度是常见的教法",
      views: ["iso", "side"], props: benchProp,
      hot: (P) => [{ on: "torso", dot: mid(P.pel, P.sc, 0.82), r: 7.5 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.8 }],
      notes: (P, k) => k === "hold" && P.bar.c.y > 90 ? [["iso", P.sc, [-40, -40], "肩胛往后下收", LIME], ["side", P.bar.c, [40, -30], "杠铃在肩膀正上方", LIME]]
        : k === "ecc" ? [["iso", P.R.elbow, [44, -10], "肘约 45–60°", LIME], ["side", P.bar.c, [44, -30], "放到胸口下沿", LIME]]
        : k === "hold" ? [["iso", P.pel, [-44, -24], "屁股贴凳", LIME], ["side", P.bar.c, [44, -30], "轻碰胸口，不弹", LIME]]
        : [["iso", P.R.hand, [44, -24], "推回肩膀上方", ORG], ["side", P.R.ankle, [-40, -30], "两脚踩实", LIME]],
      mistakes: [{ view: "iso", at: (W) => W.R.elbow, off: [44, -14], text: "✕ 肘外张成 90°", e: 1 },
        { view: "side", at: (W) => W.sc, off: [30, -44], text: "✕ 杠铃砸胸借力反弹", e: 1 },
        { view: "side", at: (W) => W.pel, off: [-40, -36], text: "✕ 屁股离开凳子", e: 0.9 }] },
    barbell_overhead_press: { name: "杠铃站姿推举", pose: ohpPose,
      phases: [["hold", "绷紧", 1, 0, 0], ["con", "发力", 1.3, 0, 1], ["hold", "锁定", 0.8, 1, 1], ["ecc", "下放", 2, 1, 0]],
      muscles: ["三角肌前束", "肱三头肌", "三角肌", "前锯肌"],
      cue: "站直，两脚与髋同宽，杠铃从架子上取下放在锁骨和肩前，握距比肩略宽，手腕在肘的正上方或稍靠前。吸气收紧腹部、夹臀，头稍往后让开，把杠铃直直往上推，过了额头就把头从手臂中间送回来，在头顶正上方锁定，杠铃、肩、髋、脚掌中间在一条竖线上；再慢慢放回肩前。腰往后仰说明太重了。腰疼或肩疼就停；肩举不过头的先别做。",
      src: "依据：站姿推举的三角肌肌电在几种推举里最高 [R44]（看的是哑铃和杠铃推举；只读到摘要）",
      views: ["side", "iso"], props: irBar,
      hot: (P) => [{ on: "R.arm", dot: P.R.sh, r: 6.5 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.75 }],
      notes: (P, k) => k === "hold" && P.bar.c.y < 160 ? [["side", mid(P.pel, P.sc, 0.4), [-46, -10], "收紧腹部，夹臀", LIME], ["iso", P.R.elbow, [44, -10], "肘在杠铃下方稍前", LIME]]
        : k === "con" ? [["side", P.head, [-46, -20], "头稍往后让开", LIME], ["iso", P.R.hand, [44, -20], "杠铃直直往上", ORG]]
        : k === "hold" ? [["side", P.bar.c, [-46, 16], "杠铃在头顶正上方", ORG], ["iso", P.head, [44, -10], "头从手臂中间穿过", LIME]]
        : [["side", P.bar.c, [-46, -20], "慢慢放回肩前", LIME], ["iso", mid(P.pel, P.sc, 0.4), [-44, -16], "腰不后仰", LIME]],
      mistakes: [{ view: "side", at: (W) => mid(W.pel, W.sc, 0.3), off: [-46, -10], text: "✕ 腰往后仰", e: 0.85 },
        { view: "side", at: (W) => W.R.elbow, off: [50, 44], text: "✕ 杠铃绕着脸往前走", e: 0.4 },
        { view: "side", at: (W) => W.R.elbow, off: [-44, 20], text: "✕ 起始时肘在杠铃后面", e: 0 }] },
    barbell_row: { name: "杠铃划船", pose: rowPose,
      phases: [["hold", "绷紧", 1, 0, 0], ["con", "发力", 1, 0, 1], ["hold", "顶端停", 0.6, 1, 1], ["ecc", "下放", 1.8, 1, 0]],
      muscles: ["背阔肌", "菱形肌", "斜方肌中束", "三角肌后束", "肱二头肌"],
      cue: "两脚与髋同宽，膝盖微屈，屁股往后推，上身前倾到大约和地面成 30–45°，背平、收紧腹部，杠铃在肩膀下方垂着；把肘往后上方拉，杠铃拉到下肋或上腹，肩胛骨往中间夹，停一下，再慢慢放到手臂伸直。上身角度整组不变，不靠起身甩。拉的时候呼气。腰疼就停；腰背撑不住的先换成单臂哑铃划船。",
      src: "依据：没有找到直接研究杠铃划船技术的论文；要领和单臂哑铃划船一样，是常见的教法",
      views: ["iso", "side"], props: irBar,
      hot: (P) => [{ on: "torso", dot: irOn(P.pel, 62, 0.7, -8), r: 7.5 }, { on: "R.arm", seg: [P.R.sh, P.R.elbow], w: 4.5, a: 0.75 }],
      notes: (P, k) => k === "hold" && P.bar.c.y < 60 ? [["iso", mid(P.pel, P.sc), [-30, -40], "背平，收紧腹部", LIME], ["side", P.R.knee, [44, -10], "膝盖微屈", LIME]]
        : k === "con" ? [["iso", P.R.elbow, [-40, -30], "肘往后上方拉", ORG], ["side", P.bar.c, [44, 10], "拉到下肋", LIME]]
        : k === "hold" ? [["iso", P.sc, [-40, -30], "肩胛骨往中间夹", ORG], ["side", mid(P.pel, P.sc), [-30, -40], "上身角度不变", LIME]]
        : [["iso", P.R.hand, [-40, 20], "慢慢放到手臂伸直", LIME], ["side", mid(P.pel, P.sc), [-30, -40], "背平", LIME]],
      mistakes: [{ view: "side", at: (W) => W.sc, off: [40, -34], text: "✕ 上身抬起来甩", e: 1 },
        { view: "side", at: (W) => mid(W.pel, W.sc, 0.5), off: [-30, -44], text: "✕ 背弓起来了", e: 0 },
        { view: "iso", at: (W) => W.R.elbow, off: [-44, -24], text: "✕ 拉向脖子，不是下肋", e: 1 }] },
  });

  /* ── chest ── */
  /* incline dumbbell press on a 30° bench: e 0 the dumbbells beside the upper chest, forearms upright … 1 pressed over the
     shoulders. Mistake: the elbows flare out to 90° */
  const IN_U = V(-Math.cos(INCL.deg * deg), Math.sin(INCL.deg * deg), 0), IN_N = V(Math.sin(INCL.deg * deg), Math.cos(INCL.deg * deg), 0);
  function inclinePose(e, s, m) {
    const pel = V(-2, 55, 0), sc = add(pel, mul(IN_U, D.torso)), chest = add(add(pel, mul(IN_U, D.torso * 0.8)), mul(IN_N, 9));
    const hand = (sg) => lv(add(chest, V(0, 3, sg * 28)), add(sc, V(3, 52, sg * 12)), e), ep = (sg) => lv(V(0.35, -1, sg * 0.6), V(0, -0.25, sg), m);
    const P = irBody({ pel, sc, head: add(sc, mul(IN_U, 19)), aL: V(40, 8, -20), aR: V(40, 8, 20), kL: V(1, 1, -0.2), kR: V(1, 1, 0.2),
      HL: hand(-1), HR: hand(1), eL: ep(-1), eR: ep(1) });
    return irKit(P, inclinePts());
  }
  /* cable fly between two high pulleys: e 0 arms open wide and a little back, elbows softly bent … 1 the hands meet in front
     of the lower chest. Mistake: the elbows bend and it turns into a press */
  const FLY = { z: 96, py: 178 };
  function flyPose(e, s, m) {
    const pel = V(-4, 90, 0), th = 12, sc = add(pel, mul(irUp(th), D.torso));
    const hand = (sg) => { const sh = add(sc, V(0, 0, sg * D.shW)), d = norm(lv(V(-0.12, 0.3, sg), V(0.95, -0.42, -sg * 0.28), e));
      return add(sh, mul(d, 51 - 18 * m * e)); };
    const ep = (sg) => lv(V(-0.4, -0.6, sg * 0.7), V(-1, -0.6, sg * 0.4), m);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.6), 19)), aL: V(-14, 8, -14), aR: V(10, 8, 14), HL: hand(-1), HR: hand(1), eL: ep(-1), eR: ep(1) });
    return irKit(P, [...cablePts({ x: 0, z: -FLY.z }), ...cablePts({ x: 0, z: FLY.z }), V(0, 212, 0)]);
  }
  const flyProp = (P) => [-1, 1].flatMap((sg) => cable({ x: 0, z: sg * FLY.z, h: 205 }, V(0, FLY.py, sg * (FLY.z - 8)), (sg > 0 ? P.R : P.L).hand));
  /* dips on parallel bars: e 0 arms straight … 1 the upper arms about level, the trunk leaning forward, the knees bent with
     the feet behind. Mistake: going far too deep with the shoulders rolling forward */
  function dipPose(e, s, m) {
    const deep = m * e, th = lerp(8, 26, e) + 10 * deep, hy = DIPS.h + 2;
    const sc = V(lerp(-3, -11, e) - 3 * deep, lerp(hy + 52, hy + 25, e) - 14 * deep, 0), pel = sub(sc, mul(irUp(th), D.torso));
    const [HL, HR] = irGrip(V(0, hy, 0), DIPS.half), ank = (sg) => add(pel, V(-34, -58, sg * 6));
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.7), 19)), aL: ank(-1), aR: ank(1), tL: V(-4, -15, 0), tR: V(-4, -15, 0),
      kL: V(1, -0.2, -0.1), kR: V(1, -0.2, 0.1), HL, HR, eL: V(-1, 0.1, -0.2), eR: V(-1, 0.1, 0.2) });
    return irKit(P, dipPts());
  }

  /* ── back ── */
  /* lat pulldown: seated, the thighs under the pad, the trunk leaning back a little; e 0 arms up on the wide bar … 1 the bar
     at the upper chest, elbows down and back. Mistake: leaning far back and rowing it down */
  const LAT = { col: 58, py: 212, seat: 46 };
  function latPose(e, s, m) {
    const th = -12 - 22 * m * e, pel = V(0, LAT.seat + 8, 0), sc = add(pel, mul(irUp(th), D.torso));
    const top = add(sc, V(4, 48, 0)), bot = add(irOn(pel, th, 0.92, 10), V(1, 4, 0)), c = lv(top, bot, e), [HL, HR] = irGrip(c, 40);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th + 8 * e), 19)), aL: V(46, 8, -12), aR: V(46, 8, 12), kL: V(1, 0.6, -0.1), kR: V(1, 0.6, 0.1),
      HL, HR, eL: V(-0.3, -1, -0.7), eR: V(-0.3, -1, 0.7) });
    P.cable = c;
    return irKit(P, [...cablePts({ x: LAT.col, z: 0 }), V(0, LAT.py + 6, -60), V(0, LAT.py + 6, 60)]);
  }
  const latProp = (P) => { const pu = V(-4, LAT.py, 0);
    return [...cable({ x: LAT.col, z: 0, h: LAT.py + 6 }, pu, P.cable), rod(V(LAT.col, LAT.py + 2, 0), V(pu.x, LAT.py + 2, 0), 4.5, LAV, 0.8),
      box([-26, 24, 0, LAT.seat, -16, 16], PAD, 0.7), box([36, 48, 66, 74, -20, 20], PAD, 0.8), box([38, 46, 0, 66, -3, 3], STEEL, 0.9)]; };
  const latFore = (P) => handleBar(P.L.hand, P.R.hand, 16);
  /* seated cable row: on a low seat, the feet on the footplate and the knees soft; e 0 arms long, trunk a little forward …
     1 the handle at the belly, elbows back, trunk upright. Mistake: rocking back to heave it in */
  const SROW = { seat: 40, plate: 84, col: 100, py: 34 };
  function seatedRowPose(e, s, m) {
    const th = lerp(14, 0, e) - 22 * m * e, pel = V(0, SROW.seat + 8, 0), sc = add(pel, mul(irUp(th), D.torso));
    const h = lv(add(sc, V(46, -20, 0)), irOn(pel, th, 0.5, 13 + 2 * m), e), [HL, HR] = irGrip(h, 6);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.6), 19)), aL: V(SROW.plate - 10, 24, -12), aR: V(SROW.plate - 10, 24, 12), tL: V(6, 15, 0), tR: V(6, 15, 0),
      kL: V(0, 1, -0.15), kR: V(0, 1, 0.15), HL, HR, eL: V(-1, -0.3, -0.4), eR: V(-1, -0.3, 0.4) });
    P.cable = h;
    return irKit(P, [...cablePts({ x: SROW.col, z: 0 }), V(-26, 0, 0)]);
  }
  const srowProp = (P) => [...cable({ x: SROW.col, z: 0, h: 80 }, V(SROW.plate + 6, SROW.py, 0), P.cable), box([-26, 26, 4, SROW.seat, -14, 14], PAD, 0.7),
    box([SROW.plate, SROW.plate + 4, 8, 50, -24, 24], STEEL, 0.9), box([-26, SROW.col - 14, 0, 4, -8, 8], STEEL, 0.85)];
  const srowFore = (P) => handleBar(P.L.hand, P.R.hand, 4);
  /* face pull: standing, facing a pulley a little above the head; the rope comes to the face with the hands apart and the
     elbows high and out. e 0 arms long … 1 rope at the face. Mistake: the elbows drop and it turns into a row */
  const FACE = { col: 92, py: 168 };
  function facePullPose(e, s, m) {
    const pel = V(-6, 90, 0), th = -5, sc = add(pel, mul(irUp(th), D.torso)), drop = m * e;
    const hand = (sg) => lv(add(sc, V(48, 14, sg * 5)), lv(add(sc, V(8, 16, sg * 22)), add(sc, V(14, -18, sg * 14)), drop), e);
    const ep = (sg) => lv(V(-0.2, 0.5, sg), V(-0.6, -1, sg * 0.4), drop);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.4), 19)), aL: V(-14, 8, -12), aR: V(12, 8, 12), HL: hand(-1), HR: hand(1), eL: ep(-1), eR: ep(1) });
    P.cable = add(mid(P.L.hand, P.R.hand), V(10, 1, 0));
    return irKit(P, cablePts({ x: FACE.col, z: 0 }));
  }
  const faceProp = (P) => cable({ x: FACE.col, z: 0, h: 190 }, V(FACE.col - 8, FACE.py, 0), P.cable);
  const ropeFore = (P) => rope(P.cable, P.L.hand, P.R.hand);

  /* ── shoulders ── */
  /* lateral raise: e 0 dumbbells at the sides … 1 the arms out to shoulder height, elbows softly bent and a little above the
     hands, the trunk leaning forward slightly. Mistake: shrugging and swinging the body back to fling them up */
  function lateralPose(e, s, m) {
    const sw = m * e, th = 6 - 16 * sw, pel = V(-2 + 4 * sw, 91, 0), sc = add(pel, mul(irUp(th), D.torso));
    const hand = (sg) => add(add(sc, V(0, 4 * sw, sg * D.shW)), mul(norm(lv(V(0.08, -1, sg * 0.16), V(0.14, 0.02 + 0.35 * sw, sg), e)), 50));
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.5), 19)), ...irFeet(11), HL: hand(-1), HR: hand(1), eL: V(-0.3, 0.6, -0.4), eR: V(-0.3, 0.6, 0.4) });
    P.L.sh = add(P.L.sh, V(0, 4 * sw, 0)); P.R.sh = add(P.R.sh, V(0, 4 * sw, 0));
    return P;
  }
  const dbPair = (ax) => (P) => handDbs(P, ax);
  /* bent-over rear-delt fly: hinged forward with soft knees and a flat back, e 0 dumbbells hanging under the shoulders … 1
     the arms out to the sides about level with the back. Mistake: the trunk comes up as the arms rise */
  function rearFlyPose(e, s, m) {
    const th = 68 - 34 * m * e, pel = V(-40 + 10 * m * e, 80 + 4 * m * e, 0), sc = add(pel, mul(irUp(th), D.torso));
    const hand = (sg) => add(add(sc, V(0, 0, sg * D.shW)), mul(norm(lv(V(0.02, -1, sg * 0.12), V(0.05, -0.18, sg), e)), 50));
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.8), 19)), ...irFeet(12), kL: V(1, 0, -0.25), kR: V(1, 0, 0.25),
      HL: hand(-1), HR: hand(1), eL: V(-0.4, 0.6, -0.6), eR: V(-0.4, 0.6, 0.6) });
    return P;
  }

  /* ── arms ── */
  /* standing curls: the upper arms hang still at the sides, the forearms swing up about the elbows. o.w half the hand spacing;
     mistakes: o.swing leans the trunk back and lets the elbows drift forward, o.fwd only drifts the elbows forward */
  function curlBody(e, o) {
    const sw = o.swing || 0, fw = o.fwd || 0, th = 2 - 14 * sw, pel = V(-3 + 6 * sw, 91, 0), sc = add(pel, mul(irUp(th), D.torso));
    const a = lerp(6, 138, e) * deg, side = (sg) => {
      const sh = add(sc, V(0, 0, sg * D.shW)), el = add(sh, mul(norm(V(0.06 + 0.9 * fw, -1, sg * 0.08)), D.uarm));
      return { el, hand: add(el, V(D.farm * Math.sin(a), -D.farm * Math.cos(a), sg * (o.w - D.shW - 2))) };
    };
    const L = side(-1), R = side(1);
    return irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.5), 19)), ...irFeet(11), HL: L.hand, HR: R.hand, eL: sub(L.el, mid(L.hand, P_SH(sc, -1))), eR: sub(R.el, mid(R.hand, P_SH(sc, 1))) });
  }
  const P_SH = (sc, sg) => add(sc, V(0, 0, sg * D.shW));
  /* curls use a light bar: small plates, so the side view still shows the arms */
  const curlBar = (P) => { const b = { ...barOf(P.L.hand, P.R.hand), r: 13 }; return irKit(P, barbellPts(b), b); };
  const bbCurlPose = (e, s, m) => curlBar(curlBody(e, { w: 22, swing: m * e }));
  const revCurlPose = (e, s, m) => curlBar(curlBody(e, { w: 21, fwd: m * e * 0.6 }));
  const dbCurlPose = (e, s, m) => curlBody(e, { w: 23, fwd: m * e * 0.7 });
  const hammerPose = (e, s, m) => curlBody(e, { w: 22, swing: m * e });
  /* a dumbbell held in a neutral grip: the handle across the forearm in the side plane */
  const hammerDbs = (P) => ["L", "R"].flatMap((k) => { const f = norm(sub(P[k].hand, P[k].elbow)); return dumbbell(add(P[k].hand, mul(f, 2)), V(-f.y, f.x, 0)); });
  /* cable triceps pushdown: facing a high pulley, the elbows pinned at the sides; e 0 forearms up at the chest … 1 arms
     straight, the rope's ends spread at the bottom. Mistake: the elbows drift forward and the shoulders help push */
  const PUSH = { col: 52, py: 206 };
  function pushdownPose(e, s, m) {
    const th = 10 + 8 * m * (1 - e), pel = V(-6, 90, 0), sc = add(pel, mul(irUp(th), D.torso)), a = lerp(108, 4, e) * deg, fw = m * (1 - e) * 0.9;
    const side = (sg) => { const el = add(add(sc, V(0, 0, sg * (D.shW - 3))), mul(norm(V(0.05 + fw, -1, 0)), D.uarm));
      return { el, hand: add(el, V(D.farm * Math.sin(a), -D.farm * Math.cos(a), sg * lerp(-7, 0, e))) }; };
    const L = side(-1), R = side(1);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.5), 19)), aL: V(-14, 8, -11), aR: V(-4, 8, 11), HL: L.hand, HR: R.hand, eL: V(-1, -0.2, -0.2), eR: V(-1, -0.2, 0.2) });
    P.cable = add(mid(P.L.hand, P.R.hand), V(2, 10 + 4 * e, 0));
    return irKit(P, [...cablePts({ x: PUSH.col, z: 0 }), V(PUSH.col, PUSH.py + 6, 0)]);
  }
  const pushProp = (P) => cable({ x: PUSH.col, z: 0, h: PUSH.py + 6 }, V(PUSH.col - 8, PUSH.py, 0), P.cable);
  /* overhead triceps extension, one dumbbell in both hands: the upper arms point up beside the head; e 0 arms straight …
     1 the dumbbell lowered behind the head. Mistake: the elbows flare out to the sides */
  function ohTriPose(e, s, m) {
    const pel = V(-2, 91, 0), th = -3, sc = add(pel, mul(irUp(th), D.torso)), a = lerp(6, 128, e) * deg, fl = m * e;
    const side = (sg) => { const el = add(add(sc, V(0, 0, sg * D.shW)), mul(norm(V(-0.08, 1, -sg * lerp(0.2, -0.55, fl))), D.uarm));
      return { el, hand: add(el, V(-D.farm * Math.sin(a), D.farm * Math.cos(a), -sg * lerp(6, 2, e))) }; };
    const L = side(-1), R = side(1);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(4), 19)), ...irFeet(11), HL: add(L.hand, V(0, 0, 4)), HR: add(R.hand, V(0, 0, -4)), eL: V(0.3, 0.3, -1), eR: V(0.3, 0.3, 1) });
    return P;
  }
  const ohTriDb = (P) => { const h = mid(P.L.hand, P.R.hand), f = norm(sub(h, mid(P.L.elbow, P.R.elbow))); return dumbbell(add(h, mul(f, 4)), f, 7.5); };
  /* wrist curl: as the reverse wrist curl but palms up; the fist travels the same arc about the wrist */
  const wristFlexPose = (e, s, m) => wristCurl(e, s, m);

  /* ── legs and hips ── */
  /* barbell hip thrust: the upper back on the edge of a bench across behind, the feet flat, the bar on the hip crease. e 0
     hips low … 1 hips up, shoulders, hips and knees in a line, shins upright, chin tucked. Mistakes (mk): 0 arching the low
     back to go higher at the top, 1 the knees cave in, 2 the feet too far away: the shins slant and the hips stop short */
  const HT = { x0: -68, x1: -38, h: 42, half: 60 };
  const htBench = () => [HT.x0 + 4, HT.x1 - 10].map((x) => box([x, x + 6, 0, HT.h - 6, -HT.half + 8, HT.half - 8], STEEL, 0.9)).concat(box([HT.x0, HT.x1, HT.h - 6, HT.h, -HT.half, HT.half], PAD, 0.75));
  function hipThrustPose(e, s, m, t, rp, mk = 0) {
    const over = mk === 0 ? m * e : 0, cave = mk === 1 ? m : 0, far = mk === 2 ? m : 0;
    const sc = V(-47, HT.h + 8, 0), b = lerp(28, -1 + 7 * far, e) * deg;
    const pel = add(add(sc, mul(V(Math.cos(b), -Math.sin(b), 0), D.torso)), V(0, 9 * over, 0)), bk = norm(sub(sc, pel)), a = (30 - 40 * over) * e * deg;
    const head = add(sc, mul(V(bk.x * Math.cos(a) + bk.y * Math.sin(a), -bk.x * Math.sin(a) + bk.y * Math.cos(a), 0), 19));
    const c = add(pel, V(4, 11, 0)), [HL, HR] = irGrip(c, 32);
    const ax = 50 + 18 * far, kz = lerp(0.2, -0.35, cave);
    const P = irBody({ pel, sc, head, aL: V(ax, 8, -16), aR: V(ax, 8, 16), kL: V(0.4, 1, -kz), kR: V(0.4, 1, kz), HL, HR, eL: V(-0.4, 0.5, -1), eR: V(-0.4, 0.5, 1) });
    return irKit(P, [...barbellPts(barOf(HL, HR)), ...boxPts(HT.x0, HT.x1, 0, HT.h, -HT.half, HT.half)], barOf(HL, HR));
  }
  /* walking lunge with dumbbells: a timeline. e 0 standing feet together, .5 the long step forward into the lunge (back knee
     just off the floor), 1 standing up on the front leg with the back foot brought through. Each rep starts a step behind;
     the next rep steps with the other leg. Mistake: the front knee caves in */
  const IR_LUNGE = ctFrames([
    [0, { pel: V(-36, 89, 0), th: 3, aL: V(-38, 8, -10), aR: V(-38, 8, 10), tL: V(16, -6.5, 0), tR: V(16, -6.5, 0), kL: V(1, 0, -0.1), kR: V(1, 0, 0.1) }],
    [0.22, { pel: V(-24, 89, 0), aR: V(-6, 24, 10), tR: V(15, -8, 0) }],
    [0.5, { pel: V(-3, 53, 0), th: 5, aR: V(33, 8, 10), tR: V(16, -6.5, 0), aL: V(-40, 14, -10), tL: V(11.5, -13, 0), kL: V(0.3, -1, 0) }],
    [0.62, {}],
    [0.8, { pel: V(26, 86, 0), th: 6, aL: V(4, 26, -10), tL: V(14, -9, 0), kL: V(1, 0, -0.1) }],
    [1, { pel: V(32, 89, 0), th: 3, aL: V(31, 8, -10), tL: V(16, -6.5, 0) }],
  ]);
  function lungePose(e, s, m) {
    const o = ctKey(e, IR_LUNGE), w = m * irc(1 - Math.abs(e - 0.56) / 0.3);
    o.kR = V(1, 0, lerp(0.15, -0.95, w));
    const sc = add(o.pel, mul(irUp(o.th), D.torso)), P0 = irBody({ ...o, sc, head: add(sc, mul(irUp(o.th * 0.5), 19)),
      HL: add(sc, V(3, -52, -21)), HR: add(sc, V(3, -52, 21)), eL: V(-1, 0, -0.3), eR: V(-1, 0, 0.3) });
    return s < 0 ? mirror(P0) : P0;
  }
  /* 45° back extension: the hips just over the pad, the heels under the roller; e 0 the body in one line with the legs …
     1 folded down at the hips, the trunk hanging about straight down. Arms crossed on the chest. Mistake: arching past the
     line at the top */
  const BX_U = V(Math.SQRT1_2, Math.SQRT1_2, 0), BX_A = V(-62, 34, 0);
  function backExtPose(e, s, m) {
    const th = lerp(45, 162, e) - 26 * m * (1 - e), pel = add(BX_A, mul(BX_U, 85.4)), sc = add(pel, mul(irUp(th), D.torso));
    const hand = (sg) => add(irOn(pel, th, sg > 0 ? 0.92 : 0.7, 10), V(0, 0, -sg * 6)), ank = (sg) => add(BX_A, V(0, 0, sg * 9)), toe = V(7, -14, 0);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th + (e > 0.5 ? 10 : 0)), 19)), aL: ank(-1), aR: ank(1), tL: toe, tR: toe, kL: V(-0.7, 0.7, 0), kR: V(-0.7, 0.7, 0),
      HL: hand(-1), HR: hand(1), eL: add(irFront(th), V(0, 0, -0.8)), eR: add(irFront(th), V(0, 0, 0.8)) });
    return irKit(P, backExtPts(BX_A, BX_U));
  }
  /* cable pull-through: back to a low pulley, the rope between the legs; e 0 standing tall, hands in front of the hips … 1
     hips pushed back toward the pulley, the hands drawn back between the knees. Mistake: squatting down instead of hinging */
  const PT = { col: -96, py: 14 };
  function pullThroughPose(e, s, m) {
    const sq = m * e, th = lerp(2, 64, e) - 28 * sq, Dh = 84 - 26 * sq, px = lerp(-5, -36, e) + 12 * sq;
    const pel = V(px, 8 + Math.sqrt(Dh * Dh - (px - IR_ANK) ** 2), 0), sc = add(pel, mul(irUp(th), D.torso));
    const h = add(sc, mul(norm(lv(V(0.22, -1, 0), V(-0.42, -1, 0), e)), 50)), [HL, HR] = irGrip(h, 4);
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th * 0.8), 19)), ...irFeet(15), kL: V(1, 0, -0.3 - 0.2 * sq), kR: V(1, 0, 0.3 + 0.2 * sq), HL, HR, eL: V(-0.2, -1, -0.5), eR: V(-0.2, -1, 0.5) });
    P.cable = add(h, V(-6, -8, 0));
    return irKit(P, cablePts({ x: PT.col, z: 0 }));
  }
  const ptProp = (P) => cable({ x: PT.col, z: 0, h: 120 }, V(PT.col + 8, PT.py, 0), P.cable);
  /* standing barbell calf raise: the bar on the upper back as in the squat; e 0 heels down … 1 up on the balls of the feet.
     Mistake: bending the knees to bounce it up */
  function stCalfPose(e, s, m) {
    const k = m * e, lift = 10 * e, th = 4 + 6 * k, pel = V(-2 + 3 * e - 6 * k, 91 + lift - 9 * k, 0), sc = add(pel, mul(irUp(th), D.torso));
    const bar = add(add(sc, mul(irUp(th), -4)), mul(irFront(th), -7)), [HL, HR] = irGrip(bar, 38);
    const ank = (sg) => V(IR_ANK + 4 * e, 8 + lift, sg * 11), toe = sub(V(11, 1.5, 0), V(IR_ANK + 4 * e, 8 + lift, 0));
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(2), 19)), aL: ank(-1), aR: ank(1), tL: toe, tR: toe, HL, HR, eL: V(-0.5, -1, -0.5), eR: V(-0.5, -1, 0.5) });
    return irKit(P, [...rackPts(), ...barbellPts(barOf(HL, HR))], barOf(HL, HR));
  }
  /* seated calf raise: on a bench, the balls of the feet on a low block, a dumbbell on each knee held by the hands; e 0
     heels below the block … 1 heels high. Mistake: only a short bounce at the top, the heels never go down */
  const SCALF = { bx0: 50, bx1: 68, bh: 7 };
  function seatedCalfPose(e, s, m) {
    const k = Math.max(e, 0.55 * m), pel = V(-2, FLAT.h + 8, 0), sc = add(pel, mul(irUp(6), D.torso));
    const ank = (sg) => V(45, lerp(9, 22, k), sg * 11), toe = sub(V(SCALF.bx0 + 8, SCALF.bh + 1.5, 0), V(45, lerp(9, 22, k), 0));
    const P0 = irBody({ pel, sc, aL: ank(-1), aR: ank(1), tL: toe, tR: toe, kL: V(1, 1, -0.1), kR: V(1, 1, 0.1),
      HL: V(36, 52, -16), HR: V(36, 52, 16), eL: V(-0.4, 0, -1), eR: V(-0.4, 0, 1) });
    const P = irBody({ pel, sc, aL: ank(-1), aR: ank(1), tL: toe, tR: toe, kL: V(1, 1, -0.1), kR: V(1, 1, 0.1),
      HL: add(P0.L.knee, V(-6, 13, -4)), HR: add(P0.R.knee, V(-6, 13, 4)), eL: V(-0.4, 0, -1), eR: V(-0.4, 0, 1) });
    return irKit(P, [...boxPts(-30, 30, 0, FLAT.h, -14, 14), ...boxPts(SCALF.bx0, SCALF.bx1, 0, SCALF.bh, -24, 24)]);
  }
  const scalfProp = () => [...bench({ x0: -30, x1: 30, h: FLAT.h, w: 14 }), box([SCALF.bx0, SCALF.bx1, 0, SCALF.bh, -24, 24], PLATE, 0.8)];
  const scalfDbs = (P) => ["L", "R"].flatMap((k) => dumbbell(add(P[k].knee, V(-12, 8, 0)), V(1, 0, 0), 7));

  /* ── core ── */
  /* cable wood chop: the exercise library's chop (high on side s's shoulder to low past the other knee), the handle on a
     cable from a high pulley on that side */
  const CHOP = { x: 8, z: 98, py: 196 };
  function cableChopPose(e, s, m) { const P = woodChop(e, s, m); P.cable = mid(P.L.hand, P.R.hand); return irKit(P, cablePts({ x: CHOP.x, z: s * CHOP.z })); }
  const chopProp = (P, s) => cable({ x: CHOP.x, z: s * CHOP.z, h: CHOP.py + 8 }, V(CHOP.x, CHOP.py, s * (CHOP.z - 8)), P.cable);
  const chopFore = (P) => [rod(add(P.cable, V(0, -5, 0)), add(P.cable, V(0, 5, 0)), 3.6, STEEL)];
  /* ab wheel: kneeling, e 0 hips over the knees, arms straight down to the wheel under the shoulders … 1 rolled out with the
     body long and the arms reaching ahead. Mistake: the hips sag and the low back arches */
  function abWheelPose(e, s, m) {
    const kn = V(0, 6, 0), phi = lerp(80, 22 - 13 * m, e) * deg, pel = add(kn, V(44 * Math.cos(phi), 44 * Math.sin(phi), 0));
    const psi = lerp(15, 10, e) * deg, sc = add(pel, V(D.torso * Math.cos(psi), D.torso * Math.sin(psi) + 6 * m * e, 0));
    const wx = sc.x + Math.sqrt(Math.max(0, 52 * 52 - (sc.y - 9) ** 2)), w = V(wx, 9, 0);
    const P = irBody({ pel, sc, head: add(sc, mul(norm(V(Math.cos(psi), Math.sin(psi) - 0.25, 0)), 19)), aL: V(-42, 7, -10), aR: V(-42, 7, 10), tL: V(-5, -5, 0), tR: V(-5, -5, 0),
      kL: V(0, -1, 0), kR: V(0, -1, 0), HL: add(w, V(0, 0, -12)), HR: add(w, V(0, 0, 12)), eL: V(0, -1, -0.4), eR: V(0, -1, 0.4) });
    P.wheel = w;
    return irKit(P, [V(152, 0, 0)]);
  }
  /* kneeling cable crunch: facing a high pulley, the rope held beside the head; the hips stay over the knees while the spine
     curls the ribs toward the pelvis. e 0 tall … 1 curled. Mistake: sitting the hips back and folding at the hip instead */
  const CRUNCH = { col: 70, py: 204 };
  function cableCrunchPose(e, s, m) {
    const hipFold = m * e, pel = add(V(2, 50, 0), V(-16 * hipFold, -14 * hipFold, 0)), th = lerp(12, 92, e) - 20 * hipFold;
    const chord = D.torso * (1 - 0.14 * e * (1 - hipFold)), sc = add(pel, mul(irUp(th), chord)), head = add(sc, mul(irUp(th + 34 * e * (1 - hipFold)), 19));
    const hand = (sg) => add(head, add(mul(irFront(th), -4), V(0, -2, sg * 12.5)));
    const P = irBody({ pel, sc, head, aL: V(-40, 7, -10), aR: V(-40, 7, 10), tL: V(-6, -5, 0), tR: V(-6, -5, 0), kL: V(0.3, -1, 0), kR: V(0.3, -1, 0),
      HL: hand(-1), HR: hand(1), eL: add(irFront(th), V(0, 0, -0.5)), eR: add(irFront(th), V(0, 0, 0.5)) });
    P.L.knee = V(2, 6, -10); P.R.knee = V(2, 6, 10);
    P.cable = add(mid(P.L.hand, P.R.hand), V(6, 9, 0));
    return irKit(P, cablePts({ x: CRUNCH.col, z: 0 }));
  }
  const crunchProp = (P) => cable({ x: CRUNCH.col, z: 0, h: CRUNCH.py + 6 }, V(CRUNCH.col - 8, CRUNCH.py, 0), P.cable);
  /* farmer's carry: a heavy dumbbell in each hand, walking in place tall and level. Mistake: shoulders shrugged and the
     trunk bending forward */
  function farmerPose(e, s, m, t) {
    const ph = t * 0.8, bob = Math.cos(ph * 4 * Math.PI);
    const leg = (sg) => { const u = (((ph + (sg > 0 ? 0 : 0.5)) % 1) + 1) % 1;
      if (u < 0.55) return { a: V(lerp(11, -11, u / 0.55), 8, sg * 11), t: V(16, -6.5, 0) };
      const k = (u - 0.55) / 0.45; return { a: V(lerp(-11, 11, ease(k)), 8 + 7 * Math.sin(Math.PI * k), sg * 11), t: V(16, -6.5 + 3 * Math.sin(Math.PI * k), 0) }; };
    const L = leg(-1), R = leg(1), th = 2 + 16 * m, pel = V(-2 - 4 * m, 89.5 + 1.2 * bob - 2 * m, 0), sc = add(pel, mul(irUp(th), D.torso));
    const hand = (sg) => add(sc, V(3 + 6 * m, -52 + 7 * m, sg * (D.shW + 4)));
    const P = irBody({ pel, sc, head: add(sc, mul(irUp(th + 10 * m), 19)), aL: L.a, tL: L.t, aR: R.a, tR: R.t, HL: hand(-1), HR: hand(1), eL: V(-1, 0, -0.3), eR: V(-1, 0, 0.3) });
    if (m) for (const k of ["L", "R"]) P[k].sh = add(P[k].sh, V(0, 6 * m, 0));
    return P;
  }

  const IR_DB = (P) => handDbs(P);
  const irArm = (P, k = "R") => ({ on: k + ".arm", seg: [P[k].sh, P[k].elbow], w: 4.5, a: 0.8 }), irFore = (P, k = "R") => ({ on: k + ".arm", seg: [P[k].elbow, P[k].hand], w: 4.5, a: 0.85 });
  Object.assign(LIB, {
    /* ── chest ── */
    incline_db_press: { name: "上斜哑铃卧推", pose: inclinePose, order: "con", labels: { con: "推起", hold: "停", ecc: "下放" }, tempo: "2/1/1",
      muscles: ["胸大肌", "三角肌前束", "肱三头肌"],
      cue: "把凳子调到大约 30°，坐好后背和头靠在凳上，两脚踩实地面；两手各拿一只哑铃放在上胸两侧，前臂竖直，肘在手腕下方、和身体约成 45–60°。肩胛骨往后往下收，呼气把哑铃推到肩膀正上方，不要互相撞，再用 2 秒慢慢放回上胸两侧。凳子角度太高会变成推肩。肩前侧疼就停；肩有旧伤的先用更轻的重量或改平板。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: () => incline(), fore: IR_DB,
      hot: (P) => [{ on: "torso", dot: mid(P.pel, P.sc, 0.85), r: 7.5 }, irArm(P)],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "推到肩膀正上方", ORG], ["side", P.R.elbow, [44, 10], "前臂竖直", LIME]]
        : k === "hold" ? [["iso", P.sc, [-44, -30], "肩胛往后下收", LIME], ["side", P.R.ankle, [-40, -30], "两脚踩实", LIME]]
        : [["iso", P.R.elbow, [44, -10], "肘约 45–60°", LIME], ["side", P.R.hand, [44, -20], "慢慢放到上胸两侧", LIME]],
      mistake: { view: "iso", at: (W) => W.R.elbow, off: [44, -14], text: "✕ 肘外张成 90°", e: 0.1 } },
    cable_fly: { name: "绳索夹胸", pose: flyPose, order: "con", labels: { con: "合拢", hold: "停", ecc: "慢慢打开" }, tempo: "2/1/1",
      muscles: ["胸大肌", "三角肌前束"],
      cue: "把两边的滑轮调到比肩高，两手各握一个把手，站在中间、一只脚稍往前，上身微微前倾；手臂张开，肘微屈并保持这个角度。像抱一棵大树一样，把两只手从两边划弧线合到下胸前方，夹一下胸，再慢慢打开到胸口有拉伸感。整组只动肩关节，肘的弯度不变，不是推出去。肩前侧疼就停；打开时别拉过肩膀后面太多。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["front", "iso"], props: flyProp,
      hot: (P) => [{ on: "torso", dot: mid(P.pel, P.sc, 0.82), r: 7.5 }, irArm(P), irArm(P, "L")],
      notes: (P, k) => k === "con" ? [["front", P.R.hand, [-40, 30], "双手划弧线合拢", ORG], ["iso", P.R.elbow, [44, -20], "肘微屈，角度不变", LIME]]
        : k === "hold" ? [["front", P.sc, [-44, -30], "夹一下胸", ORG], ["iso", P.R.hand, [44, -10], "手停在下胸前", LIME]]
        : [["front", P.R.hand, [-40, 30], "慢慢打开", LIME], ["iso", P.sc, [-44, -30], "胸口有拉伸感就停", LIME]],
      mistake: { view: "iso", at: (W) => W.R.elbow, off: [44, -20], text: "✕ 弯肘变成推", e: 0.8 } },
    dip: { name: "双杠臂屈伸", pose: dipPose, order: "ecc", labels: { ecc: "下放", hold: "停", con: "撑起" }, tempo: "2/1/1",
      muscles: ["胸大肌", "肱三头肌", "三角肌前束"],
      cue: "双手撑在双杠上，手臂伸直，肩膀往下沉、远离耳朵，膝盖弯曲、脚在身后；上身稍往前倾，屈肘慢慢下放，肘往后，下到上臂大约和地面平行（肩膀不比肘低太多）就停，再撑起到手臂伸直。下放吸气、撑起呼气。肩前侧疼就停；撑不起来的先用弹力带辅助或做俯卧撑，肩不稳的先别做。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: () => dipBars(),
      hot: (P) => [{ on: "torso", dot: mid(P.pel, P.sc, 0.82), r: 7.5 }, irArm(P)],
      notes: (P, k) => k === "ecc" ? [["iso", P.sc, [-44, -24], "上身稍往前倾", LIME], ["side", P.R.elbow, [44, -10], "肘往后", LIME]]
        : k === "hold" ? [["iso", P.R.elbow, [44, -20], "上臂约和地面平行", LIME], ["side", P.sc, [-44, -24], "肩膀往下沉", LIME]]
        : [["iso", P.R.hand, [44, -10], "撑起到手臂伸直", ORG], ["side", P.R.knee, [-44, 10], "脚在身后", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-44, -24], text: "✕ 下得太深，肩膀前扣", e: 1 } },

    /* ── back ── */
    lat_pulldown: { name: "高位下拉", pose: latPose, order: "con", labels: { con: "拉下", hold: "停", ecc: "慢慢放回" }, tempo: "2/1/1",
      muscles: ["背阔肌", "下斜方肌", "菱形肌", "肱二头肌"],
      cue: "坐好，大腿卡在护垫下，双手比肩宽握住横杆；上身稍往后仰一点，胸口抬起。先把肩膀往下沉，再把肘往下、往后拉，横杆拉到锁骨或上胸，停一下，再慢慢放回到手臂伸直。上身角度不变，不靠后仰把杆拽下来；拉的时候呼气。肩膀疼就停；横杆不要拉到脖子后面。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: latProp, fore: latFore,
      hot: (P) => [{ on: "torso", dot: mid(P.pel, P.sc, 0.6), r: 7.5 }, irArm(P)],
      notes: (P, k) => k === "con" ? [["iso", P.R.elbow, [44, -10], "肘往下往后拉", ORG], ["side", P.cable, [50, -20], "拉到上胸", LIME]]
        : k === "hold" ? [["iso", P.sc, [-44, -24], "肩膀往下沉", ORG], ["side", P.sc, [-44, -24], "胸口抬起", LIME]]
        : [["iso", P.R.hand, [44, -10], "慢慢放到手臂伸直", LIME], ["side", P.pel, [-44, -20], "上身角度不变", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-44, -24], text: "✕ 身体大幅后仰，变成划船", e: 1 } },
    seated_cable_row: { name: "坐姿绳索划船", pose: seatedRowPose, order: "con", labels: { con: "拉向腹部", hold: "停", ecc: "慢慢伸回" }, tempo: "2/1/1",
      muscles: ["背阔肌", "菱形肌", "斜方肌中束", "三角肌后束", "肱二头肌"],
      cue: "坐在凳上，两脚踩住踏板，膝盖微屈，双手握住把手，背挺直；把肘贴着身体往后拉，把手拉到肚脐上方，肩胛骨往中间夹，停一下，再慢慢伸回到手臂伸直、肩胛骨被往前带。上身只在开始时稍往前、拉的时候回到直立，不前后摆着借力。拉的时候呼气。腰疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: srowProp, fore: srowFore,
      hot: (P) => [{ on: "torso", dot: mid(P.pel, P.sc, 0.65), r: 7.5 }, irArm(P)],
      notes: (P, k) => k === "con" ? [["iso", P.R.elbow, [44, -20], "肘贴着身体往后拉", ORG], ["side", P.cable, [30, -30], "拉到肚脐上方", LIME]]
        : k === "hold" ? [["iso", P.sc, [-44, -24], "肩胛骨往中间夹", ORG], ["side", P.sc, [-44, -24], "背挺直", LIME]]
        : [["iso", P.R.hand, [44, -10], "慢慢伸回", LIME], ["side", P.R.knee, [10, -30], "膝盖微屈", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-44, -24], text: "✕ 上身后仰借力", e: 1 } },
    face_pull: { name: "绳索面拉", pose: facePullPose, order: "con", labels: { con: "拉到脸前", hold: "停", ecc: "慢慢伸回" }, tempo: "2/1/1",
      muscles: ["三角肌后束", "斜方肌中束", "冈下肌", "菱形肌"],
      cue: "把滑轮调到比头稍高，装上绳索，双手掌心相对握住两端，后退一步站稳；把绳子拉向脸，同时把两手往两边分开，肘抬高、比手腕略低或齐平，停一下感觉肩胛骨往中间夹，再慢慢伸回。用轻重量、慢慢做，不耸肩、不后仰。肩膀疼就停。",
      src: "依据：没有找到专门研究绳索面拉的论文；多练斜方肌中下束、少用上束的思路参考 [R20]（只读到摘要；看的不是这个动作）",
      views: ["iso", "side"], props: faceProp, fore: ropeFore,
      hot: (P) => [{ on: "R.arm", dot: P.R.sh, r: 6.5 }, irArm(P), { on: "torso", dot: mid(P.pel, P.sc, 0.85), r: 6 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "两手往两边分开", ORG], ["side", P.R.elbow, [-30, -30], "肘抬高", LIME]]
        : k === "hold" ? [["iso", P.sc, [-44, -24], "肩胛骨往中间夹", ORG], ["side", P.head, [-40, -14], "不耸肩", LIME]]
        : [["iso", P.R.hand, [44, -20], "慢慢伸回", LIME], ["side", P.pel, [-40, -10], "身体不后仰", LIME]],
      mistake: { view: "side", at: (W) => W.R.elbow, off: [-44, 20], text: "✕ 肘掉下来，变成划船", e: 1 } },

    /* ── shoulders ── */
    lateral_raise: { name: "哑铃侧平举", pose: lateralPose, order: "con", labels: { con: "举起", hold: "停", ecc: "慢放" }, tempo: "2/1/2",
      muscles: ["三角肌中束", "斜方肌", "冈上肌"],
      cue: "站直，两手各拿一只轻哑铃垂在身体两侧，上身稍往前倾，肘微屈；把手臂往两侧抬到和肩膀差不多高，肘略高于手，停一下，再用 2 秒慢慢放下。用能控制的轻重量，不耸肩、不甩身体。肩膀疼就停，或者只举到不疼的高度。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["front", "iso"], fore: dbPair(V(1, 0, 0)),
      hot: (P) => [{ on: "R.arm", dot: P.R.sh, r: 7 }, { on: "L.arm", dot: P.L.sh, r: 7 }],
      notes: (P, k) => k === "con" ? [["front", P.R.hand, [-30, -30], "抬到和肩差不多高", ORG], ["iso", P.R.elbow, [44, -20], "肘略高于手", LIME]]
        : k === "hold" ? [["front", P.head, [-40, -20], "不耸肩", LIME], ["iso", P.R.elbow, [44, -20], "肘微屈", LIME]]
        : [["front", P.R.hand, [-30, -30], "慢慢放下", LIME], ["iso", P.sc, [-44, -24], "身体不甩", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-44, -24], text: "✕ 耸肩、身体后仰甩起来", e: 1 } },
    rear_delt_fly: { name: "俯身反向飞鸟", pose: rearFlyPose, order: "con", labels: { con: "向两侧抬起", hold: "停", ecc: "慢放" }, tempo: "2/1/2",
      muscles: ["三角肌后束", "菱形肌", "斜方肌中束"],
      cue: "两手各拿一只轻哑铃，膝盖微屈，屁股往后推，上身前倾到接近水平，背平，哑铃垂在肩膀下方；肘微屈，把手臂往两侧抬到大约和背齐平，肩胛骨轻轻往中间收，停一下再慢慢放下。上身角度不变，不靠起身甩。腰疼就停；腰撑不住可以趴在上斜凳上做。",
      src: "依据：没有找到专门研究俯身反向飞鸟的论文；多练斜方肌中下束、少用上束的思路参考 [R20]（只读到摘要；看的不是这个动作）",
      views: ["iso", "front"], fore: dbPair(V(1, 0, 0)),
      hot: (P) => [{ on: "R.arm", dot: P.R.sh, r: 7 }, { on: "L.arm", dot: P.L.sh, r: 7 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "手臂往两侧抬", ORG], ["front", P.R.hand, [-30, -30], "抬到和背齐平", LIME]]
        : k === "hold" ? [["iso", mid(P.pel, P.sc), [-30, -40], "背平", LIME], ["front", P.head, [-40, -24], "肩胛骨轻轻收", ORG]]
        : [["iso", P.R.hand, [44, -20], "慢慢放下", LIME], ["front", P.head, [-40, -24], "上身角度不变", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-44, -24], text: "✕ 上身抬起来甩", e: 1 } },

    /* ── arms ── */
    barbell_curl: { name: "杠铃弯举", pose: bbCurlPose, order: "con", labels: { con: "弯举", hold: "停", ecc: "慢放" }, tempo: "2/1/1",
      muscles: ["肱二头肌", "肱肌", "肱桡肌"],
      cue: "站直，两脚与髋同宽，掌心朝前、与肩同宽握住杠铃，垂在大腿前；上臂贴住身体两侧不动，只弯肘把杠铃弯到胸前，停一下，再用 2 秒慢慢放到手臂伸直。身体不前后晃，不靠甩腰。弯起时呼气。手腕或肘内侧疼就停，可以改用曲杆或哑铃。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: irBar,
      hot: (P) => [irArm(P), irArm(P, "L")],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "只弯肘", ORG], ["side", P.R.elbow, [-44, -10], "上臂贴住身体", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [44, -20], "停一下", LIME], ["side", P.sc, [-44, -24], "身体不晃", LIME]]
        : [["iso", P.R.hand, [44, -20], "慢慢放到伸直", LIME], ["side", P.R.elbow, [-44, -10], "上臂不动", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-44, -24], text: "✕ 身体后仰甩起来", e: 0.8 } },
    db_curl: { name: "哑铃弯举", pose: dbCurlPose, order: "con", labels: { con: "弯举", hold: "停", ecc: "慢放" }, tempo: "2/1/1",
      muscles: ["肱二头肌", "肱肌", "肱桡肌"],
      cue: "站直，两手各拿一只哑铃垂在身体两侧，掌心朝前；上臂贴住身体，只弯肘把哑铃弯到肩前，停一下，再用 2 秒慢慢放到手臂伸直。肘不要往前跑，身体不晃。也可以左右交替。弯起时呼气。肘内侧疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], fore: IR_DB,
      hot: (P) => [irArm(P), irArm(P, "L")],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "只弯肘", ORG], ["side", P.R.elbow, [-44, -10], "上臂贴住身体", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [44, -20], "掌心朝上", LIME], ["side", P.sc, [-44, -24], "身体不晃", LIME]]
        : [["iso", P.R.hand, [44, -20], "慢慢放到伸直", LIME], ["side", P.R.elbow, [-44, -10], "肘不往前跑", LIME]],
      mistake: { view: "side", at: (W) => W.R.elbow, off: [44, 10], text: "✕ 肘往前跑", e: 0.9 } },
    hammer_curl: { name: "锤式弯举", pose: hammerPose, order: "con", labels: { con: "弯举", hold: "停", ecc: "慢放" }, tempo: "2/1/1",
      muscles: ["肱桡肌", "肱肌", "肱二头肌"],
      cue: "站直，两手各拿一只哑铃垂在身体两侧，掌心相对（像握锤子）；上臂贴住身体，只弯肘把哑铃弯到肩前，掌心一直相对，停一下，再慢慢放下。身体不前后晃。弯起时呼气。肘或前臂疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], fore: hammerDbs,
      hot: (P) => [irFore(P), irArm(P)],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "掌心相对弯起", ORG], ["side", P.R.elbow, [-44, -10], "上臂贴住身体", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [44, -20], "停一下", LIME], ["side", P.sc, [-44, -24], "身体不晃", LIME]]
        : [["iso", P.R.hand, [44, -20], "慢慢放下", LIME], ["side", P.R.elbow, [-44, -10], "上臂不动", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-44, -24], text: "✕ 身体后仰甩起来", e: 0.8 } },
    triceps_pushdown: { name: "绳索下压", pose: pushdownPose, order: "con", labels: { con: "压下", hold: "停", ecc: "慢慢回" }, tempo: "2/1/1",
      muscles: ["肱三头肌"],
      cue: "面对高滑轮站好，装上绳索，双手掌心相对握住；上身稍往前倾，上臂贴住身体两侧、肘固定不动，从胸前把绳子往下压到手臂伸直，最低点把两只手稍往两边分开，停一下，再慢慢回到前臂接近水平。只动肘关节，肩膀不往下压。肘疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: pushProp, fore: ropeFore,
      hot: (P) => [irArm(P), irArm(P, "L")],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -10], "压到手臂伸直", ORG], ["side", P.R.elbow, [-44, -10], "肘固定在身体两侧", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [44, -10], "两手稍往两边分开", LIME], ["side", P.sc, [-44, -24], "肩膀不往下压", LIME]]
        : [["iso", P.R.hand, [44, -10], "慢慢回到胸前", LIME], ["side", P.R.elbow, [-44, -10], "肘不动", LIME]],
      mistake: { view: "side", at: (W) => W.R.elbow, off: [44, -10], text: "✕ 肘往前跑、肩膀帮忙压", e: 0 } },
    overhead_triceps_ext: { name: "哑铃过头臂屈伸", pose: ohTriPose, order: "ecc", labels: { ecc: "慢慢放到脑后", hold: "停", con: "伸直" }, tempo: "2/1/1",
      muscles: ["肱三头肌"],
      cue: "站直或坐在有靠背的凳上，双手托住一只哑铃的一端，举到头顶正上方；上臂贴近耳朵、肘朝前上方，只弯肘把哑铃慢慢放到脑后，后臂（三头肌）有拉伸感就停，再伸直手臂把哑铃举回头顶。收紧腹部，腰不后仰，肘不往两边张。肘或肩疼就停；肩举不过头的先换成绳索下压。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["side", "iso"], fore: ohTriDb,
      hot: (P) => [irArm(P), irArm(P, "L")],
      notes: (P, k) => k === "ecc" ? [["side", P.R.hand, [-44, 20], "慢慢放到脑后", LIME], ["iso", P.R.elbow, [44, -10], "上臂贴近耳朵", LIME]]
        : k === "hold" ? [["side", P.R.elbow, [44, -10], "后臂有拉伸感", LIME], ["iso", mid(P.pel, P.sc, 0.4), [-44, -10], "腰不后仰", LIME]]
        : [["side", P.R.hand, [-44, -10], "伸直举回头顶", ORG], ["iso", P.R.elbow, [44, -10], "肘不往两边张", LIME]],
      mistake: { view: "iso", at: (W) => W.R.elbow, off: [44, -10], text: "✕ 肘往两边张开", e: 1 } },
    reverse_curl: { name: "反握弯举", pose: revCurlPose, order: "con", labels: { con: "弯举", hold: "停", ecc: "慢放" }, tempo: "2/1/2",
      muscles: ["肱桡肌", "肱肌", "前臂伸肌"],
      cue: "站直，掌心朝下、与肩同宽握住杠铃（或曲杆），垂在大腿前；上臂贴住身体，手腕保持平直，只弯肘把杠铃弯到胸前，停一下再慢慢放下。重量比正握弯举轻得多。手腕不要往下垂，肘不往前跑。手腕或肘外侧疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], props: irBar,
      hot: (P) => [irFore(P), irFore(P, "L")],
      notes: (P, k) => k === "con" ? [["iso", P.R.hand, [44, -20], "掌心朝下弯起", ORG], ["side", P.R.elbow, [-44, -10], "上臂贴住身体", LIME]]
        : k === "hold" ? [["iso", P.R.hand, [44, -20], "手腕平直", LIME], ["side", P.sc, [-44, -24], "身体不晃", LIME]]
        : [["iso", P.R.hand, [44, -20], "慢慢放下", LIME], ["side", P.R.elbow, [-44, -10], "上臂不动", LIME]],
      mistake: { view: "side", at: (W) => W.R.elbow, off: [44, 10], text: "✕ 肘往前跑", e: 0.9 } },
    wrist_curl: { name: "腕弯举", pose: wristFlexPose, isoYaw: -115, order: "con", labels: { con: "卷起", hold: "停", ecc: "慢放" }, tempo: "2/1/2",
      muscles: ["前臂屈肌"],
      cue: "坐在凳子上，身体前倾，两前臂放在大腿上、手腕伸出膝盖外，掌心朝上，每只手握一只轻哑铃；前臂贴住大腿不动，先让哑铃慢慢垂到手腕往下弯，再只用手腕把哑铃往上卷到最高，停一下，再慢慢放下。手腕或前臂疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["front", "iso"], props: seat, fore: wristDbs,
      hot: (P) => [irFore(P), irFore(P, "L")],
      notes: (P, k) => k === "con" ? [["front", P.R.hand, [20, -60], "只动手腕", ORG], ["iso", P.R.fist, [36, -20], "掌心朝上", LIME]]
        : k === "hold" ? [["front", P.R.fist, [24, -56], "卷到最高", LIME], ["iso", P.R.elbow, [-50, 14], "前臂贴住大腿", LIME]]
        : [["front", P.R.fist, [24, -56], "慢慢放下", LIME], ["iso", P.R.elbow, [-50, 14], "前臂贴住大腿", LIME]],
      mistake: { view: "front", at: (W) => W.R.elbow, off: [-44, -40], text: "✕ 抬前臂、身体借力" } },

    /* ── legs and hips ── */
    hip_thrust: { name: "杠铃臀推", pose: hipThrustPose, order: "con", labels: { con: "顶髋", hold: "停", ecc: "下放" }, tempo: "2/1/1",
      muscles: ["臀大肌", "腘绳肌", "股四头肌"],
      cue: "背靠一张稳的凳子坐在地上，凳子边缘顶在肩胛骨下方，杠铃（套上护垫）放在髋部折痕上，双手扶住；两脚踩地、比髋略宽，顶到最高时小腿竖直。收紧腹部、下巴微收，用脚跟把髋往上顶到肩、髋、膝成一条线，臀部夹紧停一下，再慢慢放下。最高点不要靠腰往上拱。腰疼就停；没练过的先做单腿臀桥或徒手臀推。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["side", "iso"], props: (P) => [...htBench(), ...irBar(P)],
      hot: (P) => [{ on: "R.leg", dot: P.R.hip, r: 7.5 }, { on: "L.leg", dot: P.L.hip, r: 7.5 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5, a: 0.6 }],
      notes: (P, k) => k === "con" ? [["side", P.R.ankle, [40, -40], "脚跟往下踩", ORG], ["iso", P.R.hip, [-44, -24], "髋往上顶", ORG]]
        : k === "hold" ? [["side", P.pel, [10, -50], "肩髋膝一条线", LIME], ["iso", P.head, [-40, -24], "下巴微收", LIME]]
        : [["side", P.pel, [10, -50], "慢慢放下", LIME], ["iso", P.R.knee, [44, -20], "小腿竖直", LIME]],
      mistakes: [{ view: "side", at: (W) => mid(W.pel, W.sc, 0.3), off: [10, -50], text: "✕ 腰往上拱，不是髋发力", e: 1 },
        { view: "iso", at: (W) => W.R.knee, off: [44, -24], text: "✕ 膝盖内扣", e: 1 },
        { view: "side", at: (W) => mid(W.R.knee, W.R.ankle, 0.45), off: [14, -68], text: "✕ 脚踩得太远", e: 1 }] },
    walking_lunge: { name: "哑铃行进弓步", pose: lungePose, alt: true, repsMul: 2, altLab: ["右腿在前", "左腿在前"],
      phases: [["ecc", "迈步下蹲", 1.6, 0, 0.5], ["hold", "停", 0.5, 0.5, 0.5], ["con", "蹬起，后脚跟上", 1.4, 0.5, 1]],
      muscles: ["股四头肌", "臀大肌", "内收肌", "臀中肌"],
      cue: "两手各拿一只哑铃垂在身体两侧，站直；一条腿向前迈一大步，后膝往地面沉、快碰地时停，前膝对准脚尖、小腿接近竖直，上身直立；前脚踩实往上蹬，后脚往前收到前脚旁边站直，再换另一条腿迈步，一步一步往前走。场地不够就走一段再转身。膝盖疼就缩小步子或减重，站不稳就先不拿哑铃。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "side"], fore: dbPair(V(1, 0, 0)),
      hot: (P, s) => { const f = s > 0 ? P.R : P.L, key = s > 0 ? "R.leg" : "L.leg"; return [{ on: key, seg: [f.knee, f.hip], w: 6, a: 0.85 }, { on: key, dot: f.hip, r: 7 }]; },
      notes: (P, k, s) => { const f = s > 0 ? P.R : P.L;
        return k === "ecc" ? [["iso", f.ankle, [-44, -24], "向前迈一大步", LIME], ["side", P.sc, [-44, -24], "上身直立", LIME]]
          : k === "hold" ? [["iso", f.knee, [44, -24], "前膝对准脚尖", LIME], ["side", (s > 0 ? P.L : P.R).knee, [-40, 20], "后膝快碰地", LIME]]
          : [["iso", f.hip, [-44, -24], "前脚蹬起", ORG], ["side", P.pel, [-44, -24], "后脚收到前脚旁", LIME]]; },
      mistake: { view: "iso", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [44, -24], text: "✕ 前膝内扣", e: 0.5 } },
    standing_calf_raise: { name: "杠铃站姿提踵", pose: stCalfPose, order: "con", labels: { con: "踮起", hold: "停", ecc: "慢放" }, tempo: "1/1/2",
      muscles: ["腓肠肌", "比目鱼肌"],
      cue: "像深蹲一样从架子上取杠，杠铃压在后背上方，两脚与髋同宽，可以把前脚掌踩在杠铃片上加大幅度；膝盖伸直但不锁死，脚跟直上直下踮到最高，停一下，再慢慢放到最低。不靠屈膝弹。站不稳就先用哑铃或扶着东西做；跟腱疼就停。",
      src: "依据：提踵时小腿肌肉的肌电 [R23]；直膝提踵时腓肠肌参与更多 [R68]（只读到摘要）",
      views: ["iso", "side"], props: squatProp,
      hot: (P) => [{ on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.9 }, { on: "L.leg", seg: [P.L.ankle, P.L.knee], w: 5, a: 0.9 }],
      notes: (P, k) => k === "con" ? [["iso", P.R.ankle, [-44, -26], "小腿发力踮到顶", ORG], ["side", P.R.knee, [-44, -22], "膝盖伸直", LIME]]
        : k === "hold" ? [["iso", P.R.ankle, [-44, -26], "顶端停住", LIME], ["side", P.bar.c, [-50, -20], "杠铃压在后背", LIME]]
        : [["iso", P.R.ankle, [-44, -26], "慢慢放到最低", LIME], ["side", P.R.knee, [-44, -22], "不靠屈膝弹", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [-44, -22], text: "✕ 屈膝借力弹起", e: 1 } },
    seated_calf_raise: { name: "坐姿提踵", pose: seatedCalfPose, order: "con", labels: { con: "踮起", hold: "停", ecc: "慢放" }, tempo: "2/1/2",
      muscles: ["比目鱼肌", "腓肠肌"],
      cue: "坐在凳子上，大腿水平，前脚掌踩在一块杠铃片或木块上，脚跟悬空；两只哑铃（或一个杠铃片）放在膝盖上，用手扶稳。先让脚跟慢慢放到最低，小腿有拉伸感，再把脚跟抬到最高，停一下，再慢慢放下。膝盖一直弯着，这样练的主要是比目鱼肌。跟腱疼就停。",
      src: "依据：屈膝提踵时，比目鱼肌的活动比直膝时稍多、腓肠肌稍少 [R68]（48 名成人；只读到摘要）",
      views: ["side", "iso"], props: scalfProp, fore: scalfDbs,
      hot: (P) => [{ on: "R.leg", seg: [P.R.ankle, P.R.knee], w: 5, a: 0.9 }, { on: "L.leg", seg: [P.L.ankle, P.L.knee], w: 5, a: 0.9 }],
      notes: (P, k) => k === "con" ? [["side", P.R.ankle, [-40, 20], "脚跟抬到最高", ORG], ["iso", P.R.knee, [44, -20], "膝盖一直弯着", LIME]]
        : k === "hold" ? [["side", P.R.ankle, [-40, 20], "顶端停住", LIME], ["iso", P.R.hand, [44, -20], "手扶稳哑铃", LIME]]
        : [["side", P.R.ankle, [-40, 20], "慢慢放到最低", LIME], ["iso", P.R.knee, [44, -20], "小腿有拉伸感", LIME]],
      mistake: { view: "side", at: (W) => W.R.ankle, off: [-40, 20], text: "✕ 脚跟没放下去，幅度太小", e: 0 } },

    /* ── hinge ── */
    back_extension: { name: "山羊挺身", pose: backExtPose, order: "ecc", labels: { ecc: "慢慢下放", hold: "停", con: "抬起" }, tempo: "2/1/1",
      muscles: ["竖脊肌", "臀大肌", "腘绳肌"],
      cue: "调好 45° 山羊挺身凳，护垫在髋骨下方（不顶住肚子），脚跟卡在滚轴下；双手交叉放在胸前，从头到脚成一条直线开始，屈髋慢慢往下放到上身接近竖直，再用臀部和背部把上身抬回到和腿成一条线就停。顶端不往后拱腰。腰疼就停；刚开始只做小幅度，熟练后再抱杠铃片加重。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["side", "iso"], props: () => backExtBench(BX_A, BX_U),
      hot: (P) => [irTrunk(P, 0.05, 0.6, 8), { on: "R.leg", dot: P.R.hip, r: 7 }],
      notes: (P, k) => k === "ecc" ? [["side", P.pel, [44, -30], "屈髋慢慢下放", LIME], ["iso", P.sc, [-44, -24], "背平", LIME]]
        : k === "hold" ? [["side", P.head, [44, -10], "上身接近竖直", LIME], ["iso", P.R.hand, [44, -20], "双手交叉在胸前", LIME]]
        : [["side", P.pel, [44, -30], "臀和背发力抬起", ORG], ["iso", P.sc, [-44, -24], "到一条线就停", LIME]],
      mistake: { view: "side", at: (W) => W.head, off: [-44, -10], text: "✕ 顶端往后拱腰", e: 0 } },
    cable_pull_through: { name: "绳索髋屈伸", pose: pullThroughPose, order: "ecc", labels: { ecc: "屁股往后推", hold: "停", con: "髋往前送" }, tempo: "2/1/1",
      muscles: ["臀大肌", "腘绳肌", "竖脊肌"],
      cue: "背对低滑轮站好，绳索从两腿之间穿过，双手握住两端，往前走两步让绳子绷紧，两脚比肩略宽；膝盖微屈，屁股往后推、上身前倾，手臂放松跟着被拉到两腿之间，背平；再用臀部发力把髋往前送、站直，臀部夹紧，不后仰。手臂只是挂着，不用手拉。腰疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["side", "iso"], props: ptProp, fore: ropeFore,
      hot: (P) => [{ on: "R.leg", dot: P.R.hip, r: 7.5 }, { on: "R.leg", seg: [P.R.knee, P.R.hip], w: 5.5, a: 0.8 }],
      notes: (P, k) => k === "ecc" ? [["side", P.pel, [-44, -30], "屁股往后推", LIME], ["iso", mid(P.pel, P.sc), [-30, -40], "背平", LIME]]
        : k === "hold" ? [["side", P.R.knee, [44, -10], "膝盖微屈", LIME], ["iso", P.R.hand, [44, 10], "手臂只是挂着", LIME]]
        : [["side", P.pel, [-44, -30], "臀部发力往前送", ORG], ["iso", P.sc, [-44, -24], "站直不后仰", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [44, -10], text: "✕ 蹲下去了，不是屈髋", e: 1 } },

    /* ── core ── */
    cable_woodchop: { name: "绳索伐木", pose: cableChopPose, perSide: ["右上→左下", "左上→右下"], unit: "侧", order: "con", labels: { con: "劈下", hold: "停", ecc: "回到高处" }, tempo: "1/1/2",
      muscles: ["腹斜肌", "腹横肌", "臀大肌", "腹直肌"],
      cue: "把滑轮调到高处，侧对器械站好，两脚比肩宽，双手握住把手举在靠近器械一侧的肩上方；手臂基本伸直，由髋和躯干带动转身，把把手斜着拉到对侧膝盖外侧，后脚脚跟跟着转，停一下，再控制着回到高处。不是只用手臂拉。做完一侧换另一侧。腰疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["iso", "front"], props: chopProp, fore: chopFore,
      hot: (P) => [irTrunk(P, 0.1, 0.7, 10)],
      notes: (P, k) => k === "con" ? [["iso", P.pel, [-44, -24], "髋和躯干带动转身", ORG], ["front", P.R.hand, [-30, -30], "斜着拉到对侧膝外", LIME]]
        : k === "hold" ? [["iso", P.sc, [-44, -24], "停一下", LIME], ["front", P.pel, [0, -60], "后脚跟跟着转", LIME]]
        : [["iso", P.sc, [-44, -24], "控制着回到高处", LIME], ["front", P.pel, [0, -60], "手臂基本伸直", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-44, -24], text: "✕ 只用手臂，身体没转", e: 1 } },
    ab_wheel: { name: "健腹轮", pose: abWheelPose, order: "ecc", labels: { ecc: "慢慢滚出", hold: "停", con: "收回" }, tempo: "2/1/2",
      muscles: ["腹直肌", "腹斜肌", "背阔肌"],
      cue: "跪在软垫上，双手握住健腹轮放在肩膀正下方；收紧腹部、臀部夹紧，让骨盆微微后倾，慢慢把轮子往前滚，身体跟着放长，只滚到还能保持腰不塌的距离，停一下，再用腹部把轮子拉回来。刚开始只滚一小段，或者对着墙滚。腰往下塌或腰疼就停；没练过的先练死虫式和平板支撑。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["side", "iso"], fore: (P) => abWheel(P.wheel),
      hot: (P) => [irTrunk(P, 0.1, 0.7, 10)],
      notes: (P, k) => k === "ecc" ? [["side", P.wheel, [20, -40], "慢慢往前滚", LIME], ["iso", mid(P.pel, P.sc), [-30, -40], "收紧腹部，腰不塌", LIME]]
        : k === "hold" ? [["side", P.pel, [-30, -40], "臀部夹紧", LIME], ["iso", mid(P.pel, P.sc), [-30, -40], "只滚到能控制的距离", LIME]]
        : [["side", P.pel, [-30, -40], "用腹部拉回来", ORG], ["iso", P.wheel, [40, -30], "轮子回到肩下", LIME]],
      mistake: { view: "side", at: (W) => W.pel, off: [-30, 30], text: "✕ 塌腰", e: 1 } },
    cable_crunch: { name: "绳索卷腹", pose: cableCrunchPose, order: "con", labels: { con: "卷下去", hold: "停", ecc: "慢慢起来" }, tempo: "2/1/1",
      muscles: ["腹直肌", "腹斜肌"],
      cue: "面对高滑轮跪下，双手握住绳索两端放在头两侧；髋固定在膝盖正上方不动，呼气，用腹部把肋骨往骨盆方向卷，背弓成圆弧、头跟着往下，停一下，再慢慢展开回到上身直立。是脊柱卷起来，不是屁股往后坐、用髋弯腰；手只是扶着绳子，不用手拉。腰疼就停。",
      src: "依据：没有找到专门研究这个动作的论文；这里是健身房里常见的做法",
      views: ["side", "iso"], props: crunchProp, fore: ropeFore,
      hot: (P) => [irTrunk(P, 0.15, 0.8, 10)],
      notes: (P, k) => k === "con" ? [["side", mid(P.pel, P.sc), [-30, -40], "肋骨往骨盆卷", ORG], ["iso", P.pel, [-44, -24], "髋固定不动", LIME]]
        : k === "hold" ? [["side", mid(P.pel, P.sc), [-30, -40], "呼气，停一下", LIME], ["iso", P.R.hand, [44, -20], "手只是扶着绳子", LIME]]
        : [["side", mid(P.pel, P.sc), [-30, -40], "慢慢展开", LIME], ["iso", P.pel, [-44, -24], "髋在膝盖正上方", LIME]],
      mistake: { view: "side", at: (W) => W.pel, off: [-44, -24], text: "✕ 屁股往后坐，用髋弯腰", e: 1 } },
    farmer_carry: { name: "农夫行走", pose: farmerPose, muscles: ["前臂屈肌", "斜方肌", "腹斜肌", "腰方肌"],
      cue: "两手各提一只重哑铃（或壶铃）垂在身体两侧，站直，肩膀往下沉、往后收，收紧腹部；小步、稳稳地往前走，正常呼吸，不耸肩、不弯腰、身体不左右晃。走完放下时屈髋屈膝，背平地放到地上。握不住或腰疼就放下。",
      src: "依据：几种大力士项目（包括负重行走）对躯干肌肉的要求和常规举重不一样 [R67]（只读到摘要）",
      views: ["iso", "front"], fore: dbPair(V(1, 0, 0)),
      hot: (P) => [irFore(P), irFore(P, "L"), irTrunk(P, 0.1, 0.7, 9)],
      cycle: (P) => [["iso", P.R.hand, [44, -10], "握紧哑铃", ORG], ["front", P.sc, [-44, -30], "肩膀往下沉", LIME],
        ["iso", P.pel, [-44, -20], "小步稳稳地走", LIME], ["front", P.head, [-40, -16], "站直，正常呼吸", LIME]],
      mistake: { view: "iso", at: (W) => W.sc, off: [-44, -24], text: "✕ 耸肩、弯腰" } },
  });
/* ── before the slope and after sport: a standing warm-up for snowboard boots, and a session of quiet stretches. Poses
     here, doses in strength/strength.toml. Standing moves face +x; lying ones have the head toward +x. A hold's pose runs on
     the clock t: the march and the wrist circles keep moving, a stretch only breathes. ── */
  const snBreath = (t, a = 0.5) => a * Math.sin(t * Math.PI / 2.5);
  /* the engine eases every phase; a circle should turn at one speed, so this takes the easing of the half from a to b out again */
  const snEven = (e, a, b) => { const y = ctc((e - a) / (b - a)); return lerp(a, b, 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3)); };
  /* the toe of a foot that hangs at a right angle to its shin; the shin points `a` degrees forward of straight down */
  const snToe = (a) => V(16 * Math.cos(a * deg) + 6.5 * Math.sin(a * deg), 16 * Math.sin(a * deg) - 6.5 * Math.cos(a * deg), 0);
  /* a foot on the floor at x, z turned about the ball of the foot (lift > 0, the heel comes up) or about the heel (lift < 0,
     the toes come up), in degrees: its ankle and its toe */
  function snFoot(x, z, lift, yaw = 0) {
    const a = lift * deg, turnBy = (p, c, r) => V(c.x + (p.x - c.x) * Math.cos(r) + (p.y - c.y) * Math.sin(r), c.y - (p.x - c.x) * Math.sin(r) + (p.y - c.y) * Math.cos(r), 0);
    const ank = V(0, 8, 0), toe = V(16, 1.5, 0), c = lift > 0 ? toe : V(-3, 1.5, 0);
    const out = (p) => V(x + p.x * Math.cos(yaw * deg), p.y, z + p.x * Math.sin(yaw * deg));
    return { ankle: out(turnBy(ank, c, a)), toe: out(turnBy(toe, c, a)) };
  }
  /* a wall across the figure's way at x */
  const snWall = (x, h = 162) => [x, x + 8, 0, h, -36, 36];
  /* the hands, for the moves that bend the wrist: the skeleton ends at the wrist, so the palm is drawn as one more short
     piece of forearm. P.palm holds where the fingers point, from each wrist;
     in winter clothes the mitten follows it instead */
  const snPalms = (P) => ["L", "R"].map((k) => { const a = P[k].hand, b = add(a, P.palm[k]);
    return { palm: true, z: 0.2, caps: [[a, b, 4.1]], draw: (cam) => cap(cam.p(a), cam.p(b), 5, SKIN) }; });

  /* ── warm-up ── */
  /* brisk march on the spot, knees to hip height, the opposite arm swinging. Mistake: leaning back to get the knee up */
  function marchPose(e, s, m, t) {
    const w = Math.sin(t * Math.PI * 1.8), up = (sg) => Math.max(0, sg * w), th = 3 - 17 * m;
    const leg = (sg) => { const k = up(sg), a = V(29 * k, 8 + 45 * k, sg * 9); return { a, t: snToe(-14 * Math.sin(Math.PI * k)) }; };
    const R = leg(1), L = leg(-1), arm = (sg) => { const f = -sg * w; return V(7 + (f > 0 ? 22 : 17) * f, -35 + (f > 0 ? 14 : 4) * Math.abs(f), 3); };
    return ctBody({ pel: V(0, 90.5 - 1.5 * Math.cos(2 * Math.PI * 1.8 * t), 0), th, aR: R.a, tR: R.t, aL: L.a, tL: L.t,
      hR: arm(1), hL: arm(-1), eR: V(-1, -0.4, 0.2), eL: V(-1, -0.4, 0.2) });
  }
  /* big arm circles: six forward, then six backward; behind the body the arms swing a little wider, as shoulders do.
     Mistake: small circles with bent elbows */
  function armCirclePose(e, s, m, t, rp = 0) {
    const u = e < 0.5 ? snEven(e, 0, 0.5) : snEven(e, 0.5, 1), a = (rp % 12 < 6 ? 1 : -1) * u * 2 * Math.PI, x = Math.sin(a), y = -Math.cos(a);
    const r = lerp(53.8, 36, m), d = mul(norm(V(x * (x < 0 ? 0.72 : 0.95), y, 0.22 + 0.5 * Math.max(0, -x))), r);
    const ep = V(-0.6, -0.5, 0.8);
    return ctBody({ pel: V(0, 90, 0), th: 1, aL: V(0, 8, -12), aR: V(0, 8, 12), hL: d, hR: d, eL: ep, eR: ep });
  }
  /* the riding stance: feet wide and turned out a little, knees bent over the toes. z −: the front foot's side for a rider
     whose left foot leads. o: pelvis height, sideways place, trunk pitch */
  const SN_STANCE = 27;
  const stanceLegs = () => ({ aL: V(0, 8, -SN_STANCE), tL: ctToe(-14), kL: V(1, 0, -0.35), aR: V(0, 8, SN_STANCE), tR: ctToe(14), kR: V(1, 0, 0.35) });
  /* turning the shoulders toward the nose (side +1, the left) and the tail, the arms held out over the board; the hips stay.
     Mistake: the hips and knees turn along and the legs straighten */
  function stanceTwistPose(e, s, m) {
    const o = { pel: V(-13 + 8 * m, 75 + 7 * m * e, 0), th: 15 - 6 * m, ys: -52 * e, yh: -4 * e - 36 * m * e, ...stanceLegs(),
      hL: V(5, -8, 51), hR: V(5, -8, 51), eL: V(-0.3, -1, 0), eR: V(-0.3, -1, 0) };
    if (m) Object.assign(o, { kL: ctFwd(-14 - 40 * m * e), kR: ctFwd(14 - 62 * m * e) });
    const P = ctBody(o);
    return s < 0 ? mirror(P) : P;
  }
  /* leg swing: e 0 behind … 1 in front; the knee bends as the foot passes the floor. Mistake: the trunk swings with it */
  function legSwingPose(e, s, m) {
    const a = lerp(-20, 56, e), k = lerp(30, 14, e) + 50 * Math.sin(Math.PI * e), b = a - k, pel = V(0, 90.5, -3), hip = add(pel, V(0, 0, D.hipW));
    const at = (d, r) => V(Math.sin(d * deg) * r, -Math.cos(d * deg) * r, 0);
    const P = ctBody({ pel, th: 2 + m * lerp(20, -24, e), aL: V(0, 8, -10), aR: add(add(add(hip, at(a, D.thigh)), at(b, D.shank)), V(0, 0, 1)), tR: snToe(b), kR: V(Math.cos(a * deg), Math.sin(a * deg), 0),
      hL: V(6 + 12 * e, -26, 40), hR: V(10 - 14 * e, -26, 40), eL: V(-0.4, -1, 0), eR: V(-0.4, -1, 0) });
    return s < 0 ? mirror(P) : P;
  }
  /* knee up in front (e to .45), then out to the side; the trunk stays upright over the standing leg.
     Mistake: leaning over to the other side */
  function hipOpenPose(e, s, m) {
    const up = ease(ctc(e / 0.45)), open = ease(ctc((e - 0.4) / 0.6)), yaw = 74 * open, p = 86 * up;
    const pel = V(0, 90.5, -3), hip = add(pel, V(0, 0, D.hipW)), dir = add(mul(ctFwd(yaw), Math.sin(p * deg)), V(0, -Math.cos(p * deg), 0));
    const knee = add(hip, mul(dir, D.thigh)), ank = add(knee, V(-6 * Math.sin(Math.PI * up), -41, 0));
    const waist = (sg) => add(pel, V(2, 6, sg * 15));
    const P = ctBody({ pel, th: 2, roll: -24 * m * open, aL: V(0, 8, -10), aR: V(ank.x, Math.max(8, ank.y), ank.z), tR: add(mul(ctFwd(yaw), 16), V(0, -6.5, 0)), kR: add(dir, V(0.02, 0, 0)), kL: V(1, 0, -0.1),
      HL: waist(-1), HR: add(waist(1), V(-4 * up, 5 * up, 1.5 * up)), eL: V(-0.7, 0, 1), eR: V(-0.7, 0, 1) });
    return s < 0 ? mirror(P) : P;
  }
  /* squat with the arms long: e 0 tall, hands overhead … 1 down, hands low in front. Mistake: the knees cave in */
  function squatReachPose(e, s, m) {
    const th = lerp(1, 40, e), a = lerp(174, 34, e) * deg, rel = V(53.7 * Math.sin(a), -53.7 * Math.cos(a), -2);
    const kn = (sg) => V(1, 0, sg * lerp(0.35, -0.3, m * e));
    return ctBody({ pel: V(-27 * e, lerp(90, 54, e), 0), th, aL: V(0, 8, -17), tL: ctToe(-14), kL: kn(-1), aR: V(0, 8, 17), tR: ctToe(14), kR: kn(1),
      hL: rel, hR: rel, eL: V(-0.4, -0.6, 0.8), eR: V(-0.4, -0.6, 0.8) });
  }
  /* weight from the middle over one foot, side +1 over the front (left) one; the shoulders travel with the hips. Mistake:
     only the trunk leans over, the hips stay in the middle */
  function weightShiftPose(e, s, m) {
    const z = 20 * e * (1 - 0.85 * m), W = 36, arm = V(12, -36, 22);
    const P = ctBody({ pel: V(-15, 74 - 5 * e, z), th: 17, roll: 26 * m * e, yh: 0, ys: 0, aR: V(0, 8, W), tR: ctToe(14), kR: V(1, 0, 0.5), aL: V(0, 8, -W), tL: ctToe(-14), kL: V(1, 0, -0.5),
      hL: arm, hR: arm, eL: V(-0.6, -0.6, 0.5), eR: V(-0.6, -0.6, 0.5) });
    return s > 0 ? mirror(P) : P;
  }
  /* toe edge and heel edge: e 1 up on the balls of the feet, hips forward over them; e 0 on the heels, toes up, hips back and
     the arms ahead as a counterweight. The knees stay bent. Mistake: straight knees, bending at the waist */
  function edgeRockPose(e, s, m) {
    const lift = lerp(-36, 26, e), fL = snFoot(0, -17, lift, -8), fR = snFoot(0, 17, lift, 8), arm = lv(V(32, -26, 6), V(14, -40, 10), e);
    return ctBody({ pel: V(lerp(-24, -3, e) - 9 * m, lerp(71, 78, e) + lerp(13, 14, e) * m, 0), th: lerp(31, 9, e) + lerp(20, 36, e) * m,
      aL: fL.ankle, tL: sub(fL.toe, fL.ankle), kL: V(1, 0, -0.25), aR: fR.ankle, tR: sub(fR.toe, fR.ankle), kR: V(1, 0, 0.25), hL: arm, hR: arm, eL: V(-0.6, -0.8, 0.4), eR: V(-0.6, -0.8, 0.4) });
  }
  /* a small two-foot hop, landing low and quiet: the jump timeline of court.js with a calm arm swing. Mistake: landing on
     almost straight legs */
  function softHopPose(e, s, m) {
    const k = ctHop(e, 0.42, 0.55, 11, -24), stiff = e > 0.66 ? m : 0;
    return ctJump(V(0, 0, 0), lerp(k.c, 0.06, stiff), k.h, k.a > 0 ? k.a * 0.26 : k.a, 0);
  }
  /* loose fists drawing circles from the wrists, the forearms still and the elbows by the sides; every 8 s the other way
     round. Mistake: the elbows leave the sides and the whole arm waves about */
  function wristCirclePose(e, s, m, t) {
    const a = (Math.floor(t / 8) % 2 ? -1 : 1) * t * Math.PI * 1.1, c = Math.cos(a), d = Math.sin(a);
    const arm = (sg) => (sh, sc) => ({ hand: add(sc, V(27 + 5 * m, -27 + (10 + 6 * c) * m, sg * (15 + (14 - 6 * d) * m))), ep: V(-0.4, -1 + 0.6 * m, sg * (0.4 + 1.4 * m)) });
    const P = stand({ pel: V(0, 90, 0), th: 2, L: arm(-1), R: arm(1) });
    P.palm = { L: V(6, 5 * c, -5 * d), R: V(6, 5 * c, 5 * d) };
    return P;
  }

  /* ── stretches ── */
  /* calf: a long step, both hands on the wall, the back leg (side s) straight with its heel down; one line from that heel to
     the head. Mistake: the back heel lifts and the knee gives */
  const CALF_WALL = 75;
  function calfStretchPose(e, s, m, t) {
    const pel = V(6 - 3 * m, 83.6 + snBreath(t, 0.3), 0), f = snFoot(-34, 9, 34 * m), h = (z) => V(CALF_WALL - 3.2, 131, z);
    const P = ctBody({ pel, th: 17, yh: 0, aR: f.ankle, tR: sub(f.toe, f.ankle), kR: V(1, 0, 0), aL: V(30, 8, -9), kL: V(1, 0, -0.1), HL: h(-15), HR: h(15), eL: V(0, -1, 0.3), eR: V(0, -1, 0.3) });
    return s < 0 ? mirror(P) : P;
  }
  /* quadriceps: standing tall, the heel drawn to the seat by the hand of the same side, the knee pointing at the floor beside
     the other one; the free hand on the wall. Mistake: the knee drifts out to the side */
  const QUAD_WALL = 48;
  function quadStretchPose(e, s, m, t) {
    const pel = V(0, 90.5 + snBreath(t, 0.3), -4), hip = add(pel, V(0, 0, D.hipW)), w = 30 * m * deg, a = 24 * deg;
    const down = V(-0.05, -Math.cos(w), Math.sin(w)), knee = add(hip, mul(norm(down), D.thigh)), back = norm(add(mul(down, -Math.cos(a)), V(-Math.sin(a), 0, 0)));
    const ank = add(knee, mul(back, D.shank)), foot = mul(norm(add(back, V(0.12, 0, 0))), 17.3);
    const P = ctBody({ pel, th: 2, aL: V(0, 8, -9), kL: V(1, 0, 0), aR: ank, tR: foot, kR: down, HR: add(add(ank, mul(foot, 0.8)), V(-8, 1, 0)), eR: V(-1, 0, 0.5),
      HL: V(QUAD_WALL - 3.2, 130, -17), eL: V(-0.2, -1, -0.2) });
    return s < 0 ? mirror(P) : P;
  }
  /* hamstrings: one heel (side s) ahead with the toes up and the knee straight, the other knee bent, the hips folded back and
     the back long, a hand on each thigh. Mistake: the front knee bends and the back rounds down */
  function hamStretchPose(e, s, m, t) {
    const th = 56 + snBreath(t, 0.8) + 14 * m, pel = V(-12, 78 - 4 * m, 0), ank = V(36 - 16 * m, 8, 9), hipR = add(pel, V(0, 0, 9)), hipL = add(pel, V(0, 0, -9));
    const kn = ik(hipL, V(-6, 8, -9), D.thigh, D.shank, V(1, 0, 0)).mid, u = norm(sub(kn, hipL)), knR = ik(hipR, ank, D.thigh, D.shank, V(1, 0.6, 0)).mid, v = norm(sub(knR, hipR));
    const on = (hip, d, k, z) => add(add(hip, mul(d, k)), V(-d.y * 8.5, d.x * 8.5, z));
    const P = ctBody({ pel, th, aR: ank, tR: V(8.5, 15, 0), kR: V(1, 0.6, 0), aL: V(-6, 8, -9), kL: V(1, 0, 0), HR: on(hipR, v, 24, 1), HL: on(hipL, u, 27, -1), eR: V(-0.6, 0.2, 1), eL: V(-0.6, 0.2, 1) });
    return s < 0 ? mirror(P) : P;
  }
  /* hip flexors: half kneeling, the knee of side s on the floor behind the hip, the pelvis carried forward with the trunk
     upright, hands on the hips. Mistake: the hips stay back and the low back arches instead */
  function hipFlexorPose(e, s, m, t) {
    const pel = V(-3 - 9 * m, 47.6 + 1.8 * m + snBreath(t, 0.3), 0), on = (sg) => add(pel, V(2, 6, sg * 15));
    const P = ctBody({ pel, th: -1 - 23 * m, aR: V(-62, 7.5, 9), tR: V(-16, -5.5, 0), kR: V(0.2, -1, 0), aL: V(35, 8, -9), kL: V(1, 0.6, -0.05), HL: on(-1), HR: on(1), eL: V(-0.8, 0, 1), eR: V(-0.8, 0, 1) });
    return s < 0 ? mirror(P) : P;
  }
  /* figure four, lying on the back: the ankle of side s over the other thigh, that thigh drawn in with both hands behind it.
     Mistake: the head and shoulders come off the floor to pull */
  function figureFourPose(e, s, m, t) {
    const pel = V(60, 10, 0), sc = V(112 - 4 * m, 9 + 15 * m, 0), a = (54 + snBreath(t, 0.8)) * deg, th = V(Math.cos(a), Math.sin(a), 0), nose = V(Math.sin(a), -Math.cos(a), 0);
    const hipL = add(pel, V(0, 0, -9)), knee = add(hipL, mul(th, D.thigh)), sh = norm(V(-0.92, 0.32, 0)), ankL = add(knee, mul(sh, D.shank));
    const ankR = add(add(add(hipL, mul(th, 35)), mul(nose, 11.3)), V(0, 0, -4)), grip = (z) => add(add(add(hipL, mul(th, 17)), mul(nose, -10)), V(0, 0, z));
    const P = build({ pel, sc, lat: V(0, 0, 1), head: add(sc, m ? V(17, 8 * m + 1, 0) : V(19, 1, 0)),
      L: { ankle: ankL, toe: add(ankL, V(-3, 17, 0)), kp: th, hand: grip(-9), ep: V(-0.6, -0.4, -1.1) },
      R: { ankle: ankR, toe: add(ankR, V(-3, 9, -14)), kp: V(-0.1, 0.5, 1), hand: grip(6.5), ep: V(0, 0.8, 1.1) } });
    return s < 0 ? mirror(P) : P;
  }
  /* butterfly: sitting tall, the soles together, the knees falling out, hands round the feet. Mistake: the back rounds and
     the head drops */
  function butterflyPose(e, s, m, t) {
    const th = 17 + snBreath(t, 0.8) + 26 * m, pel = V(0, 10, 0), sc = add(pel, mul(spine(th), D.torso)), knee = 1.2 * Math.sin(t * Math.PI / 2.5);
    const side = (sg) => ({ ankle: V(25, 6, sg * 5.5), toe: V(41, 6, sg * 4), kp: V(0.1, 0.26 - 0.01 * knee, sg), hand: V(32, 10, sg * 8), ep: V(-0.5, 0.1, sg) });
    return build({ pel, sc, lat: V(0, 0, 1), head: add(sc, mul(spine(th * 0.6 + 58 * m), 19)), L: side(-1), R: side(1) });
  }
  /* child's pose: the seat on the heels, the trunk between the thighs, the arms long on the floor ahead. Mistake: the seat
     comes up off the heels */
  function childPose(e, s, m, t) {
    const pel = V(-41 + 13 * m, 24 + 19 * m + snBreath(t, 0.3), 0), sc = add(pel, mul(norm(V(51.5, -5 - 21 * m + snBreath(t, 0.4), 0)), D.torso));
    const side = (sg) => ({ ankle: V(-43, 6, sg * 7), toe: V(-59, 2, sg * 5), kp: V(1, 0.1, sg * 0.35), hand: V(sc.x + 51, 3, sg * 17), ep: V(0, 0.6, sg) });
    return build({ pel, sc, lat: V(0, 0, 1), head: V(sc.x + 18.5, 11.5, 0), L: side(-1), R: side(1) });
  }
  /* lying twist: both knees bent and laid over to side s, stacked, the shoulders flat and the arms wide. Mistake: the far
     shoulder comes up off the floor */
  function supineTwistPose(e, s, m, t) {
    const f = 74 * deg, hl = V(0, -Math.sin(f), Math.cos(f)), pel = V(60, 15.5, 0), sc = V(112, 9.5 + 4 * m, 0), r = 40 * m * deg, sl = V(0, -Math.sin(r), Math.cos(r)), br = snBreath(t, 0.4);
    const P = build({ pel, sc, lat: hl, head: V(131, 10.5, 0),
      R: { ankle: V(25, 6, 38), toe: V(12, 4, 48), kp: V(1, 0, 1), hand: V(112, 4, 70), ep: V(-1, 0, 0) },
      L: { ankle: V(27, 17.5 + br, 34), toe: V(14, 15 + br, 44), kp: V(1, -0.02, 1), hand: V(112, 4, -70), ep: V(-1, 0, 0) } });
    for (const [k, sg] of [["L", -1], ["R", 1]]) { const sh = add(sc, mul(sl, sg * D.shW)), a = ik(sh, k === "L" ? V(108, 4 + 26 * m, -70 + 6 * m) : V(108, 4, 70), D.uarm, D.farm, V(-1, 0, 0)); Object.assign(P[k], { sh, elbow: a.mid, hand: a.end }); }
    return s < 0 ? mirror(P) : P;
  }
  /* chest opener: standing, the hands clasped behind the seat, arms long, drawn back and a little up. Mistake: the hips push
     forward and the low back arches */
  function chestOpenPose(e, s, m, t) {
    const pel = V(9 * m, 90, 0), th = 1 - 21 * m, h = V(-28.5 - snBreath(t, 0.5) - 10 * m, 100.5 - 3 * m, 0);
    return ctBody({ pel, th, aL: V(0, 8, -10), aR: V(0, 8, 10), HL: add(h, V(0, 0, -2.5)), HR: add(h, V(0, 0, 2.5)), eL: V(-1, 0.2, 0.6), eR: V(-1, 0.2, 0.6) });
  }
  /* the two wrist stretches share the arms: wrists together before the breastbone, forearms about level. flip 1: palms
     together, fingers up (the flexors); −1: backs of the hands together, fingers down (the extensors). Mistake: the elbows
     drop, so the wrists are hardly bent */
  const wristStretchPose = (flip) => (e, s, m, t) => {
    const y = (flip > 0 ? -27 : -20) + 9 * m - snBreath(t, 0.5);
    const arm = (sg) => (sh, sc) => ({ hand: add(sc, V(21, y, sg * 3.4)), ep: V(0.12, lerp(flip > 0 ? -0.45 : -0.05, -1.6, m), sg * lerp(1, 0.25, m)) });
    const P = stand({ pel: V(0, 90, 0), th: 2, L: arm(-1), R: arm(1) });
    P.palm = { L: V(1, flip * 14, 1.2), R: V(1, flip * 14, -1.2) };
    return P;
  };

  const snLeg = (P, s, near) => ((s > 0) === near ? [P.R, "R.leg"] : [P.L, "L.leg"]);
  const snBoth = (f) => ["L", "R"].flatMap(f);

  Object.assign(LIB, {
    /* ── warm-up before the first run ── */
    snow_march: { name: "高抬腿踏步", pose: marchPose, muscles: ["髂腰肌", "股四头肌", "臀肌", "小腿后侧"],
      cue: "原地快走，膝盖抬到髋的高度，对侧手臂跟着摆；上身站直，脚轻轻落地。穿着雪板靴抬不高没关系，节奏走起来就行。做完应该觉得身上发热、呼吸变快，但还能说话；喘得说不出话就放慢。",
      src: "依据：热身让多数运动表现指标变好 [R89]（只读到摘要；看的是整套热身，没有单独看这一个动作）；原地踏步是常见的开场动作",
      views: ["iso", "side"], fitPts: (P) => [V(52, 100, 9), V(52, 100, -9), V(-34, 110, 24), V(34, 110, -24)],
      hot: (P) => snBoth((k) => [{ on: k + ".leg", seg: [P[k].knee, P[k].hip], w: 6, a: 0.75 }, { on: k + ".leg", dot: P[k].hip, r: 6 }]),
      cycle: (P) => [["iso", P.pel, [-70, -4], "膝盖抬到髋的高度", ORG], ["iso", P.sc, [-54, -20], "上身站直", LIME], ["side", P.R.hand, [-58, 16], "手臂跟着摆", LIME], ["iso", P.L.ankle, [44, -14], "脚轻轻落地", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [-64, -14], text: "✕ 上身往后仰" } },
    arm_circles: { name: "手臂画圈", pose: armCirclePose, phases: [["con", "往上抬", 0.9, 0, 0.5], ["ecc", "往下落", 0.9, 0.5, 1]],
      muscles: ["三角肌", "肩袖", "斜方肌"],
      cue: "双脚与髋同宽站直，两条手臂伸直，一起画大圈：先往前画 6 圈，再往后画 6 圈。圈尽量大，肩膀放松不耸，肚子轻轻收住。雪服紧就画小一点；肩膀里面卡或疼就缩小圈，还疼就跳过。",
      src: "依据：常见的动态热身动作，这里没有引用专门研究它的论文；动态拉伸之后运动表现平均好约 1.3% [R91]（只读到摘要）",
      views: ["iso", "side"],
      hot: (P) => snBoth((k) => [{ on: k + ".arm", dot: P[k].sh, r: 7 }, { on: k + ".arm", seg: [P[k].sh, P[k].elbow], w: 4, a: 0.6 }]),
      notes: (P, k) => k === "con" ? [["iso", P.R.sh, [-66, 14], "手臂伸直画大圈", ORG], ["side", P.pel, [-58, -14], "腰不往前挺", LIME]]
        : [["iso", P.sc, [-62, 20], "肩膀放松不耸", LIME], ["side", P.pel, [-58, -14], "腰不往前挺", LIME]],
      mistake: { view: "side", at: (W) => W.R.elbow, off: [-68, -14], text: "✕ 弯着肘画小圈", e: 0.5 } },
    stance_twist: { name: "站姿转体", pose: stanceTwistPose, alt: true, altLab: ["转向板头", "转向板尾"],
      phases: [["con", "转过去", 1.1, 0, 1], ["hold", "停", 0.3, 1, 1], ["ecc", "转回中间", 1.1, 1, 0]],
      muscles: ["腹斜肌", "竖脊肌", "股四头肌", "臀中肌"],
      cue: "像站在板上：两脚比髋宽一点、脚尖微朝外，膝盖弯着对准脚尖，两臂向两侧打开。肩膀带着手臂转向板头（前脚那一侧），回到中间，再转向板尾；髋和膝盖尽量不动。转到觉得腰侧拉紧就回，不用猛甩；腰疼就停。",
      src: "依据：站姿照单板滑行时的样子做，属于专项动作；这里没有引用专门研究它的论文。画面按左脚在前画，右脚在前的人方向相反",
      views: ["iso", "front"],
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.15), mid(P.pel, P.sc, 0.75)], w: 10, a: 0.75 }, ...snBoth((k) => [{ on: k + ".leg", seg: [P[k].knee, P[k].hip], w: 5, a: 0.45 }])],
      notes: (P, k, s) => { const kn = ["front", (s > 0 ? P.R : P.L).knee, [s > 0 ? -36 : 36, 24], "膝盖不跟着转", LIME];
        return k === "con" ? [["iso", P.sc, [-34, -44], "肩膀带着手臂转", ORG], kn] : k === "hold" ? [["iso", P.pel, [-58, 0], "髋朝前不动", LIME], kn] : [["iso", P.pel, [-62, 0], "膝盖一直弯着", LIME], kn]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-72, 20], text: "✕ 髋和膝盖一起转" } },
    leg_swing: { name: "前后摆腿", pose: legSwingPose, perSide: ["右腿", "左腿"], unit: "条腿", phases: [["con", "往前摆", 0.75, 0, 1], ["ecc", "往后摆", 0.75, 1, 0]],
      muscles: ["髂腰肌", "腘绳肌", "臀大肌"],
      cue: "一条腿站稳、膝盖微屈，另一条腿像钟摆一样前后摆，由小到大；上身不跟着晃，两手打开保持平衡，站不稳就扶一下栏杆或同伴的肩。摆到大腿后侧有一点拉紧就够，不硬甩。",
      src: "依据：常见的动态热身动作，这里没有引用专门研究它的论文；动态拉伸之后运动表现平均好约 1.3% [R91]（只读到摘要）",
      views: ["iso", "side"],
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, seg: [a.knee, a.hip], w: 6, a: 0.8 }, { on: k, dot: a.hip, r: 7 }]; },
      notes: (P, k, s) => { const [a] = snLeg(P, s, true), [b] = snLeg(P, s, false), st = ["iso", b.knee, [-66, 12], "支撑腿膝盖微屈", LIME];
        return k === "con" ? [["side", a.ankle, [-20, -30], "由小到大往前摆", ORG], st] : [["side", P.sc, [-62, -16], "上身不跟着晃", LIME], st]; },
      mistake: { view: "side", at: (W) => W.sc, off: [-72, -18], text: "✕ 上身跟着前后晃", e: 1 } },
    knee_lift_open: { name: "提膝开髋", pose: hipOpenPose, perSide: ["右腿", "左腿"], unit: "条腿",
      phases: [["con", "提膝", 0.8, 0, 0.45], ["con", "向外打开", 0.9, 0.45, 1], ["ecc", "收回放下", 1.3, 1, 0]],
      muscles: ["髂腰肌", "臀中肌", "髋外旋肌群", "内收肌"],
      cue: "两手叉腰，一条腿站稳。另一条腿提膝到髋的高度，再把膝盖向外打开，然后原路收回、放下。骨盆朝正前方，上身不歪，只有大腿在转。站不稳就扶着做；髋前面夹着疼就提低一点。",
      src: "依据：常见的动态热身动作，这里没有引用专门研究它的论文；动态拉伸之后运动表现平均好约 1.3% [R91]（只读到摘要）",
      views: ["iso", "front"],
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, dot: a.hip, r: 7.5 }, { on: k, seg: [a.knee, a.hip], w: 6, a: 0.65 }]; },
      notes: (P, k, s) => { const [a] = snLeg(P, s, true), [b] = snLeg(P, s, false), fr = ["front", P.pel, [s > 0 ? 44 : -44, -20], "骨盆朝正前方", LIME];
        return k === "con" ? [["iso", a.knee, [28, -34], "膝盖抬高再打开", ORG], fr] : [["iso", b.knee, [-58, 12], "支撑腿站稳", LIME], fr]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).sh, off: [-72, -34], text: "✕ 上身往另一边歪", e: 1 } },
    squat_reach: { name: "下蹲举手", pose: squatReachPose, phases: [["ecc", "下蹲", 1.4, 0, 1], ["con", "站起举手", 1.4, 1, 0]],
      muscles: ["股四头肌", "臀大肌", "三角肌", "小腿后侧"],
      cue: "双脚比髋宽一点、脚尖微朝外。臀部往后往下坐，两手放低到身体前面；然后脚踩地站直，双手举过头顶。膝盖对准脚尖，脚跟不离地。雪板靴会限制脚踝，蹲到大腿半高就够；膝盖疼就蹲浅一点。",
      src: "依据：膝对脚尖 Doyle 第 7 章 p.114；把下蹲和举手连起来是常见的热身做法，这里没有引用专门研究它的论文",
      views: ["iso", "front"],
      hot: (P) => snBoth((k) => [{ on: k + ".leg", seg: [P[k].knee, P[k].hip], w: 6, a: 0.8 }, { on: k + ".arm", dot: P[k].sh, r: 5.5 }]),
      notes: (P, k) => { const fr = ["front", P.R.knee, [-38, -22], "膝盖对准脚尖", LIME];
        return k === "ecc" ? [["iso", P.pel, [-66, -14], "臀部往后往下坐", LIME], fr] : [["iso", P.R.knee, [-62, 8], "脚踩地站起来", ORG], fr]; },
      mistake: { view: "front", at: (W) => W.R.knee, off: [-38, -26], text: "✕ 膝盖内扣", e: 1 } },
    weight_shift: { name: "左右移重心", pose: weightShiftPose, alt: true, altLab: ["移向前脚", "移向后脚"],
      phases: [["con", "移过去", 0.9, 0, 1], ["hold", "停", 0.3, 1, 1], ["ecc", "回到中间", 0.8, 1, 0]],
      muscles: ["股四头肌", "臀中肌", "内收肌", "臀大肌"],
      cue: "两脚站得很宽、膝盖弯着，把髋平平地移到前脚上方，再回中间、移到后脚上方。肩膀跟着髋一起走，头的高度差不多不变，两只脚都踩实。应该觉得被压住的那条大腿在用力；膝盖疼就站高一点。",
      src: "依据：照单板上前后移动重心的样子做，属于专项动作；这里没有引用专门研究它的论文。画面按左脚在前画，右脚在前的人方向相反",
      views: ["front", "iso"],
      hot: (P, s) => { const [a, k] = snLeg(P, s, false); return [{ on: k, seg: [a.knee, a.hip], w: 6.5, a: 0.9 }, { on: k, dot: a.hip, r: 7 }]; },
      notes: (P, k, s) => { const [a] = snLeg(P, s, false), sg = s > 0 ? 1 : -1;
        return k === "ecc" ? [["front", P.pel, [-sg * 46, 24], "从中间慢慢经过", LIME], ["iso", P.sc, [-54, -14], "上身不歪", LIME]]
          : [["front", a.knee, [sg * 34, -34], "这条腿用力", ORG], ["iso", P.pel, [-62, -6], "髋平着移过去", LIME]]; },
      mistake: { view: "front", at: (W, s) => W.sc, off: [0, -44], text: "✕ 只歪上身，髋没过去", e: 1 } },
    edge_rock: { name: "踮脚勾脚", pose: edgeRockPose, phases: [["con", "踮起脚跟", 0.9, 0, 1], ["hold", "停", 0.5, 1, 1], ["ecc", "勾起脚尖", 0.9, 1, 0], ["hold", "停", 0.5, 0, 0]],
      muscles: ["腓肠肌", "胫骨前肌", "股四头肌", "比目鱼肌"],
      cue: "膝盖弯着站稳。先把髋往前送，踮到前脚掌上，这是前刃的感觉；再把髋往后坐、手往前伸，脚跟踩住、脚尖勾起，这是后刃的感觉。膝盖全程弯着，慢慢来回。雪板靴里幅度很小，能感觉到脚底压力前后换就行。",
      src: "依据：照单板换前后刃时的脚底压力做，属于专项动作；这里没有引用专门研究它的论文",
      views: ["side", "iso"],
      hot: (P) => snBoth((k) => [{ on: k + ".leg", seg: [P[k].ankle, P[k].knee], w: 5.5, a: 0.9 }]),
      notes: (P, k) => k === "con" ? [["side", P.R.ankle, [-70, -20], "脚跟离地，像前刃", ORG], ["iso", P.pel, [-54, -6], "髋往前送", LIME]]
        : k === "ecc" ? [["side", P.R.toe, [40, -26], "脚尖勾起，像后刃", ORG], ["iso", P.pel, [-54, -6], "髋往后坐", LIME]]
          : [["side", P.R.knee, [44, -10], "膝盖一直弯着", LIME], ["iso", P.R.hand, [30, -30], "手帮忙平衡", LIME]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [-76, -4], text: "✕ 膝盖伸直，只弯腰", e: 0 } },
    soft_hop: { name: "小跳软着陆", pose: softHopPose, phases: [["ecc", "屈膝", 0.5, 0, 0.34], ["con", "轻轻跳起", 0.4, 0.34, 0.66], ["hold", "软着陆", 1, 0.66, 1]],
      muscles: ["股四头肌", "臀大肌", "小腿后侧"],
      cue: "双脚与髋同宽，屈一点膝，原地跳起几厘米；前脚掌先着地，脚跟跟着放下，膝盖和髋马上弯下去接住，站稳再跳下一次。落地越轻越好。先看脚下滑不滑，雪压实、结冰就跳过；膝盖或脚踝疼也跳过。",
      src: "依据：膝对脚尖 Doyle 第 7 章 p.114；低幅度小跳放在热身最后是常见安排，这里没有引用专门研究它的论文",
      views: ["iso", "side"], props: () => [mark(V(8, 0, 0))],
      hot: (P) => snBoth((k) => [{ on: k + ".leg", seg: [P[k].knee, P[k].hip], w: 6, a: 0.8 }, { on: k + ".leg", seg: [P[k].ankle, P[k].knee], w: 4.5, a: 0.55 }]),
      notes: (P, k) => k === "ecc" ? [["iso", P.R.knee, [-62, 6], "膝盖对准脚尖", LIME], ["side", P.R.knee, [44, -8], "膝盖对准脚尖", LIME]]
        : k === "con" ? [["iso", P.R.ankle, [-62, -14], "跳几厘米就够", LIME], ["side", P.R.ankle, [-62, -14], "跳几厘米就够", LIME]]
          : [["iso", P.pel, [-74, -10], "弯膝接住，声音要轻", ORG], ["side", P.R.knee, [44, -8], "弯膝接住，声音要轻", ORG]],
      mistake: { view: "side", at: (W) => W.R.knee, off: [44, -20], text: "✕ 直着腿砸下来", e: 0.8 } },
    wrist_circles: { name: "握拳转手腕", pose: wristCirclePose, muscles: ["前臂屈肌", "前臂伸肌"],
      cue: "手肘贴着身体两侧，小臂向前，轻轻握拳，只用手腕慢慢画圈，隔几圈换个方向。应该觉得手腕越转越松。戴了护腕就先转手腕再戴上；手腕疼或肿就别转，今天也先别滑。",
      src: "依据：常见的关节活动，这里没有引用专门研究它的论文；它不能代替护腕",
      views: ["iso", "front"], fore: snPalms, fitPts: (P) => [V(42, 126, 26), V(42, 126, -26)],
      hot: (P) => snBoth((k) => [{ on: k + ".arm", seg: [P[k].elbow, P[k].hand], w: 4.5, a: 0.85 }]),
      cycle: (P) => [["iso", P.R.hand, [34, -30], "只有手腕在转", ORG], ["front", P.R.elbow, [-62, 6], "手肘贴着身体", LIME], ["iso", P.R.sh, [-54, -26], "肩膀放松", LIME]],
      mistake: { view: "front", at: (W) => W.R.elbow, off: [-84, 14], text: "✕ 手肘离开身体，整条手臂在晃" } },

    /* ── stretches after sport: gentle, 30–45 s each ── */
    calf_stretch: { name: "小腿拉伸", pose: calfStretchPose, isoYaw: 45, perSide: ["右腿在后", "左腿在后"], muscles: ["腓肠肌", "比目鱼肌"],
      cue: "面对墙，双手扶墙，一条腿往后退一大步。后腿伸直、脚跟踩实、脚尖朝前，身体从脚跟到头一直线往墙那边靠，直到后腿小腿肚有拉紧的感觉，停住慢慢呼吸。跟腱疼就把步子收小，还疼就停。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"], props: () => [box(snWall(CALF_WALL))], fitPts: () => boxPts(...snWall(CALF_WALL)),
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, seg: [a.ankle, a.knee], w: 6, a: 0.95 }]; },
      cycle: (P, s) => { const a = P.R.ankle.x < P.L.ankle.x ? P.R : P.L, b = a === P.R ? P.L : P.R;
        return [["iso", mid(a.ankle, a.knee, 0.6), [-34, -34], "小腿肚有拉紧感", ORG], ["side", a.ankle, [-24, -40], "后脚跟踩实", LIME], ["iso", a.knee, [-54, -20], "后腿伸直", LIME], ["iso", b.knee, [30, 18], "前腿弯着", LIME]]; },
      mistake: { view: "side", at: (W, s) => (s > 0 ? W.R : W.L).ankle, off: [-24, -36], text: "✕ 后脚跟抬起来" } },
    quad_stretch: { name: "大腿前侧拉伸", pose: quadStretchPose, isoYaw: 45, perSide: ["右腿", "左腿"], muscles: ["股四头肌", "髂腰肌"],
      cue: "一只手扶墙站直，另一只手抓住同侧脚背，把脚跟往臀部带。膝盖朝正下方、靠着另一条腿，夹一下臀部，直到大腿前面有拉紧的感觉。抓不到脚就用毛巾套住脚背；膝盖疼就把脚放低，还疼就停。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "front"], props: () => [box(snWall(QUAD_WALL))], fitPts: () => boxPts(...snWall(QUAD_WALL)),
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, seg: [a.knee, a.hip], w: 7, a: 0.95 }]; },
      cycle: (P) => { const a = P.R.ankle.y > P.L.ankle.y ? P.R : P.L, r = a === P.R ? -1 : 1;
        return [["iso", mid(a.knee, a.hip), [-66, 26], "大腿前面有拉紧感", ORG], ["iso", a.ankle, [-38, -10], "脚跟往臀部带", LIME], ["front", a.knee, [r * 38, 14], "膝盖朝正下方", LIME], ["iso", P.sc, [-62, -14], "站直，别挺腰", LIME]]; },
      mistake: { view: "front", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [-34, 20], text: "✕ 膝盖往外跑" } },
    hamstring_stretch: { name: "站姿腿后侧拉伸", pose: hamStretchPose, isoYaw: 45, perSide: ["右腿在前", "左腿在前"], muscles: ["腘绳肌", "小腿后侧"],
      cue: "一只脚往前放，脚跟着地、脚尖勾起、膝盖伸直；后面那条腿弯着。从髋折下去，臀部往后推、背拉长，两手轻搭在大腿上，直到前腿大腿后面有拉紧的感觉。拉的是大腿，不是腰；膝盖窝或腿上发麻就起来一点。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"],
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, seg: [a.knee, a.hip], w: 7, a: 0.95 }]; },
      cycle: (P) => { const a = P.R.ankle.x > P.L.ankle.x ? P.R : P.L;
        return [["iso", mid(a.knee, a.hip), [-10, 44], "大腿后面有拉紧感", ORG], ["side", a.knee, [38, -22], "前腿膝盖伸直", LIME], ["iso", mid(P.pel, P.sc), [-34, -36], "背拉长不弓", LIME], ["side", P.pel, [-34, -28], "臀部往后推", LIME]]; },
      mistake: { view: "side", at: (W, s) => (s > 0 ? W.R : W.L).knee, off: [40, -24], text: "✕ 膝盖弯了，弓背往下够" } },
    hip_flexor_stretch: { name: "半跪髋前侧拉伸", pose: hipFlexorPose, isoYaw: 45, perSide: ["右膝跪地", "左膝跪地"], muscles: ["髂腰肌", "股四头肌"],
      cue: "一条腿跪地，膝盖下面垫一点东西，另一只脚踩在前面。上身直立，先夹紧跪地那一侧的臀部，再把髋整个往前送一点，直到那一侧髋前面有拉紧的感觉。腰不往前挺；膝盖跪着疼就垫厚，还疼就换成站着拉大腿前侧。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"],
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, dot: a.hip, r: 7.5 }, { on: k, seg: [a.knee, a.hip], w: 6, a: 0.7 }]; },
      cycle: (P) => { const a = P.R.ankle.x < P.L.ankle.x ? P.R : P.L;
        return [["iso", a.hip, [-66, -8], "髋前面有拉紧感", ORG], ["side", P.pel, [-62, 6], "夹紧这侧臀部", ORG], ["iso", P.sc, [-54, -14], "上身直立", LIME], ["iso", a.knee, [-30, 22], "膝盖下面垫软", LIME]]; },
      mistake: { view: "side", at: (W) => mid(W.pel, W.sc, 0.4), off: [-84, -6], text: "✕ 腰往前挺，髋没往前送" } },
    figure_four: { name: "仰卧四字拉伸", pose: figureFourPose, isoYaw: 45, perSide: ["右脚搭上来", "左脚搭上来"], muscles: ["臀大肌", "臀中肌", "髋外旋肌"],
      cue: "仰卧，一只脚的脚踝搭在另一条大腿上，摆成“4”字。两手从后面抱住下面那条大腿，慢慢拉向胸口，直到搭着的那条腿臀部有拉紧的感觉。头和肩膀放在地上，够不到就用毛巾绕过大腿；搭着的膝盖疼就停。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"],
      hot: (P, s) => { const [a, k] = snLeg(P, s, true); return [{ on: k, dot: a.hip, r: 8.5 }, { on: k, seg: [mid(a.hip, a.knee, 0.45), a.hip], w: 7, a: 0.85 }]; },
      cycle: (P) => { const a = P.R.ankle.x > P.L.ankle.x ? P.R : P.L, b = a === P.R ? P.L : P.R;
        return [["iso", a.hip, [-62, -12], "臀部有拉紧感", ORG], ["iso", b.hand, [40, -30], "抱着大腿往胸口拉", LIME], ["iso", P.head, [20, -34], "头和肩放在地上", LIME], ["iso", a.knee, [-30, -38], "膝盖向外打开", LIME]]; },
      mistake: { view: "iso", at: (W) => W.sc, off: [24, -46], text: "✕ 抬起头和肩去够" } },
    butterfly_stretch: { name: "坐姿蝴蝶式", pose: butterflyPose, muscles: ["内收肌"],
      cue: "坐直，两个脚底相对，膝盖向两边自然打开，两手握住脚。坐骨往下坐稳，背拉长，上身从髋往前倾一点，直到大腿内侧有拉紧的感觉。不用手肘压膝盖，也不上下弹；坐不直就在臀下垫高一点。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "front"],
      hot: (P) => snBoth((k) => [{ on: k + ".leg", seg: [P[k].knee, P[k].hip], w: 7, a: 0.9 }]),
      cycle: (P) => [["front", mid(P.R.knee, P.R.hip), [-24, -38], "大腿内侧有拉紧感", ORG], ["iso", P.sc, [-58, -14], "背拉长坐直", LIME], ["front", P.L.knee, [16, 22], "膝盖自然打开，不去压", LIME], ["iso", P.R.toe, [20, 22], "脚底相对", LIME]],
      mistake: { view: "side", at: (W) => W.sc, off: [42, -26], text: "✕ 弓背低头" } },
    child_pose: { name: "婴儿式", pose: childPose, isoYaw: 45, muscles: ["背阔肌", "竖脊肌", "肩部"],
      cue: "跪在垫子上，两膝分开，臀部坐回脚跟，上身趴在两腿之间，额头放到地上，两手往前伸远。每次呼气让胸口再沉一点，直到腋下和背两侧有拉长的感觉。坐不到脚跟就在中间夹个枕头；膝盖疼就停。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"],
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.2), mid(P.pel, P.sc, 0.9)], w: 11, a: 0.8 }, ...snBoth((k) => [{ on: k + ".arm", dot: P[k].sh, r: 6 }])],
      cycle: (P) => [["iso", mid(P.pel, P.sc, 0.6), [0, -46], "背两侧拉长", ORG], ["iso", P.R.hand, [10, -34], "两手往前伸远", LIME], ["iso", P.pel, [-20, -42], "臀部坐回脚跟", LIME], ["iso", P.head, [14, -40], "额头放到地上", LIME]],
      mistake: { view: "side", at: (W) => W.pel, off: [-20, -34], text: "✕ 臀部抬离脚跟" } },
    supine_twist: { name: "仰卧扭转", pose: supineTwistPose, isoYaw: 45, perSide: ["膝盖倒向右边", "膝盖倒向左边"], muscles: ["腹斜肌", "竖脊肌", "臀大肌", "胸大肌"],
      cue: "仰卧，两臂向两边打开，屈膝并拢，让两个膝盖一起慢慢倒向一侧，两边肩膀都留在地上。停住慢慢呼吸，觉得腰侧和臀部外侧被拉长。膝盖够不到地就垫个枕头；腰疼或腿发麻就把膝盖收回来。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"],
      hot: (P) => [{ on: "torso", seg: [mid(P.pel, P.sc, 0.1), mid(P.pel, P.sc, 0.65)], w: 11, a: 0.8 }],
      cycle: (P) => { const sg = P.R.knee.z > 0 ? 1 : -1, a = sg > 0 ? P.L : P.R;
        return [["iso", mid(P.pel, P.sc, 0.4), [-10, -48], "腰侧被拉长", ORG], ["iso", a.sh, [16, -36], "这边肩膀贴地", LIME], ["iso", a.knee, [-34, -36], "两膝并拢倒下去", LIME], ["iso", P.head, [14, -34], "慢慢呼吸", LIME]]; },
      mistake: { view: "iso", at: (W, s) => (s > 0 ? W.L : W.R).sh, off: [18, -40], text: "✕ 肩膀翘离地面" } },
    chest_opener: { name: "背后扣手扩胸", pose: chestOpenPose, muscles: ["胸大肌", "三角肌前束", "肱二头肌"],
      cue: "站直，两手在背后十指相扣，手臂伸长。肩膀先往后、往下放，再把手慢慢往后抬离身体，直到胸口和肩膀前面有拉紧的感觉。肚子轻轻收住，不挺腰；扣不到手就两手拉一条毛巾。肩膀前面刺痛就放低。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "side"],
      hot: (P) => [{ on: "torso", seg: [mid(P.sc, P.L.sh, 0.7), mid(P.sc, P.R.sh, 0.7)], w: 7, a: 0.9 }, ...snBoth((k) => [{ on: k + ".arm", dot: P[k].sh, r: 6 }])],
      cycle: (P) => [["iso", P.sc, [-62, -18], "胸口有拉紧感", ORG], ["side", P.R.hand, [-34, 16], "手往后抬离身体", LIME], ["side", P.R.sh, [-66, -22], "肩膀往后往下放", LIME], ["side", P.pel, [42, -6], "不挺腰", LIME]],
      mistake: { view: "side", at: (W) => W.pel, off: [44, -14], text: "✕ 挺腰，肚子往前顶" } },
    wrist_flexor_stretch: { name: "合掌压腕", pose: wristStretchPose(1), muscles: ["前臂屈肌"],
      cue: "双手在胸前合掌，手指朝上，手肘向两边抬平。掌根贴住不分开，两手慢慢往下放，直到小臂内侧有拉紧的感觉。今天摔倒撑过地、手腕疼或肿，就跳过这个。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "front"], fore: snPalms,
      hot: (P) => snBoth((k) => [{ on: k + ".arm", seg: [P[k].elbow, P[k].hand], w: 4.5, a: 0.95 }]),
      cycle: (P) => [["front", mid(P.R.elbow, P.R.hand), [-30, 32], "小臂内侧有拉紧感", ORG], ["iso", P.R.hand, [38, -24], "掌根贴住", LIME], ["front", P.L.elbow, [34, -24], "手肘抬平", LIME]],
      mistake: { view: "front", at: (W) => W.R.elbow, off: [-64, 16], text: "✕ 手肘垂下去" } },
    wrist_extensor_stretch: { name: "手背对压", pose: wristStretchPose(-1), muscles: ["前臂伸肌"],
      cue: "两只手背在胸前贴在一起，手指朝下，手肘向两边抬平。手背轻轻对着压，直到小臂外侧有拉紧的感觉；贴不拢就只压到能到的地方。手腕背面夹着疼就把手肘放低一点，还疼就停。",
      src: "依据：静态拉伸能增加活动度 [R96]（只读到摘要）；动作要领是常见做法，这里没有引用专门研究它的论文",
      views: ["iso", "front"], fore: snPalms,
      hot: (P) => snBoth((k) => [{ on: k + ".arm", seg: [P[k].elbow, P[k].hand], w: 4.5, a: 0.95 }]),
      cycle: (P) => [["front", mid(P.R.elbow, P.R.hand), [-30, -34], "小臂外侧有拉紧感", ORG], ["iso", P.R.hand, [38, 14], "手背贴手背", LIME], ["front", P.L.elbow, [34, 24], "手肘抬平", LIME]],
      mistake: { view: "front", at: (W) => W.R.elbow, off: [-64, 16], text: "✕ 手肘垂下去" } },
  });
  const HAND = (() => {
  const spin = (v, u, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c))); };
  const flat = (v, n) => norm(sub(v, mul(n, dot(v, n))));
  const past = (v) => Math.max(0, v);
  const TONE = { route: [ORG, "#d4531a", "#7e2809"], other: [PINK, "#dd6f9f", "#8a3059"], plain: ["#f0dcbd", "#d2b388", "#8c6a43"], blue: ["#7dbdff", "#3f86d8", "#1f4c86"], green: ["#86dba6", "#46a670", "#23603f"], yellow: ["#ffdc5e", "#dba920", "#80610c"] };
  const ring = (n, f) => [...Array(n)].map((_, i) => f((i / n) * 2 * Math.PI));
  const SUN = norm(V(0.8, -0.42, 0.3));
  const OUTLINE = {
    jug: ring(28, (a) => { const c = Math.cos(a), s = Math.sin(a); return [c * (1 - 0.06 * s), s > 0 ? 1 - 0.75 * Math.abs(c) ** 3.2 - 0.12 * (1 - c * c) : s * (1 - 0.12 * c)]; }),
    edge: ring(24, (a) => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6]),
    sloper: ring(28, (a) => [Math.cos(a), Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.9)]),
    pinch: ring(24, (a) => [Math.cos(a) * (0.8 + 0.2 * Math.cos(2 * a) ** 2 + 0.12 * Math.sin(a) ** 2), Math.sin(a)]),
    pocket: ring(26, (a) => [Math.cos(a) * (1 + 0.06 * Math.sin(3 * a)), Math.sin(a) * (1 + 0.08 * Math.cos(2 * a))]),
    foot: ring(20, (a) => { const s = Math.sin(a); return [Math.cos(a) * (1 - 0.1 * s), s > 0 ? Math.abs(s) ** 0.55 * 0.95 : s]; }),
  };
  /* ── the wall and its holds ──
     The climber faces +x, up is y, their right is +z (the follow-along figure's space). A wall is a profile: stretches from
     the ground up, each with an angle `over` in degrees from upright: below 0 a slab, 0 a vertical wall, above 0 an overhang,
     90 a roof. A place on it is (u, v, h): u to the right, v up along the wall, h off it, in centimetres. Every stretch has
     its own U (up along it) and N (out of it, toward the climber). */
  const UP = V(0, 1, 0), SIDE = V(0, 0, 1);
  function wallOf(profile) {
    const segs = []; let at = V(0, 0, 0), v0 = 0;
    for (const [over, l] of typeof profile === "number" ? [[profile, 480]] : profile) {
      const s = Math.sin(over * deg), c = Math.cos(over * deg), U = V(-s, c, 0), N = V(-c, -s, 0);
      segs.push({ over, U, N, Z: SIDE, at, v0, len: l }); at = add(at, mul(U, l)); v0 += l;
    }
    const seg = (v) => segs.find((s) => v < s.v0 + s.len) || segs[segs.length - 1];
    const spot = (u, v, h = 0) => { const s = seg(v); return add(add(s.at, mul(s.U, v - s.v0)), add(mul(SIDE, u), mul(s.N, h))); };
    /* how far a point stands off the wall: from the nearest stretch, below 0 inside the wood. Round an edge that sticks out it is
       the way to the edge itself */
    const bent = (i, y) => { const s = segs[i], o = y <= 0 ? segs[i - 1] : y >= s.len ? segs[i + 1] : null; return !o ? 0 : (y <= 0 ? s.over < o.over : o.over < s.over) ? 1 : -1; };
    const near = (p) => { let best = null; segs.forEach((s, i) => { const d = sub(p, s.at), y = Math.min(s.len, Math.max(0, dot(d, s.U))), q = add(s.at, mul(s.U, y)), l = Math.hypot(p.x - q.x, p.y - q.y), k = bent(i, y), h = k ? k * l : dot(d, s.N); if (!best || l < best.l - 1e-6) best = { l, h, s, v: s.v0 + y }; }); return best; };
    /* the same without the rest, for the search of a posture, which asks for it thousands of times */
    const high = (p) => { let l = Infinity, h = 0; for (let i = 0; i < segs.length; i++) { const s = segs[i], x = p.x - s.at.x, y = p.y - s.at.y, a = Math.min(s.len, Math.max(0, x * s.U.x + y * s.U.y)), d = Math.hypot(x - s.U.x * a, y - s.U.y * a); if (d < l - 1e-6) { l = d; const k = segs.length > 1 ? bent(i, a) : 0; h = k ? k * d : x * s.N.x + y * s.N.y; } } return h; };
    return { segs, height: v0, seg, at: spot, near, high };
  }

  /* ── holds ──
     `open` is the way the good edge faces on the wall, in degrees: 0 to the right, 90 up, 180 left, 270 down. A hold can only
     push the climber along `open` and in toward the wall, within a cone: `cut` tips the cone's middle from `open` toward the
     wall (a deep edge) or away from it (a round one, below 0), `grip` is its half-angle. w, d, deep: width along the edge,
     size across it, how far it stands out. A hold may differ from its kind: `like: {cut, grip}`. */
  const KINDS = {
    jug: { w: 23, d: 13, deep: 9, cut: 38, grip: 72 },
    edge: { w: 21, d: 6, deep: 5, cut: 22, grip: 52 },
    sloper: { w: 25, d: 18, deep: 10, cut: -12, grip: 42 },
    pinch: { w: 8, d: 20, deep: 9, cut: 40, grip: 58 },
    pocket: { w: 17, d: 14, deep: 8, cut: 34, grip: 60 },
    foot: { w: 13, d: 7, deep: 7, cut: -22, grip: 56 },
  };
  /* a foot stands on top of whatever it is given, so for a foot every hold faces up and leans out like a small ledge */
  const STAND = { cut: -24, grip: 58 };
  function holdOf(w, h) {
    const k = { ...KINDS[h.kind], ...h.like }, big = h.size || 1, s = w.seg(h.v), o = (h.open ?? 90) * deg, dir = add(mul(SIDE, Math.cos(o)), mul(s.U, Math.sin(o))), along = add(mul(SIDE, Math.sin(o)), mul(s.U, -Math.cos(o)));
    const c = w.at(h.u, h.v), at = (a, b, z) => add(c, add(add(mul(along, a * big), mul(dir, b * big)), mul(s.N, z * big)));
    const cone = (axis, tip, grip) => ({ axis: add(mul(axis, Math.cos(tip * deg)), mul(s.N, -Math.sin(tip * deg))), grip });
    const tall = Math.abs(Math.cos(o)) * (k.w / 2) + Math.abs(Math.sin(o)) * (k.d / 2);
    return { ...h, k, big, dir, along, N: s.N, U: s.U, at, c, hand: at(0, k.d / 2 - 1, 4 / big), foot: add(c, add(mul(s.U, tall * big), mul(s.N, 4))), under: add(c, add(mul(s.U, -tall * big), mul(s.N, 4))),
      cones: { hand: cone(dir, k.cut, k.grip), foot: cone(s.U, STAND.cut, STAND.grip) } };
  }
  /* a foot that pulls. The heel laid over a hold and drawn back to the body: the hold answers up, away to its side and into the
     wall. The top of the toes pressed up under one: it answers down, to its side and into the wall. sg: the foot, −1 left, 1 right */
  const HOOK_CONE = { heel: [0.42, 0.78, 0.46, 46], toe: [-0.55, 0.45, 0.65, 50] };
  const hookCone = (s, kind, sg) => { const [u, o, i, grip] = HOOK_CONE[kind]; return { axis: norm(add(mul(s.U, u), add(mul(SIDE, sg * o), mul(s.N, -i)))), grip }; };
  /* ── the hand ──
     A palm, four fingers of three bones and a thumb. A grip says where the finger pads lie on the hold, which way the last
     bone points there and how far the joints bend; the palm and the wrist follow from the middle finger, the other fingers
     are bent until their own pads lie on the hold too. Lengths in centimetres, for a grown hand 18 long. */
  const BONES = [[4.3, 2.6, 2.1], [4.8, 2.9, 2.2], [4.4, 2.8, 2.2], [3.5, 2.1, 1.9]];
  const THICK = [[0.98, 0.88, 0.8], [1, 0.9, 0.82], [0.96, 0.86, 0.78], [0.84, 0.76, 0.7]];
  /* knuckles and the root of the thumb in the hand's own frame: [toward the thumb, toward the fingers, out of the palm] */
  const KNUCKLE = [[3, 9.2, 0], [1, 9.6, -0.25], [-1, 9.1, -0.15], [-2.85, 8.2, 0.15]];
  const THUMB = { root: [1.9, 1.7, 0.6], bones: [4.5, 3.5, 3], thick: [1.35, 1.12, 0.98] }, PAD = 0.55;

  /* ── the hold as a solid ── in its own frame: s along the edge, d toward the opening, h off the wall */
  const RIM = {};
  const rimOf = (kind, a) => { const t = (RIM[kind] ||= [...Array(72)].map((_, i) => { const w = (i / 72) * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), o = OUTLINE[kind]; let r = 0; for (let j = 0; j < o.length; j++) { const [x1, y1] = o[j], [x2, y2] = o[(j + 1) % o.length], den = c * (y2 - y1) - s * (x2 - x1); if (Math.abs(den) < 1e-9) continue; const l = (x1 * (y2 - y1) - y1 * (x2 - x1)) / den, k = (x1 * s - y1 * c) / den; if (l > 0 && k >= -1e-6 && k <= 1 + 1e-6) r = Math.max(r, l); } return r; })), x = ((((a / (2 * Math.PI)) % 1) + 1) % 1) * 72, i = Math.floor(x); return lerp(t[i % 72], t[(i + 1) % 72], x - i); };
  const PROFILE = { sloper: (x) => Math.sqrt(Math.max(0, 1 - x * x)), any: (x) => (x < 0.55 ? 1 - 0.03 * (x / 0.55) : 0.97 - 0.25 * ((x - 0.55) / 0.45)) };
  const profile = (kind, x) => (PROFILE[kind] || PROFILE.any)(clamp01(x));
  /* sizes in centimetres; for a jug also the lip the fingers go over and the hollow behind it; for a pocket its hole */
  function sizes(h) {
    const a = (h.k.w * h.big) / 2, b = (h.k.d * h.big) / 2, z = h.k.deep * h.big, m = { a, b, z };
    if (h.kind === "jug") { m.lip = 0.44 * b; m.thick = Math.min(2.9, Math.max(2, 0.27 * z)); m.back = Math.max(0.2 * z, z - m.thick - 3.6); m.floor = m.lip - 5; m.half = 0.68 * a; }
    if (h.kind === "pocket") { m.mid = 0.1 * b; m.ra = 0.46 * a; m.rb = 0.42 * b; m.back = 0.25 * z; }
    return m;
  }
  const inHold = (h, p) => { const q = sub(p, h.c); return { s: dot(q, h.along), d: dot(q, h.dir), h: dot(q, h.N) }; };
  /* which piece of the hold a point is in: 0 none, 1 the body, 2 the lip in front */
  function pieceAt(h, p, m = sizes(h)) {
    const q = inHold(h, p); if (q.h < 0 || q.h > m.z) return 0; const f = profile(h.kind, q.h / m.z); if (f <= 0) return 0;
    if (Math.hypot(q.s / m.a, q.d / m.b) > f * rimOf(h.kind, Math.atan2(q.d / m.b, q.s / m.a))) return 0;
    if (h.kind === "jug") { if (q.h > m.z - m.thick) return q.d > m.lip ? 0 : 2; if (q.h > m.back) return q.d > m.lip || (q.d > m.floor && Math.abs(q.s) < m.half) ? 0 : 2; }
    if (h.kind === "pocket" && q.h > m.back && Math.hypot(q.s / m.ra, (q.d - m.mid) / m.rb) < 1) return 0;
    return 1;
  }
  /* from a point inside, or outside, along a way to where the hold ends, or begins */
  function edgeAlong(h, p, way, far = 14) { const m = sizes(h), at = (l) => !!pieceAt(h, add(p, mul(way, l)), m), was = at(0); let l = 0; while (l < far && at(l) === was) l += 0.4; let lo = Math.max(0, l - 0.4), hi = l; for (let i = 0; i < 12; i++) { const c = (lo + hi) / 2; if (at(c) === was) lo = c; else hi = c; } return hi; }

  /* ── the grips ──
     over     the way the fingers go over the hold: "open", over its good edge, or "side", over the side away from the thumb
     pad      where on the hold the pads lie, from its sizes: {d, h, n: the way the surface faces: "in" to the wall, "up" to the opening}
     tip      which way the last bone points, in degrees: 0 along `over`, 90 into the wall, 180 back down
     bend     the middle finger's three joints; the palm follows from them
     uses     the fingers that work; the others are folded, or bent as `rest` says
     thumb    [toward the thumb, toward the fingers, out of the palm] where its tip is, or "index" on top of the index finger, or "across" from the fingers
     tilt     the hand turned on the wall, in degrees toward the thumb */
  const ALL = [1, 1, 1, 1];
  const GRIPS = {
    jug: { pad: (m) => ({ d: m.lip - 1.7, h: m.z - m.thick, n: "in" }), tip: 184, bend: [52, 88, 38], uses: ALL, thumb: [6.4, 10.8, 0.5], near: [4.8, 11.1, 0.6] },
    clench: { pad: (m) => ({ d: m.lip - 1.7, h: m.z - m.thick, n: "in" }), tip: 190, bend: [66, 88, 44], uses: ALL, thumb: [3.4, 11.4, 1.6] },
    under: { pad: (m) => ({ d: m.lip - 1.7, h: m.z - m.thick, n: "in" }), tip: 186, bend: [8, 24, 14], uses: [1, 1, 1, 0], rest: [10, 32, 18], thumb: [8.2, 9.6, 1] },
    open: { pad: (m) => ({ d: m.b, h: Math.min(2.3, 0.45 * m.z), n: "up" }), tip: 98, bend: [22, 34, 42], uses: ALL, thumb: [8.4, 9.6, 0.8] },
    half: { pad: (m) => ({ d: m.b, h: Math.min(2.3, 0.45 * m.z), n: "up" }), tip: 100, bend: [6, 92, 4], uses: ALL, thumb: [7.4, 10.1, 1.2] },
    full: { pad: (m) => ({ d: m.b, h: Math.min(2.2, 0.45 * m.z), n: "up" }), tip: 98, bend: [40, 112, -26], uses: ALL, thumb: "index" },
    pocket: { pad: (m) => ({ d: m.mid - m.rb, h: m.z - 2.6, n: "up" }), tip: 104, bend: [26, 42, 36], uses: [0, 1, 1, 0], thumb: [8, 9.7, 1.4] },
    pinch: { over: "side", pad: (m) => ({ d: m.a, h: 0.42 * m.z, n: "up" }), tip: 96, bend: [58, 26, 10], uses: ALL, thumb: "across", tilt: -28 },
    sloper: { wrap: { d: 0.16, turn: 20 }, uses: ALL, spread: 4.5, thumb: "wrap" },
    tips: { pad: (m) => ({ d: m.b, h: 0.66 * m.z, n: "up" }), tip: 84, bend: [12, 24, 18], uses: ALL, thumb: [7.6, 10, 1.2] },
    press: { press: 1, uses: ALL, thumb: [9.4, 8.2, 0.8] },
    loose: { bends: [[20, 34, 20], [28, 40, 24], [34, 46, 27], [40, 50, 28]], uses: [0, 0, 0, 0], thumb: [5.4, 11.2, 2.4] },
    fist: { bends: [[78, 98, 56], [80, 98, 56], [80, 98, 56], [76, 98, 56]], uses: [0, 0, 0, 0], thumb: [2.6, 9.6, 4.4] },
    ready: { bends: [[6, 22, 14], [8, 26, 16], [12, 28, 17], [18, 30, 18]], uses: [0, 0, 0, 0], thumb: [8.5, 9.9, 1.4] },
  };
  /* how much a grip asks of the pulley at the root of each finger, light 0 … 1 heavy: a sketch of the order, not a measurement */
  const PULLEY = { jug: 0.1, open: 0.2, clench: 0.5, half: 0.55, full: 1 };
  const FOLD = [[70, 96, 50], [74, 96, 50], [74, 96, 50], [66, 96, 50]];
  /* what a hand does on a hold nobody said anything about */
  const gripFor = (h) => h.grip || { jug: Math.sin((h.open ?? 90) * deg) < -0.72 ? "under" : "jug", edge: "half", sloper: "sloper", pinch: "pinch", pocket: "pocket", foot: "half" }[h.kind];

  /* a point of the hand's own frame in the room */
  const palmAt = (H, [t, f, p]) => add(H.W, add(add(mul(H.T, t), mul(H.F, f)), mul(H.P, p)));
  const palmed = (F, P, sg) => { const f = norm(F), p = flat(P, f); return { F: f, P: p, T: mul(cross(f, p), sg) }; };
  /* a finger bent by its three joints, [knuckle, middle, last] */
  function bent(H, i, [a, b, c], aside = 0) { const L = BONES[i], side = mul(H.T, Math.sin(aside * deg)), way = (x) => norm(add(add(mul(H.F, Math.cos(x * deg)), mul(H.P, Math.sin(x * deg))), side)), j = [palmAt(H, KNUCKLE[i])]; let x = 0; [a, b, c].forEach((v, k) => { x += v; j.push(add(j[k], mul(way(x), L[k]))); }); return j; }
  /* a finger whose pad lies at p on a surface that faces n, its last bone along way */
  function laid(H, i, p, n, way) { const L = BONES[i], root = palmAt(H, KNUCKLE[i]), end = add(add(p, mul(n, THICK[i][2])), mul(way, -L[2] * PAD)), r = ik(root, end, L[0], L[1], sub(H.F, mul(H.P, 0.6))); return [root, r.mid, r.end, add(r.end, mul(way, L[2]))]; }
  /* the same with some give: a finger that is too short for the place, or would go through the hold, takes it a little nearer
     the edge, or its last bone at another angle. put(shift) is the place, turned(x) the way of the last bone x degrees on */
  const jointsOf = (H, j) => { const a = [H.F, ...[0, 1, 2].map((k) => sub(j[k + 1], j[k]))].map((v) => Math.atan2(dot(v, H.P), dot(v, H.F)) / deg); return [0, 1, 2].map((k) => ((((a[k + 1] - a[k]) % 360) + 540) % 360) - 180); };
  const CAN = [[-30, 92], [0, 118], [-28, 80]];
  function fitted(H, i, h, put, n, turned) {
    let best = null; for (let s = 0; s < 3.3; s += 0.3) for (const x of [0, -12, 12, -24, 24, -36, 36, -48]) {
      const pad = put(s), j = laid(H, i, pad, n, turned(x)); let bad = 6 * past(len(sub(lv(j[2], j[3], PAD), add(pad, mul(n, THICK[i][2])))) - 0.05); jointsOf(H, j).forEach((v, k) => (bad += past(CAN[k][0] - v) / 10 + past(v - CAN[k][1]) / 10));
      for (let k = 0; k < 3; k++) for (const e of [0.12, 0.3, 0.45, 0.6, 0.75, 0.9]) if (pieceAt(h, lv(j[k], j[k + 1], e))) bad += 0.8;
      const cost = bad + s * 0.12 + Math.abs(x) * 0.006; if (!best || cost < best[0]) best = [cost, j]; if (bad < 0.01 && !x && !s) return j; }
    return best[1];
  }
  /* over: 0 … 1 how far the ball of the thumb comes forward and out, to lay the thumb over the fingers */
  function thumbTo(H, tip, out = 0.75, over = 0) { const root = palmAt(H, THUMB.root.map((v, i) => v + [1.7, 1.9, -1.2][i] * over)), [l1, l2, l3] = THUMB.bones.map((l) => l * (1 + 0.1 * over)), d = norm(sub(tip, root)), base = norm(add(add(d, mul(H.T, 0.16 * out + 0.12 * over)), mul(H.P, -0.32 * over))), j = add(root, mul(base, l1)), r = ik(j, tip, l2, l3, add(add(H.T, mul(H.F, 0.5)), mul(H.P, -1.6 * over))); return [root, j, r.mid, r.end]; }

  /* a thumb that holds nothing lies nearly straight, whichever way it points */
  const longThumb = (H, at) => { const root = palmAt(H, THUMB.root); return add(root, mul(norm(sub(palmAt(H, at), root)), 10.75)); };
  /* a hand on a hold: sg −1 the left, 1 the right; du: how far to the side on the hold; slip: so far it has slid, down over a round hold or out to the rim of an edge; → {W the wrist, F P T its frame, fingers, thumb, at: the middle of the pads} */
  function handOn(h, sg, du = 0, how = gripFor(h), slip = 0) {
    /* from pulling to pushing: the wrist goes up and over the edge while the hand turns */
    if (Array.isArray(how) && how[0] !== how[1] && how.includes("press")) { const [A, B] = how.slice(0, 2).map((k) => handOn(h, sg, du, k)), e = how[2], k = Math.sin(Math.PI * e), H = handBetween(A, B, e, add(lv(A.W, B.W, e), add(mul(h.N, 5 * k), mul(h.dir, 2 * k)))); return { ...H, load: 0, at: lv(A.at, B.at, e) }; }
    /* on its way from one grip to another on the same hold: [from, to, e]; the pads hardly move, the joints bend over */
    const [from, to, e] = Array.isArray(how) ? how : [how, how, 0], name = e < 0.5 ? from : to, g = from === to ? GRIPS[name] : { ...GRIPS[name], tip: lerp(GRIPS[from].tip, GRIPS[to].tip, e), bend: GRIPS[from].bend.map((v, i) => lerp(v, GRIPS[to].bend[i], e)) }, m = sizes(h), N = h.N, c = add(h.c, mul(SIDE, du)), thumbward = mul(cross(h.dir, mul(N, -1)), sg);
    const E = norm(spin(g.over === "side" ? mul(thumbward, -1) : h.dir, N, -(g.tilt || 0) * sg * deg)), way = (x) => add(mul(E, Math.cos(x * deg)), mul(N, -Math.sin(x * deg)));
    let H, fingers, thumb;
    if (g.wrap) {
      /* the whole hand laid on a round hold: palm and every bone follow the surface */
      const gap = (p) => { const q = inHold({ ...h, c }, p), v = Math.sqrt((q.s / m.a) ** 2 + (q.d / m.b) ** 2 + (q.h / m.z) ** 2) || 1e-6; return ((v - 1) * v) / Math.hypot(q.s / m.a ** 2, q.d / m.b ** 2, q.h / m.z ** 2); };
      const on = (d, r) => { let lo = 0, hi = m.z * 1.6 + 4; for (let i = 0; i < 20; i++) { const x = (lo + hi) / 2; if (gap(add(c, add(mul(h.dir, d), mul(N, x)))) < r) lo = x; else hi = x; } return add(c, add(mul(h.dir, d), mul(N, hi))); };
      const k0 = on(g.wrap.d * m.b - slip, 1.25), w0 = on(g.wrap.d * m.b - 8.4 - slip, 1.5), F = norm(sub(k0, w0)); H = { ...palmed(F, sub(way(90), mul(F, dot(way(90), F))), sg), sg }; H.W = sub(k0, add(mul(H.F, 9.4), mul(H.P, -0.25)));
      const crawl = (root, L, R, dir0, lat) => { const j = [root]; let x = -30; L.forEach((l, k) => { const at = (y) => add(j[k], mul(norm(add(add(mul(H.F, Math.cos(y * deg)), mul(H.P, Math.sin(y * deg))), lat)), l)); let lo = x, hi = x + 100; for (let i = 0; i < 14; i++) { const y = (lo + hi) / 2; if (gap(at(y)) > R[k]) lo = y; else hi = y; } x = lo; j.push(at(lo)); }); return j; };
      fingers = BONES.map((L, i) => crawl(palmAt(H, KNUCKLE[i]), L, THICK[i], 0, mul(H.T, Math.tan([1.4, 0.3, -0.8, -2][i] * g.spread * deg))));
      const root = palmAt(H, THUMB.root), tj = [root]; let dir = norm(add(mul(H.T, 0.9), mul(H.F, 0.75))); THUMB.bones.forEach((l, k) => { let p = add(tj[k], mul(dir, l)); for (let i = 0; i < 4; i++) { p = add(p, mul(H.P, gap(p) - THUMB.thick[k])); p = add(tj[k], mul(norm(sub(p, tj[k])), l)); } tj.push(p); }); thumb = tj;
    } else if (g.press) {
      /* the heel of the hand on top of the hold, fingers out to the side and over the front */
      const top = add(c, add(mul(h.dir, m.b), mul(N, 0.52 * m.z))); H = { ...palmed(add(mul(thumbward, -0.85), mul(N, 0.5)), mul(h.dir, -1), sg), sg }; H.W = add(top, add(mul(H.F, -3.6), mul(h.dir, 1.5)));
      fingers = BONES.map((_, i) => { let a = 0; const down = (x) => bent(H, i, [x, x * 0.7, x * 0.4], [6, 1, -4, -9][i]); for (let x = 0; x < 62; x += 2) { if (down(x).slice(1).some((p, k) => pieceAt({ ...h, c }, sub(p, mul(h.dir, THICK[i][k])), m))) break; a = x; } return down(Math.min(a, 34)); }); thumb = thumbTo(H, longThumb(H, g.thumb));
    } else if (g.bends) return null;
    else {
      const q0 = g.pad(m), q = slip && q0.n === "up" ? { ...q0, h: Math.min(q0.h + slip, m.z * 0.94) } : q0, n = q.n === "in" ? mul(N, -1) : E, last = way(g.tip), side = g.over === "side";
      /* the surface at the pads, looked for along its own normal */
      const base = (t, s = 0) => { const p = add(add(add(c, mul(E, (side ? 0 : q.d) + (q.n === "in" ? s : 0))), mul(N, q.h + (q.n === "in" ? 0 : s))), t); if (q.n === "in") return p; const start = h.kind === "pocket" ? add(p, mul(n, -0.8)) : add(add(c, mul(N, q.h + s)), t); return add(start, mul(n, edgeAlong({ ...h, c }, start, n, m.a + m.b + 6))); };
      const [a, b, d] = g.bend, L = BONES[1], phi = g.tip - a - b - d; H = { ...palmed(way(phi), way(phi + 90), sg), sg };
      const pads = KNUCKLE.map(([t]) => base(mul(H.T, t * 0.97)));
      const last2 = add(add(pads[1], mul(n, THICK[1][2])), mul(last, -L[2] * PAD)), root = sub(sub(last2, mul(way(phi + a + b), L[1])), mul(way(phi + a), L[0]));
      H.W = sub(root, add(add(mul(H.T, KNUCKLE[1][0]), mul(H.F, KNUCKLE[1][1])), mul(H.P, KNUCKLE[1][2])));
      if (from !== to) { const [A, B] = [from, to].map((k) => handOn(h, sg, du, k).fingers), pad = (j, i) => sub(lv(j[2], j[3], PAD), mul(n, THICK[i][2])); fingers = BONES.map((_, i) => laid(H, i, lv(pad(A[i], i), pad(B[i], i), e), n, norm(lv(sub(A[i][3], A[i][2]), sub(B[i][3], B[i][2]), e)))); }
      else fingers = BONES.map((_, i) => (g.uses[i] ? fitted(H, i, { ...h, c }, (s) => base(mul(H.T, KNUCKLE[i][0] * 0.97), s), n, (x) => way(g.tip + x)) : bent(H, i, g.rest || FOLD[i])));
      /* across the nail of the index finger and on to the middle one, pressing it down */
      const onIndex = () => { const [, , p, t] = fingers[0], q = fingers[1]; return add(lv(lv(p, t, 0.45), lv(q[2], q[3], 0.45), 0.3), mul(n, THICK[0][2] + THUMB.thick[2] * 0.7)); };
      if (from !== to) { const tip = (k) => (GRIPS[k].thumb === "index" ? onIndex() : longThumb(H, GRIPS[k].thumb)); const over = (k) => +(GRIPS[k].thumb === "index"); thumb = thumbTo(H, lv(tip(from), tip(to), e), 0.75, lerp(over(from), over(to), e)); }
      else if (g.thumb === "index") thumb = thumbTo(H, onIndex(), 0.75, 1);
      else if (g.thumb === "across") { const start = add(add(c, mul(N, 0.5 * m.z)), mul(H.T, 2.4)), f = mul(E, -1); thumb = thumbTo(H, add(add(start, mul(f, edgeAlong({ ...h, c }, start, f, m.a + 6) + THUMB.thick[2])), mul(N, -0.8)), 0.55); }
      else thumb = thumbTo(H, longThumb(H, (du && g.near) || g.thumb), du && g.near ? 0.25 : 0.75); /* beside another hand the thumb keeps close */
      H.at = lv(lv(pads[0], pads[3], 0.5), lv(pads[1], pads[2], 0.5), 0.5);
    }
    return { ...H, fingers, thumb, uses: g.uses, grip: name, load: lerp(PULLEY[from] ?? 0, PULLEY[to] ?? 0, e), at: H.at || palmAt(H, [0, 5, 1]) };
  }
  /* a hand on its own: fingers along F, the palm facing P */
  function handFree(W, F, P, sg, name = "loose") { const g = GRIPS[name], H = { ...palmed(F, P, sg), sg, W }; return { ...H, fingers: g.bends.map((b, i) => bent(H, i, b, [4, 1, -2, -6][i])), thumb: thumbTo(H, longThumb(H, g.thumb)), uses: g.uses, grip: name, at: palmAt(H, [0, 11, 1]) }; }
  const moved = (H, d) => ({ fingers: H.fingers.map((j) => j.map((p) => add(p, d))), thumb: H.thumb.map((p) => add(p, d)), at: add(H.at, d) });
  /* the same hand somewhere else, and between two hands: every joint crosses in the hand's own frame, the bones keep their length */
  const ownOf = (H, p) => { const q = sub(p, H.W); return [dot(q, H.T), dot(q, H.F), dot(q, H.P)]; };
  function handBetween(A, B, e, W = null, eF = e) {
    const F = add(mul(A.F, 1 - eF), mul(B.F, eF)), P = add(mul(A.P, 1 - eF), mul(B.P, eF)), H = { ...palmed(len(F) < 0.05 ? add(A.F, mul(A.P, 0.1)) : F, P, A.sg), sg: A.sg, W: W || lv(A.W, B.W, e) };
    const chain = (a, b, L) => { const j = []; a.forEach((p, k) => { const x = ownOf(A, p), y = ownOf(B, b[k]), q = palmAt(H, x.map((v, i) => lerp(v, y[i], e))); j.push(k ? add(j[k - 1], mul(norm(sub(q, j[k - 1])), L[k - 1])) : q); }); return j; };
    return { ...H, fingers: A.fingers.map((f, i) => chain(f, B.fingers[i], BONES[i])), thumb: chain(A.thumb, B.thumb, THUMB.bones), uses: e < 0.5 ? A.uses : B.uses, grip: e < 0.5 ? A.grip : B.grip, at: e < 0.5 ? A.at : B.at };
  }

  /* ── its picture from close by ──
     On the climber a hand is the round end of the arm (draw.js); the window draws it with its skin (skin.js). */
  const ROUND12 = [...Array(12)].map((_, i) => [Math.cos((i / 6) * Math.PI), Math.sin((i / 6) * Math.PI)]);
  const ballHull = (cam, balls) => path2(hull2(balls.flatMap(([p, r]) => { const [x, y] = cam.p(p); return ROUND12.map(([c, s]) => [x + r * c, y + r * s]); })));
  /* round two balls and the straight sides between them */
  function bonePath(cam, [p, r1], [q, r2]) {
    const [ax, ay] = cam.p(p), [bx, by] = cam.p(q), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), n = (v) => v.toFixed(2);
    if (l < Math.abs(r1 - r2) + 0.02) { const [x, y, r] = r1 > r2 ? [ax, ay, r1] : [bx, by, r2]; return `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`; }
    const w = Math.atan2(dy, dx), k = Math.acos((r1 - r2) / l), at = (x, y, r, a) => `${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}`;
    return `M${at(ax, ay, r1, w - k)}L${at(bx, by, r2, w - k)}A${n(r2)} ${n(r2)} 0 ${k > Math.PI / 2 ? 1 : 0} 1 ${at(bx, by, r2, w + k)}L${at(ax, ay, r1, w + k)}A${n(r1)} ${n(r1)} 0 ${k < Math.PI / 2 ? 1 : 0} 1 ${at(ax, ay, r1, w - k)}Z`;
  }
  function palmBalls(H) { return [[palmAt(H, [2, 0.4, 0]), 1.55], [palmAt(H, [-1.9, 0.4, 0]), 1.45], ...KNUCKLE.map((k, i) => [palmAt(H, k), THICK[i][0] * 1.06]), [palmAt(H, [2.6, 4.2, 0.6]), 1.3], [palmAt(H, [-2.7, 3.6, 0.4]), 1.25]]; }
  /* every finger on its own, with its joints, its nail and the folds over the knuckles */
  function nearHandSvg(cam, H, ink = 0.62, { crease = 0.42, rim = 0.5 } = {}) {
    const fillOf = (d, w) => `<path d="${d}" fill="${SKIN}" stroke="${INK}" stroke-width="${w * 2}" stroke-linejoin="round"/><path d="${d}" fill="${SKIN}"/>`, fold = (a, b, w = crease) => line2([a, b], "#b5654f", w), back = dot(H.P, cam.C) < 0;
    const digit = (j, R, up) => { const d = [0, 1, 2].map((k) => bonePath(cam, [j[k], R[k] * 1.03], [j[k + 1], R[Math.min(2, k + 1)] * (k === 2 ? 0.88 : 1)])).join(""), way = [0, 1, 2].map((k) => norm(sub(j[k + 1], j[k]))); let s = fillOf(d, ink);
      for (const k of [1, 2]) { const w = norm(add(way[k - 1], way[k])), side = norm(cross(w, up)), out = flat(up, w), see = dot(out, cam.C), at = (x, y) => cam.p(add(j[k], add(mul(w, x), add(mul(side, y), mul(out, R[k] * 0.5))))); if (see > 0.15) s += fold(at(-0.16, -R[k] * 0.5), at(-0.16, R[k] * 0.5)) + fold(at(0.2, -R[k] * 0.42), at(0.2, R[k] * 0.42)); else if (see < -0.3) { const q = (y) => cam.p(add(j[k], add(mul(side, y), mul(out, -R[k] * 0.6)))); s += fold(q(-R[k] * 0.7), q(R[k] * 0.7)); } }
      const out = flat(up, way[2]), side = norm(cross(way[2], out)); if (dot(out, cam.C) > 0.05) { const c = add(lv(j[2], j[3], 0.7), mul(out, R[2] * 0.62)), nail = ring(14, (a) => cam.p(add(c, add(mul(way[2], 0.62 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6), mul(side, R[2] * 0.62 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6))))); s += `<path d="${path2(nail)}" fill="#ffeee6" stroke="#b5654f" stroke-width="${crease === 0.42 ? ".4" : crease}"/>`; }
      return s; };
    const up = mul(H.P, -1), upAt = (j) => { const w = norm(sub(j[3], j[2])); return flat(norm(add(up, mul(H.F, 0.9 * past(-dot(w, H.F)) + 0.9 * past(dot(w, H.P))))), w); }, list = H.fingers.map((j, i) => [cam.d(lv(j[1], j[2], 0.5)), digit(j, THICK[i], upAt(j))]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("");
    const palm = fillOf(ballHull(cam, palmBalls(H)), ink * rim), roots = KNUCKLE.map((k, i) => { const p = cam.p(lv(palmAt(H, k), H.fingers[i][1], 0.12)), r = THICK[i][0] * 0.9; return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r.toFixed(2)}" fill="${SKIN}"/>`; }).join(""), knuckles = back ? KNUCKLE.map((k, i) => { const c = palmAt(H, [k[0], k[1] - 0.1, -THICK[i][0] * 0.7]), a = cam.p(add(c, mul(H.T, -0.45))), b = cam.p(add(c, mul(H.T, 0.45))); return fold(a, b); }).join("") : fold(cam.p(palmAt(H, [2.3, 6.4, 0.9])), cam.p(palmAt(H, [-2.2, 7.2, 0.9]))) + fold(cam.p(palmAt(H, [1.2, 6.6, 0.9])), cam.p(palmAt(H, [0.4, 1.4, 0.9])));
    const thumb = digit(H.thumb, THUMB.thick, flat(add(mul(H.T, 0.7), mul(H.P, -0.5)), norm(sub(H.thumb[3], H.thumb[2])))), ball = `<path d="${ballHull(cam, [[palmAt(H, [1.3, 3.6, 0.3]), 1.2], [lv(H.thumb[0], H.thumb[1], 0.5), 1.15]])}" fill="${SKIN}"/>`, thumbFirst = cam.d(H.thumb[2]) < cam.d(palmAt(H, [0, 5, 0]));
    return (thumbFirst ? thumb : "") + (back ? list + palm + roots + knuckles : palm + knuckles + list + roots) + (thumbFirst ? "" : thumb + ball);
  }
  /* ── the hand's skin ──
     The window's picture of a hand on its hold. The bones come from hand.js; round them lies a soft surface that runs without a
     break from the forearm through the wrist into the palm, the ball of the thumb, the web beside it and the fingers. It is
     found by marching rays into a distance field on the graphics card, then inked like the rest of the school: flat colours in
     two tones, a dark line round every shape and between the fingers, fine lines for nails, knuckles and the lines of the palm. */
  const SKIN_MAP = `
    uniform vec4 uJ[20]; uniform vec3 uW, uF, uP, uT, uArm, uNail[5]; uniform float uSg;
    uniform vec3 uC, uAlong, uDir, uN; uniform vec4 uS, uM; uniform float uKind, uRim[72], uWall; uniform vec3 uBand[5]; uniform float uBandOn, uPanel;
    float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
    float smax(float a, float b, float k) { return -smin(-a, -b, k); }
    float bone(vec3 p, vec3 a, vec3 b, float ra, float rb, float waist) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(ra, rb, h) + waist * 4. * h * (1. - h); }
    float finger(vec3 p, int i) { vec4 a = uJ[i * 4], b = uJ[i * 4 + 1], c = uJ[i * 4 + 2], d = uJ[i * 4 + 3];
      return smin(smin(bone(p, a.xyz, b.xyz, a.w, b.w, .045), bone(p, b.xyz, c.xyz, b.w, c.w, .04), .3), bone(p, c.xyz, mix(c.xyz, d.xyz, 1. - d.w * .55 / length(d.xyz - c.xyz)), c.w, d.w, .03), .2); }
    float palm(vec3 p) {
      float d = 1e3; vec3 base[4]; base[0] = uW + uT * 1.35 + uF * .9; base[1] = uW + uT * .5 + uF * 1.; base[2] = uW - uT * .45 + uF * .95; base[3] = uW - uT * 1.35 + uF * .8;
      for (int i = 0; i < 4; i++) { vec4 k = uJ[i * 4]; d = smin(d, bone(p, base[i], k.xyz, 1.3, k.w * 1.04, .0), 1.2); d = smin(d, length(p - k.xyz + uP * .3) - k.w * .84, .7); }
      vec3 th = uJ[17].xyz, t0 = uW + uT * 1.45 + uF * .9 + uP * .35;
      d = smin(d, bone(p, t0, th, 1.5, uJ[17].w * 1.02, 0.), 1.1); d = smin(d, length(p - mix(t0, th, .45) - uP * .45) - 1.55, 1.2);
      d = smin(d, bone(p, uW - uT * 1.75 + uF * 1.3 + uP * .4, uW - uT * 2.5 + uF * 6.2 + uP * .3, 1.35, 1.05, 0.), .9);
      d = smin(d, bone(p, mix(uW, th, .82), mix(uW, uJ[0].xyz, .74), .75, .7, 0.), 1.5);
      vec3 side = normalize(uT - uArm * dot(uT, uArm)), far = uW + uArm * 15.;
      float arm = smin(bone(p, uW + uT * 1.05 + uF * .4, far + side * 1.7, 1.62, 2.3, 0.), bone(p, uW - uT * 1.1 + uF * .3, far - side * 1.7, 1.6, 2.3, 0.), 1.6);
      arm = smin(arm, length(p - uW - uArm * 1.3 + side * 1.75 + uP * .75) - .95, .9);
      return smin(d, arm, 1.3);
    }
    float rim(float a) { float x = fract(a / 6.2831853) * 72.; int i = int(x); return mix(uRim[i], uRim[(i + 1) % 72], fract(x)); }
    vec3 own(vec3 p) { vec3 q = p - uC; return vec3(dot(q, uAlong), dot(q, uDir), dot(q, uN)); }
    float hollow(vec3 q) { float up = clamp((q.y - uM.x) / (uS.y - uM.x), 0., 1.), half_ = uM.w * sqrt(1. - .72 * up * up); vec2 c = vec2(max(abs(q.x) - half_ + 2.6, 0.), max(uM.z + 2.6 - q.y, 0.)); return uKind < 1.5 ? max(length(c) - 2.6, max(q.z - uS.z + uM.y, uS.w - q.z)) : max(length(vec2(q.x / uM.y, (q.y - uM.x) / uM.z)) * uM.z - uM.z, uS.w - q.z); }
    float hold(vec3 p) {
      if (uKind < .5) return 1e3; vec3 q = own(p);
      if (uKind > 2.5 && uKind < 3.5) { float k = length(q / uS.xyz); return max((k - 1.) * k / max(length(q / (uS.xyz * uS.xyz)), 1e-3), -q.z); }
      float x = clamp(q.z / uS.z, 0., 1.), f = x < .55 ? 1. - .03 * x / .55 : .97 - .25 * (x - .55) / .45, r = rim(atan(q.y / uS.y, q.x / uS.x)), l = length(q.xy / uS.xy), m = length(q.xy) / max(l, 1e-3);
      float d = smax((l - f * r) * m * .8, q.z - uS.z, 1.1);
      if (uKind < 1.5) { d = smax(d, -max(uS.w - q.z, uM.x - q.y), .7); d = smax(d, -hollow(q), .5); } else if (uKind < 2.5) d = smax(d, -hollow(q), .5);
      return max(d, -q.z);
    }
    /* distance and what it is: 1–4 fingers, 5 thumb, 6 palm and arm, 7 sleeve, 8 hold, 12 a rubber band round the fingers */
    vec2 map(vec3 p) {
      float away = min(length(p - uW - uF * 8.) - 13., bone(p, uW, uW + uArm * 24., 4., 5., 0.)); if (away > 2.) return vec2(min(away, hold(p)), 8.);
      float d = palm(p); vec2 r = vec2(d, 6.); for (int i = 0; i < 4; i++) { float f = finger(p, i), s = smin(d, f, .55); if (s < r.x) r = vec2(s, f < d + .05 ? float(i + 1) : 6.); }
      vec4 a = uJ[17], b = uJ[18], c = uJ[19]; vec3 q = p; float tip = bone(p, b.xyz, mix(b.xyz, c.xyz, .8), b.w, c.w, .02), t = smin(bone(p, a.xyz, b.xyz, a.w, b.w, .1), tip, .3), s = smin(d, t, .8); if (s < r.x) r = vec2(s, t < d + .05 ? 5. : 6.);
      vec3 e = uW + uArm * 7.4; vec3 v = p - e; float al = dot(v, uArm); vec3 w1 = normalize(uT - uArm * dot(uT, uArm)), w2 = cross(uArm, w1); float cuff = length(vec2(dot(v, w1) * .84, dot(v, w2))) - 3.25 - .045 * al; cuff = smax(cuff, -al, .5); if (cuff < r.x) r = vec2(cuff, 7.);
      float h = hold(p); if (h < r.x) r = vec2(h, 8.);
      if (uBandOn > .5) { float w = 1e3; for (int i = 0; i < 5; i++) w = min(w, bone(p, uBand[i], uBand[(i + 1) % 5], .24, .24, 0.)); if (w < r.x) r = vec2(w, 12.); }
      return r;
    }`;
  const SKIN_LOOK = `#version 300 es
    precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform vec3 uEye, uRight, uUp, uMid, uSun; uniform vec2 uSpan; uniform float uPx;
    ${SKIN_MAP}
    float stripe(float x, float w) { return 1. - smoothstep(w * .5, w * .5 + uPx, abs(x)); }
    void main() {
      vec3 at = uMid + uRight * vP.x * uSpan.x + uUp * vP.y * uSpan.y, dir = -uEye, ro = at + uEye * 34.; float t = 0., end = 80.; vec2 m = vec2(1.); float wall = dot(ro, uN) - uWall, slope = dot(dir, uN); if (slope < -1e-3) end = wall / -slope;
      bool hit = false; for (int i = 0; i < 84; i++) { m = map(ro + dir * t); if (m.x < .012) { hit = true; break; } t += m.x * .86; if (t > end) break; }
      vec3 light = normalize(uUp * .62 - uRight * .42 + uEye * .6); float id = 10., tone = 1., mark = 0.; vec3 p = ro + dir * min(t, end);
      if (hit) { vec2 e = vec2(.03, -.03); vec3 n = normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); id = m.y; vec3 broad = id > 5.5 && id < 6.5 ? normalize(n + uP * sign(dot(n, uP)) * 1.1 * smoothstep(-1., 2., dot(p - uW, uF))) : n; tone = smoothstep(.0, .08, dot(broad, light) + (id < 6.5 ? .1 : -.02));
        if (id < 5.5) { int i = int(id - .5); vec4 a = uJ[i * 4], b = uJ[i * 4 + 1], c = uJ[i * 4 + 2], d = uJ[i * 4 + 3]; vec3 way = normalize(d.xyz - c.xyz), up = uNail[i], side = cross(way, up); float l = length(d.xyz - c.xyz), r = d.w, u = dot(p - c.xyz, way), v = dot(p - c.xyz, side), top = dot(n, up);
          /* the nail: a rounded plate on the back of the last bone */
          vec2 q = abs(vec2(u - l * .72, v)) - vec2(l * .27, r * .62) + .38 * r; float plate = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .38 * r; if (top > .12) { if (plate < 0.) id = 11.; mark = max(mark, stripe(plate, .09)); }
          /* folds of the skin over the joints: on the back two short ones, on the inside one right across */
          for (int k = 0; k < 2; k++) { vec4 j = k == 0 ? b : c; vec3 w0 = normalize(j.xyz - (k == 0 ? a.xyz : b.xyz)), w1 = normalize((k == 0 ? c.xyz : d.xyz) - j.xyz), w = normalize(w0 + w1), s = side; vec3 back = cross(s, w) * sign(dot(cross(s, w), up) + 1e-3); float x = dot(p - j.xyz, w), y = dot(p - j.xyz, s), f = dot(n, back), open = smoothstep(.55, .85, dot(w0, w1));
            if (i < 4 || k == 0) { if (f > .3) mark = max(mark, open * stripe(abs(x + .12 * y * y) - .17, .07) * step(abs(y), j.w * .5) * .8); if (f < -.2) mark = max(mark, stripe(x, .08) * step(abs(y), j.w * .86) * .9); } }
          if (i < 4) { float x = dot(p - a.xyz, normalize(b.xyz - a.xyz)); if (dot(n, uP) > .3) mark = max(mark, stripe(x - 1.5, .08) * .9); }
        } else if (id < 6.5) { vec3 q = p - uW; float x = dot(q, uT), y = dot(q, uF), f = dot(n, uP);
          if (f > .45 && y > .8) { float life = length(vec2(x - 3.5, y - 2.4) * vec2(1., .8)) - 3.35; mark = max(mark, stripe(life, .09) * step(y, 7.4) * step(x, 2.7)); mark = max(mark, stripe(y - 6.5 - .22 * x - .03 * x * x, .08) * step(-2.3, x) * step(x, 2.2)); mark = max(mark, stripe(y - 7.9 + .13 * (x + .6) * (x + .6) - .1 * x, .08) * step(-3.1, x) * step(x, 1.3)); }
          mark = max(mark, stripe(y - .15, .07) * step(abs(x), 1.5) * step(.4, abs(f)) * step(0., f) * .8);
        } else if (id > 7.5 && uKind < 2.5) { if (hollow(own(p)) < .14) id = 9.; else { vec3 q = own(p); float bolt = length(q.xy - vec2(uS.x * .1, -uS.y * .3)); if (q.z > uS.z - .5 && uKind < 1.5 && bolt < .75) { tone = 0.; mark = max(mark, stripe(bolt - .7, .16)); } } }
      } else { t = end; if (uPanel > .5) { vec2 c = vec2(p.z, p.y) + vec2(4.3, 7.1), g = abs(mod(c, 15.) - 7.5); mark = max(1. - smoothstep(.34, .34 + uPx, length(g)), stripe(abs(mod(c.y, 60.) - 30.), .16) * .8) * smoothstep(.15, .45, abs(dot(uEye, uN))); } float s = .3; for (int i = 0; i < 26; i++) { float h = map(p + uN * .05 - uSun * s).x; if (h < .02) { tone = 0.; break; } s += max(h, .12); if (s > 24.) break; } }
      float depth = clamp(t / 80., 0., .9999) * 255.; o = vec4(floor(depth) / 255., fract(depth), (id * 16. + floor(mark * 15.)) / 255., tone);
    }`;
  const SKIN_INK = `#version 300 es
    precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uTex; uniform vec2 uSize; uniform float uInk, uCalm; uniform vec3 uLight, uDark, uDeep;
    vec4 at(vec2 p) { return texture(uTex, p / uSize); }
    void read(vec2 p, out float d, out float id, out float mark, out float tone) { vec4 c = at(p); d = (c.r * 255. + c.g) / 255. * 80.; float b = floor(c.b * 255. + .5); id = floor(b / 16.); mark = (b - id * 16.) / 15.; tone = c.a; }
    vec3 hue(float id, float tone) { vec3 a, b; if (id < 6.5) { a = vec3(1., .863, .784); b = vec3(.957, .725, .612); } else if (id < 7.5) { a = vec3(.714, .631, 1.); b = vec3(.561, .475, .871); } else if (id < 8.5) { a = uLight; b = uDark; } else if (id < 9.5) { a = uDeep; b = uDeep * .77; } else if (id < 10.5) { a = vec3(1., .953, .878); b = vec3(.906, .812, .663); } else if (id < 11.5) { a = vec3(1., .925, .886); b = vec3(.98, .82, .745); } else { a = vec3(.831, 1., .247); b = vec3(.62, .78, .16); } return mix(b, a, tone); }
    void main() {
      vec2 p = gl_FragCoord.xy; float d, id, mark, tone; read(p, d, id, mark, tone); vec3 col = vec3(0.); float line = 0., fold = 0.;
      for (int i = 0; i < 4; i++) { float a, b, c, e; read(p + vec2(i % 2 == 0 ? -.35 : .35, i < 2 ? -.35 : .35), a, b, c, e); col += hue(b, e) * .25; fold += c * .25; }
      /* a line where what lies there changes, or where one part stands clear in front of another */
      const int N = 16; for (int i = 0; i < N; i++) { float w = float(i) / float(N) * 6.2831853, r = uInk * (i % 2 == 0 ? 1. : .62); float d2, i2, m2, t2; read(p + vec2(cos(w), sin(w)) * r, d2, i2, m2, t2); bool nail = id > 10.5 && id < 11.5; if (i2 > 10.5 && i2 < 11.5) i2 = nail || id < 5.5 ? id : 1.; float i1 = nail ? i2 : id;
        bool skin = i1 < 6.5, skin2 = i2 < 6.5, two = i1 != i2 && (!skin || !skin2 || (i1 < 5.5 && i2 < 5.5)); if (i1 > 7.5 && i1 < 9.5 && i2 > 7.5 && i2 < 9.5) two = false; if (two || (i1 < 9.5 || i2 < 9.5 || i1 > 10.5 || i2 > 10.5) && abs(d - d2) > (skin && skin2 ? (uCalm > .5 && i1 != i2 ? 1.15 : .75) : 1.3)) line += 1.; }
      line = smoothstep(.12, .42, line / float(N)); vec3 ink = vec3(.106, .075, .188); col = mix(col, id > 7.5 && id < 9.5 ? ink : vec3(.62, .33, .27), fold * .85); o = vec4(mix(col, ink, line), 1.);
    }`;
  /* one small graphics context for every window on the page; without one there is no window */
  let skinGl = null;
  function skinOf() {
    /* a phone may take the card away, from a page left in the background for one: then a new one is asked for */
    if (skinGl && skinGl.gl.isContextLost()) skinGl = null;
    if (skinGl !== null) return skinGl; const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true }); if (!gl) return (skinGl = false);
    const VERT = `#version 300 es\nin vec2 a; out vec2 vP; void main() { vP = a; gl_Position = vec4(a, 0., 1.); }`;
    const make = (frag) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const at = {}; return { p, u: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) }; };
    const look = make(SKIN_LOOK), ink = make(SKIN_INK); if (!look || !ink) return (skinGl = false);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return (skinGl = { canvas, gl, look, ink, tex, fb, w: 0, h: 0 });
  }
  const GIRTH = [0.93, 0.84, 0.74, 0.97, 0.87, 0.76, 0.93, 0.83, 0.73, 0.82, 0.73, 0.64], KINDNO = { jug: 1, pocket: 2, sloper: 3 };
  /* draws hand H on its hold h (or in the air) into a canvas. band: five points a rubber band runs through; panel: the wall shows its bolt holes; calm: no line where the thumb runs out into the palm; cam: the eye, mid: the point in the middle, tall: centimetres from top to bottom */
  function paintHand(out, H, h, { cam, mid, tall, back, wall, band = null, panel = false, calm = false, scale = 2 }) {
    const g = skinOf(); if (!g) return false; const { gl, look, ink } = g, w = Math.round(out.clientWidth * scale) || out.width, ht = Math.round(out.clientHeight * scale) || out.height; if (out.width !== w || out.height !== ht) { out.width = w; out.height = ht; }
    if (g.w !== w || g.h !== ht) { g.canvas.width = g.w = w; g.canvas.height = g.h = ht; gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, ht, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.tex, 0); }
    const v3 = (n, v) => gl.uniform3f(look.u(n), v.x, v.y, v.z), joints = new Float32Array(80); gl.useProgram(look.p); gl.viewport(0, 0, w, ht); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb);
    H.fingers.forEach((j, i) => j.forEach((p, k) => joints.set([p.x, p.y, p.z, k ? GIRTH[i * 3 + k - 1] : THICK[i][0]], (i * 4 + k) * 4))); H.thumb.forEach((p, k) => joints.set([p.x, p.y, p.z, [1.4, 1.2, 1.05, 0.95][k]], (16 + k) * 4)); gl.uniform4fv(look.u("uJ"), joints);
    v3("uW", H.W); v3("uF", H.F); v3("uP", H.P); v3("uT", H.T); v3("uArm", back); gl.uniform1f(look.u("uSg"), H.sg);
    /* the way each nail faces */
    const nails = [...H.fingers.map((j) => { const d = norm(sub(j[3], j[2])); return norm(mul(cross(d, H.T), H.sg)); }), (() => { const d = norm(sub(H.thumb[3], H.thumb[2])); return flat(add(mul(H.T, 0.62), mul(H.P, -0.78)), d); })()]; gl.uniform3fv(look.u("uNail"), new Float32Array(nails.flatMap((v) => [v.x, v.y, v.z])));
    v3("uEye", cam.C); v3("uRight", cam.R); v3("uUp", cam.U); v3("uMid", mid); v3("uSun", SUN); gl.uniform2f(look.u("uSpan"), ((tall / 2) * w) / ht, tall / 2); gl.uniform1f(look.u("uPx"), tall / ht);
    v3("uN", wall.N); gl.uniform1f(look.u("uWall"), dot(wall.at, wall.N)); gl.uniform1f(look.u("uKind"), h ? KINDNO[h.kind] || 4 : 0);
    if (h) { const m = sizes(h); v3("uC", h.c); v3("uAlong", h.along); v3("uDir", h.dir); v3("uN", h.N); gl.uniform4f(look.u("uS"), m.a, m.b, m.z, m.back || 0); gl.uniform4f(look.u("uM"), ...(h.kind === "pocket" ? [m.mid, m.ra, m.rb, 0] : [m.lip || 0, m.thick || 0, m.floor || 0, m.half || 0])); gl.uniform1fv(look.u("uRim"), new Float32Array([...Array(72)].map((_, i) => rimOf(h.kind, (i / 72) * 2 * Math.PI)))); }
    if (panel || g.panel) { g.panel = panel; gl.uniform1f(look.u("uPanel"), panel ? 1 : 0); }
    if (band || g.band) { g.band = band; gl.uniform1f(look.u("uBandOn"), band ? 1 : 0); if (band) gl.uniform3fv(look.u("uBand"), new Float32Array(band.flatMap((v) => [v.x, v.y, v.z]))); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(ink.p); if (calm || g.calm) { g.calm = calm; gl.uniform1f(ink.u("uCalm"), calm ? 1 : 0); } gl.uniform2f(ink.u("uSize"), w, ht); gl.uniform1f(ink.u("uInk"), (0.17 * ht) / tall); (TONE[h?.tone] || TONE.route).forEach((c, i) => gl.uniform3f(ink.u(["uLight", "uDark", "uDeep"][i]), ...[1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16) / 255))); gl.drawArrays(gl.TRIANGLES, 0, 3);
    out.getContext("2d").drawImage(g.canvas, 0, 0); return true;
  }
  return { palmed, palmAt, bent, thumbTo, longThumb, handOn, handBetween, holdOf, wallOf, BONES, THICK, PAD, paintHand, nearHandSvg, skinOf };
  })();
/* ── fingers and wrists from close by ──
     The hand is the climbing school's: its bones and grips (climb/src/hand.js), its holds and its skin (skin.js), handed in by
     build.py as HAND. A move here has `near(e, side, m, t, rp, mk)` beside its `pose`: the hand on show, in centimetres,
       {H, back: the way the forearm goes, hold, wall, band, mid: the middle of the picture, tall: its height, pull: 0 … 1}
     and `eyes`, the four angles the hand is seen from. `pose` is the whole figure: where the move needs feet and hips it stands
     in a small window (`whole`). The palm of a free hand faces +x, like the chest of the figure. */
  const HUP = V(0, 1, 0), HTO = V(1, 0, 0), HDOWN = V(0, -1, 0);
  /* three joints of four fingers, index to little: knuckle, middle, last */
  const SHAPES = {
    flat: { bends: [[0, 3, 2], [0, 3, 2], [0, 3, 2], [0, 4, 3]], aside: [4, 1, -2, -6], thumb: [8.6, 8.6, 1] },
    wide: { bends: [[-8, 3, 2], [-8, 3, 2], [-8, 3, 2], [-8, 4, 3]], aside: [15, 5, -7, -21], thumb: [10.2, 5.6, 0.6] },
    hook: { bends: [[-4, 98, 58], [-4, 100, 58], [-4, 100, 58], [-4, 98, 56]], aside: [2, 1, -1, -3], thumb: [8, 9, 1.4] },
    table: { bends: [[84, 5, 3], [86, 5, 3], [86, 5, 3], [84, 6, 4]], aside: [2, 1, -1, -2], thumb: [7.4, 8.2, 3.4] },
    fist: { bends: [[78, 98, 56], [80, 98, 56], [80, 98, 56], [76, 98, 56]], aside: [4, 1, -2, -6], thumb: [2.6, 9.6, 4.4], over: 1 },
    soft: { bends: [[58, 74, 36], [60, 76, 36], [62, 78, 38], [62, 80, 38]], aside: [4, 1, -2, -6], thumb: [4, 10.4, 4.2], over: 0.6 },
    loose: { bends: [[20, 34, 16], [26, 36, 18], [30, 38, 18], [32, 40, 20]], aside: [4, 1, -2, -6], thumb: [6.4, 10.4, 3] },
    bud: { bends: [[42, 36, 16], [48, 34, 14], [46, 36, 14], [36, 40, 16]], aside: [-6, -1, 5, 12], thumb: [2.6, 13.6, 6.6], over: 0.2 },
    band: { bends: [[2, 14, 10], [2, 14, 10], [2, 14, 10], [2, 15, 11]], aside: [15, 5, -7, -21], thumb: [9.8, 6.2, 2.2] },
    open: { bends: [[-4, 6, 4], [-4, 6, 4], [-4, 6, 4], [-4, 7, 5]], aside: [15, 5, -7, -21], thumb: [10, 6.6, 1] },
  };
  const mixShape = (a, b, e) => ({ bends: a.bends.map((f, i) => f.map((v, k) => lerp(v, b.bends[i][k], e))), aside: a.aside.map((v, i) => lerp(v, b.aside[i], e)), thumb: a.thumb.map((v, i) => lerp(v, b.thumb[i], e)), over: lerp(a.over || 0, b.over || 0, e) });
  /* a hand in the air: sg 1 right, −1 left; W the wrist, F the way the fingers go, P the way the palm faces */
  function airHand(sg, s, { W = V(0, 0, 0), F = HUP, P = HTO } = {}) {
    const H = { ...HAND.palmed(F, P, sg), sg, W }, at = HAND.palmAt(H, s.thumb), over = s.over || 0;
    return { ...H, fingers: HAND.BONES.map((_, i) => HAND.bent(H, i, s.bends[i], s.aside[i])), thumb: HAND.thumbTo(H, lv(HAND.longThumb(H, s.thumb), at, Math.min(1, over / 0.3)), 0.75, 0.6 * over) };
  }
  const handEyes = (iso, front, side, back) => ({ iso, front, side, back });
  const FREE_EYES = handEyes([128, 14], [90, 0], [12, 4], [270, 6]);

  /* 1 fists: slowly shut, wide open */
  const pumpNear = (e, sg, m) => ({ H: airHand(sg, mixShape(SHAPES.open, m ? SHAPES.soft : SHAPES.fist, m ? 0.7 * e : e)), back: HDOWN, mid: V(0, 7.2, 0), tall: 33 });
  /* 2 the tendons glide: straight, hook, straight, table, fist. e counts through them */
  const GLIDE = [SHAPES.flat, SHAPES.hook, SHAPES.flat, SHAPES.fist];
  function glideNear(e, sg, m) {
    const i = Math.min(3, Math.floor(e)), shape = mixShape(GLIDE[i % 4], GLIDE[(i + 1) % 4], e - i);
    return { H: airHand(sg, m ? mixShape(shape, SHAPES.soft, 0.75) : shape), back: HDOWN, mid: V(0, 7.2, 0), tall: 33 };
  }
  /* 3 the wrist draws a circle, the fingers loose. Mistake: the whole forearm goes round */
  function rollNear(e, sg, m, t) {
    /* ten seconds one way, ten the other */
    const u = t % 20, a = (u < 10 ? u : 20 - u) * 1.5, tilt = (m ? 10 : 30) * deg, way = add(mul(V(0, 0, 1), Math.cos(a)), mul(V(1, 0, 0), Math.sin(a))), F = norm(add(mul(HUP, Math.cos(tilt)), mul(way, Math.sin(tilt)))), W = m ? mul(way, 4.5) : V(0, 0, 0);
    return { H: airHand(sg, SHAPES.loose, { F, W }), back: norm(add(HDOWN, mul(way, m ? -0.3 : 0))), mid: V(0, 6, 0), tall: 37 };
  }
  /* 4 the palm flat on the wall, the body leans in: e 0 the wrist half bent, 1 bent as far as it goes without pain.
     Mistake: the heel of the hand comes off, and the fingers carry it */
  const HWALL = { N: V(-1, 0, 0), at: V(0, 0, 0) };
  function pressNear(e, sg, m) {
    const x = lerp(38, 74, e) * deg, lift = m ? 26 * deg : 0, F = norm(V(Math.sin(lift), Math.cos(lift), 0)), P = norm(V(Math.cos(lift), -Math.sin(lift), 0));
    const s = m ? { ...SHAPES.wide, bends: SHAPES.wide.bends.map(() => [-24, 0, 0]) } : { ...SHAPES.wide, bends: SHAPES.wide.bends.map(() => [0, 0, 0]) };
    return { H: airHand(sg, s, { F, P, W: V(m ? -5.6 : -1.3, 0, 0) }), back: norm(V(-Math.sin(x), -Math.cos(x), 0)), wall: HWALL, mid: V(-3, 5.4, 0), tall: 34, aside: 0.13 };
  }
  /* 5 open against a rubber band round all five fingertips. Mistake: only the thumb and one finger work */
  function spreadNear(e, sg, m) {
    const to = m ? { ...SHAPES.wide, bends: [SHAPES.wide.bends[0], [30, 30, 14], [38, 36, 16], [40, 40, 18]], aside: [14, 1, 2, 4] } : SHAPES.band, H = airHand(sg, mixShape(SHAPES.bud, to, e)), tip = (j, r) => add(lv(j[2], j[3], 0.35), mul(norm(sub(lv(j[2], j[3], 0.35), HAND.palmAt(H, [1, 13, 2.4]))), r));
    return { H, back: HDOWN, mid: V(0, 6.6, 0), tall: 32, band: [...H.fingers.map((j, i) => tip(j, HAND.THICK[i][2] + 0.12)), tip(H.thumb, 1.05)] };
  }
  /* 6 and 7 on the wall, feet on the ground: the hand on a big hold, more and more of the weight on it as the body sits back.
     Mistakes: the jug squeezed as hard as one can; the edge crimped */
  const HW = HAND.wallOf(0), JUG = HAND.holdOf(HW, { kind: "jug", u: 0, v: 140, size: 1.35, tone: "route" }), EDGE = HAND.holdOf(HW, { kind: "edge", u: 0, v: 140, like: { w: 27, d: 5, deep: 5.4, cut: 22 }, tone: "route" });
  const RAMP = [0.25, 0.4, 0.55, 0.7, 0.85, 1];
  const onHold = (h, grip, wrong) => (e, sg, m, t, rp) => {
    const k = e * RAMP[Math.min(RAMP.length - 1, rp || 0)], H = HAND.handOn(h, sg, 0, m ? wrong : grip), a = lerp(8, 34, k) * deg;
    return { H, hold: h, back: norm(V(-Math.cos(a), -Math.sin(a), 0.12 * sg)), wall: { N: HW.segs[0].N, at: HW.segs[0].at }, mid: add(lv(H.at, H.W, 0.4), mul(H.T, 0.6)), tall: 30, pull: k };
  };
  const jugNear = onHold(JUG, "jug", "clench"), edgeNear = onHold(EDGE, "open", "full");
  const WALL_EYES = handEyes([312, 26], [276, 8], [352, 10], [276, 68]);
  const PRESS_EYES = handEyes([318, 16], [276, 6], [340, 8], [276, 66]);

  /* ── the whole figure ── hands up before the chest; or a hand on each of two big holds, both feet on the ground, sitting back.
     The wall stands in front of it; rp counts the repeats, each a little lower than the last */
  const handsUp = () => stand({ L: (sh) => ({ hand: add(sh, V(26, 4, 2)), ep: V(-0.2, -1, -0.4) }), R: (sh) => ({ hand: add(sh, V(26, 4, -2)), ep: V(-0.2, -1, 0.4) }) });
  const LEAN = { x: 60, y: 136, z: 15 };
  function sitBack(e, s, m, t, rp) {
    const k = e * RAMP[Math.min(RAMP.length - 1, rp || 0)], grab = (sg) => () => ({ ankle: V(26, 8, sg * 12), kp: V(1, 0, 0.1 * sg), hand: V(LEAN.x - 6, LEAN.y, sg * LEAN.z), ep: V(-0.3, -1, 0.5 * sg) });
    return stand({ pel: V(lerp(14, -20, k), lerp(90, 70, k), 0), th: lerp(2, 28, k), headTh: lerp(2, 8, k), L: grab(-1), R: grab(1) });
  }
  const leanWall = (small) => () => [box([LEAN.x, LEAN.x + 8, 0, 200, -46, 46], "#f3e0bf", 1), ...[-1, 1].map((sg) => box([LEAN.x - (small ? 5 : 9), LEAN.x, LEAN.y - 7, LEAN.y + (small ? 0 : 3), sg * LEAN.z - 10, sg * LEAN.z + 10], ORG, 1))];
  const leanPts = () => boxPts(LEAN.x, LEAN.x + 8, 0, 200, -46, 46);
  const pressPose = (e, s) => { const P = stand({ th: 6 * e, pel: V(6 * e, 91, 0), R: () => ({ hand: V(44, 138, 14), ep: V(-0.4, -1, 0.3) }) }); return s < 0 ? mirror(P) : P; };
  const armsHot = (P) => ["L", "R"].map((k) => ({ on: k + ".arm", seg: [P[k].elbow, P[k].hand], w: 4.5, a: 0.85 }));
  const HOW_HARD = ["第 1 次：只是搭着", "第 2 次：坐低一点", "第 3 次：再低一点", "第 4 次：有点分量", "最后一次：不吃力"];
  /* a move from close by has no angles of a figure to note things at: `tell` says one thing at a time, and where to point */
  const turns = (list) => (x, { t }) => list(x)[Math.floor(t / 4) % list(x).length];
  const mean = (H, k) => mul(H.fingers.map((j) => j[k]).reduce(add), 0.25);

  Object.assign(LIB, {
    fist_open: { name: "握拳张开", pose: handsUp, near: pumpNear, eyes: FREE_EYES, order: "con", labels: { con: "慢慢握紧", hold: "握住", ecc: "张到最开" }, tempo: "2/1/2", muscles: ["前臂屈肌", "前臂伸肌"],
      cue: "两只手一起做，举到胸前。慢慢握成拳，握紧停一下；再张开，手指尽量伸直、分开。手还凉就先搓一搓、揣一会儿兜，再开始。",
      src: "依据：德国登山协会的攀岩热身里就有这一步，入门是 5 次：用力握拳，再把手指伸到最直、张到最开 [R97]",
      views: ["iso", "back"], hot: armsHot,
      tell: ({ H }, { k }) => (k === "ecc" ? ["iso", H.thumb[3], [40, -26], "拇指也要张开", LIME] : ["iso", mean(H, 2), [-62, -34], "五根手指一起握", ORG]),
      cycle: (P) => [["iso", P.R.hand, [34, -30], "五根手指一起握", ORG]],
      mistake: { view: "iso", e: 0.8, at: ({ H }) => mean(H, 3), off: [-58, -44], text: "✕ 只动指尖，没握到底" } },
    tendon_glide: { name: "勾指握拳", pose: handsUp, near: glideNear, eyes: FREE_EYES, muscles: ["指深屈肌", "指浅屈肌", "前臂伸肌"],
      phases: [["con", "勾起指尖", 1.5, 0, 1], ["ecc", "伸直", 1, 1, 2], ["con", "握成拳", 1.5, 2, 3], ["ecc", "伸直", 1, 3, 4]],
      cue: "两只手一起做，手腕保持平直。先只弯指尖那两节，像个钩子，手指根部的指节不动；伸直；再整个握成拳；伸直。慢一点，不用力，每一节都弯到、伸到。",
      src: "依据：勾指和握拳交替时，手指里两条屈指肌腱之间滑动得最多 [R98]，自己用力握拳比别人帮着弯，深层那条肌腱滑得更远，约 24 毫米对 14 毫米 [R99]（都只读到摘要，对象是手术中的手和 10 个健康人；没有研究看过它当热身有多大用）；次数是常见做法",
      views: ["iso", "side"], hot: armsHot,
      tell: ({ H }, { e }) => (e < 2 ? ["iso", mean(H, 0), [-60, -30], "指根不动", LIME] : ["iso", mean(H, 3), [-62, -20], "每一节都弯到", ORG]),
      cycle: (P) => [["iso", P.R.hand, [34, -30], "每一节都弯到", ORG]],
      mistake: { view: "iso", e: 1, at: ({ H }) => mean(H, 1), off: [-60, -36], text: "✕ 勾指的时候，整只手一起弯" } },
    wrist_roll: { name: "松手转腕", pose: handsUp, near: rollNear, eyes: FREE_EYES, muscles: ["前臂屈肌", "前臂伸肌"],
      cue: "手指放松，小臂不动，只让手腕慢慢画圈。十秒一个方向，再换过来。圈大小以不疼为准。",
      src: "依据：常见的关节活动，没有找到专门研究它的论文",
      views: ["iso", "front"], hot: armsHot,
      tell: turns(({ H }) => [["iso", H.W, [58, 16], "只转手腕", ORG], ["iso", mean(H, 2), [-60, -30], "手指放松", LIME]]),
      cycle: (P) => [["iso", P.R.hand, [34, -30], "只转手腕", ORG]],
      mistake: { view: "iso", at: ({ H }) => add(H.W, V(0, -5, 0)), off: [60, 10], text: "✕ 整条小臂跟着晃" } },
    wall_press: { name: "手掌推墙", pose: pressPose, near: pressNear, eyes: PRESS_EYES, onWall: true, perSide: ["右手", "左手"], order: "con", labels: { con: "慢慢往里靠", hold: "停住", ecc: "松开" }, tempo: "1/2/2", muscles: ["前臂屈肌", "前臂伸肌"],
      cue: "整个手掌平贴在墙上，指尖朝上，手肘伸直。身体慢慢往前靠，让手腕多弯一点，小臂内侧有一点拉紧就停；再松开。只是活动开，不久拉，不压到疼。",
      src: "依据：德国登山协会的攀岩热身里，小臂的动态拉伸入门是每侧 5 次 [R97]，这里改成推墙来做；停得短，是因为每块肌肉静态拉 60 秒以上，随后的力量会暂时下降 [R91]（只读到摘要）",
      views: ["iso", "side"], hot: (P, s) => armsHot(P).slice(s > 0 ? 1 : 0, s > 0 ? 2 : 1),
      tell: turns(({ H, back }) => [["iso", add(H.W, mul(H.F, 1)), [58, 18], "掌根贴住墙", ORG], ["iso", add(H.W, mul(back, 5)), [-46, -40], "手肘伸直", LIME]]),
      cycle: (P) => [["iso", P.R.hand, [-40, -30], "掌根贴住墙", ORG]],
      mistake: { view: "side", at: ({ H }) => H.W, off: [-50, -34], text: "✕ 掌根离开墙" } },
    finger_spread: { name: "撑开手指", pose: handsUp, near: spreadNear, eyes: FREE_EYES, order: "con", labels: { con: "撑开", hold: "撑住", ecc: "慢慢收" }, tempo: "1/2/1", muscles: ["前臂伸肌"],
      cue: "五个指尖并拢，套一根松一点的橡皮筋。五根手指一起往外撑，撑到最开停两秒，再慢慢收回来。没有橡皮筋就空手做，照样撑到最开。",
      src: "依据：攀岩者屈指的力气远大于伸指 [R100]（78 人）；用橡皮筋撑手指是攀岩圈的常见做法，没有研究测过它，也没有证明能少受伤",
      views: ["iso", "back"], hot: armsHot,
      tell: turns(({ H }) => [["iso", H.fingers[3][3], [-46, -26], "小指也要出力", ORG], ["iso", H.thumb[3], [38, -30], "拇指往外撑", LIME]]),
      cycle: (P) => [["iso", P.R.hand, [34, -30], "五根一起往外撑", ORG]],
      mistake: { view: "iso", e: 1, at: ({ H }) => H.fingers[2][2], off: [-60, -44], text: "✕ 只有拇指和食指在动" } },
    jug_sit: { name: "大点后坐", pose: sitBack, near: jugNear, eyes: WALL_EYES, onWall: true, whole: [14, 8], order: "con", labels: { con: "慢慢往后坐", hold: "停住", ecc: "慢慢站回来" }, tempo: "2/4/2", muscles: ["前臂屈肌", "背阔肌"],
      props: leanWall(false), fitPts: leanPts,
      cue: "挑墙上最大、最好抓、胸口那么高的两个点。整只手握住，手臂伸直，两脚一直踩实，踩地或者踩大的脚点；屁股慢慢往后坐，让手接一点体重，停住，再站回来。每一次比上一次坐低一点，始终不吃力。",
      src: "依据：由轻到重再上难度，是手外科医生和攀岩协会一致的建议 [R97][R102]；脚踩地、坐几次、停几秒是常见做法，没有研究比较过",
      views: ["iso", "side"], hot: armsHot, tell: ({ H }, { rp }) => ["iso", mean(H, 1), [-40, -58], HOW_HARD[Math.min(HOW_HARD.length - 1, rp)], ORG],
      cycle: (P) => [["iso", P.R.hand, [-40, -30], HOW_HARD[0], ORG]],
      mistake: { view: "iso", at: ({ H }) => mean(H, 1), off: [-40, -58], text: "✕ 捏得太死" } },
    open_edge_sit: { name: "张手挂大边", pose: sitBack, near: edgeNear, eyes: WALL_EYES, onWall: true, whole: [14, 8], order: "con", labels: { con: "慢慢往后坐", hold: "停住", ecc: "慢慢站回来" }, tempo: "2/4/2", muscles: ["指深屈肌", "指浅屈肌"],
      props: leanWall(true), fitPts: leanPts,
      cue: "换两个能放下整节手指的宽边。四根手指搭上去，微微弯着，指节不拱起来，拇指不压食指。脚还是踩实，照刚才那样一次比一次坐低一点。找不到宽边，就还用刚才的大点。",
      src: "依据：模型估算里，指节拱起来满抠时，手指根部滑车受的力比张开手大得多 [R105]；所以热身用张开手。次数和秒数是常见做法",
      views: ["iso", "side"], hot: armsHot, tell: ({ H }, { rp, t }) => (Math.floor(t / 4) % 2 ? ["iso", mean(H, 2), [-34, -56], "手指张开，指节不拱起", LIME] : ["iso", mean(H, 1), [-34, -66], HOW_HARD[Math.min(HOW_HARD.length - 1, rp)], ORG]),
      cycle: (P) => [["iso", P.R.hand, [-40, -30], "手指张开，指节不拱起", LIME]],
      mistake: { view: "iso", at: ({ H }) => mean(H, 1), off: [-40, -58], text: "✕ 满抠：指节拱起，拇指压上去" } },
  });


  /* ── off-duty poses: standing figure helper, rest antics, finish celebrations ── */
  const mapP = (P, f) => ({ pel: f(P.pel), sc: f(P.sc), head: f(P.head), L: Object.fromEntries(Object.entries(P.L).map(([k, v]) => [k, f(v)])), R: Object.fromEntries(Object.entries(P.R).map(([k, v]) => [k, f(v)])) });
  const rotY = (v, a, c) => { const dx = v.x - c.x, dz = v.z - c.z; return V(c.x + dx * Math.cos(a) + dz * Math.sin(a), v.y, c.z - dx * Math.sin(a) + dz * Math.cos(a)); };
    function stand(o = {}) {
    const pel = o.pel || V(0, 91, 0), th = (o.th || 0) * deg, lat = V(0, 0, 1);
    const sc = add(pel, mul(V(Math.sin(th), Math.cos(th), 0), D.torso));
    const side = (k, sg) => {
      const sh = add(sc, mul(lat, sg * D.shW)), ov = o[k] ? o[k](sh, sc) : {};
      const s = { ankle: V(0, 8, sg * 10), kp: V(1, 0, 0.1 * sg), hand: add(sh, V(3, -52, sg * 3)), ep: V(-1, 0, 0.3 * sg), ...ov };
      if (!ov.toe) s.toe = add(s.ankle, V(16, -6.5, 0));
      return s;
    };
    const hd = o.headTh != null ? add(sc, V(Math.sin(o.headTh * deg) * 19, Math.cos(o.headTh * deg) * 19, 0)) : null;
    let P = build({ pel, sc, lat, head: hd, L: side("L", -1), R: side("R", 1) });
    if (o.yaw) P = mapP(P, (v) => rotY(v, o.yaw, pel));
    return P;
  }
  const WATER = "#8fd8ff";
  const RESTS = [
    { bubble: "…好无聊", pose: (t) => { const th = -24 + 3 * Math.sin(t * 1.1); return stand({ pel: V(0, 10, 0), th, headTh: th + 12 * Math.sin(t * 1.3),
        L: () => ({ ankle: V(80, 6, -10), kp: V(0, 1, 0) }),
        R: () => { const a = V(52, 6, 10); return { ankle: a, toe: add(a, V(13, -5 + 6 * Math.max(0, Math.sin(t * 7)), 0)), kp: V(0, 1, 0) }; } }); } },
    { bubble: "靠墙喘口气", wall: -42, pose: (t) => stand({ pel: V(-28, 88 + 0.8 * Math.sin(t * 2), 0), th: -3, headTh: -3 + 6 * Math.max(0, Math.sin(t * 0.7)),
        L: (sh, sc) => ({ ankle: V(-33, 40, -10), toe: V(-35, 26, -10), kp: V(1, 0, 0), hand: add(sc, V(11, -20, 6)), ep: V(0.2, -1, -1) }),
        R: (sh, sc) => ({ ankle: V(-2, 8, 10), hand: add(sc, V(11, -15, -6)), ep: V(0.2, -1, 1) }) }) },
    { bubble: "走两步，抖抖腿", pose: (t) => { const ph = t * Math.PI * 1.8, s = Math.sin(ph), shake = t % 4 > 2.8 ? 3 * Math.sin(t * 45) : 0;
        return stand({ pel: V(0, 91 - 2 * Math.abs(s), 0),
          L: (sh) => ({ ankle: V(5 * Math.max(0, s) + shake, 8 + 24 * Math.max(0, s), -10), hand: add(sh, V(-14 * s, -50, -2)) }),
          R: (sh) => ({ ankle: V(5 * Math.max(0, -s) + shake, 8 + 24 * Math.max(0, -s), 10), hand: add(sh, V(14 * s, -50, 2)) }) }); } },
    { bubble: "咕咚咕咚", bottle: true, pose: (t) => { const f = ease(clamp01((Math.sin(t * 1.3) + 0.1) / 0.8));
        return stand({ th: -6 * f, headTh: -6 * f - 18 * f, R: (sh, sc) => ({ hand: lv(add(sh, V(8, -46, 6)), add(sc, V(13, 15, 2)), f), ep: V(0, -1, 1) }) }); },
      f: (t) => ease(clamp01((Math.sin(t * 1.3) + 0.1) / 0.8)) },
  ];
  const CELEBS = [
    { bubble: "耶！", pose: (t) => { const hop = 14 * Math.max(0, Math.sin(t * Math.PI * 1.6));
        return stand({ pel: V(0, 91 + hop, 0), L: (sh) => ({ ankle: V(0, 8 + hop, -10), hand: add(sh, V(4 + 3 * Math.sin(t * 9), 52, -8)), ep: V(-0.3, 0, -1) }),
          R: (sh) => ({ ankle: V(0, 8 + hop, 10), hand: add(sh, V(4 - 3 * Math.sin(t * 9), 52, 8)), ep: V(-0.3, 0, 1) }) }); } },
    { bubble: "收工！", pose: (t) => { const f = Math.abs(Math.sin(t * Math.PI * 1.2));
        return stand({ L: (sh) => ({ ankle: V(10 * f, 8 + 34 * f, -10), kp: V(1, 0.2, 0), hand: add(sh, V(16, -30, -6)), ep: V(-1, -1, 0) }),
          R: (sh) => ({ hand: add(sh, V(10, lerp(-6, 50, f), 4)), ep: V(-1, -0.5, 0.5) }) }); } },
    { bubble: "谢谢观看~", pose: (t) => { const u = t % 3.2, yaw = u < 1.2 ? Math.PI * 2 * ease(u / 1.2) : 0, th = u >= 1.2 && u < 2.6 ? 55 * Math.sin(Math.PI * (u - 1.2) / 1.4) : 0;
        return stand({ yaw, th, R: (sh, sc) => (th > 1 ? { hand: add(sc, V(14, -34, -4)), ep: V(-0.5, -1, 1) } : {}) }); } },
  ];
  const SCENE_VB = [-120, -204, 240, 274], REST_VB = [-130, -300, 340, 372]; /* rest: the figure stands below the words in the upper left and left of the next-up window */
  const bubbleW = (text, k = 1) => (textW(tr(text), 15, "hand") + 18) * k;
  function bubble(pt, text, k = 1) {
    const w = bubbleW(text, k);
    return `<g><rect x="${f1(pt[0] - w / 2)}" y="${f1(pt[1] - 13 * k)}" width="${f1(w)}" height="${f1(22 * k)}" rx="${f1(11 * k)}" fill="${"#fff3e0"}" stroke="${INK}" stroke-width="${f1(1.6 * k)}"/>
      <text x="${f1(pt[0])}" y="${f1(pt[1] + 3.5 * k)}" text-anchor="middle" font-size="${f1(15 * k)}" font-weight="700" fill="${INK}" class="hand">${tr(text)}</text></g>`;
  }
  let spoke = { key: "", at: null };
  function sceneSvg(kind, t, which, fit) {
    const vb = kind === "rest" ? REST_VB : SCENE_VB, act = (kind === "rest" ? RESTS : CELEBS)[which], P = act.pose(t), pr = ISO.p;
    let svg = groundSvg(ISO, vb, [act.wall ?? -54, 100, -50, 50]);
    if (act.wall != null) { const c = (y, z) => pr(V(act.wall, y, z));
      svg += `<polygon points="${pts2([c(0, -50), c(0, 50), c(178, 50), c(178, -50)])}" fill="${LAV}" fill-opacity=".45" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`; }
    svg += critters(vb);
    svg += shadowSvg(ISO, P);
    svg += paint(ISO, bodyOf(P));
    if (act.bottle) { const h = P.R.hand, f = act.f(t); svg += cap(pr(add(h, V(0, -5, 0))), pr(add(h, V(lerp(1, -8, f), lerp(14, 9, f), 0))), 6, WATER); }
    if (kind === "done") for (let i = 0; i < 24; i++) {
      const x = vb[0] + ((i * 53) % vb[2]), y = -200 + ((t * (34 + (i % 5) * 6) + i * 37) % 214), c = [ORG, LAV, PINK, INK][i % 4];
      svg += `<rect x="${f1(x)}" y="${f1(y)}" width="3.4" height="6" fill="${c}" transform="rotate(${f1((t * 160 + i * 40) % 360)} ${f1(x + 1.7)} ${f1(y + 3)})"/>`;
    }
    const hd = pr(P.head);
    /* it speaks beside its head, as large as elsewhere though it is drawn smaller in a rest: on the nearest spot that is
       free of the page's words and windows, found once and kept; with no such spot it says nothing */
    const k = vb[3] / SCENE_VB[3], w = bubbleW(act.bubble, k), h = 24 * k, head = [hd[0] - 12, hd[1] - 12, hd[0] + 12, hd[1] + 12];
    const key = [kind, which, LANG, w.toFixed(), ...fit.area.map(Math.round), ...fit.ko.flat().map((v) => Math.round(v / 4))].join();
    if (spoke.key !== key) spoke = { key, at: freeAt(fit, w, h, [[hd[0] + 20 + w / 2, hd[1] + 4], [hd[0] + 20 + w / 2, hd[1] - 26 * k], [hd[0], hd[1] - 34 * k], [hd[0] - 20 - w / 2, hd[1] + 4], [hd[0] - 20 - w / 2, hd[1] - 26 * k]], [head]) };
    const speaks = spoke.at && t > 0.1 && (kind === "done" || Math.sin(t * 0.9) > -0.4);
    if (speaks) svg += bubble(spoke.at, act.bubble, k);
    svg += critWord(fit, [...(speaks ? [[spoke.at[0] - w / 2, spoke.at[1] - h / 2, spoke.at[0] + w / 2, spoke.at[1] + h / 2]] : [])], ISO, P);
    return svg;
  }

  /* ── little troublemakers: one critter at a time, behind the figure, at most two heads tall ── */
  const GOLD = "#ffcf33", BUNNY = "#d4d6df", CREAM = "#fff3e0", SILVER = "#dfe3ee", BROWN = "#6b4f3a", SLOTH = "#c9a27e";
  const CRITS = [
    { k: "dog", mode: "run", dur: 4.5, cheer: "汪！" }, { k: "cat", mode: "run", dur: 5, cheer: "喵~" }, { k: "penguin", mode: "run", dur: 8, cheer: "加油！" },
    { k: "parrot", mode: "fly", dur: 4, cheer: "再来一个！" }, { k: "sloth", mode: "run", dur: 14, cheer: "慢…慢…来…" }, { k: "kid", mode: "stay", dur: 4.5, cheer: "哈啊——！！" },
    { k: "duel", mode: "stay", dur: 6, cheer: "稳住！" },
  ];
  const legs4 = (ph, xs, y0) => xs.map((x, i) => `<line x1="${x}" y1="${y0}" x2="${f1(x + 3 * Math.sin(ph + i * 1.7))}" y2="0"/>`).join("");
  const DRAW = {
    dog: (ph) => `${legs4(ph, [-8, -3, 4, 9], -7)}<path d="M-12 -13 Q-18 ${f1(-19 + 3 * Math.sin(ph * 1.5))} -17 -23" fill="none"/><ellipse cx="0" cy="-11" rx="12" ry="6"/><circle cx="13" cy="-17" r="5.5"/><ellipse cx="10.5" cy="-20" rx="2" ry="3.6" fill="${INK}"/><circle cx="15.5" cy="-18" r="0.9" fill="${INK}" stroke="none"/><circle cx="18.6" cy="-16" r="1.3" fill="${INK}" stroke="none"/>`,
    cat: (ph) => `${legs4(ph, [-7, -2, 4, 8], -6)}<path d="M-11 -11 C-17 -16 -12 ${f1(-26 + 2 * Math.sin(ph))} -16 -30" fill="none"/><ellipse cx="0" cy="-10" rx="11" ry="5.5"/><circle cx="12" cy="-16" r="5"/><polygon points="8.5,-19 9.5,-25 12,-20.5"/><polygon points="13,-21 16,-25 16,-19"/><circle cx="14.5" cy="-17" r="0.9" fill="${INK}" stroke="none"/><line x1="16" y1="-15" x2="21" y2="-16"/><line x1="16" y1="-14" x2="21" y2="-13"/>`,
    penguin: (ph) => `<g transform="rotate(${f1(8 * Math.sin(ph * 0.6))})"><ellipse cx="-3" cy="-1" rx="3" ry="1.5" fill="${ORG}"/><ellipse cx="3" cy="-1" rx="3" ry="1.5" fill="${ORG}"/><ellipse cx="0" cy="-13" rx="7.5" ry="12" fill="${INK}"/><ellipse cx="0" cy="-11" rx="4.8" ry="8.5" fill="${CREAM}"/><circle cx="-2.2" cy="-19" r="1.5" fill="${CREAM}" stroke="none"/><circle cx="2.2" cy="-19" r="1.5" fill="${CREAM}" stroke="none"/><polygon points="-1.6,-17 1.6,-17 0,-14" fill="${ORG}"/><line x1="-7" y1="-15" x2="-11" y2="${f1(-9 + 2 * Math.sin(ph))}"/><line x1="7" y1="-15" x2="11" y2="${f1(-9 - 2 * Math.sin(ph))}"/></g>`,
    parrot: (ph) => `<polygon points="-6,1 -16,5 -15,0" fill="${LAV}"/><ellipse cx="0" cy="0" rx="7" ry="4" fill="${LIME}" transform="rotate(-10)"/><circle cx="7" cy="-3" r="3.6" fill="${PINK}"/><polygon points="10,-4 13,-2.5 10,-1" fill="${ORG}"/><circle cx="7.8" cy="-4" r="0.7" fill="${INK}" stroke="none"/><polygon points="-3,-1 4,-1 ${f1(0)},${f1(-2 - 8 * Math.sin(ph * 1.5))}" fill="${LIME}"/>`,
    sloth: (ph) => toonSloth(),
    kid: (ph) => { const f = 1 + 0.06 * Math.sin(ph * 2.2), zap = Math.sin(ph * 0.9) > 0.55;
      return `<g transform="scale(${f1(f)})"><path d="M0 -50 L4 -41 L9 -46 L9 -36 L14 -38 L11 -26 L15 -22 L10 -14 L13 -2 L-13 -2 L-10 -14 L-15 -22 L-11 -26 L-14 -38 L-9 -36 L-9 -46 L-4 -41 Z" fill="${GOLD}" opacity=".45" stroke="none"/></g>
        ${zap ? `<path d="M-13 -40 l3 5 l-3 1 l4 6" fill="none" stroke="${GOLD}" stroke-width="1.4"/><path d="M12 -34 l-3 4 l3 1 l-4 5" fill="none" stroke="${GOLD}" stroke-width="1.4"/>` : ""}
        <path d="M-4 -15 L-8.5 -1 L-3.5 -1 L0 -11 L3.5 -1 L8.5 -1 L4 -15 Z" fill="${LAV}"/><rect x="-9.5" y="-2" width="5" height="2.4" rx="1" fill="${INK}"/><rect x="4.5" y="-2" width="5" height="2.4" rx="1" fill="${INK}"/>
        <path d="M-6.5 -26 L6.5 -26 L5 -15 L-5 -15 Z" fill="${LAV}"/><path d="M-2.5 -26 L0 -21.5 L2.5 -26" fill="${INK}" stroke-width="1"/><rect x="-5.5" y="-16.5" width="11" height="2.6" rx="1" fill="${LIME}"/>
        <path d="M-6.5 -25 Q-10.5 -21 -9 -17" fill="none" stroke="#ffd9c2" stroke-width="3.4"/><path d="M6.5 -25 Q10.5 -21 9 -17" fill="none" stroke="#ffd9c2" stroke-width="3.4"/>
        <path d="M-6.5 -25 Q-10.5 -21 -9 -17 M6.5 -25 Q10.5 -21 9 -17" fill="none" stroke-width="0.8"/><circle cx="-9" cy="-16" r="2" fill="#ffd9c2"/><circle cx="9" cy="-16" r="2" fill="#ffd9c2"/>
        <path d="M-10.6 -18.2 L-7.4 -18.2 M7.4 -18.2 L10.6 -18.2" stroke-width="1.6"/>
        <polygon points="-4.6,-30 -11,-35 -5.6,-35.5 -9.5,-42 -3.4,-38.5 -2,-46.5 1,-39.5 5.5,-45 5,-38 10.5,-39.5 6.5,-34.5 11,-32 5,-30.5" fill="${GOLD}"/>
        <circle cx="0" cy="-29.5" r="4.4" fill="#ffd9c2"/><path d="M-3 -31.6 L-0.8 -30.6 M3 -31.6 L0.8 -30.6" stroke-width="1"/><circle cx="-1.6" cy="-29.4" r="0.6" fill="${INK}" stroke="none"/><circle cx="1.6" cy="-29.4" r="0.6" fill="${INK}" stroke="none"/><path d="M-1.2 -27.2 L1.2 -27.2" stroke-width="0.9"/>`; },
    duel: (ph) => { const punch = Math.max(0, Math.sin(ph * 0.5)); return `<path d="M-4 -30 L-10 -10 L-2 -12 Z" fill="${PINK}"/><line x1="-2" y1="-12" x2="-3" y2="0" stroke-width="2.4"/><line x1="2" y1="-12" x2="3" y2="0" stroke-width="2.4"/><rect x="-5" y="-30" width="10" height="18" rx="3" fill="${SILVER}"/><line x1="-5" y1="-19" x2="5" y2="-19" stroke="${PINK}" stroke-width="2"/><line x1="4" y1="-26" x2="${f1(10 + 8 * punch)}" y2="-26" stroke-width="2.4"/><circle cx="0" cy="-34" r="4.6" fill="${SILVER}"/><circle cx="1.8" cy="-34.5" r="0.9" fill="${INK}" stroke="none"/>
      <g transform="translate(${f1(30 + 4 * punch)} 0) scale(1 ${f1(1 - 0.08 * punch)})"><path d="M-10 0 C-14 -10 -9 -24 0 -24 C9 -26 13 -12 10 0 Z" fill="${LAV}"/><circle cx="-3" cy="-15" r="1.6" fill="${INK}" stroke="none"/><circle cx="3" cy="-15" r="1.6" fill="${INK}" stroke="none"/><path d="M-4 -9 L-2 -7 L0 -9 L2 -7 L4 -9" fill="none"/></g>`; },
  };
  DRAW.duo = (ph) => `<g transform="translate(-12 0)">${toonFox(ph)}</g><g transform="translate(16 0)">${toonBunny(ph)}</g>`;
  CRITS.push({ k: "duo", mode: "run", dur: 5, cheer: "追不上我！" });
  /* Zootopia-genre toons: upright, dressed, big eyes; our own designs (not Judy, Nick or Flash) */
  function toonBunny(ph) {
    const b = Math.abs(Math.sin(ph * 0.45)), y = -7 * b, arm = Math.sin(ph * 0.9);
    return `<g transform="translate(0 ${f1(y)})" stroke-width="1.2">
      <path d="M-2.5 -9 L-3.5 -1.5 M2.5 -9 L3.5 -1.5" stroke="${BUNNY}" stroke-width="2.8"/><path d="M-2.5 -9 L-3.5 -1.5 M2.5 -9 L3.5 -1.5" stroke-width="0.6"/>
      <ellipse cx="-3.2" cy="-0.8" rx="2.8" ry="1.3" fill="${CREAM}"/><ellipse cx="4.2" cy="-0.8" rx="2.8" ry="1.3" fill="${CREAM}"/>
      <path d="M-4.6 -12.5 L4.6 -12.5 L5.2 -7.2 L0.8 -7.2 L0 -9.2 L-0.8 -7.2 L-5.2 -7.2 Z" fill="${LAV}"/>
      <path d="M-4 -18 Q-7.5 -15.5 -6.8 -12.5" fill="none" stroke="${PINK}" stroke-width="2.6"/><circle cx="-6.8" cy="-12.2" r="1.4" fill="${BUNNY}"/>
      <rect x="-4.6" y="-21" width="9.2" height="9" rx="3" fill="${PINK}"/><line x1="0" y1="-21" x2="0" y2="-12.5" stroke-width="0.8"/><path d="M-4.4 -16 L4.4 -16" stroke="${LIME}" stroke-width="1.6"/>
      <path d="M4 -18.5 Q7.5 -19 ${f1(7.2)} ${f1(-23 - 3 * arm)}" fill="none" stroke="${PINK}" stroke-width="2.6"/><circle cx="7.2" cy="${f1(-23.6 - 3 * arm)}" r="1.7" fill="${BUNNY}"/>
      <ellipse cx="-2.2" cy="-37" rx="2" ry="6.4" fill="${BUNNY}" transform="rotate(-10 -2.2 -37)"/><ellipse cx="-2.2" cy="-37" rx="0.8" ry="4.6" fill="${PINK}" stroke="none" transform="rotate(-10 -2.2 -37)"/>
      <ellipse cx="2.8" cy="-36.5" rx="2" ry="6.4" fill="${BUNNY}" transform="rotate(${f1(12 + 16 * b)} 2.8 -31)"/><ellipse cx="2.8" cy="-36.5" rx="0.8" ry="4.6" fill="${PINK}" stroke="none" transform="rotate(${f1(12 + 16 * b)} 2.8 -31)"/>
      <circle cx="0.5" cy="-26" r="6.6" fill="${BUNNY}"/><ellipse cx="3.6" cy="-24.4" rx="3.4" ry="2.6" fill="#fff" stroke="none"/>
      <ellipse cx="1.2" cy="-27.4" rx="1.5" ry="2" fill="#fff" stroke-width="0.6"/><ellipse cx="4.6" cy="-27.4" rx="1.5" ry="2" fill="#fff" stroke-width="0.6"/>
      <circle cx="1.6" cy="-27.2" r="1.05" fill="${INK}" stroke="none"/><circle cx="5" cy="-27.2" r="1.05" fill="${INK}" stroke="none"/><circle cx="1.9" cy="-27.7" r="0.4" fill="#fff" stroke="none"/><circle cx="5.3" cy="-27.7" r="0.4" fill="#fff" stroke="none"/>
      <ellipse cx="6.6" cy="-25" rx="0.9" ry="0.7" fill="${PINK}" stroke="none"/><path d="M4.4 -23.4 Q5.6 -22 6.8 -23.4" fill="${PINK}" stroke-width="0.7"/><circle cx="-1.8" cy="-24.6" r="1" fill="${PINK}" stroke="none" opacity=".7"/></g>`;
  }
  function toonFox(ph) {
    const s = Math.sin(ph * 0.8), bob = Math.abs(s) * 0.8;
    return `<g transform="translate(0 ${f1(-bob)})" stroke-width="1.2">
      <path d="M-4.5 -11 C-15 -14 -17 -3 -10 -1.5 C-6.5 -0.8 -5.5 -6 -4.5 -8.5 Z" fill="${ORG}"/><path d="M-10 -1.5 C-13.5 -2.5 -14.5 -5.5 -13.5 -7.5 L-10.5 -4.5 Z" fill="${CREAM}" stroke-width="0.9"/>
      <path d="M-1.6 -10 L${f1(-1.6 + 3 * s)} -1.5 M1.6 -10 L${f1(1.6 - 3 * s)} -1.5" stroke="${LEG}" stroke-width="3"/>
      <ellipse cx="${f1(-1.2 + 3 * s)}" cy="-0.9" rx="2.6" ry="1.2" fill="${INK}"/><ellipse cx="${f1(2.4 - 3 * s)}" cy="-0.9" rx="2.6" ry="1.2" fill="${INK}"/>
      <ellipse cx="-4" cy="-21" rx="3.2" ry="2.2" fill="${LAV}"/>
      <path d="M-5.2 -21.5 L5.2 -21.5 L5.8 -10 L-5.8 -10 Z" fill="${LAV}"/><path d="M-2.6 -14 L2.6 -14" stroke-width="0.8"/><line x1="0.8" y1="-21" x2="0.8" y2="-17.5" stroke="${CREAM}" stroke-width="0.8"/>
      <path d="M-4.4 -19.5 Q-7 -15 ${f1(-5.5 - 2 * s)} -11.5" fill="none" stroke="${LAV}" stroke-width="2.6"/><circle cx="${f1(-5.5 - 2 * s)}" cy="-11.2" r="1.4" fill="${ORG}"/>
      <path d="M4.4 -19.5 Q8.5 -18 8.6 -20.5" fill="none" stroke="${LAV}" stroke-width="2.6"/><circle cx="8.8" cy="-21" r="1.6" fill="${ORG}"/><path d="M8.8 -22.2 L8.8 -24.6" stroke="${ORG}" stroke-width="1.4"/>
      <polygon points="-2.8,-30.5 -3.8,-37.5 0.4,-31.6" fill="${ORG}"/><polygon points="-2.4,-31.4 -3,-35.6 -0.6,-32" fill="${INK}" stroke="none"/><polygon points="1.6,-31.8 3.8,-37.8 4.6,-30.8" fill="${ORG}"/>
      <circle cx="0.6" cy="-26.6" r="5.7" fill="${ORG}"/><path d="M3.8 -27.6 L11 -25.2 L4 -23 Z" fill="${CREAM}"/><path d="M-0.4 -24 Q2 -21.8 4.4 -23.4" fill="${CREAM}" stroke="none"/>
      <circle cx="11" cy="-25.2" r="1" fill="${INK}" stroke="none"/>
      <path d="M-4.6 -29.6 Q0.6 -32.6 6 -29.8" fill="none" stroke="${LIME}" stroke-width="2"/>
      <ellipse cx="3.8" cy="-27.8" rx="1.2" ry="1.3" fill="#fff" stroke-width="0.5"/><circle cx="4.2" cy="-27.7" r="0.75" fill="${INK}" stroke="none"/><path d="M2.5 -28.4 L5.2 -28.6" stroke-width="1"/><path d="M2.4 -29.8 L5.4 -30.4" stroke-width="0.9"/>
      <path d="M5.6 -23.6 Q7.8 -22.6 9.6 -24" fill="none" stroke-width="0.9"/></g>`;
  }
  function toonSloth() {
    const t = stir * 0.6, w = (30 + 55 * (0.5 + 0.5 * Math.sin(stir * 0.7))) * deg, hx = 5 + 9 * Math.cos(w), hy = -19 - 9 * Math.sin(w);
    return `<g stroke-width="1.2">
      <path d="M-2.6 -8 L${f1(-3 + 1.5 * Math.sin(t))} -0.8 M2.6 -8 L${f1(3 - 1.5 * Math.sin(t))} -0.8" stroke="${SLOTH}" stroke-width="3.2"/><path d="M-2.6 -8 L${f1(-3 + 1.5 * Math.sin(t))} -0.8 M2.6 -8 L${f1(3 - 1.5 * Math.sin(t))} -0.8" stroke-width="0.6"/>
      <path d="M-5 -19 Q-9.5 -14 -8.4 -8.5" fill="none" stroke="${SLOTH}" stroke-width="2.8"/><path d="M-8.4 -8.5 l-1 1.8 M-8.4 -8.5 l0 2 M-8.4 -8.5 l1 1.8" stroke="${CREAM}" stroke-width="0.8"/>
      <ellipse cx="0" cy="-15" rx="7" ry="8.4" fill="${SLOTH}"/><ellipse cx="0.8" cy="-14" rx="3.6" ry="5.6" fill="${CREAM}" stroke="none"/>
      <path d="M-6.6 -20 Q-7.8 -12 -5.6 -7.6 L-1.8 -7.6 L-1.4 -21.6 Z" fill="${ORG}"/><path d="M6.6 -20 Q7.8 -12 5.6 -7.6 L3 -7.6 L2.8 -21.6 Z" fill="${ORG}"/>
      <path d="M5 -19 L${f1(hx)} ${f1(hy)}" stroke="${SLOTH}" stroke-width="2.8"/><path d="M5 -19 L${f1(hx)} ${f1(hy)}" stroke="${ORG}" stroke-width="2.8" stroke-dasharray="0 0 4 20"/>
      ${[-35, 0, 35].map((d) => `<path d="M${f1(hx)} ${f1(hy)} l${f1(3 * Math.cos(w + d * deg))} ${f1(-3 * Math.sin(w + d * deg))}" stroke="${CREAM}" stroke-width="0.9"/>`).join("")}
      <circle cx="1" cy="-27" r="6.6" fill="${SLOTH}"/><ellipse cx="2.2" cy="-26.4" rx="5.2" ry="4.4" fill="${CREAM}"/>
      <ellipse cx="0.2" cy="-27.6" rx="2" ry="1.2" fill="${BROWN}" stroke="none" opacity=".75" transform="rotate(-12 0.2 -27.6)"/><ellipse cx="4.6" cy="-27.6" rx="2" ry="1.2" fill="${BROWN}" stroke="none" opacity=".75" transform="rotate(12 4.6 -27.6)"/>
      <path d="M-0.8 -27.4 Q0.2 -28.6 1.2 -27.4 M3.6 -27.4 Q4.6 -28.6 5.6 -27.4" fill="none" stroke-width="0.9"/>
      <ellipse cx="2.4" cy="-25.6" rx="1.1" ry="0.8" fill="${INK}" stroke="none"/>
      <path d="M-0.6 -24.2 Q2.4 -19.8 5.6 -24.2 Z" fill="${PINK}" stroke-width="0.8"/><rect x="0.1" y="-24.2" width="4.8" height="0.9" fill="#fff" stroke="none"/></g>`;
  }
  /* stir: the clock of all that moves by itself (they, a breath, a cue taking turns), which stands still while a session is paused */
  let critOn = !REDUCED, crit = null, nextCrit = 4, critFront = "", critSay = null, stir = 0;
  try { const c = localStorage.getItem("aa-critters"); if (c) critOn = c === "1"; } catch (_) {}
  /* perch: on push-up and plank days the cat or dog may hop onto the back and sit there looking innocent */
  function critters(vb, perch) {
    critFront = ""; critSay = null;
    /* nobody vanishes: switching off or leaving the push-up only fast-forwards the critter to its exit walk */
    const hurry = (at) => { if ((stir - crit.t0) / crit.dur < at) crit.t0 = stir - at * crit.dur; };
    const EXIT = { stay: 0.8, perch: 0.7 };
    if (!critOn && crit && EXIT[crit.mode]) hurry(EXIT[crit.mode]);
    if (critOn && !crit && stir >= nextCrit) {
      if (perch && Math.random() < 0.6) { const cat = Math.random() < 0.5; crit = { k: cat ? "cat" : "dog", mode: "perch", dur: 7, cheer: cat ? "喵~？" : "汪？", t0: stir, dir: 1 }; }
      else crit = { ...CRITS[Math.floor(Math.random() * CRITS.length)], t0: stir, dir: Math.random() < 0.5 ? 1 : -1 };
    }
    if (crit && crit.mode === "perch") { if (perch) crit.last = perch; else { perch = crit.last; hurry(0.7); } }
    if (!crit) return "";
    const u = (stir - crit.t0) / crit.dur;
    if (u >= 1 || u < 0) { crit = null; nextCrit = stir + 8 + Math.random() * 12; return ""; }
    const L = vb[0], R = vb[0] + vb[2], top = vb[1], ph = stir * 12;
    let x, y, dir = crit.dir, op = 1;
    let tilt = 0;
    if (crit.mode === "perch") {
      /* run in from the left edge, hop up, sit, hop down, run out of the right edge */
      const a = [L - 30, 0], a2 = [perch[0] - 55, 0], b = [perch[0] + 50, 0], c = [R + 40, 0];
      let from, to, k, arc = 0, face = -1, moving = true;
      if (u < 0.08) { from = a; to = a2; k = u / 0.08; face = 1; }
      else if (u < 0.18) { from = a2; to = perch; k = ease((u - 0.08) / 0.1); arc = 1; face = 1; }
      else if (u < 0.7) { from = perch; to = perch; k = 0; moving = false; }
      else if (u < 0.8) { from = perch; to = b; k = ease((u - 0.7) / 0.1); arc = 1; face = 1; }
      else { from = b; to = c; k = (u - 0.8) / 0.2; face = 1; }
      x = lerp(from[0], to[0], k); y = lerp(from[1], to[1], k) - 26 * arc * Math.sin(Math.PI * k);
      if (!moving) tilt = 9 * Math.sin(stir * 2.2);
      const up = moving, off = moving;
      const g = `<g transform="translate(${f1(x)} ${f1(y + 2)}) scale(${face} 1) rotate(${f1(tilt)} 12 -16)" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="${crit.k === "cat" ? LAV : ORG}">${DRAW[crit.k](up || off ? ph : 0)}</g>`;
      if (u > 0.3 && !crit.sang) { crit.sang = true; play(crit.k, 0.4); }
      critFront = g; if (u > 0.22 && u < 0.7) critSay = [[x - 16, y - 34]];
      return "";
    }
    /* where it is at a moment of its visit; the ones that stay walk in from the nearest edge, do their bit and walk back out */
    const right = crit.k === "kid", E = right ? R + 30 : L - 50, S = right ? R - 26 : L + 26;
    const way = (v) => (crit.mode === "stay" ? [v < 0.2 ? lerp(E, S, ease(v / 0.2)) : v > 0.8 ? lerp(S, E, ease((v - 0.8) / 0.2)) : S, 0]
      : [dir > 0 ? lerp(L - 30, R + 30, v) : lerp(R + 30, L - 30, v), crit.mode === "fly" ? top + vb[3] * 0.26 + 6 * Math.sin(v * 12) : 0]);
    [x, y] = way(u);
    if (crit.mode === "stay") dir = u < 0.2 ? (right ? -1 : 1) : u > 0.8 ? (right ? 1 : -1) : right ? -1 : 1;
    let s = (crit.mode === "fly" ? "" : `<ellipse cx="${f1(x)}" cy="${f1(y + 0.5)}" rx="13" ry="3.5" fill="${INK}" opacity=".12"/>`)
      + `<g opacity="${op.toFixed(2)}" transform="translate(${f1(x)} ${f1(y)}) scale(${dir} 1)" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="${crit.k === "cat" ? LAV : ORG}">${DRAW[crit.k](ph)}</g>`;
    if (u > 0.3 && !crit.sang) { crit.sang = true; const snd = { dog: "dog", cat: "cat", penguin: "penguin", kid: "charge", sloth: "pop", duel: "pop", duo: "pop" }[crit.k]; if (crit.k === "parrot") chirp(); else if (snd) play(snd, 0.35); }
    /* its word goes along above it (under the one that flies): now and for the next second and a half, null once it is over */
    if (u > 0.3 && u < 0.7) critSay = [0, 0.75, 1.5].map((sec) => { const v = u + sec / crit.dur; if (v > 0.7) return null; const [a, b] = way(v); return [a, crit.mode === "fly" ? b + 14 : b - 46]; });
    return s;
  }

  /* the troublemaker's word, once everything else has its place: wholly inside the picture, clear of all other words and of the
     figure, or not at all. It starts only where it will stay free for a while, keeps its place beside the animal, and once something comes in
     its way it is over for this visit */
  function critWord(fit, more, cam, P) {
    const say = critSay, c = crit; critSay = null;
    if (!say || !c || c.hush) return "";
    const text = tr(c.cheer), w = textW(text, 14, "hand") + 10, h = 19, a = fit.area, limbs = bodyOf(P).flatMap((x) => x.caps.map(([p, q, r]) => [cam.p(p), cam.p(q), r]));
    const off = (v, r) => Math.max(0, Math.abs(v) - r), bare = ([x, y]) => !limbs.some(([p, q, r]) => [0, 0.25, 0.5, 0.75, 1].some((k) => Math.hypot(off(lerp(p[0], q[0], k) - x, w / 2), off(lerp(p[1], q[1], k) - y, h / 2)) < r + 1));
    const free = clearIn(fit, w, h, more), clear = (at) => free(at) && bare(at);
    const put = (at, off) => [Math.max(a[0] + w / 2 + 4, Math.min(a[0] + a[2] - w / 2 - 4, at[0] + off[0])), at[1] + off[1]];
    if (!c.off) c.off = [[0, 0], [0, -14], [w / 2 + 22, 16], [-w / 2 - 22, 16], [0, -28]].find((off) => say.every((at) => !at || clear(put(at, off))));
    if (!c.off) return "";
    const at = put(say[0] || say.find(Boolean) || [0, 0], c.off);
    if (!clear(at)) { c.hush = true; return ""; }
    return `<text x="${f1(at[0])}" y="${f1(at[1] + 4)}" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}" class="hand">${text}</text>`;
  }

  /* ── the session: the dose (sets, reps, tempo) comes from strength/strength.toml, load week 1, filled in by build.py ── */
  const SESSION = JSON.parse(document.getElementById("follow-session").textContent);
  const LIGHT = SESSION.light;                               /* a warm-up, a stretch or a single move: nothing about protein */
  const MOVE = (k, label, d, e0, e1) => ({ k, label, zh: label, d, e0, e1 });
  const TEMPO = /^\d+(\.\d+)?\/\d+(\.\d+)?\/\d+(\.\d+)?$/;
  /* tempo "e/i/c" = eccentric / isometric / concentric seconds (Doyle ch.11); the library says which comes first */
  function phasesFor(L, tempo) {
    if (L.phases) return L.phases.map((p) => MOVE(...p));
    const t = tempo === "slow" ? "2/1/2" : TEMPO.test(tempo || "") ? tempo : L.tempo || "2/0/2";
    const [ecc, hold, con] = t.split("/").map(Number), lb = L.labels;
    const seq = L.order === "con" ? [MOVE("con", lb.con, con, 0, 1), MOVE("hold", lb.hold, hold, 1, 1), MOVE("ecc", lb.ecc, ecc, 1, 0)]
      : [MOVE("ecc", lb.ecc, ecc, 0, 1), MOVE("hold", lb.hold, hold, 1, 1), MOVE("con", lb.con, con, 1, 0)];
    return seq.filter((p) => p.d > 0);
  }
  /* ?move=<id>, or a data-train-move element on the site's move pages, swaps the session for one move from the library
     (6 reps, or a 20 s hold), so any page can show any move; screenshots of new moves use it too */
  /* what a session item's fallback stands in for (build.py NEEDS): "没有 X 就换成 …", "No X? …", "Ohne X: …" */
  const NEED = { dumbbell: ["哑铃", "dumbbell", "Kurzhanteln"], hangboard: ["指力板", "fingerboard", "Griffbrett"], bar: ["单杠", "bar", "Klimmzugstange"],
    barbell: ["杠铃", "barbell", "Langhantel"], cable: ["绳索器械", "cable machine", "Kabelzug"], rack: ["深蹲架", "squat rack", "Kniebeugenständer"],
    bench: ["卧推凳", "bench", "Hantelbank"], dip: ["双杠", "dip bars", "Barren"], roman: ["罗马椅", "back-extension bench", "Hyperextension-Bank"],
    abwheel: ["健腹轮", "ab wheel", "Bauchroller"] };
  const MOVE_HOST = document.querySelector("[data-train-move]");    /* a move page on the site names its move */
  const PREVIEW = (() => {
    const id = new URLSearchParams(location.search).get("move") || (MOVE_HOST && MOVE_HOST.dataset.trainMove);
    return id && Object.prototype.hasOwnProperty.call(LIB, id) ? id : null;
  })();
  const ITEMS = !PREVIEW ? SESSION.items
    : [LIB[PREVIEW].labels || LIB[PREVIEW].phases ? { ex: PREVIEW, sets: 1, reps: 6 } : { ex: PREVIEW, sets: 1, hold: 20 }];
  /* what the figure wears and stands on: a session's own (strength.toml), never a single move's */
  const WEAR = PREVIEW ? null : SESSION.outfit || null;
  const bodyOf = (P, hot, act) => figureParts(P, hot, act, WEAR), groundSvg = (cam, vb, mat) => floorSvg(cam, vb, mat, WEAR);
  const EX = ITEMS.map((it) => {
    const L = LIB[it.ex], ex = { ...L, id: it.ex, it, sets: it.sets, rest: 10, mistakes: L.mistakes || (L.mistake ? [L.mistake] : []) };
    if (it.hold) { ex.hold = it.hold; ex.phases = null; }
    else { ex.phases = phasesFor(L, it.tempo); ex.reps = it.reps * (L.repsMul || 1); }
    return ex;
  });
  /* every word on an exercise in the current language: names, labels, the dose line, the cue and what is said */
  function localize() {
    EX.forEach((ex) => {
      const L = LIB[ex.id], it = ex.it, n = it.reps, h = it.hold;
      ex.name = tr(L.name); ex.muscles = L.muscles.map(tr); ex.src = tr(L.src);
      if (MOVE_HOST) { const h = $(".top h1"); if (h) h.textContent = ex.name; }   /* the move page's title */
      ex.perSide = L.perSide && L.perSide.map(tr); ex.altLab = L.altLab && L.altLab.map(tr); ex.dirs = L.dirs && L.dirs.map(tr);
      if (ex.phases) ex.phases.forEach((p) => (p.label = tr(p.zh)));
      let add = "";
      if (h) {
        ex.amount = pick(`${h} 秒` + (L.perSide ? " · 每侧" : ""), `${h} s` + (L.perSide ? " · each side" : ""), `${h} s` + (L.perSide ? " · pro Seite" : ""));
        ex.sayAmt = pick(h + "秒", `${h} seconds`, `${h} Sekunden`);
        if (L.perSide) add = pick(`每组左右各 ${h} 秒。`, ` Each set: ${h} s per side.`, ` Jeder Satz: ${h} s pro Seite.`);
      } else {
        ex.amount = pick(`${n} 次` + (L.perSide ? " · 每侧" : L.repsMul ? " · 每侧交替" : L.alt ? " · 交替" : ""),
          (n === 1 ? "1 rep" : `${n} reps`) + (L.perSide ? " · each side" : L.repsMul ? " · each side, alternating" : L.alt ? " · alternating" : ""),
          (n === 1 ? "1 Wdh." : `${n} Wdh.`) + (L.perSide ? " · pro Seite" : L.repsMul ? " · pro Seite, im Wechsel" : L.alt ? " · im Wechsel" : ""));
        const each = L.perSide || L.repsMul;
        ex.sayAmt = pick((each ? "每侧" : "") + n + "次", each ? `${n} per side` : n === 1 ? "1 rep" : `${n} reps`,
          each ? `${n} pro Seite` : n === 1 ? "1 Wiederholung" : `${n} Wiederholungen`);
        if (L.perSide) add = pick(`每组每${L.unit || "侧"} ${n} 次。`, ` Each set: ${n} per ${tr(L.unit || "侧")}.`, ` Jeder Satz: ${n} pro ${tr(L.unit || "侧")}.`);
        else if (L.repsMul) add = pick(`左右交替，每组每侧 ${n} 次。`, ` Alternate sides, ${n} per side each set.`, ` Seiten im Wechsel, ${n} pro Seite und Satz.`);
        else if (L.alt) add = pick(`左右交替，每组 ${n} 次合计。`, ` Alternate sides, ${n} in total each set.`, ` Seiten im Wechsel, ${n} insgesamt pro Satz.`);
      }
      if (it.fallback) {
        const nd = NEED[it.need || "dumbbell"];
        add += pick(`没有${nd[0]}就换成${it.fallback}。`, ` No ${nd[1]}? Do ${tr(it.fallback)} instead.`, ` Ohne ${nd[2]}: stattdessen ${tr(it.fallback)}.`);
      }
      ex.cue = tr(L.cue) + add;
    });
  }
  localize();

  /* ── drawing (the camera, the parts and the painter are in scene.js) ── */
  const f1 = (n) => n.toFixed(1);
  const pts2 = (a) => a.map((q) => f1(q[0]) + "," + f1(q[1])).join(" ");
  function cap(a, b, w, fill, op = 1) {
    const c = `x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke-linecap="round"`;
    return `<g opacity="${op.toFixed(2)}"><line ${c} stroke="${INK}" stroke-width="${w + 3.2}"/><line ${c} stroke="${fill}" stroke-width="${w}"/></g>`;
  }
  const dotSvg = (c, r, fill, op) => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.4" opacity="${op.toFixed(2)}"/>`;
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  /* the muscle map in the stage corner (src/muscles.json): front and back, the move's main muscle in orange and the
     helpers paler. Its glow follows the same effort as the highlights on the figure (--act). Each path draws the
     left half; the mirrored copy draws the right. */
  function regionsOf(names) {
    const main = new Set(MUSCLES.names[names[0]] || []), also = new Set();
    names.slice(1).forEach((n) => (MUSCLES.names[n] || []).forEach((r) => main.has(r) || also.add(r)));
    return { main, also };
  }
  function muscleMapSvg({ main, also }) {
    const both = (d, cls) => `<path d="${d}" class="${cls}"/><path d="${d}" class="${cls}" transform="matrix(-1 0 0 1 100 0)"/>`;
    const side = (k, dx) => `<g transform="translate(${dx} 0)">` + both(MUSCLES.outline, "mm-edge") + both(MUSCLES.outline, "mm-body")
      + `<circle class="mm-head" cx="${MUSCLES.head[0]}" cy="${MUSCLES.head[1]}" r="${MUSCLES.head[2]}"/>`
      + MUSCLES.regions.filter((r) => r[k]).map((r) => both(r[k], "mm-r" + (main.has(r.id) ? " main" : also.has(r.id) ? " also" : ""))).join("")
      + "</g>";
    return side("front", 0) + side("back", 110);
  }
  let mapFor = "";
  /* everything of a move at one moment, as parts: the kit, the figure, what its hands hold; then the picture of it */
  function partsOf(ex, P, side, rp, hot = [], act = 0) {
    const body = bodyOf(P, hot, act), bare = (x) => !(WEAR && x.palm);   /* mittens bend by themselves */
    return { body, all: [...(ex.props ? ex.props(P, side, rp) : []), ...body, ...(ex.fore ? ex.fore(P, side, rp).filter(bare) : []).map((x) => ({ ...x, z: x.z + 5 }))] };
  }
  const bodySvg = (ex, cam, P, side, rp, hot, act) => { const { body, all } = partsOf(ex, P, side, rp, hot, act); return paint(cam, all, joints(cam, P, body)); };
  const THICK = WEAR === "snow" ? BULK : { shank: 8.5, thigh: 11.5, hips: 10, trunk: 17, upper: 6.5 };
  const SEGS = (P) => [["Ls", P.L.ankle, P.L.knee, THICK.shank], ["Lt", P.L.knee, P.L.hip, THICK.thigh], ["Rs", P.R.ankle, P.R.knee, THICK.shank], ["Rt", P.R.knee, P.R.hip, THICK.thigh],
    ["T", P.pel, P.sc, THICK.trunk], ["H", P.L.hip, P.R.hip, THICK.hips], ["La", P.L.sh, P.L.elbow, THICK.upper], ["Ra", P.R.sh, P.R.elbow, THICK.upper]];
  function ghost(cam, P, W) {
    const pr = cam.p, a = SEGS(P), b = SEGS(W), out = [];
    b.forEach((s, i) => {
      if (len(sub(s[1], a[i][1])) + len(sub(s[2], a[i][2])) < 2.5) return;
      const p = pr(s[1]), q = pr(s[2]), c = `x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke-linecap="round"`;
      out.push(`<line ${c} stroke="${PINK}" stroke-width="${s[3]}" opacity=".85"/><line ${c} stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 3"/>`);
    });
    return out.join("");
  }
  /* the HTML text laid over the stage: phase, set line, rep count, countdown, direction, what comes next, the hint to drag, the
     names of the angles and, in full screen, the row of buttons for them */
  const OVER = ["#phase", "#rep", "#count", "#secs", "#dir", "#hint", "#eyes", "#l0", "#l1"];
  /* and what sits above the drawing: the muscle map in the corner, the small windows, the full screen button */
  const OVER_ART = ["#mmap", "#whole", "#pip", "#fs"];
  /* where those and the views sit on screen; read at the top of draw(), before it writes, so it costs no layout */
  function overRects() {
    const boxes = [...OVER.map((q) => $(q)).filter((o) => o && o.textContent.trim()), ...OVER_ART.map((q) => $(q)).filter(Boolean)]
      .map((o) => o.getBoundingClientRect()).filter((b) => b.width && b.height);
    const views = [0, 1].map((vi) => $("#v" + vi)?.getBoundingClientRect()), m = $("#mmap")?.getBoundingClientRect(), v = views[0];
    return { views, boxes, map: m && m.width && v ? { w: m.right - v.left + 4, h: v.bottom - m.top + 4 } : { w: 0, h: 0 } };
  }
  /* the drawing stands at the bottom of its panel, where the muscle map and the full screen button are. A picture too wide to
     stand between them (a lying figure on a phone) moves up into the empty space above, and shrinks a little if it must. */
  function settle({ vb, low }, r, map) {
    if (!r || !r.width || !r.height) return vb;
    const [x, y, w, h] = vb, s0 = Math.min(r.width / w, r.height / h);
    const s = Math.max(0.86 * s0, Math.min(s0, Math.max((r.width / 2 - map.w) / low, (r.height - map.h) / h))), W = r.width / s;
    const lift = Math.min(r.height / s - h, map.h / s * clamp01((low * s - r.width / 2 + map.w) / 24 + 1));
    return [x - (W - w) / 2, y, W, h + Math.max(0, lift)];
  }
  /* those boxes in a view's own units (the drawing is fitted with xMidYMax meet), with a little margin, and the part of the
     view that is on screen: wider or taller than the fitted box, so a long callout may use the whole panel */
  function keepOut(over, vi, vb) {
    const r = over.views[vi];
    if (!r || !r.width || !r.height) return { ko: [], area: vb };
    const s = Math.min(r.width / vb[2], r.height / vb[3]), ox = r.left + (r.width - vb[2] * s) / 2, oy = r.bottom - vb[3] * s, m = 3;
    const ux = (x) => vb[0] + (x - ox) / s, uy = (y) => vb[1] + (y - oy) / s;
    return { ko: over.boxes.map((b) => [ux(b.left) - m, uy(b.top) - m, ux(b.right) + m, uy(b.bottom) + m]),
      area: [ux(r.left), uy(r.top), r.width / s, r.height / s] };
  }
  /* a callout's label is a w × h pill centred on (tx, ty), kept inside the area a on screen. If it lands on the stage's HTML text or the muscle map (on a phone the set line and
     the big numbers take the top of a short stage), it steps just past a box: below, right, left or above, or two such steps
     in a row; the nearest clear spot wins. A pill wider than the area keeps its left end in view. */
  function clearSpot(a, w, tx, ty, ko, h = 15, soft = []) {
    const cx = (x) => Math.max(Math.min(x, a[0] + a[2] - w / 2 - 3), a[0] + w / 2 + 3), cy = (y) => Math.max(Math.min(y, a[1] + a[3] - h / 2 - 14.5), a[1] + h / 2 + 3.5);
    const all = [...ko, ...soft], hits = (bs) => ([x, y]) => bs.some((b) => x + w / 2 > b[0] && x - w / 2 < b[2] && y + h / 2 > b[1] && y - h / 2 < b[3]);
    if (!hits(all)([tx, ty])) return [tx, ty];
    const steps = ([x, y]) => all.flatMap((b) => [[x, cy(b[3] + h / 2 + 0.1)], [cx(b[2] + w / 2 + 0.1), y], [cx(b[0] - w / 2 - 0.1), y], [x, cy(b[1] - h / 2 - 0.1)]]);
    const near = (ps, hit) => ps.filter((p) => !hit(p)).sort((a, b) => Math.hypot(a[0] - tx, a[1] - ty) - Math.hypot(b[0] - tx, b[1] - ty))[0];
    const one = steps([tx, ty]), ps = [[tx, ty], ...one, ...one.flatMap(steps)];
    /* clear of everything if it can be; else the soft boxes (the figure's head) give way, never the text */
    return near(ps, hits(all)) || near(ps, hits(ko)) || [tx, ty];
  }
  /* a callout's text on one line, or on two when one line would need a font under 7 to fit the room it has (a long German
     cue on a phone). It breaks where the two lines come out most even, after a comma if one is near the middle. The font
     is then the largest that fits, up to 8.6, so the pill is never wider than the panel. */
  function noteLines(text, room) {
    const fit = (ls) => Math.min(8.6, (8.6 * room) / Math.max(...ls.map((l) => textW(l, 8.6))));
    if (fit([text]) >= 7) return { ls: [text], fs: fit([text]) };
    const cs = [...text], cjk = (c) => /[\u2e80-\uffff]/.test(c);
    let at = cs.map((c, i) => i).filter((i) => i > 1 && i < cs.length - 1 && /[ ,，、]/.test(cs[i - 1]));
    if (!at.length) at = cs.map((c, i) => i).filter((i) => i > 1 && i < cs.length - 1 && cjk(cs[i - 1]) && cjk(cs[i]));
    if (!at.length) return { ls: [text], fs: fit([text]) };
    const split = (i) => [cs.slice(0, i).join("").trimEnd(), cs.slice(i).join("").trimStart()];
    const cost = (i) => { const ls = split(i); return Math.max(...ls.map((l) => textW(l, 8.6))) * (/[,，、]$/.test(ls[0]) ? 0.9 : 1); };
    const ls = split(at.reduce((b, i) => (cost(i) < cost(b) ? i : b)));
    return { ls, fs: fit(ls) };
  }
  /* a callout's pill: its text on one or two lines and its size */
  function pillOf(text, area) {
    text = tr(text);
    const { ls, fs } = noteLines(text, area[2] - 18), lh = fs * 1.15;
    return { text, ls, fs, lh, w: Math.max(...ls.map((l) => textW(l, fs))) + 12, h: 15 + lh * (ls.length - 1) };
  }
  /* at an angle the callout was written for, the pill sits at its own offset from the point it names */
  function writtenSpot(tip, off, { w, h }, fit) {
    const a = fit.area;
    return clearSpot(a, w, Math.max(Math.min(tip[0] + off[0], a[0] + a[2] - w / 2 - 3), a[0] + w / 2 + 3),
      Math.max(Math.min(tip[1] + off[1], a[1] + a[3] - h / 2 - 14.5), a[1] + h / 2 + 3.5), fit.ko, h, fit.soft);
  }
  const onWords = (fit, [x, y], { w, h }) => fit.ko.some((b) => x + w / 2 > b[0] && x - w / 2 < b[2] && y + h / 2 > b[1] && y - h / 2 < b[3]);
  /* at any other angle that offset means nothing, so the pill looks for a place of its own: the clear spot nearest to the
     point it names (`tips`: where that point goes during the rep) that keeps off the stage's text and off the figure all
     through the rep (`bones`: [a, b, radius] on screen). It stays there while the arrow follows the point. Null: no room. */
  function freeSpot(tips, { w, h }, fit, bones) {
    const a = fit.area, hw = w / 2, hh = h / 2, x0 = a[0] + hw + 3, x1 = a[0] + a[2] - hw - 3, y0 = a[1] + hh + 3.5, y1 = a[1] + a[3] - hh - 14.5;
    const c = [0, 1].map((i) => tips.reduce((s, t) => s + t[i], 0) / tips.length), out = (v, r) => Math.max(0, Math.abs(v) - r);
    let best = null, cost = Infinity;
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) {
      const x = lerp(x0, x1, i / 14), y = lerp(y0, y1, j / 14), far = Math.hypot(out(c[0] - x, hw), out(c[1] - y, hh));
      if (far >= cost || far > 110 || fit.ko.some((b) => x + hw > b[0] && x - hw < b[2] && y + hh > b[1] && y - hh < b[3])) continue;
      if (bones.some(([p, q, r]) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6) || 1;
        for (let k = 0; k <= n; k++) if (Math.hypot(out(lerp(p[0], q[0], k / n) - x, hw), out(lerp(p[1], q[1], k / n) - y, hh)) < r + 3) return true;
        return false; })) continue;
      best = [x, y]; cost = far;
    }
    return x1 < x0 || y1 < y0 ? null : best;
  }
  /* is a w × h box centred on a point inside the picture and clear of the page's words, and of more boxes; and the first of
     some points where it is */
  const clearIn = (fit, w, h, more = []) => ([x, y]) => { const a = fit.area; return x - w / 2 >= a[0] + 3 && x + w / 2 <= a[0] + a[2] - 3 && y - h / 2 >= a[1] + 3 && y + h / 2 <= a[1] + a[3] - 3
    && ![...fit.ko, ...more].some((b) => x + w / 2 > b[0] && x - w / 2 < b[2] && y + h / 2 > b[1] && y - h / 2 < b[3]); };
  const freeAt = (fit, w, h, tries, more) => { const ok = clearIn(fit, w, h, more), a = fit.area, into = ([x, y]) => [Math.max(a[0] + w / 2 + 4, Math.min(a[0] + a[2] - w / 2 - 4, x)), Math.max(a[1] + h / 2 + 4, Math.min(a[1] + a[3] - h / 2 - 4, y))];
    return [...tries, ...tries.map(into)].find(ok) || null; };
  function note(tip, [tx, ty], { text, ls, fs, lh, w, h }, fill, dashed) {
    const dx = tip[0] - tx, dy = tip[1] - ty, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    const t0 = [tx + ux * 9, ty + uy * 9], tp = [tip[0] - ux * 2, tip[1] - uy * 2], bx = tp[0] - ux * 6, by = tp[1] - uy * 6;
    const lines = ls.length === 1 ? text : ls.map((t, i) => `<tspan x="${f1(tx)}" y="${f1(ty + (i - 0.5) * lh + fs * 0.395)}">${t}</tspan>`).join("");
    return `<line x1="${f1(t0[0])}" y1="${f1(t0[1])}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" ${dashed ? 'stroke-dasharray="3 2.5"' : ""}/>
      <polygon points="${f1(tp[0])},${f1(tp[1])} ${f1(bx - uy * 3.6)},${f1(by + ux * 3.6)} ${f1(bx + uy * 3.6)},${f1(by - ux * 3.6)}" fill="${INK}"/>
      <rect class="pill" x="${f1(tx - w / 2)}" y="${f1(ty - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="7.5" fill="${fill}" stroke="${INK}" stroke-width="1.4"/>
      <text x="${f1(tx)}" y="${f1(ty + fs * 0.395)}" text-anchor="middle" font-size="${f1(fs)}" font-weight="800" fill="${INK}">${lines}</text>`;
  }
  /* ── timeline: prep → work → rest … ── */
  const cycleOf = (ex) => ex.phases ? ex.phases.reduce((s, p) => s + p.d, 0) : 0;
  const SEG = [];
  EX.forEach((ex, i) => {
    for (let k = 1; k <= ex.sets; k++) {
      const sides = ex.perSide ? [1, -1] : [1];
      sides.forEach((s, j) => {
        SEG.push({ type: "prep", ex: i, set: k, side: s, sw: j > 0, dur: j > 0 ? 6 : 5 });
        SEG.push({ type: "work", ex: i, set: k, side: s, dur: ex.hold || ex.reps * cycleOf(ex) });
      });
      const last = i === EX.length - 1 && k === ex.sets;
      if (!last) SEG.push({ type: "rest", ex: i, set: k, next: k < ex.sets ? i : i + 1, dur: ex.rest });
    }
  });
  const TOTAL = SEG.reduce((s, g) => s + g.dur, 0);
  /* how long it takes with the rests of the plan (a pause covers them; the page itself leaves 10 s), in minutes: at least what
     the plan gives the session. One number where the two do not differ */
  const FULL = PREVIEW ? 0 : Math.max(SESSION.minutes * 60 || 0, SEG.reduce((s, g) => s + (g.type === "rest" ? ITEMS[g.ex].rest || g.dur : g.dur), 0));
  const lengthTxt = () => { const go = lenTxt(TOTAL), all = lenTxt(FULL); return !FULL || lenTxt(Math.max(TOTAL, FULL)) === go ? pick(`约 ${go}`, `~${go}`, `~${go}`)
    : pick(`跟着走约 ${go}，休息够约 ${all}`, `follow along ~${go}, with full rests ~${all}`, `Mitmachen ~${go}, mit vollen Pausen ~${all}`); };
  /* a rough length for a preview line: to the nearest 5 s under a minute (a one-move page is often shorter), whole minutes after */
  function lenTxt(sec) {
    const s = Math.max(5, Math.round(sec / 5) * 5), m = Math.round(sec / 60);
    return s < 60 ? pick(`${s} 秒`, `${s} s`, `${s} s`) : pick(`${m} 分钟`, `${m} min`, `${m} min`);
  }

  function repState(ex, T, sideFixed) {
    const cyc = cycleOf(ex), rep = Math.min(ex.reps - 1, Math.floor(T / cyc));
    let lt = T - rep * cyc, pi = 0;
    while (pi < ex.phases.length - 1 && lt >= ex.phases[pi].d) { lt -= ex.phases[pi].d; pi++; }
    const ph = ex.phases[pi], fr = Math.min(1, lt / ph.d);
    return { rep, pi, ph, e: ph.e0 === ph.e1 ? ph.e0 : lerp(ph.e0, ph.e1, ease(fr)), left: ph.d - lt, side: ex.alt ? (rep % 2 ? -1 : 1) : sideFixed };
  }

  /* ── state ── */
  const KEY = PREVIEW ? "follow-move-preview" : SESSION.key;
  let idx = 0, T = 0, started = false, playing = false, mistake = -1, sound = true, done = false, last = performance.now(), clock = 0, celeb = 0, doneAt = 0;
  /* a host page's technique lesson can hold the preview on one phase (-1: let it loop) */
  let heldPhase = -1, sentPhase, sentMist;
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.day === new Date().toDateString() && s.idx < SEG.length) idx = s.idx; } catch (_) {}
  const LEFT_AT = idx;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ day: new Date().toDateString(), idx })); } catch (_) {} };

  /* sound effects: CC0 clips from Freesound (ids in the reference list). A standalone page carries them as base64 mp3, so it
     works inside an artifact frame; the shared runtime fetches the files that sit beside it, cached across sessions. */
  const SFX_SRC = {
    tick: { url: "sfx/tick-4e8edbb7ae.mp3" },
    go: { url: "sfx/go-9330e97bac.mp3" },
    win: { url: "sfx/win-44630ccc27.mp3" },
    dog: { url: "sfx/dog-5cbb9d28ae.mp3" },
    cat: { url: "sfx/cat-989a24e97b.mp3" },
    penguin: { url: "sfx/penguin-2b42c1e1a6.mp3" },
    charge: { url: "sfx/charge-47b6837829.mp3" },
    drink: { url: "sfx/drink-be02337539.mp3" },
    pop: { url: "sfx/pop-027e40d7b3.mp3" }
  };
  const SFX = {};
  function loadSfx() {
    for (const [k, s] of Object.entries(SFX_SRC)) {
      const bytes = s.url ? fetch(new URL(s.url, RUNTIME_URL)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        : Promise.resolve().then(() => { const bin = atob(s.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; });
      bytes.then((b) => ac.decodeAudioData(b)).then((buf) => (SFX[k] = buf)).catch(() => {});
    }
  }
  function play(k, v = 0.6, rate = 1) {
    if (!sound || !ac || !SFX[k] || audioHeld) return false;
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = SFX[k]; src.playbackRate.value = rate; g.gain.value = v;
    src.connect(g).connect(ac.destination); src.start(); return true;
  }
  function chirp() { if (!sound || !ac || audioHeld) return; [0, 0.12].forEach((d) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d;
    o.type = "sine"; o.frequency.setValueAtTime(2400, t); o.frequency.exponentialRampToValueAtTime(3600, t + 0.07); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.1); }); }
  /* sound: beeps from WebAudio, words from speechSynthesis; both need the first tap */
  let ac = null;
  /* a pause holds the sound as well as the picture: the audio clock is suspended, so a line that is being said stops
     mid-word and carries on from there on ▶; a line asked for during the pause (skip, redo, the list) waits for ▶,
     and nothing new sounds until then */
  let audioHeld = false, heldLine = null, ttsLine = null;
  const paused = () => started && !playing && !done;
  function syncAudio() {
    const hold = paused();
    if (hold === audioHeld && (!ac || (ac.state === "running") === !hold)) return;
    audioHeld = hold;
    try { if (ac) (hold ? ac.suspend() : ac.resume()).catch(() => {}); } catch (_) {}
    if (hold) {
      /* the device voice cannot be frozen reliably (Android Chrome ignores pause()): stop it and say the line again on ▶ */
      try { if (TTS && ttsLine && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); heldLine = heldLine || ttsLine; } } catch (_) {}
    } else if (heldLine) { const line = heldLine; heldLine = null; say(line); }
  }
  function beep(f, d = 0.09, v = 0.18) {
    if (!sound || !ac || audioHeld) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = "triangle";
    g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d + 0.02);
  }
  /* voice: the browser default is often a thin, sharp compact voice, so pick the best Mandarin
     voice on the device (premium/enhanced/neural first, then the known natural ones) and speak a
     little slower, lower and quieter */
  const TTS = "speechSynthesis" in window;
  let voice = null, utter = null, ttsUnlocked = false;
  function pickVoice() {
    if (!TTS) return;
    const mine = speechSynthesis.getVoices().filter((v) => (LANG === "en" ? /^en([-_]|$)/i.test(v.lang) : LANG === "de" ? /^de([-_]|$)/i.test(v.lang)
      : /^zh([-_](CN|Hans))?$/i.test(v.lang) || /^cmn/i.test(v.lang)));
    const score = (v) => (/premium|enhanced|neural|natural|高音质|优化/i.test(v.name) ? 8 : 0)
      + (/xiaoxiao|xiaoyi|yunxi|yunyang|tingting|婷婷|meijia|lili|莉莉|yu-?shu|瑜|google|samantha|daniel|serena|aria|jenny/i.test(v.name) ? 4 : 0)
      + (/compact|eloquence|grandpa|grandma|rocko|shelley|sandy|flo|reed|eddy/i.test(v.name) ? -6 : 0)
      + (v.localService ? 1 : 0);
    voice = mine.sort((a, b) => score(b) - score(a))[0] || null;
  }
  if (TTS) { pickVoice(); speechSynthesis.addEventListener?.("voiceschanged", pickVoice); }
  function speakNow(text) {
    ttsLine = text;
    utter = new SpeechSynthesisUtterance(text);           /* kept in a variable: Android Chrome drops collected utterances */
    utter.lang = pick("zh-CN", "en-US", "de-DE"); if (voice) utter.voice = voice;
    utter.rate = 0.95; utter.pitch = 0.9; utter.volume = 0.8;
    speechSynthesis.speak(utter);
  }
  /* phones only let a page speak after it has spoken inside a tap, so the play button says something empty first */
  function unlockTts() {
    if (!TTS || ttsUnlocked) return;
    ttsUnlocked = true;
    try { if (!voice) pickVoice(); const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (_) {}
  }
  /* recorded voice (the owner's cloned voice, rendered by scripts/gen_voice.py): every phrase is a clip in one
     sprite per language, a line is played as its comma-separated phrases back to back; the device voice is only
     the fallback. A host page may serve the sprites elsewhere by setting window.FOLLOW_VOICE before this runs. */
  const VOICE = window.FOLLOW_VOICE || "voice/";
  const VOXES = {}, VOX_FILES = {};
  let voxSrc = [], sayId = 0;
  window.followFallbacks = [];                              /* lines the sprite could not say, for checking */
  /* a sprite is some 3 MB, and most who open a page only look: it is fetched when it is about to be used, from the
     finger going down on ▶ (no audio context needed yet) */
  function fetchVox(lang) {
    /* revalidated on every load: the offset table and the audio must come from the same recording */
    VOX_FILES[lang] = VOX_FILES[lang] || Promise.all([fetch(`${VOICE}cues-${lang}.json`, { cache: "no-cache" }).then((r) => r.json()), fetch(`${VOICE}cues-${lang}.mp3`, { cache: "no-cache" }).then((r) => r.arrayBuffer())])
      .catch((e) => { delete VOX_FILES[lang]; throw e; });
    return VOX_FILES[lang];
  }
  function loadVox(lang) {
    if (VOXES[lang]) return VOXES[lang].ready;
    const v = (VOXES[lang] = {});
    v.ready = (async () => {
      try { const [m, a] = await fetchVox(lang); v.buf = await new Promise((ok, no) => ac.decodeAudioData(a.slice(0), ok, no)); v.map = m; }
      catch (_) { delete VOXES[lang]; }
    })();
    return v.ready;
  }
  /* cutting in on a line that is still playing: a quick fade instead of a hard stop */
  function voxStop() {
    const now = ac ? ac.currentTime : 0;
    voxSrc.forEach(({ src, g }) => { try {
      if (audioHeld) { g.disconnect(); src.stop(); }        /* the audio clock stands still: a fade would only play after ▶ */
      else { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 0.08); src.stop(now + 0.09); }
    } catch (_) {} });
    voxSrc = [];
  }
  function voxSay(text) {
    const { map: VOX, buf: voxBuf } = VOXES[LANG] || {};
    if (!VOX || !voxBuf || !ac) return false;
    const bits = text.split(/[，。,.]/).map((b) => b.trim()).filter(Boolean);
    if (!bits.length || bits.some((b) => !VOX[b])) return false;
    voxStop(); try { if (TTS && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (_) {}
    let t = ac.currentTime + 0.03;
    for (const b of bits) {
      /* the clips already fade in and out; play a little of the silence on both sides as well, because
         mp3 decoders shift the audio by up to ~50 ms and an exact window would clip the last syllable */
      const [off, dur] = VOX[b], src = ac.createBufferSource(), g = ac.createGain(), pre = Math.min(0.06, off), win = dur + pre + 0.2;
      src.buffer = voxBuf; src.connect(g).connect(ac.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.95, t + 0.02);
      g.gain.setValueAtTime(0.95, t + win - 0.05); g.gain.linearRampToValueAtTime(0, t + win);
      src.start(t, off - pre, win);
      voxSrc.push({ src, g }); t += dur + pre + 0.1;
    }
    return true;
  }
  /* a line that comes while the sprite is on its way waits this long for it, unless a newer line has replaced it: a
     saved or cached sprite is there in time, a slow one is not waited for. The device voice says that line, and the
     recorded one takes over with a later line, never inside one */
  const VOX_WAIT = 700;
  function say(text) {
    if (!sound) return;
    if (paused()) { ++sayId; voxStop(); try { if (TTS) speechSynthesis.cancel(); } catch (_) {} heldLine = text; return; }
    const id = ++sayId, v = VOXES[LANG];
    if (v && !v.buf) { Promise.race([v.ready, new Promise((ok) => setTimeout(ok, VOX_WAIT))]).then(() => { if (id === sayId && sound) { if (paused()) heldLine = text; else speak(text); } }); return; }
    speak(text);
  }
  function speak(text) {
    if (voxSay(text)) return;
    window.followFallbacks.push(text);
    if (!TTS) return;
    try {
      speechSynthesis.resume();                            /* iOS sometimes leaves the queue paused after the screen locks */
      /* cancel() followed at once by speak() is silently dropped on iOS Safari and some Android
         builds: only cancel when something is still talking, and wait a beat before the new line */
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(() => { if (paused()) heldLine = text; else speakNow(text); }, 80); }
      else speakNow(text);
    } catch (_) {}
  }
  let lock = null;
  async function wake() { try { if ("wakeLock" in navigator && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => (lock = null)); } } catch (_) {} }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (ac && ac.state !== "running" && !audioHeld) ac.resume().catch(() => {}); if (playing) wake(); } });

  function enter() {
    /* moving to another part during a pause: the line that was waiting or frozen belongs to the part just left */
    if (paused()) { heldLine = null; voxStop(); try { if (TTS) speechSynthesis.cancel(); } catch (_) {} }
    save(); renderList();
    const g = SEG[idx], ex = EX[g.ex];
    if (g.type === "prep") {
      const c = latin() ? ", " : "，", sideTxt = ex.perSide ? c + ex.perSide[g.side > 0 ? 0 : 1] : "";
      say(g.sw ? tr("换边") + sideTxt : pick(`${ex.name}，第${g.set}组${sideTxt}，${ex.sayAmt}`, `${ex.name}, Set ${g.set}${sideTxt}, ${ex.sayAmt}`,
        `${ex.name}, Satz ${g.set}${sideTxt}, ${ex.sayAmt}`));
    } else if (g.type === "work") { if (!play("go", 0.7)) beep(880, 0.22); }
    else if (g.type === "rest") { play("pop", 0.35); if (RESTS[(idx * 5 + 3) % RESTS.length].bottle) setTimeout(() => play("drink", 0.5), 1400); } if (g.type === "rest") say(pick(`休息${g.dur}秒` + (g.next !== g.ex ? `，下一个，${EX[g.next].name}` : ""),
      `Rest ${g.dur} seconds` + (g.next !== g.ex ? `, Next up, ${EX[g.next].name}` : ""),
      `Pause ${g.dur} Sekunden` + (g.next !== g.ex ? `, Als Nächstes, ${EX[g.next].name}` : "")));
  }
  /* a host page (gen-web's browser-local training log) hears each set that ran to its end ("follow-set", once both
     sides of a per-side set are done) and the end of the session ("follow-done"); skipped parts are not announced,
     a move page's preview never is */
  function setDone(i) {
    const g = SEG[i], nx = SEG[i + 1];
    if (PREVIEW || g.type !== "work" || (nx && nx.type === "prep" && nx.ex === g.ex && nx.set === g.set && nx.sw)) return;
    window.dispatchEvent(new CustomEvent("follow-set", { detail: { session: SESSION.id, ex: EX[g.ex].id, set: g.set, sets: EX[g.ex].sets } }));
  }
  function go(n) {
    if (n >= SEG.length && !done && !PREVIEW) window.dispatchEvent(new CustomEvent("follow-done", { detail: { session: SESSION.id } }));
    if (n >= SEG.length) { done = true; playing = false; heldLine = null; syncAudio(); celeb = Math.floor(Math.random() * CELEBS.length); doneAt = clock; play("win", 0.7); say(LIGHT ? pick("全部完成", "All done", "Alles geschafft") : pick("全部完成。三小时内补点蛋白。", "All done. Protein within three hours.", "Alles geschafft. Protein innerhalb von drei Stunden.")); try { localStorage.removeItem(KEY); } catch (_) {} renderList(); return; }
    done = false; idx = Math.max(0, n); T = 0; syncAudio(); enter();   /* from the finish screen this is a pause again */
  }

  /* ── the eyes: one camera per picture ──
     Each picture opens at the angle its move was written for and turns freely from there; it keeps the angle it is given
     through the sets, the rests and the change of sides, and a new exercise opens at its own angle again. One picture is
     shown; 分框 puts a second one beside it where the window is wide enough. */
  const NARROW = matchMedia("(max-width: 760px), (max-width: 950px) and (max-height: 500px)");   /* a phone, upright or on its side */
  NARROW.addEventListener?.("change", () => paintFs());
  const eyes = [0, 1].map((vi) => ({ vi, ex: null, side: 1, yaw: 0, pitch: 0, at: null, go: null, moved: -1, back: null }));
  let split = false, active = 0, grab = null, looked = false, turned = false;
  try { split = localStorage.getItem("training-split") === "1"; turned = localStorage.getItem("training-turned") === "1"; } catch (_) {}
  /* ?look=yaw,pitch opens the first picture at that angle (for screenshots and tests) */
  const LOOK = (([y, p]) => (!p || !isFinite(y) || !isFinite(p) ? {} : { yaw: turn(+y), pitch: Math.min(PITCH_MAX, Math.max(0, +p)) }))((new URLSearchParams(location.search).get("look") || "").split(","));
  const twoUp = () => split && !NARROW.matches;
  const sideFor = (ex, side) => (ex.perSide ? side : 1);
  const anglesOf = (ex, s) => { ex.angles = ex.angles || {}; return ex.angles[s] || (ex.angles[s] = presetsOf(ex, s)); };
  const angleAt = (ex, s, eye) => anglesOf(ex, s).find((q) => apart(q, eye) < 9) || null;
  const named = (ex, s, to) => ({ ...to, id: (angleAt(ex, s, to) || {}).id });
  /* where a picture opens: the first at the move's own angle (or the one that shows the mistake on show), the second at the
     move's other one, or from the side when it was written for one angle only */
  function homeOf(ex, vi, s) {
    const mk = vi === 0 && mistakeOf(ex) >= 0 ? ex.mistakes[mistakeOf(ex)] : null, key = mk ? mk.view : ex.views[vi];
    return key ? angleOf(ex, key, s) : anglesOf(ex, s).find((q) => q.id === "side");
  }
  /* the second picture opens on something else than the first one shows: its own angle, else the move's first, else a preset */
  function besides(ex, s) {
    const one = eyes[0].go ? eyes[0].go.to : eyes[0];
    return [homeOf(ex, 1, s), angleOf(ex, ex.views[0], s), ...anglesOf(ex, s)].find((q) => apart(q, one) >= 20);
  }
  /* eye.back: the angle a mistake turned the picture away from, to return to when the mistakes are put away */
  const backFrom = (ex, eye, s) => (eye.vi === 0 && mistakeOf(ex) >= 0 ? named(ex, s, angleOf(ex, ex.views[0], s)) : null);
  function place(eye, ex, s) {
    if (eye.ex !== ex.id) { const { yaw, pitch } = eye.vi ? besides(ex, s) : homeOf(ex, 0, s); Object.assign(eye, { yaw, pitch }, eye.vi ? {} : LOOK, { ex: ex.id, side: s, go: null, back: backFrom(ex, eye, s) }); eye.at = (angleAt(ex, s, eye) || {}).id || null; }
    else if (eye.side !== s) {
      /* the other side is the mirror image: a preset stays that preset, a free angle turns with the move's own */
      const by = turn(homeOf(ex, eye.vi, s).yaw - homeOf(ex, eye.vi, eye.side).yaw), q = eye.at && anglesOf(ex, s).find((a) => a.id === eye.at);
      if (eye.go) { Object.assign(eye, eye.go.to); eye.go = null; }
      if (q) Object.assign(eye, { yaw: q.yaw, pitch: q.pitch }); else eye.yaw = turn(eye.yaw + by);
      if (eye.back) eye.back = anglesOf(ex, s).find((a) => a.id === eye.back.id) || { ...eye.back, yaw: turn(eye.back.yaw + by) };
      eye.side = s;
    }
  }
  /* turn to an angle, the short way round; at once when the visitor asked for less motion */
  function lookFrom(eye, to, dur = 0.45) {
    eye.at = to.id || null; eye.moved = clock; eye.back = null;
    if (REDUCED) { eye.yaw = turn(to.yaw); eye.pitch = to.pitch; eye.go = null; return; }
    eye.go = { yaw: eye.yaw, pitch: eye.pitch, by: turn(to.yaw - eye.yaw), t: 0, dur, to: { yaw: turn(to.yaw), pitch: to.pitch } };
  }
  function stepEyes(dt) {
    for (const eye of eyes) if (eye.go) {
      const g = eye.go; g.t += dt; eye.moved = clock;
      const k = ease(Math.min(1, g.t / g.dur));
      eye.yaw = turn(g.yaw + g.by * k); eye.pitch = lerp(g.pitch, g.to.pitch, k);
      if (g.t >= g.dur) { Object.assign(eye, g.to); eye.go = null; }
    }
  }
  /* the visitor has chosen an angle: a paused picture clears to be looked at. Once they have turned it freely the hint has
     done its work; a press on a button does not count, since it does not show that the picture can be dragged */
  function byHand(freely) {
    looked = started && !playing;
    if (freely && !turned) { turned = true; try { localStorage.setItem("training-turned", "1"); } catch (_) {} }
  }
  const spoken = (s) => (latin() ? s.toLowerCase() : s);     /* the angles' names are set in capitals, which a reader may spell out */
  const eyeName = (ex, eye) => { const q = angleAt(ex, eye.side, eye); return tr(q ? q.label : ANGLE_NAMES.free[1]); };
  /* said to a screen reader when a key or a button has turned the picture */
  const sayEye = (ex, eye, to) => {
    const q = angleAt(ex, eye.side, to), n = Math.round(turn(to.yaw - homeOf(ex, eye.vi, eye.side).yaw)), a = Math.abs(n), m = Math.round(to.pitch);
    const round = !n ? "" : pick(`从默认角度向${n > 0 ? "右" : "左"} ${a}°，`, `${a}° ${n > 0 ? "right" : "left"} of the default view, `, `${a}° ${n > 0 ? "rechts" : "links"} vom Standardwinkel, `);
    $("#eyesay").textContent = q ? spoken(tr(q.label)) : round + pick(`俯视 ${m}°`, `looking down ${m}°`, `${m}° von oben`);
  };

  /* ── a move seen from close by (hands.js): the hand on a canvas, the words over it in the same units as on the figure ── */
  const nearOf = (ex, e, side, t, rp, mi = -1) => ex.near(e, ex.perSide ? side : 1, mi >= 0 ? 1 : 0, t, rp, Math.max(0, mi));
  /* a wall cannot be looked at from behind */
  const within = (ex, yaw, by) => (ex.onWall ? 270 + Math.min(82, Math.max(-82, turn(yaw - 270) + by)) : yaw + by);
  /* how sharp: less on a device that cannot keep up */
  let fine = 1, late = 0;
  function pace(dt) { late = Math.max(0, late + (dt > 0.045 ? 1 : -0.5)); if (late > 24 && fine > 0.5) { fine *= 0.75; late = 0; } }
  /* px: the canvas's size on the page. Nothing is drawn twice: a hand that keeps still costs nothing */
  function paintNear(canvas, x, cam, mid, px) {
    const scale = Math.min(2, window.devicePixelRatio || 1) * fine, w = Math.round(px[0] * scale), h = Math.round(px[1] * scale); if (!w || !h || !HAND.skinOf()) return false;
    const key = [w, h, x.tall, ...[x.back, mid, cam.C, ...x.H.fingers.flat(), ...x.H.thumb].flatMap((v) => [v.x, v.y, v.z]).map((v) => v.toFixed(3))].join();
    if (canvas.dataset.key === key) return true;
    canvas.width = w; canvas.height = h; canvas.dataset.key = key;
    HAND.paintHand(canvas, x.H, x.hold, { ...x, cam, mid, wall: x.wall || { N: cam.C, at: add(mid, mul(cam.C, -60)) }, panel: !!x.wall, calm: true, scale });
    return true;
  }
  const NEAR_TALL = 230;
  /* the hand all through a move, so that words can stand where it never comes; and whether a pill at q is off it */
  const handsWay = (ex, side, mk) => (ex.phases ? [...new Set(ex.phases.flatMap(({ e0, e1 }) => [e0, (e0 + e1) / 2, e1]))].map((e) => [mk && mk.e != null ? mk.e : e, 0]) : [0, 2.5, 5, 7.5].map((t) => [1, t])).map(([e, t]) => nearOf(ex, e, side, t, 0, mk ? 0 : -1).H);
  const offHand = (q, { w, h }, bones) => !bones.some(([a, b, r]) => [0, 0.5, 1].some((k) => Math.hypot(Math.max(0, Math.abs(lerp(a[0], b[0], k) - q[0]) - w / 2), Math.max(0, Math.abs(lerp(a[1], b[1], k) - q[1]) - h / 2)) < r + 2));
  /* without a graphics card: the same hand in lines, K units to a centimetre, (mx, my) in the middle */
  function lineHand(cam, x, K, mx = 0, my = 0) {
    const { H, hold, band } = x, pts = (list) => path2(hull2(list)), far = (cm) => add(H.W, mul(x.back, cm));
    const tube = (list, look) => `<path d="${pts(list.flatMap(([v, r]) => { const [a, b] = cam.p(v); return [...Array(14)].map((_, k) => [a + r * Math.cos(k * 0.4488), b + r * Math.sin(k * 0.4488)]); }))}" ${look}/>`;
    const ink = `stroke="${INK}" stroke-width="0.34" stroke-linejoin="round"`, cloth = "#b6a1ff";
    const grip = hold ? `<path d="${pts([[-1, -0.7], [-0.8, -1], [0.8, -1], [1, -0.7], [1, 0.7], [0.8, 1], [-0.8, 1], [-1, 0.7]].flatMap(([a, b]) => [0, 0.86].map((z) => cam.p(hold.at((a * hold.k.w) / 2, (b * hold.k.d) / 2, z * hold.k.deep)))))}" fill="${ORG}" ${ink}/>` : "";
    const arm = tube([[H.W, 2.5], [far(14), 3.1]], `fill="#ffdcc8" ${ink}`) + tube([[far(9), 3.7], [far(30), 4.6]], `fill="${cloth}" ${ink}`), join = tube([[add(H.W, mul(H.F, 0.9)), 1.7], [far(3), 2.1]], 'fill="#ffdcc8"');
    const loop = band ? `<path d="${path2(band.map(cam.p))}" fill="none" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/><path d="${path2(band.map(cam.p))}" fill="none" stroke="${LIME}" stroke-width="0.4" stroke-linejoin="round"/>` : "";
    return `<g transform="translate(${f1(-mx * K)} ${f1(-my * K)}) scale(${K.toFixed(3)})">${grip}${arm}${HAND.nearHandSvg(cam, H, 0.17, { crease: 0.12, rim: 1 })}${join}${loop}</g>`;
  }
  function nearPanel(eye, ex, seen, tell, mk, over, turning) {
    const vi = eye.vi, cam = camera(eye.yaw, eye.pitch), r = over.views[vi], px = [r?.width || 360, r?.height || 370], x = { ...seen, tall: seen.tall * (px[0] < 330 ? 1.1 : 1) }, K = NEAR_TALL / x.tall, W = (NEAR_TALL * px[0]) / px[1];
    /* the phase and the count stand at the top, the small window at the right: the hand keeps clear of them */
    const narrow = clamp01((1.35 - px[0] / px[1]) / 0.25), middle = add(add(x.mid, mul(cam.U, 0.05 * x.tall)), mul(cam.R, x.tall * (ex.whole ? 0.09 - 0.05 * narrow : -(x.aside || 0.07) * narrow))), [mx, my] = cam.p(middle), p = (v) => { const [a, b] = cam.p(v); return [(a - mx) * K, (b - my) * K]; }, own = { ...cam, p }, vb = [-W / 2, -NEAR_TALL / 2, W, NEAR_TALL];
    const canvas = $("#c" + vi), painted = paintNear(canvas, x, cam, middle, px); canvas.hidden = !painted;
    let svg = painted ? "" : lineHand(cam, x, K, mx, my);
    if (x.pull > 0.03) { /* which way the hand pulls, and how much */
      const from = p(add(add(x.H.at, mul(x.H.T, -5.6)), mul(x.back, 2))), to = p(add(add(x.H.at, mul(x.H.T, -5.6)), mul(x.back, 5 + 7 * x.pull))), l = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (l > 12) { const u = [(to[0] - from[0]) / l, (to[1] - from[1]) / l], n = [-u[1], u[0]], at = (a, b) => [from[0] + u[0] * a + n[0] * b, from[1] + u[1] * a + n[1] * b], w = 3 + 2.4 * x.pull, h = w * 2.6; svg += `<path d="${path2([at(0, -w), at(l - h, -w), at(l - h, -w * 2.1), at(l, 0), at(l - h, w * 2.1), at(l - h, w), at(0, w)])}" fill="#ff4f8b" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`; }
    }
    const say = mk ? { key: mk.view, pt: mk.at(x, eye.side), off: mk.off, text: mk.text, fill: PINK } : { key: tell[0], pt: tell[1], off: tell[2], text: tell[3], fill: tell[4] };
    if (!turning) {
      const fit = keepOut(over, vi, vb), pill = pillOf(say.text, fit.area), tip = p(say.pt); fit.soft = [];
      /* where it was written, unless the page's own words are there; then where there is room, and it stays there */
      const still = [ex.id, LANG, say.text, f1(eye.yaw), f1(eye.pitch), fit.ko.length, ...fit.area.map(Math.round)].join(), meant = apart(angleOf(ex, say.key, eye.side), eye) < 9 ? writtenSpot(tip, say.off, pill, fit) : null;
      const clear = (q) => q && !fit.ko.some((b) => q[0] + pill.w / 2 > b[0] && q[0] - pill.w / 2 < b[2] && q[1] + pill.h / 2 > b[1] && q[1] - pill.h / 2 < b[3]);
      if (eye.near !== still) Object.assign(eye, { near: still, nearAt: null, bones: handsWay(ex, eye.side, mk).flatMap((H) => [...H.fingers, H.thumb].flatMap((j) => j.slice(1).map((q, i) => [p(j[i]), p(q), 0.8 * K])).concat([[p(H.W), p(add(H.W, mul(H.F, 7))), 3.4 * K], [p(H.W), p(add(H.W, mul(x.back, 9))), 2.6 * K]])) });
      if (!clear(eye.nearAt)) eye.nearAt = (clear(meant) && offHand(meant, pill, eye.bones) ? meant : freeSpot([tip], pill, fit, eye.bones)) || (clear(meant) ? meant : null);
      const at = eye.nearAt; if (at) svg += note(tip, at, pill, say.fill, !!mk);
    }
    const el = $("#v" + vi); el.setAttribute("viewBox", vb.map(f1).join(" ")); el.innerHTML = svg;
    paintPanel(eye, ex);
  }
  /* the whole figure beside it, small: where the feet stand and how far the body sits back */
  function paintWhole(ex, e, side, t, rp) {
    const el = $("#whole"); el.hidden = !(ex && ex.whole); if (el.hidden) return;
    const cam = camera(...ex.whole), { vb } = frame(ex, cam, side), P = ex.pose(e, side, 0, t, rp), v = $("#vw");
    v.setAttribute("viewBox", vb.map(f1).join(" ")); v.innerHTML = groundSvg(cam, vb, reach(ex, side).mat) + shadowSvg(cam, P) + bodySvg(ex, cam, P, side, rp, ex.hot(P, side), 0.8);
  }

  /* ── frame ── */
  /* which of the exercise's mistakes is on show (-1: none); a choice past the end of a shorter list shows its last one */
  const mistakeOf = (ex) => (mistake >= 0 && ex.mistakes.length ? Math.min(mistake, ex.mistakes.length - 1) : -1);
  function paintMist(ex) {
    const b = $("#mist"), n = ex ? ex.mistakes.length : 0, i = ex ? mistakeOf(ex) : -1, txt = tr("易错点") + (i >= 0 && n > 1 ? ` ${i + 1}/${n}` : "");
    if (b.textContent !== txt) b.textContent = txt;
    b.setAttribute("aria-pressed", i >= 0); b.disabled = !n;
  }
  /* a callout's own spot at a free angle: found once per cue while the picture stands still, and kept. The phase label swells
     over the rep, so if a box of text does reach the spot, the cue moves once and stays clear of that box from then on */
  function restSpot(eye, ex, cam, side, rp, say, pill, fit, mi) {
    const still = [ex.id, LANG, mi, f1(eye.yaw), f1(eye.pitch), fit.ko.length, ...fit.area.map(Math.round)].join(), cue = [side, ex.dirs ? rp % ex.dirs.length : 0, say.text].join();
    if (eye.still !== still) Object.assign(eye, { still, spots: new Map(), shut: [] });
    const was = eye.spots.get(cue), hit = was ? fit.ko.filter((b) => was[0] + pill.w / 2 > b[0] && was[0] - pill.w / 2 < b[2] && was[1] + pill.h / 2 > b[1] && was[1] - pill.h / 2 < b[3]) : [];
    if (was !== undefined && !hit.length) return was;
    eye.shut.push(...hit);
    const poses = [0, 0.25, 0.5, 0.75, 1].map((e) => ex.pose(e, side, 0, clock, rp)), ghosts = mi >= 0 ? poses.map((_, i) => ex.pose(i / 4, side, 1, clock, rp, mi)) : [];
    const bones = [...poses, ...ghosts].flatMap((P) => bodyOf(P).flatMap((x) => x.caps.map(([a, b, r]) => [cam.p(a), cam.p(b), r])));
    const tips = mi >= 0 ? ghosts.map((G) => cam.p(ex.mistakes[mi].at(G, side))) : [cam.p(say.pt)];
    const spot = freeSpot(tips, pill, { ...fit, ko: [...eye.shut, ...fit.ko] }, bones);
    eye.spots.set(cue, spot);
    return spot;
  }
  /* a picture's own words: the angle in its corner, and its name for a screen reader */
  function paintPanel(eye, ex) {
    const l = $("#l" + eye.vi), name = eyeName(ex, eye), el = l.parentElement, say = spoken(name), aria = pick(`${ex.name}，${say}。用方向键转动画面，按 Home 键复位`, `${ex.name}, view: ${say}. Arrow keys rotate the view, Home resets it`,
      `${ex.name}, Ansicht: ${say}. Pfeiltasten drehen die Ansicht, Pos1 setzt sie zurück`);
    if (l.textContent !== name) l.textContent = name;
    if (el.getAttribute("aria-label") !== aria) el.setAttribute("aria-label", aria);
    el.dataset.yaw = Math.round((eye.yaw + 360) % 360); el.dataset.pitch = Math.round(eye.pitch);
    el.classList.toggle("act", eye.vi === active);
  }
  const EYE_BUTTONS = [...document.querySelectorAll("#eyes button")];
  /* the row of angles: named for what this move shows there, the one the picture stands at pressed in */
  function paintEyes(ex) {
    const eye = eyes[active], here = ex && angleAt(ex, eye.side, eye);
    for (const b of EYE_BUTTONS) {
      const q = ex && b.dataset.eye && anglesOf(ex, eye.side).find((a) => a.id === b.dataset.eye);
      if (b.disabled !== !ex) b.disabled = !ex;
      if (b.id === "split" && b.getAttribute("aria-pressed") !== String(split)) b.setAttribute("aria-pressed", split);
      if (!q) continue;
      const name = tr(q.name), on = String(!!here && here.id === q.id);
      if (b.textContent !== name) b.textContent = name;
      if (b.getAttribute("aria-pressed") !== on) b.setAttribute("aria-pressed", on);
    }
    $("#hint").hidden = turned || started || !ex;
  }
  /* ── a whole session on a phone (follow.css): while it plays, one screen holds the picture, the name, the cue, the time and
     the pause button, and everything else comes back with a pause ── */
  const WRAP = $(".wrap"), CALM = WRAP.classList.contains("session");
  const phoneNow = () => CALM && NARROW.matches && !player.classList.contains("fs");
  /* before, play, pause or done: what the style sheet goes by */
  function paintNow() {
    const now = done ? "done" : !started ? "before" : playing ? "play" : "pause";
    if (WRAP.dataset.now !== now) { WRAP.dataset.now = now; paintFs(); if (now === "play") toTop(); }
  }
  /* the picture may have been scrolled away while reading */
  function toTop() { if (phoneNow() && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" }); }
  /* what was chosen in the list shows in the picture: up to it, if it is not in sight */
  function toPicture() { if (phoneNow()) toTop(); else if ($("#stage").getBoundingClientRect().top < 0) player.scrollIntoView({ block: "start", behavior: "instant" }); }
  /* A cue is longer than such a screen has room for in letters one can read from the mat: while it plays, its first sentences
     that fit are shown; the others stay for a screen reader, and are there for everybody in a pause */
  const sentences = (text) => (text.match(/.+?(?:[。！？]|[^\s.]{2}[.!?](?=\s+[A-ZÄÖÜ])|$)\s*/gs) || [text]);
  let cueFor = "";
  function paintCue(text) {
    const el = $("#cue");
    if (el.textContent !== text) { el.replaceChildren(...sentences(text).map((t) => Object.assign(document.createElement("span"), { textContent: t }))); cueFor = ""; }
    if (WRAP.dataset.now !== "play" || !phoneNow()) return;
    const key = [el.clientWidth, el.clientHeight, text].join();
    if (key === cueFor) return;
    cueFor = key;
    const all = [...el.children], fits = () => { const low = el.getBoundingClientRect().bottom + 1; let room = true; all.forEach((o, i) => { room = room && o.getBoundingClientRect().bottom <= low; o.classList.toggle("rest", !room && i > 0); }); return all.length < 1 || all[0].getBoundingClientRect().bottom <= low; };
    all.forEach((o) => o.classList.remove("rest")); el.classList.remove("small");
    if (!fits()) { el.classList.add("small"); all.forEach((o) => o.classList.remove("rest")); fits(); }
  }
  /* letters that have just come are of another width */
  const lettersCame = () => { cueFor = phaseRoom.key = ""; widths.clear(); };
  if (document.fonts) { document.fonts.ready.then(lettersCame); document.fonts.addEventListener?.("loadingdone", lettersCame); }

  /* The label of the phase takes one line, or two; its place is as high as the tallest label of the exercise needs, so that
     nothing under it moves from one phase to the next. Worked out once per exercise, language and size of the picture.
     Returned is how far this label may swell: up to the edge of the picture above it and to the seconds beside it */
  let phaseRoom = { key: "", most: new Map() };
  function roomForPhase(ph, ex, now) {
    const told = ph.parentElement, room = told.clientWidth, key = [ex.id, LANG, room, told.offsetTop, player.classList.contains("fs")].join();
    if (phaseRoom.key !== key) {
      const most = new Map(), was = ph.textContent, labels = [...(ex.phases || []).map((p) => p.zh), "准备", "换边", "保持", "休息", "预览", "接着上次", "完成"];
      ph.style.minHeight = ph.style.fontSize = "";
      const size = parseFloat(getComputedStyle(ph).fontSize), widest = Math.max(...labels.map((l) => textW(tr(l), size)));
      ph.style.fontSize = Math.min(size, Math.max(13, (size * 1.6 * (room - 30)) / widest)).toFixed(1) + "px";
      const tall = labels.map(tr).map((l) => { ph.textContent = l; const w = ph.offsetWidth, h = ph.offsetHeight; most.set(l, Math.min(1.3, (told.offsetTop - 3 + h / 2) / (h / 2 + 0.053 * w), Math.max(1, (room + 12) / w))); return h; });
      told.style.setProperty("--phase", Math.max(...tall) + "px"); ph.textContent = was; phaseRoom = { key, most };
    }
    return phaseRoom.most.get(tr(now)) || 1;
  }
  const TIMES = () => pick("次", "×", "×");
  const hopTo = (d) => pick(d + "跳", d, d);
  const setTxt = (g, ex) => pick(`第 ${g.set} / ${ex.sets} 组`, `Set ${g.set} / ${ex.sets}`, `Satz ${g.set} / ${ex.sets}`);
  function draw() {
    const over = overRects();
    const g = SEG[idx], showEx = done ? EX[EX.length - 1] : g.type === "rest" ? EX[g.next] : EX[g.ex];
    let e = showEx.hold ? 1 : 0, side = g.side || 1, k = "prep", label = "准备", left = g.dur - T, repTxt = "", tchip = -1, tpose = stir, sz = 1, pk = "", rp = 0;
    let cnt = "", cntLast = false, dirTxt = "";
    const sideOf = (sd) => showEx.perSide ? " · " + showEx.perSide[sd > 0 ? 0 : 1] : "";
    const st = $("#stage");
    if (!started || g.type === "rest" || done) {
      /* preview loop of the exercise that is coming */
      const held = heldPhase >= 0 && showEx.phases && heldPhase < showEx.phases.length;
      const pc = held ? showEx.phases.slice(0, heldPhase).reduce((s, p) => s + p.d, 0) + 0.6 * showEx.phases[heldPhase].d : stir;
      if (showEx.phases) { const r = repState({ ...showEx, reps: 1e6 }, pc, showEx.perSide ? 1 : 1); e = r.e; side = r.side; k = r.ph.k; tchip = r.pi; rp = r.rep; } else { k = "hold"; }
      label = done ? "完成" : !started ? (idx && idx === LEFT_AT ? "接着上次" : "预览") : "休息";
      left = done ? null : !started ? null : g.dur - T;
      const nSeg = SEG.filter((s) => s.type === "work").length, len = lenTxt(TOTAL);
      repTxt = PREVIEW && !started ? pick(`共 ${nSeg} 段 · 约 ${len}`, `${nSeg} ${nSeg === 1 ? "part" : "parts"} · about ${len}`,
        `${nSeg} ${nSeg === 1 ? "Teil" : "Teile"} · etwa ${len}`) : "";
    } else if (g.type === "prep") {
      label = g.sw ? "换边" : "准备"; side = g.side; tpose = T;
      if (showEx.phases) e = showEx.phases[0].e0;
      repTxt = "";
      cnt = showEx.phases ? `<b>${showEx.reps}</b><span>${TIMES()}</span><small>${setTxt(g, showEx)}${sideOf(g.side)}</small>`
        : `<b>${showEx.hold}</b><span>${pick("秒", "s", "s")}</span><small>${setTxt(g, showEx)}${sideOf(g.side)}</small>`;
      if (showEx.dirs) dirTxt = hopTo(showEx.dirs[0]);
    } else if (showEx.phases) {
      const r = repState(showEx, T, g.side); e = r.e; side = r.side; k = r.ph.k; label = r.ph.label; left = r.left; tchip = r.pi; rp = r.rep;
      /* the label swells while the muscle works and shrinks on the way back: con grows, ecc shrinks, hold keeps the size and throbs */
      const fr = ease(1 - r.left / r.ph.d), prev = showEx.phases[(r.pi + showEx.phases.length - 1) % showEx.phases.length].k;
      const x = k === "con" ? fr : k === "ecc" ? 1 - fr : prev === "con" ? 1 : 0;
      sz = 1 + 0.3 * x + (k === "hold" ? 0.04 * Math.sin(T * Math.PI * 4) : 0); pk = k;
      const togo = showEx.reps - r.rep; cntLast = togo === 1;
      cnt = `<b>${togo}</b><span>${TIMES()}</span><small>${setTxt(g, showEx)}` + (showEx.perSide ? sideOf(g.side) : showEx.altLab ? " · " + showEx.altLab[side > 0 ? 0 : 1] : "") + "</small>";
      if (showEx.dirs) dirTxt = hopTo(showEx.dirs[r.rep % showEx.dirs.length]);
    } else {
      k = "hold"; label = "保持"; tpose = T;
      repTxt = setTxt(g, showEx) + sideOf(g.side);   /* the clock counts the hold; there is nothing else to count */
    }
    const scene = done ? "done" : started && g.type === "rest" ? "rest" : "";
    if (scene) {
      /* rest antics on the main stage with the next exercise looping in the corner window; celebration when the session ends */
      const sv = $("#v0"), svb = scene === "rest" ? REST_VB : SCENE_VB, fit = keepOut(over, 0, svb); sv.setAttribute("viewBox", svb.join(" "));
      sv.innerHTML = scene === "done" ? sceneSvg("done", clock - doneAt, celeb, fit) : sceneSvg("rest", T, (idx * 5 + 3) % RESTS.length, fit);
      const sl = tr(scene === "done" ? "练完啦" : "休息一下"); $("#l0").textContent = sl; $("#l0").parentElement.setAttribute("aria-label", sl);
      $("#pip").hidden = scene !== "rest";
      if (scene === "rest") {
        const sd = sideFor(showEx, side), at = homeOf(showEx, 0, sd), cam = camera(at.yaw, at.pitch), { vb } = frame(showEx, cam, sd), P = showEx.pose(e, side, 0, tpose, rp);
        const pv = $("#vp"); pv.setAttribute("viewBox", vb.map(f1).join(" "));
        $("#cp").hidden = !showEx.near;
        if (showEx.near) { const x = nearOf(showEx, e, side, tpose, rp), r = $("#pip").getBoundingClientRect(), c = camera(at.yaw, at.pitch), w = r.width || 120, h = r.height || 75, painted = paintNear($("#cp"), x, c, x.mid, [w, h]);
          $("#cp").hidden = !painted; if (!painted) pv.setAttribute("viewBox", [-w / 2, -h / 2, w, h].map(f1).join(" ")); pv.innerHTML = painted ? "" : lineHand(c, x, h / x.tall, ...c.p(x.mid)); }
        else pv.innerHTML = groundSvg(cam, vb, reach(showEx, sd).mat) + bodySvg(showEx, cam, P, side, rp, showEx.hot(P, side), 0.8);
      } paintWhole(null); $("#c0").hidden = $("#c1").hidden = true; st.classList.remove("two"); $(".panel.alt").hidden = true;
    } else {
    $("#pip").hidden = true;
    /* the mistake on show: a move may have several, the 易错点 button steps through them */
    const mi = mistakeOf(showEx), mk = mi >= 0 ? showEx.mistakes[mi] : null;
    const P = showEx.pose(e, side, 0, tpose, rp), act = k === "con" || k === "hold" ? 1 : k === "ecc" ? 0.7 : 0.45, hot = showEx.hot(P, side), sd = sideFor(showEx, side);
    const W = mk ? showEx.pose(mk.e != null ? mk.e : Math.max(e, 0.75), side, 1, tpose, rp, mi) : null;
    const x = showEx.near ? nearOf(showEx, mk && mk.e != null ? mk.e : mk ? Math.max(e, 0.75) : e, side, tpose, rp, mi) : null;
    const ns = x ? [] : showEx.notes ? showEx.notes(P, k === "prep" ? showEx.phases[0].k : k, side) : [showEx.cycle(P)[Math.floor(tpose / 4) % showEx.cycle(P).length]];
    const two = twoUp(), shown = two ? eyes : [eyes[0]];
    if (!two) active = 0;
    shown.forEach((eye) => place(eye, showEx, sd));
    /* with two pictures, the mistake's callout goes on the one nearer to the angle that shows it best */
    const from = (key, eye) => apart(angleOf(showEx, key, sd), eye), tells = mk && shown.reduce((a, b) => (from(mk.view, b) < from(mk.view, a) ? b : a));
    $("#c0").hidden = $("#c1").hidden = !x; paintWhole(x ? showEx : null, e, side, tpose, rp);
    if (x) shown.forEach((eye) => nearPanel(eye, showEx, x, showEx.tell(x, { t: tpose, rp, k, side, e }), mk, over, eye.go || (grab && grab.on && grab.vi === eye.vi) || clock - eye.moved < 0.15));
    else shown.forEach((eye) => {
      const vi = eye.vi, cam = camera(eye.yaw, eye.pitch), vb = settle(frame(showEx, cam, sd), over.views[vi], over.map), turning = eye.go || (grab && grab.on && grab.vi === vi) || clock - eye.moved < 0.15;
      let svg = groundSvg(cam, vb, reach(showEx, sd).mat);
      /* on push-up and plank days a critter may sit on the lower back; from high above they are all out of the picture */
      if (vi === 0) { const back = showEx.perch && Math.abs(dot(norm(sub(P.sc, P.pel)), cam.R)) > 0.5 ? cam.p(add(mid(P.pel, P.sc, 0.15), V(0, 9, 0))) : null, cr = critters(vb, back && [back[0] - 12, back[1] - 1]);
        if (cam.pitch < 50) svg += cr; else critFront = ""; }
      svg += shadowSvg(cam, P);
      if (W) svg += ghost(cam, P, W);
      svg += bodySvg(showEx, cam, P, side, rp, hot, act);
      if (vi === 0) svg += critFront;
      /* one callout: the mistake's, else the note written for the angle nearest to this one. It is put away while the picture
         turns; at an angle of the visitor's own it finds itself a new spot, or stays away when there is none */
      const near = showEx.views.reduce((a, b) => (from(b, eye) < from(a, eye) ? b : a)), n = mk ? null : ns.find((x) => x[0] === near) || (showEx.notes ? null : ns[0]);
      const say = mk ? (tells === eye ? { key: mk.view, pt: mk.at(W, side), off: mk.off, text: mk.text, fill: PINK } : null) : n && { key: n[0], pt: n[1], off: n[2], text: n[3], fill: n[4] };
      const fit = keepOut(over, vi, vb), words = [];
      /* a cue that is the phase's own name stands on its label already */
      if (say && !turning && tr(say.text) !== tr(label)) {
        const hd = cam.p(P.head), pill = pillOf(say.text, fit.area), tip = cam.p(say.pt), r = WEAR ? 13.5 : 11;
        fit.soft = [[hd[0] - r, hd[1] - r, hd[0] + r, hd[1] + r]];
        const meant = from(say.key, eye) < 9 ? writtenSpot(tip, say.off, pill, fit) : null;
        /* with no room at its own offset it looks for any free place; with none at all it is left to the words under the picture */
        const at = meant && !onWords(fit, meant, pill) ? meant : restSpot(eye, showEx, cam, side, rp, say, pill, fit, mi);
        if (at) { svg += note(tip, at, pill, say.fill, !!mk); words.push([at[0] - pill.w / 2, at[1] - pill.h / 2, at[0] + pill.w / 2, at[1] + pill.h / 2]); }
      }
      if (vi === 0) { if (cam.pitch < 50) svg += critWord(fit, words, cam, P); else critSay = null; }
      const el = $("#v" + vi); el.setAttribute("viewBox", vb.map(f1).join(" ")); el.innerHTML = svg;
      paintPanel(eye, showEx);
    });
    st.classList.toggle("two", two); $(".panel.alt").hidden = !two;
    }
    st.classList.toggle("turning", !!(grab && grab.on)); st.classList.toggle("looked", looked && started && !playing);
    paintEyes(scene ? null : showEx);
    st.classList.toggle("paused", started && !playing && !done);
    paintMist(done ? null : showEx);
    /* tell a host page (gen-web's technique lessons) which phase and which mistake are on show */
    const phNow = !done && showEx.phases && tchip >= 0 ? showEx.phases[tchip].zh : null, miNow = done ? -1 : mistakeOf(showEx);
    if (phNow !== sentPhase) { sentPhase = phNow; window.dispatchEvent(new CustomEvent("follow-phase", { detail: { move: showEx.id, i: tchip, phase: phNow } })); }
    if (miNow !== sentMist) { sentMist = miNow; window.dispatchEvent(new CustomEvent("follow-mistake", { detail: { move: showEx.id, i: miNow } })); }
    const ph = $("#phase"), most = roomForPhase(ph, showEx, label); ph.textContent = tr(label); ph.className = "stick phase" + (label === "休息" ? " rest" : label === "准备" || label === "换边" ? " prep" : done ? " done" : pk ? " " + pk : "");
    ph.style.setProperty("--sz", REDUCED ? 1 : Math.min(sz, most).toFixed(3));
    $("#secs").textContent = left == null ? (done ? "✓" : "") : Math.max(1, Math.ceil(left - 1e-6));
    const smallTxt = cnt ? (cnt.match(/<small>(.*)<\/small>/) || [])[1] || "" : "";
    $("#rep").textContent = cnt ? smallTxt : repTxt; $("#rep").classList.toggle("dup", !!cnt);
    const ce = $("#count"); if (ce.innerHTML !== cnt) ce.innerHTML = cnt; ce.classList.toggle("last", cntLast);
    const de = $("#dir"); if (de.textContent !== dirTxt) de.textContent = dirTxt;
    $("#name").textContent = done ? tr("练完了！") : showEx.name;
    const tg = done ? "" : showEx.muscles.map((m, i) => `<span class="${i ? "" : "main"}">${m}</span>`).join("");
    if ($("#tags").innerHTML !== tg) $("#tags").innerHTML = tg;
    const mm = $("#mmap");
    if (mm) {
      mm.hidden = done;
      if (!done && mapFor !== showEx.id + LANG) {
        mapFor = showEx.id + LANG; mm.innerHTML = muscleMapSvg(regionsOf(LIB[showEx.id].muscles));
        mm.setAttribute("aria-label", pick("练到的肌肉：", "Muscles: ", "Muskeln: ") + showEx.muscles.join(latin() ? ", " : "、"));
      }
      mm.style.setProperty("--act", k === "con" || k === "hold" ? 1 : k === "ecc" ? 0.7 : 0.45);
    }
    paintNow(); paintCue(done ? tr(SESSION.after || (LIGHT ? "按 ▶ 可以从头再来一遍。" : "3 小时内补 10–25 g 优质蛋白：2 个鸡蛋，或 250 ml 牛奶，或一份酸奶。按 ▶ 可以从头再来一遍。")) : showEx.cue);
    $("#src").textContent = done ? "" : showEx.src;
    $("#tempo").innerHTML = done ? "" : showEx.phases ? showEx.phases.map((p, i) => `<span class="${i === tchip ? "on" : ""}">${p.label} ${p.d}s</span>`).join("")
      : `<span class="on">${pick(`保持 ${showEx.hold} 秒`, `Hold ${showEx.hold} s`, `${showEx.hold} s halten`)}</span>`;
    /* written only when it changes: Safari takes a press on letters that are new when the finger lifts for no press at all */
    const sign = playing ? "❚❚" : "▶", big = $("#play"); if (big.textContent !== sign) big.textContent = sign;
    big.setAttribute("aria-label", tr(playing ? "暂停" : "开始"));
    const minsLeft = Math.max(1, Math.round(SEG.slice(idx).reduce((s, x) => s + x.dur, -T) / 60)), nEx = EX.length;
    const progTxt = done ? tr("练完了") : started
      ? pick(`动作 ${SEG[idx].ex + 1} / ${EX.length} · 剩约 ${minsLeft} 分钟`, `Exercise ${SEG[idx].ex + 1} / ${EX.length} · ~${minsLeft} min left`,
        `Übung ${SEG[idx].ex + 1} / ${EX.length} · noch ~${minsLeft} min`)
      : `${pick(`${nEx} 个动作`, `${nEx} ${nEx === 1 ? "exercise" : "exercises"}`, `${nEx} ${nEx === 1 ? "Übung" : "Übungen"}`)} · ${lengthTxt()}`.replace(/ (?=\d)|(?<=\d) /g, "\u00a0");   /* a line breaks between its parts, not between a number and its word */
    $("#prog").textContent = progTxt;
    /* a session may lead on to another: a warm-up of the body to the one of the fingers */
    const then = $("#then"); if (then && then.hidden === !!(done && SESSION.next)) { then.hidden = !then.hidden; if (SESSION.next) then.setAttribute("href", SESSION.next.href); }
    if (then && SESSION.next) { const txt = pick(`接着做：${SESSION.next.theme} · 约 ${SESSION.next.minutes} 分钟 →`, `Go on: ${tr(SESSION.next.theme)} · ~${SESSION.next.minutes} min →`, `Weiter: ${tr(SESSION.next.theme)} · ~${SESSION.next.minutes} min →`); if (then.textContent !== txt) then.textContent = txt; }
    /* full screen only: what comes after the exercise on screen, then the progress line from the page header */
    const after = EX[EX.indexOf(showEx) + 1], upTxt = done ? "" : `<b>${after ? pick(`下一个：${after.name}`, `Next: ${after.name}`, `Als Nächstes: ${after.name}`) : tr("最后一个动作")}</b>${started ? `<span>${progTxt}</span>` : ""}`;
    if ($("#upnext").innerHTML !== upTxt) $("#upnext").innerHTML = upTxt;
  }

  function renderList() {
    const cur = SEG[idx].type === "rest" && started ? SEG[idx].next : SEG[idx].ex;
    $("#list").innerHTML = EX.map((ex, i) => `<button class="item ${done || i < cur ? "done" : i === cur ? "cur" : ""}" data-i="${i}">
      <b>${i + 1}</b><span>${ex.name}</span><small>${ex.sets} × ${ex.amount}${ex.phases ? " · " + ex.phases.map((p) => p.d).join("/") : ""} · ${pick("休息", "rest", "Pause")} ${ex.rest}s</small></button>`).join("");
    document.querySelectorAll(".item").forEach((b) => (b.onclick = () => { go(SEG.findIndex((s) => s.ex === +b.dataset.i)); draw(); toPicture(); }));
  }

  function tick(now) {
    const dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now; clock += dt; if (!paused()) stir += dt; stepEyes(dt);
    if (playing && !done) {
      const g = SEG[idx], ex = EX[g.ex], before = T;
      T += dt;
      if (g.type === "work" && ex.phases) {
        const a = repState(ex, before, g.side), b = repState(ex, Math.min(T, g.dur - 1e-3), g.side);
        if (a.pi !== b.pi || a.rep !== b.rep) { const rt = b.ph.k === "hold" ? 0.8 : b.ph.k === "con" ? 1.25 : 1; if (!play("tick", 0.8, rt)) beep(rt * 660); }
      } else {
        const sa = Math.ceil(g.dur - before), sb = Math.ceil(g.dur - T);
        if (sb !== sa && sb >= 1 && sb <= 3) beep(600);
      }
      if (T >= g.dur) { beep(990, 0.25); setDone(idx); go(idx + 1); }
    }
    if (exOnShow().near && !done) pace(dt);
    draw(); requestAnimationFrame(tick);
  }

  /* ── controls ── */
  function toggle() {
    if (done) { started = true; idx = 0; T = 0; done = false; playing = true; syncAudio(); enter(); return; }
    /* "playback" keeps iOS beeps audible with the ring/silent switch on (Safari 17+) */
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); loadSfx(); if (sound) loadVox(LANG); } catch (_) {} }
    unlockTts();
    if (!started) { started = true; playing = true; T = 0; syncAudio(); enter(); wake(); return; }
    playing = !playing; looked = false; if (playing) wake();
    syncAudio();
  }
  $("#play").onclick = toggle;
  $("#play").addEventListener("pointerdown", () => { if (sound) fetchVox(LANG).catch(() => {}); });   /* a head start on the click */
  /* full screen: the player element goes full screen; without the API (iPhone Safari) or when the browser refuses
     (an embed without permission), the same .fs layout is pinned over the page instead */
  const player = $("#player"), fsBtn = $("#fs");
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  let pinned = false, entering = false;
  function paintFs() {
    if (fsEl() === player) pinned = false;
    const on = fsEl() === player || pinned;
    player.classList.toggle("fs", on); document.documentElement.classList.toggle("follow-pin", pinned);
    fsBtn.setAttribute("aria-pressed", on); fsBtn.setAttribute("aria-label", tr(on ? "退出全屏" : "全屏")); fsBtn.lastChild.textContent = tr(on ? "退出" : "全屏");
    $("#stage").dataset.paused = tr(on || phoneNow() ? "已暂停 · 点画面继续" : "已暂停");
  }
  async function toggleFs() {
    if (fsEl()) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (_) {} return; }
    if (pinned) { pinned = false; paintFs(); return; }
    if (entering) return;                                   /* a second press while the browser is still deciding */
    entering = true;
    const req = player.requestFullscreen || player.webkitRequestFullscreen;
    /* some embeds neither grant nor refuse: give the browser a moment, then pin */
    try { if (!req) throw 0; await Promise.race([req.call(player, { navigationUI: "hide" }), new Promise((_, no) => setTimeout(no, 900))]); }
    catch (_) {}
    entering = false;
    if (fsEl() !== player) { pinned = true; paintFs(); }
  }
  document.addEventListener("fullscreenchange", paintFs); document.addEventListener("webkitfullscreenchange", paintFs);
  fsBtn.onclick = (ev) => { ev.stopPropagation(); toggleFs(); };
  $("#stage").addEventListener("click", (ev) => { if (swallow) { swallow = false; return; } if ((player.classList.contains("fs") || (phoneNow() && started)) && !done && !ev.target.closest("button")) toggle(); });
  $("#back").onclick = () => { T = Math.max(0, T - 5); };
  $("#redo").onclick = () => { if (SEG[idx].type === "work") go(idx - 1); else T = 0; };
  $("#skip").onclick = () => { if (!started) { started = true; playing = false; syncAudio(); } go(idx + 1); };
  const critBtn = $("#crit"), paintCrit = () => critBtn.setAttribute("aria-pressed", critOn);
  critBtn.onclick = () => { critOn = !critOn; nextCrit = Math.max(nextCrit, stir + 2); paintCrit(); try { localStorage.setItem("aa-critters", critOn ? "1" : "0"); } catch (_) {} };
  paintCrit();
  /* 易错点: off → the first mistake → the next … → off. The picture turns to the angle that shows the mistake best, and back
     again afterwards unless the visitor has turned it since. */
  const exOnShow = () => { const g = SEG[idx]; return done ? EX[EX.length - 1] : EX[g.type === "rest" ? g.next : g.ex]; };   /* as draw() has it */
  function showMistake(i) {
    const ex = exOnShow(), n = ex.mistakes.length;
    mistake = i >= 0 && i < n ? i : -1;
    const mk = mistake >= 0 && ex.mistakes[mistake], eye = eyes[0], s = eye.side;
    if (eye.ex !== ex.id) return;                            /* not drawn yet: it will open there */
    if (mk) {
      const to = angleOf(ex, mk.view, s);
      if ((twoUp() ? eyes : [eye]).every((q) => apart(to, q.go ? q.go.to : q) >= 9)) { const back = eye.back || named(ex, s, eye.go ? eye.go.to : { yaw: eye.yaw, pitch: eye.pitch }); lookFrom(eye, named(ex, s, to)); eye.back = back; }
    } else if (eye.back) lookFrom(eye, eye.back);
  }
  $("#mist").onclick = () => { const n = exOnShow().mistakes.length; showMistake(mistake < 0 ? 0 : Math.min(mistake, n - 1) + 1 < n ? Math.min(mistake, n - 1) + 1 : -1); };
  /* a host page steers the move: "follow-show-mistake" (detail: index, -1 for none), "follow-hold-phase" (detail: the
     phase index to hold the preview on, -1 to let it loop) */
  window.addEventListener("follow-show-mistake", (ev) => showMistake(+ev.detail));
  window.addEventListener("follow-hold-phase", (ev) => { heldPhase = Number.isInteger(+ev.detail) ? +ev.detail : -1; });
  $("#snd").onclick = (ev) => { sound = !sound; ev.currentTarget.setAttribute("aria-pressed", sound); if (!sound) { heldLine = null; voxStop(); try { speechSynthesis.cancel(); } catch (_) {} } else if (ac) loadVox(LANG); };
  /* turning a picture: drag it (a full turn round, from level with the floor to nearly straight above), or focus it and use
     the arrow keys, which move the eye; a double click, Home or 复位 goes back to where it opened. On the page a finger that
     sets off up or down scrolls it (touch-action in follow.css); in full screen every direction turns the picture. */
  let swallow = false;                                       /* the click that ends a drag is not a tap */
  const onScene = () => done || (started && SEG[idx].type === "rest");
  const send = (eye, to, dur) => { byHand(); lookFrom(eye, to, dur); sayEye(exOnShow(), eye, to); };
  const reset = (eye) => { const ex = exOnShow(); send(eye, named(ex, eye.side, homeOf(ex, eye.vi, eye.side))); eye.back = backFrom(ex, eye, eye.side); };
  document.querySelectorAll(".stage .panel").forEach((el, vi) => {
    const eye = eyes[vi];
    /* the mouse turns the picture without taking the focus: the arrow keys stay "back 5 s" and "skip" unless Tab came here */
    el.addEventListener("mousedown", (ev) => ev.preventDefault());
    el.addEventListener("pointerdown", (ev) => {
      swallow = false;
      if (ev.button || ev.ctrlKey || (grab && grab.id !== ev.pointerId) || onScene()) return;
      grab = { vi, id: ev.pointerId, x: ev.clientX, y: ev.clientY, on: false };
    });
    el.addEventListener("pointermove", (ev) => {
      if (!grab || grab.id !== ev.pointerId) return;
      if (ev.pointerType !== "touch" && !ev.buttons) { grab = null; return; }   /* let go outside the picture */
      const dx = ev.clientX - grab.x, dy = ev.clientY - grab.y;
      if (!grab.on) {
        if (Math.hypot(dx, dy) < 4) return;
        if (ev.pointerType === "touch" && !player.classList.contains("fs") && Math.abs(dy) > Math.abs(dx)) { grab = null; return; }   /* that is a scroll */
        /* the turn starts from here, so the picture does not jump by the first few pixels */
        Object.assign(grab, { on: true, x: ev.clientX, y: ev.clientY, yaw: eye.yaw, pitch: eye.pitch, k: Math.min(0.8, Math.max(0.4, 240 / el.clientWidth)) });
        eye.go = null; eye.at = null; eye.back = null; active = vi; byHand(true);
        try { el.setPointerCapture(ev.pointerId); } catch (_) {}
        return;
      }
      eye.yaw = turn(within(exOnShow(), grab.yaw, -dx * grab.k)); eye.pitch = Math.min(PITCH_MAX, Math.max(0, grab.pitch + dy * grab.k)); eye.moved = clock;
    });
    const drop = (ev) => { if (grab && grab.id === ev.pointerId) { swallow = grab.on && ev.type === "pointerup"; if (ev.type === "pointerup") active = vi; grab = null; } };
    el.addEventListener("pointerup", drop); el.addEventListener("pointercancel", drop);
    /* a finger is captured by the shape it lands on, and that shape loses it when the picture takes over: not an end */
    el.addEventListener("lostpointercapture", (ev) => { if (ev.target === el) drop(ev); });
    /* in full screen a tap plays and pauses, so two of them are no reset: that has its button and the Home key */
    el.addEventListener("dblclick", () => { if (!onScene() && !player.classList.contains("fs") && !(phoneNow() && started)) reset(eye); });
    el.addEventListener("focus", () => { active = vi; });
    el.addEventListener("keydown", (ev) => {
      const by = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[ev.key];
      if ((!by && ev.key !== "Home") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      ev.preventDefault();                                   /* also in a rest: a turn too many must not skip an exercise */
      if (onScene()) return;
      if (!by) { reset(eye); return; }
      const now = eye.go ? eye.go.to : eye;
      byHand(true); send(eye, { yaw: turn(within(exOnShow(), now.yaw, by[0])), pitch: Math.min(PITCH_MAX, Math.max(0, now.pitch + by[1])) }, 0.18);
    });
  });
  document.querySelectorAll("#eyes [data-eye]").forEach((b) => (b.onclick = () => { const eye = eyes[active]; send(eye, anglesOf(exOnShow(), eye.side).find((q) => q.id === b.dataset.eye)); }));
  $("#eye0").onclick = () => reset(eyes[active]);
  $("#split").onclick = () => { split = !split; active = 0; eyes[1].ex = null; try { localStorage.setItem("training-split", split ? "1" : "0"); } catch (_) {} };
  document.addEventListener("keydown", (ev) => {
    if (ev.defaultPrevented) return;                        /* a focused picture has turned with this key */
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;      /* leave Cmd/Ctrl+F, Alt+← and friends to the browser */
    /* keys typed into a field are text, and Space on a focused button or link of the host page activates that
       control (preventDefault would cancel its click in Firefox): neither is a player shortcut */
    const t = ev.target instanceof Element ? ev.target : null;
    if (t && t.closest("input, textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    if (ev.key === " " && t && t.closest("button, a[href], summary, [role=button], [role=link]")) return;
    if (ev.key === " ") { ev.preventDefault(); toggle(); } else if (ev.key === "ArrowLeft") $("#back").click(); else if (ev.key === "ArrowRight") $("#skip").click();
    else if (ev.key === "r" || ev.key === "R") $("#redo").click(); else if (ev.key === "m" || ev.key === "M") $("#mist").click();
    else if ((ev.key === "f" || ev.key === "F") && !ev.repeat) toggleFs(); else if (ev.key === "Escape" && pinned) toggleFs();
  });

  /* language switch, 中文 → EN → DE → 中文: every word on the page, the spoken lines and the fallback device voice
     follow it; the choice is kept for the next visit and announced to a host page (gen-web's training room) */
  const NEXT_LANG = { zh: "en", en: "de", de: "zh" };
  function applyLang() {
    const wrap = $(".wrap"); wrap.dataset.lang = LANG;
    document.documentElement.lang = pick("zh-CN", "en", "de"); document.documentElement.dataset.trainLang = LANG;
    document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = tr(el.dataset.t)));
    /* a name begins with what the button shows, for whoever says it aloud to press it */
    document.querySelectorAll("[data-ta]").forEach((el) => { const v = tr(el.dataset.ta); el.setAttribute("aria-label", el.dataset.shown ? `${el.dataset.shown}, ${v}` : v); if (el.title) el.title = v; });
    const lb = $("#lang"); lb.textContent = pick("EN", "DE", "中文");
    lb.setAttribute("aria-label", pick("EN, switch to English", "DE, auf Deutsch umschalten", "中文，切换到中文"));
    document.title = pick(`${SESSION.theme} · ${SESSION.label}跟练`, `${tr(SESSION.theme)} · ${tr(SESSION.label)} · follow along`,
      `${tr(SESSION.theme)} · ${tr(SESSION.label)} · Mitmachen`);
    localize(); pickVoice(); if (ac && sound) loadVox(LANG); paintFs();
    window.dispatchEvent(new CustomEvent("training-lang", { detail: LANG }));
  }
  $("#lang").onclick = () => {
    LANG = NEXT_LANG[LANG];
    try { localStorage.setItem(LANG_KEY, LANG); } catch (_) {}
    const waiting = !!heldLine;
    heldLine = null; voxStop(); try { speechSynthesis.cancel(); } catch (_) {}
    applyLang(); renderList(); draw();
    if (waiting) enter();                                   /* the line that waits for ▶ is said in the new language */
  };
  applyLang();

  /* debug hooks for screenshots: ?ex=3&e=.8&mistake=2&lang=en */
  const Q = new URLSearchParams(location.search);
  if (Q.has("ex")) { idx = SEG.findIndex((s) => s.ex === +Q.get("ex")); }
  if (Q.has("mistake")) mistake = Math.max(0, (+Q.get("mistake") || 1) - 1);   /* ?mistake=2 shows the second one */
  if (Q.has("clock")) clock = stir = +Q.get("clock");
  if (Q.has("rest")) { started = true; idx = SEG.findIndex((s) => s.type === "rest"); T = +Q.get("t") || 1; idx += +Q.get("rest") || 0; }
  if (Q.has("done")) { started = true; done = true; celeb = +Q.get("done") || 0; doneAt = clock - (+Q.get("t") || 0.8); }
  if (Q.has("perch")) { critOn = true; crit = { k: Q.get("perch") || "cat", mode: "perch", dur: 7, cheer: "喵~？", t0: stir - 7 * (+Q.get("cu") || 0.5), dir: 1 }; }
  if (Q.has("crit")) { critOn = true; crit = { ...CRITS[+Q.get("crit")], t0: stir - CRITS[+Q.get("crit")].dur * (+Q.get("cu") || 0.45), dir: 1 }; }
  renderList(); draw();
  if (!Q.has("freeze")) requestAnimationFrame(tick);
})();
