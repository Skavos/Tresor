# CLAUDE.md – Tresor

Sicherungs-App (PWA, GitHub Pages) für die eigenen Web-Apps eines Nutzers. UI deutsch, Code und Kommentare englisch, Commits deutsch.

## Verbote
1. **Nie Daten anderer Apps ändern**, außer dem Datum der letzten Sicherung (`mark`). Zurückspielen macht immer die App selbst, denn nur sie kennt ihre Prüfungen und Umstellungen.
2. **Nie eine fremde Datenbank anlegen:** erst nachsehen, ohne Version öffnen, sonst abbrechen (`idb.ts`).
3. **Nichts still auslassen:** Hat eine App eine Tabelle, die Tresor nicht kennt, wird sie nicht gesichert, und die Oberfläche sagt es (`outdated`). Neue Tabellen in `apps.ts` nachtragen.
4. Passwörter und API-Keys kommen nie in die Datei.
5. Keine fremden Server, CSP nicht lockern. `FORMAT` und `STATE_KEY` nie ändern.

## Gestaltung: „Schließfachwand“
- Graublauer Lack, Messing, Schablonenschrift (Saira Stencil One) nur für die Überschrift und die Fachnummern, sonst Atkinson Hyperlegible Next.
- Offene Tür = noch nicht gesichert, geschlossen = gesichert, schraffiert = in diesem Browser nicht benutzt. Der Zustand steht immer auch in Worten da.
- Eine Hauptaktion. Text ≥ 6,5:1, Umrisse ≥ 3:1 (Test). Tippziele ≥ 48 px.
- Wörter wie in den anderen Apps: Sicherung, sichern, laden.

## Technik
Vite, React, TypeScript strict, Tailwind 4, Vitest. IndexedDB direkt, ohne Dexie, damit kein Schema angelegt wird. Vor jedem Commit: `npm test`, `npm run build`.

Die Datei: `{ format: 'tresor-sicherung', version: 1, exportedAt, apps: { klarheit, kilo, recall, dagobert, bjj } }`, jeder Teil im eigenen Format der App.
