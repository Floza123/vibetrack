# VibeTrack 2 – persönliche Zugänge

## Update einer bestehenden Installation
1. Vor dem Update vorhandene Daten auf der bisherigen Website unter Profile als JSON exportieren. Falls Cloud-Daten neuer sind, erst laden. Alte Tabellen bleiben bestehen.
2. In Cloudflare D1 > soundtrack-db > Console die fünf Befehle in `schema-v3.sql` ausführen. Die bestehenden weekly_* Tabellen NICHT löschen. `schema.sql` ist das alte Schema, nur für Altbestände.
3. Auf GitHub im bestehenden Repository vibetrack die Dateien `worker.js`, `wrangler.toml`, `schema-v3.sql`, `README.md` im Hauptverzeichnis und `public/index.html`, `public/cloud.js` im public-Ordner aktualisieren. Die übrigen Dateien bleiben unverändert. ZIP-Ordnerstruktur beachten. Der Worker-Name ist vibetrack; DB-Bindung DB und die bisherige Datenbank-ID sind enthalten.
4. Cloudflare-Build abwarten. `/api/health` muss {"ok":true,"version":3} liefern. Website neu öffnen (gegebenenfalls privaten Tab testen).
5. Eine Person erstellt eine neue Gruppe mit Profilname und PIN (mindestens acht Ziffern) oder Passwort (mindestens zehn Zeichen, nicht nur Ziffern). Sie ist Administrator. Unter Profile Einladungscode kopieren und privat teilen. Andere Teilnehmer wählen Profil erstellen / beitreten mit eigenem Namen und Zugang. Anmeldung auf einem weiteren Gerät mit Einladungscode, Name und PIN/Passwort.
6. Unter Profile können eigene alte Wochen aus einer JSON-Datei oder dem früheren lokalen Speicher importiert werden. Alte Cloud-Gruppen können mit ihrem bisherigen geheimen Code als JSON exportiert werden. Vorhandene Wochen werden nicht überschrieben; nur das eigene neue Profil wird verändert. Keine automatische Übernahme fremder Profile. Alte Gruppen sind schreibgeschützt; deren bisherige Codes bleiben ausschließlich zum Export gültig.

## Bedienung und Sicherheit
- Alle Gruppenmitglieder dürfen die Statistiken sehen und vergleichen. Nur das angemeldete Profil darf eigene Wochen speichern, bearbeiten oder löschen und sich umbenennen. Serverseitige Prüfung; Profilwahl allein gewährt keine Schreibrechte.
- Speichern einer Woche sendet die Änderung unmittelbar an die Cloud. Bei Verbindungsfehler bleibt das Formular erhalten; keine Offline-Warteschlange. Automatisches Nachladen alle 30 Sekunden in den Statistikansichten; beim Bearbeiten und in den Profileinstellungen keine automatische Aktualisierung, um Formulare zu schützen. In Profile gibt es einen Aktualisieren-Button. Versionskonflikte werden abgelehnt.
- Anmeldung bleibt über ein HttpOnly/Secure/SameSite-Cookie bis zu 30 Tage erhalten. PIN/Passwort mit individuellem Salt und PBKDF2 gehasht; nach fünf Fehlversuchen Sperre bis zu 15 Minuten. Ein längeres Passwort ist empfehlenswert. Administrator kann fremde Zugänge zurücksetzen (temporäres Passwort, alte Sitzungen ungültig) oder Teilnehmer samt Wochen entfernen. Kein reguläres Bearbeiten fremder Wochen durch den Administrator. Administrator sollte sein Passwort sicher aufbewahren; keine automatische E-Mail-Wiederherstellung.
- Einladungscode ist geheim zu halten. Keine Ende-zu-Ende-Verschlüsselung. Der Datenbankbetreiber kann Daten sehen. Alte Gruppencodes gewähren weiterhin Leserecht auf historische Altbestände; bei Bedarf nach überprüfter Migration die Altbestände gezielt löschen.
- Screenshot-OCR bleibt browserseitig mit externer Tesseract-Bibliothek; OCR-Ergebnisse prüfen. Rangpunkte und erfasste Wiedergaben betreffen nur eingetragene Top-10-Listen, nicht alle Streams. Keine Spotify-API.
- Begrenzungen: bis zu 50 Teilnehmer pro Gruppe, bis zu 600 Wochen je Profil, maximal 90 geänderte Wochen pro Speicheranfrage und ca. 950 KB Anfragegröße. Bei umfangreichem Altimport in kleineren Sicherungsdateien arbeiten. Cloudflare-Limits gelten.

## Prüfung
JS-Syntax, SQLite-Schema und simulierte Worker-API lokal getestet: Gruppenerstellung, Beitritt, eigene Wochen speichern, fremde Schreibzugriffe ablehnen, Versionskonflikte, gemeinsame Lesezugriffe, Administratorrechte, Passwort-Reset und erneute Anmeldung. Kein Live-Deployment auf deinem Cloudflare-Konto, kein iPad-End-to-End-Test.
VibeTrack 2.0 – Update
