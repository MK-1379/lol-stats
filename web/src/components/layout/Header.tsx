import { useScrolledPast } from "../../hooks/useScrolledPast";
import { Brand } from "./Brand";
import { ChampionSearch } from "./ChampionSearch";
import { HeaderRank } from "./HeaderRank";
import { NavLinks } from "./NavLinks";
import { PatchChip } from "./PatchChip";
import { SyncStatus } from "./SyncStatus";
import { ThemeToggle } from "./ThemeToggle";

const SHOW_RANK_AFTER_PX = 160;

export function Header() {
  const scrolled = useScrolledPast(SHOW_RANK_AFTER_PX);

  return (
    <header
      className={`sticky top-0 z-20 border-b border-line bg-panel/85 backdrop-blur-md transition-shadow ${
        scrolled ? "shadow-lg shadow-black/10" : ""
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-3 px-4 lg:gap-5">
        <Brand />
        <NavLinks />
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {scrolled ? <HeaderRank /> : <PatchChip />}
          <ChampionSearch />
          <SyncStatus />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
