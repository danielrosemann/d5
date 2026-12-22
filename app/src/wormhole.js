// L01: this line starts a maker for a fresh copy
// it takes a short name tag for the copy
// the rest of the block builds the copy shape
// think of it as opening a new notebook
export function createReplica(id) {
// L02: this line builds the fresh copy object
// it sets a count clock at zero start
// it starts with an empty notes map inside
// think of it as a blank first page
  return { id, clock: 0, entries: {} };
// L03: this line ends the fresh copy maker
// it closes the block opened just above
// the new copy is now ready to use
// think of it as shutting the notebook cover
}
// L04: this blank line splits two small makers
// it sits between the copy maker and the next
// it helps the eye find each start fast
// think of it as a gap between boxes

// L05: this line starts a local write helper
// it takes a copy plus a name plus a value
// the steps below store the value safely
// think of it as opening the write page
export function setLocal(replica, key, value) {
// L06: this line moves the copy clock forward
// it adds one tick for this fresh write
// later writes will get higher tick counts
// think of it as stamping a higher number
  replica.clock += 1;
// L07: this line stores the value under its name
// it saves the tick count and copy tag too
// it marks the entry as live and not gone
// think of it as filing a fresh card
  replica.entries[key] = { value, clock: replica.clock, origin: replica.id, deleted: false };
// L08: this line gives the copy back out
// it lets callers chain more steps after
// the stored value stays inside the copy
// think of it as handing the notebook back
  return replica;
// L09: this line ends the local write helper
// it closes the write block opened above
// no more write steps follow past here
// think of it as closing the write page
}
// L10: this blank line splits write and clear
// it sits between the write block and next
// it keeps two helpers apart for reading
// think of it as a rest line on paper

// L11: this line starts a local clear helper
// it takes a copy plus a name to clear
// the steps below hide the value softly
// think of it as opening the clear page
export function deleteLocal(replica, key) {
// L12: this line moves the copy clock forward
// it adds one tick for this clear move
// later moves will get higher tick counts
// think of it as stamping a higher number
  replica.clock += 1;
// L13: this line hides the value under its name
// it saves the tick count and copy tag too
// it marks the entry as gone but kept
// think of it as filing a gone card
  replica.entries[key] = { value: null, clock: replica.clock, origin: replica.id, deleted: true };
// L14: this line gives the copy back out
// it lets callers chain more steps after
// the hidden mark stays inside the copy
// think of it as handing the notebook back
  return replica;
// L15: this line ends the local clear helper
// it closes the clear block opened above
// no more clear steps follow past here
// think of it as closing the clear page
}
// L16: this blank line splits clear and pack
// it sits between the clear block and next
// it keeps the pack helper apart for reading
// think of it as a rest line on paper

// L17: this line starts a pack for sending helper
// it takes one copy as its only input
// the step below turns it into plain text
// think of it as opening the mail envelope
export function exportPacket(replica) {
// L18: this line turns the copy into plain text
// it packs the tag clock and notes together
// the text can travel to another copy safely
// think of it as sealing a letter to send
  return JSON.stringify({ from: replica.id, clock: replica.clock, entries: replica.entries });
// L19: this line ends the pack for sending helper
// it closes the pack block opened above
// the packed text is now ready to send
// think of it as sealing the envelope shut
}
// L20: this blank line splits pack and unpack
// it sits between the send block and next
// it keeps the two travel helpers apart
// think of it as a gap between letters

// L21: this line starts an unpack from text helper
// it takes a copy plus travel text to merge
// the steps below mix the travel notes in
// think of it as opening a sent letter
export function importPacket(replica, packetJson) {
// L22: this line turns travel text back to notes
// it rebuilds the sent pack for reading
// later lines will compare each entry inside
// think of it as unfolding the letter paper
  const packet = JSON.parse(packetJson);
// L23: this line starts a small change counter
// it begins at zero before any merge work
// it will grow with each kept new note
// think of it as a tally mark pad
  let changed = 0;
// L24: this line loops over each sent note
// it looks at one travel entry at a time
// it pulls the name and notes for compare
// think of it as checking each letter line
  for (const [key, incoming] of Object.entries(packet.entries)) {
// L25: this line finds the same name at home
// it grabs what the local copy now holds
// empty means no home note yet exists
// think of it as pulling the home card
    const local = replica.entries[key];
// L26: this line starts the newer note test
// it checks travel tick against home tick
// higher travel tick means travel wins
// think of it as asking which stamp is newer
    const wins = !local || incoming.clock > local.clock ||
// L27: this line breaks ties by copy tag
// equal ticks use the larger tag to pick
// this keeps all copies picking the same
// think of it as a coin toss with rules
      (incoming.clock === local.clock && incoming.origin > local.origin);
// L28: this line acts only when travel wins
// it guards the store step right below
// losing notes skip the store step here
// think of it as a gate for better notes
    if (wins) {
// L29: this line keeps the winning travel note
// it writes it over the old home note
// the home copy now holds the newer facts
// think of it as swapping in the fresh card
      replica.entries[key] = incoming;
// L30: this line adds one to the tally
// it counts each kept travel note
// the final count shows merge size
// think of it as one more mark on the pad
      changed += 1;
// L31: this line ends the travel wins guard
// it closes the small if block above
// the loop moves to the next travel note
// think of it as shutting the small gate
    }
// L32: this line ends the loop over notes
// it closes the repeat started above
// all travel notes have now been checked
// think of it as finishing the letter read
  }
// L33: this line lifts the home clock high
// it keeps the larger of home and travel
// future writes will top both old counts
// think of it as syncing two watch times
  replica.clock = Math.max(replica.clock, packet.clock);
// L34: this line gives back the change count
// it tells how many notes were kept
// zero means nothing new arrived here
// think of it as reporting the tally total
  return changed;
// L35: this line ends the unpack helper
// it closes the merge block opened above
// the home copy now holds merged notes
// think of it as filing the letter away
}
// L36: this blank line splits merge and view
// it sits between the merge block and next
// it keeps the view helper apart for reading
// think of it as a gap before the last part

// L37: this line starts a live notes viewer
// it takes one copy as its only input
// the steps below drop the gone notes
// think of it as opening a clean list page
export function visible(replica) {
// L38: this line makes an empty result holder
// it will collect only live notes below
// it starts empty before the loop runs
// think of it as a blank tray for cards
  const out = {};
// L39: this line loops over each home note
// it looks at one stored entry at a time
// it pulls the name and saved notes apart
// think of it as flipping through the cards
  for (const [key, entry] of Object.entries(replica.entries)) {
// L40: this line keeps only live notes
// gone notes are skipped and left out
// live values move to the result holder
// think of it as saving the good cards only
    if (!entry.deleted) out[key] = entry.value;
// L41: this line ends the loop over notes
// it closes the repeat started above
// the result holder now has live notes
// think of it as closing the card deck
  }
// L42: this line gives back the clean result
// it holds only live names and values
// callers can show this list at once
// think of it as handing over the tray
  return out;
// L43: this line ends the live notes viewer
// it closes the last block in the file
// no more helpers follow past here
// think of it as closing the book back cover
}
