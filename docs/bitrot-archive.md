# Bitrot Archive (Swarm-Kern)

Verfall sichtbar machen, bevor er frisst: `app/src/bitrot-archive.js`.

- Jeder Eintrag bekommt SHA-256 beim Archivieren.
- `verify` prüft, ob der Inhalt noch bitgenau derselbe ist.
- `healthReport` meldet Einträge älter als ein Jahr und Einzelkopien,
  mit 3-2-1-Regel als Rat.

Für ShadowUnity-Backups, generierte Bilder, Session-Archive:
erst Checksummen, dann Vertrauen.
