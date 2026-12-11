import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma.js", () => ({
  prisma: {
    match: { findMany: vi.fn() },
    buildMatch: { findMany: vi.fn() },
  },
}));

vi.mock("../riot/riotClient.js", () => ({
  getMatch: vi.fn(),
  getMatchTimeline: vi.fn(),
}));

import { prisma } from "../db/prisma.js";
import { syncOwnBuilds } from "./syncBuilds.js";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.match.findMany).mockResolvedValue([]);
  vi.mocked(prisma.buildMatch.findMany).mockResolvedValue([]);
});

describe("syncOwnBuilds", () => {
  it("solo busca builds de partidas propias de los últimos 14 días", async () => {
    await syncOwnBuilds(new Date("2026-12-15T00:00:00Z"));

    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { gameCreation: { gte: new Date("2026-12-01T00:00:00Z") } },
      }),
    );
  });
});
