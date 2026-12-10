import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useParams } from "react-router";
import { ChampionSearch } from "./ChampionSearch";

const champions = [
  { key: "Jinx", name: "Jinx" },
  { key: "Kaisa", name: "Kai'Sa" },
  { key: "Kayle", name: "Kayle" },
];

function BuildPageStub() {
  const { championKey } = useParams();
  return <p>Página de build de {championKey}</p>;
}

function renderSearch() {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(champions), { status: 200 }))),
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ChampionSearch />
        <Routes>
          <Route path="/" element={null} />
          <Route path="/campeon/:championKey" element={<BuildPageStub />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Buscador de campeones", () => {
  it("se abre al pulsar el botón y pone el foco en el campo de búsqueda", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.click(screen.getByRole("button", { name: /buscar campeón/i }));

    expect(screen.getByRole("dialog", { name: "Buscar campeón" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Nombre del campeón" })).toHaveFocus();
  });

  it("encuentra a Kai'Sa sin escribir el apóstrofo y abre su build con Enter", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.click(screen.getByRole("button", { name: /buscar campeón/i }));
    await user.type(screen.getByRole("combobox"), "kais");

    expect(await screen.findByRole("option", { name: /Kai'Sa/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await user.keyboard("{Enter}");

    expect(screen.getByText("Página de build de Kaisa")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("se mueve entre resultados con las flechas", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.click(screen.getByRole("button", { name: /buscar campeón/i }));
    await user.type(screen.getByRole("combobox"), "ka");
    await screen.findByRole("option", { name: /Kayle/ });
    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("option", { name: /Kayle/ })).toHaveAttribute("aria-selected", "true");
  });

  it("avisa si ningún campeón coincide", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.click(screen.getByRole("button", { name: /buscar campeón/i }));
    await user.type(screen.getByRole("combobox"), "zzz");

    expect(await screen.findByText("Ningún campeón coincide con «zzz».")).toBeInTheDocument();
  });

  it("se cierra con Escape y devuelve el foco al botón", async () => {
    const user = userEvent.setup();
    renderSearch();
    const trigger = screen.getByRole("button", { name: /buscar campeón/i });

    await user.click(trigger);
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
