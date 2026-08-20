import "dotenv/config";
import { z } from "zod";

/**
 * Umgebungsvariablen werden beim Start einmal geprüft.
 *
 * Absicht: Ein fehlender oder falscher Wert soll den Prozess sofort und mit
 * klarer Meldung beenden — nicht erst beim ersten Request als undefined
 * durchschlagen.
 */
const envSchema = z.object({
  MONGODB_URI: z.string().min(1, "MONGODB_URI fehlt"),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  console.error(`Ungültige Konfiguration:\n${details}\n\nSiehe server/.env.example.`);
  process.exit(1);
}

export const env = parsed.data;
