import { prisma } from "../db/prisma.js";

export function findRiotExport() {
  return prisma.riotExport.findUnique({ where: { id: 1 } });
}

export function findFirstChampion() {
  return prisma.ownedChampion.findFirst({ orderBy: { acquiredAt: "asc" } });
}

export function countOwnedChampions() {
  return prisma.ownedChampion.count();
}

export function findOwnedSkins() {
  return prisma.ownedSkin.findMany({ orderBy: [{ acquiredAt: "desc" }, { skinId: "asc" }] });
}

export function findOwnedChromas() {
  return prisma.ownedChroma.findMany({ orderBy: [{ acquiredAt: "asc" }, { chromaId: "asc" }] });
}

export function findActivityDays() {
  return prisma.activityDay.findMany({ orderBy: { day: "asc" } });
}

export function findMatchDates() {
  return prisma.match.findMany({ select: { gameCreation: true } });
}
