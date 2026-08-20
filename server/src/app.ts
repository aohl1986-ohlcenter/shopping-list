import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { itemsRouter } from "./routes/items.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

/**
 * Baut die Express-App zusammen, ohne sie zu starten.
 *
 * Trennung von index.ts: Die App lässt sich so in einem Test instanziieren,
 * ohne dass ein Port belegt wird.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  // Für Healthchecks und um beim Debuggen schnell zu sehen, ob der Server lebt.
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Die Pfade sind bewusst genau so wie in der Aufgabenstellung: /items.
  // In einem echten Projekt würde hier ein /api/v1-Präfix stehen.
  app.use("/items", itemsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
