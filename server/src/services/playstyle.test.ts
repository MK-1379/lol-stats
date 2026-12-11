import { describe, expect, it } from "vitest";
import {
  computeMetrics,
  computePlaystyle,
  hourStats,
  localHour,
  type PlaystyleRow,
  RECENT_GAMES,
  sideStats,
} from "./playstyle.js";

function row(
  overrides: Partial<PlaystyleRow> = {},
  match: Partial<PlaystyleRow["match"]> = {},
): PlaystyleRow {
  return {
    teamId: 100,
    win: true,
    kills: 2,
    deaths: 4,
    assists: 10,
    cs: 30,
    visionScore: 60,
    goldEarned: 9000,
    damageToChampions: 12000,
    ...overrides,
    match: {
      gameCreation: new Date("2026-12-11T20:00:00Z"),
      gameDuration: 1800,
      scoreboard: [
        { teamId: 100, kills: 2 },
        { teamId: 100, kills: 18 },
        { teamId: 200, kills: 15 },
      ],
      ...match,
    },
  };
}

describe("computeMetrics", () => {
  it("devuelve null si no hay partidas", () => {
    expect(computeMetrics([])).toBeNull();
  });

  it("calcula medias por partida y por minuto", () => {
    expect(computeMetrics([row(), row({ win: false, deaths: 6 })])).toEqual({
      games: 2,
      winrate: 50,
      kda: 2.4,
      deaths: 5,
      killParticipation: 60,
      csPerMinute: 1,
      visionPerMinute: 2,
      goldPerMinute: 300,
      damagePerMinute: 400,
    });
  });

  it("solo suma las kills de tu equipo para la participación", () => {
    const result = computeMetrics([row({ teamId: 200, kills: 5, assists: 1 })]);

    expect(result?.killParticipation).toBe(40);
  });
});

describe("sideStats", () => {
  it("separa las partidas en lado azul y rojo", () => {
    const result = sideStats([row(), row({ win: false }), row({ teamId: 200 })]);

    expect(result).toEqual([
      { side: "blue", games: 2, wins: 1, winrate: 50 },
      { side: "red", games: 1, wins: 1, winrate: 100 },
    ]);
  });

  it("devuelve los dos lados aunque uno no tenga partidas", () => {
    expect(sideStats([row()])[1]).toEqual({ side: "red", games: 0, wins: 0, winrate: 0 });
  });
});

describe("localHour", () => {
  it("usa la hora de España, con el cambio de horario", () => {
    expect(localHour(new Date("2026-12-11T08:30:00Z"))).toBe(9);
    expect(localHour(new Date("2026-07-11T08:30:00Z"))).toBe(10);
    expect(localHour(new Date("2026-12-11T23:30:00Z"))).toBe(0);
  });
});

describe("hourStats", () => {
  it("agrupa por hora local y ordena de 0 a 23", () => {
    const result = hourStats([
      row({}, { gameCreation: new Date("2026-12-11T21:10:00Z") }),
      row({ win: false }, { gameCreation: new Date("2026-12-11T08:05:00Z") }),
      row({}, { gameCreation: new Date("2026-12-11T08:50:00Z") }),
    ]);

    expect(result).toEqual([
      { hour: 9, games: 2, wins: 1, winrate: 50 },
      { hour: 22, games: 1, wins: 1, winrate: 100 },
    ]);
  });
});

describe("computePlaystyle", () => {
  it("compara las últimas 20 partidas con toda la temporada", () => {
    const rows = [
      ...Array.from({ length: RECENT_GAMES }, () => row({ win: false })),
      ...Array.from({ length: 20 }, () => row()),
    ];

    const result = computePlaystyle(rows);

    expect(result.recent?.games).toBe(20);
    expect(result.recent?.winrate).toBe(0);
    expect(result.season?.games).toBe(40);
    expect(result.season?.winrate).toBe(50);
  });
});
