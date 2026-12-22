# Verdrahtung (Shared State Abschluss)

`app/src/wiring.js`: Economy und Amtshund emittieren in den Event-Kern,
Notifications starten, Dashboard liefert "was ist passiert".
Shell ruft `startSharedState(toast)` einmal beim Start und rendert
`whatHappened()` oben, Segment-Grid darunter.
