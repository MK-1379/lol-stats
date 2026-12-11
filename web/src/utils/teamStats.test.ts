import { describe, expect, it } from "vitest";
import type { ScoreboardPlayer, ScoreboardTeam } from "../api/types";
import { maxValue, percentOf, teamTotal } from "./teamStats";

function player(kills: number, goldEarned: number): ScoreboardPlayer {
  return {
    gameName: "x",
    tagLine: "EUW",
    isMe: false,
    champion: "Nami",
    position: "UTILITY",
    champLevel: 12,
    rank: null,
    loadout: null,
    win: true,
    kills,
    deaths: 0,
    assists: 0,
    kda: 0,
    cs: 0,
    visionScore: 10,
    goldEarned,
    damageToChampions: 1000,
  };
}

function team(players: ScoreboardPlayer[]): ScoreboardTeam {
  return { teamId: 100, isMyTeam: true, win: true, kills: 0, goldEarned: 0, players };
}

describe("teamTotal", () => {
  it("suma la métrica de los jugadores del equipo", () => {
    expect(teamTotal(team([player(3, 9000), player(7, 11000)]), "kills")).toBe(10);
    expect(teamTotal(team([player(3, 9000), player(7, 11000)]), "goldEarned")).toBe(20000);
  });
});

describe("percentOf", () => {
  it("redondea el porcentaje y no divide entre cero", () => {
    expect(percentOf(3, 10)).toBe(30);
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(0, 0)).toBe(0);
  });
});

describe("maxValue", () => {
  it("busca el máximo entre los diez jugadores", () => {
    const teams = [team([player(3, 0), player(12, 0)]), team([player(9, 0)])];

    expect(maxValue(teams, "kills")).toBe(12);
  });

  it("nunca devuelve 0 para no dividir entre cero en las barras", () => {
    expect(maxValue([team([player(0, 0)])], "kills")).toBe(1);
  });
});
