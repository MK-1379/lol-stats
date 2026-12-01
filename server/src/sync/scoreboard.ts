import { prisma } from "../db/prisma.js";
import { getMatch, type RiotMatch, type RiotParticipant } from "../riot/riotClient.js";

export function toLoadout(participant: RiotParticipant) {
  const [primary, secondary] = participant.perks.styles;

  return {
    spell1: participant.summoner1Id,
    spell2: participant.summoner2Id,
    keystone: primary.selections[0]?.perk ?? null,
    subStyle: secondary.style,
    items: [
      participant.item0,
      participant.item1,
      participant.item2,
      participant.item3,
      participant.item4,
      participant.item5,
      participant.item6,
    ],
  };
}

export function toScoreboardEntries(match: RiotMatch) {
  return match.info.participants.map((participant) => ({
    puuid: participant.puuid,
    gameName: participant.riotIdGameName,
    tagLine: participant.riotIdTagline,
    championId: participant.championId,
    teamId: participant.teamId,
    teamPosition: participant.teamPosition,
    win: participant.win,
    champLevel: participant.champLevel,
    kills: participant.kills,
    deaths: participant.deaths,
    assists: participant.assists,
    cs: participant.totalMinionsKilled + participant.neutralMinionsKilled,
    visionScore: participant.visionScore,
    goldEarned: participant.goldEarned,
    damageToChampions: participant.totalDamageDealtToChampions,
    ...toLoadout(participant),
  }));
}

export async function syncScoreboards() {
  const pending = await prisma.match.findMany({
    where: { scoreboard: { none: {} } },
    select: { matchId: true },
    orderBy: { gameCreation: "desc" },
  });

  for (const { matchId } of pending) {
    const match = await getMatch(matchId);
    await prisma.scoreboardEntry.createMany({
      data: toScoreboardEntries(match).map((entry) => ({ matchId, ...entry })),
      skipDuplicates: true,
    });
  }

  return { filled: pending.length };
}

export async function fillMissingLoadouts(limit: number) {
  const pending = await prisma.match.findMany({
    where: { scoreboard: { some: { spell1: null } } },
    select: { matchId: true },
    orderBy: { gameCreation: "desc" },
    take: limit,
  });
  let filled = 0;

  for (const { matchId } of pending) {
    try {
      const match = await getMatch(matchId);
      await prisma.$transaction(
        match.info.participants.map((participant) =>
          prisma.scoreboardEntry.updateMany({
            where: { matchId, puuid: participant.puuid },
            data: toLoadout(participant),
          }),
        ),
      );
      filled++;
    } catch (error) {
      console.warn(`[worker] No se pudieron completar los objetos de ${matchId}:`, error);
    }
  }

  return { filled };
}
