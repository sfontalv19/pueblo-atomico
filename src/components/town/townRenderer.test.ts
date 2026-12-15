import { describe, expect, it } from "vitest";
import { createFakeContext } from "./testCanvas";
import { BUILDINGS, MAP_COLS, MAP_ROWS, TILE_SIZE, type Building } from "./townMap";
import {
  NATIVE_HEIGHT,
  NATIVE_WIDTH,
  blitScaled,
  drawBuilding,
  drawCharacter,
  drawTown,
} from "./townRenderer";

describe("townRenderer", () => {
  it("el lienzo nativo mide el mapa en píxeles", () => {
    expect(NATIVE_WIDTH).toBe(MAP_COLS * TILE_SIZE);
    expect(NATIVE_HEIGHT).toBe(MAP_ROWS * TILE_SIZE);
  });

  it("drawTown pinta un tile de 16x16 por cada celda del mapa", () => {
    const { ctx, as2d } = createFakeContext();
    drawTown(as2d, []);
    const tiles = ctx.fillRect.mock.calls.filter(([, , w, h]) => w === TILE_SIZE && h === TILE_SIZE);
    expect(tiles).toHaveLength(MAP_COLS * MAP_ROWS);
  });

  it("drawTown es determinista (sin parpadeo entre renders)", () => {
    const a = createFakeContext();
    const b = createFakeContext();
    drawTown(a.as2d, BUILDINGS);
    drawTown(b.as2d, BUILDINGS);
    expect(a.ctx.fillRect.mock.calls).toEqual(b.ctx.fillRect.mock.calls);
  });

  it.each([1, 2, 3] as const)("el edificio de nivel %i no se sale de su área (salvo la sombra)", (level) => {
    const building = BUILDINGS.find((b) => b.level === level) as Building;
    const { ctx, as2d } = createFakeContext();
    drawBuilding(as2d, building);
    const [, ...parts] = ctx.fillRect.mock.calls; // la primera llamada es la sombra
    const left = building.col * TILE_SIZE;
    const top = building.row * TILE_SIZE;
    for (const [x, y, w, h] of parts) {
      expect(x).toBeGreaterThanOrEqual(left);
      expect(y).toBeGreaterThanOrEqual(top);
      expect(x + w).toBeLessThanOrEqual(left + building.width * TILE_SIZE);
      expect(y + h).toBeLessThanOrEqual(top + building.height * TILE_SIZE);
    }
  });

  it("los edificios de más nivel tienen más detalle", () => {
    const counts = ([1, 2, 3] as const).map((level) => {
      const { ctx, as2d } = createFakeContext();
      drawBuilding(as2d, BUILDINGS.find((b) => b.level === level) as Building);
      return ctx.fillRect.mock.calls.length;
    });
    expect(counts[0]).toBeLessThan(counts[1]);
    expect(counts[1]).toBeLessThan(counts[2]);
  });

  it("el personaje rebota un píxel al alternar el paso", () => {
    const still = createFakeContext();
    const bounce = createFakeContext();
    drawCharacter(still.as2d, 2, 3, "right", 0);
    drawCharacter(bounce.as2d, 2, 3, "right", 1);
    // La segunda llamada es el contorno del cuadrado.
    expect(bounce.ctx.fillRect.mock.calls[1][1]).toBe(still.ctx.fillRect.mock.calls[1][1] - 1);
  });

  it("el personaje se dibuja dentro de su tile", () => {
    const { ctx, as2d } = createFakeContext();
    drawCharacter(as2d, 5, 4, "down", 0);
    for (const [x, y, w, h] of ctx.fillRect.mock.calls) {
      expect(x).toBeGreaterThanOrEqual(5 * TILE_SIZE);
      expect(y).toBeGreaterThanOrEqual(4 * TILE_SIZE);
      expect(x + w).toBeLessThanOrEqual(6 * TILE_SIZE);
      expect(y + h).toBeLessThanOrEqual(5 * TILE_SIZE);
    }
  });

  it("blitScaled amplía sin suavizado", () => {
    const { ctx, as2d } = createFakeContext();
    const source = {} as CanvasImageSource;
    blitScaled(as2d, source, 3);
    expect(ctx.imageSmoothingEnabled).toBe(false);
    expect(ctx.drawImage).toHaveBeenCalledWith(
      source, 0, 0, NATIVE_WIDTH, NATIVE_HEIGHT, 0, 0, NATIVE_WIDTH * 3, NATIVE_HEIGHT * 3,
    );
  });
});
