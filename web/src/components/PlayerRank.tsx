import { useState } from "react";
import type { ScoreboardRank } from "../api/types";
import { formatRank, tierColor } from "../utils/format";

export function PlayerRank({ rank }: { rank: ScoreboardRank | null }) {
  const [iconFailed, setIconFailed] = useState(false);

  if (!rank) return null;

  if (rank.status === "unranked") {
    return <span className="block truncate text-faint">Sin clasificar</span>;
  }

  const name = formatRank(rank.tier, rank.division);

  return (
    <span className="flex min-w-0 items-center gap-1" title={`${name} · ${rank.leaguePoints} LP`}>
      {!iconFailed && (
        <img
          src={`/ranks/mini/${rank.tier.toLowerCase()}.webp`}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          onError={() => setIconFailed(true)}
          className="size-4 shrink-0 object-contain"
        />
      )}
      <span className="truncate font-semibold" style={{ color: tierColor(rank.tier) }}>
        {name}
      </span>
      <span className="sr-only"> con {rank.leaguePoints} LP</span>
    </span>
  );
}
