// L01: This line starts a function that makes a sum.
// It takes some text to check later on.
// It runs in async mode so it can wait.
// The steps are on the next few lines.
export async function checksum(text) {
// L02: This line turns text into bytes for hashing.
// It uses a built in text coder tool.
// The bytes are saved for the next line.
// This gets the data ready to digest.
  const data = new TextEncoder().encode(text);
// L03: This line makes a digest from the bytes.
// It waits for the built in digest tool.
// The result is a long byte mix for compare.
// It saves that mix for the next line.
  const hash = await crypto.subtle.digest("SHA-256", data);
// L04: This line turns the digest into plain text.
// It walks each byte and makes two plain digits.
// It joins all digits into one long string.
// The caller can store and compare this text.
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
// L05: This line ends the sum function block.
// It closes the digest steps cleanly.
// The text sum is now sent back.
// Next is a blank line for easy reading.
}
// L06: This blank line adds space for easy reading.
// It sits between two helpers in this file.
// It does not change how the code runs.
// It helps tired eyes see a new part start.

// L07: This line starts a function that stores an item.
// It takes a name and content and date value.
// It runs in async mode so it can wait.
// The build steps are on the next line.
export async function archiveEntry(name, content, now) {
// L08: This line returns a new stored entry.
// It keeps name and content and date as given.
// It adds a digest of the content for later checks.
// It starts the copy count at one.
  return { name, content, sha256: await checksum(content), archivedAt: now, copies: 1 };
// L09: This line ends the store function block.
// It closes the entry build steps cleanly.
// The new entry is now sent back.
// Next is a blank line for easy reading.
}
// L10: This blank line adds space for easy reading.
// It sits between two helpers in this file.
// It does not change how the code runs.
// It helps tired eyes see a new part start.

// L11: This line starts a function that checks an entry.
// It takes one stored entry to look at.
// It runs in async mode so it can wait.
// The check steps are on the next lines.
export async function verify(entry) {
// L12: This line makes a fresh digest of content.
// It calls the first function in this file.
// It waits for the digest to be ready.
// It saves the fresh mix for compare below.
  const current = await checksum(entry.content);
// L13: This line returns the check result for entry.
// It keeps the name for easy reading.
// It notes if fresh mix matches stored mix.
// It shows both mixes for easy debug.
  return { name: entry.name, intact: current === entry.sha256, expected: entry.sha256, actual: current };
// L14: This line ends the check function block.
// It closes the check steps cleanly.
// The result is now sent back to caller.
// Next is a blank line for easy reading.
}
// L15: This blank line adds space for easy reading.
// It sits before the last function in this file.
// It does not change how the code runs.
// It helps tired eyes see a new part start.

// L16: This line starts a function that reports health.
// It takes a list and today date value.
// It will flag old and single copy items.
// The details are on the next few lines.
export function healthReport(entries, now) {
// L17: This line finds entries older than one year.
// It compares now with the date saved earlier.
// It divides millis gap by one day millis.
// Old ones are saved in a stale list.
  const stale = entries.filter((e) => (new Date(now) - new Date(e.archivedAt)) / 86400000 > 365);
// L18: This line finds entries with only one copy.
// It looks at the copy count of each entry.
// Missing count counts as one copy here.
// These are saved in a single list.
  const single = entries.filter((e) => (e.copies || 1) < 2);
// L19: This line starts to return a health summary.
// The summary has counts and lists and advice.
// Each following line adds one part to it.
// Read below to see each part explained.
  return {
// L20: This line counts how many entries exist.
// It uses the length of the input list.
// Zero means the store is empty right now.
// The total is first part of the summary.
    total: entries.length,
// L21: This line lists names of very old entries.
// It takes only names from the stale list.
// This helps spot what needs fresh checks.
// Old names are easy to scan in one place.
    staleOverYear: stale.map((e) => e.name),
// L22: This line lists names of single copy entries.
// It takes only names from the single list.
// This helps spot what needs more copies.
// These names need extra care soon.
    singleCopy: single.map((e) => e.name),
// L23: This line picks advice text for the user.
// Single copies trigger a rule about more copies.
// Else it says copies look fine for now.
// The text reminds to check again later.
    advice: single.length ? "3-2-1 Regel: 3 Kopien, 2 Medien, 1 offsite." : "Kopien ok, regelmaessig verifizieren.",
// L24: This line ends the health return block.
// It closes the summary made above.
// After this the function is almost done.
// One more line closes the whole function.
  };
// L25: This line ends the last function block.
// It closes the health steps cleanly.
// This is the last line of this file.
// No more code follows after this point.
}
