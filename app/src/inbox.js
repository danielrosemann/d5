// L01: this line brings in helpers from nearby event code
// it gets tools to list events and count unread ones
// it also gets tools to mark one or all as read
// next line is blank to rest the eyes
import { list, markAllRead, markRead, unreadCount } from "./events.js";
// L02: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the bring in step above
// it sets apart the main inbox helper below

// L03: this line starts the main inbox helper
// it takes an optional filter for one feed only
// the filter may be left empty to get all events
// next line loads the matching events in order
export function inbox({ source } = {}) {
// L04: this line loads the matching events in order
// it asks the list helper with the given filter
// the result is a plain list to shape below
// next line starts the small result pack to return
  const events = list({ source });
// L05: this line starts the small result pack to return
// the pack will hold counts plus a shaped list
// each part is built in the lines that follow
// next line adds the count of still unread items
  return {
// L06: this line adds the count of still unread items
// it calls the unread count helper with no filter
// the number tells how many need attention
// next line adds the count of all loaded events
    unread: unreadCount(),
// L07: this line adds the count of all loaded events
// it reads how long the loaded list is now
// the number tells the full size of the inbox
// next line starts the shaped list of single items
    total: events.length,
// L08: this line starts the shaped list of single items
// it walks over each loaded event one by one
// each event will be turned into a smaller plain item
// next line keeps the small id for each item
    items: events.map((e) => ({
// L09: this line keeps the small id for each item
// the id stays the same as in the loaded event
// it lets later steps find the same event again
// next line adds a short title for each item
      id: e.id,
// L10: this line adds a short title for each item
// it calls the title helper with the event
// the title is short text made for tired eyes
// next line keeps the feed name for each item
      title: titleFor(e),
// L11: this line keeps the feed name for each item
// the feed name stays the same as in the event
// it tells where this single item came from
// next line keeps the time mark for each item
      source: e.source,
// L12: this line keeps the time mark for each item
// the time mark stays the same as in the event
// it tells when this single item happened
// next line keeps the read state for each item
      ts: e.ts,
// L13: this line keeps the read state for each item
// the read state stays the same as in the event
// it tells if this single item was seen before
// next line ends the small plain item shape
      read: e.read,
// L14: this line ends the small plain item shape
// it also ends the walk over all events
// the full shaped list is now ready to use
// next line ends the small result pack
    })),
// L15: this line ends the small result pack
// it closes the pack with counts and items
// the pack is now ready to be sent back
// next line ends the whole inbox helper
  };
// L16: this line ends the whole inbox helper block
// it marks that no more steps are in this helper
// the result pack leaves from the line just above
// a blank gap follows to rest the eyes
}
// L17: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the inbox helper above
// it sets apart the title helper below

// L18: this line starts a helper that makes short titles
// it takes in one single event to describe
// the helper picks text based on the kind of event
// next line pulls out the small extra data safely
export function titleFor(event) {
// L19: this line pulls out the small extra data safely
// it falls back to an empty pack if none is there
// the short name keeps later lines easy to read
// next line starts the choice by kind of event
  const p = event.payload || {};
// L20: this line starts the choice by kind of event
// each kind below gets its own short title
// the kind comes from the event type field
// next line handles the first kind of event
  switch (event.type) {
// L21: this line handles the first kind of event
// it matches when value is gained from a feed
// the next line builds its short title text
// no other kind uses this same path
    case "coins_earned":
// L22: this line builds a short title with a plus sign
// it shows how much was gained if that number is there
// it also shows where the event came from
// next line handles the next kind of event
      return `+${p.amount ?? "?"} Coins (${event.source})`;
// L23: this line handles the next kind of event
// it matches when value is spent into a feed
// the next line builds its short title text
// no other kind uses this same path
    case "coins_spent":
// L24: this line builds a short title with a minus sign
// it shows how much was spent if that number is there
// it also shows where the event came from
// next line handles the next kind of event
      return `-${p.amount ?? "?"} Coins (${event.source})`;
// L25: this line handles the next kind of event
// it matches when a draft note was just made
// the next line builds its short title text
// no other kind uses this same path
    case "letter_drafted":
// L26: this line builds a short title for a new draft
// it shows what kind of draft was made if known
// it falls back to a plain word when kind is missing
// next line handles the next kind of event
      return `Brief entworfen: ${p.kind ?? "Brief"}`;
// L27: this line handles the next kind of event
// it matches when account details were just changed
// the next line builds its short title text
// no other kind uses this same path
    case "profile_updated":
// L28: this line returns a short fixed title text
// the text tells that details were just changed
// no extra numbers are needed for this kind
// next line handles the next kind of event
      return "Profil aktualisiert";
// L29: this line handles the next kind of event
// it matches when a new public note arrives
// the next line builds its short title text
// no other kind uses this same path
    case "guestbook_entry":
// L30: this line returns a short fixed title text
// the text tells that a new public note arrived
// no extra numbers are needed for this kind
// next line handles all other kinds of events
      return "Neuer Gaestebuch-Eintrag";
// L31: this line handles all other kinds of events
// it catches kinds with no special title above
// the next line builds a plain fallback title
// this keeps unknown kinds still readable
    default:
// L32: this line builds a plain fallback title
// it joins the feed name and the kind name
// the two parts are split by a plain colon mark
// next line ends the choice by kind
      return `${event.source}: ${event.type}`;
// L33: this line ends the choice by kind
// it closes all the kind paths above
// the picked title leaves from just above
// next line ends the whole title helper
  }
// L34: this line ends the whole title helper block
// it marks that no more steps are in this helper
// the short title leaves from the line just above
// a blank gap follows to rest the eyes
}
// L35: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the title helper above
// it sets apart the last share line below

// L36: this line shares two read helpers for other code
// one helper marks a single item as seen
// the other helper marks every item as seen
// this is the last line of the file
export { markAllRead, markRead };
