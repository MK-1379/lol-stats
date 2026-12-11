import type { RiotTimeline } from "../riot/riotClient.js";

export const OBJECTIVE_TYPES = ["DRAGON", "ELDER_DRAGON", "HERALD", "BARON", "ATAKHAN"] as const;
export type ObjectiveType = (typeof OBJECTIVE_TYPES)[number];

export type GoldPoint = { minute: number; blueLead: number };
export type Objective = { minute: number; type: ObjectiveType; teamId: number };

export const BLUE_TEAM = 100;
export const RED_TEAM = 200;
const PLAYERS_PER_TEAM = 5;

export function toMinute(milliseconds: number) {
  return Math.round(milliseconds / 6000) / 10;
}

export function objectiveType(monsterType?: string, monsterSubType?: string): ObjectiveType | null {
  if (monsterType === "DRAGON") {
    return monsterSubType === "ELDER_DRAGON" ? "ELDER_DRAGON" : "DRAGON";
  }
  if (monsterType === "RIFTHERALD") return "HERALD";
  if (monsterType === "BARON_NASHOR") return "BARON";
  if (monsterType === "ATAKHAN") return "ATAKHAN";
  return null;
}

export function toGoldTimeline(timeline: RiotTimeline) {
  const gold: GoldPoint[] = timeline.info.frames.flatMap((frame) => {
    if (frame.timestamp === undefined || !frame.participantFrames) return [];

    let blueLead = 0;
    for (const [participantId, stats] of Object.entries(frame.participantFrames)) {
      blueLead += Number(participantId) <= PLAYERS_PER_TEAM ? stats.totalGold : -stats.totalGold;
    }
    return [{ minute: toMinute(frame.timestamp), blueLead }];
  });

  const objectives: Objective[] = timeline.info.frames
    .flatMap((frame) => frame.events)
    .flatMap((event) => {
      if (event.type !== "ELITE_MONSTER_KILL") return [];
      const type = objectiveType(event.monsterType, event.monsterSubType);
      const teamId = event.killerTeamId;
      if (!type || (teamId !== BLUE_TEAM && teamId !== RED_TEAM)) return [];
      return [{ minute: toMinute(event.timestamp), type, teamId }];
    });

  return { gold, objectives };
}
