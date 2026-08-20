import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiError } from "@shopping-list/shared";

/** Fehler, die der Client sehen darf — mit passendem Statuscode. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

/** Greift für jede Route, die es nicht gibt. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} existiert nicht`));
};

/**
 * Zentrale Fehlerbehandlung.
 *
 * Jede Route wirft nur noch — hier entsteht die einzige Stelle, an der
 * Fehler in eine HTTP-Antwort übersetzt werden. Unerwartete Fehler werden
 * bewusst zu einer generischen 500 verallgemeinert, damit keine internen
 * Details (Stacktraces, Treiberfehler) nach außen gelangen.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    const body: ApiError = { error: err.message };
    if (err.details) body.details = err.details;
    res.status(err.status).json(body);
    return;
  }

  console.error("Unerwarteter Fehler:", err);
  const body: ApiError = { error: "Interner Serverfehler" };
  res.status(500).json(body);
};
