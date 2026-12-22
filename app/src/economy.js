// L01: opens a short note about money in the app
// tells that one coin count is used in many spots
// earn spots add to it and use spots take from it
// this note runs over the next two lines too
/* Cross-tool economy (vision.md B1.2): one currency earned and spent
// L02: middle line of the money note
// says points and wins all land in one place
// avoids many coin counts in many spots
// keeps the idea clear for tired eyes
   across all tools. Snake points, tycoon profit, quest rewards land here;
// L03: last line of the money note
// says use spots take from the same place
// notes the store is local for now
// closes the short note block
   shop upgrades and predictions spend here. Local store, VPS later. */
// L04: brings in get and set helpers for saved work
// used to read and write the coin count
// keeps save logic in one shared place
// avoids repeat of low level save work
import { storeGet, storeSet } from "./store.js";
// L05: starts a tiny read for the coin count
// returns zero when nothing was saved yet
// shared with other files through export
// gives one safe way to read the total
export function coins() { return storeGet("coins", 0); }
// L06: starts the add flow for new coins
// takes in an amount and where it came from
// shared with other files through export
// the end of the flow is closed later
export function earn(amount, source) {
// L07: works out the next total in a safe way
// drops any small part past the whole coin
// never lets a bad count pull the total down
// stores the result in a local value
  const next = coins() + Math.max(0, Math.floor(amount));
// L08: saves the new total to the saved store
// writes the local value under coins name
// so later reads will see the new total
// one write keeps all views the same
  storeSet("coins", next);
// L09: reads the small past list of money moves
// adds the new move to the front of the list
// stamps it with the present time for order
// keeps a short past for later review
  const log = storeGet("coinlog", []); log.unshift({ amount, source, at: Date.now() });
// L10: saves the past list back to the store
// keeps only the newest fifty moves
// drops old moves past that count
// stops the list from growing too long
  storeSet("coinlog", log.slice(0, 50));
// L11: gives back the new total to the caller
// ends the add flow with a clear value
// lets the caller show the new count
// no more work follows in this flow
  return next;
// L12: closes the add flow from above
// marks the end of that work block
// nothing else runs past this point
// next part starts after this line
}
// L13: starts the use flow that takes coins away
// takes in an amount and where it goes
// shared with other files through export
// the end of the flow is closed later
export function spend(amount, sink) {
// L14: checks if enough coins are saved to pay
// when short it stops and gives back no
// blocks the use when funds are too low
// keeps the total from going below zero
  if (coins() < amount) return false;
// L15: saves the new lower total to the store
// takes the used amount from the old total
// so later reads see the smaller count
// one write keeps all views the same
  storeSet("coins", coins() - amount);
// L16: reads the small past list of money moves
// adds the use move to the front of the list
// stamps it with the present time for order
// marks the amount as going out not in
  const log = storeGet("coinlog", []); log.unshift({ amount: -amount, source: sink, at: Date.now() });
// L17: saves the past list back to the store
// keeps only the newest fifty moves
// drops old moves past that count
// stops the list from growing too long
  storeSet("coinlog", log.slice(0, 50));
// L18: gives back yes to show the use passed
// ends the use flow with a clear value
// lets the caller move on with the sale
// no more work follows in this flow
  return true;
// L19: closes the use flow from above
// marks the end of that work block
// nothing else runs past this point
// this is the last line of the file
}
