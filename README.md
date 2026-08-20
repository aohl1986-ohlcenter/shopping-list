# Einkaufsliste — Full Stack Test Task

Eine Einkaufsliste: Produkte hinzufügen, als gekauft abhaken und löschen.

**Stack:** React 19 · TypeScript · Express 5 · MongoDB (Mongoose 8) · Vite

---

## Schnellstart

Voraussetzung: **Node ≥ 20**. Eine MongoDB wird *nicht* benötigt — siehe Schritt 2.

```bash
git clone <repo-url>
cd shopping-list
npm install
cp server/.env.example server/.env
```

**1 · Datenbank**

Entweder eine eigene MongoDB verwenden (lokal oder Atlas) und den Verbindungsstring in
`server/.env` eintragen — oder in einem eigenen Terminal eine MongoDB im Arbeitsspeicher
starten:

```bash
npm run dev:db      # startet MongoDB auf 127.0.0.1:27099
```

Passend dazu in `server/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27099/shopping-list
```

**2 · Anwendung**

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:4000>

Der Vite-Dev-Server leitet `/items` an das Backend weiter, das Frontend braucht deshalb
keine konfigurierte API-URL.

**3 · Prüfen, ohne etwas anzuklicken**

```bash
npm run smoke
```

Startet eine MongoDB im Arbeitsspeicher, fährt die API hoch und spielt alle vier Endpunkte
inklusive Fehlerfällen durch (20 Prüfungen). Läuft ohne jede Vorbereitung.

Weitere Skripte: `npm run typecheck` · `npm run build` · `npm start` (Produktionsbetrieb
nach `build`).

---

## Verwendete Bibliotheken

**Es wurde kein UI-Toolkit verwendet.** Das Styling ist handgeschriebenes CSS
(`client/src/styles.css`, rund 300 Zeilen) mit Custom Properties, Hell- und Dunkelmodus,
responsivem Layout und `prefers-reduced-motion`. Bei sechs UI-Elementen wäre eine
Komponentenbibliothek mehr Abhängigkeit als Nutzen gewesen.

Laufzeitabhängigkeiten insgesamt: `react`, `react-dom`, `express`, `mongoose`, `cors`,
`dotenv`, `zod`. Icons sind Inline-SVG.

`zod` prüft Request-Bodies und Umgebungsvariablen. Damit ist die Grenze zur Außenwelt der
einzige Ort, an dem `unknown` in typisierte Daten übergeht — dahinter gilt der Typ.

---

## Struktur

```
shared/     Typen und Konstanten, die Frontend und Backend teilen
server/     Express-API
  src/config/env.ts          Umgebungsvariablen, beim Start validiert
  src/models/ShoppingItem.ts Mongoose-Schema + Übersetzung in die API-Form
  src/routes/items.ts        die vier Endpunkte
  src/middleware/            zentrale Fehlerbehandlung
  scripts/                   Rauchtest, In-Memory-Datenbank
client/     React-Frontend
  src/api/client.ts          einzige Stelle mit fetch
  src/hooks/useItems.ts      gesamter Listenzustand
  src/components/            darstellende Komponenten
```

`shared/` ist der Grund, warum Frontend und Backend nicht auseinanderlaufen können: Beide
importieren `ShoppingItem` aus demselben Paket. Ändert sich dort ein Feld, schlägt der
Typecheck auf beiden Seiten fehl — nicht erst zur Laufzeit im Browser.

---

## API

Basis: `http://localhost:4000`

| Methode | Pfad | Body | Antwort |
|---|---|---|---|
| `GET` | `/items` | — | `200` · `ShoppingItem[]`, neueste zuerst |
| `POST` | `/items` | `{ "name": string }` | `201` · `ShoppingItem` |
| `PUT` | `/items/:id` | `{ "bought": boolean }` | `200` · `ShoppingItem` |
| `DELETE` | `/items/:id` | — | `204` |
| `GET` | `/health` | — | `200` · `{ "status": "ok" }` |

```ts
interface ShoppingItem {
  id: string;         // ObjectId als String
  name: string;
  bought: boolean;
  createdAt: string;  // ISO 8601
}
```

Fehler kommen einheitlich als `{ error: string, details?: Record<string, string> }`:
`400` bei ungültiger Eingabe oder ungültiger id, `404` bei unbekanntem Eintrag,
`500` sonst.

Die Pfade lauten bewusst genau so wie in der Aufgabenstellung. In einem echten Projekt
stünde davor ein `/api/v1`-Präfix.

---

## Getroffene Entscheidungen

**`id` statt `_id` nach außen.** Das Mongoose-Dokument wird in `toShoppingItem()` in die
API-Form übersetzt. Ohne diese Grenze würden `__v`, `updatedAt` und der interne
ObjectId-Typ ungefiltert im Frontend landen, und jede Schemaänderung wäre sofort eine
Änderung des öffentlichen Vertrags.

**Der Server ist die Wahrheit.** Nach `POST` und `PUT` übernimmt das Frontend das vom
Server zurückgegebene Objekt, statt den neuen Zustand lokal zu raten. Eine optimistische
Aktualisierung wäre schneller, bräuchte aber eine Rücknahme im Fehlerfall — bei einer
Liste dieser Größe steht dieser Aufwand in keinem Verhältnis. Stattdessen wird die Zeile
während des Requests ausgegraut und ihre Bedienelemente deaktiviert, sodass kein zweiter
Klick durchkommt.

**Kein State-Management.** Die Aufgabe verlangt client-seitigen Zustand über
`useState`/`useEffect`. Der gesamte Zustand liegt in `useItems`; die Komponenten bekommen
Daten und Rückrufe als Props und enthalten selbst keinen `fetch`-Aufruf.

**Validierung an zwei Stellen.** `zod` in der Route liefert dem Client eine feldgenaue
`400`. Das Mongoose-Schema schützt zusätzlich die Datenbank — auch vor Schreibzugriffen,
die nicht durch die Route kommen. Beide beziehen ihre Grenzwerte aus derselben Konstante
in `shared/`.

**Barrierefreiheit.** Das Eingabefeld hat ein Label, der Löschen-Button ein
`aria-label`, Fehlermeldungen ein `role="alert"`. Der Löschen-Button ist auf
Touch-Geräten immer sichtbar und erscheint mit Maus beim Überfahren der Zeile.

---

## Was in einem echten Projekt noch dazugehörte

Automatisierte Tests pro Schicht statt eines Rauchtests, Paginierung ab einigen hundert
Einträgen, ein Mandanten- oder Nutzerbezug samt Authentifizierung, strukturiertes Logging
und Rate Limiting. Für den Umfang dieser Aufgabe wäre das Over-Engineering gewesen.
