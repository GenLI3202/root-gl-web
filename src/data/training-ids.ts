/**
 * Ids for components that can appear more than once on a page (a venue's lesson row shows in
 * the picker and in the venue's section): each call returns a new one.
 */
let count = 0;

export function trainingId(prefix: string): string {
  count += 1;
  return `${prefix}-${count}`;
}
