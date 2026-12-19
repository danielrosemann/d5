# Expiry Date Futures (Swarm-Kern)

Ablaufdaten wie Terminkontrakte: `app/src/expiry-futures.js`.

- Wert verfällt linear bis zum Ablaufdatum, danach 0.
- Portfolio sortiert nach Restlaufzeit mit Aktion:
  entsorgen / jetzt verbrauchen / einplanen / halten.
- Gilt für Lebensmittel, Gutscheine, Abos, Domains, Zertifikate,
  API-Keys, Tailscale-Auth-Keys.

Kein Handel, kein fremdes Geld. Nur sichtbar machen, was gerade
still an Wert verliert.
