import { describe, expect, it } from "vitest";
import { normalizeSearch, searchChampions } from "./search";

const champions = [
  { key: "Ahri", name: "Ahri" },
  { key: "Kaisa", name: "Kai'Sa" },
  { key: "Kayle", name: "Kayle" },
  { key: "MonkeyKing", name: "Wukong" },
  { key: "Nunu", name: "Nunu & Willump" },
  { key: "Rakan", name: "Rakan" },
];

describe("normalizeSearch", () => {
  it("quita tildes, apóstrofos, espacios y mayúsculas", () => {
    expect(normalizeSearch("Kai'Sa")).toBe("kaisa");
    expect(normalizeSearch("Nunu & Willump")).toBe("nunuwillump");
    expect(normalizeSearch("Évelynn")).toBe("evelynn");
  });
});

describe("searchChampions", () => {
  it("encuentra un campeón aunque no escribas el apóstrofo", () => {
    expect(searchChampions(champions, "kais")).toEqual([{ key: "Kaisa", name: "Kai'Sa" }]);
  });

  it("pone primero los que empiezan por el texto y después los que lo contienen", () => {
    expect(searchChampions(champions, "ka").map((champion) => champion.name)).toEqual([
      "Kai'Sa",
      "Kayle",
      "Rakan",
    ]);
  });

  it("también busca por la clave interna", () => {
    expect(searchChampions(champions, "monkey")).toEqual([{ key: "MonkeyKing", name: "Wukong" }]);
  });

  it("no devuelve nada si la búsqueda está vacía", () => {
    expect(searchChampions(champions, "  ")).toEqual([]);
  });

  it("respeta el límite de resultados", () => {
    expect(searchChampions(champions, "a", 2)).toHaveLength(2);
  });
});
