import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePlaystyle } from "../../hooks/usePlaystyle";
import {
  bestAndWorstHour,
  fillHours,
  formatHour,
  formatMetric,
  MIN_HOUR_GAMES,
} from "../../utils/playstyle";
import { ChartCard } from "./ChartCard";
import { axisTick, chartColors, tooltipBox } from "./chartTheme";

const HOUR_TICKS = [0, 3, 6, 9, 12, 15, 18, 21];

export function HourChart() {
  const { data, isPending, error } = usePlaystyle();
  const hours = data?.hours ?? [];
  const points = fillHours(hours);
  const extremes = bestAndWorstHour(hours);

  return (
    <ChartCard
      title="Por hora del día"
      description={`Porcentaje de victorias según la hora a la que empezó la partida (hora de España). Las barras claras tienen menos de ${MIN_HOUR_GAMES} partidas.`}
      headline={
        extremes && (
          <p className="mb-1 text-small text-muted">
            Tu mejor hora:{" "}
            <strong className="text-win">
              {formatHour(extremes.best.hour)} ({formatMetric(extremes.best.winrate, " %")} en{" "}
              {extremes.best.games})
            </strong>
            . Tu peor hora:{" "}
            <strong className="text-loss">
              {formatHour(extremes.worst.hour)} ({formatMetric(extremes.worst.winrate, " %")} en{" "}
              {extremes.worst.games})
            </strong>
            .
          </p>
        )
      }
      isPending={isPending}
      error={error}
      isEmpty={hours.length === 0}
      emptyMessage="Todavía no hay partidas guardadas."
      table={
        <table className="w-full text-left">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-4 font-medium">
                Hora
              </th>
              <th scope="col" className="py-1 pr-4 font-medium">
                Partidas
              </th>
              <th scope="col" className="py-1 font-medium">
                Victorias
              </th>
            </tr>
          </thead>
          <tbody>
            {hours.map((entry) => (
              <tr key={entry.hour}>
                <td className="py-1 pr-4">{formatHour(entry.hour)}</td>
                <td className="py-1 pr-4">{entry.games}</td>
                <td className="py-1">{formatMetric(entry.winrate, " %")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          accessibilityLayer={false}
          data={points}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid stroke={chartColors.grid} vertical={false} />
          <XAxis
            dataKey="hour"
            ticks={HOUR_TICKS}
            interval={0}
            tickFormatter={(hour: number) => `${hour}h`}
            tick={axisTick}
            stroke={chartColors.grid}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(value: number) => `${value} %`}
            width={44}
            tick={axisTick}
            stroke={chartColors.grid}
          />
          <ReferenceLine y={50} stroke={chartColors.axis} strokeDasharray="4 4" />
          <Tooltip
            cursor={{ fill: chartColors.band }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as (typeof points)[number] | undefined;
              if (!active || !point || point.games === 0) return null;
              return (
                <div className={tooltipBox}>
                  <p className="text-muted">
                    {formatHour(point.hour)} – {String(point.hour).padStart(2, "0")}:59
                  </p>
                  <p className="font-semibold">
                    {formatMetric(point.winrate, " %")} en {point.games}{" "}
                    {point.games === 1 ? "partida" : "partidas"}
                  </p>
                </div>
              );
            }}
          />
          <Bar dataKey="winrate" radius={[3, 3, 0, 0]} isAnimationActive={false}>
            {points.map((point) => (
              <Cell
                key={point.hour}
                fill={point.winrate >= 50 ? chartColors.win : chartColors.loss}
                fillOpacity={point.games >= MIN_HOUR_GAMES ? 0.9 : 0.3}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
