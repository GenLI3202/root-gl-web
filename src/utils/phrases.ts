/**
 * Where a Chinese title may break. Chinese is written without spaces, so a browser breaks a line
 * between any two characters, and balanced lines often cut a word in two. A title is cut here into
 * phrases, set with <wbr> between them and `word-break: keep-all` (`.phrased` in global.css).
 * The text itself stays as it is, so what is read out, copied or put into meta tags is unchanged.
 */

const HAN = /\p{Script=Han}/u;
/** Words the site uses that the dictionary behind `Intl.Segmenter` takes apart */
const KEPT = ["场站", "储能", "拓扑", "俱乐部", "训练室", "页面", "画法", "出处", "兆瓦", "工商业",
  "专场", "个月", "小模型"];
const AT_KEPT = new RegExp(`(${KEPT.join("|")})`);
/** A line never begins with a closing mark... */
const CLOSING = /^[\p{Pe}\p{Pf}、，。：；？！…—·％%]/u;
/** ...nor does it end with an opening one */
const OPENING = /[\p{Ps}\p{Pi}]$/u;
/** Particles, suffixes and words of place, which belong to the word before them */
const TRAILING = new Set(["的", "了", "着", "吗", "呢", "吧", "么", "地", "得", "值", "性",
  "化", "上", "里", "中", "内"]);
/** A number and what it counts stay together */
const NUMBER = /(?:[一二三四五六七八九十两几这那每半]|\d)$/u;
const COUNTED = new Set(["个", "种", "条", "座", "块", "本", "次", "度", "套", "门", "周", "年",
  "天", "个月", "分钟"]);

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
