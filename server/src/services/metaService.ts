import { getStaticData } from "../ddragon/staticData.js";
import * as buildRepository from "../repositories/buildRepository.js";
import * as playerRepository from "../repositories/playerRepository.js";

export const REGION = "EUW";

const FIRST_YEAR_BASED_MAJOR = 15;
const YEAR_OFFSET = 10;

export function formatPatch(version: string) {
  const [major, minor] = version.split(".").map(Number);
  if (!Number.isInteger(major) || !Number.isInteger(minor)) {
    return null;
  }
  const displayMajor = major >= FIRST_YEAR_BASED_MAJOR ? major + YEAR_OFFSET : major;
  return `${displayMajor}.${minor}`;
}

export async function getMeta() {
  const [staticData, lastSync] = await Promise.all([
    getStaticData().catch(() => null),
    playerRepository.findLastSync(),
  ]);

  return {
    region: REGION,
    patch: staticData ? formatPatch(staticData.version) : null,
    lastSyncAt: lastSync?.takenAt ?? null,
  };
}

export function getChampionList() {
  return buildRepository.findAllChampions();
}
