export function daysUntil(expiry, today) {
  return Math.round((new Date(expiry) - new Date(today)) / 86400000);
}

export function futurePrice(item, today) {
  const left = daysUntil(item.expiry, today);
  if (left < 0) return 0;
  const shelf = Math.max(1, daysUntil(item.expiry, item.bought));
  const fraction = Math.min(1, left / shelf);
  return Math.round(item.priceEur * fraction * 100) / 100;
}

export function portfolio(items, today) {
  const rows = items.map((item) => ({
    name: item.name,
    expiry: item.expiry,
    daysLeft: daysUntil(item.expiry, today),
    valueEur: futurePrice(item, today),
    action: daysUntil(item.expiry, today) < 0 ? "entsorgen" :
      daysUntil(item.expiry, today) <= 3 ? "jetzt verbrauchen" :
      daysUntil(item.expiry, today) <= 14 ? "einplanen" : "halten",
  })).sort((a, b) => a.daysLeft - b.daysLeft);
  return { rows, totalEur: Math.round(rows.reduce((s, r) => s + r.valueEur, 0) * 100) / 100 };
}
