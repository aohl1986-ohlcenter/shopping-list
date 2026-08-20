import { useState, type FormEvent } from "react";
import { ITEM_NAME_MAX_LENGTH } from "@shopping-list/shared";

interface AddItemFormProps {
  onAdd: (name: string) => Promise<void>;
  isSubmitting: boolean;
}

export function AddItemForm({ onAdd, isSubmitting }: AddItemFormProps) {
  const [name, setName] = useState("");

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0 && !isSubmitting;

  // Ein <form> statt eines reinen Buttons: So funktioniert die Enter-Taste
  // ohne eigenen Keydown-Handler, und Screenreader kündigen das Feld korrekt an.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    await onAdd(trimmed);
    setName("");
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="item-name">
        Produkt hinzufügen
      </label>
      <input
        id="item-name"
        className="add-form__input"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="z. B. Butter"
        maxLength={ITEM_NAME_MAX_LENGTH}
        autoComplete="off"
        disabled={isSubmitting}
      />
      <button className="button button--primary" type="submit" disabled={!canSubmit}>
        {isSubmitting ? "Wird hinzugefügt …" : "Hinzufügen"}
      </button>
    </form>
  );
}
