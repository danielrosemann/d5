// L01: fixed store name saved once for reuse below
// holds one short text value for the browser store
// other lines read this same value when saving
// plain text label to find saved items later
const KEY = "d5-events";
// L02: largest count of saved items to retain
// keeps the saved list from growing too large
// used later when trimming old saved items
// simple number limit shared by later lines
const MAX = 1000;
// L03: holder for live update functions in memory
// starts empty and grows as pages subscribe
// each held item can be called with new items
// shared group used by later send and join lines
const listeners = new Set();
// L04: blank line adds visual space in the file
// separates the top shared values from next part
// makes the file easier to scan by eye
// carries no code and changes nothing

// L05: start of a small block that reads saved items
// names the read step for use by later lines
// no inputs are needed for this read step
// opening line of the read block follows here
function load() {
// L06: begin a safe attempt that may fail quietly
// protects the read from bad stored text
// if the read fails we use a backup below
// plain guard around the next read line
  try {
// L07: read saved text from the browser store
// parse the text into a list or use empty list
// fall back to empty when nothing was saved
// return the found list to the caller above
    return JSON.parse(localStorage.getItem(KEY)) || [];
// L08: backup path when the safe attempt fails
// runs only if the read line had trouble
// keeps the app from stopping on bad text
// leads into a safe empty return next
  } catch {
// L09: give back an empty list as safe result
// used when stored text was missing or broken
// lets later lines work with a plain list
// simple fallback with no saved items
    return [];
// L10: end of the backup path for bad reads
// closes the safe attempt started above
// marks the end of error handling here
// return to normal flow after this line
  }
// L11: end of the small read block above
// closes the named read step
// later lines can now call this read step
// normal close of a short block
}
// L12: blank line adds visual space in the file
// separates the read step from the save step
// helps the eye find each small block
// carries no code and changes nothing

// L13: start of a small block that writes items
// takes a list of items to be stored
// names the write step for use by later lines
// opening line of the write block follows here
function save(events) {
// L14: begin a safe attempt that may fail quietly
// protects the write from store trouble
// if the write fails we simply skip below
// plain guard around the next write line
  try {
// L15: turn the list into text and store it
// keep only the newest items up to the limit
// use the shared store name and number above
// write the trimmed text to the browser store
    localStorage.setItem(KEY, JSON.stringify(events.slice(-MAX)));
// L16: backup path when the safe write fails
// runs only if the store write had trouble
// does nothing and lets the app continue
// quiet end to the safe write attempt
  } catch {}
// L17: end of the small write block above
// closes the named write step
// later lines can now call this write step
// normal close of a short block
}
// L18: blank line adds visual space in the file
// separates the write step from public actions
// helps the eye find the next export block
// carries no code and changes nothing

// L19: start of a public step to add one item
// takes a kind and an origin plus extra data
// extra data starts empty when not given
// opening line of the add block follows here
export function emit(type, source, payload = {}) {
// L20: begin building one new record in memory
// holds the new item while fields are added
// uses a fresh plain record for this call
// opening line of the record follows here
  const event = {
// L21: make a unique stamp for this new item
// mixes current time with a short random part
// helps tell apart items made in one moment
// first field inside the new record
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
// L22: copy the given kind into the new record
// keeps the kind with the saved item
// lets later filters find it by kind
// simple field carried from the input
    type,
// L23: copy the given origin into the new record
// keeps the origin with the saved item
// lets later filters find it by origin
// simple field carried from the input
    source,
// L24: copy the given extra data into the record
// keeps extra detail with the saved item
// may be empty when nothing extra was given
// simple field carried from the input
    payload,
// L25: store the current time with the record
// marks when this item was made
// used to order items later if needed
// simple time stamp field in the record
    ts: Date.now(),
// L26: mark the new item as not yet seen
// starts unseen so counts can include it
// later steps can flip this to seen
// simple true or false field in the record
    read: false,
// L27: end of the new record built above
// closes the plain record for this call
// the built record is now ready to save
// normal close of the record block
  };
// L28: read the current saved list from the store
// uses the small read step defined above
// holds the list in memory for this call
// fresh copy to which we will add one
  const events = load();
// L29: add the new record to the end of the list
// grows the in memory list by one item
// keeps older items before the new one
// simple add to the loaded list
  events.push(event);
// L30: write the longer list back to the store
// uses the small write step defined above
// trims to the limit while writing
// keeps stored data fresh with the new item
  save(events);
// L31: tell each live update function at once
// walks through all joined update functions
// gives each one the same new record
// lets open views react right away
  for (const fn of listeners) fn(event);
// L32: give the new record back to the caller
// lets the caller use the made item at once
// includes the stamp and seen flag above
// simple return of the added item
  return event;
// L33: end of the public add block above
// closes the named add step
// later lines follow after this close
// normal close of a short block
}
// L34: blank line adds visual space in the file
// separates the add step from the list step
// helps the eye find each public action
// carries no code and changes nothing

// L35: start of a public step to read saved items
// accepts narrow filters that are all optional
// filters are empty by default for full list
// opening line of the list block follows here
export function list({ source, type, unreadOnly } = {}) {
// L36: begin a chain that reads then narrows down
// pulls the full saved list from the store
// next lines will trim this full list
// start of a short chain of steps
  return load()
// L37: keep only items from the wanted origin
// skip this trim when no origin was given
// compare each item origin with the filter
// first narrowing step in the chain
    .filter((e) => !source || e.source === source)
// L38: keep only items of the wanted kind
// skip this trim when no kind was given
// compare each item kind with the filter
// second narrowing step in the chain
    .filter((e) => !type || e.type === type)
// L39: keep only unseen items when asked
// skip this trim when all items are wanted
// check the seen flag on each item
// third narrowing step in the chain
    .filter((e) => !unreadOnly || !e.read)
// L40: flip the order so newest comes first
// makes recent items easy to show on top
// ends the chain with a fresh order
// simple reorder of the trimmed list
    .reverse();
// L41: end of the public list block above
// closes the named list step
// the trimmed list is now returned
// normal close of a short block
}
// L42: blank line adds visual space in the file
// separates the list step from the read flag step
// helps the eye find each public action
// carries no code and changes nothing

// L43: start of a step to flag one item as seen
// takes the stamp of the item to update
// works on one item matched by stamp
// opening line of the one flag block follows here
export function markRead(id) {
// L44: read the current saved list from the store
// uses the small read step defined above
// holds the list in memory for this call
// fresh copy in which we will flag one
  const events = load();
// L45: search the list for the wanted stamp
// compare each item stamp with the given one
// holds the found item or stays empty
// simple search by stamp in the list
  const event = events.find((e) => e.id === id);
// L46: flag the found item as seen when present
// does nothing when no item was found
// flips the seen flag to seen state
// safe single line update of the record
  if (event) event.read = true;
// L47: write the updated list back to the store
// uses the small write step defined above
// keeps the seen flag change saved
// simple write of the changed list
  save(events);
// L48: end of the one flag block above
// closes the named one flag step
// later lines follow after this close
// normal close of a short block
}
// L49: blank line adds visual space in the file
// separates one flag step from all flag step
// helps the eye find each public action
// carries no code and changes nothing

// L50: start of a step to flag every item as seen
// needs no inputs to run this step
// will touch all saved items at once
// opening line of the all flag block follows here
export function markAllRead() {
// L51: read the current saved list from the store
// uses the small read step defined above
// holds the list in memory for this call
// fresh copy in which we will flag all
  const events = load();
// L52: walk the list and flag each item as seen
// touches every item in the loaded list
// flips each seen flag to seen state
// simple loop over all saved items
  for (const e of events) e.read = true;
// L53: write the updated list back to the store
// uses the small write step defined above
// keeps all the seen flag changes saved
// simple write of the changed list
  save(events);
// L54: end of the all flag block above
// closes the named all flag step
// later lines follow after this close
// normal close of a short block
}
// L55: blank line adds visual space in the file
// separates all flag step from count step
// helps the eye find each public action
// carries no code and changes nothing

// L56: start of a step to count unseen items
// needs no inputs to run this step
// returns a simple number to the caller
// opening line of the count block follows here
export function unreadCount() {
// L57: read all items and keep only unseen ones
// uses the small read step then trims the list
// count how many unseen items remain
// give that number back to the caller
  return load().filter((e) => !e.read).length;
// L58: end of the count block above
// closes the named count step
// the count is now returned
// normal close of a short block
}
// L59: blank line adds visual space in the file
// separates the count step from join step
// helps the eye find the last public action
// carries no code and changes nothing

// L60: start of a step to join live updates
// takes one update function to hold
// keeps it for future new items
// opening line of the join block follows here
export function subscribe(fn) {
// L61: store the given function in the holder
// adds one more watcher to the group
// future new items will reach this watcher
// simple add to the in memory group
  listeners.add(fn);
// L62: give back a small leave step to the caller
// calling it removes the watcher added above
// lets views stop updates when they close
// simple cleanup tied to this join
  return () => listeners.delete(fn);
// L63: end of the join block above
// closes the named join step
// last line of the file ends here
// normal close of a short block
}
