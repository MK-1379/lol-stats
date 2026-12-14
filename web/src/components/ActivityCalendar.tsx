import { useEffect, useId, useRef, useState } from "react";
import { useActivity } from "../hooks/useRiotExport";
import {
  buildYearGrid,
  busiestMonth,
  formatMonthName,
  longestStreak,
  monthLabels,
  yearsWithActivity,
} from "../utils/activity";
import { formatFullDate } from "../utils/format";
import { Panel } from "./ui/Panel";
import { StateMessage } from "./ui/StateMessage";

const WEEKDAY_LABELS = ["L", "", "X", "", "V", "", ""];

export function ActivityCalendar() {
  const { data, isPending, isError, error } = useActivity();
  const years = yearsWithActivity(data?.days ?? []);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const year = selectedYear ?? years.at(-1);

  return (
    <Panel
      title="Días jugados"
      className="min-w-0 lg:col-span-2"
      aside={
        years.length > 1 &&
        year !== undefined && (
          <YearSelect years={years} value={year} onChange={setSelectedYear} />
        )
      }
    >
      {isPending ? (
        <StateMessage kind="loading" message="Cargando actividad…" />
      ) : isError ? (
        <StateMessage kind="error" message={`No se pudo cargar la actividad: ${error.message}`} />
      ) : !data || year === undefined ? (
        <StateMessage
          kind="empty"
          message="Todavía no hay partidas guardadas ni exportación de Riot importada."
        />
      ) : (
        <YearCalendar year={year} days={data.days} exportedAt={data.exportedAt} />
      )}
    </Panel>
  );
}

function YearSelect({
  years,
  value,
  onChange,
}: {
  years: number[];
  value: number;
  onChange: (year: number) => void;
}) {
  const selectId = useId();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={selectId} className="text-small text-muted">
        Año
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="focus-ring min-h-9 rounded-ui border border-line bg-panel-2 px-2 text-small"
      >
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
}

function YearCalendar({
  year,
  days,
  exportedAt,
}: {
  year: number;
  days: string[];
  exportedAt: string | null;
}) {
  const yearDays = days.filter((day) => day.startsWith(`${year}-`));
  const weeks = buildYearGrid(year, new Set(yearDays));
  const labels = monthLabels(weeks);
  const streak = longestStreak(yearDays);
  const month = busiestMonth(yearDays);
  const summary = `${yearDays.length} días con LoL en ${year}`;
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, [year]);

  return (
    <div className="grid gap-panel p-panel">
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        <Stat label="Días con LoL" value={String(yearDays.length)} />
        <Stat label="Racha más larga" value={`${streak} ${streak === 1 ? "día" : "días"}`} />
        {month && (
          <Stat
            label="Mes con más días"
            value={`${formatMonthName(month.month)} (${month.days})`}
          />
        )}
      </dl>

      <div ref={scrollerRef} className="overflow-x-auto pb-1">
        <div
          role="img"
          aria-label={summary}
          className="grid w-full min-w-[46rem] gap-[3px] text-caption text-faint"
          style={{ gridTemplateColumns: `auto repeat(${weeks.length}, minmax(11px, 1fr))` }}
        >
          {labels.map((label) => (
            <span
              key={label.week}
              aria-hidden="true"
              className="whitespace-nowrap"
              style={{ gridRow: 1, gridColumn: label.week + 2 }}
            >
              {label.label}
            </span>
          ))}
          {WEEKDAY_LABELS.map((label, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="self-center pr-1 leading-none"
              style={{ gridRow: index + 2, gridColumn: 1 }}
            >
              {label}
            </span>
          ))}
          {weeks.flatMap((week, weekIndex) =>
            week.map(
              (cell, dayIndex) =>
                cell && (
                  <span
                    key={cell.date}
                    aria-hidden="true"
                    title={`${formatFullDate(`${cell.date}T12:00:00Z`)}${cell.played ? " · jugaste" : ""}`}
                    className={`aspect-square rounded-[2px] ${cell.played ? "bg-brand" : "bg-panel-2"}`}
                    style={{ gridRow: dayIndex + 2, gridColumn: weekIndex + 2 }}
                  />
                ),
            ),
          )}
        </div>
      </div>

      <p className="text-meta text-faint">
        Días con al menos una partida guardada
        {exportedAt &&
          ` o en los que abriste el cliente de LoL (incluye TFT) según la exportación de Riot hasta el ${formatFullDate(exportedAt)}`}
        , en hora de España.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-meta text-muted">{label}</dt>
      <dd className="font-display text-title font-bold tabular-nums">{value}</dd>
    </div>
  );
}
