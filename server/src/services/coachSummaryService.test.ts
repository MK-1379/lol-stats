import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../ai/llmClient.js", () => ({
  isLlmConfigured: vi.fn(),
  generateText: vi.fn(),
}));

vi.mock("./coachService.js", () => ({
  getCoachReport: vi.fn(),
}));

vi.mock("../repositories/coachSummaryRepository.js", () => ({
  findCoachSummary: vi.fn(),
  saveCoachSummary: vi.fn(),
}));

import * as llmClient from "../ai/llmClient.js";
import { env } from "../config/env.js";
import { HttpError } from "../middlewares/errorHandler.js";
import * as coachSummaryRepository from "../repositories/coachSummaryRepository.js";
import { getCoachReport } from "./coachService.js";
import {
  buildCoachPrompt,
  getCoachSummary,
  refreshCoachSummaries,
  todayKey,
} from "./coachSummaryService.js";

const report = {
  position: "MIDDLE",
  gamesAnalyzed: 12,
  winrate: 75,
  tips: [],
  strengths: [],
  weeklyGoal: null,
  insights: { champions: [], trend: null, toughMatchups: [] },
};

function savedSummary(overrides: { day?: string; model?: string } = {}) {
  return {
    queue: "all",
    day: todayKey(),
    text: "Buen trabajo.",
    model: env.AI_MODEL,
    generatedAt: new Date("2026-12-11T10:00:00Z"),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(llmClient.isLlmConfigured).mockReturnValue(true);
  vi.mocked(getCoachReport).mockResolvedValue(report);
  vi.mocked(coachSummaryRepository.findCoachSummary).mockResolvedValue(null);
});

describe("getCoachSummary", () => {
  it("responde 503 si no hay clave de la IA", async () => {
    vi.mocked(llmClient.isLlmConfigured).mockReturnValue(false);

    await expect(getCoachSummary("all")).rejects.toMatchObject({ status: 503 });
  });

  it("responde 404 si el worker todavía no ha guardado ningún resumen", async () => {
    await expect(getCoachSummary("all")).rejects.toMatchObject({ status: 404 });
  });

  it("devuelve el resumen guardado sin llamar a la IA", async () => {
    vi.mocked(coachSummaryRepository.findCoachSummary).mockResolvedValue(savedSummary());

    await expect(getCoachSummary("all")).resolves.toEqual({
      text: "Buen trabajo.",
      generatedAt: "2026-12-11T10:00:00.000Z",
      model: env.AI_MODEL,
    });
    expect(llmClient.generateText).not.toHaveBeenCalled();
  });
});

describe("refreshCoachSummaries", () => {
  it("genera y guarda un resumen por cada cola", async () => {
    vi.mocked(llmClient.generateText).mockResolvedValue("Texto");

    await expect(refreshCoachSummaries()).resolves.toEqual({ generated: 3, skipped: 0, failed: 0 });
    expect(coachSummaryRepository.saveCoachSummary).toHaveBeenCalledWith(
      "flex",
      todayKey(),
      "Texto",
      env.AI_MODEL,
    );
  });

  it("no vuelve a llamar a la IA si ya hay resumen de hoy con el mismo modelo", async () => {
    vi.mocked(coachSummaryRepository.findCoachSummary).mockResolvedValue(savedSummary());

    await expect(refreshCoachSummaries()).resolves.toMatchObject({ generated: 0, skipped: 3 });
    expect(llmClient.generateText).not.toHaveBeenCalled();
  });

  it("lo regenera si es de otro día o de otro modelo", async () => {
    vi.mocked(coachSummaryRepository.findCoachSummary)
      .mockResolvedValueOnce(savedSummary({ day: "2026-01-01" }))
      .mockResolvedValueOnce(savedSummary({ model: "otro-modelo" }))
      .mockResolvedValueOnce(savedSummary());
    vi.mocked(llmClient.generateText).mockResolvedValue("Nuevo");

    await expect(refreshCoachSummaries()).resolves.toMatchObject({ generated: 2, skipped: 1 });
  });

  it("se salta las colas sin partidas suficientes y sigue si la IA falla", async () => {
    vi.mocked(getCoachReport)
      .mockRejectedValueOnce(new HttpError(404, "pocas partidas"))
      .mockResolvedValue(report);
    vi.mocked(llmClient.generateText)
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce("Flex");

    await expect(refreshCoachSummaries()).resolves.toEqual({ generated: 1, skipped: 1, failed: 1 });
    expect(coachSummaryRepository.saveCoachSummary).toHaveBeenCalledTimes(1);
  });

  it("no hace nada si no hay clave de la IA", async () => {
    vi.mocked(llmClient.isLlmConfigured).mockReturnValue(false);

    await expect(refreshCoachSummaries()).resolves.toEqual({ generated: 0, skipped: 0, failed: 0 });
    expect(coachSummaryRepository.findCoachSummary).not.toHaveBeenCalled();
  });
});

describe("buildCoachPrompt", () => {
  it("convierte la participación en kills a porcentaje legible", () => {
    const prompt = buildCoachPrompt({
      ...report,
      tips: [
        {
          metric: "killParticipation",
          label: "Participación en kills",
          direction: "higher",
          value: 0.48,
          target: 0.55,
          advice: "",
          inWins: 0.51,
          inLosses: null,
        },
      ],
    });

    expect(prompt).toContain('"tuMedia": "48 %"');
    expect(prompt).toContain('"enDerrotas": "sin datos"');
    expect(prompt).not.toContain("0.48");
  });

  it("usa coma decimal en el resto de métricas", () => {
    const prompt = buildCoachPrompt({
      ...report,
      strengths: [
        { metric: "deaths", label: "Muertes por partida", direction: "lower", value: 4.17, target: 5 },
      ],
    });

    expect(prompt).toContain('"tuMedia": "4,2"');
  });

  it("traduce la posición y añade campeones, tendencia y rivales difíciles", () => {
    const prompt = buildCoachPrompt({
      ...report,
      position: "UTILITY",
      insights: {
        champions: [{ champion: "Nami", games: 7, winrate: 71, kda: 3.456 }],
        trend: {
          recentGames: 5,
          previousGames: 6,
          winrate: { recent: 80, previous: 50 },
          metrics: [
            { metric: "killParticipation", label: "Participación en kills", recent: 0.62, previous: 0.5 },
          ],
        },
        toughMatchups: [{ champion: "Pyke", games: 3, losses: 3 }],
      },
    });

    expect(prompt).toContain('"posicion": "support"');
    expect(prompt).not.toContain("UTILITY");
    expect(prompt).toContain('"kda": "3,5"');
    expect(prompt).toContain('"ultimas": "62 %"');
    expect(prompt).toContain('"campeonRival": "Pyke"');
  });

  it("deja la tendencia a null si no hay partidas suficientes", () => {
    expect(buildCoachPrompt(report)).toContain('"tendencia": null');
  });
});

describe("todayKey", () => {
  it("usa el día de España aunque en UTC aún sea el día anterior", () => {
    expect(todayKey(new Date("2026-11-24T23:30:00Z"))).toBe("2026-11-25");
  });
});
