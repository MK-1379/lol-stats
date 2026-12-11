import { describe, expect, it } from "vitest";
import { countMatchups, findLaneOpponent, type MatchupRow } from "./matchupService.js";

function entry(puuid: string, teamId: number, teamPosition: string, championId: number) {
  return { puuid, teamId, teamPosition, championId };
}

function game(opponentChampion: number, win: boolean, myPosition = "UTILITY"): MatchupRow {
  return {
    puuid: "me",
    win,
    match: {
      scoreboard: [
        entry("me", 100, myPosition, 267),
        entry("ally", 100, "BOTTOM", 222),
        entry("enemy-bot", 200, "BOTTOM", 51),
        entry("enemy-sup", 200, "UTILITY", opponentChampion),
      ],
    },
  };
}

describe("findLaneOpponent", () => {
  it("devuelve al jugador del otro equipo con mi misma posición", () => {
    expect(findLaneOpponent(game(111, true))?.championId).toBe(111);
  });

  it("no devuelve a un aliado aunque juegue en la misma posición", () => {
    const row = game(111, true);
    row.match.scoreboard[1] = entry("ally", 100, "UTILITY", 222);

    expect(findLaneOpponent(row)?.puuid).toBe("enemy-sup");
  });

  it("devuelve null si no tengo posición (por ejemplo, en un remake raro)", () => {
    expect(findLaneOpponent(game(111, true, ""))).toBeNull();
  });

  it("devuelve null si el marcador no me incluye", () => {
    const row = game(111, true);
    row.puuid = "otro";

    expect(findLaneOpponent(row)).toBeNull();
  });
});

describe("countMatchups", () => {
  it("agrupa por campeón rival y calcula el winrate", () => {
    const result = countMatchups([
      game(111, true),
      game(111, false),
      game(111, false),
      game(412, true),
    ]);

    expect(result).toEqual([
      { championId: 111, games: 3, wins: 1, winrate: 33.3 },
      { championId: 412, games: 1, wins: 1, winrate: 100 },
    ]);
  });

  it("a igualdad de partidas pone primero el peor winrate", () => {
    const result = countMatchups([game(111, true), game(412, false)]);

    expect(result.map((matchup) => matchup.championId)).toEqual([412, 111]);
  });

  it("ignora las partidas sin rival de línea", () => {
    expect(countMatchups([game(111, true, "")])).toEqual([]);
  });
});
