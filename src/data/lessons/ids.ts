/**
 * The lessons of a course as its front page and its game carry them for their scripts, so that no
 * script brings the texts of the course along: `data-course-ids` on the page's <main>, by their ids, the
 * main way first and then branch by branch (lib/tree/way.ts).
 */
export const writeIds = (groups: readonly (readonly string[])[]): string => groups.map((g) => g.join(" ")).join("|");

export const parseIds = (written: string): string[][] => written.split("|").map((g) => g.split(" ").filter(Boolean));

/** From the page a script runs on */
export const pageIds = (): string[][] => parseIds(document.querySelector<HTMLElement>("[data-course-ids]")?.dataset.courseIds ?? "");
