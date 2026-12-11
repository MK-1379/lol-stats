import { env } from "../config/env.js";
import { SEASON_START } from "../config/season.js";
import { prisma } from "../db/prisma.js";
import { syncSeason } from "../sync/syncSeason.js";

const LOG_EVERY = 25;

try {
  console.log(`Descargando partidas desde ${SEASON_START.toISOString().slice(0, 10)}...`);
  const result = await syncSeason(env.RIOT_GAME_NAME, env.RIOT_TAG_LINE, (done, total) => {
    if (done % LOG_EVERY === 0 || done === total) {
      console.log(`[temporada] ${done}/${total}`);
    }
  });
  console.log(`Partidas de la temporada en Riot: ${result.found}`);
  console.log(`Nuevas guardadas: ${result.saved}`);
  console.log(`Descartadas (remakes): ${result.skipped}`);
  console.log(`Con error: ${result.failed}`);
} finally {
  await prisma.$disconnect();
}
