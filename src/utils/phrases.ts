/**
 * Where a Chinese title may break. Chinese is written without spaces, so a browser breaks a line
 * between any two characters, and balanced lines often cut a word in two. A title is cut here into
 * phrases, set with <wbr> between them and `word-break: keep-all` (`.phrased` in global.css).
 * The text itself stays as it is, so what is read out, copied or put into meta tags is unchanged.
 */

const HAN = /\p{Script=Han}/u;
/** Words the site uses that the dictionary behind `Intl.Segmenter` takes apart */
const KEPT = [
  // Of the work and of the site
  "场站", "储能", "拓扑", "兆瓦", "工商业", "专场", "小模型", "智能体", "页面", "画法", "出处",
  "编程", "避险", "个月", "试试", "够用", "休息日",
  // Of the rides and the rest of life
  "俱乐部", "训练室", "骑行", "爬坡", "爬升图", "路线单", "复活节", "之旅", "指弹", "天在水",
  // Names
  "李根", "华为", "西门子", "卢舍那", "纽伦堡", "伊萨尔河", "博尔扎诺", "加尔达湖", "萨尔茨堡",
  "格拉茨", "大加那利岛",
];
const AT_KEPT = new RegExp(`(${KEPT.join("|")})`);
/** A line never begins with a closing mark... */
const CLOSING = /^[\p{Pe}\p{Pf}、，。：；？！…—·％%]/u;
/** ...nor does it end with an opening one */
const OPENING = /[\p{Ps}\p{Pi}]$/u;
/** Particles, suffixes and words of place, which belong to the word before them */
const TRAILING = new Set(["的", "了", "着", "吗", "呢", "吧", "么", "地", "得", "值", "性",
  "化", "上", "里", "中", "内", "前", "起"]);
/** Small words that lead, which belong to the word after them. Before a space the browser breaks
 *  all the same, as between 与 and Latin letters */
const LEADING = new Set(["在", "从", "把", "被", "对", "向", "到", "给", "跟", "和", "与", "为",
  "以", "用", "不", "没", "很", "最", "更", "再", "就"]);
/** A number and what it counts stay together */
const NUMBER = /(?:[一二三四五六七八九十两几这那每半]|\d)$/u;
const COUNTED = new Set(["个", "种", "条", "座", "块", "本", "次", "度", "套", "门", "周", "年",
  "月", "天", "个月", "分钟"]);
/** Letters, figures and hyphens side by side, as in D-A-CH */
const LATIN_END = /[A-Za-z0-9-]$/;
const LATIN_START = /^[A-Za-z0-9-]/;

const segmenter = new Intl.Segmenter("zh", { granularity: "word" });

function wordsOf(text: string): string[] {
  return text.split(AT_KEPT).flatMap((piece) => {
    if (KEPT.includes(piece)) return [piece];
    return [...segmenter.segment(piece)].map(({ segment }) => segment);
  });
}

/** Whether no line may break between these two words */
function together(before: string, word: string): boolean {
  // At a space the browser breaks by itself
  if (/\s$/.test(before) || /^\s/.test(word)) return true;
  if (CLOSING.test(word) || OPENING.test(before) || TRAILING.has(word)) return true;
  if (LEADING.has(before)) return true;
  if (LATIN_END.test(before) && LATIN_START.test(word)) return true;
  return NUMBER.test(before) && COUNTED.has(word);
}

/** The phrases of a title, in order; put together they are the title. One part: nothing to mark */
export function phrases(text: string): string[] {
  if (!HAN.test(text)) return [text];
  const parts: string[] = [];
  let before = "";
  for (const word of wordsOf(text)) {
    if (parts.length > 0 && together(before, word)) parts[parts.length - 1] += word;
    else parts.push(word);
    before = word;
  }
  return parts;
}

/** A line of verse breaks only after its marks of punctuation: the dictionary does not know it */
export function clauses(text: string): string[] {
  // Not where a closing mark follows, which would then begin a line
  return text.split(/(?<=[，。；！？])(?![\p{Pe}\p{Pf}])/u);
}
