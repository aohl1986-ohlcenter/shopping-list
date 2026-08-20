/**
 * Vertrag zwischen Frontend und Backend.
 *
 * Beide Seiten importieren aus diesem Paket. Ändert sich hier ein Feld,
 * schlägt der Typecheck auf beiden Seiten fehl statt erst zur Laufzeit.
 */

/** Ein Eintrag der Einkaufsliste, so wie er über die API geht. */
export interface ShoppingItem {
  /** MongoDB-ObjectId, als String serialisiert. */
  id: string;
  name: string;
  bought: boolean;
  /** ISO-8601, weil JSON kein Date kennt. */
  createdAt: string;
}

/** Body von POST /items */
export interface CreateItemBody {
  name: string;
}

/** Body von PUT /items/:id */
export interface UpdateItemBody {
  bought: boolean;
}

/** Einheitliche Fehlerantwort aller Endpunkte. */
export interface ApiError {
  error: string;
  /** Nur bei Validierungsfehlern gesetzt: Feldname -> Meldung. */
  details?: Record<string, string>;
}

/** Grenzen, die Client und Server identisch prüfen müssen. */
export const ITEM_NAME_MAX_LENGTH = 80;
export const ITEM_NAME_MIN_LENGTH = 1;
