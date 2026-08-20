import { Schema, model, type InferSchemaType, type HydratedDocument } from "mongoose";
import { ITEM_NAME_MAX_LENGTH, ITEM_NAME_MIN_LENGTH, type ShoppingItem } from "@shopping-list/shared";

/**
 * Mongoose-Schema für einen Eintrag der Einkaufsliste.
 *
 * Die Validierung steht bewusst zweimal im System: hier auf Datenbankebene
 * und in routes/items.ts auf Request-Ebene. Das ist keine Dopplung aus
 * Versehen — die Route liefert dem Client eine saubere 400-Antwort, das
 * Schema schützt die Datenbank auch vor Schreibzugriffen, die nicht durch
 * die Route kommen (Migrationen, Skripte, spätere Endpunkte).
 */
const shoppingItemSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: ITEM_NAME_MIN_LENGTH,
      maxlength: ITEM_NAME_MAX_LENGTH,
    },
    bought: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    // Erzeugt createdAt und updatedAt automatisch und hält sie aktuell.
    timestamps: true,
  },
);

// Die Liste wird immer nach Erstellungsdatum sortiert gelesen.
shoppingItemSchema.index({ createdAt: -1 });

/**
 * `InferSchemaType` leitet die Felder aus der Schemadefinition ab, kennt aber
 * die von `timestamps: true` erzeugten Felder nicht — die fügt Mongoose zur
 * Laufzeit hinzu. Deshalb werden sie hier explizit ergänzt, damit
 * `doc.createdAt` typsicher ist statt `any`.
 */
type ShoppingItemAttrs = InferSchemaType<typeof shoppingItemSchema> & {
  createdAt: Date;
  updatedAt: Date;
};

export type ShoppingItemDocument = HydratedDocument<ShoppingItemAttrs>;

export const ShoppingItemModel = model("ShoppingItem", shoppingItemSchema);

/**
 * Übersetzt ein Mongoose-Dokument in die API-Repräsentation.
 *
 * Der Grund für diese Funktion: Die interne Form (_id als ObjectId, __v,
 * updatedAt, Date-Objekte) ist nicht das, was der Client sehen soll. Ohne
 * diese Grenze würde jede Schemaänderung ungefiltert nach außen sichtbar.
 */
export function toShoppingItem(doc: ShoppingItemDocument): ShoppingItem {
  return {
    id: doc._id.toString(),
    name: doc.name,
    bought: doc.bought,
    createdAt: doc.createdAt.toISOString(),
  };
}
