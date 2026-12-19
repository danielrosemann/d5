const TEMPLATES = {
  widerspruch: {
    title: "Widerspruch gegen Bescheid",
    body: [
      "Sehr geehrte Damen und Herren,",
      "",
      "gegen Ihren Bescheid vom {datum} ({aktenzeichen}) lege ich hiermit fristgerecht Widerspruch ein.",
      "Begründung: {grund}",
      "",
      "Ich bitte um erneute Prüfung und um eine schriftliche Begründung Ihrer Entscheidung.",
      "Bis zur Entscheidung bitte ich, die Vollziehung auszusetzen.",
      "",
      "Mit freundlichen Grüßen",
      "{name}",
    ].join("\n"),
  },
  frist: {
    title: "Fristverlängerung beantragen",
    body: [
      "Sehr geehrte Damen und Herren,",
      "",
      "in der Sache {aktenzeichen} bitte ich um Verlängerung der Frist bis zum {datum}.",
      "Grund: {grund}",
      "",
      "Vielen Dank für Ihr Verständnis.",
      "",
      "Mit freundlichen Grüßen",
      "{name}",
    ].join("\n"),
  },
  support: {
    title: "Support-Eskalation",
    body: [
      "Hallo Support-Team,",
      "",
      "mein Anliegen ({aktenzeichen}) ist seit dem {datum} offen und wurde bisher nicht gelöst.",
      "Problem: {grund}",
      "",
      "Bitte eskalieren Sie den Fall an einen Teamleiter und nennen Sie mir eine verbindliche Frist zur Lösung.",
      "",
      "Mit freundlichen Grüßen",
      "{name}",
    ].join("\n"),
  },
  akteneinsicht: {
    title: "Akteneinsicht / Auskunft",
    body: [
      "Sehr geehrte Damen und Herren,",
      "",
      "in der Sache {aktenzeichen} bitte ich um Auskunft über den aktuellen Stand und die zugrunde liegenden Unterlagen.",
      "Anlass: {grund}",
      "",
      "Ich bitte um Antwort bis zum {datum}.",
      "",
      "Mit freundlichen Grüßen",
      "{name}",
    ].join("\n"),
  },
};

export function amtshundTemplates() {
  return Object.entries(TEMPLATES).map(([id, t]) => ({ id, title: t.title }));
}

export function draftLetter(templateId, fields) {
  const template = TEMPLATES[templateId];
  if (!template) throw new Error("Unbekannte Vorlage: " + templateId);
  const safe = {
    name: fields.name || "[Name]",
    datum: fields.datum || "[Datum]",
    aktenzeichen: fields.aktenzeichen || "[Aktenzeichen]",
    grund: fields.grund || "[Grund eintragen]",
  };
  return template.body.replace(/\{(\w+)\}/g, (_, key) => safe[key] || "[" + key + "]");
}

export function followUpPlan(sentDate) {
  const base = new Date(sentDate);
  return [7, 14, 30].map((days) => {
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    return { afterDays: days, date: d.toISOString().slice(0, 10), action: days === 30 ? "Eskalation an Teamleiter" : "Sachstand erfragen" };
  });
}
