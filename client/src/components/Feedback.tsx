interface EmptyStateProps {
  hasItems: boolean;
}

/** Zwei Zustände, die man leicht vergisst: "lädt noch" und "es gibt nichts". */
export function EmptyState({ hasItems }: EmptyStateProps) {
  if (hasItems) return null;
  return (
    <p className="placeholder">
      Die Liste ist leer. Trag oben ein, was du brauchst.
    </p>
  );
}

export function LoadingState() {
  return <p className="placeholder">Liste wird geladen …</p>;
}

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onRetry, onDismiss }: ErrorBannerProps) {
  return (
    // role="alert" sorgt dafür, dass Screenreader die Meldung sofort vorlesen.
    <div className="error-banner" role="alert">
      <span className="error-banner__text">{message}</span>
      <div className="error-banner__actions">
        <button className="button button--ghost" type="button" onClick={onRetry}>
          Neu laden
        </button>
        <button
          className="button button--ghost"
          type="button"
          onClick={onDismiss}
          aria-label="Meldung schließen"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
