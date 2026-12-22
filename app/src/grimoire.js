// L01: this line starts a block note about kept old bugs
// it says old dead bits are kept as fun finds
// it stays at the top to set plain context
// it opens the note but does not close it yet
/* Dead ops grimoire (vision.md B3.8): preserved port bugs as collectible
// L02: this line ends the block note about kept old bugs
// it tells which old dead bits are kept
// it notes a gap where no result fits
// it closes the block note marks here
   spells. Calculator ops 22/23 were dead code, BMI has the 24.9-25 gap. */
// L03: this line loads two helpers from the local store file
// it brings a read helper and a write helper
// they track which finds were already picked up
// they keep all reads and writes in one place
import { storeGet, storeSet } from "./store.js";
// L04: this line starts a shared list of fun finds
// it gives the list a short name for other files
// it opens the list that the next lines fill
// each entry in the list is one old dead bit
export const SPELLS = [
// L05: this line adds the first fun find to the list
// it tells where the dead bit once lived
// it holds a short hint about what never ran
// it ends with a mark that more lines follow
  { id: "op22", name: "Dead Op 22", where: "calculator", hint: "An operation that never ran." },
// L06: this line adds the second fun find to the list
// it is much like the first line above it
// it holds a short hint about staying still
// it ends with a mark that more lines follow
  { id: "op23", name: "Dead Op 23", where: "calculator", hint: "Its sibling, also silent." },
// L07: this line adds the third fun find to the list
// it covers a gap where no result fits
// it holds a short hint about being in between
// it is the last entry so no more follow mark
  { id: "bmi-gap", name: "The 24.9-25 Gap", where: "bmi", hint: "A weight that is neither." },
// L08: this line closes the shared list started above
// it marks the end of the three entries
// it keeps the shape clear for tired eyes
// nothing runs here it only marks the end
];
// L09: this line starts a function that keeps a find
// it takes one plain id as input
// it is shared with other files that need it
// the body of the function starts on the next line
export function collect(id) {
// L10: this line reads the saved finds or starts fresh
// it uses the read helper from above
// fresh means an empty list with zero finds
// it holds the result in a local name for now
  const got = storeGet("grimoire", []);
// L11: this line adds the new find only when new
// it checks if the id is already in the saved finds
// it adds it and writes the list back when lost
// it skips the write when it is already there
  if (!got.includes(id)) { got.push(id); storeSet("grimoire", got); }
// L12: this line sends the full finds list back to the caller
// it lets the caller use the fresh result at once
// it ends the main work of the keep function
// it keeps the shape the same as other reads
  return got;
// L13: this line closes the keep function started above
// it ends the small block for keeping a find
// it keeps the shape clear for tired eyes
// nothing runs here it only marks the end
}
// L14: this line gives back all saved finds at once
// it uses the read helper with an empty start
// it takes no input when called
// it is a one line short cut for tired eyes
export function collected() { return storeGet("grimoire", []); }
