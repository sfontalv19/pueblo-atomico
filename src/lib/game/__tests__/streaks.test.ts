import { describe, expect, it } from "vitest";
import { getBestStreak, getCurrentStreak } from "@/lib/game/streaks";

const TODAY = "2026-12-15";

describe("getCurrentStreak", () => {
  it("es 0 sin días cumplidos", () => {
    expect(getCurrentStreak([], TODAY)).toBe(0);
  });

  it("cuenta la racha que termina hoy", () => {
    expect(getCurrentStreak(["2026-12-13", "2026-12-14", "2026-12-15"], TODAY)).toBe(3);
  });

  it("mantiene viva la racha que termina ayer si hoy aún no se cumplió", () => {
    expect(getCurrentStreak(["2026-12-13", "2026-12-14"], TODAY)).toBe(2);
  });

  it("es 0 si el último día cumplido fue anteayer", () => {
    expect(getCurrentStreak(["2026-12-12", "2026-12-13"], TODAY)).toBe(0);
  });

  it("se corta en el primer hueco", () => {
    expect(
      getCurrentStreak(["2026-12-10", "2026-12-11", "2026-12-13", "2026-12-14", "2026-12-15"], TODAY),
    ).toBe(3);
  });

  it("ignora duplicados y orden", () => {
    expect(
      getCurrentStreak(["2026-12-15", "2026-12-14", "2026-12-15", "2026-12-14"], TODAY),
    ).toBe(2);
  });

  it("ignora fechas futuras", () => {
    expect(getCurrentStreak(["2026-12-15", "2026-12-16", "2026-12-17"], TODAY)).toBe(1);
  });

  it("cruza el cambio de año", () => {
    expect(getCurrentStreak(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-01")).toBe(3);
  });

  it("cruza el 29 de febrero de un año bisiesto", () => {
    expect(getCurrentStreak(["2028-02-28", "2028-02-29", "2028-03-01"], "2028-03-01")).toBe(3);
  });

  it("cruza el cambio de horario de verano", () => {
    expect(getCurrentStreak(["2026-03-28", "2026-03-29", "2026-03-30"], "2026-03-30")).toBe(3);
  });

  it("lanza un error con una fecha inválida", () => {
    expect(() => getCurrentStreak(["2026-12-32"], TODAY)).toThrow(RangeError);
    expect(() => getCurrentStreak([], "15/12/2026")).toThrow(RangeError);
  });
});

describe("getBestStreak", () => {
  it("es 0 sin días cumplidos", () => {
    expect(getBestStreak([])).toBe(0);
  });

  it("es 1 con un único día", () => {
    expect(getBestStreak(["2026-12-15"])).toBe(1);
  });

  it("encuentra la racha más larga aunque no sea la actual", () => {
    expect(
      getBestStreak([
        "2026-12-01",
        "2026-12-02",
        "2026-12-03",
        "2026-12-04",
        "2026-12-10",
        "2026-12-14",
        "2026-12-15",
      ]),
    ).toBe(4);
  });

  it("no cuenta duplicados como días extra", () => {
    expect(getBestStreak(["2026-12-01", "2026-12-01", "2026-12-02", "2026-12-02"])).toBe(2);
  });

  it("funciona con fechas desordenadas", () => {
    expect(getBestStreak(["2026-12-03", "2026-12-01", "2026-12-02", "2026-11-20"])).toBe(3);
  });

  it("cruza fin de mes y de año", () => {
    expect(getBestStreak(["2026-11-30", "2026-12-01", "2026-12-31", "2027-01-01", "2027-01-02"])).toBe(
      3,
    );
  });

  it("nunca es menor que la racha actual", () => {
    const dates = ["2026-12-01", "2026-12-05", "2026-12-14", "2026-12-15"];
    expect(getBestStreak(dates)).toBeGreaterThanOrEqual(getCurrentStreak(dates, TODAY));
  });
});
