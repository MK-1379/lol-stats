import { Link, useLocation } from "react-router";
import { scrollToTop } from "../../utils/scroll";
import { PROFILE_SECTIONS } from "./sections";

export function NavLinks() {
  const { pathname, hash } = useLocation();
  const currentSection = pathname === "/" ? hash.slice(1) || "resumen" : null;

  return (
    <nav aria-label="Principal" className="ml-auto min-w-0 overflow-x-auto">
      <ul className="flex items-center gap-0.5">
        {PROFILE_SECTIONS.map((section) => {
          const isCurrent = section.id === currentSection;
          return (
            <li key={section.id}>
              <Link
                to={{ pathname: "/", hash: section.id }}
                onClick={scrollToTop}
                aria-current={isCurrent ? "page" : undefined}
                className={`focus-ring block rounded-ui px-1.5 py-1.5 text-meta whitespace-nowrap sm:px-2.5 sm:text-small font-semibold transition-colors ${
                  isCurrent ? "bg-panel-2 text-ink" : "text-muted hover:bg-panel-2 hover:text-ink"
                }`}
              >
                {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
