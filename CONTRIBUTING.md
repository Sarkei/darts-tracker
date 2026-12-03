# Mitmachen — Darts Tracker

## Einrichten

```bash
git clone https://github.com/Sarkei/darts-tracker.git
cd darts-tracker
```

`npm run build` (Vite) + Server-Build

Werte aus `.env` (Vorlage: `.env.example`). Die `.env` wird nie committet.

## Arbeiten

- **Ein Commit pro Gedanke.** Nachricht: was und warum, nicht „fix".
- **Vor dem Push:** Build muss grün sein.
- **Farben nie direkt im Code** — alles über die Tokens aus `design/`, erzeugt aus
  `knowledge/design-system/kit/paletten.json`.
- **Datenbankänderung?** Immer als Migration, nie von Hand.
- **Neue Abhängigkeit?** Erst prüfen, ob es ohne geht.

## Deploy

`docker cp dist/. darts-tracker:/app/dist/` + `docker cp server.js` + Restart

Rollback: Git-Tag des vorherigen Release + vorheriger Container-Build
