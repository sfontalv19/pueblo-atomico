import { describe, expect, it } from "vitest";
import { toDayNumber, toSortedUniqueDays } from "@/lib/game/dates";

describe("toDayNumber", () => {
  it("días consecutivos difieren en 1", () => {
    expect(toDayNumber("2026-12-16") - toDayNumber("2026-12-15")).toBe(1);
  });

  it("cruza fin de mes, fin de año y 29 de febrero", () => {
    expect(toDayNumber("2026-02-01") - toDayNumber("2026-01-31")).toBe(1);
    expect(toDayNumber("2027-01-01") - toDayNumber("2026-12-31")).toBe(1);
    expect(toDayNumber("2028-03-01") - toDayNumber("2028-02-29")).toBe(1);
  });

  it("no se desplaza en los cambios de horario de verano", () => {
    // Europa (último domingo de marzo) y EE. UU. (segundo domingo de marzo).
    expect(toDayNumber("2026-03-30") - toDayNumber("2026-03-29")).toBe(1);
    expect(toDayNumber("2026-03-09") - toDayNumber("2026-03-08")).toBe(1);
  });

  it.each(["2026-1-01", "20261201", "2026-12-15T00:00:00Z", "", "hoy"])(
    "rechaza el formato inválido %j",
    (input) => {
      expect(() => toDayNumber(input)).toThrow(RangeError);
    },
  );

  it.each(["2026-02-30", "2026-13-01", "2027-02-29", "2026-00-10"])(
    "rechaza la fecha inexistente %s",
    (input) => {
      expect(() => toDayNumber(input)).toThrow(RangeError);
    },
  );
});

describe("toSortedUniqueDays", () => {
  it("ordena y elimina duplicados", () => {
    const days = toSortedUniqueDays(["2026-12-03", "2026-12-01", "2026-12-03", "2026-12-02"]);
    expect(days).toEqual([
      toDayNumber("2026-12-01"),
      toDayNumber("2026-12-02"),
      toDayNumber("2026-12-03"),
    ]);
  });

  it("devuelve una lista vacía si no hay fechas", () => {
    expect(toSortedUniqueDays([])).toEqual([]);
  });
});
