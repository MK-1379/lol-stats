import type { QueueFilter } from "../config/queues.js";
import { prisma } from "../db/prisma.js";

export function findCoachSummary(queue: QueueFilter) {
  return prisma.coachSummary.findUnique({ where: { queue } });
}

export function saveCoachSummary(queue: QueueFilter, day: string, text: string, model: string) {
  const data = { day, text, model, generatedAt: new Date() };
  return prisma.coachSummary.upsert({
    where: { queue },
    create: { queue, ...data },
    update: data,
  });
}
