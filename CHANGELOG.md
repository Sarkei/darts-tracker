# Änderungen Darts Tracker

Alle nennenswerten Änderungen an diesem Projekt. Format nach
[Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionen nach
[SemVer](https://semver.org/lang/de/).

## [1.2.0] — 21.12.2026

### Geändert
- **Hell ist der Startzustand**, dunkel bleibt über die Einstellungen wählbar und dauerhaft
  gespeichert (Design-Regel von Tim, einheitlich über alle Apps; vorher dunkel als Standard).
  theme-color und iOS-Statusleisten-Stil folgen dem neuen Standard, ohne Aufblitzen beim Laden.

## [Unreleased]

## [1.1.0] — 20.12.2026

### Hinzugefügt
- **Route-Code-Splitting:** Beim ersten Aufruf laden nur Shell, Anmeldung und Startseite;
  jede weitere Seite (elf an der Zahl, einschließlich der Kamera-Seite mit der
  Vision-Bibliothek) kommt als eigener Chunk. Das initiale JavaScript sinkt damit um
  rund ein Viertel (etwa 370 kB auf 281 kB, gzip 86 kB), nachgeladene Seiten zeigen den
  einheitlichen Ladezustand im Marken-Stil.

### Behoben (Barrierefreiheit, per axe-Audit gegen die Live-App geprüft)
- Kennzahlen-Schaltflächen der Startseite: reine div-Struktur statt dl/dt/dd, weil
  axe dt/dd nur als direkte Listen-Kinder akzeptiert; die Karten sind per Tastatur
  (Enter, Leertaste) bedienbar. Alle sechs Audit-Fälle laufen jetzt mit null Verstößen.
- Spieler-Seite: Icon-Schaltflächen tragen zugängliche Namen (Hinzufügen, Entfernen).
- Statistik: Datumsfelder sind mit ihren Beschriftungen verknüpft, die Profilwahl
  trägt einen zugänglichen Namen.
- Anmeldeseite: Hauptbereich ist eine main-Landmarke.

### Behoben (Infrastruktur)
- deploy.sh baut standardmäßig aus dem Repo (Skriptlage) statt aus der Compose-Kopie —
  die Kopie konnte seit dem 12.12. wieder auseinanderlaufen.
- vision-selftest überspringt sauber, wenn die Kamera-Fixtures der alten
  Arbeitsumgebung fehlen, statt abzustürzen.

## [1.0.5] — 13.12.2026

### Geändert
- Untere Leiste am Handy auf die schwebende Pille umgestellt (12 px Randabstand,
  Glasfläche, 1-px-Kante, weicher Schatten, aktiver Bereich als weiche Fläche über die
  ganze Zelle) — dasselbe Bild wie in Fitness, Meal und Eishockey. Der Inhalt bekommt
  entsprechend mehr Fußraum, die Fußzeile endet weiter über der Leiste.

### Hinzugefügt
- **Windows-App:** Installer und Portable-EXE werden jetzt bei jedem Tag gebaut und ans
  Release gehängt (`Darts-…`). Vorher gab es nur die APK.

## [1.0.3] — 13.12.2026

### Behoben
- Die Version im APK stand auf 1.0.0, weil die CI den Versionsnamen im Kommentar der
  Gradle-Datei ersetzte statt in der Zuweisung. Behoben und mit Prüfung abgesichert.

## [1.0.2] — 13.12.2026

### Behoben
- APK-Bau in der CI auf Gradle umgestellt (wie ScoreTab): das Android-Projekt in `twa/` ist
  eingecheckt, die CI baut nur noch und signiert mit dem gemeinsamen Release-Schlüssel.
  `bubblewrap` fragte im Lauf interaktiv nach dem Projekt und brach ab — deshalb blieben die
  Releases seit 1.0.1 stehen und die Download-Seite lieferte die alte Fassung.
- Die App prüft jetzt selbst auf GitHub nach einer neueren Fassung (`darts://update`)
  und meldet sie.

## [1.0.1] — 12.12.2026

### Geändert
- Neues App-Symbol: Zielscheibe mit steckendem Dart, gezeichnet aus einer Quelle
  (`scripts/icons-bauen.py`) für Favicon, PWA und Apple.
- Echte `maskable`-Symbole statt der quadratischen `any`-Datei; Manifest-Farben sind
  jetzt der App-Hintergrund (`#131015`).


### Geändert
- Dokumentation auf den gemeinsamen Standard umgestellt (STAND.md, CHANGELOG.md,
  CONTRIBUTING.md).

## [0.1.0] — 03.12.2026

### Hinzugefügt
- Stand dokumentiert: was läuft, bekannte Fehler, nächste Schritte, Deploy-Weg.
