import { LESSONS, type Lesson } from "./content";

/** Lessons anyone may open before finishing the one before: greetings do not need the whole alphabet. */
const ALWAYS_OPEN = new Set(["saludos"]);

/** The path as the learner sees it: the slang lesson exists only with the Palabrotas switch on. */
export const pathFor = (swearing: boolean) => LESSONS.filter((l) => !l.adult || swearing);

export type Access = { state: "open" } | { state: "hidden" } | { state: "locked"; after: Lesson };

/** One rule for the home page and for a lesson opened by its address. */
export function accessTo(id: string, completed: string[], swearing: boolean): Access {
  const path = pathFor(swearing);
  const i = path.findIndex((l) => l.id === id);
  const lesson = path[i];
  if (!lesson) return { state: "hidden" };
  const before = path[i - 1];
  if (!before || lesson.adult || ALWAYS_OPEN.has(id) || completed.includes(id) || completed.includes(before.id)) return { state: "open" };
  return { state: "locked", after: before };
}
