import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GoldTimeline } from "../../api/types";
import { useGoldTimeline } from "../../hooks/useGoldTimeline";
import {
  formatGoldLead,
  formatMinute,
  goldLimit,
  goldSummary,
  minuteTicks,
  OBJECTIVES,
  zeroOffset,
} from "../../utils/goldTimeline";
import { StateMessage } from "../ui/StateMessage";
import { axisTick, chartColors, tooltipBox } from "./chartTheme";

const Y_AXIS_WIDTH = 48;
const MARGIN = { top: 8, right: 12, bottom: 0, left: 0 };

export function GoldChart({ matchId }: { matchId: string }) {
  const { data, isPending, isError, error } = useGoldTimeline(matchId);
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h3 id={titleId} className="caption">
        Diferencia de oro
      </h3>
      {isPending ? (
        <StateMessage kind="loading" message="Cargando la gráfica de oro" className="px-0" />
      ) : isError ? (
        <StateMessage kind="error" message={error.message} className="px-0" />
      ) : !data || data.gold.length < 2 ? (
        <p className="mt-1 text-meta text-muted">
          La gráfica de esta partida aparecerá tras la próxima sincronización.
        </p>
      ) : (
        <GoldChartBody timeline={data} />
      )}
    </section>
  );
}

function GoldChartBody({ timeline }: { timeline: GoldTimeline }) {
  const gradientId = `gold-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const limit = goldLimit(timeline.gold);
  const lastMinute = timeline.gold[timeline.gold.length - 1].minute;
  const { best, worst, final } = goldSummary(timeline.gold);
  const offset = zeroOffset(timeline.gold);

  return (
    <>
      <p className="mt-0.5 mb-2 text-meta text-muted">
        Por encima de la línea va ganando tu equipo. Máxima ventaja {formatGoldLead(best.lead)} (
        {formatMinute(best.minute)}), máxima desventaja {formatGoldLead(worst.lead)} (
        {formatMinute(worst.minute)}), final {formatGoldLead(final.lead)}.
      </p>
      <div aria-hidden="true" className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart accessibilityLayer={false} data={timeline.gold} margin={MARGIN}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset={offset} stopColor={chartColors.win} />
                <stop offset={offset} stopColor={chartColors.loss} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <XAxis
              dataKey="minute"
              type="number"
              domain={[0, lastMinute]}
              ticks={minuteTicks(lastMinute)}
              tickFormatter={(minute: number) => `${minute}'`}
              tick={axisTick}
              stroke={chartColors.grid}
            />
            <YAxis
              width={Y_AXIS_WIDTH}
              domain={[-limit, limit]}
              tickFormatter={formatGoldLead}
              tick={axisTick}
              stroke={chartColors.grid}
            />
            <ReferenceLine y={0} stroke={chartColors.axis} />
            <Tooltip
              cursor={{ stroke: chartColors.axis }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as GoldTimeline["gold"][number] | undefined;
                if (!active || !point) return null;
                return (
                  <div className={tooltipBox}>
                    <p className="text-muted">{formatMinute(point.minute)}</p>
                    <p className={`font-semibold ${point.lead >= 0 ? "text-win" : "text-loss"}`}>
                      {formatGoldLead(point.lead)} de oro
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="lead"
              stroke={`url(#${gradientId})`}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              fillOpacity={0.25}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ObjectiveStrip objectives={timeline.objectives} lastMinute={lastMinute} />
    </>
  );
}

type ObjectiveStripProps = {
  objectives: GoldTimeline["objectives"];
  lastMinute: number;
};

function ObjectiveStrip({ objectives, lastMinute }: ObjectiveStripProps) {
  if (objectives.length === 0) return null;

  return (
    <ol
      aria-label="Objetivos de la partida"
      className="relative mt-1 h-6"
      style={{ marginLeft: Y_AXIS_WIDTH + MARGIN.left, marginRight: MARGIN.right }}
    >
      {objectives.map((objective) => {
        const { short, name } = OBJECTIVES[objective.type];
        const team = objective.mine ? "tu equipo" : "el rival";
        const label = `${name} para ${team} en el ${formatMinute(objective.minute)}`;
        return (
          <li
            key={`${objective.type}-${objective.minute}`}
            title={label}
            className={`absolute top-0 grid size-5 -translate-x-1/2 place-items-center rounded-full text-caption font-bold ${
              objective.mine ? "bg-win-bg text-win ring-1 ring-win" : "bg-loss-bg text-loss ring-1 ring-loss"
            }`}
            style={{ left: `${(objective.minute / lastMinute) * 100}%` }}
          >
            <span aria-hidden="true">{short}</span>
            <span className="sr-only">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
