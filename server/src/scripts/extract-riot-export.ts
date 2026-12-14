import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { extractRiotExport } from "../riotExport/extract.js";

const [folder, output = "riot-export.json"] = process.argv.slice(2);

if (!folder) {
  console.error("Uso: npx tsx src/scripts/extract-riot-export.ts <carpeta-del-zip> [salida.json]");
  process.exit(1);
}

async function readJson(relativePath: string) {
  return JSON.parse(await readFile(path.join(folder, relativePath), "utf8"));
}

const data = extractRiotExport({
  store: await readJson("leagueoflegends/store_transactions_uc.json"),
  audit: await readJson("riotAccount/account_audit_events_v2_uc.json"),
  logins: await readJson("riotAccount/atlas_login_event_uc.json"),
});

await writeFile(output, `${JSON.stringify(data, null, 2)}\n`);

console.log(`Guardado en ${output}`);
console.log(`Campeones: ${data.champions.length}`);
console.log(`Skins y cromas: ${data.skins.length}`);
console.log(`Días con LoL: ${data.activityDays.length}`);
