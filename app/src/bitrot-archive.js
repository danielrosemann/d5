export async function checksum(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function archiveEntry(name, content, now) {
  return { name, content, sha256: await checksum(content), archivedAt: now, copies: 1 };
}

export async function verify(entry) {
  const current = await checksum(entry.content);
  return { name: entry.name, intact: current === entry.sha256, expected: entry.sha256, actual: current };
}

export function healthReport(entries, now) {
  const stale = entries.filter((e) => (new Date(now) - new Date(e.archivedAt)) / 86400000 > 365);
  const single = entries.filter((e) => (e.copies || 1) < 2);
  return {
    total: entries.length,
    staleOverYear: stale.map((e) => e.name),
    singleCopy: single.map((e) => e.name),
    advice: single.length ? "3-2-1 Regel: 3 Kopien, 2 Medien, 1 offsite." : "Kopien ok, regelmaessig verifizieren.",
  };
}
