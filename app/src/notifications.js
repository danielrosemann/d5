// L01: brings in a listen helper from another file
// tells about small events that happen elsewhere
// needed so later code can wait for news
// keeps this file short by reuse of shared work
import { subscribe } from "./events.js";
// L02: brings in a title helper from another file
// used later to make a nice short line
// keeps text rules in one shared place
// avoids repeat of the same title work
import { titleFor } from "./inbox.js";
// L03: empty line to give the eyes a rest
// splits the top bring in lines from below
// makes the two parts easy to scan
// nothing runs here it is only spacing

// L04: makes a small group of special event names
// only these names are allowed to pop up
// stored in a set for fast look up
// all caps name means it never changes
const IMPORTANT = new Set(["letter_drafted", "guestbook_entry", "deadline_missed"]);
// L05: empty line to split groups of ideas
// sits between the name group and the check
// helps tired eyes find the next part
// nothing runs here it is only spacing

// L06: starts a check that picks if a note shows
// takes in an event and the present time
// shared with other files through export
// default time is now when none is passed
export function shouldToast(event, now = new Date()) {
// L07: reads the hour part from the given time
// stores it in a small local value
// later lines use it to block late night
// keeps the hour logic in one spot
  const hour = now.getHours();
// L08: blocks late night and early morn hours
// from ten at night to seven in the morn
// returns no when the time is too late
// lets sleep hours stay calm and quiet
  if (hour >= 22 || hour < 7) return false;
// L09: checks if the event name is in the group
// true means it may show as a small note
// false means it stays silent for now
// ends the check with a clear answer
  return IMPORTANT.has(event.type);
// L10: closes the small check from above
// marks the end of that work block
// nothing else runs past this point
// next part starts after a gap
}
// L11: empty line to split two big parts
// sits between the check and the start
// gives room before the next export
// nothing runs here it is only spacing

// L12: starts the live note system for the app
// takes in a small call back to show notes
// shared with other files through export
// sets up one link to later events
export function startNotifications(onToast) {
// L13: links a new listener to all new events
// each fresh event will run this small work
// passes back a way to stop the link
// keeps the link work in one place
  return subscribe((event) => {
// L14: asks the check if this event may show
// when yes it calls the show back with title
// title comes from the shared title helper
// silent events simply do nothing here
    if (shouldToast(event)) onToast({ title: titleFor(event), event });
// L15: closes the listener set up above
// ends the small work for each event
// also ends the link call from before
// leaves a clean stop point
  });
// L16: closes the start work from above
// marks the end of this file part
// nothing more follows in this file
// keeps the file end neat and clear
}
