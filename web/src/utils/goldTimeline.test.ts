import { describe, expect, it } from "vitest";
import {
  formatGoldLead,
  formatMinute,
  goldLimit,
  goldSummary,
  minuteTicks,
  zeroOffset,
} from "./goldTimeline";

describe("formatGoldLead", () => {
  it("pone signo y abrevia los miles", () => {
    expect(formatGoldLead(2300)).toMatch(/^\+2,3\smil$/);
    expect(formatGoldLead(-800)).toBe("−800");
    expect(formatGoldLead(0)).toBe("0");
  });
});

describe("goldLimit", () => {
  it("redondea hacia arriba la mayor ventaja o desventaja al millar", () => {
    expect(
      goldLimit([
        { minute: 0, lead: 0 },
        { minute: 10, lead: 2300 },
        { minute: 20, lead: -4100 },
      ]),
    ).toBe(5000);
  });

  it("nunca devuelve menos de 1000 para que la gráfica no quede plana", () => {
    expect(goldLimit([{ minute: 0, lead: 0 }])).toBe(1000);
  });
});

describe("minuteTicks", () => {
  it("marca cada 5 minutos sin pasarse del final", () => {
    expect(minuteTicks(27.4)).toEqual([0, 5, 10, 15, 20, 25]);
  });
});

describe("formatMinute", () => {
  it("convierte minutos decimales a mm:ss", () => {
    expect(formatMinute(12.5)).toBe("12:30");
    expect(formatMinute(3)).toBe("3:00");
  });
});

describe("goldSummary", () => {
  it("encuentra la mayor ventaja, la mayor desventaja y el final", () => {
    const gold = [
      { minute: 0, lead: 0 },
      { minute: 10, lead: 2000 },
      { minute: 20, lead: -1500 },
      { minute: 25, lead: 500 },
    ];

    expect(goldSummary(gold)).toEqual({
      best: { minute: 10, lead: 2000 },
      worst: { minute: 20, lead: -1500 },
      final: { minute: 25, lead: 500 },
    });
  });
});

describe("zeroOffset", () => {
  const points = (...leads: number[]) => leads.map((lead, minute) => ({ minute, lead }));

  it("calcula en qué parte de la altura de la curva cae el 0", () => {
    expect(zeroOffset(points(0, 3000, -1000))).toBe(0.75);
  });

  it("devuelve 1 si siempre vas por delante y 0 si siempre vas por detrás", () => {
    expect(zeroOffset(points(0, 1000, 2000))).toBe(1);
    expect(zeroOffset(points(0, -1000, -2000))).toBe(0);
  });
});
