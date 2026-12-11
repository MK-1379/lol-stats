import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchJson } from "../api/client";
import type { ChampionMatchups } from "../api/types";

export function useChampionMatchups(championKey: string, position: string | null) {
  return useQuery({
    queryKey: ["champion-matchups", championKey.toLowerCase(), position],
    queryFn: () => {
      const query = position ? `?position=${encodeURIComponent(position)}` : "";
      return fetchJson<ChampionMatchups>(
        `/api/champions/${encodeURIComponent(championKey)}/matchups${query}`,
      );
    },
    placeholderData: keepPreviousData,
  });
}
