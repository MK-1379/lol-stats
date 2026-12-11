import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../riot/riotClient.js", () => ({
  getAccountByRiotId: vi.fn(),
  getMatchIds: vi.fn(),
}));

vi.mock("./syncPlayer.js", () => ({
  findNewMatchIds: vi.fn(),
  saveOwnMatch: vi.fn(),
}));

import { getAccountByRiotId, getMatchIds } from "../riot/riotClient.js";
import { findNewMatchIds, saveOwnMatch } from "./syncPlayer.js";
import { fetchSeasonMatchIds, PAGE_SIZE, syncSeason } from "./syncSeason.js";

function fakeIds(prefix: string, count: number) {
  return Array.from({ length: count }, (_, i) => `${prefix}_${i}`);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getAccountByRiotId).mockResolvedValue({
    puuid: "me",
    gameName: "Test",
    tagLine: "TEST",
  });
});

describe("fetchSeasonMatchIds", () => {
  it("pide páginas de 100 hasta que una viene incompleta", async () => {
    vi.mocked(getMatchIds)
      .mockResolvedValueOnce(fakeIds("a", PAGE_SIZE))
      .mockResolvedValueOnce(fakeIds("b", PAGE_SIZE))
      .mockResolvedValueOnce(fakeIds("c", 37));
    const since = new Date("2026-01-08T00:00:00Z");

    const ids = await fetchSeasonMatchIds("me", 420, since);

    expect(ids).toHaveLength(237);
    expect(getMatchIds).toHaveBeenCalledTimes(3);
    expect(getMatchIds).toHaveBeenNthCalledWith(1, "me", 420, PAGE_SIZE, { start: 0, startTime: since });
    expect(getMatchIds).toHaveBeenNthCalledWith(3, "me", 420, PAGE_SIZE, { start: 200, startTime: since });
  });

  it("hace una petición más si la última página viene justo llena", async () => {
    vi.mocked(getMatchIds)
      .mockResolvedValueOnce(fakeIds("a", PAGE_SIZE))
      .mockResolvedValueOnce([]);

    const ids = await fetchSeasonMatchIds("me", 440);

    expect(ids).toHaveLength(PAGE_SIZE);
    expect(getMatchIds).toHaveBeenCalledTimes(2);
  });
});

describe("syncSeason", () => {
  it("busca en SoloQ y Flex y solo descarga las partidas nuevas", async () => {
    vi.mocked(getMatchIds).mockImplementation(async (_puuid, queueId) =>
      queueId === 420 ? ["EUW1_1", "EUW1_2"] : ["EUW1_3"],
    );
    vi.mocked(findNewMatchIds).mockResolvedValue(["EUW1_2", "EUW1_3"]);
    vi.mocked(saveOwnMatch).mockResolvedValue(true);

    const result = await syncSeason("Test", "TEST");

    expect(findNewMatchIds).toHaveBeenCalledWith(["EUW1_1", "EUW1_2", "EUW1_3"]);
    expect(saveOwnMatch).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ found: 3, pending: 2, saved: 2, skipped: 0, failed: 0 });
  });

  it("cuenta remakes y errores sin parar la descarga", async () => {
    vi.mocked(getMatchIds).mockResolvedValue(["EUW1_1", "EUW1_2", "EUW1_3"]);
    vi.mocked(findNewMatchIds).mockResolvedValue(["EUW1_1", "EUW1_2", "EUW1_3"]);
    vi.mocked(saveOwnMatch)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false)
      .mockRejectedValueOnce(new Error("Riot caído"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const progress = vi.fn();

    const result = await syncSeason("Test", "TEST", progress);

    expect(result).toMatchObject({ saved: 1, skipped: 1, failed: 1 });
    expect(progress).toHaveBeenLastCalledWith(3, 3);
  });
});
