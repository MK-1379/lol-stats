import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma.js", () => ({
  prisma: {
    match: { findMany: vi.fn() },
    matchTimeline: { create: vi.fn() },
  },
}));

vi.mock("../riot/riotClient.js", () => ({
  getMatchTimeline: vi.fn(),
}));

import { prisma } from "../db/prisma.js";
import { getMatchTimeline } from "../riot/riotClient.js";
import { syncTimelines } from "./syncTimelines.js";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.match.findMany).mockResolvedValue([
    { matchId: "EUW1_1" },
    { matchId: "EUW1_2" },
  ] as never);
  vi.mocked(prisma.matchTimeline.create).mockResolvedValue({} as never);
});

describe("syncTimelines", () => {
  it("pide como mucho `limit` partidas sin línea de tiempo, las más recientes primero", async () => {
    vi.mocked(getMatchTimeline).mockResolvedValue({ info: { frames: [] } });

    await syncTimelines(20);

    expect(prisma.match.findMany).toHaveBeenCalledWith({
      where: { timeline: { is: null } },
      select: { matchId: true },
      orderBy: { gameCreation: "desc" },
      take: 20,
    });
  });

  it("guarda el oro y los objetivos de cada partida", async () => {
    vi.mocked(getMatchTimeline).mockResolvedValue({ info: { frames: [] } });

    const result = await syncTimelines(20);

    expect(prisma.matchTimeline.create).toHaveBeenCalledWith({
      data: { matchId: "EUW1_1", gold: [], objectives: [] },
    });
    expect(result).toEqual({ filled: 2, failed: 0 });
  });

  it("si una partida falla sigue con las demás", async () => {
    vi.mocked(getMatchTimeline)
      .mockRejectedValueOnce(new Error("Riot caído"))
      .mockResolvedValueOnce({ info: { frames: [] } });
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await syncTimelines(20);

    expect(result).toEqual({ filled: 1, failed: 1 });
  });
});
