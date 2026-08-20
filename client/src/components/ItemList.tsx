import type { ShoppingItem } from "@shopping-list/shared";
import { ItemRow } from "./ItemRow";

interface ItemListProps {
  items: ShoppingItem[];
  pendingIds: ReadonlySet<string>;
  onToggle: (item: ShoppingItem) => void;
  onDelete: (id: string) => void;
}

export function ItemList({ items, pendingIds, onToggle, onDelete }: ItemListProps) {
  return (
    <ul className="item-list">
      {items.map((item) => (
        <ItemRow
          // key ist die Datenbank-id, nicht der Array-Index. Beim Löschen aus
          // der Mitte würde React sonst den falschen Eintrag wiederverwenden.
          key={item.id}
          item={item}
          isPending={pendingIds.has(item.id)}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
