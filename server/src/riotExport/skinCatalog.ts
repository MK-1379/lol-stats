import { z } from "zod";
import type { RiotExportData } from "./extract.js";

const DDRAGON = "https://ddragon.leagueoflegends.com";
const LOCALE = "es_ES";

const versionsSchema = z.array(z.string());

const championFullSchema = z.object({
  data: z.record(
    z.string(),
    z.object({
      key: z.string(),
      id: z.string(),
      name: z.string(),
      skins: z.array(
        z.object({
          id: z.string(),
          num: z.number(),
          name: z.string(),
          parentSkin: z.number().optional(),
        }),
      ),
    }),
  ),
});

type ChampionInfo = { championId: number; championKey: string; championName: string };
type SkinInfo = ChampionInfo & { num: number; name: string };
type ChromaInfo = { skinId: number; name: string };

export type Catalog = {
  champions: Map<number, ChampionInfo>;
  skins: Map<number, SkinInfo>;
  chromas: Map<number, ChromaInfo>;
};

export function parseCatalog(raw: unknown): Catalog {
  const { data } = championFullSchema.parse(raw);
  const champions = new Map<number, ChampionInfo>();
  const skins = new Map<number, SkinInfo>();
  const chromas = new Map<number, ChromaInfo>();

  for (const champion of Object.values(data)) {
    const info = {
      championId: Number(champion.key),
      championKey: champion.id,
      championName: champion.name,
    };
    champions.set(info.championId, info);

    for (const skin of champion.skins) {
      if (skin.num === 0) continue;
      if (skin.parentSkin !== undefined) {
        chromas.set(Number(skin.id), {
          skinId: info.championId * 1000 + skin.parentSkin,
          name: skin.name,
        });
        continue;
      }
      skins.set(Number(skin.id), { ...info, num: skin.num, name: skin.name });
    }
  }

  return { champions, skins, chromas };
}

export async function fetchCatalog() {
  const [version] = versionsSchema.parse(
    await (await fetch(`${DDRAGON}/api/versions.json`)).json(),
  );
  const response = await fetch(`${DDRAGON}/cdn/${version}/data/${LOCALE}/championFull.json`);
  if (!response.ok) throw new Error(`Data Dragon respondió ${response.status}`);
  return parseCatalog(await response.json());
}

export function buildImportRows(data: RiotExportData, catalog: Catalog) {
  const champions = data.champions.flatMap((item) => {
    const info = catalog.champions.get(item.id);
    return info ? [{ ...info, acquiredAt: new Date(item.acquiredAt) }] : [];
  });

  const skins = data.skins.flatMap((item) => {
    const info = catalog.skins.get(item.id);
    return info ? [{ skinId: item.id, ...info, acquiredAt: new Date(item.acquiredAt) }] : [];
  });

  const chromas = data.skins.flatMap((item) => {
    const info = catalog.chromas.get(item.id);
    return info ? [{ chromaId: item.id, ...info, acquiredAt: new Date(item.acquiredAt) }] : [];
  });

  return {
    champions,
    skins,
    chromas,
    chromaCount: data.skins.length - skins.length,
    activityDays: data.activityDays.map((day) => ({ day })),
  };
}
