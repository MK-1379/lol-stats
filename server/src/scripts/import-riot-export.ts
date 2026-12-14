import { readFile } from "node:fs/promises";
import { prisma } from "../db/prisma.js";
import { riotExportSchema } from "../riotExport/extract.js";
import { buildImportRows, fetchCatalog } from "../riotExport/skinCatalog.js";

const [file = "riot-export.json"] = process.argv.slice(2);

try {
  const data = riotExportSchema.parse(JSON.parse(await readFile(file, "utf8")));
  const rows = buildImportRows(data, await fetchCatalog());

  const exportInfo = {
    accountCreatedAt: data.accountCreatedAt ? new Date(data.accountCreatedAt) : null,
    exportedAt: new Date(data.exportedAt),
    chromaCount: rows.chromaCount,
  };

  await prisma.$transaction(
    async (tx) => {
      await tx.ownedChroma.deleteMany();
      await tx.ownedSkin.deleteMany();
      await tx.ownedChampion.deleteMany();
      await tx.activityDay.deleteMany();
      await tx.ownedSkin.createMany({ data: rows.skins });
      await tx.ownedChroma.createMany({ data: rows.chromas });
      await tx.ownedChampion.createMany({ data: rows.champions });
      await tx.activityDay.createMany({ data: rows.activityDays });
      await tx.riotExport.upsert({
        where: { id: 1 },
        create: { id: 1, ...exportInfo },
        update: { ...exportInfo, importedAt: new Date() },
      });
    },
    { maxWait: 15_000, timeout: 60_000 },
  );

  console.log(`Skins: ${rows.skins.length}`);
  console.log(`Cromas: ${rows.chromas.length}`);
  console.log(`Sin identificar: ${rows.chromaCount - rows.chromas.length}`);
  console.log(`Campeones: ${rows.champions.length}`);
  console.log(`Días con LoL: ${rows.activityDays.length}`);
} finally {
  await prisma.$disconnect();
}
