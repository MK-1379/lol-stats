import { z } from "zod";
import type { StaticData, StaticEntry } from "../ddragon/staticData.js";

const ITEM_SLOTS = 7;
const itemIds = z.array(z.number()).length(ITEM_SLOTS);

export type LoadoutColumns = {
  spell1: number | null;
  spell2: number | null;
  keystone: number | null;
  subStyle: number | null;
  items: unknown;
};

function lookup(entries: Map<number, StaticEntry> | undefined, id: number): StaticEntry {
  return entries?.get(id) ?? { id, name: `#${id}`, icon: "" };
}

export function toLoadout(columns: LoadoutColumns, staticData: StaticData | null) {
  const { spell1, spell2, keystone, subStyle } = columns;
  const items = itemIds.safeParse(columns.items);

  if (spell1 === null || spell2 === null || keystone === null || subStyle === null || !items.success) {
    return null;
  }

  return {
    spells: [spell1, spell2].map((id) => lookup(staticData?.spells, id)),
    keystone: lookup(staticData?.runes, keystone),
    secondary: lookup(staticData?.runes, subStyle),
    items: items.data.map((id) => (id === 0 ? null : lookup(staticData?.items, id))),
  };
}
