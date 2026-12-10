import { describe, expect, it } from "vitest";
import {
  championIconUrl,
  championSplashUrl,
  csPerMinute,
  formatDuration,
  formatPoints,
  formatPosition,
  formatRank,
  masteryCrestUrl,
  nextDivision,
  opggUrl,
  tierColor,
} from "./format";

describe("formatDuration", () => {
  it("convierte segundos en minutos:segundos con dos cifras", () => {
    expect(formatDuration(1805)).toBe("30:05");
    expect(formatDuration(59)).toBe("0:59");
  });
});

describe("formatPosition", () => {
  it("traduce las posiciones de Riot y usa un guion si no la conoce", () => {
    expect(formatPosition("BOTTOM")).toBe("ADC");
    expect(formatPosition("")).toBe("—");
  });
});

describe("csPerMinute", () => {
  it("redondea a un decimal", () => {
    expect(csPerMinute(200, 1500)).toBe(8);
    expect(csPerMinute(155, 1800)).toBe(5.2);
  });
});

describe("nextDivision", () => {
  it("sube de división dentro del mismo tier", () => {
    expect(nextDivision("EMERALD", "II")).toBe("Esmeralda I");
  });

  it("pasa al tier siguiente desde la división I", () => {
    expect(nextDivision("GOLD", "I")).toBe("Platino IV");
    expect(nextDivision("DIAMOND", "I")).toBe("Maestro");
  });

  it("no hay división siguiente en Maestro o superior", () => {
    expect(nextDivision("MASTER", "I")).toBeNull();
  });
});

describe("championIconUrl", () => {
  it("usa la clave de Data Dragon para los nombres especiales", () => {
    expect(championIconUrl("Wukong")).toMatch(/\/MonkeyKing\.png$/);
    expect(championIconUrl("Kai'Sa")).toMatch(/\/Kaisa\.png$/);
    expect(championIconUrl("Lee Sin")).toMatch(/\/LeeSin\.png$/);
  });
});

describe("opggUrl", () => {
  it("codifica los espacios y caracteres especiales del Riot ID", () => {
    expect(opggUrl("sopa de macaco", "EUW")).toBe(
      "https://op.gg/lol/summoners/euw/sopa%20de%20macaco-EUW",
    );
    expect(opggUrl("Nüñez", "ES1")).toBe("https://op.gg/lol/summoners/euw/N%C3%BC%C3%B1ez-ES1");
  });
});

describe("championSplashUrl", () => {
  it("usa la clave de Data Dragon del campeón", () => {
    expect(championSplashUrl("Cho'Gath")).toBe(
      "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Chogath_0.jpg",
    );
  });
});

describe("tierColor", () => {
  it("devuelve el color del rango o el dorado si no hay rango", () => {
    expect(tierColor("DIAMOND")).toBe("#6c8cf0");
    expect(tierColor(undefined)).toBe("var(--gold)");
  });
});

describe("formatPoints", () => {
  it("separa los miles con puntos aunque el número tenga solo cuatro cifras", () => {
    expect(formatPoints(1054721)).toBe("1.054.721 pts");
    expect(formatPoints(4500)).toBe("4.500 pts");
  });
});

describe("masteryCrestUrl", () => {
  it("usa el emblema oficial de cada nivel y el del 10 a partir del nivel 10", () => {
    expect(masteryCrestUrl(3)).toMatch(/\/mastery-3\.png$/);
    expect(masteryCrestUrl(10)).toMatch(/\/mastery-10\.png$/);
    expect(masteryCrestUrl(97)).toBe(masteryCrestUrl(10));
  });

  it("nunca pide un emblema por debajo del nivel 1", () => {
    expect(masteryCrestUrl(0)).toBe(masteryCrestUrl(1));
  });
});

describe("formatRank", () => {
  it("junta el tier en español con la división", () => {
    expect(formatRank("EMERALD", "II")).toBe("Esmeralda II");
  });

  it("no muestra división en Maestro o superior", () => {
    expect(formatRank("GRANDMASTER", "I")).toBe("Gran Maestro");
  });
});
