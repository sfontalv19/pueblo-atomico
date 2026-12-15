import { type LocalDate, toDayNumber, toSortedUniqueDays } from "@/lib/game/dates";

/**
 * Racha actual: días consecutivos cumplidos que terminan hoy o ayer.
 *
 * Si hoy aún no se cumplió, la racha que termina ayer sigue viva (el día no ha terminado).
 * Las fechas futuras respecto a `today` se ignoran. Acepta fechas duplicadas y desordenadas.
 */
export function getCurrentStreak(completedDates: readonly LocalDate[], today: LocalDate): number {
  const todayNum = toDayNumber(today);
  const done = new Set(toSortedUniqueDays(completedDates));

  let cursor = done.has(todayNum) ? todayNum : todayNum - 1;
  let streak = 0;
  while (done.has(cursor)) {
    streak++;
    cursor--;
  }
  return streak;
}

/** Mejor racha histórica: la secuencia más larga de días consecutivos cumplidos. */
export function getBestStreak(completedDates: readonly LocalDate[]): number {
  const days = toSortedUniqueDays(completedDates);
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1;
    if (run > best) best = run;
  }
  return best;
}
