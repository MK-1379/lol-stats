import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AccountHistory, Collection, OwnedSkin } from "../api/types";
import { CollectionPanel, PAGE_SIZE } from "./CollectionPanel";

function makeSkins(count: number, championKey = "Ahri", championName = "Ahri"): OwnedSkin[] {
  return Array.from({ length: count }, (_, index) => ({
    id: 103001 + index,
    championKey,
    championName,
    num: index + 1,
    name: `${championName} ${index + 1}`,
    acquiredAt: "2025-06-01T10:00:00.000Z",
    chromas: [],
  }));
}

const account: AccountHistory = {
  accountCreatedAt: "2020-04-07T15:32:04.000Z",
  exportedAt: "2026-12-12T20:00:00.000Z",
  firstChampion: { key: "MissFortune", name: "Miss Fortune", acquiredAt: "2020-05-04T08:04:11.000Z" },
};

function renderPanel(collection: Collection | null) {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const body = String(input).includes("/api/account") ? account : collection;
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CollectionPanel />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CollectionPanel", () => {
  const skins = [...makeSkins(PAGE_SIZE + 2), ...makeSkins(1, "MonkeyKing", "Wukong")];
  const collection: Collection = {
    exportedAt: "2026-12-12T20:00:00.000Z",
    totals: { skins: skins.length, chromas: 4, champions: 172 },
    skins,
  };

  it("muestra los totales y el primer campeón enlazado a su build", async () => {
    renderPanel(collection);

    expect(await screen.findByText("172")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Miss Fortune" })).toHaveAttribute(
      "href",
      "/campeon/MissFortune",
    );
  });

  it("enseña las skins por páginas y carga más al pulsar", async () => {
    const user = userEvent.setup();
    renderPanel(collection);

    const gallery = await screen.findByRole("region", { name: "Skins" });
    expect(within(gallery).getAllByRole("listitem")).toHaveLength(PAGE_SIZE);

    await user.click(screen.getByRole("button", { name: "Ver más (3 restantes)" }));

    expect(within(gallery).getAllByRole("listitem")).toHaveLength(skins.length);
  });

  it("filtra por campeón", async () => {
    const user = userEvent.setup();
    renderPanel(collection);

    await user.selectOptions(await screen.findByLabelText("Campeón"), "MonkeyKing");

    const gallery = screen.getByRole("region", { name: "Skins" });
    expect(within(gallery).getAllByRole("listitem")).toHaveLength(1);
    expect(within(gallery).getByText("Wukong 1")).toBeInTheDocument();
  });

  it("muestra cuántos cromas tiene cada skin y sus colores al desplegar", async () => {
    const user = userEvent.setup();
    const [withChromas] = makeSkins(1, "Ahri", "Ahri");
    withChromas.name = "Ahri K/DA - ALL OUT";
    withChromas.chromas = [
      { id: 103034, name: "Ahri K/DA - ALL OUT (rubí)" },
      { id: 103035, name: "Ahri K/DA - ALL OUT (cuarzo rosa)" },
    ];
    renderPanel({
      exportedAt: "2026-12-12T20:00:00.000Z",
      totals: { skins: 1, chromas: 2, champions: 172 },
      skins: [withChromas],
    });

    await user.click(await screen.findByText("2 cromas"));

    expect(screen.getByText("rubí")).toBeVisible();
    expect(screen.getByText("cuarzo rosa")).toBeVisible();
  });

  it("avisa si todavía no se ha importado la exportación", async () => {
    renderPanel(null);

    expect(await screen.findByText(/Todavía no se ha importado/)).toBeInTheDocument();
  });
});
