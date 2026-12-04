# VibeTrack – erster Prototyp

## Installation
1. In Cloudflare D1 > soundtrack-db > Konsole die beiden CREATE TABLE-Befehle aus schema.sql einzeln ausführen. Neue Tabellen heißen weekly_workspaces und weekly_workspace_chunks. Alte Tabellen bleiben unberührt.
2. ZIP entpacken und sämtliche Dateien samt public-Ordner in GitHub hochladen (Repository-Wurzel). Die Datei wrangler.toml enthält die bisherige Datenbank-ID. Worker-Name ggf. anpassen. Cloudflare Git-Integration: Deploy command `npx wrangler deploy`, Root directory Repository-Wurzel. Alternativ npm install, npx wrangler login, npm run deploy.
3. Worker-URL + /api/health prüfen: {"ok":true}. Danach Website öffnen. Alte Service Worker ggf. nach Datensicherung aktualisieren.
4. Unter Profile eine neue private Cloud-Gruppe erstellen, Code sichern. Auf anderen Geräten Code eingeben und verbinden/laden. Vor Änderungen Cloud laden, danach explizit in Cloud speichern. Versionskonflikte verhindern Überschreiben neuerer Daten; bei Konflikt zunächst lokale Sicherung exportieren. Alte Gruppencodes sind nicht kompatibel.

## Funktionen
- Wochenstatistik: Hörminuten, Top 10 Songs mit Künstler und Wiedergaben, Top 10 Künstler, zusätzliche Notizen. Vorläufige/abgeschlossene Wochen; frühere Wochen editierbar.
- Screenshot-Import: lokale Vorschau, mehrere Bilder, browserseitige OCR (Tesseract.js 5.1.1 von jsDelivr; Sprachmodelle werden aus dem Internet geladen). Bilder werden nicht an den VibeTrack-Server gesendet. Erkannte Werte sind nur Vorschläge; fehlende oder falsche Zeilen korrigieren. Alternativ manuelle Eingabe.
- Auswertungen: Rangpunkte (10 bis 1), erfasste Wiedergaben, Hörzeit, Rekorde, Wochenserie, Diagramme, Profilvergleich und Rückblick. Wiedergabezahlen gelten nur für erfasste Top-Songs, nicht die gesamte Hörhistorie. Monatsfilter zählt Wochen nach Montag; laufende Wochen sind vorläufig.
- Lokale Datenspeicherung und JSON-Sicherung. Cloud-Synchronisierung manuell, keine Spotify-API, keine zusätzlichen Musikdienstkonten. Alte Hörhistorien bleiben im alten Speicher; keine automatische Migration.

## Datenschutz / Grenzen
Geheimer Gruppencode gewährt allen Mitgliedern Lese-, Schreib- und Löschzugriff auf alle Profile. Nur vertrauenswürdige Personen einladen; keine öffentlichen Gruppen. Cloud-Daten nicht Ende-zu-Ende-verschlüsselt; Betreiber kann darauf zugreifen. Keine individuellen Passwörter. Screenshots werden nur temporär im Browser angezeigt. OCR benötigt Internet und kann besonders bei unvollständigen Screenshots unzuverlässig sein. Keine automatische Spotify-Aufzeichnung. Kostenlos innerhalb Cloudflare-Limits; kein kostenpflichtiger OCR-Dienst nötig. JS-Syntax und SQL lokal geprüft; kein Live-Deployment und kein OCR-End-to-End-Test auf iPad.
