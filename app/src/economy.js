/* Cross-tool economy (vision.md B1.2): one currency earned and spent
   across all tools. Snake points, tycoon profit, quest rewards land here;
   shop upgrades and predictions spend here. Local store, VPS later. */
import { storeGet, storeSet } from "./store.js";
export function coins() { return storeGet("coins", 0); }
export function earn(amount, source) {
  const next = coins() + Math.max(0, Math.floor(amount));
  storeSet("coins", next);
  const log = storeGet("coinlog", []); log.unshift({ amount, source, at: Date.now() });
  storeSet("coinlog", log.slice(0, 50));
  return next;
}
export function spend(amount, sink) {
  if (coins() < amount) return false;
  storeSet("coins", coins() - amount);
  const log = storeGet("coinlog", []); log.unshift({ amount: -amount, source: sink, at: Date.now() });
  storeSet("coinlog", log.slice(0, 50));
  return true;
}
