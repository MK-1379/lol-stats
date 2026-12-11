import type { Playstyle, PlaystyleMetrics } from "../api/types";

export const MIN_HOUR_GAMES = 10;
const SAME_THRESHOLD = 0.03;

type MetricKey = Exclude<keyof PlaystyleMetrics, "games">;

export const METRIC_ROWS: {
  key: MetricKey;
  label: string;
  higherIsBetter: boolean;
  suffix?: string;
}[] = [
  { key: "winrate", label: "Victorias", higherIsBetter: true, suffix: " %" },
  { key: "kda", label: "KDA", higherIsBetter: true },
  { key: "deaths", label: "Muertes por partida", higherIsBetter: false },
  { key: "killParticipation", label: "Participación en kills", higherIsBetter: true, suffix: " %" },
  { key: "csPerMinute", label: "CS por minuto", higherIsBetter: true },
  { key: "visionPerMinute", label: "Visión por minuto", higherIsBetter: true },
  { key: "goldPerMinute", label: "Oro por minuto", higherIsBetter: true },
  { key: "damagePerMinute", label: "Daño por minuto", higherIsBetter: true },
];

export type Trend = "better" | "worse" | "same";

export function compareMetric(recent: number, season: number, higherIsBetter: boolean): Trend {
  const tolerance = Math.abs(season) * SAME_THRESHOLD;
  if (Math.abs(recent - season) <= tolerance) return "same";
  const isHigher = recent > season;
  return isHigher === higherIsBetter ? "better" : "worse";
}

const numberFormat = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });

export function formatMetric(value: number, suffix = "") {
  return `${numberFormat.format(value)}${suffix}`;
}

export function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function fillHours(hours: Playstyle["hours"]) {
  return Array.from({ length: 24 }, (_, hour) => {
    const found = hours.find((entry) => entry.hour === hour);
    return found ?? { hour, games: 0, wins: 0, winrate: 0 };
  });
}

export function bestAndWorstHour(hours: Playstyle["hours"], minGames = MIN_HOUR_GAMES) {
  const reliable = hours.filter((entry) => entry.games >= minGames);
  if (reliable.length < 2) return null;

  const byWinrate = [...reliable].sort((a, b) => b.winrate - a.winrate || b.games - a.games);
  return { best: byWinrate[0], worst: byWinrate[byWinrate.length - 1] };
}
