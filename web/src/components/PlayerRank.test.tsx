import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlayerRank } from "./PlayerRank";

describe("PlayerRank", () => {
  it("muestra el emblema y el rango con la división", () => {
    const { container } = render(
      <PlayerRank rank={{ status: "ranked", tier: "EMERALD", division: "II", leaguePoints: 54 }} />,
    );

    expect(screen.getByText("Esmeralda II")).toBeInTheDocument();
    expect(screen.getByText(/con 54 LP/)).toBeInTheDocument();
    expect(container.querySelector("img")).toHaveAttribute("src", "/ranks/mini/emerald.webp");
  });

  it("avisa cuando el jugador no tiene rango en esa cola", () => {
    render(<PlayerRank rank={{ status: "unranked" }} />);

    expect(screen.getByText("Sin clasificar")).toBeInTheDocument();
  });

  it("no pinta nada mientras el rango no se ha consultado", () => {
    const { container } = render(<PlayerRank rank={null} />);

    expect(container).toBeEmptyDOMElement();
  });
});
