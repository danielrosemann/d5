# Event Horizon Delete (Swarm-Kern)

Beweisbares Löschen per Key-Burn: `app/src/event-horizon.js`.

- `seal(text)` verschlüsselt mit einem frischen AES-256-GCM-Key pro Eintrag.
- `open(sealed)` entschlüsselt, solange der Key existiert.
- `burnKey(sealed)` vernichtet den Key. Der Ciphertext bleibt, ist aber
  ohne Key mathematisch wertlos, auch in Backups und Sync-Paketen.
  Löschen, das man nicht rückgängig machen kann, wie ein Ereignishorizont.

Ehrliche Grenze: Wer den Klartext oder Key vorher kopiert hat, behält ihn.
Key-Burn schützt alles, was danach noch herumliegt.
