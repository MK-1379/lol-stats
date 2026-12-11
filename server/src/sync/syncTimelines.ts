import { prisma } from "../db/prisma.js";
import { getMatchTimeline } from "../riot/riotClient.js";
import { toGoldTimeline } from "../timeline/goldTimeline.js";

export async function syncTimelines(limit: number) {
  const pending = await prisma.match.findMany({
    where: { timeline: { is: null } },
    select: { matchId: true },
    orderBy: { gameCreation: "desc" },
    take: limit,
  });
  let filled = 0;

  for (const { matchId } of pending) {
    try {
      const timeline = await getMatchTimeline(matchId);
      await prisma.matchTimeline.create({
        data: { matchId, ...toGoldTimeline(timeline) },
      });
      filled++;
    } catch (error) {
      console.error(`[timeline] No se pudo guardar ${matchId}:`, error);
    }
  }

  return { filled, failed: pending.length - filled };
}
