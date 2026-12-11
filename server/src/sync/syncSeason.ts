import { RANKED_QUEUES } from "../config/queues.js";
import { SEASON_START } from "../config/season.js";
import { getAccountByRiotId, getMatchIds } from "../riot/riotClient.js";
import { findNewMatchIds, saveOwnMatch } from "./syncPlayer.js";

export const PAGE_SIZE = 100;

export type SeasonProgress = (done: number, total: number) => void;

export async function fetchSeasonMatchIds(
  puuid: string,
  queueId: number,
  since = SEASON_START,
) {
  const ids: string[] = [];
  let start = 0;
  let page: string[];

  do {
    page = await getMatchIds(puuid, queueId, PAGE_SIZE, { start, startTime: since });
    ids.push(...page);
    start += PAGE_SIZE;
  } while (page.length === PAGE_SIZE);

  return ids;
}

export async function syncSeason(
  gameName: string,
  tagLine: string,
  onProgress: SeasonProgress = () => {},
) {
  const account = await getAccountByRiotId(gameName, tagLine);

  const ids: string[] = [];
  for (const queue of Object.values(RANKED_QUEUES)) {
    ids.push(...(await fetchSeasonMatchIds(account.puuid, queue.queueId)));
  }

  const pending = await findNewMatchIds(ids);
  let saved = 0;
  let skipped = 0;
  let failed = 0;

  for (const [index, matchId] of pending.entries()) {
    try {
      if (await saveOwnMatch(matchId, account.puuid)) {
        saved++;
      } else {
        skipped++;
      }
    } catch (error) {
      failed++;
      console.error(`[temporada] No se pudo guardar ${matchId}:`, error);
    }
    onProgress(index + 1, pending.length);
  }

  return { found: ids.length, pending: pending.length, saved, skipped, failed };
}
