import type { ChampionListEntry } from "../api/types";

export function normalizeSearch(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

export function searchChampions(champions: ChampionListEntry[], query: string, limit = 8) {
  const needle = normalizeSearch(query);
  if (!needle) {
    return [];
  }

  const startsWith: ChampionListEntry[] = [];
  const contains: ChampionListEntry[] = [];

  for (const champion of champions) {
    const name = normalizeSearch(champion.name);
    if (name.startsWith(needle)) {
      startsWith.push(champion);
    } else if (name.includes(needle) || normalizeSearch(champion.key).includes(needle)) {
      contains.push(champion);
    }
  }

  return [...startsWith, ...contains].slice(0, limit);
}
