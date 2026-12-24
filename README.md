# Tresor

Eine Sicherung für mehrere eigene Web-Apps: Klarheit, Kilo, Recall, Dagobert und BJJ. Ein Tipp, eine Datei. Tresor liegt auf
[skavos.github.io/Tresor](https://skavos.github.io/Tresor/).

> **Abgelöst:** Alle Apps sichern sich inzwischen von selbst in die eigene Nextcloud, siehe
> [Klarheit, „Sicherung aller Apps“](https://github.com/Skavos/klarheit#sicherung-aller-apps). Tresor funktioniert weiter, wird aber nicht mehr ausgebaut. Dateien aus Tresor lassen sich in den Apps weiterhin laden.

Die Apps speichern nur auf dem Handy, im Browser unter `skavos.github.io`. Tresor liegt unter derselben Adresse und darf ihre Daten deshalb lesen. **Er muss im selben Browser geöffnet oder installiert werden wie die anderen Apps.**

- **Sichern:** „Alles sichern“ lädt eine Datei herunter. Gegen den Verlust des Handys hilft sie erst, wenn sie auch woanders liegt. Eine offene Tür heißt: Hier ist etwas, das in keiner Sicherung steht.
- **Laden:** in der jeweiligen App über „Sicherung laden“, immer mit derselben Datei. Jede App nimmt sich ihren Teil und prüft ihn selbst.
- **Nicht dabei:** Looping, Beckenrand, Am Zug, das Nextcloud-Passwort, der Gemini-Key und Calm (Android-App mit eigener Sicherung).
- Die Datei ist nicht verschlüsselt.

## Entwickeln

```bash
npm install
npm run dev
npm test
npm run build
```

Ein Push auf `main` veröffentlicht über GitHub Pages (Settings, Pages, Source: GitHub Actions). Das Repo muss öffentlich sein und auf demselben Konto liegen wie die anderen Apps.

## Dokumentation

| Datei | Inhalt |
|---|---|
| [AGENTS.md](AGENTS.md) | Regeln und Wünsche, verbindlich für jede Änderung. `CLAUDE.md` bindet sie nur ein. |
| [docs/ENTSCHEIDUNGEN.md](docs/ENTSCHEIDUNGEN.md) | was entschieden und verworfen wurde |
