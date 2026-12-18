/* Repo archaeology dungeon (vision.md B2.5): the 140 segments as a map.
   Ported = cleared room, web candidate = open room, standalone = locked
   door. The save file is the catalog itself. */
export function roomState(segment) {
  if (segment.status.startsWith("Ported")) return "cleared";
  if (segment.status.startsWith("Web project")) return "open";
  return "locked";
}
export function dungeonProgress(catalog) {
  const rooms = { cleared: 0, open: 0, locked: 0 };
  for (const s of catalog) rooms[roomState(s)]++;
  return { ...rooms, total: catalog.length,
    percent: catalog.length ? Math.round((rooms.cleared / catalog.length) * 100) : 0 };
}
