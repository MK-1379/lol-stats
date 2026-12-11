import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "../api/client";
import type { GoldTimeline } from "../api/types";

export function useGoldTimeline(matchId: string) {
  return useQuery({
    queryKey: ["gold-timeline", matchId],
    queryFn: () =>
      fetchJson<GoldTimeline | null>(`/api/matches/${encodeURIComponent(matchId)}/timeline`),
    staleTime: Infinity,
  });
}
