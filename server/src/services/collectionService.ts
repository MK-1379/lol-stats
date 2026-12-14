import * as collectionRepository from "../repositories/collectionRepository.js";
import { toLocalDay } from "../riotExport/extract.js";

export async function getAccountHistory() {
  const [riotExport, firstChampion] = await Promise.all([
    collectionRepository.findRiotExport(),
    collectionRepository.findFirstChampion(),
  ]);
  if (!riotExport) return null;

  return {
    accountCreatedAt: riotExport.accountCreatedAt,
    exportedAt: riotExport.exportedAt,
    firstChampion: firstChampion && {
      key: firstChampion.championKey,
      name: firstChampion.championName,
      acquiredAt: firstChampion.acquiredAt,
    },
  };
}

export async function getCollection() {
  const [riotExport, championCount, skins] = await Promise.all([
    collectionRepository.findRiotExport(),
    collectionRepository.countOwnedChampions(),
    collectionRepository.findOwnedSkins(),
  ]);
  if (!riotExport) return null;

  return {
    exportedAt: riotExport.exportedAt,
    totals: { skins: skins.length, chromas: riotExport.chromaCount, champions: championCount },
    skins: skins.map((skin) => ({
      id: skin.skinId,
      championKey: skin.championKey,
      championName: skin.championName,
      num: skin.num,
      name: skin.name,
      acquiredAt: skin.acquiredAt,
    })),
  };
}

export async function getActivity() {
  const [riotExport, exportDays, matches] = await Promise.all([
    collectionRepository.findRiotExport(),
    collectionRepository.findActivityDays(),
    collectionRepository.findMatchDates(),
  ]);
  const days = new Set(exportDays.map((row) => row.day));
  for (const match of matches) {
    days.add(toLocalDay(match.gameCreation));
  }
  if (days.size === 0) return null;

  return { exportedAt: riotExport?.exportedAt ?? null, days: [...days].sort() };
}
