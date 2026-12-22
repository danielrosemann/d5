// L01: this line starts a block note about one shared profile
// it says one local profile is used in many places
// it stays at the top to set plain context
// it opens the note but does not close it yet
/* Shared identity (Phase 5, step 1): one local profile used by profile,
// L02: this line keeps going with the block note
// it names two more spots that use the same profile
// it says they do not use apart demo logins now
// it notes later sync will not change callers
   feed and guestbook instead of separate demo logins. Server-backed sync
// L03: this line ends the block note about the profile
// it says later store change keeps callers the same
// it closes the block note marks here
// it leads into the load line below
   replaces storeGet/storeSet later without changing callers. */
// L04: this line loads two helpers from the local store file
// it brings a read helper and a write helper
// they are used by the two functions below
// they keep all reads and writes in one place
import { storeGet, storeSet } from "./store.js";
// L05: this line starts a function that gives the profile back
// it takes no input when called
// it is shared with other files that need it
// the body of the function starts on the next line
export function getIdentity() {
// L06: this line reads the saved profile or makes a fresh one
// it uses a plain name plus handle plus color plus date
// null date means no profile was saved yet
// it sends that whole profile back to the caller
  return storeGet("identity", { name: "d5niel", handle: "@d5_iel", color: "#1d9bf0", createdAt: null });
// L07: this line closes the read function started above
// it ends the small block for giving the profile
// it keeps the shape clear for tired eyes
// nothing runs here it only marks the end
}
// L08: this line starts a function that saves a small change
// it takes one small patch as input
// it mixes the old profile with the new bits
// the real work happens in the lines below
export function setIdentity(patch) {
// L09: this line builds the next full profile to save
// it starts from the now saved profile
// it lays the new bits over the old bits
// it holds the result in a local name for now
  const next = { ...getIdentity(), ...patch };
// L10: this line fills in the first seen date when lost
// it checks if the date is still empty
// it uses the now time turned to plain text
// it leaves a good date alone when present
  if (!next.createdAt) next.createdAt = new Date().toISOString();
// L11: this line writes the next profile to the store
// it saves it under one fixed name
// it uses the write helper from above
// it does not send anything back yet
  storeSet("identity", next);
// L12: this line sends the saved profile back to the caller
// it lets the caller use the fresh result at once
// it ends the main work of the save function
// it keeps the shape the same as the read function
  return next;
// L13: this line closes the save function started above
// it ends the small block for saving the profile
// it marks the end of the file work
// nothing runs here it only marks the end
}
