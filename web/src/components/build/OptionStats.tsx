import { winrateTone } from "../../utils/format";

type OptionStatsProps = {
  games: number;
  winrate: number;
  pickRate: number;
};

export function OptionStats({ games, winrate, pickRate }: OptionStatsProps) {
  return (
    <p className="shrink-0 text-right text-meta text-muted tabular-nums">
      <span className={`block text-small font-semibold ${winrateTone(winrate)}`}>{winrate}%</span>
      {games} {games === 1 ? "partida" : "partidas"}
      <span title="Porcentaje de partidas que eligen esta opción">
        {" · "}
        {pickRate}%<span className="sr-only"> de uso</span>
      </span>
    </p>
  );
}
