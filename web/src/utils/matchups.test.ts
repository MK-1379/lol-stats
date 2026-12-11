import { describe, expect, it } from "vitest";
import type { Matchup } from "../api/types";
import { isSmallSample, sortMatchups } from "./matchups";

function matchup(champion: string, games: number, winrate: number): Matchup {
  return { champion, games, wins: Math.round((games * winrate) / 100), winrate };
}

const list = [
  matchup("Thresh", 20, 55),
  matchup("Nautilus", 18, 39),
  matchup("Lulu", 3, 0),
  matchup("Leona", 18, 61),
];

describe("sortMatchups", () => {
  it("«Más jugados» ordena por partidas y desempata por peor winrate", () => {
    expect(sortMatchups(list, "games").map((m) => m.champion)).toEqual([
      "Thresh",
      "Nautilus",
      "Leona",
      "Lulu",
    ]);
  });

  it("«Más difíciles» quita las muestras pequeñas y ordena por peor winrate", () => {
    expect(sortMatchups(list, "hardest").map((m) => m.champion)).toEqual([
      "Nautilus",
      "Thresh",
      "Leona",
    ]);
  });

  it("no modifica el array original", () => {
    const copy = [...list];
    sortMatchups(list, "games");

    expect(list).toEqual(copy);
  });
});

describe("isSmallSample", () => {
  it("marca como muestra pequeña menos de 5 partidas", () => {
    expect(isSmallSample(matchup("Lulu", 4, 50))).toBe(true);
    expect(isSmallSample(matchup("Lulu", 5, 50))).toBe(false);
  });
});
