# Stand Darts Tracker — 20.12.2026

## Läuft

- Konten mit JWT, Spielerprofile, Gastspieler.
- Match 301/401/501/frei, Double-In/Double-Out, Best-of-Legs.
- Live-Scoring mit Bust-, Checkout- und Undo-Regeln.
- Checkout-Vorschläge ab 170, Wurfhistorie, Statistik mit Treffer-Heatmap.
- Rangliste nach Elo (Start 1000, K = 32).
- KI-Spielanalyse und Trainingsplan (DeepSeek).

## Zuletzt geändert

- 20.12.2026 — 1.1.0 ausgeliefert: Route-Code-Splitting (initiales JavaScript von rund
  370 kB auf 281 kB, gzip 86 kB), Barrierefreiheits-Überarbeitung nach axe-Audit gegen
  die Live-App (Start, Statistik, Verlauf, Spieler, Anmeldung: null Verstöße),
  deploy.sh baut aus dem Repo statt aus der Compose-Kopie.
- 12.12.2026 — 1.0.0 tatsächlich ausgeliefert: Produktion lief seit 19.11. auf einem alten
  Image; `scripts/deploy.sh` baut jetzt aus dem Repo, `GET /api/version` nennt Version und
  Commit. README mit Bildern aus der laufenden App.
- 05.12.2026 — Gestaltung: Leerzustände mit Bildsprache, Onboarding, Mikro-Interaktionen,
  Tippziele auf mindestens 40 px.
- 03.12.2026 — Kontrastkorrektur und Doku auf den neuen Standard umgestellt

## Bekannte Fehler

- Keine bekannt (Stand 03.12.2026).

## Nächste Schritte

- [ ] Doppelquote je Wurfzone im Trainingsplan auswerten
- [ ] Bestenliste um Monatsrang erweitern
- [ ] Turniermodus mit Setzliste

## Deploy

| Was | Wert |
|---|---|
| Container | `darts-tracker` |
| Domain | `darts.nas-timgreen.com` |
| Datenbank | PostgreSQL im Container `darts-db` |
| Build | `npm run build` (Vite) + Server-Build |
| Deploy | `docker cp dist/. darts-tracker:/app/dist/` + `docker cp server.js` + Restart |
| Rollback | Git-Tag des vorherigen Release + vorheriger Container-Build |

## Fallstricke

- **Der Server ist die einzige Wahrheit** — alle Würfe liegen als Ereignisse in der DB, die Oberfläche rechnet nur nach.
- **Kamera-Tracking** läuft über ein zweites Gerät als Sensor; ohne Handy-Kamera nicht testbar.
- App ist als Android-APK und Windows-App verfügbar (TWA + Domain-Verifikation).
