import { describe, expect, it } from "vitest";
import { buildChampionStats, buildToughMatchups, buildTrend } from "./coachInsights.js";
import type { MatchMetrics } from "./coachService.js";

function game(overrides: Partial<MatchMetrics>): MatchMetrics {
  return {
    matchId: "EUW1_1",
    win: true,
    position: "MIDDLE",
    championName: "Ahri",
    opponentChampionName: "Syndra",
    kills: 5,
    deaths: 3,
    assists: 7,
    csPerMinute: 8,
    visionPerMinute: 0.8,
    killParticipation: 0.6,
    csDiffPerMinute: 0.5,
    goldDiff: 300,
    ...overrides,
  };
}

describe("buildChampionStats", () => {
  it("agrupa por campeón, calcula winrate y KDA y ordena por partidas", () => {
    const stats = buildChampionStats([
      game({ championName: "Lux" }),
      game({ win: false, kills: 2, deaths: 6, assists: 4 }),
      game({ kills: 4, deaths: 0, assists: 8 }),
    ]);

    expect(stats[0]).toEqual({ champion: "Ahri", games: 2, winrate: 50, kda: 3 });
    expect(stats[1]).toMatchObject({ champion: "Lux", games: 1 });
  });

  it("devuelve como máximo 3 campeones", () => {
    const names = ["Ahri", "Lux", "Zed", "Yasuo"];
    expect(buildChampionStats(names.map((championName) => game({ championName })))).toHaveLength(3);
  });
});

describe("buildTrend", () => {
  it("compara las 5 últimas partidas con las anteriores", () => {
    const recent = Array.from({ length: 5 }, () => game({ deaths: 2 }));
    const previous = Array.from({ length: 4 }, () => game({ win: false, deaths: 6 }));

    const trend = buildTrend([...recent, ...previous]);

    expect(trend?.winrate).toEqual({ recent: 100, previous: 0 });
    expect(trend?.metrics.find((item) => item.metric === "deaths")).toMatchObject({
      recent: 2,
      previous: 6,
    });
  });

  it("devuelve null si hay menos de 3 partidas anteriores", () => {
    expect(buildTrend(Array.from({ length: 7 }, () => game({})))).toBeNull();
  });
});

describe("buildToughMatchups", () => {
  it("solo incluye rivales con 2 o más partidas y más derrotas que victorias", () => {
    const matchups = buildToughMatchups([
      game({ opponentChampionName: "Zed", win: false }),
      game({ opponentChampionName: "Zed", win: false }),
      game({ opponentChampionName: "Lux", win: false }),
      game({ opponentChampionName: "Syndra", win: false }),
      game({ opponentChampionName: "Syndra", win: true }),
      game({ opponentChampionName: null, win: false }),
    ]);

    expect(matchups).toEqual([{ champion: "Zed", games: 2, losses: 2 }]);
  });
});
