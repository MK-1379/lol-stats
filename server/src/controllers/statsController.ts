import type { Request, Response } from "express";
import { z } from "zod";
import { QUEUE_FILTERS } from "../config/queues.js";
import * as buildService from "../services/buildService.js";
import * as collectionService from "../services/collectionService.js";
import * as coachService from "../services/coachService.js";
import * as coachSummaryService from "../services/coachSummaryService.js";
import * as matchupService from "../services/matchupService.js";
import * as metaService from "../services/metaService.js";
import * as playstyleService from "../services/playstyleService.js";
import * as statsService from "../services/statsService.js";
import * as timelineService from "../services/timelineService.js";

const queueSchema = z.enum(QUEUE_FILTERS).default("all");

const queueQuerySchema = z.object({
  queue: queueSchema,
});

const matchesQuerySchema = z.object({
  queue: queueSchema,
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

const matchParamsSchema = z.object({
  matchId: z.string().max(30).regex(/^[A-Z0-9]+_\d+$/),
});

const rankHistoryQuerySchema = z.object({
  queue: z.enum(["solo", "flex"]).default("solo"),
  days: z.coerce.number().int().min(1).max(365).default(30),
});

const trendsQuerySchema = z.object({
  queue: queueSchema,
  last: z.coerce.number().int().min(1).max(100).default(20),
});

const coachQuerySchema = z.object({
  queue: queueSchema,
  last: z.coerce.number().int().min(coachService.MIN_GAMES).max(100).default(20),
});

const buildParamsSchema = z.object({
  championKey: z.string().max(30).regex(/^[A-Za-z]+$/),
});

const buildQuerySchema = z.object({
  position: z.enum(buildService.POSITIONS).optional(),
});

export async function getSummary(req: Request, res: Response) {
  const { queue } = queueQuerySchema.parse(req.query);
  res.json(await statsService.getSummary(queue));
}

export async function getMatches(req: Request, res: Response) {
  const { limit, offset, queue } = matchesQuerySchema.parse(req.query);
  res.json(await statsService.getMatches(limit, offset, queue));
}

export async function getScoreboard(req: Request, res: Response) {
  const { matchId } = matchParamsSchema.parse(req.params);
  res.json(await statsService.getScoreboard(matchId));
}

export async function getMatchTimeline(req: Request, res: Response) {
  const { matchId } = matchParamsSchema.parse(req.params);
  res.json(await timelineService.getGoldTimeline(matchId));
}

export async function getChampions(req: Request, res: Response) {
  const { queue } = queueQuerySchema.parse(req.query);
  res.json(await statsService.getChampionStats(queue));
}

export async function getMasteries(req: Request, res: Response) {
  res.json(await statsService.getMasteries());
}

export async function getRankHistory(req: Request, res: Response) {
  const { days, queue } = rankHistoryQuerySchema.parse(req.query);
  res.json(await statsService.getRankHistory(days, queue));
}

export async function getTrends(req: Request, res: Response) {
  const { last, queue } = trendsQuerySchema.parse(req.query);
  res.json(await statsService.getTrends(last, queue));
}

export async function getCoach(req: Request, res: Response) {
  const { last, queue } = coachQuerySchema.parse(req.query);
  res.json(await coachService.getCoachReport(last, queue));
}

export async function getCoachSummary(req: Request, res: Response) {
  const { queue } = queueQuerySchema.parse(req.query);
  res.json(await coachSummaryService.getCoachSummary(queue));
}

export async function getChampionBuild(req: Request, res: Response) {
  const { championKey } = buildParamsSchema.parse(req.params);
  const { position } = buildQuerySchema.parse(req.query);
  res.json(await buildService.getChampionBuild(championKey, position));
}

export async function getChampionMatchups(req: Request, res: Response) {
  const { championKey } = buildParamsSchema.parse(req.params);
  const { position } = buildQuerySchema.parse(req.query);
  res.json(await matchupService.getChampionMatchups(championKey, position));
}

export async function getPlaystyle(req: Request, res: Response) {
  const { queue } = queueQuerySchema.parse(req.query);
  res.json(await playstyleService.getPlaystyle(queue));
}

export async function getMeta(req: Request, res: Response) {
  res.json(await metaService.getMeta());
}

export async function getChampionList(req: Request, res: Response) {
  res.json(await metaService.getChampionList());
}

export async function getAccountHistory(req: Request, res: Response) {
  res.json(await collectionService.getAccountHistory());
}

export async function getCollection(req: Request, res: Response) {
  res.json(await collectionService.getCollection());
}

export async function getActivity(req: Request, res: Response) {
  res.json(await collectionService.getActivity());
}
