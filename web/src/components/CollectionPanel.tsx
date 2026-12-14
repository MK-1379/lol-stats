import { useId, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import type { OwnedSkin } from "../api/types";
import { useAccountHistory, useCollection } from "../hooks/useRiotExport";
import { championOptions, chromaLabel, countByYear, topChampions } from "../utils/collection";
import { formatFullDate, skinLoadingUrl } from "../utils/format";
import { Panel } from "./ui/Panel";
import { StateMessage } from "./ui/StateMessage";

export const PAGE_SIZE = 24;
const ALL = "";

export function CollectionPanel() {
  const { data, isPending, isError, error } = useCollection();

  if (isPending) {
    return (
      <Panel title="Colección">
        <StateMessage kind="loading" message="Cargando colección…" />
      </Panel>
    );
  }

  if (isError) {
    return (
      <Panel title="Colección">
        <StateMessage kind="error" message={`No se pudo cargar la colección: ${error.message}`} />
      </Panel>
    );
  }

  if (!data) {
    return (
      <Panel title="Colección">
        <StateMessage
          kind="empty"
          message="Todavía no se ha importado la exportación de datos de Riot."
        />
      </Panel>
    );
  }

  return (
    <div className="grid gap-gap">
      <Panel
        title="Colección"
        aside={
          <p className="text-meta text-faint">
            Exportación de Riot del {formatFullDate(data.exportedAt)}
          </p>
        }
      >
        <CollectionSummary skins={data.skins} totals={data.totals} />
      </Panel>
      <SkinGallery skins={data.skins} />
    </div>
  );
}

function CollectionSummary({
  skins,
  totals,
}: {
  skins: OwnedSkin[];
  totals: { skins: number; chromas: number; champions: number };
}) {
  const { data: account } = useAccountHistory();
  const years = countByYear(skins);
  const maxYear = Math.max(1, ...years.map((year) => year.count));
  const top = topChampions(skins);

  return (
    <div className="grid gap-panel p-panel md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-panel">
        <dl className={`grid gap-2 ${totals.chromas > 0 ? "grid-cols-3" : "grid-cols-2"}`}>
          <Stat label="Skins" value={String(totals.skins)} />
          {totals.chromas > 0 && <Stat label="Cromas" value={String(totals.chromas)} />}
          <Stat label="Campeones" value={String(totals.champions)} />
        </dl>
        {account?.firstChampion && (
          <p className="text-small text-muted">
            Tu primer campeón fue{" "}
            <Link
              to={`/campeon/${account.firstChampion.key}`}
              className="focus-ring rounded-ui font-semibold text-ink underline decoration-line underline-offset-2 hover:decoration-brand"
            >
              {account.firstChampion.name}
            </Link>
            , el {formatFullDate(account.firstChampion.acquiredAt)}.
          </p>
        )}
        {top.length > 0 && (
          <div>
            <h3 className="text-meta font-semibold text-muted uppercase">Con más skins</h3>
            <ol className="mt-1 flex flex-wrap gap-2">
              {top.map((champion) => (
                <li
                  key={champion.key}
                  className="rounded-ui bg-panel-2 px-2 py-1 text-small font-semibold"
                >
                  {champion.name}{" "}
                  <span className="text-meta text-faint tabular-nums">{champion.count}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-meta font-semibold text-muted uppercase">Skins por año</h3>
        <ul className="mt-2 grid gap-1.5">
          {years.map((year, index) => (
            <li key={year.year} className="grid grid-cols-[3rem_1fr_2.5rem] items-center gap-2">
              <span className="text-small text-muted tabular-nums">{year.year}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-panel-2">
                <span
                  className="block h-full origin-left rounded-full bg-brand motion-safe:animate-grow-x"
                  style={
                    {
                      width: `${(year.count / maxYear) * 100}%`,
                      "--stagger": `${index * 60}ms`,
                    } as CSSProperties
                  }
                />
              </span>
              <span className="text-right text-small font-semibold tabular-nums">{year.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-ui bg-panel-2 px-3 py-2">
      <dt className="text-meta text-muted">{label}</dt>
      <dd className="font-display text-stat font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function SkinGallery({ skins }: { skins: OwnedSkin[] }) {
  const [champion, setChampion] = useState(ALL);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const selectId = useId();
  const options = championOptions(skins);
  const filtered = champion === ALL ? skins : skins.filter((skin) => skin.championKey === champion);
  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  function selectChampion(next: string) {
    setChampion(next);
    setVisible(PAGE_SIZE);
  }

  return (
    <Panel
      title="Skins"
      aside={
        <div className="flex items-center gap-2">
          <label htmlFor={selectId} className="text-small text-muted">
            Campeón
          </label>
          <select
            id={selectId}
            value={champion}
            onChange={(event) => selectChampion(event.target.value)}
            className="focus-ring min-h-9 rounded-ui border border-line bg-panel-2 px-2 text-small"
          >
            <option value={ALL}>Todos ({skins.length})</option>
            {options.map((option) => (
              <option key={option.key} value={option.key}>
                {option.name} ({option.count})
              </option>
            ))}
          </select>
        </div>
      }
    >
      <ul className="grid grid-cols-2 gap-3 p-panel sm:grid-cols-4 lg:grid-cols-6">
        {shown.map((skin) => (
          <SkinCard key={skin.id} skin={skin} />
        ))}
      </ul>
      {remaining > 0 && (
        <div className="px-panel pb-panel">
          <button
            type="button"
            className="btn w-full"
            onClick={() => setVisible((current) => current + PAGE_SIZE)}
          >
            Ver más ({remaining} restantes)
          </button>
        </div>
      )}
    </Panel>
  );
}

function SkinCard({ skin }: { skin: OwnedSkin }) {
  const [failed, setFailed] = useState(false);

  return (
    <li className="min-w-0">
      <figure>
        {failed ? (
          <div className="grid aspect-[308/560] place-items-center rounded-ui bg-panel-2 p-2 text-center text-meta text-muted">
            {skin.championName}
          </div>
        ) : (
          <img
            src={skinLoadingUrl(skin.championKey, skin.num)}
            alt=""
            loading="lazy"
            width={308}
            height={560}
            onError={() => setFailed(true)}
            className="aspect-[308/560] h-auto w-full rounded-ui bg-panel-2 object-cover"
          />
        )}
        <figcaption className="mt-1.5">
          <p className="truncate text-small font-semibold" title={skin.name}>
            {skin.name}
          </p>
          <p className="text-meta text-muted">
            <time dateTime={skin.acquiredAt}>{formatFullDate(skin.acquiredAt)}</time>
          </p>
          {skin.chromas.length > 0 && (
            <details className="mt-1 text-meta">
              <summary className="focus-ring w-fit cursor-pointer rounded-ui font-semibold text-brand">
                {skin.chromas.length} {skin.chromas.length === 1 ? "croma" : "cromas"}
              </summary>
              <ul className="mt-1 grid gap-0.5 text-muted">
                {skin.chromas.map((chroma) => (
                  <li key={chroma.id} className="truncate" title={chroma.name}>
                    {chromaLabel(skin.name, chroma.name)}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </figcaption>
      </figure>
    </li>
  );
}
