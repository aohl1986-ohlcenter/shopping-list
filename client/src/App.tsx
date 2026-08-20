import { useItems } from "./hooks/useItems";
import { AddItemForm } from "./components/AddItemForm";
import { ItemList } from "./components/ItemList";
import { EmptyState, ErrorBanner, LoadingState } from "./components/Feedback";

export default function App() {
  const {
    items,
    isLoading,
    error,
    pendingIds,
    isCreating,
    addItem,
    toggleItem,
    deleteItem,
    reload,
    dismissError,
  } = useItems();

  const openCount = items.filter((item) => !item.bought).length;

  return (
    <div className="page">
      <main className="card">
        <header className="card__header">
          <h1 className="card__title">Einkaufsliste</h1>
          <p className="card__subtitle">
            {items.length === 0
              ? "Noch nichts eingetragen"
              : `${openCount} von ${items.length} noch offen`}
          </p>
        </header>

        <AddItemForm onAdd={addItem} isSubmitting={isCreating} />

        {error && <ErrorBanner message={error} onRetry={reload} onDismiss={dismissError} />}

        {isLoading ? (
          <LoadingState />
        ) : (
          <>
            <ItemList
              items={items}
              pendingIds={pendingIds}
              onToggle={toggleItem}
              onDelete={deleteItem}
            />
            <EmptyState hasItems={items.length > 0} />
          </>
        )}
      </main>
    </div>
  );
}
