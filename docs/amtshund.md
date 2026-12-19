# Amtshund (B5 Swarm-Kern)

Appeals Letter Factory als Modul: `app/src/amtshund.js`.

- Vorlagen: Widerspruch, Fristverlängerung, Support-Eskalation, Akteneinsicht
- `draftLetter(id, fields)` füllt Name, Datum, Aktenzeichen, Grund.
  Fehlende Felder bleiben als `[Platzhalter]` sichtbar, nichts wird erfunden.
- `followUpPlan(sentDate)` gibt Nachfass-Termine nach 7/14/30 Tagen,
  am Tag 30 Eskalation an den Teamleiter.

Wichtig: Formulierungshilfe, keine Rechtsberatung. Daniel gibt jeden
Brief frei, bevor irgendwas rausgeht. Preisidee aus dem Konzept:
5 EUR pro Support-Fight, 19 EUR/Monat unlimited.
