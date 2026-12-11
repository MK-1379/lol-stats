import cron from "node-cron";
import { env } from "./config/env.js";
import { refreshCoachSummaries } from "./services/coachSummaryService.js";
import { syncChampions } from "./sync/syncChampions.js";
import { syncPlayer } from "./sync/syncPlayer.js";
import { fillMissingLoadouts, syncScoreboards } from "./sync/scoreboard.js";
import { syncOwnBuilds } from "./sync/syncBuilds.js";
import { syncHighEloBuilds } from "./sync/syncHighElo.js";
import { syncScoreboardRanks } from "./sync/syncRanks.js";
import { syncTimelines } from "./sync/syncTimelines.js";

const LOADOUT_BACKFILL_PER_RUN = 20;
const TIMELINES_PER_RUN = 20;

async function runChampionSync() {
  try {
    const result = await syncChampions();
    console.log(`[worker] Campeones: ${result.count} (versión ${result.version})`);
  } catch (error) {
    console.error("[worker] Error sincronizando campeones:", error);
  }
}

async function runPlayerSync() {
  try {
    const result = await syncPlayer(env.RIOT_GAME_NAME, env.RIOT_TAG_LINE);
    console.log(
      `[worker] ${new Date().toISOString()} partidas nuevas: ${result.newMatches}`,
    );
    const scoreboards = await syncScoreboards();
    if (scoreboards.filled > 0) {
      console.log(`[worker] Marcadores completados: ${scoreboards.filled}`);
    }
    const loadouts = await fillMissingLoadouts(LOADOUT_BACKFILL_PER_RUN);
    if (loadouts.filled > 0) {
      console.log(`[worker] Objetos y runas completados: ${loadouts.filled} partidas`);
    }
    const timelines = await syncTimelines(TIMELINES_PER_RUN);
    if (timelines.filled > 0) {
      console.log(`[worker] Gráficas de oro guardadas: ${timelines.filled}`);
    }
    const builds = await syncOwnBuilds();
    if (builds.filled > 0) {
      console.log(`[worker] Builds guardadas: ${builds.filled}`);
    }
    const ranks = await syncScoreboardRanks(env.RANK_REFRESH_PER_RUN);
    if (ranks.refreshed > 0) {
      console.log(`[worker] Rangos de jugadores actualizados: ${ranks.refreshed}`);
    }
  } catch (error) {
    console.error("[worker] Error sincronizando el jugador:", error);
  }
}

async function runHighEloSync() {
  try {
    const result = await syncHighEloBuilds(env.HIGH_ELO_MATCHES_PER_RUN);
    console.log(
      `[worker] Alto elo: ${result.saved} partidas nuevas de ${result.players} jugadores, ${result.pruned} borradas`,
    );
  } catch (error) {
    console.error("[worker] Error recogiendo partidas de alto elo:", error);
  }
}

let coachRunning = false;

async function runCoachSummaries() {
  if (coachRunning) {
    return;
  }
  coachRunning = true;
  try {
    const result = await refreshCoachSummaries();
    if (result.generated > 0 || result.failed > 0) {
      console.log(
        `[worker] Resúmenes del coach: ${result.generated} nuevos, ${result.failed} con error`,
      );
    }
  } catch (error) {
    console.error("[worker] Error generando los resúmenes del coach:", error);
  } finally {
    coachRunning = false;
  }
}

console.log("Worker iniciado");

await runChampionSync();
await runPlayerSync();
void runCoachSummaries();

cron.schedule("*/30 * * * *", runPlayerSync);

cron.schedule("15 * * * *", runHighEloSync);

cron.schedule("5,35 * * * *", runCoachSummaries);

cron.schedule("0 4 * * *", runChampionSync);
