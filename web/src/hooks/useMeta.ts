import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "../api/client";
import type { AppMeta } from "../api/types";

const HEALTH_CHECK_MS = 60 * 1000;

export function useMeta() {
  return useQuery({
    queryKey: ["meta"],
    queryFn: () => fetchJson<AppMeta>("/api/meta"),
  });
}

export function useApiHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => fetchJson<{ status: string }>("/api/health"),
    refetchInterval: HEALTH_CHECK_MS,
    retry: false,
  });
}
