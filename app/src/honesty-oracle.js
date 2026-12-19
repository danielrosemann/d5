export function scorePrediction(prediction, outcome) {
  const p = Math.min(0.99, Math.max(0.01, prediction.probability));
  const o = outcome ? 1 : 0;
  return Math.round((1 - Math.pow(p - o, 2)) * 1000) / 1000;
}

export function calibration(predictions) {
  const buckets = {};
  for (const pred of predictions) {
    if (pred.outcome === undefined) continue;
    const bucket = Math.floor(pred.probability * 10) / 10;
    buckets[bucket] = buckets[bucket] || { said: bucket, total: 0, happened: 0 };
    buckets[bucket].total += 1;
    if (pred.outcome) buckets[bucket].happened += 1;
  }
  return Object.values(buckets)
    .map((b) => ({ ...b, actual: Math.round((b.happened / b.total) * 100) / 100 }))
    .sort((a, b) => a.said - b.said);
}

export function verdict(predictions) {
  const done = predictions.filter((p) => p.outcome !== undefined);
  if (!done.length) return "Noch keine aufgeloesten Vorhersagen.";
  const avg = done.reduce((s, p) => s + scorePrediction(p, p.outcome), 0) / done.length;
  if (avg >= 0.9) return "Orakel-Level: deine Einschaetzungen sitzen.";
  if (avg >= 0.75) return "Gut kalibriert, kleine Uebertreibungen.";
  if (avg >= 0.5) return "Muenzwurf mit Selbstbewusstsein.";
  return "Das Orakel sagt: du luegst dich selbst an.";
}
