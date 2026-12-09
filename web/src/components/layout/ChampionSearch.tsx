import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import { useChampionList } from "../../hooks/useChampionList";
import { searchChampions } from "../../utils/search";
import { ChampionIcon } from "../ChampionIcon";

export function ChampionSearch() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        className="focus-ring flex size-9 shrink-0 items-center justify-center gap-2 rounded-ui whitespace-nowrap border border-line bg-panel-2 text-small text-faint transition-colors hover:border-faint hover:text-muted xl:w-48 xl:justify-start xl:px-2.5"
      >
        <SearchIcon />
        <span className="sr-only xl:not-sr-only xl:whitespace-nowrap">Buscar campeón…</span>
        <kbd className="ml-auto hidden rounded-[3px] border border-line px-1 font-sans text-caption font-semibold text-muted xl:inline">
          Ctrl K
        </kbd>
      </button>
      {open && <SearchDialog onClose={close} />}
    </>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const navigate = useNavigate();
  const { data: champions, isPending, isError } = useChampionList();
  const results = searchChampions(champions ?? [], query);
  const active = results[activeIndex];

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function choose(key: string) {
    onClose();
    navigate(`/campeon/${key}`);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      choose(active.key);
    } else if (event.key === "Tab") {
      event.preventDefault();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  const message = isPending
    ? "Cargando campeones…"
    : isError
      ? "No se pudo cargar la lista de campeones."
      : !query.trim()
        ? "Escribe el nombre de un campeón para ver su build."
        : results.length === 0
          ? `Ningún campeón coincide con «${query.trim()}».`
          : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar campeón"
        className="w-full max-w-md overflow-hidden rounded-ui border border-line bg-panel shadow-2xl motion-safe:animate-panel-in"
      >
        <div className="flex items-center gap-2 border-b border-line px-3 text-faint">
          <SearchIcon />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Nombre del campeón"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={active ? `${listId}-${active.key}` : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder="Jinx, Kai'Sa, Wukong…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
            className="h-12 w-full bg-transparent text-heading text-ink outline-none placeholder:text-faint"
          />
          <kbd className="rounded-[3px] border border-line px-1 font-sans text-caption font-semibold text-muted">
            Esc
          </kbd>
        </div>
        <ul id={listId} role="listbox" aria-label="Campeones" className="max-h-80 overflow-y-auto">
          {results.map((champion, index) => {
            const isActive = index === activeIndex;
            return (
              <li
                key={champion.key}
                id={`${listId}-${champion.key}`}
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(champion.key)}
                className={`mx-1 my-0.5 flex cursor-pointer items-center gap-3 rounded-ui px-2 py-1.5 first:mt-1 last:mb-1 ${
                  isActive ? "bg-panel-2 text-ink" : "text-muted"
                }`}
              >
                <ChampionIcon name={champion.name} size="sm" />
                <span className="font-semibold">{champion.name}</span>
                {isActive && (
                  <span aria-hidden="true" className="ml-auto text-meta text-faint">
                    Ver build ↵
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {message && (
          <p role="status" className="px-4 py-3 text-small text-faint">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
