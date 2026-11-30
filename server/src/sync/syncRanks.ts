import { RANKED_QUEUES } from "../config/queues.js";
import { prisma } from "../db/prisma.js";
import { getRankEntries } from "../riot/riotClient.js";

const RECENT_MATCHES = 20;
export const RANK_TTL_MS = 12 * 60 * 60 * 1000;

type LeagueEntry = {
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
};

type RankCheck = {
  puuid: string;
  checkedAt: Date;
};

export function pickStalePuuids(
  puuids: string[],
  checks: RankCheck[],
  now: Date,
  limit: number,
) {
  const checkedAt = new Map(checks.map((check) => [check.puuid, check.checkedAt.getTime()]));

  return puuids
    .filter((puuid) => {
      const time = checkedAt.get(puuid);
      return time === undefined || now.getTime() - time >= RANK_TTL_MS;
    })
    .sort((a, b) => (checkedAt.get(a) ?? 0) - (checkedAt.get(b) ?? 0))
    .slice(0, limit);
}

export function toRankCache(entries: LeagueEntry[]) {
  const solo = entries.find((entry) => entry.queueType === RANKED_QUEUES.solo.queueType);
  const flex = entries.find((entry) => entry.queueType === RANKED_QUEUES.flex.queueType);

  return {
    soloTier: solo?.tier ?? null,
    soloRank: solo?.rank ?? null,
    soloLp: solo?.leaguePoints ?? null,
    flexTier: flex?.tier ?? null,
    flexRank: flex?.rank ?? null,
    flexLp: flex?.leaguePoints ?? null,
  };
}

export async function syncScoreboardRanks(limit: number) {
  const recent = await prisma.match.findMany({
    orderBy: { gameCreation: "desc" },
    take: RECENT_MATCHES,
    select: { scoreboard: { select: { puuid: true } } },
  });
  const puuids = [
    ...new Set(recent.flatMap((match) => match.scoreboard.map((entry) => entry.puuid))),
  ];

  const checks = await prisma.playerRankCache.findMany({
    where: { puuid: { in: puuids } },
    select: { puuid: true, checkedAt: true },
  });
  const stale = pickStalePuuids(puuids, checks, new Date(), limit);
  let refreshed = 0;

  for (const puuid of stale) {
    try {
      const data = { ...toRankCache(await getRankEntries(puuid)), checkedAt: new Date() };
      await prisma.playerRankCache.upsert({
        where: { puuid },
        update: data,
        create: { puuid, ...data },
      });
      refreshed++;
    } catch (error) {
      console.warn(`[worker] No se pudo leer el rango de ${puuid}:`, error);
    }
  }

  return { refreshed, pending: stale.length - refreshed };
}
