import { useId } from "react";

export function Logo({ className = "" }: { className?: string }) {
  const maskId = useId();

  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <mask id={maskId}>
        <path fill="white" d="M16 2 28 12 16 30 4 12Z" />
        <g fill="none" stroke="black" strokeLinecap="round" strokeLinejoin="round">
          <path strokeWidth="1.6" strokeLinecap="butt" d="M4 12H28M10 6.9 16 12 22 6.9" />
          <path strokeWidth="2.4" d="M10.5 21.5 14.5 17.5 17 19.5 21.5 15" />
        </g>
      </mask>
      <rect width="32" height="32" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}
