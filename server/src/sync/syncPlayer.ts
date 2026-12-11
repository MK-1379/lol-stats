import { RANKED_QUEUES } from "../config/queues.js";
import { prisma } from "../db/prisma.js";
import {
  getAccountByRiotId,
  getSummoner,
  getRankEntries,
  getMatchIds,
  getMatch,
  getTopMasteries,
} from "../riot/riotClient.js";
import { toScoreboardEntries } from "./scoreboard.js";

const MIN_GAME_SECONDS = 300;
const TOP_MASTERIES = 3;

export async function syncPlayer(gameName: string, tagLine: string, count = 20) {
  const account = await getAccountByRiotId(gameName, tagLine);
  const summoner = await getSummoner(account.puuid);

  const playerData = {
    gameName: account.gameName,
    tagLine: account.tagLine,
    profileIconId: summoner.profileIconId,
  };

  await prisma.player.upsert({
    where: { puuid: account.puuid },
    update: playerData,
    create: { puuid: account.puuid, ...playerData },
  });

  const queues = Object.values(RANKED_QUEUES);
  const ranks = await getRankEntries(account.puuid);
  const rankedEntries = ranks.filter((entry) =>
    queues.some((queue) => queue.queueType === entry.queueType),
  );

  if (rankedEntries.length > 0) {
    await prisma.rankSnapshot.createMany({
      data: rankedEntries.map((entry) => ({ puuid: account.puuid, ...entry })),
    });
  }

  const matchIds: string[] = [];
  for (const queue of queues) {
    matchIds.push(...(await getMatchIds(account.puuid, queue.queueId, count)));
  }

  const newIds = await findNewMatchIds(matchIds);
  let saved = 0;

  for (const matchId of newIds) {
    if (await saveOwnMatch(matchId, account.puuid)) saved++;
  }

  const masteries = await syncMasteries(account.puuid);

  return { newMatches: saved, ranks: rankedEntries, masteries };
}

export async function findNewMatchIds(matchIds: string[]) {
  const existing = await prisma.match.findMany({
    where: { matchId: { in: matchIds } },
    select: { matchId: true },
  });
  const existingIds = new Set(existing.map((match) => match.matchId));
  return [...new Set(matchIds)].filter((id) => !existingIds.has(id));
}

export async function saveOwnMatch(matchId: string, puuid: string) {
  const match = await getMatch(matchId);
  if (match.info.gameDuration < MIN_GAME_SECONDS) return false;

  const me = match.info.participants.find((p) => p.puuid === puuid);
  if (!me) return false;

  await prisma.match.create({
    data: {
      matchId: match.metadata.matchId,
      queueId: match.info.queueId,
      gameCreation: new Date(match.info.gameCreation),
      gameDuration: match.info.gameDuration,
      participants: {
        create: {
          puuid,
          championId: me.championId,
          teamPosition: me.teamPosition,
          win: me.win,
          kills: me.kills,
          deaths: me.deaths,
          assists: me.assists,
          cs: me.totalMinionsKilled + me.neutralMinionsKilled,
          visionScore: me.visionScore,
        },
      },
      scoreboard: {
        createMany: { data: toScoreboardEntries(match) },
      },
    },
  });
  return true;
}

async function syncMasteries(puuid: string) {
  const masteries = await getTopMasteries(puuid, TOP_MASTERIES);

  await prisma.$transaction([
    prisma.championMastery.deleteMany({ where: { puuid } }),
    prisma.championMastery.createMany({
      data: masteries.map((mastery) => ({
        puuid,
        championId: mastery.championId,
        level: mastery.championLevel,
        points: mastery.championPoints,
        lastPlayedAt: new Date(mastery.lastPlayTime),
      })),
    }),
  ]);

  return masteries.length;
}
