import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "../api/client";
import type { AccountHistory, Activity, Collection } from "../api/types";

export function useAccountHistory() {
  return useQuery({
    queryKey: ["account"],
    queryFn: () => fetchJson<AccountHistory | null>("/api/account"),
    staleTime: Infinity,
  });
}

export function useCollection() {
  return useQuery({
    queryKey: ["collection"],
    queryFn: () => fetchJson<Collection | null>("/api/collection"),
    staleTime: Infinity,
  });
}

export function useActivity() {
  return useQuery({
    queryKey: ["activity"],
    queryFn: () => fetchJson<Activity | null>("/api/activity"),
    staleTime: Infinity,
  });
}
