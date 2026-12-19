export function findDarkMatter(items, now) {
  const today = new Date(now);
  return items
    .map((item) => {
      const ageDays = Math.round((today - new Date(item.lastTouched)) / 86400000);
      const score = ageDays * (item.sizeKb || 1) * (item.importance || 1);
      return { ...item, ageDays, score };
    })
    .filter((item) => item.ageDays >= 90)
    .sort((a, b) => b.score - a.score);
}

export function summarizeDarkMatter(items, now) {
  const dark = findDarkMatter(items, now);
  return {
    count: dark.length,
    totalKb: dark.reduce((sum, i) => sum + (i.sizeKb || 0), 0),
    oldest: dark.length ? dark.reduce((a, b) => (a.ageDays > b.ageDays ? a : b)) : null,
    top: dark.slice(0, 5),
  };
}
