# Self-Hosting d5lang (Swarm-Kern)

Ziel: d5lang beschreibt und prüft sich selbst, statt nur von C/JS
interpretiert zu werden.

Stand:

- C-Compiler: `app/d5lang/d5lang.c` (713 Zeilen)
- Browser-Interpreter: `app/src/d5lang.js` (B4)
- Neu: `app/d5lang/examples/selfhost.d5` – ein d5lang-Programm, das
  Sprache, Version und Keyword-Zähler selbst ausgibt. Läuft im
  Browser-Interpreter und ist der erste Selbstbeschreibungs-Schritt.

Nächste Schritte:

1. Keyword-Liste als `.d5`-Daten pflegen und daraus Doku erzeugen.
2. Spec-Checks als `.d5`-Programm: jede Keyword-Zeile der Spec einmal
   ausführen, Ausgabe vergleichen.
3. Langfristig: Interpreter-Logik in d5lang nachbauen, sobald
   String-Operationen und Listen in der Spec landen.
