import { z } from "zod";

export const LEAGUE_CLIENT = "League/TFT PC";
export const TIME_ZONE = "Europe/Madrid";

const ACQUIRE_TYPES = new Set([
  "PURCHASE",
  "PURCHASE_BUNDLE_ITEM",
  "PROMO_REDEMPTION",
  "ITEM_TRANSFER_RECEIVED",
  "MYSTERY_PURCHASE",
  "PERK",
]);
const REFUND_TYPE = "REFUND";

const storeSchema = z.array(
  z.object({ created: z.string(), item_id: z.string(), type: z.string() }),
);
const auditSchema = z.array(z.object({ event_date: z.string(), event_type: z.string() }));
const loginSchema = z.array(
  z.object({ event_time_utc: z.string(), event_type: z.string(), product: z.string() }),
);

export const ownedItemSchema = z.object({ id: z.number().int(), acquiredAt: z.iso.datetime() });

export const riotExportSchema = z.object({
  exportedAt: z.iso.datetime(),
  accountCreatedAt: z.iso.datetime().nullable(),
  champions: z.array(ownedItemSchema),
  skins: z.array(ownedItemSchema),
  activityDays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
});

export type OwnedItem = z.infer<typeof ownedItemSchema>;
export type RiotExportData = z.infer<typeof riotExportSchema>;

export function parseExportDate(value: string) {
  return new Date(`${value.replace(" ", "T")}Z`);
}

export function collectOwned(rows: unknown, prefix: string): OwnedItem[] {
  const ownership = new Map<number, { count: number; acquiredAt: Date }>();
  const sorted = storeSchema
    .parse(rows)
    .filter((row) => row.item_id.startsWith(`${prefix}_`))
    .sort((a, b) => a.created.localeCompare(b.created));

  for (const row of sorted) {
    const id = Number(row.item_id.slice(prefix.length + 1));
    const current = ownership.get(id) ?? { count: 0, acquiredAt: parseExportDate(row.created) };

    if (ACQUIRE_TYPES.has(row.type)) {
      if (current.count <= 0) current.acquiredAt = parseExportDate(row.created);
      current.count += 1;
    } else if (row.type === REFUND_TYPE) {
      current.count -= 1;
    }

    ownership.set(id, current);
  }

  return [...ownership.entries()]
    .filter(([, item]) => item.count > 0)
    .map(([id, item]) => ({ id, acquiredAt: item.acquiredAt.toISOString() }))
    .sort((a, b) => a.acquiredAt.localeCompare(b.acquiredAt) || a.id - b.id);
}

export function findAccountCreatedAt(rows: unknown) {
  const created = auditSchema.parse(rows).find((row) => row.event_type === "CREATED");
  return created ? parseExportDate(created.event_date).toISOString() : null;
}

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function toLocalDay(date: Date) {
  return dayFormatter.format(date);
}

export function collectActivityDays(rows: unknown) {
  const days = new Set<string>();

  for (const row of loginSchema.parse(rows)) {
    if (row.product === LEAGUE_CLIENT && row.event_type === "Login") {
      days.add(toLocalDay(parseExportDate(row.event_time_utc)));
    }
  }

  return [...days].sort();
}

function latestDate(store: unknown, logins: unknown) {
  const dates = [
    ...storeSchema.parse(store).map((row) => row.created),
    ...loginSchema.parse(logins).map((row) => row.event_time_utc),
  ];
  const latest = dates.reduce((max, date) => (date > max ? date : max), "");
  return parseExportDate(latest).toISOString();
}

export function extractRiotExport(files: {
  store: unknown;
  audit: unknown;
  logins: unknown;
}): RiotExportData {
  return {
    exportedAt: latestDate(files.store, files.logins),
    accountCreatedAt: findAccountCreatedAt(files.audit),
    champions: collectOwned(files.store, "champions"),
    skins: collectOwned(files.store, "championsskin"),
    activityDays: collectActivityDays(files.logins),
  };
}
