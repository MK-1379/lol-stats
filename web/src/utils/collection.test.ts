import { describe, expect, it } from "vitest";
import type { OwnedSkin } from "../api/types";
import { championOptions, chromaLabel, countByYear, topChampions } from "./collection";

function skin(id: number, championKey: string, championName: string, acquiredAt: string): OwnedSkin {
  return {
    id,
    championKey,
    championName,
    num: id % 1000,
    name: `Skin ${id}`,
    acquiredAt,
    chromas: [],
  };
}

const skins = [
  skin(103001, "Ahri", "Ahri", "2024-01-05T10:00:00.000Z"),
  skin(103002, "Ahri", "Ahri", "2025-02-05T10:00:00.000Z"),
  skin(62005, "MonkeyKing", "Wukong", "2025-03-05T10:00:00.000Z"),
  skin(1001, "Annie", "Annie", "2025-04-05T10:00:00.000Z"),
];

describe("colección", () => {
  it("cuenta skins por año en orden", () => {
    expect(countByYear(skins)).toEqual([
      { year: 2024, count: 1 },
      { year: 2025, count: 3 },
    ]);
  });

  it("ordena los campeones del filtro por nombre visible, no por clave", () => {
    expect(championOptions(skins).map((option) => option.name)).toEqual(["Ahri", "Annie", "Wukong"]);
  });

  it("saca los campeones con más skins", () => {
    expect(topChampions(skins, 2)).toEqual([
      { key: "Ahri", name: "Ahri", count: 2 },
      { key: "Annie", name: "Annie", count: 1 },
    ]);
  });
});

describe("chromaLabel", () => {
  it("deja solo el color cuando el croma lleva el nombre de su skin", () => {
    expect(chromaLabel("Ahri K/DA - ALL OUT", "Ahri K/DA - ALL OUT (cuarzo rosa)")).toBe("cuarzo rosa");
  });

  it("respeta el nombre completo si no sigue ese formato", () => {
    expect(chromaLabel("Ahri arcana", "Ahri Arcana (cuarzo rosa)")).toBe("Ahri Arcana (cuarzo rosa)");
    expect(chromaLabel("Ahri arcana", "Ahri arcana")).toBe("Ahri arcana");
  });
});
