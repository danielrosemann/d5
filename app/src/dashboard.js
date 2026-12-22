// L01: brings in a read helper from another file
// used later to get the list of past notes
// keeps read logic in one shared place
// avoids repeat of the same read work
import { inbox } from "./inbox.js";
// L02: empty line to give the eyes a rest
// splits the top bring in from the main work
// makes the two parts easy to scan
// nothing runs here it is only spacing

// L03: starts the main view helper for past notes
// takes in a count to bound the list size
// ten is used when no count is passed
// shared with other files through export
export function whatHappened({ limit = 10 } = {}) {
// L04: reads all past notes into a local hold
// calls the shared read helper with no args
// result holds total and list and unread
// later lines shape this hold for view
  const box = inbox();
// L05: checks if no past notes exist yet
// true path builds an empty calm view
// keeps new users from seeing a blank
// false path is handled just below
  if (!box.total) {
// L06: starts to give back the empty view
// used when no past notes exist yet
// builds a calm view with clear words
// lists headline and hint and empty list
    return {
// L07: sets the top line for the empty view
// says in plain words that nothing happened
// gives a calm first read for new users
// this line shows when the list is empty
      headline: "Noch nichts passiert.",
// L08: sets the unread count to zero
// shows no new notes wait to be seen
// keeps the count true for empty view
// simple value for a simple case
      unread: 0,
// L09: sets the shown list to empty
// no past notes exist so none are shown
// keeps the shape same as full view
// helps later code loop with no work
      items: [],
// L10: sets a small hint for the empty view
// tells what will show up here later
// gives hope that news will come soon
// this line guides a first time reader
      hint: "Sobald Segmente Ereignisse teilen, erzaehlt das Dashboard hier, was war.",
// L11: closes the empty view give back
// ends the no news path here
// next lines deal with the full case
// keeps both paths neat and apart
    };
// L12: closes the no news check from above
// marks the end of that short path
// flow now moves to the full view
// only runs when notes do exist
  }
// L13: starts to give back the full view
// used when past notes do exist
// builds a view with headline and list
// shape matches the empty view shape
  return {
// L14: picks the top line from unread count
// when unread is high a new line is made
// else a calm all read line is made
// choice is finished in next two lines
    headline: box.unread
// L15: top line for the case with new notes
// says how many fresh notes wait to be seen
// uses the unread count in the words
// shown when new notes do exist
      ? `${box.unread} neue Ereignisse seit deinem letzten Blick.`
// L16: top line for the case with no new notes
// says all is read and shows last past
// used when nothing fresh waits to be seen
// calm words for a clean slate
      : "Alles gelesen. Das war zuletzt:",
// L17: passes the unread count to the view
// lets the front show the true number
// keeps the count true for full view
// simple pass through of the value
    unread: box.unread,
// L18: cuts the shown list to the asked size
// keeps only the newest notes for view
// drops the rest past the count bound
// stops a long list from flooding the view
    items: box.items.slice(0, limit),
// L19: closes the full view give back
// ends the full path work here
// next line closes the whole helper
// keeps the end neat and clear
  };
// L20: closes the main helper from above
// marks the end of this file part
// nothing more follows in this file
// keeps the file end neat and clear
}
