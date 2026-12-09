import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "../api/client";
import type { ChampionListEntry } from "../api/types";

export function useChampionList() {
  return useQuery({
    queryKey: ["champion-list"],
    queryFn: () => fetchJson<ChampionListEntry[]>("/api/champion-list"),
    staleTime: Number.POSITIVE_INFINITY,
  });
}
