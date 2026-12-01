import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ScoreboardLoadout } from "../api/types";
import { ItemSlots, LoadoutStrip, SpellsAndRunes } from "./PlayerLoadout";

const entry = (id: number, name: string) => ({ id, name, icon: `/${id}.png` });

const loadout: ScoreboardLoadout = {
  spells: [entry(4, "Destello"), entry(7, "Curar")],
  keystone: entry(8214, "Invocar a Aery"),
  secondary: entry(8300, "Inspiración"),
  items: [entry(3870, "Ecos de Helia"), null, entry(3158, "Botas jonias"), null, null, null, entry(3364, "Lente del oráculo")],
};

describe("SpellsAndRunes", () => {
  it("muestra los dos hechizos, la runa clave y el árbol secundario", () => {
    render(<SpellsAndRunes loadout={loadout} />);

    for (const name of ["Destello", "Curar", "Invocar a Aery", "Inspiración"]) {
      expect(screen.getByAltText(name)).toBeInTheDocument();
    }
  });
});

describe("ItemSlots", () => {
  it("pinta 6 huecos de inventario más el trinket y anuncia los objetos", () => {
    const { container } = render(<ItemSlots loadout={loadout} />);

    expect(container.querySelectorAll("img")).toHaveLength(3);
    expect(container.querySelectorAll("span.bg-panel-2")).toHaveLength(4);
    expect(
      screen.getByText("Objetos: Ecos de Helia, Botas jonias, Lente del oráculo"),
    ).toBeInTheDocument();
  });

  it("dice que no hay objetos si el inventario está vacío", () => {
    render(<ItemSlots loadout={{ ...loadout, items: Array(7).fill(null) }} />);

    expect(screen.getByText("Sin objetos")).toBeInTheDocument();
  });
});

describe("LoadoutStrip", () => {
  it("muestra hechizos, runas y objetos en una sola fila", () => {
    const { container } = render(<LoadoutStrip loadout={loadout} />);

    expect(screen.getByAltText("Destello")).toBeInTheDocument();
    expect(screen.getByAltText("Invocar a Aery")).toBeInTheDocument();
    expect(screen.getByText(/Objetos: Ecos de Helia/)).toBeInTheDocument();
    expect(container.querySelectorAll("img")).toHaveLength(7);
  });
});
