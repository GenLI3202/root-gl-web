/** What has the keyboard: nothing of the page's, a control that is pressed, or one that is typed in. */
export type FocusKind = "none" | "button" | "text";

/** Input types that are pressed, not typed in. */
const PRESSED_INPUTS = ["button", "submit", "reset", "checkbox", "radio", "range", "color", "file", "image"];

/** Keys that press the control the keyboard is on. */
const PRESS_KEYS = ["Space", "Enter", "NumpadEnter"];

/** Says what kind of control a key event was sent to, from the event's target. */
export function focusKind(target: unknown): FocusKind {
  const element = target as { tagName?: unknown; type?: unknown; isContentEditable?: unknown } | null;
  if (!element || typeof element.tagName !== "string") return "none";
  const tag = element.tagName.toUpperCase();
  if (element.isContentEditable === true || tag === "TEXTAREA" || tag === "SELECT") return "text";
  if (tag === "INPUT") return PRESSED_INPUTS.includes(String(element.type)) ? "button" : "text";
  return tag === "BUTTON" || tag === "A" || tag === "SUMMARY" ? "button" : "none";
}

/**
 * True when a key is the game's to read. Tab always moves the keyboard through the page; on a
 * button or a link, Space and Enter press it; where text is typed, every key is the text's.
 */
export function isGameKey(code: string, focus: FocusKind): boolean {
  if (code === "Tab" || focus === "text") return false;
  return focus === "none" || !PRESS_KEYS.includes(code);
}
