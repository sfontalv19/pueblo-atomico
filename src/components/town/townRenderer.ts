// Dibujo del pueblo con Canvas 2D, solo con rectángulos de colores (aún sin sprites).
// Todo se dibuja a resolución nativa (1 unidad = 1 píxel del pixel art).

import {
  MAP_COLS,
  MAP_ROWS,
  TILE_SIZE,
  TOWN_MAP,
  type Building,
  type Direction,
  type Tile,
} from "./townMap";

export const NATIVE_WIDTH = MAP_COLS * TILE_SIZE;
export const NATIVE_HEIGHT = MAP_ROWS * TILE_SIZE;

const COLORS = {
  grass: "#5a9e3a",
  grassDark: "#4a8a2f",
  grassLight: "#7cc04f",
  flower: "#f4e36b",
  path: "#c9a26b",
  pathDark: "#a9834f",
  pathLight: "#dcbb88",
  shadow: "rgba(0, 0, 0, 0.25)",
  outline: "#2b1d14",
} as const;

/** Hash entero determinista para decorar los tiles sin parpadeo entre frames. */
function hash(a: number, b: number, c = 0): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function rect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawTile(ctx: CanvasRenderingContext2D, tile: Tile, col: number, row: number) {
  const x = col * TILE_SIZE;
  const y = row * TILE_SIZE;
  const isGrass = tile === "grass";
  rect(ctx, isGrass ? COLORS.grass : COLORS.path, x, y, TILE_SIZE, TILE_SIZE);

  // Motas para que el suelo no sea plano.
  for (let i = 0; i < 6; i++) {
    const h = hash(col, row, i);
    const px = x + (h % TILE_SIZE);
    const py = y + ((h >>> 8) % TILE_SIZE);
    if (isGrass) {
      rect(ctx, i % 2 ? COLORS.grassDark : COLORS.grassLight, px, py, 1, 2);
    } else {
      rect(ctx, i % 2 ? COLORS.pathDark : COLORS.pathLight, px, py, 2, 1);
    }
  }
  if (isGrass && hash(col, row, 99) % 7 === 0) {
    const h = hash(row, col, 7);
    rect(ctx, COLORS.flower, x + 3 + (h % 10), y + 3 + ((h >>> 4) % 10), 2, 2);
  }
}

/** Tejado escalonado: filas cada vez más estrechas hacia arriba. */
function drawSteppedRoof(
  ctx: CanvasRenderingContext2D,
  color: string,
  trim: string,
  x: number,
  baseY: number,
  width: number,
  steps: number,
) {
  for (let i = 0; i < steps; i++) {
    const inset = i * 2;
    const y = baseY - (i + 1) * 3;
    rect(ctx, color, x + inset, y, width - inset * 2, 3);
    rect(ctx, trim, x + inset, y + 2, width - inset * 2, 1);
  }
}

function drawWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  rect(ctx, COLORS.outline, x, y, 6, 6);
  rect(ctx, "#ffe9a3", x + 1, y + 1, 4, 4);
  rect(ctx, COLORS.outline, x + 3, y + 1, 1, 4);
}

function drawDoor(ctx: CanvasRenderingContext2D, x: number, bottom: number, w = 6, h = 9) {
  rect(ctx, COLORS.outline, x, bottom - h, w, h);
  rect(ctx, "#7a4a24", x + 1, bottom - h + 1, w - 2, h - 1);
  rect(ctx, "#f1c84b", x + w - 3, bottom - Math.ceil(h / 2), 1, 1);
}

export function drawBuilding(ctx: CanvasRenderingContext2D, b: Building) {
  const x = b.col * TILE_SIZE;
  const y = b.row * TILE_SIZE;
  const w = b.width * TILE_SIZE;
  const h = b.height * TILE_SIZE;
  const bottom = y + h;

  rect(ctx, COLORS.shadow, x + 2, bottom - 3, w, 4);

  if (b.level === 1) {
    // Choza de madera con techo de paja.
    const wallTop = y + 14;
    rect(ctx, COLORS.outline, x + 2, wallTop, w - 4, bottom - wallTop - 1);
    rect(ctx, "#9c6a3c", x + 3, wallTop + 1, w - 6, bottom - wallTop - 3);
    for (let ly = wallTop + 4; ly < bottom - 2; ly += 4) rect(ctx, "#7f532c", x + 3, ly, w - 6, 1);
    drawSteppedRoof(ctx, "#e2c05a", "#b8952f", x, wallTop + 2, w, 5);
    drawDoor(ctx, x + w / 2 - 3, bottom - 2);
    return;
  }

  if (b.level === 2) {
    // Casa de muros claros, techo rojo y chimenea.
    const wallTop = y + 20;
    rect(ctx, "#5b5b5b", x + w - 14, y + 4, 6, 12);
    rect(ctx, "#7a7a7a", x + w - 13, y + 4, 4, 2);
    rect(ctx, COLORS.outline, x + 3, wallTop, w - 6, bottom - wallTop - 1);
    rect(ctx, "#efe0c4", x + 4, wallTop + 1, w - 8, bottom - wallTop - 3);
    drawSteppedRoof(ctx, "#c4473a", "#8f2f27", x, wallTop + 2, w, 7);
    drawWindow(ctx, x + 8, wallTop + 6);
    drawWindow(ctx, x + w - 14, wallTop + 6);
    drawDoor(ctx, x + w / 2 - 3, bottom - 2, 7, 11);
    return;
  }

  // Nivel 3: torre de piedra con techo azul y bandera.
  const wallTop = y + 22;
  rect(ctx, COLORS.outline, x + w / 2, y + 1, 1, 10);
  rect(ctx, "#f2f2f2", x + w / 2 + 1, y + 1, 7, 4);
  rect(ctx, COLORS.outline, x + 3, wallTop, w - 6, bottom - wallTop - 1);
  rect(ctx, "#9aa3ad", x + 4, wallTop + 1, w - 8, bottom - wallTop - 3);
  for (let ly = wallTop + 5; ly < bottom - 3; ly += 5) {
    rect(ctx, "#7d858f", x + 4, ly, w - 8, 1);
    const offset = (ly / 5) % 2 ? 6 : 12;
    for (let lx = x + 4 + offset; lx < x + w - 4; lx += 12) rect(ctx, "#7d858f", lx, ly - 4, 1, 4);
  }
  drawSteppedRoof(ctx, "#3f6fb5", "#2b4f87", x, wallTop + 2, w, 8);
  drawWindow(ctx, x + 9, wallTop + 7);
  drawWindow(ctx, x + w - 15, wallTop + 7);
  drawWindow(ctx, x + 9, wallTop + 20);
  drawWindow(ctx, x + w - 15, wallTop + 20);
  drawDoor(ctx, x + w / 2 - 4, bottom - 2, 8, 12);
}

/** Dibuja el suelo y los edificios (la parte estática del pueblo). */
export function drawTown(ctx: CanvasRenderingContext2D, buildings: readonly Building[]) {
  for (let row = 0; row < MAP_ROWS; row++) {
    for (let col = 0; col < MAP_COLS; col++) {
      drawTile(ctx, TOWN_MAP[row][col], col, row);
    }
  }
  // De arriba abajo para que los edificios de más abajo queden delante.
  [...buildings]
    .sort((a, b) => a.row + a.height - (b.row + b.height))
    .forEach((b) => drawBuilding(ctx, b));
}

/**
 * Personaje: un cuadrado de 10x10 (pelo, cara, camiseta) centrado en el tile.
 * `x`/`y` en tiles; `step` alterna para el rebote al caminar.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  direction: Direction,
  step: number,
) {
  const bob = step % 2;
  const px = Math.round(x * TILE_SIZE) + 3;
  const py = Math.round(y * TILE_SIZE) + 3 - bob;

  rect(ctx, COLORS.shadow, px, Math.round(y * TILE_SIZE) + 12, 10, 2);
  rect(ctx, COLORS.outline, px - 1, py - 1, 12, 12);
  rect(ctx, "#f2c49b", px, py, 10, 10); // piel
  rect(ctx, "#4a2c1a", px, py, 10, 3); // pelo
  rect(ctx, "#3d7dd8", px, py + 7, 10, 3); // camiseta

  if (direction !== "up") {
    const eyeShift = direction === "left" ? -1 : direction === "right" ? 1 : 0;
    rect(ctx, COLORS.outline, px + 3 + eyeShift, py + 4, 1, 2);
    rect(ctx, COLORS.outline, px + 6 + eyeShift, py + 4, 1, 2);
  } else {
    rect(ctx, "#4a2c1a", px, py + 3, 10, 3); // de espaldas: solo pelo
  }
}

/**
 * Copia el lienzo nativo al visible ampliado `scale` veces, sin suavizado, para que
 * cada píxel del pixel art se vea como un bloque nítido.
 */
export function blitScaled(
  target: CanvasRenderingContext2D,
  source: CanvasImageSource,
  scale: number,
) {
  target.imageSmoothingEnabled = false;
  target.clearRect(0, 0, NATIVE_WIDTH * scale, NATIVE_HEIGHT * scale);
  target.drawImage(source, 0, 0, NATIVE_WIDTH, NATIVE_HEIGHT, 0, 0, NATIVE_WIDTH * scale, NATIVE_HEIGHT * scale);
}
