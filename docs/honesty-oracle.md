# Honesty Oracle (Swarm-Kern)

Ehrlichkeit messen statt behaupten: `app/src/honesty-oracle.js`.

- Vorhersage mit Wahrscheinlichkeit festhalten, später Ausgang eintragen.
- `scorePrediction` ist der Brier-Score umgedreht: 1 = perfekt ehrlich.
- `calibration` zeigt pro Wahrscheinlichkeits-Bucket, wie oft es
  wirklich passiert ist. 80 % gesagt, 40 % passiert = Selbstbetrug sichtbar.
- `verdict` gibt das Urteil in einem Satz.

Für Schätzungen wie "CI ist bestimmt grün", "dauert nur 10 Minuten",
"der Key kommt morgen".
