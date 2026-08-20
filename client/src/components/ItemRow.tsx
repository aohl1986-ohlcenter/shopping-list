import type { ShoppingItem } from "@shopping-list/shared";

interface ItemRowProps {
  item: ShoppingItem;
  isPending: boolean;
  onToggle: (item: ShoppingItem) => void;
  onDelete: (id: string) => void;
}

export function ItemRow({ item, isPending, onToggle, onDelete }: ItemRowProps) {
  return (
    <li className={`item${item.bought ? " item--bought" : ""}${isPending ? " item--pending" : ""}`}>
      <label className="item__label">
        <input
          className="item__checkbox"
          type="checkbox"
          checked={item.bought}
          disabled={isPending}
          onChange={() => onToggle(item)}
        />
        <span className="item__name">{item.name}</span>
      </label>

      <button
        className="button button--ghost item__delete"
        type="button"
        onClick={() => onDelete(item.id)}
        disabled={isPending}
        // Der Button zeigt nur ein Symbol — ohne Label wäre er für
        // Screenreader namenlos.
        aria-label={`${item.name} löschen`}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 4h10M6.5 4V2.8h3V4M5 4l.6 8.2a1 1 0 0 0 1 .9h2.8a1 1 0 0 0 1-.9L11 4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </li>
  );
}
