import { z } from "zod";
import * as matchRepository from "../repositories/matchRepository.js";
import * as playerRepository from "../repositories/playerRepository.js";
import { BLUE_TEAM, OBJECTIVE_TYPES } from "../timeline/goldTimeline.js";

const goldSchema = z.array(z.object({ minute: z.number(), blueLead: z.number() }));
const objectivesSchema = z.array(
  z.object({ minute: z.number(), type: z.enum(OBJECTIVE_TYPES), teamId: z.number() }),
);

export function toMyPerspective(gold: unknown, objectives: unknown, myTeamId: number) {
  const sign = myTeamId === BLUE_TEAM ? 1 : -1;

  return {
    gold: goldSchema.parse(gold).map(({ minute, blueLead }) => ({
      minute,
      lead: blueLead * sign || 0,
    })),
    objectives: objectivesSchema.parse(objectives).map(({ minute, type, teamId }) => ({
      minute,
      type,
      mine: teamId === myTeamId,
    })),
  };
}

export async function getGoldTimeline(matchId: string) {
  const [timeline, player] = await Promise.all([
    matchRepository.findTimeline(matchId),
    playerRepository.findPlayer(),
  ]);
  if (!timeline) return null;

  const me = player ? await matchRepository.findTeamId(matchId, player.puuid) : null;
  return toMyPerspective(timeline.gold, timeline.objectives, me?.teamId ?? BLUE_TEAM);
}
