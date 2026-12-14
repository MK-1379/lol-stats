import { describe, expect, it } from "vitest";
import {
  buildYearGrid,
  busiestMonth,
  formatMonthName,
  longestStreak,
  monthLabels,
  yearsWithActivity,
} from "./activity";

describe("buildYearGrid", () => {
  it("empieza las semanas en lunes y rellena con huecos antes del 1 de enero", () => {
    const weeks = buildYearGrid(2026, new Set(["2026-01-01"]));

    expect(weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(weeks[0][3]).toEqual({ date: "2026-01-01", played: true });
    expect(weeks[0][4]).toEqual({ date: "2026-01-02", played: false });
  });

  it("incluye todos los días del año en semanas completas de 7", () => {
    const weeks = buildYearGrid(2024, new Set());
    const days = weeks.flat().filter(Boolean);

    expect(days).toHaveLength(366);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(days.at(-1)?.date).toBe("2024-12-31");
  });
});

describe("monthLabels", () => {
  it("pone cada mes en la semana que contiene su día 1", () => {
    const labels = monthLabels(buildYearGrid(2026, new Set()));

    expect(labels).toHaveLength(12);
    expect(labels[0]).toEqual({ week: 0, label: "ene" });
    expect(labels[1].week).toBe(4);
  });
});

describe("longestStreak", () => {
  it("cuenta días seguidos aunque lleguen desordenados y cruce de mes", () => {
    expect(longestStreak(["2026-02-01", "2026-01-31", "2026-01-30", "2026-02-05"])).toBe(3);
  });

  it("devuelve 0 sin días", () => {
    expect(longestStreak([])).toBe(0);
  });
});

describe("resúmenes", () => {
  it("lista los años con actividad y el mes con más días", () => {
    const days = ["2025-12-30", "2026-03-01", "2026-03-02", "2026-04-01"];

    expect(yearsWithActivity(days)).toEqual([2025, 2026]);
    expect(busiestMonth(days)).toEqual({ month: "2026-03", days: 2 });
    expect(formatMonthName("2026-03")).toBe("marzo");
  });
});
