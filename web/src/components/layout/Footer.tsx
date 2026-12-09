import type { ReactNode } from "react";
import { Link } from "react-router";
import { useApiHealth, useMeta } from "../../hooks/useMeta";
import { formatRelative } from "../../utils/format";
import { scrollToTop } from "../../utils/scroll";
import { Brand } from "./Brand";
import { PORTFOLIO_URL, PROFILE_SECTIONS, REPOSITORY_URL } from "./sections";

export function Footer() {
  const { data: meta } = useMeta();

  return (
    <footer className="mt-8 border-t border-line bg-panel">
      <div className="mx-auto max-w-[1080px] px-4 pt-8 pb-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-3 max-w-[34ch] text-small text-muted">
              Estadísticas personales de League of Legends: rango, partidas, campeones y un coach
              que analiza mis últimas partidas.
            </p>
          </div>

          <FooterColumn title="Secciones">
            {PROFILE_SECTIONS.map((section) => (
              <li key={section.id}>
                <Link
                  to={{ pathname: "/", hash: section.id }}
                  onClick={scrollToTop}
                  className="focus-ring rounded-ui hover:text-ink"
                >
                  {section.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Datos">
            <li>
              <ApiStatus />
            </li>
            <li>
              Región {meta?.region ?? "EUW"}
              {meta?.patch && ` · Parche ${meta.patch}`}
            </li>
            {meta?.lastSyncAt && <li>Sincronizado {formatRelative(meta.lastSyncAt)}</li>}
            <li>Riot Games API y Data Dragon</li>
          </FooterColumn>

          <FooterColumn title="Proyecto">
            <li>
              <ExternalLink href={REPOSITORY_URL}>Código en GitHub</ExternalLink>
            </li>
            <li>
              <ExternalLink href={PORTFOLIO_URL}>Portfolio</ExternalLink>
            </li>
            <li>Hecho por Mario Díaz</li>
            <li>Versión {__APP_VERSION__}</li>
          </FooterColumn>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-[80ch] text-caption text-faint">
            LoLStats no está respaldado por Riot Games y no refleja las opiniones de Riot Games ni
            de nadie oficialmente involucrado en la producción o gestión de las propiedades de Riot
            Games. Riot Games y todas las propiedades asociadas son marcas comerciales o marcas
            registradas de Riot Games, Inc.
          </p>
          <button type="button" onClick={scrollToTop} className="btn shrink-0 self-start">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            Volver arriba
          </button>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 text-meta font-semibold text-faint">{title}</h2>
      <ul className="space-y-1.5 text-small text-muted">{children}</ul>
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="focus-ring inline-flex items-center gap-1 rounded-ui hover:text-ink"
    >
      {children}
      <span aria-hidden="true">↗</span>
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

function ApiStatus() {
  const { isPending, isError } = useApiHealth();
  const tone = isPending ? "bg-faint" : isError ? "bg-loss" : "bg-ok";
  const label = isPending ? "Comprobando la API…" : isError ? "API sin respuesta" : "API operativa";

  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className={`size-2 rounded-full ${tone}`} />
      {label}
    </span>
  );
}
