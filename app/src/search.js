// L01: bring in a list helper from a nearby file
// get the tool that returns all saved entries
// this runs first so later code can use it
// it makes the rest of the file able to loop
import { list } from "./events.js";
// L02: bring in a title helper from a nearby file
// it turns an entry into text we can compare
// this also runs before any real work starts
// together with the line above it sets up tools
import { titleFor } from "./inbox.js";
// L03: this blank line adds space for easy reading
// it sits between the setup lines and the helper
// it does nothing when the file runs
// it helps tired eyes see where setup ends

// L04: start a small helper that gives a number grade
// it takes a typed word and some text to test
// higher numbers mean a closer match
// the body below fills in how the grade is made
function score(query, text) {
// L05: make a lower case copy of the typed word
// lower case lets us match without caring about caps
// short name used here runs through the helper
// this keeps later checks simple and uniform
  const q = query.toLowerCase();
// L06: make a lower case copy of the text to test
// this matches the step just above for fair compare
// short name used here runs through the helper
// now both sides use the same letter case
  const t = text.toLowerCase();
// L07: if both sides match fully give top points
// top points here mean one hundred
// this is the best possible grade
// exact matches should rank first
  if (t === q) return 100;
// L08: if the text starts with the typed word give high points
// high points here mean eighty
// this is for matches at the very start
// start matches rank just below exact matches
  if (t.startsWith(q)) return 80;
// L09: if the text holds the typed word inside give mid points
// mid points here mean sixty
// this is for matches found anywhere inside
// such matches rank below start matches
  if (t.includes(q)) return 60;
// L10: start a count for loose letter by letter checks
// count starts at zero before any letters are seen
// it tracks how far through the typed word we got
// later code moves it forward on each hit
  let qi = 0;
// L11: walk each letter of the text in order
// when a letter equals the next wanted letter move on
// this allows gaps but keeps order the same
// by the end we know how much was found in order
  for (const ch of t) if (ch === q[qi]) qi += 1;
// L12: if all wanted letters were found give low points
// low points here mean thirty
// if not all were found give zero
// this is the weakest pass or a full miss
  return qi === q.length ? 30 : 0;
// L13: end of the small grading helper
// this closes the block opened a few lines above
// nothing runs here it just marks the end
// later code will call this helper often
}
// L14: this blank line adds space for easy reading
// it sits between the grading helper and the main search
// it does nothing when the file runs
// it helps tired eyes see the next part start

// L15: start the main search that others can use
// it takes a typed word plus a list and a max count
// when no list is given it starts empty with a sane max
// the body below fills in how results are built
export function search(query, { catalog = [], limit = 20 } = {}) {
// L16: if the typed word is empty or only spaces stop early
// empty input means there is nothing to look for
// give back an empty list right away
// this avoids useless work on blank input
  if (!query.trim()) return [];
// L17: make an empty list to hold what we find
// matches will be added to it one by one
// it starts empty before the loops below
// by the end it will hold all good hits
  const results = [];
// L18: loop over each item in the given list
// each pass will grade one item
// this covers the first source of items
// the next lines say how to grade each one
  for (const item of catalog) {
// L19: grade one item by its name plus its group word
// join the two bits of text with a space between
// call the small grading helper for the number
// save that number for the check just below
    const s = score(query, `${item.name} ${item.category || ""}`);
// L20: if the grade is above zero keep this item
// add it to the results list with its grade
// keep its name and title and link back to it
// zero grades are left out at this step
    if (s) results.push({ kind: "segment", title: item.name, score: s, item });
// L21: end of the loop over the first list
// this closes the block opened just above
// nothing runs here it just marks the end
// next we look at a second source of items
  }
// L22: loop over each entry from the helper call
// each pass will grade one fresh entry
// this covers the second source of items
// the next lines say how to grade each one
  for (const event of list()) {
// L23: ask the title helper for text to compare
// turn the raw entry into plain words
// this text is what the grade will test
// save it for the grading line just below
    const title = titleFor(event);
// L24: grade one entry by its combined words
// join title plus source plus kind with spaces
// call the small grading helper for the number
// save that number for the check just below
    const s = score(query, `${title} ${event.source} ${event.type}`);
// L25: if the grade is above zero keep this entry
// add it to the results list with its grade
// keep its title and link back to it
// zero grades are left out at this step
    if (s) results.push({ kind: "event", title, score: s, item: event });
// L26: end of the loop over the second list
// this closes the block opened just above
// nothing runs here it just marks the end
// next we sort and trim what we found
  }
// L27: sort results so best grades come first
// best means highest number at the top
// then keep only up to the asked max count
// give that short sorted list back to the caller
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
// L28: end of the main search block
// this closes the block opened near the middle
// nothing runs here it just marks the end
// the file has no more code after this
}
