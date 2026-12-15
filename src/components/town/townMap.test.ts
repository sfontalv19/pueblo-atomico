import { describe, expect, it } from "vitest";
import {
  BUILDINGS,
  MAP_COLS,
  MAP_ROWS,
  TOWN_MAP,
  WALK_LOOP,
  loopLength,
  positionOnLoop,
  tileAt,
} from "./townMap";

const square = [
  { x: 0, y: 0 },
  { x: 4, y: 0 },
  { x: 4, y: 2 },
  { x: 0, y: 2 },
];

describe("mapa del pueblo", () => {
  it("es rectangular", () => {
    expect(TOWN_MAP).toHaveLength(MAP_ROWS);
    for (const row of TOWN_MAP) expect(row).toHaveLength(MAP_COLS);
  });

  it("tiene pasto y camino", () => {
    expect(tileAt(0, 0)).toBe("grass");
    expect(tileAt(2, 3)).toBe("path");
    expect(tileAt(-1, 0)).toBeUndefined();
    expect(tileAt(0, MAP_ROWS)).toBeUndefined();
  });

  it("tiene tres edificios de niveles distintos", () => {
    expect(BUILDINGS.map((b) => b.level).sort()).toEqual([1, 2, 3]);
  });

  it("los edificios caben en el mapa y se levantan solo sobre pasto", () => {
    for (const b of BUILDINGS) {
      for (let r = b.row; r < b.row + b.height; r++) {
        for (let c = b.col; c < b.col + b.width; c++) {
          expect(tileAt(c, r), `${b.id} en (${c}, ${r})`).toBe("grass");
        }
      }
    }
  });

  it("todo el recorrido del personaje va por el camino", () => {
    const total = loopLength(WALK_LOOP);
    for (let d = 0; d < total; d += 0.25) {
      const p = positionOnLoop(WALK_LOOP, d);
      expect(tileAt(Math.round(p.x), Math.round(p.y)), `distancia ${d}`).toBe("path");
    }
  });
});

describe("loopLength", () => {
  it("suma los segmentos incluido el de cierre", () => {
    expect(loopLength(square)).toBe(12);
  });
});

describe("positionOnLoop", () => {
  it("empieza en el primer punto", () => {
    expect(positionOnLoop(square, 0)).toEqual({ x: 0, y: 0, direction: "right" });
  });

  it("interpola dentro de un segmento", () => {
    expect(positionOnLoop(square, 1.5)).toMatchObject({ x: 1.5, y: 0 });
  });

  it("cambia de dirección en las esquinas", () => {
    expect(positionOnLoop(square, 4)).toEqual({ x: 4, y: 0, direction: "down" });
    expect(positionOnLoop(square, 7)).toEqual({ x: 3, y: 2, direction: "left" });
    expect(positionOnLoop(square, 11)).toEqual({ x: 0, y: 1, direction: "up" });
  });

  it("da la vuelta al completar el circuito", () => {
    expect(positionOnLoop(square, 12)).toEqual(positionOnLoop(square, 0));
    expect(positionOnLoop(square, 25)).toEqual(positionOnLoop(square, 1));
  });

  it("acepta distancias negativas", () => {
    expect(positionOnLoop(square, -1)).toEqual(positionOnLoop(square, 11));
  });

  it("con un solo punto se queda quieto", () => {
    expect(positionOnLoop([{ x: 3, y: 3 }], 10)).toEqual({ x: 3, y: 3, direction: "down" });
  });

  it("falla sin puntos", () => {
    expect(() => positionOnLoop([], 0)).toThrow();
  });
});
