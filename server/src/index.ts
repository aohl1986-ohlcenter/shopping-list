import mongoose from "mongoose";
import { env } from "./config/env.js";
import { createApp } from "./app.js";

/**
 * Startreihenfolge: erst Datenbank, dann HTTP.
 *
 * Damit nimmt der Server keine Requests an, die er ohnehin nicht bedienen
 * könnte — ein Client bekäme sonst 500er statt eines sauberen "noch nicht da".
 */
async function main() {
  await mongoose.connect(env.MONGODB_URI);
  console.log("MongoDB verbunden");

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`API läuft auf http://localhost:${env.PORT}`);
  });

  // Geordnetes Herunterfahren: laufende Requests zu Ende bringen, dann die
  // Datenbankverbindung schließen. Ohne das bleiben bei Docker- oder
  // CI-Neustarts offene Verbindungen zurück.
  const shutdown = async (signal: string) => {
    console.log(`\n${signal} empfangen, fahre herunter …`);
    server.close(() => {
      void mongoose.disconnect().then(() => process.exit(0));
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("Start fehlgeschlagen:", error);
  process.exit(1);
});
