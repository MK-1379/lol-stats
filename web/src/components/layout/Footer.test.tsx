import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { Footer } from "./Footer";

function renderFooter(healthStatus: number) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url === "/api/health") {
        return Promise.resolve(new Response(JSON.stringify({ status: "ok" }), { status: healthStatus }));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({ region: "EUW", patch: "26.24", lastSyncAt: new Date().toISOString() }),
          { status: 200 },
        ),
      );
    }),
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Footer", () => {
  it("muestra la región, el parche y la última sincronización", async () => {
    renderFooter(200);

    expect(await screen.findByText("Región EUW · Parche 26.24")).toBeInTheDocument();
    expect(screen.getByText("Sincronizado ahora mismo")).toBeInTheDocument();
  });

  it("no muestra ningún aviso cuando /api/health responde", async () => {
    renderFooter(200);

    expect(await screen.findByText("Región EUW · Parche 26.24")).toBeInTheDocument();
    expect(screen.queryByText("API sin respuesta")).not.toBeInTheDocument();
  });

  it("avisa si la API no responde", async () => {
    renderFooter(503);

    expect(await screen.findByText("API sin respuesta")).toBeInTheDocument();
  });

  it("enlaza a las secciones del perfil y al repositorio", () => {
    renderFooter(200);

    expect(screen.getByRole("link", { name: "Coach" })).toHaveAttribute("href", "/#coach");
    expect(screen.getByRole("link", { name: /Código en GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/MK-1379/lol-stats",
    );
  });
});
