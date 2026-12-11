import type { QueueFilter } from "../config/queues.js";
import * as matchRepository from "../repositories/matchRepository.js";
import * as playerRepository from "../repositories/playerRepository.js";
import { computePlaystyle } from "./playstyle.js";

export async function getPlaystyle(queue: QueueFilter) {
  const player = await playerRepository.findPlayer();
  const rows = player ? await matchRepository.findPlaystyleRows(player.puuid, queue) : [];
  return computePlaystyle(rows);
}
