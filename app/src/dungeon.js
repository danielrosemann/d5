// L01: this line starts a block note about a play map
// it says old work parts are shown as rooms
// it stays at the top to set plain context
// it opens the note but does not close it yet
/* Repo archaeology dungeon (vision.md B2.5): the 140 segments as a map.
// L02: this line maps old work states to room states
// it links done work to cleared rooms
// it links open work to open rooms
// it links shut work to locked rooms
   Ported = cleared room, web candidate = open room, standalone = locked
// L03: this line ends the block note about the play map
// it says the saved list is the map itself
// it closes the block note marks here
// it leads into the first function below
   door. The save file is the catalog itself. */
// L04: this line starts a function for one room state
// it takes one work part as input
// it is shared with other files that need it
// the body of the function starts on the next line
export function roomState(segment) {
// L05: this line spots a done mark and reports cleared
// it looks at the start of the state text
// it sends back cleared when the mark fits
// it falls to the next check when not
  if (segment.status.startsWith("Ported")) return "cleared";
// L06: this line spots an open mark and reports open
// it looks at the start of the state text
// it sends back open when the mark fits
// it falls to the last line when not
  if (segment.status.startsWith("Web project")) return "open";
// L07: this line reports locked for all other cases
// it is the fall back when no mark fits
// it keeps shut work apart from done and open
// it ends the checks for one room state
  return "locked";
// L08: this line closes the one room function above
// it ends the small block for room state
// it keeps the shape clear for tired eyes
// nothing runs here it only marks the end
}
// L09: this line starts a function for whole map counts
// it takes the full list of work parts as input
// it is shared with other files that need it
// the body of the function starts on the next line
export function dungeonProgress(catalog) {
// L10: this line makes fresh zero counts for each room state
// it tracks cleared plus open plus locked apart
// it holds the counts in a local name for now
// later lines will add one per work part
  const rooms = { cleared: 0, open: 0, locked: 0 };
// L11: this line walks each work part one by one
// it asks the one room function for each part
// it adds one to the fit count each time
// it leaves the full list itself alone
  for (const s of catalog) rooms[roomState(s)]++;
// L12: this line starts to send back the full counts
// it mixes the three room counts with a full total
// the total is the size of the full list
// the send ends on the next line below
  return { ...rooms, total: catalog.length,
// L13: this line adds a done share from zero to one hundred
// it rounds the cleared share to a whole number
// it gives zero when the full list is empty
// it closes the send started on the line above
    percent: catalog.length ? Math.round((rooms.cleared / catalog.length) * 100) : 0 };
// L14: this line closes the whole map function above
// it ends the small block for map counts
// it marks the end of the file work
// nothing runs here it only marks the end
}
