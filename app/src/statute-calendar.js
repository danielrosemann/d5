// L01: this line starts a list of time rules
// it holds all deadline rules in one place
// later code reads from this list only
// new rules can be added here in future
const RULES = [
// L02: this line adds the first appeal rule
// it stores a name and a day count
// it also stores a short help note
// appeal means asking for a second check
  { id: "widerspruch", label: "Widerspruch gegen Bescheid", days: 30, note: "1 Monat ab Bekanntgabe, Rechtsbehelfsbelehrung pruefen" },
// L03: this line adds the court action rule
// it follows after a failed appeal step
// it stores a name and a day count
// it also stores a short help note
  { id: "klage", label: "Klage nach Widerspruchsbescheid", days: 30, note: "1 Monat ab Zustellung" },
// L04: this line adds the bill check rule
// it is for bills that need fast review
// it stores a name and a day count
// it also stores a short help note
  { id: "rechnung", label: "Rechnung / Forderung pruefen", days: 14, note: "Skonto- und Prueffristen beachten" },
// L05: this line adds the long expiry rule
// it covers a span of three years
// it stores a name and a day count
// it also stores a short help note
  { id: "verjaehrung-regel", label: "Regelverjaehrung", days: 1095, note: "3 Jahre, Beginn regelmaessig Jahresende der Entstehung" },
// L06: this line adds the shop warranty rule
// it covers a span of two years
// it stores a name and a day count
// it also stores a short help note
  { id: "gewaehrleistung", label: "Gewaehrleistung Kauf", days: 730, note: "2 Jahre ab Uebergabe" },
// L07: this line adds the contract end rule
// it uses a sample span of three months
// it stores a name and a day count
// it also stores a short help note
  { id: "kuendigung", label: "Kuendigungsfrist (Beispiel 3 Monate)", days: 90, note: "Vertrag pruefen, oft zum Monatsende" },
// L08: this line ends the list of time rules
// it closes the list opened above
// after this the list stays fixed
// no more rules follow in this list
];
// L09: this blank line splits two code parts
// it sits after the rule list above
// it sits before the first helper below
// it makes the file easy to scan

// L10: this line starts a helper that shares rules
// it takes no input at all
// it will give back a fresh copy
// callers use it to read the list
export function statuteRules() {
// L11: this line copies each rule for safe use
// it makes a new object per rule
// callers can change the copy freely
// the base list stays clean and safe
  return RULES.map((r) => ({ ...r }));
// L12: this line ends the share rules helper
// it closes the block opened above
// after this the helper is done
// control goes back to the caller
}
// L13: this blank line splits two helpers
// it sits after the share helper above
// it sits before the due date helper below
// it keeps related code grouped

// L14: this line starts the due date helper
// it takes a rule name and a start day
// it will find the rule by name
// it will then add days to the start
export function deadline(ruleId, startDate) {
// L15: this line looks up one rule by name
// it scans the rule list in order
// it stops at the first full match
// the found rule is kept for later use
  const rule = RULES.find((r) => r.id === ruleId);
// L16: this line fails when the name is unknown
// it guards against bad input early
// it throws a plain error with the name
// callers must pass a good rule name
  if (!rule) throw new Error("Unbekannte Regel: " + ruleId);
// L17: this line turns the start into a date
// it builds a real date object
// later math can use this object
// bad input gives a bad date here
  const d = new Date(startDate);
// L18: this line moves the date forward
// it adds the rule day count
// it handles month ends on its own
// the result is the due date
  d.setDate(d.getDate() + rule.days);
// L19: this line builds the answer object
// it packs rule name and start day
// it packs due day and day count
// it also packs label and help note
  return { rule: rule.id, label: rule.label, start: startDate, due: d.toISOString().slice(0, 10), days: rule.days, note: rule.note };
// L20: this line ends the due date helper
// it closes the block opened above
// after this the helper is done
// control goes back to the caller
}
// L21: this blank line splits two helpers
// it sits after the due date helper
// it sits before the day count helper
// it keeps the file easy to read

// L22: this line starts the day count helper
// it takes a due day and today
// it will compare the two dates
// the answer tells time left
export function daysLeft(dueDate, today) {
// L23: this line finds the gap in small units
// it turns both inputs into dates
// it takes one date away from the other
// the gap is kept for the next line
  const ms = new Date(dueDate) - new Date(today);
// L24: this line turns the gap into whole days
// it splits by the length of one day
// it rounds to the nearest full day
// past due gives a minus number
  return Math.round(ms / 86400000);
// L25: this line ends the day count helper
// it closes the block opened above
// after this the helper is done
// control goes back to the caller
}
// L26: this blank line splits two helpers
// it sits after the day count helper
// it sits before the rank helper below
// it keeps related code grouped

// L27: this line starts the rank helper
// it takes a due day and today
// it will first count the days left
// it then picks a simple rank word
export function urgency(dueDate, today) {
// L28: this line counts the days left
// it reuses the day count helper
// the count is kept in a local value
// later lines test this value
  const left = daysLeft(dueDate, today);
// L29: this line marks late dates as past due
// it runs when the count is below zero
// it gives back the lowest rank word
// no later check runs after this
  if (left < 0) return "ueberfaellig";
// L30: this line marks dates due very soon
// it runs when a week or less is left
// it gives back the urgent rank word
// no later check runs after this
  if (left <= 7) return "dringend";
// L31: this line marks dates due fairly soon
// it runs when a month or less is left
// it gives back the middle rank word
// no later check runs after this
  if (left <= 30) return "bald";
// L32: this line marks dates with much time
// it runs when no test above matched
// it gives back the calm rank word
// this is the last path in the helper
  return "entspannt";
// L33: this line ends the rank helper
// it closes the block opened above
// it also ends the whole file logic
// nothing follows after this line
}
