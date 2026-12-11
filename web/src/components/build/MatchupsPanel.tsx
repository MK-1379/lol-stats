import { useState } from "react";
import type { Matchup } from "../../api/types";
import { useChampionMatchups } from "../../hooks/useChampionMatchups";
import { winrateTone } from "../../utils/format";
import {
  isSmallSample,
  MIN_MATCHUP_GAMES,
  type MatchupSort,
  sortMatchups,
} from "../../utils/matchups";
import { ChampionBuildLink } from "../ChampionBuildLink";
import { ChampionIcon } from "../ChampionIcon";
import { Panel } from "../ui/Panel";
import { SegmentedControl } from "../ui/SegmentedControl";
import { StateMessage } from "../ui/StateMessage";

const VISIBLE_ROWS = 8;

type MatchupsPanelProps = {
  championKey: string;
  position: string | null;
};

export function MatchupsPanel({ championKey, position }: MatchupsPanelProps) {
  const { data, isPending, isError, error } = useChampionMatchups(championKey, position);
  const [sort, setSort] = useState<MatchupSort>("games");
  const [showAll, setShowAll] = useState(false);

  const sorted = data ? sortMatchups(data.matchups, sort) : [];
  const visible = showAll ? sorted : sorted.slice(0, VISIBLE_ROWS);

  return (
    <Panel
      title="Tus enfrentamientos"
      aside={
        <SegmentedControl
          label="Ordenar enfrentamientos"
          value={sort}
          onChange={setSort}
          options={[
            { value: "games", label: "Más jugados" },
            { value: "hardest", label: "Más difíciles" },
          ]}
        />
      }
    >
      {isPending ? (
        <StateMessage kind="loading" message="Cargando enfrentamientos…" />
      ) : isError ? (
        <StateMessage
          kind="error"
          message={`No se pudieron cargar los enfrentamientos: ${error.message}`}
        />
      ) : data.matchups.length === 0 ? (
        <StateMessage
          kind="empty"
          message={`Todavía no tienes partidas con ${data.champion.name} en esta posición.`}
        />
      ) : sorted.length === 0 ? (
        <StateMessage
          kind="empty"
          message={`Ningún rival tiene ${MIN_MATCHUP_GAMES} partidas o más todavía.`}
        />
      ) : (
        <>
          <ul className="divide-y divide-line">
            {visible.map((matchup) => (
              <MatchupRow key={matchup.champion} matchup={matchup} />
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-panel py-2">
            <p className="text-meta text-faint">
              Rival: el jugador del otro equipo en tu posición. Con menos de {MIN_MATCHUP_GAMES}{" "}
              partidas el porcentaje es orientativo.
            </p>
            {sorted.length > VISIBLE_ROWS && (
              <button
                type="button"
                onClick={() => setShowAll((current) => !current)}
                className="focus-ring rounded-ui text-small font-semibold text-muted hover:text-ink"
              >
                {showAll ? "Ver menos" : `Ver todos (${sorted.length})`}
              </button>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}

function MatchupRow({ matchup }: { matchup: Matchup }) {
  const losses = matchup.games - matchup.wins;
  const small = isSmallSample(matchup);

  return (
    <li className="flex items-center gap-3 px-panel py-2">
      <ChampionBuildLink champion={matchup.champion}>
        <ChampionIcon name={matchup.champion} size="sm" />
      </ChampionBuildLink>
      <span className="min-w-0 flex-1 truncate font-semibold">{matchup.champion}</span>
      <div aria-hidden="true" className="hidden w-28 items-center gap-2 sm:flex">
        <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-loss">
          <div className="bg-win" style={{ width: `${matchup.winrate}%` }} />
        </div>
        <span className="text-meta text-muted tabular-nums">
          {matchup.wins}/{losses}
        </span>
      </div>
      <p className="w-24 shrink-0 text-right tabular-nums">
        <span
          className={`block text-small font-semibold ${small ? "text-faint" : winrateTone(matchup.winrate)}`}
        >
          {matchup.winrate}%
          {small && <span className="sr-only"> (pocas partidas)</span>}
        </span>
        <span className="text-meta text-muted">
          {matchup.games} {matchup.games === 1 ? "partida" : "partidas"}
        </span>
      </p>
    </li>
  );
}
