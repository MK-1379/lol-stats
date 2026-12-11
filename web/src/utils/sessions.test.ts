import { describe, expect, it } from "vitest";
import { makeMatch } from "../test/factories";
import { formatPlayTime, groupSessions } from "./sessions";

const at = (iso: string, matchId: string, win = true, durationSeconds = 1800) =>
  makeMatch({ matchId, playedAt: iso, win, durationSeconds });

describe("groupSessions", () => {
  it("junta partidas separadas por menos de una hora y separa las demás", () => {
    const matches = [
      at("2026-12-11T19:10:00Z", "c", false),
      at("2026-12-11T18:35:00Z", "b"),
      at("2026-12-11T18:00:00Z", "a"),
      at("2026-12-10T21:00:00Z", "z"),
    ];

    const sessions = groupSessions(matches);

    expect(sessions.get("a")).toBe(sessions.get("c"));
    expect(sessions.get("c")).toEqual({
      id: "c",
      startedAt: "2026-12-11T18:00:00Z",
      games: 3,
      wins: 2,
      playSeconds: 5400,
    });
    expect(sessions.get("z")?.games).toBe(1);
  });

  it("mide el hueco desde que acaba una partida hasta que empieza la siguiente", () => {
    const matches = [
      at("2026-12-11T20:25:00Z", "b"),
      at("2026-12-11T19:00:00Z", "a", true, 1800),
    ];

    const sessions = groupSessions(matches);
    expect(sessions.get("a")).toBe(sessions.get("b"));
  });

  it("con un hueco de más de 60 minutos empieza otra sesión", () => {
    const sessions = groupSessions([
      at("2026-12-11T20:31:00Z", "b"),
      at("2026-12-11T19:00:00Z", "a", true, 1800),
    ]);

    expect(sessions.get("a")).not.toBe(sessions.get("b"));
  });
});

describe("formatPlayTime", () => {
  it("usa horas y minutos", () => {
    expect(formatPlayTime(6240)).toBe("1 h 44 min");
    expect(formatPlayTime(2280)).toBe("38 min");
    expect(formatPlayTime(7200)).toBe("2 h");
  });
});
