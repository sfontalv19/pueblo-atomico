import { describe, expect, it } from "vitest";
import {
  BUILDING_LEVELS,
  DAYS_FOR_BIG_HOUSE,
  DAYS_FOR_HOUSE,
  DAYS_FOR_TOWER,
  MAX_LEVEL,
  getBuildingLevel,
  getLevelProgress,
} from "@/lib/game/levels";

describe("BUILDING_LEVELS", () => {
  it("va de terreno a torre con umbrales crecientes", () => {
    expect(BUILDING_LEVELS.map((l) => l.key)).toEqual(["lot", "house", "big_house", "tower"]);
    for (let i = 1; i < BUILDING_LEVELS.length; i++) {
      expect(BUILDING_LEVELS[i].minDays).toBeGreaterThan(BUILDING_LEVELS[i - 1].minDays);
      expect(BUILDING_LEVELS[i].index).toBe(i);
    }
    expect(BUILDING_LEVELS[0].minDays).toBe(0);
    expect(MAX_LEVEL.key).toBe("tower");
  });
});

describe("getBuildingLevel", () => {
  it.each([
    [0, "lot"],
    [DAYS_FOR_HOUSE - 1, "lot"],
    [DAYS_FOR_HOUSE, "house"],
    [DAYS_FOR_BIG_HOUSE - 1, "house"],
    [DAYS_FOR_BIG_HOUSE, "big_house"],
    [DAYS_FOR_TOWER - 1, "big_house"],
    [DAYS_FOR_TOWER, "tower"],
    [1000, "tower"],
  ])("con %i días cumplidos es %s", (days, key) => {
    expect(getBuildingLevel(days).key).toBe(key);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])("rechaza %s", (days) => {
    expect(() => getBuildingLevel(days)).toThrow(RangeError);
  });
});

describe("getLevelProgress", () => {
  it("terreno sin días: 0 % y falta un día para la casa", () => {
    const p = getLevelProgress(0);
    expect(p.level.key).toBe("lot");
    expect(p.nextLevel?.key).toBe("house");
    expect(p.daysToNextLevel).toBe(DAYS_FOR_HOUSE);
    expect(p.progress).toBe(0);
  });

  it("calcula el avance dentro del nivel de casa", () => {
    const days = DAYS_FOR_HOUSE + 5;
    const p = getLevelProgress(days);
    expect(p.level.key).toBe("house");
    expect(p.nextLevel?.key).toBe("big_house");
    expect(p.daysToNextLevel).toBe(DAYS_FOR_BIG_HOUSE - days);
    expect(p.progress).toBeCloseTo(5 / (DAYS_FOR_BIG_HOUSE - DAYS_FOR_HOUSE));
  });

  it("al subir de nivel el progreso vuelve a 0", () => {
    const p = getLevelProgress(DAYS_FOR_BIG_HOUSE);
    expect(p.level.key).toBe("big_house");
    expect(p.progress).toBe(0);
    expect(p.daysToNextLevel).toBe(DAYS_FOR_TOWER - DAYS_FOR_BIG_HOUSE);
  });

  it("en la torre no hay siguiente nivel y el progreso es completo", () => {
    expect(getLevelProgress(DAYS_FOR_TOWER)).toEqual({
      level: MAX_LEVEL,
      nextLevel: null,
      daysToNextLevel: 0,
      progress: 1,
    });
    expect(getLevelProgress(500).progress).toBe(1);
  });

  it("el progreso siempre está entre 0 y 1", () => {
    for (let d = 0; d <= DAYS_FOR_TOWER + 10; d++) {
      const { progress } = getLevelProgress(d);
      expect(progress).toBeGreaterThanOrEqual(0);
      expect(progress).toBeLessThanOrEqual(1);
    }
  });
});
