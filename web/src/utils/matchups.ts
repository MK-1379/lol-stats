import type { Matchup } from "../api/types";

export const MIN_MATCHUP_GAMES = 5;

export type MatchupSort = "games" | "hardest";

export function sortMatchups(matchups: Matchup[], sort: MatchupSort) {
  if (sort === "games") {
    return [...matchups].sort((a, b) => b.games - a.games || a.winrate - b.winrate);
  }
  return matchups
    .filter((matchup) => matchup.games >= MIN_MATCHUP_GAMES)
    .sort((a, b) => a.winrate - b.winrate || b.games - a.games);
}

export function isSmallSample(matchup: Matchup) {
  return matchup.games < MIN_MATCHUP_GAMES;
}
