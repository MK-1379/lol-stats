import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma.js", () => ({
  prisma: {
    match: { findMany: vi.fn() },
    playerRankCache: { findMany: vi.fn(), upsert: vi.fn() },
  },
}));

vi.mock("../riot/riotClient.js", () => ({
  getRankEntries: vi.fn(),
}));

import { prisma } from "../db/prisma.js";
import { getRankEntries } from "../riot/riotClient.js";
import {
  pickStalePuuids,
  RANK_TTL_MS,
  syncScoreboardRanks,
  toRankCache,
} from "./syncRanks.js";

const now = new Date("2026-11-30T12:00:00Z");
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);

describe("pickStalePuuids", () => {
  it("elige primero los que nunca se consultaron y luego los más antiguos", () => {
    const checks = [
      { puuid: "viejo", checkedAt: hoursAgo(30) },
      { puuid: "muy-viejo", checkedAt: hoursAgo(50) },
      { puuid: "fresco", checkedAt: hoursAgo(1) },
    ];

    expect(pickStalePuuids(["viejo", "fresco", "nuevo", "muy-viejo"], checks, now, 10)).toEqual([
      "nuevo",
      "muy-viejo",
      "viejo",
    ]);
  });

  it("respeta el límite de consultas por vuelta", () => {
    expect(pickStalePuuids(["a", "b", "c"], [], now, 2)).toEqual(["a", "b"]);
  });

  it("considera caducado un rango justo al cumplir el TTL", () => {
    const checks = [{ puuid: "a", checkedAt: new Date(now.getTime() - RANK_TTL_MS) }];

    expect(pickStalePuuids(["a"], checks, now, 5)).toEqual(["a"]);
  });
});

describe("toRankCache", () => {
  it("separa SoloQ y Flex e ignora otras colas", () => {
    const cache = toRankCache([
      { queueType: "RANKED_FLEX_SR", tier: "GOLD", rank: "I", leaguePoints: 10 },
      { queueType: "RANKED_SOLO_5x5", tier: "EMERALD", rank: "II", leaguePoints: 54 },
      { queueType: "CHERRY", tier: "", rank: "", leaguePoints: 0 },
    ]);

    expect(cache).toEqual({
      soloTier: "EMERALD",
      soloRank: "II",
      soloLp: 54,
      flexTier: "GOLD",
      flexRank: "I",
      flexLp: 10,
    });
  });

  it("deja todo a null si el jugador no tiene rango", () => {
    expect(toRankCache([])).toEqual({
      soloTier: null,
      soloRank: null,
      soloLp: null,
      flexTier: null,
      flexRank: null,
      flexLp: null,
    });
  });
});

describe("syncScoreboardRanks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.mocked(prisma.match.findMany).mockResolvedValue([
      { scoreboard: [{ puuid: "a" }, { puuid: "b" }] },
      { scoreboard: [{ puuid: "a" }, { puuid: "c" }] },
    ] as never);
    vi.mocked(prisma.playerRankCache.findMany).mockResolvedValue([
      { puuid: "c", checkedAt: new Date() },
    ] as never);
  });

  it("consulta una sola vez cada jugador sin rango reciente y lo guarda", async () => {
    vi.mocked(getRankEntries).mockResolvedValue([
      { queueType: "RANKED_SOLO_5x5", tier: "DIAMOND", rank: "IV", leaguePoints: 0, wins: 1, losses: 1 },
    ]);

    const result = await syncScoreboardRanks(10);

    expect(getRankEntries).toHaveBeenCalledTimes(2);
    expect(getRankEntries).toHaveBeenCalledWith("a");
    expect(getRankEntries).toHaveBeenCalledWith("b");
    expect(prisma.playerRankCache.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { puuid: "a" },
        create: expect.objectContaining({ puuid: "a", soloTier: "DIAMOND", flexTier: null }),
      }),
    );
    expect(result).toEqual({ refreshed: 2, pending: 0 });
  });

  it("si falla un jugador sigue con los demás", async () => {
    vi.mocked(getRankEntries)
      .mockRejectedValueOnce(new Error("404"))
      .mockResolvedValueOnce([]);

    const result = await syncScoreboardRanks(10);

    expect(prisma.playerRankCache.upsert).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ refreshed: 1, pending: 1 });
  });
});
