/**
 * The headings of Chinese notes break between words only, like their titles (`Phrased.astro`). A
 * rehype step over the built HTML of each note in `content/posts/zh/`.
 */
import { phrases } from "../utils/phrases";

interface Node {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

/** Code and formulas keep their own breaks */
const LEFT_ALONE = new Set(["code", "pre", "svg", "math"]);

function classesOf(node: Node): string[] {
  const name = node.properties?.className;
  return Array.isArray(name) ? name.map(String) : [];
}

/** Puts a <wbr> between the phrases of every piece of text under a node */
function mark(node: Node): void {
  if (LEFT_ALONE.has(node.tagName ?? "") || classesOf(node).includes("katex")) return;
  node.children = node.children?.flatMap((child) => {
    if (child.type !== "text") {
      mark(child);
      return [child];
    }
    return phrases(child.value ?? "").flatMap((value, i): Node[] => {
      const text = { type: "text", value };
      const wbr: Node = { type: "element", tagName: "wbr", properties: {}, children: [] };
      return i > 0 ? [wbr, text] : [text];
    });
  });
}

function headings(node: Node): void {
  if (node.tagName === "h2" || node.tagName === "h3") {
    node.properties = { ...node.properties, className: [...classesOf(node), "phrased"] };
    mark(node);
  } else {
    node.children?.forEach(headings);
  }
}

export function rehypePhrases() {
  return (tree: Node, file: { path?: string }): void => {
    if (file.path?.replace(/\\/g, "/").includes("/content/posts/zh/")) headings(tree);
  };
}
