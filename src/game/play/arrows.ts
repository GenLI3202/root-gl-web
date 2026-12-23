/** The arrows at the edge of the screen: one for each thing the player may have to turn to. */
import type { EdgeSpot } from "./edge";

/** The yellow circle of the aim, the hoop, and the planet a press would pluck. */
export type ArrowName = "aim" | "hoop" | "planet";

/** Nearer to the right edge than this, in CSS pixels, a name goes to the left of its arrow. */
const NAME_ROOM = 160;

export class Arrows {
  /** Where each arrow stands now. */
  readonly at: Partial<Record<ArrowName, EdgeSpot | null>> = {};
  private readonly nodes: Record<ArrowName, HTMLElement>;

  constructor(private readonly root: HTMLElement) {
    this.nodes = { aim: this.make("aim"), hoop: this.make("hoop"), planet: this.make("planet") };
  }

  /** Puts arrow `name` at `spot` with `label` beside it; null takes it away. */
  set(name: ArrowName, spot: EdgeSpot | null, label = ""): void {
    const node = this.nodes[name];
    this.at[name] = spot;
    node.hidden = spot === null;
    if (spot === null) return;
    node.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    node.style.setProperty("--zx-turn", `${spot.turn}rad`);
    node.classList.toggle("is-right", spot.x > this.root.clientWidth - NAME_ROOM);
    const words = node.lastElementChild;
    if (words && words.textContent !== label) words.textContent = label;
  }

  /** Takes every arrow away. */
  clear(): void {
    for (const name of Object.keys(this.nodes) as ArrowName[]) this.set(name, null);
  }

  private make(name: ArrowName): HTMLElement {
    const node = document.createElement("div");
    node.className = `zx-arrow zx-arrow-${name}`;
    node.hidden = true;
    const words = document.createElement("span");
    words.className = "zx-arrow-name";
    node.append(document.createElement("i"), words);
    this.root.appendChild(node);
    return node;
  }
}
