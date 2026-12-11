import { calculateKda, calculateWinrate } from "./statsService.js";

export const RECENT_GAMES = 20;
export const TIME_ZONE = "Europe/Madrid";
const BLUE_TEAM = 100;

export type PlaystyleRow = {
  teamId: number;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  visionScore: number;
  goldEarned: number;
  damageToChampions: number;
  match: {
    gameCreation: Date;
    gameDuration: number;
    scoreboard: { teamId: number; kills: number }[];
  };
};

function round(value: number, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function sum(rows: PlaystyleRow[], pick: (row: PlaystyleRow) => number) {
  return rows.reduce((total, row) => total + pick(row), 0);
}

function teamKills(row: PlaystyleRow) {
  return row.match.scoreboard
    .filter((entry) => entry.teamId === row.teamId)
    .reduce((total, entry) => total + entry.kills, 0);
}

export function computeMetrics(rows: PlaystyleRow[]) {
  const games = rows.length;
  if (games === 0) return null;

  const minutes = sum(rows, (row) => row.match.gameDuration) / 60;
  const kills = sum(rows, (row) => row.kills);
  const deaths = sum(rows, (row) => row.deaths);
  const assists = sum(rows, (row) => row.assists);
  const allTeamKills = sum(rows, teamKills);

  return {
    games,
    winrate: calculateWinrate(sum(rows, (row) => Number(row.win)), games),
    kda: calculateKda(kills, deaths, assists),
    deaths: round(deaths / games),
    killParticipation: allTeamKills === 0 ? 0 : round(((kills + assists) / allTeamKills) * 100),
    csPerMinute: round(sum(rows, (row) => row.cs) / minutes),
    visionPerMinute: round(sum(rows, (row) => row.visionScore) / minutes, 2),
    goldPerMinute: Math.round(sum(rows, (row) => row.goldEarned) / minutes),
    damagePerMinute: Math.round(sum(rows, (row) => row.damageToChampions) / minutes),
  };
}

function groupStats<K>(rows: PlaystyleRow[], keyOf: (row: PlaystyleRow) => K) {
  const groups = new Map<K, { games: number; wins: number }>();
  for (const row of rows) {
    const key = keyOf(row);
    const group = groups.get(key) ?? { games: 0, wins: 0 };
    group.games++;
    if (row.win) group.wins++;
    groups.set(key, group);
  }
  return groups;
}

export function sideStats(rows: PlaystyleRow[]) {
  const groups = groupStats(rows, (row) => (row.teamId === BLUE_TEAM ? "blue" : "red"));
  return (["blue", "red"] as const).map((side) => {
    const { games, wins } = groups.get(side) ?? { games: 0, wins: 0 };
    return { side, games, wins, winrate: calculateWinrate(wins, games) };
  });
}

const hourFormat = new Intl.DateTimeFormat("es-ES", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  hourCycle: "h23",
});

export function localHour(date: Date) {
  return Number(hourFormat.format(date));
}

export function hourStats(rows: PlaystyleRow[]) {
  const groups = groupStats(rows, (row) => localHour(row.match.gameCreation));
  return [...groups.entries()]
    .map(([hour, { games, wins }]) => ({
      hour,
      games,
      wins,
      winrate: calculateWinrate(wins, games),
    }))
    .sort((a, b) => a.hour - b.hour);
}

export function computePlaystyle(rows: PlaystyleRow[]) {
  return {
    recent: computeMetrics(rows.slice(0, RECENT_GAMES)),
    season: computeMetrics(rows),
    sides: sideStats(rows),
    hours: hourStats(rows),
  };
}
