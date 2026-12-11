import { describe, expect, it } from "vitest";
import type { RiotTimeline, RiotTimelineEvent } from "../riot/riotClient.js";
import { objectiveType, toGoldTimeline, toMinute } from "./goldTimeline.js";

function participantFrames(blueGold: number, redGold: number) {
  const frames: Record<string, { totalGold: number }> = {};
  for (let id = 1; id <= 10; id++) {
    frames[String(id)] = { totalGold: id <= 5 ? blueGold : redGold };
  }
  return frames;
}

function monsterKill(overrides: Partial<RiotTimelineEvent>): RiotTimelineEvent {
  return { type: "ELITE_MONSTER_KILL", timestamp: 600_000, killerTeamId: 100, ...overrides };
}

describe("toMinute", () => {
  it("pasa milisegundos a minutos con un decimal", () => {
    expect(toMinute(0)).toBe(0);
    expect(toMinute(60_000)).toBe(1);
    expect(toMinute(1_644_000)).toBe(27.4);
  });
});

describe("objectiveType", () => {
  it("distingue el dragón ancestral de los elementales", () => {
    expect(objectiveType("DRAGON", "FIRE_DRAGON")).toBe("DRAGON");
    expect(objectiveType("DRAGON", "ELDER_DRAGON")).toBe("ELDER_DRAGON");
  });

  it("ignora los monstruos que no marcamos, como las larvas", () => {
    expect(objectiveType("HORDE")).toBeNull();
  });
});

describe("toGoldTimeline", () => {
  it("calcula la ventaja de oro del equipo azul en cada minuto", () => {
    const timeline: RiotTimeline = {
      info: {
        frames: [
          { timestamp: 0, participantFrames: participantFrames(500, 500), events: [] },
          { timestamp: 60_000, participantFrames: participantFrames(800, 600), events: [] },
          { timestamp: 120_000, participantFrames: participantFrames(1000, 1300), events: [] },
        ],
      },
    };

    expect(toGoldTimeline(timeline).gold).toEqual([
      { minute: 0, blueLead: 0 },
      { minute: 1, blueLead: 1000 },
      { minute: 2, blueLead: -1500 },
    ]);
  });

  it("guarda dragones, heraldo, barón y Atakhan con el equipo que los mató", () => {
    const timeline: RiotTimeline = {
      info: {
        frames: [
          {
            timestamp: 600_000,
            participantFrames: participantFrames(0, 0),
            events: [
              monsterKill({ monsterType: "DRAGON", monsterSubType: "WATER_DRAGON" }),
              monsterKill({ monsterType: "HORDE", timestamp: 360_000 }),
              monsterKill({ monsterType: "BARON_NASHOR", killerTeamId: 200, timestamp: 1_500_000 }),
              { type: "ITEM_PURCHASED", timestamp: 610_000, participantId: 1, itemId: 1055 },
            ],
          },
        ],
      },
    };

    expect(toGoldTimeline(timeline).objectives).toEqual([
      { minute: 10, type: "DRAGON", teamId: 100 },
      { minute: 25, type: "BARON", teamId: 200 },
    ]);
  });

  it("descarta objetivos sin equipo válido", () => {
    const timeline: RiotTimeline = {
      info: {
        frames: [{ events: [monsterKill({ monsterType: "DRAGON", killerTeamId: 300 })] }],
      },
    };

    expect(toGoldTimeline(timeline)).toEqual({ gold: [], objectives: [] });
  });
});
