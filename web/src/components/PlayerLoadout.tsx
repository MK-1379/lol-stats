import type { ScoreboardLoadout } from "../api/types";
import { GameIcon } from "./build/GameIcon";

const TRINKET_SLOT = 6;

export function SpellsAndRunes({ loadout }: { loadout: ScoreboardLoadout }) {
  return (
    <span className="hidden shrink-0 grid-flow-col grid-rows-2 gap-0.5 sm:grid">
      {loadout.spells.map((spell, index) => (
        <GameIcon key={`${spell.id}-${index}`} entry={spell} size="xs" />
      ))}
      <span className="grid size-5 place-items-center rounded-full bg-ink/10">
        <GameIcon entry={loadout.keystone} size="xs" round />
      </span>
      <span className="grid size-5 place-items-center">
        <GameIcon entry={loadout.secondary} size="xs" round />
      </span>
    </span>
  );
}

export function ItemSlots({ loadout }: { loadout: ScoreboardLoadout }) {
  const inventory = loadout.items.slice(0, TRINKET_SLOT);
  const trinket = loadout.items[TRINKET_SLOT] ?? null;
  const owned = loadout.items.filter((item) => item !== null);

  return (
    <span className="flex items-center gap-1">
      <span className="sr-only">
        {owned.length > 0 ? `Objetos: ${owned.map((item) => item.name).join(", ")}` : "Sin objetos"}
      </span>
      <span aria-hidden="true" className="grid grid-cols-3 gap-0.5">
        {inventory.map((item, index) => (
          <ItemSlot key={index} item={item} />
        ))}
      </span>
      <span aria-hidden="true">
        <ItemSlot item={trinket} round />
      </span>
    </span>
  );
}

function ItemSlot({ item, round = false }: { item: ScoreboardLoadout["items"][number]; round?: boolean }) {
  if (!item) {
    return <span className={`block size-5 bg-panel-2 ${round ? "rounded-full" : "rounded-ui"}`} />;
  }
  return <GameIcon entry={item} size="xs" round={round} />;
}
