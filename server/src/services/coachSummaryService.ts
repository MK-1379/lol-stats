import * as llmClient from "../ai/llmClient.js";
import { env } from "../config/env.js";
import { QUEUE_FILTERS, type QueueFilter } from "../config/queues.js";
import { HttpError } from "../middlewares/errorHandler.js";
import * as coachSummaryRepository from "../repositories/coachSummaryRepository.js";
import { getCoachReport } from "./coachService.js";

type CoachReport = Awaited<ReturnType<typeof getCoachReport>>;

type CoachSummary = {
  text: string;
  generatedAt: string;
  model: string;
};

export const SYSTEM_INSTRUCTION = [
  "Eres un entrenador de League of Legends. Hablas en español de España, de tú, con un tono directo y motivador.",
  "Recibes en JSON un informe con las estadísticas de un jugador, ya calculadas por su aplicación.",
  "Escribe cuatro párrafos cortos, con 180 palabras como máximo en total:",
  "1) cómo está jugando en general y qué hace bien, nombrando los campeones que mejor le funcionan;",
  "2) en qué debe centrarse y por qué, usando la diferencia entre victorias y derrotas;",
  "3) cómo va su tendencia reciente y, si los hay, contra qué rivales sufre más, con un consejo concreto para ese enfrentamiento;",
  "4) el objetivo de la semana explicado como un reto concreto.",
  "Relaciona los datos entre sí (por ejemplo, un campeón con menos victorias o una métrica que empeora en las últimas partidas) en vez de repetirlos uno a uno.",
  "Si un dato sale de menos de 3 partidas, no saques conclusiones fuertes.",
  "Si la tendencia o los rivales difíciles vienen vacíos, sáltate esa parte sin mencionarla.",
  "No inventes cifras. Solo puedes nombrar los campeones que aparecen en el informe.",
  "Puedes usar tu conocimiento general del juego para los consejos contra un campeón rival.",
  "Copia las cifras tal y como vienen en el informe, con sus unidades.",
  "No hables de rachas: el informe no dice nada sobre victorias seguidas.",
  "Escribe texto plano: sin markdown, sin listas y sin emojis.",
].join("\n");

const CACHE_TIME_ZONE = "Europe/Madrid";

const POSITION_LABELS: Record<string, string> = {
  TOP: "top",
  JUNGLE: "jungla",
  MIDDLE: "mid",
  BOTTOM: "ADC",
  UTILITY: "support",
};

export function todayKey(now = new Date()) {
  return now.toLocaleDateString("sv-SE", { timeZone: CACHE_TIME_ZONE });
}

function formatForPrompt(metric: string, value: number | null) {
  if (value === null) {
    return "sin datos";
  }
  if (metric === "killParticipation") {
    return `${Math.round(value * 100)} %`;
  }
  return String(Math.round(value * 10) / 10).replace(".", ",");
}

function formatTrend(trend: CoachReport["insights"]["trend"]) {
  if (!trend) {
    return null;
  }
  return {
    ultimasPartidas: trend.recentGames,
    partidasAnteriores: trend.previousGames,
    porcentajeVictorias: {
      ultimas: `${trend.winrate.recent} %`,
      anteriores: `${trend.winrate.previous} %`,
    },
    metricas: trend.metrics.map((item) => ({
      metrica: item.label,
      ultimas: formatForPrompt(item.metric, item.recent),
      anteriores: formatForPrompt(item.metric, item.previous),
    })),
  };
}

export function buildCoachPrompt(report: CoachReport) {
  const { champions, trend, toughMatchups } = report.insights;
  const readable = {
    posicion: POSITION_LABELS[report.position] ?? report.position,
    partidasAnalizadas: report.gamesAnalyzed,
    porcentajeVictorias: `${report.winrate} %`,
    aMejorar: report.tips.map((tip) => ({
      metrica: tip.label,
      tuMedia: formatForPrompt(tip.metric, tip.value),
      objetivo: formatForPrompt(tip.metric, tip.target),
      enVictorias: formatForPrompt(tip.metric, tip.inWins),
      enDerrotas: formatForPrompt(tip.metric, tip.inLosses),
    })),
    puntosFuertes: report.strengths.map((strength) => ({
      metrica: strength.label,
      tuMedia: formatForPrompt(strength.metric, strength.value),
    })),
    objetivoSemanal: report.weeklyGoal && {
      metrica: report.weeklyGoal.label,
      objetivo: formatForPrompt(report.weeklyGoal.metric, report.weeklyGoal.target),
      partidasNecesarias: report.weeklyGoal.requiredHits,
      deCuantas: report.weeklyGoal.outOf,
      cumplidasAhora: report.weeklyGoal.currentHits,
    },
    campeones: champions.map((champion) => ({
      campeon: champion.champion,
      partidas: champion.games,
      porcentajeVictorias: `${champion.winrate} %`,
      kda: formatForPrompt("kda", champion.kda),
    })),
    tendencia: formatTrend(trend),
    rivalesDificiles: toughMatchups.map((matchup) => ({
      campeonRival: matchup.champion,
      partidas: matchup.games,
      derrotas: matchup.losses,
    })),
  };
  return `Informe del jugador:\n${JSON.stringify(readable, null, 2)}`;
}

async function generateSummary(queue: QueueFilter) {
  try {
    const report = await getCoachReport(20, queue);
    const text = await llmClient.generateText(SYSTEM_INSTRUCTION, buildCoachPrompt(report));
    if (!text) {
      throw new Error("Respuesta vacía");
    }
    return text;
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function refreshCoachSummaries() {
  const result = { generated: 0, skipped: 0, failed: 0 };
  if (!llmClient.isLlmConfigured()) {
    return result;
  }

  const day = todayKey();
  for (const queue of QUEUE_FILTERS) {
    const saved = await coachSummaryRepository.findCoachSummary(queue);
    if (saved?.day === day && saved.model === env.AI_MODEL) {
      result.skipped++;
      continue;
    }

    try {
      const text = await generateSummary(queue);
      if (text === null) {
        result.skipped++;
        continue;
      }
      await coachSummaryRepository.saveCoachSummary(queue, day, text, env.AI_MODEL);
      result.generated++;
    } catch (error) {
      console.error(`[coach] La IA falló para la cola ${queue}:`, error);
      result.failed++;
    }
  }
  return result;
}

export async function getCoachSummary(queue: QueueFilter): Promise<CoachSummary> {
  if (!llmClient.isLlmConfigured()) {
    throw new HttpError(503, "El resumen con IA no está configurado");
  }

  const saved = await coachSummaryRepository.findCoachSummary(queue);
  if (!saved) {
    throw new HttpError(
      404,
      "El coach está escribiendo tu primer resumen. Vuelve dentro de unos minutos.",
    );
  }

  return { text: saved.text, generatedAt: saved.generatedAt.toISOString(), model: saved.model };
}
