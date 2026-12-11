import type { ScoreboardTeam } from "../api/types";

export const TEAM_METRICS = [
  { value: "kills", label: "Asesinatos" },
  { value: "goldEarned", label: "Oro" },
  { value: "damageToChampions", label: "Daño" },
  { value: "visionScore", label: "Visión" },
] as const;

export type TeamMetric = (typeof TEAM_METRICS)[number]["value"];

export function teamTotal(team: ScoreboardTeam, metric: TeamMetric) {
  return team.players.reduce((total, player) => total + player[metric], 0);
}

export function percentOf(value: number, total: number) {
  return total === 0 ? 0 : Math.round((value / total) * 100);
}

export function maxValue(teams: ScoreboardTeam[], metric: TeamMetric) {
  return Math.max(...teams.flatMap((team) => team.players.map((player) => player[metric])), 1);
}
