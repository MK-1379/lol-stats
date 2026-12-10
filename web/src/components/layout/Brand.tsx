import { Link } from "react-router";
import { scrollToTop } from "../../utils/scroll";
import { Logo } from "./Logo";

export function Brand() {
  return (
    <Link
      to={{ pathname: "/", hash: "resumen" }}
      onClick={scrollToTop}
      className="focus-ring flex shrink-0 items-center gap-2 rounded-ui"
    >
      <Logo className="size-7 text-brand" />
      <span className="font-display text-[1.375rem] max-sm:sr-only leading-none font-bold tracking-wide">
        LoL<span className="text-brand">Stats</span>
      </span>
    </Link>
  );
}
