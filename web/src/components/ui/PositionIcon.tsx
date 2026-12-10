import { formatPosition } from "../../utils/format";

const SHAPES: Record<string, { main: string; faint?: string }> = {
  TOP: {
    main: "M4 4 4 28.045 9 23V9H23L28.045 4Z",
    faint: "M21 14H14v7h7V14Zm5-3V26L11.014 26l-4 4H30V7.016Z",
  },
  JUNGLE: {
    main: "M25 3c-2.128 3.3-5.147 6.851-6.966 11.469A42.373 42.373 0 0 1 20 20a27.7 27.7 0 0 1 1-3C21 12.023 22.856 8.277 25 3ZM13 20c-1.488-4.487-4.76-6.966-9-9 3.868 3.136 4.422 7.52 5 12l3.743 3.312C14.215 27.917 16.527 30.451 17 31c4.555-9.445-3.366-20.8-8-28C11.67 9.573 13.717 13.342 13 20Zm8 5a15.271 15.271 0 0 1 0 2l4-4c.578-4.48 1.132-8.864 5-12-5.288 2.537-7.866 7.854-9 14Z",
  },
  MIDDLE: {
    main: "M25 4 4 25v5h5L30 9V4Z",
    faint: "M30 12.968l-4.008 4L26 26H17l-4 4H30ZM16.979 8 21 4H4V20.977L8 17 8 8h8.981Z",
  },
  BOTTOM: {
    main: "M29.997 5.955 25 11V25H11L5.955 29.997 30 30Z",
    faint: "M13 20h7V13H13v7ZM4 4V26.984l3.955-4L8 8 22.986 8l4-4H4Z",
  },
  UTILITY: {
    main: "M26 13c3.535 0 8-4 8-4H23l-3 3 2 7 5-2-3-4h2ZM22 5 20.827 3H13.062L12 5l5 6Zm-5 9-1-1-3 15 4 3 4-3-3-15ZM11 9H0s4.465 4 8 4h2l-3 4 5 2 2-7Z",
  },
};

type PositionIconProps = {
  position: string;
  className?: string;
};

export function PositionIcon({ position, className = "size-4" }: PositionIconProps) {
  const shape = SHAPES[position];
  const name = formatPosition(position);

  if (!shape) return <span className="text-meta text-muted">{name}</span>;

  return (
    <svg role="img" aria-label={name} viewBox="0 0 34 34" className={`shrink-0 ${className}`}>
      <title>{name}</title>
      {shape.faint && (
        <path d={shape.faint} fill="currentColor" fillRule="evenodd" opacity={0.4} />
      )}
      <path d={shape.main} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
