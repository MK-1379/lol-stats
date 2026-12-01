import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma.js", () => ({
  prisma: {
    match: { findMany: vi.fn() },
    scoreboardEntry: { updateMany: vi.fn() },
    $transaction: vi.fn(),
  },
}));

vi.mock("../riot/riotClient.js", () => ({
  getMatch: vi.fn(),
}));

import { prisma } from "../db/prisma.js";
import { getMatch, type RiotParticipant } from "../riot/riotClient.js";
import { fillMissingLoadouts, toLoadout } from "./scoreboard.js";

const participant = {
  puuid: "a",
  summoner1Id: 4,
  summoner2Id: 7,
  item0: 3870,
  item1: 0,
  item2: 3158,
  item3: 0,
  item4: 0,
  item5: 0,
  item6: 3364,
  perks: {
    statPerks: { offense: 5008, flex: 5008, defense: 5011 },
    styles: [
      { style: 8200, selections: [{ perk: 8214 }, { perk: 8226 }] },
      { style: 8300, selections: [{ perk: 8345 }] },
    ],
  },
} as unknown as RiotParticipant;

describe("toLoadout", () => {
  it("guarda hechizos, runa clave, árbol secundario y los 7 huecos en orden", () => {
    expect(toLoadout(participant)).toEqual({
      spell1: 4,
      spell2: 7,
      keystone: 8214,
      subStyle: 8300,
      items: [3870, 0, 3158, 0, 0, 0, 3364],
    });
  });
});

describe("fillMissingLoadouts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.mocked(prisma.$transaction).mockResolvedValue([] as never);
  });

  it("pide solo las partidas que faltan, hasta el límite", async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValue([{ matchId: "EUW1_1" }] as never);
    vi.mocked(getMatch).mockResolvedValue({ info: { participants: [participant] } } as never);

    const result = await fillMissingLoadouts(20);

    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { scoreboard: { some: { spell1: null } } }, take: 20 }),
    );
    expect(prisma.scoreboardEntry.updateMany).toHaveBeenCalledWith({
      where: { matchId: "EUW1_1", puuid: "a" },
      data: expect.objectContaining({ keystone: 8214 }),
    });
    expect(result).toEqual({ filled: 1 });
  });

  it("si Riot falla con una partida sigue con las demás", async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValue([
      { matchId: "EUW1_1" },
      { matchId: "EUW1_2" },
    ] as never);
    vi.mocked(getMatch)
      .mockRejectedValueOnce(new Error("500"))
      .mockResolvedValueOnce({ info: { participants: [participant] } } as never);

    expect(await fillMissingLoadouts(20)).toEqual({ filled: 1 });
  });
});
