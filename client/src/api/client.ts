import type {
  ApiError,
  CreateItemBody,
  ShoppingItem,
  UpdateItemBody,
} from "@shopping-list/shared";

/**
 * Fehler mit der Meldung, die der Server geschickt hat.
 *
 * Der Grund für eine eigene Klasse: Die UI soll dem Nutzer sagen können,
 * *was* schiefging ("Name darf nicht leer sein"), nicht nur "Fehler 400".
 */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/**
 * Eine einzige Stelle, an der fetch aufgerufen wird.
 *
 * Damit sind Fehlerbehandlung, JSON-Parsing und Header genau einmal
 * implementiert. Die vier Funktionen darunter bleiben dadurch dreizeilig
 * und lesen sich wie die API-Beschreibung.
 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      headers: init?.body ? { "Content-Type": "application/json", ...init.headers } : init?.headers,
    });
  } catch {
    // fetch wirft nur bei Netzwerkfehlern, nicht bei 4xx/5xx.
    throw new ApiRequestError(0, "Server nicht erreichbar. Läuft das Backend?");
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiError | null;
    throw new ApiRequestError(
      response.status,
      body?.error ?? `Anfrage fehlgeschlagen (${response.status})`,
      body?.details,
    );
  }

  // 204 No Content hat keinen Body — .json() würde hier werfen.
  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}

export const itemsApi = {
  list: () => request<ShoppingItem[]>("/items"),

  create: (name: string) =>
    request<ShoppingItem>("/items", {
      method: "POST",
      body: JSON.stringify({ name } satisfies CreateItemBody),
    }),

  setBought: (id: string, bought: boolean) =>
    request<ShoppingItem>(`/items/${id}`, {
      method: "PUT",
      body: JSON.stringify({ bought } satisfies UpdateItemBody),
    }),

  remove: (id: string) => request<void>(`/items/${id}`, { method: "DELETE" }),
};
