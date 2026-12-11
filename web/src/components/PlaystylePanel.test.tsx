import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Playstyle, PlaystyleMetrics } from "../api/types";
import { PlaystylePanel } from "./PlaystylePanel";

const season: PlaystyleMetrics = {
  games: 700,
  winrate: 51,
  kda: 3.1,
  deaths: 5.2,
  killParticipation: 62,
  csPerMinute: 1.2,
  visionPerMinute: 2.1,
  goldPerMinute: 310,
  damagePerMinute: 420,
};

function renderPanel(body: Playstyle) {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <PlaystylePanel />
    </QueryClientProvider>,
  );
  return fetchMock;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("PlaystylePanel", () => {
  it("compara las últimas partidas con la temporada y dice si vas mejor o peor", async () => {
    const fetchMock = renderPanel({
      recent: { ...season, games: 20, winrate: 40, deaths: 6.5 },
      season,
      sides: [
        { side: "blue", games: 360, wins: 192, winrate: 53.4 },
        { side: "red", games: 340, wins: 171, winrate: 50.4 },
      ],
      hours: [],
    });

    const winrateRow = await screen.findByRole("row", { name: /Victorias/ });

    expect(fetchMock).toHaveBeenCalledWith("/api/playstyle?queue=all");
    expect(within(winrateRow).getByText(/peor que tu media/)).toBeInTheDocument();
    const deathsRow = screen.getByRole("row", { name: /Muertes/ });
    expect(within(deathsRow).getByText(/peor que tu media/)).toBeInTheDocument();
    expect(within(deathsRow).getByText("▲")).toBeInTheDocument();
    const kdaRow = screen.getByRole("row", { name: /KDA/ });
    expect(within(kdaRow).getByText(/igual que tu media/)).toBeInTheDocument();
  });

  it("enseña el winrate de cada lado con su número de partidas", async () => {
    renderPanel({
      recent: season,
      season,
      sides: [
        { side: "blue", games: 360, wins: 192, winrate: 53.4 },
        { side: "red", games: 340, wins: 171, winrate: 50.4 },
      ],
      hours: [],
    });

    const sides = await screen.findByRole("region", { name: "Lado del mapa" });

    expect(within(sides).getByText("53,4 %")).toBeInTheDocument();
    expect(within(sides).getByText("en 340 partidas")).toBeInTheDocument();
  });

  it("muestra un mensaje si aún no hay partidas", async () => {
    renderPanel({ recent: null, season: null, sides: [], hours: [] });

    expect(await screen.findByText("Todavía no hay partidas guardadas.")).toBeInTheDocument();
  });
});
