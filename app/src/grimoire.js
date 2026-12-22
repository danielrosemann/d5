/* Dead ops grimoire (vision.md B3.8): preserved port bugs as collectible
   spells. Calculator ops 22/23 were dead code, BMI has the 24.9-25 gap. */
import { storeGet, storeSet } from "./store.js";
export const SPELLS = [
  { id: "op22", name: "Dead Op 22", where: "calculator", hint: "An operation that never ran." },
  { id: "op23", name: "Dead Op 23", where: "calculator", hint: "Its sibling, also silent." },
  { id: "bmi-gap", name: "The 24.9-25 Gap", where: "bmi", hint: "A weight that is neither." },
];
export function collect(id) {
  const got = storeGet("grimoire", []);
  if (!got.includes(id)) { got.push(id); storeSet("grimoire", got); }
  return got;
}
export function collected() { return storeGet("grimoire", []); }
