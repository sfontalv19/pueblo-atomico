import { describe, expect, it } from "vitest";
import { MISSES_TO_DECAY, getNeverMissTwiceStatus } from "@/lib/game/neverMissTwice";

const TODAY = "2026-12-15";
const START = "2026-12-01";

describe("getNeverMissTwiceStatus", () => {
  it("ok si hoy ya se cumplió", () => {
    expect(getNeverMissTwiceStatus(["2026-12-15"], TODAY, START)).toEqual({
      status: "ok",
      consecutiveMisses: 0,
    });
  });

  it("ok si se cumplió ayer y hoy todavía no (el día no ha terminado)", () => {
    expect(getNeverMissTwiceStatus(["2026-12-14"], TODAY, START)).toEqual({
      status: "ok",
      consecutiveMisses: 0,
    });
  });

  it("en riesgo tras una falla (ayer sin cumplir)", () => {
    expect(getNeverMissTwiceStatus(["2026-12-13"], TODAY, START)).toEqual({
      status: "at_risk",
      consecutiveMisses: 1,
    });
  });

  it("deteriorándose tras dos fallas seguidas", () => {
    expect(getNeverMissTwiceStatus(["2026-12-12"], TODAY, START)).toEqual({
      status: "decaying",
      consecutiveMisses: MISSES_TO_DECAY,
    });
  });

  it("sigue deteriorándose con más fallas y las cuenta", () => {
    expect(getNeverMissTwiceStatus(["2026-12-05"], TODAY, START)).toEqual({
      status: "decaying",
      consecutiveMisses: 9,
    });
  });

  it("cumplir hoy tras dos fallas vuelve a ok", () => {
    expect(getNeverMissTwiceStatus(["2026-12-10", "2026-12-15"], TODAY, START).status).toBe("ok");
  });

  it("una falla aislada en el pasado no afecta si después se cumplió", () => {
    const dates = ["2026-12-10", "2026-12-12", "2026-12-13", "2026-12-14"];
    expect(getNeverMissTwiceStatus(dates, TODAY, START).status).toBe("ok");
  });

  describe("hábito recién creado", () => {
    it("ok el día de creación aunque no haya días cumplidos", () => {
      expect(getNeverMissTwiceStatus([], TODAY, TODAY)).toEqual({
        status: "ok",
        consecutiveMisses: 0,
      });
    });

    it("en riesgo si se creó ayer y nunca se cumplió", () => {
      expect(getNeverMissTwiceStatus([], TODAY, "2026-12-14").status).toBe("at_risk");
    });

    it("deteriorándose si se creó hace dos días y nunca se cumplió", () => {
      expect(getNeverMissTwiceStatus([], TODAY, "2026-12-13")).toEqual({
        status: "decaying",
        consecutiveMisses: 2,
      });
    });

    it("los días anteriores a la creación no cuentan como fallos", () => {
      // Último cumplido hace mucho (p. ej. importado), pero el hábito se recreó ayer.
      expect(getNeverMissTwiceStatus(["2026-11-01"], TODAY, "2026-12-14").consecutiveMisses).toBe(1);
    });

    it("ok si la fecha de inicio es futura", () => {
      expect(getNeverMissTwiceStatus([], TODAY, "2026-12-20").status).toBe("ok");
    });
  });

  it("ignora fechas futuras al buscar el último día cumplido", () => {
    expect(getNeverMissTwiceStatus(["2026-12-12", "2026-12-16"], TODAY, START).status).toBe(
      "decaying",
    );
  });

  it("ignora duplicados y orden", () => {
    expect(
      getNeverMissTwiceStatus(["2026-12-14", "2026-12-02", "2026-12-14"], TODAY, START).status,
    ).toBe("ok");
  });

  it("cuenta bien a través del cambio de año", () => {
    expect(getNeverMissTwiceStatus(["2026-12-30"], "2027-01-01", START)).toEqual({
      status: "at_risk",
      consecutiveMisses: 1,
    });
  });

  it("cuenta bien a través del cambio de horario de verano", () => {
    expect(getNeverMissTwiceStatus(["2026-03-28"], "2026-03-30", "2026-03-01").status).toBe(
      "at_risk",
    );
  });

  it("lanza un error con fechas inválidas", () => {
    expect(() => getNeverMissTwiceStatus([], "2026-12-15", "ayer")).toThrow(RangeError);
    expect(() => getNeverMissTwiceStatus(["x"], TODAY, START)).toThrow(RangeError);
  });
});
