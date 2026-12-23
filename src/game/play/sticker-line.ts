/**
 * Puts stickers up one at a time: each stays for a while, then after a short gap the next in
 * line comes in, in the order they were added.
 */
export class StickerLine<T> {
  private readonly waiting: T[] = [];
  /** A sticker is up, or the gap after it runs: a new one waits its turn. */
  private busy = false;
  /** The sticker that is up, if any. */
  private up: { item: T } | null = null;
  private held = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly show: (item: T) => void,
    private readonly hide: () => void,
    private readonly seconds: number,
    private readonly gapSeconds = 0.3,
  ) {}

  add(item: T): void {
    if (this.busy || this.held) {
      this.waiting.push(item);
      return;
    }
    this.put(item);
  }

  /** While held nothing is up: a sticker that was goes back to the head of the line. */
  hold(on: boolean): void {
    if (on === this.held) return;
    this.held = on;
    if (!on) {
      this.next();
      return;
    }
    clearTimeout(this.timer);
    if (this.up) {
      this.waiting.unshift(this.up.item);
      this.up = null;
      this.hide();
    }
  }

  dispose(): void {
    clearTimeout(this.timer);
    this.waiting.length = 0;
    this.busy = false;
  }

  private put(item: T): void {
    this.busy = true;
    this.up = { item };
    this.show(item);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.up = null;
      this.hide();
      this.timer = setTimeout(() => this.next(), this.gapSeconds * 1000);
    }, this.seconds * 1000);
  }

  private next(): void {
    const item = this.waiting.shift();
    if (item === undefined) this.busy = false;
    else this.put(item);
  }
}
