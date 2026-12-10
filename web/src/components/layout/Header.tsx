import { Brand } from "./Brand";
import { ChampionSearch } from "./ChampionSearch";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-panel/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-2 px-4 sm:gap-3">
        <Brand />
        <NavLinks />
        <ChampionSearch />
      </div>
    </header>
  );
}
