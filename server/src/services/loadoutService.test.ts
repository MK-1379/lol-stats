import { describe, expect, it } from "vitest";
import type { StaticData } from "../ddragon/staticData.js";
import { toLoadout } from "./loadoutService.js";

const entry = (id: number, name: string) => ({ id, name, icon: `${name}.png` });

const staticData: StaticData = {
  version: "16.23.1",
  items: new Map([
    [3870, { ...entry(3870, "Ecos"), kind: "completed" as const }],
    [3364, { ...entry(3364, "Lente"), kind: "other" as const }],
  ]),
  runes: new Map([
    [8214, entry(8214, "Aery")],
    [8300, entry(8300, "Inspiración")],
  ]),
  spells: new Map([
    [4, entry(4, "Destello")],
    [7, entry(7, "Curar")],
  ]),
};

const columns = {
  spell1: 4,
  spell2: 7,
  keystone: 8214,
  subStyle: 8300,
  items: [3870, 0, 0, 0, 0, 0, 3364],
};

describe("toLoadout", () => {
  it("convierte los ids en nombre e icono y deja null los huecos vacíos", () => {
    const loadout = toLoadout(columns, staticData);

    expect(loadout?.spells.map((spell) => spell.name)).toEqual(["Destello", "Curar"]);
    expect(loadout?.keystone.name).toBe("Aery");
    expect(loadout?.secondary.name).toBe("Inspiración");
    expect(loadout?.items).toHaveLength(7);
    expect(loadout?.items[0]?.name).toBe("Ecos");
    expect(loadout?.items[1]).toBeNull();
    expect(loadout?.items[6]?.name).toBe("Lente");
  });

  it("devuelve null si la partida todavía no tiene objetos guardados", () => {
    expect(toLoadout({ ...columns, spell1: null, items: null }, staticData)).toBeNull();
  });

  it("sigue funcionando sin Data Dragon, con iconos vacíos", () => {
    const loadout = toLoadout(columns, null);

    expect(loadout?.keystone).toEqual({ id: 8214, name: "#8214", icon: "" });
  });
});
