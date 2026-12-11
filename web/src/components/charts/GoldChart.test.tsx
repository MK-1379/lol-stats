import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GoldTimeline } from "../../api/types";
import { GoldChart } from "./GoldChart";

function renderChart(body: GoldTimeline | null) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <GoldChart matchId="EUW1_1" />
    </QueryClientProvider>,
  );
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GoldChart", () => {
  it("avisa de que la gráfica llegará con la próxima sincronización si aún no existe", async () => {
    const fetchMock = renderChart(null);

    expect(await screen.findByText(/próxima sincronización/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/matches/EUW1_1/timeline");
  });

  it("resume la partida en texto y lista los objetivos para lectores de pantalla", async () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    renderChart({
      gold: [
        { minute: 0, lead: 0 },
        { minute: 10, lead: 2000 },
        { minute: 20, lead: -1500 },
        { minute: 25, lead: 500 },
      ],
      objectives: [
        { minute: 8.5, type: "DRAGON", mine: true },
        { minute: 21, type: "BARON", mine: false },
      ],
    });

    expect(await screen.findByText(/Máxima ventaja \+2 mil \(10:00\)/)).toBeInTheDocument();
    expect(screen.getByText("Dragón para tu equipo en el 8:30")).toBeInTheDocument();
    expect(screen.getByText("Barón para el rival en el 21:00")).toBeInTheDocument();
  });
});
