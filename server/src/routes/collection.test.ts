import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../repositories/collectionRepository.js", () => ({
  findRiotExport: vi.fn(),
  findFirstChampion: vi.fn(),
  countOwnedChampions: vi.fn(),
  findOwnedSkins: vi.fn(),
  findOwnedChromas: vi.fn(),
  findActivityDays: vi.fn(),
  findMatchDates: vi.fn(),
}));

import { createApp } from "../app.js";
import * as collectionRepository from "../repositories/collectionRepository.js";

const app = createApp();

const riotExport = {
  id: 1,
  accountCreatedAt: new Date("2020-04-07T15:32:04.000Z"),
  exportedAt: new Date("2026-12-12T20:00:00.000Z"),
  chromaCount: 12,
  importedAt: new Date("2026-12-14T21:00:00.000Z"),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(collectionRepository.findRiotExport).mockResolvedValue(riotExport);
  vi.mocked(collectionRepository.findFirstChampion).mockResolvedValue({
    championId: 21,
    championKey: "MissFortune",
    championName: "Miss Fortune",
    acquiredAt: new Date("2020-05-04T08:04:11.000Z"),
  });
  vi.mocked(collectionRepository.countOwnedChampions).mockResolvedValue(172);
  vi.mocked(collectionRepository.findOwnedSkins).mockResolvedValue([
    {
      skinId: 103001,
      championId: 103,
      championKey: "Ahri",
      championName: "Ahri",
      num: 1,
      name: "Ahri dinastía",
      acquiredAt: new Date("2024-02-01T00:00:00.000Z"),
    },
  ]);
  vi.mocked(collectionRepository.findOwnedChromas).mockResolvedValue([
    {
      chromaId: 103052,
      skinId: 103001,
      name: "Ahri dinastía (Ahriversario)",
      acquiredAt: new Date("2024-04-01T00:00:00.000Z"),
    },
  ]);
  vi.mocked(collectionRepository.findActivityDays).mockResolvedValue([
    { day: "2026-01-02" },
    { day: "2026-01-03" },
  ]);
  vi.mocked(collectionRepository.findMatchDates).mockResolvedValue([]);
});

describe("datos de la exportación de Riot", () => {
  it("GET /api/account devuelve la fecha de creación y el primer campeón", async () => {
    const response = await request(app).get("/api/account");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      accountCreatedAt: "2020-04-07T15:32:04.000Z",
      exportedAt: "2026-12-12T20:00:00.000Z",
      firstChampion: {
        key: "MissFortune",
        name: "Miss Fortune",
        acquiredAt: "2020-05-04T08:04:11.000Z",
      },
    });
  });

  it("GET /api/collection devuelve totales y skins sin datos internos", async () => {
    const response = await request(app).get("/api/collection");

    expect(response.status).toBe(200);
    expect(response.body.totals).toEqual({ skins: 1, chromas: 12, champions: 172 });
    expect(response.body.skins[0]).toEqual({
      id: 103001,
      championKey: "Ahri",
      championName: "Ahri",
      num: 1,
      name: "Ahri dinastía",
      acquiredAt: "2024-02-01T00:00:00.000Z",
      chromas: [{ id: 103052, name: "Ahri dinastía (Ahriversario)" }],
    });
  });

  it("GET /api/activity devuelve los días con LoL", async () => {
    const response = await request(app).get("/api/activity");

    expect(response.status).toBe(200);
    expect(response.body.days).toEqual(["2026-01-02", "2026-01-03"]);
  });

  it("GET /api/activity añade los días de las partidas guardadas, en hora de España y sin repetir", async () => {
    vi.mocked(collectionRepository.findMatchDates).mockResolvedValue([
      { gameCreation: new Date("2026-01-03T18:00:00.000Z") },
      { gameCreation: new Date("2026-12-14T23:30:00.000Z") },
    ]);

    const response = await request(app).get("/api/activity");

    expect(response.body.days).toEqual(["2026-01-02", "2026-01-03", "2026-12-15"]);
  });

  it("GET /api/activity funciona sin exportación usando solo las partidas", async () => {
    vi.mocked(collectionRepository.findRiotExport).mockResolvedValue(null);
    vi.mocked(collectionRepository.findActivityDays).mockResolvedValue([]);
    vi.mocked(collectionRepository.findMatchDates).mockResolvedValue([
      { gameCreation: new Date("2026-12-14T18:00:00.000Z") },
    ]);

    const response = await request(app).get("/api/activity");

    expect(response.body).toEqual({ exportedAt: null, days: ["2026-12-14"] });
  });

  it("los tres endpoints responden null si no hay exportación ni partidas", async () => {
    vi.mocked(collectionRepository.findRiotExport).mockResolvedValue(null);
    vi.mocked(collectionRepository.findActivityDays).mockResolvedValue([]);

    for (const path of ["/api/account", "/api/collection", "/api/activity"]) {
      const response = await request(app).get(path);
      expect(response.status).toBe(200);
      expect(response.body).toBeNull();
    }
  });
});
