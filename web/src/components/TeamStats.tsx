import { useId, useState } from "react";
import type { ScoreboardTeam } from "../api/types";
import {
  maxValue,
  percentOf,
  TEAM_METRICS,
  type TeamMetric,
  teamTotal,
} from "../utils/teamStats";
import { ChampionIcon } from "./ChampionIcon";
import { SegmentedControl } from "./ui/SegmentedControl";

const numberFormat = new Intl.NumberFormat("es-ES", { useGrouping: "always" });

export function TeamStats({ teams }: { teams: ScoreboardTeam[] }) {
  const [metric, setMetric] = useState<TeamMetric>("damageToChampions");
  const titleId = useId();
  const label = TEAM_METRICS.find((item) => item.value === metric)?.label ?? "";
  const max = maxValue(teams, metric);
  const [mine, enemy] = teams;
  const mineTotal = teamTotal(mine, metric);
  const enemyTotal = teamTotal(enemy, metric);
  const minePercent = percentOf(mineTotal, mineTotal + enemyTotal);

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 id={titleId} className="caption">
          Reparto por jugador
        </h3>
        <SegmentedControl
          label="Métrica del reparto"
          value={metric}
          onChange={setMetric}
          options={TEAM_METRICS.map(({ value, label: text }) => ({ value, label: text }))}
        />
      </div>

      <div className="mb-3">
        <p className="mb-1 flex justify-between text-meta tabular-nums">
          <span className="font-semibold text-win">
            Tu equipo: {numberFormat.format(mineTotal)}
          </span>
          <span className="font-semibold text-loss">
            Rival: {numberFormat.format(enemyTotal)}
          </span>
        </p>
        <div
          role="img"
          aria-label={`${label}: tu equipo ${minePercent} %, rival ${100 - minePercent} %`}
          className="flex h-2 overflow-hidden rounded-full bg-loss"
        >
          <div className="bg-win" style={{ width: `${minePercent}%` }} />
        </div>
      </div>

      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {[mine, enemy].map((team) => {
          const total = teamTotal(team, metric);
          return (
            <ul
              key={team.teamId}
              aria-label={team.isMyTeam ? "Tu equipo" : "Equipo rival"}
              className="space-y-1.5"
            >
              {team.players.map((player) => {
                const value = player[metric];
                return (
                  <li
                    key={`${player.gameName}-${player.champion}`}
                    className="flex items-center gap-2"
                  >
                    <ChampionIcon name={player.champion} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="flex justify-between gap-2 text-meta">
                        <span className={`truncate ${player.isMe ? "font-bold" : "text-muted"}`}>
                          {player.gameName || player.champion}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {numberFormat.format(value)}{" "}
                          <span className="text-faint">({percentOf(value, total)} %)</span>
                        </span>
                      </p>
                      <div aria-hidden="true" className="mt-0.5 h-1.5 rounded-full bg-panel-2">
                        <div
                          className={`h-full rounded-full ${team.isMyTeam ? "bg-win" : "bg-loss"}`}
                          style={{ width: `${(value / max) * 100}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          );
        })}
      </div>
    </section>
  );
}
