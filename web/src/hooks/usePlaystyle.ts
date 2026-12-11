import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchJson } from "../api/client";
import type { Playstyle } from "../api/types";
import { useQueue } from "./useQueue";

export function usePlaystyle() {
  const { queue } = useQueue();
  return useQuery({
    queryKey: ["playstyle", queue],
    queryFn: () => fetchJson<Playstyle>(`/api/playstyle?queue=${queue}`),
    placeholderData: keepPreviousData,
  });
}
