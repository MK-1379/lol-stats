import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { useMeta } from "../../hooks/useMeta";
import { useNow } from "../../hooks/useNow";
import { formatRelative } from "../../utils/format";

const STALE_AFTER_MS = 60 * 60 * 1000;

export function SyncStatus() {
  const { data } = useMeta();
  const queryClient = useQueryClient();
  const isFetching = useIsFetching() > 0;
  const now = useNow();
  const lastSyncAt = data?.lastSyncAt;

  if (!lastSyncAt) {
    return null;
  }

  const isFresh = now - new Date(lastSyncAt).getTime() < STALE_AFTER_MS;
  const relative = formatRelative(lastSyncAt, now);

  return (
    <button
      type="button"
      onClick={() => queryClient.invalidateQueries()}
      disabled={isFetching}
      aria-label={`Sincronizado ${relative}. Recargar datos`}
      title={`Sincronizado ${relative}. Pulsa para recargar los datos`}
      className="focus-ring flex h-9 shrink-0 items-center gap-2 rounded-ui px-2 text-small font-semibold whitespace-nowrap text-muted transition-colors hover:bg-panel-2 hover:text-ink disabled:cursor-wait"
    >
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${isFresh ? "bg-ok" : "bg-gold"} ${
          isFetching ? "motion-safe:animate-pulse" : ""
        }`}
        style={{
          boxShadow: `0 0 0 3px color-mix(in srgb, var(${isFresh ? "--ok" : "--gold"}) 22%, transparent)`,
        }}
      />
      <span className="hidden sm:inline">{relative}</span>
    </button>
  );
}
