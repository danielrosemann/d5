export function premium({ valueEur, daysLeft, risk }) {
  const base = Math.max(1, valueEur * 0.02);
  const urgencyFactor = daysLeft <= 7 ? 2 : daysLeft <= 30 ? 1.5 : 1;
  const riskFactor = risk === "hoch" ? 2 : risk === "mittel" ? 1.5 : 1;
  return Math.round(base * urgencyFactor * riskFactor * 100) / 100;
}

export function createPolicy({ title, due, valueEur, risk, today }) {
  const daysLeft = Math.round((new Date(due) - new Date(today)) / 86400000);
  return {
    title,
    due,
    valueEur,
    risk: risk || "mittel",
    premiumEur: premium({ valueEur, daysLeft, risk: risk || "mittel" }),
    status: daysLeft < 0 ? "abgelaufen" : "aktiv",
    reminders: [30, 14, 7, 1].filter((d) => d < daysLeft),
  };
}

export function claim(policy, doneDate) {
  if (!doneDate) return { payoutEur: policy.valueEur, reason: "Frist verpasst, volle Auszahlung" };
  if (new Date(doneDate) <= new Date(policy.due)) return { payoutEur: 0, reason: "Frist gehalten, keine Auszahlung" };
  return { payoutEur: policy.valueEur, reason: "Zu spaet erledigt, volle Auszahlung" };
}
