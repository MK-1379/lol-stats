import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../api/types";
import { ActivityCalendar } from "./ActivityCalendar";

function renderCalendar(activity: Activity | null) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(activity), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <ActivityCalendar />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ActivityCalendar", () => {
  const activity: Activity = {
    exportedAt: "2026-12-12T20:00:00.000Z",
    days: ["2025-05-01", "2026-03-01", "2026-03-02", "2026-03-03", "2026-04-10"],
  };

  it("abre en el último año con sus días, racha y mes con más días", async () => {
    renderCalendar(activity);

    expect(await screen.findByRole("img", { name: "4 días con LoL en 2026" })).toBeInTheDocument();
    expect(screen.getByText("3 días")).toBeInTheDocument();
    expect(screen.getByText("marzo (3)")).toBeInTheDocument();
  });

  it("cambia de año", async () => {
    const user = userEvent.setup();
    renderCalendar(activity);

    await user.selectOptions(await screen.findByLabelText("Año"), "2025");

    expect(screen.getByRole("img", { name: "1 días con LoL en 2025" })).toBeInTheDocument();
  });

  it("avisa si todavía no hay partidas ni exportación", async () => {
    renderCalendar(null);

    expect(await screen.findByText(/Todavía no hay partidas guardadas/)).toBeInTheDocument();
  });

  it("explica de dónde salen los días cuando solo hay partidas", async () => {
    renderCalendar({ exportedAt: null, days: ["2026-12-14"] });

    expect(
      await screen.findByText("Días con al menos una partida guardada, en hora de España."),
    ).toBeInTheDocument();
  });
});
