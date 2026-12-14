import type { OwnedSkin } from "../api/types";

export function countByYear(skins: OwnedSkin[]) {
  const counts = new Map<number, number>();
  for (const skin of skins) {
    const year = Number(skin.acquiredAt.slice(0, 4));
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year - b.year);
}

export function championOptions(skins: OwnedSkin[]) {
  const options = new Map<string, { key: string; name: string; count: number }>();
  for (const skin of skins) {
    const option = options.get(skin.championKey) ?? {
      key: skin.championKey,
      name: skin.championName,
      count: 0,
    };
    option.count += 1;
    options.set(skin.championKey, option);
  }
  return [...options.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function topChampions(skins: OwnedSkin[], limit = 3) {
  return championOptions(skins)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"))
    .slice(0, limit);
}

export function chromaLabel(skinName: string, chromaName: string) {
  const variant = chromaName.match(/\(([^)]+)\)\s*$/)?.[1];
  return chromaName.startsWith(skinName) && variant ? variant : chromaName;
}
