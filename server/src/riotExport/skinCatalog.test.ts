import { describe, expect, it } from "vitest";
import { buildImportRows, parseCatalog } from "./skinCatalog.js";

const championFull = {
  data: {
    Ahri: {
      key: "103",
      id: "Ahri",
      name: "Ahri",
      skins: [
        { id: "103000", num: 0, name: "default" },
        { id: "103001", num: 1, name: "Ahri dinastía" },
        { id: "103052", num: 52, name: "Ahri dinastía (Ahriversario)", parentSkin: 1 },
      ],
    },
    MonkeyKing: {
      key: "62",
      id: "MonkeyKing",
      name: "Wukong",
      skins: [{ id: "62005", num: 5, name: "Wukong radiante" }],
    },
  },
};

describe("parseCatalog", () => {
  it("indexa campeones y skins por id e ignora la skin por defecto y los cromas", () => {
    const catalog = parseCatalog(championFull);

    expect(catalog.champions.get(62)).toEqual({
      championId: 62,
      championKey: "MonkeyKing",
      championName: "Wukong",
    });
    expect(catalog.skins.has(103000)).toBe(false);
    expect(catalog.skins.get(103001)).toMatchObject({ num: 1, name: "Ahri dinastía" });
    expect(catalog.skins.has(103052)).toBe(false);
    expect(catalog.chromas.get(103052)).toEqual({
      skinId: 103001,
      name: "Ahri dinastía (Ahriversario)",
    });
  });
});

describe("buildImportRows", () => {
  it("separa las skins del catálogo de los cromas y añade nombre y campeón", () => {
    const rows = buildImportRows(
      {
        exportedAt: "2026-12-12T20:00:00.000Z",
        accountCreatedAt: null,
        champions: [{ id: 62, acquiredAt: "2024-01-01T00:00:00.000Z" }],
        skins: [
          { id: 62005, acquiredAt: "2024-02-01T00:00:00.000Z" },
          { id: 103023, acquiredAt: "2024-03-01T00:00:00.000Z" },
          { id: 103052, acquiredAt: "2024-04-01T00:00:00.000Z" },
        ],
        activityDays: ["2024-01-01"],
      },
      parseCatalog(championFull),
    );

    expect(rows.skins).toEqual([
      {
        skinId: 62005,
        championId: 62,
        championKey: "MonkeyKing",
        championName: "Wukong",
        num: 5,
        name: "Wukong radiante",
        acquiredAt: new Date("2024-02-01T00:00:00.000Z"),
      },
    ]);
    expect(rows.chromaCount).toBe(2);
    expect(rows.chromas).toEqual([
      {
        chromaId: 103052,
        skinId: 103001,
        name: "Ahri dinastía (Ahriversario)",
        acquiredAt: new Date("2024-04-01T00:00:00.000Z"),
      },
    ]);
    expect(rows.champions[0]).toMatchObject({ championKey: "MonkeyKing" });
    expect(rows.activityDays).toEqual([{ day: "2024-01-01" }]);
  });
});
