import { useId, type ReactNode } from "react";

type PanelProps = {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  bare?: boolean;
};

export function Panel({
  title,
  aside,
  children,
  className = "",
  bodyClassName = "",
  bare = false,
}: PanelProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={`${bare ? "" : "panel"} ${className}`}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 px-panel pt-3 pb-1">
        <h2 id={titleId} className="font-display text-title font-bold tracking-wide">
          {title}
        </h2>
        {aside}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
