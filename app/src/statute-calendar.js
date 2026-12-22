const RULES = [
  { id: "widerspruch", label: "Widerspruch gegen Bescheid", days: 30, note: "1 Monat ab Bekanntgabe, Rechtsbehelfsbelehrung pruefen" },
  { id: "klage", label: "Klage nach Widerspruchsbescheid", days: 30, note: "1 Monat ab Zustellung" },
  { id: "rechnung", label: "Rechnung / Forderung pruefen", days: 14, note: "Skonto- und Prueffristen beachten" },
  { id: "verjaehrung-regel", label: "Regelverjaehrung", days: 1095, note: "3 Jahre, Beginn regelmaessig Jahresende der Entstehung" },
  { id: "gewaehrleistung", label: "Gewaehrleistung Kauf", days: 730, note: "2 Jahre ab Uebergabe" },
  { id: "kuendigung", label: "Kuendigungsfrist (Beispiel 3 Monate)", days: 90, note: "Vertrag pruefen, oft zum Monatsende" },
];

export function statuteRules() {
  return RULES.map((r) => ({ ...r }));
}

export function deadline(ruleId, startDate) {
  const rule = RULES.find((r) => r.id === ruleId);
  if (!rule) throw new Error("Unbekannte Regel: " + ruleId);
  const d = new Date(startDate);
  d.setDate(d.getDate() + rule.days);
  return { rule: rule.id, label: rule.label, start: startDate, due: d.toISOString().slice(0, 10), days: rule.days, note: rule.note };
}

export function daysLeft(dueDate, today) {
  const ms = new Date(dueDate) - new Date(today);
  return Math.round(ms / 86400000);
}

export function urgency(dueDate, today) {
  const left = daysLeft(dueDate, today);
  if (left < 0) return "ueberfaellig";
  if (left <= 7) return "dringend";
  if (left <= 30) return "bald";
  return "entspannt";
}
