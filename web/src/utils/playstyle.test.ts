import { describe, expect, it } from "vitest";
import { bestAndWorstHour, compareMetric, fillHours, formatHour, formatMetric } from "./playstyle";

const hour = (h: number, games: number, winrate: number) => ({
  hour: h,
  games,
  wins: Math.round((games * winrate) / 100),
  winrate,
});

describe("compareMetric", () => {
  it("una subida es mejor si la métrica es de las que interesa subir", () => {
    expect(compareMetric(7.2, 6.5, true)).toBe("better");
  });

  it("en las muertes, subir es peor", () => {
    expect(compareMetric(6, 5, false)).toBe("worse");
    expect(compareMetric(4, 5, false)).toBe("better");
  });

  it("diferencias de menos del 3 % cuentan como iguales", () => {
    expect(compareMetric(51, 50, true)).toBe("same");
  });
});

describe("formatMetric", () => {
  it("usa coma decimal y añade el sufijo", () => {
    expect(formatMetric(53.4, " %")).toBe("53,4 %");
    expect(formatMetric(0.85)).toBe("0,85");
  });
});

describe("formatHour", () => {
  it("rellena con cero", () => {
    expect(formatHour(9)).toBe("09:00");
    expect(formatHour(22)).toBe("22:00");
  });
});

describe("fillHours", () => {
  it("devuelve las 24 horas aunque no haya partidas en algunas", () => {
    const filled = fillHours([hour(9, 3, 100)]);

    expect(filled).toHaveLength(24);
    expect(filled[9].games).toBe(3);
    expect(filled[10]).toEqual({ hour: 10, games: 0, wins: 0, winrate: 0 });
  });
});

describe("bestAndWorstHour", () => {
  it("ignora las horas con pocas partidas", () => {
    const result = bestAndWorstHour([hour(9, 64, 42), hour(22, 40, 58), hour(4, 2, 100)]);

    expect(result?.best.hour).toBe(22);
    expect(result?.worst.hour).toBe(9);
  });

  it("devuelve null si no hay al menos dos horas fiables", () => {
    expect(bestAndWorstHour([hour(9, 64, 42), hour(4, 2, 100)])).toBeNull();
  });
});
