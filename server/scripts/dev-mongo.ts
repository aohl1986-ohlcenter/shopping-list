/**
 * Startet eine MongoDB im Arbeitsspeicher auf Port 27099.
 *
 * Damit lässt sich das Projekt ohne installierte MongoDB und ohne
 * Atlas-Zugang ausprobieren. Die Daten sind nach dem Beenden weg — für
 * einen dauerhaften Stand die echte MONGODB_URI in server/.env eintragen.
 */
import { MongoMemoryServer } from "mongodb-memory-server";

const PORT = 27099;
const mongo = await MongoMemoryServer.create({ instance: { port: PORT, dbName: "shopping-list" } });

console.log(`MongoDB (In-Memory) läuft auf ${mongo.getUri("shopping-list")}`);
console.log("Zum Beenden Strg+C drücken.");

const stop = async () => {
  await mongo.stop();
  process.exit(0);
};
process.on("SIGINT", () => void stop());
process.on("SIGTERM", () => void stop());
