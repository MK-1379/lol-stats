import type { GoldTimeline, ObjectiveType } from "../api/types";

export const OBJECTIVES: Record<ObjectiveType, { short: string; name: string }> = {
  DRAGON: { short: "D", name: "Dragón" },
  ELDER_DRAGON: { short: "A", name: "Dragón ancestral" },
  HERALD: { short: "H", name: "Heraldo" },
  BARON: { short: "B", name: "Barón" },
  ATAKHAN: { short: "K", name: "Atakhan" },
};

const GOLD_STEP = 1000;
const MINUTE_STEP = 5;

const compact = new Intl.NumberFormat("es-ES", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatGoldLead(lead: number) {
  if (lead === 0) return "0";
  return `${lead > 0 ? "+" : "−"}${compact.format(Math.abs(lead))}`;
}

export function goldLimit(gold: GoldTimeline["gold"]) {
  const biggest = Math.max(...gold.map((point) => Math.abs(point.lead)), 0);
  return Math.max(Math.ceil(biggest / GOLD_STEP) * GOLD_STEP, GOLD_STEP);
}

export function minuteTicks(lastMinute: number) {
  const ticks: number[] = [];
  for (let minute = 0; minute <= lastMinute; minute += MINUTE_STEP) {
    ticks.push(minute);
  }
  return ticks;
}

export function formatMinute(minute: number) {
  const totalSeconds = Math.round(minute * 60);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function goldSummary(gold: GoldTimeline["gold"]) {
  const best = gold.reduce((max, point) => (point.lead > max.lead ? point : max), gold[0]);
  const worst = gold.reduce((min, point) => (point.lead < min.lead ? point : min), gold[0]);
  return { best, worst, final: gold[gold.length - 1] };
}

export function zeroOffset(gold: GoldTimeline["gold"]) {
  const max = Math.max(...gold.map((point) => point.lead));
  const min = Math.min(...gold.map((point) => point.lead));
  if (max <= 0) return 0;
  if (min >= 0) return 1;
  return max / (max - min);
}
