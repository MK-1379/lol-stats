import type { MatchItem } from "../api/types";

export const SESSION_GAP_MINUTES = 60;

export type Session = {
  id: string;
  startedAt: string;
  games: number;
  wins: number;
  playSeconds: number;
};

function endTime(match: MatchItem) {
  return new Date(match.playedAt).getTime() + match.durationSeconds * 1000;
}

export function groupSessions(matches: MatchItem[]) {
  const sessionOf = new Map<string, Session>();
  let current: Session | null = null;
  let newer: MatchItem | null = null;

  for (const match of matches) {
    const gapMinutes = newer
      ? (new Date(newer.playedAt).getTime() - endTime(match)) / 60_000
      : Number.POSITIVE_INFINITY;

    if (!current || gapMinutes > SESSION_GAP_MINUTES) {
      current = { id: match.matchId, startedAt: match.playedAt, games: 0, wins: 0, playSeconds: 0 };
    }

    current.games++;
    if (match.win) current.wins++;
    current.playSeconds += match.durationSeconds;
    current.startedAt = match.playedAt;
    sessionOf.set(match.matchId, current);
    newer = match;
  }

  return sessionOf;
}

export function formatPlayTime(totalSeconds: number) {
  const totalMinutes = Math.round(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

const sessionDate = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatSessionStart(isoDate: string) {
  return sessionDate.format(new Date(isoDate));
}
