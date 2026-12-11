import type { MatchMetrics } from "./coachService.js";

const TOP_CHAMPIONS = 3;
const RECENT_GAMES = 5;
const MIN_PREVIOUS_GAMES = 3;
const MIN_MATCHUP_GAMES = 2;
const TOUGH_MATCHUPS = 3;

const TREND_METRICS = [
  { metric: "deaths", label: "Muertes por partida" },
  { metric: "csPerMinute", label: "Súbditos por minuto" },
  { metric: "visionPerMinute", label: "Visión por minuto" },
  { metric: "killParticipation", label: "Participación en kills" },
] as const;

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function average(values: number[]) {
  if (values.length === 0) {
    return null;
  }
  return round(values.reduce((total, value) => total + value, 0) / values.length);
}

function winrate(games: MatchMetrics[]) {
  return Math.round((games.filter((game) => game.win).length / games.length) * 100);
}

function groupBy<T>(items: T[], getKey: (item: T) => string | null) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    if (key === null) {
      continue;
    }
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

export function buildChampionStats(games: MatchMetrics[]) {
  return [...groupBy(games, (game) => game.championName).entries()]
    .map(([champion, championGames]) => {
      const kills = championGames.reduce((total, game) => total + game.kills, 0);
      const deaths = championGames.reduce((total, game) => total + game.deaths, 0);
      const assists = championGames.reduce((total, game) => total + game.assists, 0);
      return {
        champion,
        games: championGames.length,
        winrate: winrate(championGames),
        kda: round((kills + assists) / Math.max(1, deaths)),
      };
    })
    .sort((a, b) => b.games - a.games)
    .slice(0, TOP_CHAMPIONS);
}

export function buildTrend(games: MatchMetrics[]) {
  const recent = games.slice(0, RECENT_GAMES);
  const previous = games.slice(RECENT_GAMES);

  if (previous.length < MIN_PREVIOUS_GAMES) {
    return null;
  }

  return {
    recentGames: recent.length,
    previousGames: previous.length,
    winrate: { recent: winrate(recent), previous: winrate(previous) },
    metrics: TREND_METRICS.map(({ metric, label }) => ({
      metric,
      label,
      recent: average(recent.map((game) => game[metric])),
      previous: average(previous.map((game) => game[metric])),
    })),
  };
}

export function buildToughMatchups(games: MatchMetrics[]) {
  return [...groupBy(games, (game) => game.opponentChampionName).entries()]
    .map(([champion, matchupGames]) => ({
      champion,
      games: matchupGames.length,
      losses: matchupGames.filter((game) => !game.win).length,
    }))
    .filter((matchup) => matchup.games >= MIN_MATCHUP_GAMES && matchup.losses * 2 > matchup.games)
    .sort((a, b) => b.losses - a.losses || b.games - a.games)
    .slice(0, TOUGH_MATCHUPS);
}

export function buildCoachInsights(games: MatchMetrics[]) {
  return {
    champions: buildChampionStats(games),
    trend: buildTrend(games),
    toughMatchups: buildToughMatchups(games),
  };
}
