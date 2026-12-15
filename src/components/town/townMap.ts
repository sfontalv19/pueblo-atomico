// Datos y lógica pura del mapa del pueblo (sin canvas ni React), para poder probarlos aislados.

export const TILE_SIZE = 16;

export type Tile = "grass" | "path";

/** Nivel de un edificio: crece a medida que el usuario cumple el hábito. */
export type BuildingLevel = 1 | 2 | 3;

export interface Building {
  id: string;
  level: BuildingLevel;
  /** Esquina superior izquierda, en tiles. */
  col: number;
  row: number;
  /** Tamaño en tiles. */
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export type Direction = "up" | "down" | "left" | "right";

// Leyenda: "." pasto, "#" camino. El camino forma un anillo alrededor de los edificios.
const LAYOUT = [
  "....................",
  "....................",
  "....................",
  "..################..",
  "..#..............#..",
  "..#..............#..",
  "..#..............#..",
  "..#..............#..",
  "..#..............#..",
  "..################..",
  "....................",
  "....................",
] as const;

export const MAP_COLS = LAYOUT[0].length;
export const MAP_ROWS = LAYOUT.length;

export const TOWN_MAP: Tile[][] = LAYOUT.map((line) =>
  Array.from(line, (char) => (char === "#" ? "path" : "grass")),
);

/** Tres edificios de prueba, uno por nivel. */
export const BUILDINGS: Building[] = [
  { id: "choza", level: 1, col: 4, row: 6, width: 2, height: 2 },
  { id: "casa", level: 2, col: 8, row: 5, width: 3, height: 3 },
  { id: "torre", level: 3, col: 13, row: 4, width: 3, height: 4 },
];

/** Esquinas del anillo de camino, en tiles, recorridas en sentido horario. */
export const WALK_LOOP: Point[] = [
  { x: 2, y: 3 },
  { x: 17, y: 3 },
  { x: 17, y: 9 },
  { x: 2, y: 9 },
];

export function tileAt(col: number, row: number): Tile | undefined {
  return TOWN_MAP[row]?.[col];
}

export function loopLength(waypoints: readonly Point[]): number {
  let total = 0;
  for (let i = 0; i < waypoints.length; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    total += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return total;
}

function directionBetween(a: Point, b: Point): Direction {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "right" : "left";
  return dy >= 0 ? "down" : "up";
}

/**
 * Posición tras recorrer `distance` unidades por un circuito cerrado de waypoints.
 * La distancia da la vuelta (también si es negativa).
 */
export function positionOnLoop(
  waypoints: readonly Point[],
  distance: number,
): Point & { direction: Direction } {
  if (waypoints.length === 0) throw new Error("El circuito necesita al menos un punto");
  const total = loopLength(waypoints);
  if (total === 0) return { ...waypoints[0], direction: "down" };

  let remaining = ((distance % total) + total) % total;
  for (let i = 0; i < waypoints.length; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    const segment = Math.hypot(b.x - a.x, b.y - a.y);
    if (segment === 0) continue;
    if (remaining < segment) {
      const t = remaining / segment;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        direction: directionBetween(a, b),
      };
    }
    remaining -= segment;
  }
  // Solo por error de redondeo: volvemos al inicio.
  return { ...waypoints[0], direction: directionBetween(waypoints[0], waypoints[1 % waypoints.length]) };
}
