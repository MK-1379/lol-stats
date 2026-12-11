import { HttpError } from "../middlewares/errorHandler.js";
import * as buildRepository from "../repositories/buildRepository.js";
import * as matchRepository from "../repositories/matchRepository.js";
import type { Position } from "./buildService.js";
import { calculateWinrate } from "./statsService.js";

export type MatchupRow = {
  puuid: string;
  win: boolean;
  match: {
    scoreboard: { puuid: string; teamId: number; teamPosition: string; championId: number }[];
  };
};

export function findLaneOpponent(row: MatchupRow) {
  const me = row.match.scoreboard.find((entry) => entry.puuid === row.puuid);
  if (!me || me.teamPosition === "") return null;

  return (
    row.match.scoreboard.find(
      (entry) => entry.teamId !== me.teamId && entry.teamPosition === me.teamPosition,
    ) ?? null
  );
}

export function countMatchups(rows: MatchupRow[]) {
  const byChampion = new Map<number, { games: number; wins: number }>();

  for (const row of rows) {
    const opponent = findLaneOpponent(row);
    if (!opponent) continue;

    const current = byChampion.get(opponent.championId) ?? { games: 0, wins: 0 };
    current.games++;
    if (row.win) current.wins++;
    byChampion.set(opponent.championId, current);
  }

  return [...byChampion.entries()]
    .map(([championId, { games, wins }]) => ({
      championId,
      games,
      wins,
      winrate: calculateWinrate(wins, games),
    }))
    .sort((a, b) => b.games - a.games || a.winrate - b.winrate);
}

export async function getChampionMatchups(championKey: string, position?: Position) {
  const champion = await buildRepository.findChampionByKey(championKey);
  if (!champion) {
    throw new HttpError(404, "Campeón no encontrado");
  }

  const rows = await matchRepository.findChampionMatchups(champion.id, position);
  const matchups = countMatchups(rows);
  const champions = await matchRepository.findChampionsByIds(
    matchups.map((matchup) => matchup.championId),
  );
  const names = new Map(champions.map((entry) => [entry.id, entry.name]));

  return {
    champion: { id: champion.id, key: champion.key, name: champion.name },
    position: position ?? null,
    games: matchups.reduce((total, matchup) => total + matchup.games, 0),
    matchups: matchups.map(({ championId, ...stats }) => ({
      champion: names.get(championId) ?? `#${championId}`,
      ...stats,
    })),
  };
}
