import { useId } from "react";

const FACETS = [
  { d: "M16 2 22 7 16 12 10 7Z", opacity: 1 },
  { d: "M10 7 16 12H4Z", opacity: 0.72 },
  { d: "M22 7 28 12H16Z", opacity: 0.5 },
  { d: "M4 12H16V30Z", opacity: 0.85 },
  { d: "M16 12H28L16 30Z", opacity: 0.4 },
];

export function Logo({ className = "" }: { className?: string }) {
  const maskId = useId();

  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <mask id={maskId}>
        <rect width="32" height="32" fill="white" />
        <path
          fill="none"
          stroke="black"
          strokeWidth="1"
          strokeLinejoin="round"
          d="M4 12H28M10 7 16 12 22 7M16 12V30"
        />
      </mask>
      <g fill="currentColor" mask={`url(#${maskId})`}>
        {FACETS.map((facet) => (
          <path key={facet.d} d={facet.d} fillOpacity={facet.opacity} />
        ))}
      </g>
    </svg>
  );
}
