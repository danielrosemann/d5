# Wormhole Sync (Swarm-Kern)

Offline-first Sync über jeden Kanal: `app/src/wormhole.js`.

- Jede Replica hat eine logische Uhr und Einträge mit Herkunft.
- `exportPacket` erzeugt ein JSON-Paket. Transport egal: Internet,
  lokales WLAN, Bluetooth, QR-Code, Datei, Zwischenablage.
- `importPacket` merged konfliktfrei: höhere Uhr gewinnt, bei
  Gleichstand die lexikografisch größere Herkunft. Deterministisch,
  beide Seiten kommen ohne Server zum selben Ergebnis.
- Löschen ist ein Tombstone, kein Verschwinden, damit alte Pakete
  gelöschte Einträge nicht wiederbeleben.
- `visible` gibt nur lebende Einträge zurück.

Nächste Schritte: Pakete als QR-Code anzeigen, Sync für identity.js
und guestbook darüber laufen lassen.
