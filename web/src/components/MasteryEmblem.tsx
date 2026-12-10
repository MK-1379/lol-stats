import { useState } from "react";
import { masteryCrestUrl } from "../utils/format";

export function MasteryEmblem({ level }: { level: number }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      role="img"
      aria-label={`Maestría nivel ${level}`}
      className="flex shrink-0 flex-col items-center"
    >
      {!failed && (
        <img
          src={masteryCrestUrl(level)}
          alt=""
          width={64}
          height={48}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-12 w-16 object-cover object-[50%_60%]"
        />
      )}
      <span className="-mt-2 min-w-7 rounded-full border border-line bg-panel px-1.5 text-center text-caption font-bold tabular-nums">
        {level}
      </span>
    </div>
  );
}
