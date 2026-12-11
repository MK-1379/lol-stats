import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { ScoreboardPlayer, ScoreboardTeam } from "../api/types";
import { TeamStats } from "./TeamStats";

function player(gameName: string, kills: number, damageToChampions: number): ScoreboardPlayer {
  return {
    gameName,
    tagLine: "EUW",
    isMe: gameName === "Yo",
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
    goldEarned: 8000,
    damageToChampions,
  };
}

const teams: ScoreboardTeam[] = [
  {
    teamId: 100,
    isMyTeam: true,
    win: true,
    kills: 10,
    goldEarned: 16000,
    players: [player("Yo", 2, 6000), player("Aliado", 8, 18000)],
  },
  {
    teamId: 200,
    isMyTeam: false,
    win: false,
    kills: 5,
    goldEarned: 16000,
    players: [player("Rival", 5, 16000)],
  },
];

describe("TeamStats", () => {
  it("empieza por el daño y enseña la parte de cada jugador en su equipo", () => {
    render(<TeamStats teams={teams} />);

    const myTeam = screen.getByRole("list", { name: "Tu equipo" });

    expect(within(myTeam).getByText("Yo").closest("li")).toHaveTextContent("6.000 (25 %)");
    const split = screen.getByRole("img", { name: "Daño: tu equipo 60 %, rival 40 %" });
    expect(split).toBeInTheDocument();
  });

  it("cambia de métrica con los botones", async () => {
    render(<TeamStats teams={teams} />);

    await userEvent.click(screen.getByRole("button", { name: "Asesinatos" }));

    const myTeam = screen.getByRole("list", { name: "Tu equipo" });
    expect(within(myTeam).getByText("Aliado").closest("li")).toHaveTextContent("8 (80 %)");
    expect(screen.getByText("Rival: 5")).toBeInTheDocument();
  });
});
