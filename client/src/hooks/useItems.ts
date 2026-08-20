import { useCallback, useEffect, useState } from "react";
import type { ShoppingItem } from "@shopping-list/shared";
import { ApiRequestError, itemsApi } from "../api/client";

interface UseItemsResult {
  items: ShoppingItem[];
  isLoading: boolean;
  error: string | null;
  /** ids der Einträge, für die gerade ein Request läuft. */
  pendingIds: ReadonlySet<string>;
  isCreating: boolean;
  addItem: (name: string) => Promise<void>;
  toggleItem: (item: ShoppingItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  reload: () => void;
  dismissError: () => void;
}

/**
 * Sämtlicher Zustand der Einkaufsliste an einem Ort.
 *
 * Die Aufgabe verlangt client-seitigen Zustand über useState/useEffect,
 * deshalb bewusst keine State-Bibliothek. Die Kapselung in einem Hook hält
 * die Komponenten trotzdem frei von fetch-Aufrufen: App.tsx beschreibt nur
 * noch, was angezeigt wird.
 */
export function useItems(): UseItemsResult {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());
  const [isCreating, setIsCreating] = useState(false);

  const describe = (unknownError: unknown): string =>
    unknownError instanceof ApiRequestError
      ? unknownError.message
      : "Unerwarteter Fehler. Bitte erneut versuchen.";

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setItems(await itemsApi.list());
    } catch (unknownError) {
      setError(describe(unknownError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Markiert eine id als "Request läuft" und gibt die Aufräumfunktion zurück. */
  const markPending = useCallback((id: string) => {
    setPendingIds((previous) => new Set(previous).add(id));
    return () =>
      setPendingIds((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
  }, []);

  const addItem = useCallback(async (name: string) => {
    setIsCreating(true);
    setError(null);
    try {
      const created = await itemsApi.create(name);
      // Der Server sortiert absteigend nach createdAt, der neueste Eintrag
      // gehört also nach vorn. So bleibt die Reihenfolge ohne Neuladen korrekt.
      setItems((previous) => [created, ...previous]);
    } catch (unknownError) {
      setError(describe(unknownError));
    } finally {
      setIsCreating(false);
    }
  }, []);

  const toggleItem = useCallback(
    async (item: ShoppingItem) => {
      const done = markPending(item.id);
      setError(null);
      try {
        const updated = await itemsApi.setBought(item.id, !item.bought);
        // Es wird die Antwort des Servers übernommen, nicht der lokal geratene
        // Wert. Damit kann die Anzeige nicht vom gespeicherten Stand abweichen.
        setItems((previous) => previous.map((entry) => (entry.id === updated.id ? updated : entry)));
      } catch (unknownError) {
        setError(describe(unknownError));
      } finally {
        done();
      }
    },
    [markPending],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      const done = markPending(id);
      setError(null);
      try {
        await itemsApi.remove(id);
        setItems((previous) => previous.filter((entry) => entry.id !== id));
      } catch (unknownError) {
        setError(describe(unknownError));
      } finally {
        done();
      }
    },
    [markPending],
  );

  return {
    items,
    isLoading,
    error,
    pendingIds,
    isCreating,
    addItem,
    toggleItem,
    deleteItem,
    reload: () => void load(),
    dismissError: () => setError(null),
  };
}
