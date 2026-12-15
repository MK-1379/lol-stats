import type { Playstyle, PlaystyleMetrics } from "../api/types";
import { usePlaystyle } from "../hooks/usePlaystyle";
import { winrateTone } from "../utils/format";
import { compareMetric, formatMetric, METRIC_ROWS, type Trend } from "../utils/playstyle";
import { Panel } from "./ui/Panel";
import { StateMessage } from "./ui/StateMessage";

const TREND_STYLES: Record<Trend, { label: string; className: string }> = {
  better: { label: "mejor que tu media", className: "text-win" },
  worse: { label: "peor que tu media", className: "text-loss" },
  same: { label: "igual que tu media", className: "text-faint" },
};

function trendIcon(trend: Trend, recent: number, season: number) {
  if (trend === "same") return "=";
  return recent > season ? "▲" : "▼";
}

const SIDE_LABELS = { blue: "Lado azul", red: "Lado rojo" } as const;

export function PlaystylePanel() {
  const { data, isPending, isError, error } = usePlaystyle();

  return (
    <Panel title="Tu estilo de juego" bodyClassName="p-panel">
      {isPending ? (
        <StateMessage kind="loading" message="Calculando tu estilo de juego…" className="px-0" />
      ) : isError ? (
        <StateMessage
          kind="error"
          message={`No se pudo cargar tu estilo de juego: ${error.message}`}
          className="px-0"
        />
      ) : !data.recent || !data.season ? (
        <StateMessage kind="empty" message="Todavía no hay partidas guardadas." className="px-0" />
      ) : (
        <div className="grid gap-5">
          <Comparison recent={data.recent} season={data.season} />
          <Sides sides={data.sides} />
        </div>
      )}
    </Panel>
  );
}

type ComparisonProps = { recent: PlaystyleMetrics; season: PlaystyleMetrics };

function Comparison({ recent, season }: ComparisonProps) {
  return (
    <table className="w-full text-left text-small">
      <caption className="mb-2 text-left text-meta text-muted">
        Tus últimas {recent.games} partidas comparadas con toda la temporada ({season.games}{" "}
        partidas).
      </caption>
      <thead className="text-caption text-faint uppercase">
        <tr className="border-b border-line">
          <th scope="col" className="py-1 font-semibold">
            Métrica
          </th>
          <th scope="col" className="py-1 text-right font-semibold">
            Últimas {recent.games}
          </th>
          <th scope="col" className="py-1 text-right font-semibold">
            Temporada
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {METRIC_ROWS.map(({ key, label, higherIsBetter, suffix }) => {
          const result = compareMetric(recent[key], season[key], higherIsBetter);
          const trend = TREND_STYLES[result];
          return (
            <tr key={key}>
              <th scope="row" className="py-1.5 font-normal text-muted">
                {label}
              </th>
              <td className="py-1.5 text-right font-semibold tabular-nums">
                {formatMetric(recent[key], suffix)}{" "}
                <span aria-hidden="true" className={`text-meta ${trend.className}`}>
                  {trendIcon(result, recent[key], season[key])}
                </span>
                <span className="sr-only">, {trend.label}</span>
              </td>
              <td className="py-1.5 text-right text-muted tabular-nums">
                {formatMetric(season[key], suffix)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Sides({ sides }: { sides: Playstyle["sides"] }) {
  return (
    <section aria-label="Lado del mapa">
      <h3 className="caption mb-2">Lado del mapa</h3>
      <ul className="grid grid-cols-2 gap-gap">
        {sides.map(({ side, games, winrate }) => (
          <li
            key={side}
            className="rounded-ui bg-panel-2 px-3 py-2"
          >
            <p className={`text-meta font-semibold ${side === "blue" ? "text-win" : "text-loss"}`}>
              {SIDE_LABELS[side]}
            </p>
            <p className="text-small">
              <span
                className={`text-stat font-bold tabular-nums ${games ? winrateTone(winrate) : "text-faint"}`}
              >
                {formatMetric(winrate, " %")}
              </span>{" "}
              <span className="text-muted tabular-nums">
                en {games} {games === 1 ? "partida" : "partidas"}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
