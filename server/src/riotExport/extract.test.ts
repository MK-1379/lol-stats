import { describe, expect, it } from "vitest";
import {
  collectActivityDays,
  collectOwned,
  extractRiotExport,
  findAccountCreatedAt,
  toLocalDay,
} from "./extract.js";

const store = [
  { created: "2023-05-01 10:00:00", item_id: "championsskin_1001", type: "PURCHASE", ip_address: "1.2.3.4" },
  { created: "2023-04-01 10:00:00", item_id: "champions_1", type: "PURCHASE" },
  { created: "2023-06-01 10:00:00", item_id: "championsskin_2002", type: "PURCHASE" },
  { created: "2023-06-02 10:00:00", item_id: "championsskin_2002", type: "REFUND" },
  { created: "2023-07-01 10:00:00", item_id: "championsskin_3003", type: "PURCHASED_GIFT" },
  { created: "2023-07-01 10:00:00", item_id: "championsskin_3003", type: "ITEM_TRANSFER_SENT" },
  { created: "2023-08-01 10:00:00", item_id: "championsskin_4004", type: "PROMO_REDEMPTION" },
  { created: "2023-09-01 10:00:00", item_id: "summoner_icon_5", type: "PURCHASE" },
];

describe("collectOwned", () => {
  it("devuelve solo lo que sigue en la cuenta, ordenado por fecha y sin campos extra", () => {
    expect(collectOwned(store, "championsskin")).toEqual([
      { id: 1001, acquiredAt: "2023-05-01T10:00:00.000Z" },
      { id: 4004, acquiredAt: "2023-08-01T10:00:00.000Z" },
    ]);
  });

  it("no confunde campeones con skins aunque compartan prefijo", () => {
    expect(collectOwned(store, "champions")).toEqual([
      { id: 1, acquiredAt: "2023-04-01T10:00:00.000Z" },
    ]);
  });

  it("usa la fecha de la nueva compra si se devolvió y se volvió a comprar", () => {
    const rows = [
      { created: "2023-01-01 10:00:00", item_id: "championsskin_7", type: "PURCHASE" },
      { created: "2023-01-02 10:00:00", item_id: "championsskin_7", type: "REFUND" },
      { created: "2023-03-01 10:00:00", item_id: "championsskin_7", type: "PURCHASE" },
    ];
    expect(collectOwned(rows, "championsskin")).toEqual([
      { id: 7, acquiredAt: "2023-03-01T10:00:00.000Z" },
    ]);
  });
});

describe("findAccountCreatedAt", () => {
  it("toma la fecha del evento CREATED", () => {
    const audit = [
      { event_date: "2021-01-01 00:00:00", event_type: "EMAIL" },
      { event_date: "2020-04-07 15:32:04", event_type: "CREATED" },
    ];
    expect(findAccountCreatedAt(audit)).toBe("2020-04-07T15:32:04.000Z");
  });

  it("devuelve null si no hay evento de creación", () => {
    expect(findAccountCreatedAt([])).toBeNull();
  });
});

describe("collectActivityDays", () => {
  it("cuenta solo los inicios de sesión del cliente de LoL, una vez por día y en hora de España", () => {
    const logins = [
      { event_time_utc: "2026-03-01 23:30:00", event_type: "Login", product: "League/TFT PC" },
      { event_time_utc: "2026-03-02 08:00:00", event_type: "Login", product: "League/TFT PC" },
      { event_time_utc: "2026-03-03 10:00:00", event_type: "Logout", product: "League/TFT PC" },
      { event_time_utc: "2026-03-04 10:00:00", event_type: "Connected", product: "VALORANT" },
      { event_time_utc: "2026-02-27 10:00:00", event_type: "Login", product: "League/TFT PC" },
    ];
    expect(collectActivityDays(logins)).toEqual(["2026-02-27", "2026-03-02"]);
  });

  it("aplica el horario de verano", () => {
    expect(toLocalDay(new Date("2026-07-01T22:30:00Z"))).toBe("2026-07-02");
    expect(toLocalDay(new Date("2026-01-01T22:30:00Z"))).toBe("2026-01-01");
  });
});

describe("extractRiotExport", () => {
  it("junta todo y usa la fecha más reciente como fecha de la exportación", () => {
    const data = extractRiotExport({
      store,
      audit: [{ event_date: "2020-04-07 15:32:04", event_type: "CREATED" }],
      logins: [{ event_time_utc: "2026-12-12 20:00:00", event_type: "Login", product: "League/TFT PC" }],
    });

    expect(data.exportedAt).toBe("2026-12-12T20:00:00.000Z");
    expect(data.accountCreatedAt).toBe("2020-04-07T15:32:04.000Z");
    expect(data.skins).toHaveLength(2);
    expect(data.champions).toHaveLength(1);
    expect(data.activityDays).toEqual(["2026-12-12"]);
    expect(JSON.stringify(data)).not.toContain("1.2.3.4");
  });
});
