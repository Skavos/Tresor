# Tresor

Eine Sicherung für alle eigenen Web-Apps: Klarheit, Kilo, Recall, Dagobert und die BJJ-App. Ein Tipp, eine Datei.

Die Apps speichern nur auf dem Handy, im Browser unter `skavos.github.io`. Tresor liegt unter derselben Adresse und darf ihre Daten deshalb lesen. **Er muss im selben Browser geöffnet oder installiert werden wie die anderen Apps.** Eine Android-App käme an diese Daten nicht heran.

- **Sichern:** „Alles sichern“ lädt eine Datei herunter, der Browser fragt nach dem Ordner. Gegen den Verlust des Handys hilft sie erst, wenn sie auch woanders liegt (Drive, Nextcloud …). Nach 30 Tagen erinnert Tresor beim Öffnen; eine Automatik gibt es nicht, weil Web-Apps im Hintergrund nicht verlässlich laufen. Eine offene Tür heißt: Hier ist etwas, das in keiner Sicherung steht.
- **Laden:** in der jeweiligen App über „Sicherung laden“, immer mit derselben Datei. Jede App nimmt sich ihren Teil und prüft ihn selbst.
- **Nicht dabei:** das Nextcloud-Passwort, der Gemini-Key und Calm (Android-App mit eigener Sicherung).
- Die Datei ist nicht verschlüsselt.

## Entwickeln

`npm ci`, `npm test`, `npm run build`. Push auf `main` veröffentlicht über GitHub Pages (Settings, Pages, Source: GitHub Actions). Das Repo muss öffentlich sein und auf demselben Konto liegen wie die anderen Apps.
