import type { ScoreLevel } from "../../utils/score";

const STROKE: Record<ScoreLevel, string> = {
  1: "stroke-perf-1",
  2: "stroke-perf-2",
  3: "stroke-perf-3",
  4: "stroke-perf-4",
};

type ScoreBadgeProps = {
  score: number;
  level: ScoreLevel;
  className?: string;
};

export function ScoreBadge({ score, level, className = "size-6" }: ScoreBadgeProps) {
  const progress = Math.min(Math.max(score, 0), 10);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={`shrink-0 -rotate-90 overflow-visible ${level === 4 ? "motion-safe:animate-flare" : ""} ${className}`}
    >
      <circle cx="16" cy="16" r="13" fill="none" strokeWidth={5} className="stroke-panel-2" />
      {progress > 0 && (
        <circle
          cx="16"
          cy="16"
          r="13"
          fill="none"
          strokeWidth={5}
          strokeLinecap="round"
          pathLength={10}
          strokeDasharray={`${progress} 10`}
          className={`motion-safe:animate-ring-fill ${STROKE[level]}`}
        />
      )}
    </svg>
  );
}
