import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import {
  ITEM_NAME_MAX_LENGTH,
  ITEM_NAME_MIN_LENGTH,
  type ShoppingItem,
} from "@shopping-list/shared";
import { ShoppingItemModel, toShoppingItem } from "../models/ShoppingItem.js";
import { HttpError } from "../middleware/errorHandler.js";

export const itemsRouter = Router();

const createItemSchema = z.object({
  name: z
    .string({ required_error: "name ist erforderlich" })
    .trim()
    .min(ITEM_NAME_MIN_LENGTH, "name darf nicht leer sein")
    .max(ITEM_NAME_MAX_LENGTH, `name darf höchstens ${ITEM_NAME_MAX_LENGTH} Zeichen haben`),
});

const updateItemSchema = z.object({
  bought: z.boolean({ required_error: "bought ist erforderlich" }),
});

/** Wandelt einen Zod-Fehler in eine 400 mit feldgenauen Meldungen um. */
function toValidationError(error: z.ZodError): HttpError {
  const details: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "body";
    details[field] ??= issue.message;
  }
  return new HttpError(400, "Ungültige Eingabe", details);
}

/** Stellt sicher, dass :id überhaupt eine ObjectId sein kann. */
function requireObjectId(id: string | undefined): string {
  if (!id || !isValidObjectId(id)) {
    throw new HttpError(400, "Ungültige id");
  }
  return id;
}

// GET /items — gesamte Liste, neueste zuerst.
itemsRouter.get("/", async (_req, res) => {
  const docs = await ShoppingItemModel.find().sort({ createdAt: -1 }).exec();
  const items: ShoppingItem[] = docs.map(toShoppingItem);
  res.json(items);
});

// POST /items — neuen Eintrag anlegen.
itemsRouter.post("/", async (req, res) => {
  const parsed = createItemSchema.safeParse(req.body);
  if (!parsed.success) throw toValidationError(parsed.error);

  const doc = await ShoppingItemModel.create({ name: parsed.data.name, bought: false });
  res.status(201).json(toShoppingItem(doc));
});

// PUT /items/:id — "gekauft"-Status setzen.
itemsRouter.put("/:id", async (req, res) => {
  const id = requireObjectId(req.params.id);

  const parsed = updateItemSchema.safeParse(req.body);
  if (!parsed.success) throw toValidationError(parsed.error);

  // findByIdAndUpdate mit { new: true } gibt das Dokument nach der Änderung
  // zurück. Damit ist die Antwort der tatsächliche neue Stand und der Client
  // muss nicht raten, was gespeichert wurde.
  const doc = await ShoppingItemModel.findByIdAndUpdate(
    id,
    { bought: parsed.data.bought },
    { new: true, runValidators: true },
  ).exec();

  if (!doc) throw new HttpError(404, "Eintrag nicht gefunden");
  res.json(toShoppingItem(doc));
});

// DELETE /items/:id — Eintrag löschen.
itemsRouter.delete("/:id", async (req, res) => {
  const id = requireObjectId(req.params.id);

  const doc = await ShoppingItemModel.findByIdAndDelete(id).exec();
  if (!doc) throw new HttpError(404, "Eintrag nicht gefunden");

  // 204: erfolgreich, kein Inhalt. Der Client kennt die gelöschte id bereits.
  res.status(204).send();
});
