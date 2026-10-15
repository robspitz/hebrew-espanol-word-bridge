// Spaced repetition (SM-2 variant). Grades: 0 otra vez, 1 difícil, 2 bien, 3 fácil.
export type Grade = 0 | 1 | 2 | 3;
export type SrsCard = { ease: number; interval: number; reps: number; due: number; lapses: number };

export const DAY = 86_400_000;
export const MIN = 60_000;

export const newCard = (now: number): SrsCard => ({ ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0 });

export function schedule(c: SrsCard, grade: Grade, now: number): SrsCard {
  if (grade === 0) {
    return { ...c, reps: 0, interval: 0, lapses: c.lapses + 1, ease: Math.max(1.3, c.ease - 0.2), due: now + 10 * MIN };
  }
  const ease = Math.max(1.3, c.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0));
  let interval: number;
  if (c.reps === 0) interval = grade === 3 ? 4 : 1;
  else if (c.reps === 1) interval = grade === 1 ? 3 : grade === 3 ? 8 : 6;
  else if (grade === 1) interval = Math.max(c.interval + 1, Math.round(c.interval * 1.2));
  else interval = Math.round(c.interval * c.ease * (grade === 3 ? 1.3 : 1));
  return { ease, interval, reps: c.reps + 1, lapses: c.lapses, due: now + interval * DAY };
}
