import { useState } from "react";
import { Link } from "react-router";
import { useSummary } from "../../hooks/useSummary";
import { formatRank, tierColor } from "../../utils/format";
import { scrollToTop } from "../../utils/scroll";

export function HeaderRank() {
  const { data } = useSummary();
  const [iconFailed, setIconFailed] = useState(false);
  const rank = data?.ranks[0];

  if (!rank) {
    return null;
  }

  const name = formatRank(rank.tier, rank.rank);

  return (
    <Link
      to={{ pathname: "/", hash: "resumen" }}
      onClick={scrollToTop}
      title="Ver mi perfil"
      className="focus-ring hidden h-9 shrink-0 items-center gap-1.5 rounded-ui bg-panel-2 px-2.5 text-small font-semibold whitespace-nowrap motion-safe:animate-panel-in md:flex"
    >
      {!iconFailed && (
        <img
          src={`/ranks/mini/${rank.tier.toLowerCase()}.webp`}
          alt=""
          width={20}
          height={20}
          onError={() => setIconFailed(true)}
          className="size-5 object-contain"
        />
      )}
      <span style={{ color: tierColor(rank.tier) }}>{name}</span>
      <span className="text-muted">· {rank.leaguePoints} LP</span>
    </Link>
  );
}
