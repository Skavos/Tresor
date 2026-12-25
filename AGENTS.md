# AGENTS.md – Tresor

Sicherungs-App (PWA, GitHub Pages) für die eigenen Web-Apps **eines** Nutzers. Oberfläche deutsch, Code und Kommentare englisch.

## Stand: abgelöst
Seit Dezember 2026 legen alle Apps ihren Stand über Klarheit von selbst in die eigene Nextcloud. Tresor bleibt online, wird aber **nicht mehr ausgebaut**: keine neuen Funktionen, keine neuen Apps. Es kennt nur Klarheit, Kilo, Recall, Dagobert und BJJ. Will der Nutzer etwas an Sicherungen ändern, gehört das nach Klarheit (`src/utils/cloudBackup.js`, `src/utils/apps.js`).
**Alte Dateien aus Tresor müssen in den Apps lesbar bleiben.** Das machen die Apps selbst, nicht Tresor.

## Zusammenarbeit (in allen Apps gleich)
- **Vor jeder Änderung: lohnt sie sich?** Gilt auch, wenn der Nutzer sie selbst vorschlägt, und für eigene Vorschläge. „Never change a running system“: Was läuft, bleibt, wenn der Nutzen nicht klar größer ist.
  1. **Zweck:** Hilft sie dem, wofür die App da ist, oder schadet sie ihm?
  2. **Risiko:** Was könnte dabei kaputtgehen (Daten, Bedienung, Offline, Updates)?
  3. **Aufwand:** Lohnt sie sich, obwohl die App dadurch komplexer wird? Geht es einfacher oder ganz ohne?

  Spricht etwas dagegen: erst kurz und ehrlich sagen und eine Empfehlung geben, dann den Nutzer entscheiden lassen. Spricht nichts dagegen: einfach machen, ohne Rückfrage.
- **Eigenes Urteil:** Nicht sofort zustimmen. Bei einem Einwand neu prüfen und begründen, auch wenn das Ergebnis „bleibt so“ heißt. „Entscheide du“ heißt: entscheiden und kurz begründen.
- **Fertig ist eine App**, wenn man sie gern öffnet, alles gleich findet, ihr vertraut und nicht mehr über sie nachdenkt. Das dann auch sagen und nicht von selbst den nächsten Umbau vorschlagen.
- **Belege vor Gefühl:** Studien und Messungen entscheiden, mit Quelle und ehrlicher Grenze. Vorher in `docs/ENTSCHEIDUNGEN.md` nachsehen: Verworfenes nicht wieder vorschlagen.
- **Nichts ungefragt entfernen:** Funktionen und gewohnte Abläufe erst nach Rückfrage streichen. Geht es um Logik oder Bedienung, bleibt das Aussehen.
- **Verlass geht vor:** Daten gehen nie verloren, alte Sicherungen bleiben lesbar, alles läuft offline. Speicherformate nur erweitern.
- **Firefox für Android:** Dort laufen die Apps, als Symbol auf dem Startbildschirm. Nichts darf nur in Chrome gehen. Wurde nur mit Chromium geprüft, das dazusagen.
- **Diktierte Nachrichten:** Namen und Fachwörter kommen oft falsch an. Sinngemäß verstehen, die Deutung kurz nennen, nur bei echter Unklarheit fragen.
- **Antworten an den Nutzer:** deutsch, kurz, einfache Wörter. Immer sagen, was geprüft ist und was nicht (das echte Handy meist nicht).
- **Sichtbare Änderungen** erst als Bild zeigen (hell, dunkel, kleines Handy), wenn sie mehr als eine Kleinigkeit sind. Geht es um Geschmack oder Logik: ein paar Entwürfe mit Empfehlung und wenige Fragen zum Antippen.
- **Git:** Oft arbeiten mehrere Chats gleichzeitig. Vor dem Anfangen und vor jedem Push `git fetch` und `origin/main` zusammenführen, nie überschreiben, nie force-push. Ein Push auf `main` geht sofort aufs Handy: nur, wenn der Nutzer es in diesem Chat erlaubt hat. Danach den Lauf in GitHub Actions abwarten und Bescheid sagen, wenn es online ist. Commits deutsch: was sich ändert und warum.
- **Öffentliches Repo:** nie echte Daten, Namen, Adressen (auch nicht von Nextcloud oder Worker), Schlüssel oder Persönliches aus Chats in Code, Tests, Bildern oder Doku.
- **Doku mitziehen:** Ändert sich eine Regel, hier den alten Satz ersetzen, keinen zweiten anhängen. Gründe und Verworfenes gehören nach `docs/ENTSCHEIDUNGEN.md`. Diese Datei bleibt unter 200 Zeilen.

## Aussehen und Texte (in allen Apps gleich)
- **Kein KI-Look, der wichtigste Wunsch:** keine Floskeln, keine Erklärtexte zur Oberfläche, keine Verläufe, Schatten, Pillen, Kästen um alles oder farbigen Balken links, keine Allerweltsschrift, kein Creme mit Terrakotta, kein Lila. Das Aussehen kommt aus der Sache der App: eigen, aber schlicht und ruhig.
- **Gleiches gleich, Verschiedenes verschieden**, im Aussehen und in den Wörtern. Jede Funktion hat genau einen Platz und einen Namen.
- **SEEV** (Salience, Effort, Expectancy, Value): Häufiges und Wichtiges auffällig und nah am Daumen, Seltenes weiter weg oder zugeklappt, alles dort, wo man es erwartet. **CRAP** (Contrast, Repetition, Alignment, Proximity) für die Anordnung.
- **Nicht überladen:** eine gefüllte Hauptaktion je Seite, höchstens ein Hinweis, nichts zweimal sagen, kein Scrollen wegen ein paar Punkten. Aber nie etwas verstecken, das der Nutzer geplant oder eingetragen hat.
- **Nichts ändert sich still:** Ein Knopf tut nur, was darauf steht. Ändert sich noch etwas mit, steht es am Knopf oder in der Rückmeldung. „Rückgängig“ statt Rückfrage. Nichts taucht plötzlich auf oder verschwindet, ohne dass man sieht, warum.
- **Keine Verwaltung:** Die App schlägt vor, der Nutzer wählt. Wenige Begriffe, keine Frage, die die App selbst beantworten kann, kein Druck durch etwas, das gerade nicht geht.
- **Belohnen statt bestrafen:** keine Tages-Serien, keine Münzen, kein Schuldgefühl, nie Rot für Versäumtes. Nichts beschönigen und nichts behaupten, was nicht stimmt.
- **Texte:** kurz, alltägliches Deutsch, keine halben Übersetzungen, kein Zuspruch. Wörter statt Zeichen: keine „→“, „…“, „·“, „✓“ und keine Gedankenstriche in der Oberfläche.

## Verbote
1. **Nie Daten anderer Apps ändern**, außer dem Datum der letzten Sicherung (`mark`). Zurückspielen macht immer die App selbst, denn nur sie kennt ihre Prüfungen und Umstellungen.
2. **Nie eine fremde Datenbank anlegen:** erst nachsehen, ohne Version öffnen, sonst abbrechen (`idb.ts`).
3. **Nichts still auslassen:** Hat eine App eine Tabelle, die Tresor nicht kennt, wird sie nicht gesichert, und die Oberfläche sagt es (`outdated`). Neue Tabellen in `apps.ts` nachtragen.
4. Passwörter und API-Keys kommen nie in die Datei.
5. Keine fremden Server, CSP nicht lockern. `FORMAT` und `STATE_KEY` nie ändern.

## Gestaltung „Schließfachwand“
- Graublauer Lack, Messing, Schablonenschrift (Saira Stencil One) nur für die Überschrift und die Fachnummern, sonst Atkinson Hyperlegible Next.
- Offene Tür = noch nicht gesichert, geschlossen = gesichert, schraffiert = in diesem Browser nicht benutzt. Der Zustand steht immer auch in Worten da.
- Eine Hauptaktion. Text ≥ 6,5:1, Umrisse ≥ 3:1 (Test). Tippziele ≥ 48 px.
- Wörter wie in den anderen Apps: Sicherung, sichern, laden.

## Technik
- Vite, React, TypeScript strict, Tailwind 4, Vitest. IndexedDB direkt, ohne Dexie, damit kein Schema angelegt wird.
- Die Datei: `{ format: 'tresor-sicherung', version: 1, exportedAt, apps: { klarheit, kilo, recall, dagobert, bjj } }`, jeder Teil im eigenen Format der App.
- Alle Apps unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen. Das Repo heißt mit großem T, die Adresse auch.

## Prüfen
Vor jedem Commit: `npm test`, `npm run build`.

## Wo steht was
- `README.md`: was Tresor kann, Befehle
- `docs/ENTSCHEIDUNGEN.md`: Entscheidungen und Verworfenes. **Vor einer Änderung lesen.**
