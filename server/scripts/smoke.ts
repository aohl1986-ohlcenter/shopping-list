/**
 * Rauchtest der API gegen eine In-Memory-MongoDB.
 *
 * Zweck: Die vier geforderten Endpunkte einmal komplett durchspielen, ohne
 * dass eine Datenbank installiert oder ein Docker-Container gestartet werden
 * muss. `npm run smoke` läuft damit auf jedem Rechner.
 */
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import type { Server } from "node:http";
import type { ShoppingItem } from "@shopping-list/shared";

let failures = 0;

function check(label: string, condition: boolean, actual?: unknown) {
  if (condition) {
    console.log(`  ok    ${label}`);
  } else {
    failures += 1;
    console.error(`  FEHL  ${label}${actual === undefined ? "" : ` — erhalten: ${JSON.stringify(actual)}`}`);
  }
}

async function main() {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri("shopping-list-smoke");
  process.env.PORT = "4123";

  // Erst nach dem Setzen der Variablen importieren — config/env liest sie beim Laden.
  const { createApp } = await import("../src/app.js");

  await mongoose.connect(process.env.MONGODB_URI);
  const app = createApp();
  const server: Server = await new Promise((resolve) => {
    const s = app.listen(4123, () => resolve(s));
  });

  const base = "http://127.0.0.1:4123";
  const json = async (res: Response) => (res.status === 204 ? null : await res.json());

  console.log("\nGET /items auf leerer Datenbank");
  let res = await fetch(`${base}/items`);
  let body = await json(res);
  check("Status 200", res.status === 200, res.status);
  check("leeres Array", Array.isArray(body) && body.length === 0, body);

  console.log("\nPOST /items");
  res = await fetch(`${base}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "  Butter  " }),
  });
  const created = (await json(res)) as ShoppingItem;
  check("Status 201", res.status === 201, res.status);
  check("Name getrimmt gespeichert", created.name === "Butter", created.name);
  check("bought ist false", created.bought === false, created.bought);
  check("id vorhanden", typeof created.id === "string" && created.id.length > 0, created.id);
  check("createdAt ist ISO-String", !Number.isNaN(Date.parse(created.createdAt)), created.createdAt);
  check("kein _id nach außen", !("_id" in created), Object.keys(created));

  console.log("\nPOST /items mit leerem Namen");
  res = await fetch(`${base}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "   " }),
  });
  body = await json(res);
  check("Status 400", res.status === 400, res.status);
  check("Feldfehler zu name", Boolean((body as { details?: Record<string, string> }).details?.name), body);

  console.log("\nPUT /items/:id");
  res = await fetch(`${base}/items/${created.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bought: true }),
  });
  const updated = (await json(res)) as ShoppingItem;
  check("Status 200", res.status === 200, res.status);
  check("bought ist true", updated.bought === true, updated.bought);
  check("id unverändert", updated.id === created.id, updated.id);

  console.log("\nPUT /items/:id mit falschem Typ");
  res = await fetch(`${base}/items/${created.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bought: "ja" }),
  });
  check("Status 400", res.status === 400, res.status);

  console.log("\nPUT auf unbekannte id");
  res = await fetch(`${base}/items/64b7f0000000000000000000`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bought: true }),
  });
  check("Status 404", res.status === 404, res.status);

  console.log("\nPUT auf syntaktisch ungültige id");
  res = await fetch(`${base}/items/keine-objectid`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bought: true }),
  });
  check("Status 400", res.status === 400, res.status);

  console.log("\nGET /items nach dem Anlegen");
  res = await fetch(`${base}/items`);
  body = await json(res);
  check("genau ein Eintrag", Array.isArray(body) && body.length === 1, body);

  console.log("\nDELETE /items/:id");
  res = await fetch(`${base}/items/${created.id}`, { method: "DELETE" });
  check("Status 204", res.status === 204, res.status);

  res = await fetch(`${base}/items/${created.id}`, { method: "DELETE" });
  check("zweites DELETE ergibt 404", res.status === 404, res.status);

  res = await fetch(`${base}/items`);
  body = await json(res);
  check("Liste wieder leer", Array.isArray(body) && body.length === 0, body);

  console.log("\nUnbekannte Route");
  res = await fetch(`${base}/gibtesnicht`);
  check("Status 404", res.status === 404, res.status);

  await new Promise<void>((resolve) => server.close(() => resolve()));
  await mongoose.disconnect();
  await mongo.stop();

  console.log(failures === 0 ? "\nAlle Prüfungen bestanden.\n" : `\n${failures} Prüfung(en) fehlgeschlagen.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
