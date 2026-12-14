import * as collectionRepository from "../repositories/collectionRepository.js";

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
  const [riotExport, days] = await Promise.all([
    collectionRepository.findRiotExport(),
    collectionRepository.findActivityDays(),
  ]);
  if (!riotExport) return null;

  return { exportedAt: riotExport.exportedAt, days: days.map((row) => row.day) };
}
