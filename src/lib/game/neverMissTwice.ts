import { type LocalDate, toDayNumber, toSortedUniqueDays } from "@/lib/game/dates";

/**
 * Regla "nunca falles dos veces": fallar un día es normal; dos seguidos es la señal de alerta.
 *
 * - `ok`: no hay fallos pendientes (o hoy ya se cumplió).
 * - `at_risk`: se falló ayer; cumplir hoy evita el segundo fallo.
 * - `decaying`: dos o más días seguidos fallados; el edificio se deteriora.
 */
export type HabitHealth = "ok" | "at_risk" | "decaying";

export interface NeverMissTwiceResult {
  status: HabitHealth;
  /** Días seguidos sin cumplir, contados hasta ayer (hoy no cuenta: aún puede cumplirse). */
  consecutiveMisses: number;
}

/** Número de fallos seguidos a partir del cual el hábito se deteriora. */
export const MISSES_TO_DECAY = 2;

/**
 * Estado del hábito en `today`.
 *
 * @param completedDates Días cumplidos (`YYYY-MM-DD`, día local). Se ignoran fechas futuras.
 * @param today Día local actual.
 * @param startDate Día en que se creó el hábito; los días anteriores no cuentan como fallos.
 */
export function getNeverMissTwiceStatus(
  completedDates: readonly LocalDate[],
  today: LocalDate,
  startDate: LocalDate,
): NeverMissTwiceResult {
  const todayNum = toDayNumber(today);
  const startNum = toDayNumber(startDate);
  const pastDays = toSortedUniqueDays(completedDates).filter((d) => d <= todayNum);
  const lastDone = pastDays.at(-1);

  if (lastDone === todayNum) {
    return { status: "ok", consecutiveMisses: 0 };
  }

  // Último día "en regla": el último cumplido, o la víspera del inicio si nunca se cumplió.
  const lastGoodDay = Math.max(lastDone ?? startNum - 1, startNum - 1);
  const consecutiveMisses = Math.max(0, todayNum - 1 - lastGoodDay);

  return { status: statusForMisses(consecutiveMisses), consecutiveMisses };
}

function statusForMisses(misses: number): HabitHealth {
  if (misses >= MISSES_TO_DECAY) return "decaying";
  if (misses === 1) return "at_risk";
  return "ok";
}
