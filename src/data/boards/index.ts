/** The problems of all three boards and our way up each of them */
import { KILTER_BETAS, KILTER_PROBLEMS } from "./kilter";
import { MOON_BETAS, MOON_PROBLEMS } from "./moon";
import { TENSION_BETAS, TENSION_PROBLEMS } from "./tension";
import type { Beta, Problem } from "./types";

export const PROBLEMS: readonly Problem[] = [...MOON_PROBLEMS, ...KILTER_PROBLEMS, ...TENSION_PROBLEMS];
export const BETAS: Readonly<Record<string, Beta>> = { ...MOON_BETAS, ...KILTER_BETAS, ...TENSION_BETAS };
