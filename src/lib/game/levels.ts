/**
 * Niveles de edificio: cada día cumplido es un "voto" por la identidad del hábito y hace crecer el
 * edificio. El nivel depende del total de días cumplidos (no de la racha), así que fallar no
 * destruye lo construido.
 */

export type BuildingLevelKey = "lot" | "house" | "big_house" | "tower";

export interface BuildingLevel {
  /** Índice del nivel, empezando en 0. */
  index: number;
  key: BuildingLevelKey;
  /** Nombre para la UI. */
  name: string;
  /** Días cumplidos necesarios para alcanzar este nivel. */
  minDays: number;
}

/** Días cumplidos para pasar de terreno a casa: el primer voto ya levanta algo. */
export const DAYS_FOR_HOUSE = 1;
/** Días cumplidos para la casa grande: unas tres semanas de votos. */
export const DAYS_FOR_BIG_HOUSE = 21;
/** Días cumplidos para la torre: ~66 días, la media que tarda un hábito en automatizarse. */
export const DAYS_FOR_TOWER = 66;

export const BUILDING_LEVELS: readonly BuildingLevel[] = [
  { index: 0, key: "lot", name: "Terreno", minDays: 0 },
  { index: 1, key: "house", name: "Casa", minDays: DAYS_FOR_HOUSE },
  { index: 2, key: "big_house", name: "Casa grande", minDays: DAYS_FOR_BIG_HOUSE },
  { index: 3, key: "tower", name: "Torre", minDays: DAYS_FOR_TOWER },
];

export const MAX_LEVEL: BuildingLevel = BUILDING_LEVELS[BUILDING_LEVELS.length - 1];

function assertValidDays(completedDays: number): void {
  if (!Number.isInteger(completedDays) || completedDays < 0) {
    throw new RangeError(
      `completedDays debe ser un entero >= 0, se recibió ${completedDays}`,
    );
  }
}

/** Nivel del edificio según el total de días cumplidos. */
export function getBuildingLevel(completedDays: number): BuildingLevel {
  assertValidDays(completedDays);
  let current = BUILDING_LEVELS[0];
  for (const level of BUILDING_LEVELS) {
    if (completedDays >= level.minDays) current = level;
  }
  return current;
}

export interface LevelProgress {
  level: BuildingLevel;
  /** Siguiente nivel, o `null` si ya es una torre. */
  nextLevel: BuildingLevel | null;
  /** Días que faltan para el siguiente nivel (0 en el nivel máximo). */
  daysToNextLevel: number;
  /** Avance dentro del nivel actual, de 0 a 1 (1 en el nivel máximo). */
  progress: number;
}

/** Nivel actual y avance hacia el siguiente, para la barra de progreso del edificio. */
export function getLevelProgress(completedDays: number): LevelProgress {
  const level = getBuildingLevel(completedDays);
  const nextLevel = BUILDING_LEVELS[level.index + 1] ?? null;
  if (!nextLevel) {
    return { level, nextLevel: null, daysToNextLevel: 0, progress: 1 };
  }
  const span = nextLevel.minDays - level.minDays;
  return {
    level,
    nextLevel,
    daysToNextLevel: nextLevel.minDays - completedDays,
    progress: (completedDays - level.minDays) / span,
  };
}
