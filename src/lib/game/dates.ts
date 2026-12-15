/**
 * Utilidades de fechas para la lógica del juego.
 *
 * Todas las fechas son días **locales** del usuario en formato `YYYY-MM-DD` (igual que `HabitLog.date`).
 * Se convierten a un número de día (días desde la época Unix) usando UTC solo como aritmética, de modo
 * que los cambios de horario de verano no desplazan ningún día.
 */

/** Día local del usuario en formato `YYYY-MM-DD`. */
export type LocalDate = string;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Convierte `YYYY-MM-DD` en un número de día entero. Lanza un error si la fecha no es válida. */
export function toDayNumber(date: LocalDate): number {
  const match = DATE_PATTERN.exec(date);
  if (!match) {
    throw new RangeError(`Fecha inválida (se esperaba YYYY-MM-DD): "${date}"`);
  }
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  // Rechaza fechas que Date "corrige" en silencio, como 2026-02-30.
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`Fecha inexistente: "${date}"`);
  }
  return Math.round(ms / MS_PER_DAY);
}

/** Convierte una lista de fechas en números de día únicos y ordenados de forma ascendente. */
export function toSortedUniqueDays(dates: readonly LocalDate[]): number[] {
  return [...new Set(dates.map(toDayNumber))].sort((a, b) => a - b);
}
