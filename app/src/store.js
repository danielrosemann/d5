// L01: tell what this file holds in plain words
// it holds small helpers for saved data in the browser
// this line itself does nothing when the file runs
// it helps tired eyes know what follows
/* Shared localStorage helpers (mirrors store in archive/app-static/apps.js etc.). */
// L02: start a helper that reads one saved value
// it takes a label plus a backup value to use
// when nothing is saved it will give back the backup
// the body below shows how the read is done
export function storeGet(key, fallback) {
// L03: try the risky read first and catch breaks
// saved data reads can fail in some browsers
// this opens a safe block for the next lines
// if anything breaks we jump to the catch below
  try {
// L04: look up the saved text under a marked label
// the mark adds a short prefix to avoid mixups
// read from the browser saved data area
// save what was found for the check just below
    const v = localStorage.getItem("d5:" + key);
// L05: give back saved text or the backup value
// when nothing was found use the backup
// when text was found turn it from text form
// the caller gets one of those two results
    return v == null ? fallback : JSON.parse(v);
// L06: handle any break from the try above
// this runs only when the read fails
// it gives a safe path when storage is blocked
// the next line says what to give back then
  } catch {
// L07: give back the backup value on failure
// this keeps the caller safe with a sane default
// no saved text is needed for this path
// it ends the safe path for failed reads
    return fallback;
// L08: end of the safe block for reading
// this closes the shape opened a few lines above
// nothing runs here it just marks the end
// next comes the end of this helper
  }
// L09: end of the read helper
// this closes the block opened near the top
// nothing runs here it just marks the end
// later code can call this helper as needed
}
// L10: start a helper that saves one value
// it takes a label plus the value to save
// it will write text form into browser saved data
// the body below shows how the write is done
export function storeSet(key, value) {
// L11: try the risky write first and catch breaks
// saved data writes can fail in some browsers
// this opens a safe block for the next line
// if anything breaks we jump to the catch below
  try {
// L12: write the value as text under a marked label
// the mark adds a short prefix to avoid mixups
// turn the value into plain text before saving
// the browser keeps it for later reads
    localStorage.setItem("d5:" + key, JSON.stringify(value));
// L13: handle any break from the try above
// this runs only when the write fails
// it gives a safe path when storage is blocked
// the next line says to stay quiet then
  } catch {
// L14: say in plain words that failures stay quiet
// a miss here does nothing loud or harmful
// this line itself does nothing when the file runs
// it helps tired eyes know silence is on purpose
    /* storage unavailable — silent like the original */
// L15: end of the safe block for writing
// this closes the shape opened a few lines above
// nothing runs here it just marks the end
// next comes the end of this helper
  }
// L16: end of the write helper
// this closes the block opened near the top
// nothing runs here it just marks the end
// later code can call this helper as needed
}
// L17: start a helper that moves one old saved value
// it takes an old raw label and a new label
// when the new spot is filled it does nothing
// the body below shows how the move is done
export function storeMigrateRawKey(fromRawKey, toKey) {
// L18: try the risky move first and catch breaks
// saved data moves can fail in some browsers
// this opens a safe block for the next lines
// if anything breaks we jump to the catch below
  try {
// L19: stop early if the new spot already has text
// this keeps existing saved data safe
// no move is needed when the target is filled
// give back nothing in this early case
    if (localStorage.getItem("d5:" + toKey) != null) return;
// L20: read the old raw saved text if any
// look in the browser saved data area
// save what was found for the check just below
// an empty find means stop on the next line
    const source = localStorage.getItem(fromRawKey);
// L21: stop early if the old spot holds nothing
// nothing to move means there is no work to do
// give back nothing in this early case
// this avoids writing empty text by mistake
    if (source == null) return;
// L22: copy the old text into the new marked spot
// the mark adds a short prefix to avoid mixups
// the old spot still holds text until next line
// this keeps a safe copy before any removal
    localStorage.setItem("d5:" + toKey, source);
// L23: remove the old raw text after the copy
// this leaves only the new marked copy behind
// clean up avoids two copies of the same data
// the move is now done and safe
    localStorage.removeItem(fromRawKey);
// L24: handle any break from the try above
// this runs only when the move fails
// bad moves stay quiet with no loud error
// the next line ends this helper
  } catch {}
// L25: end of the move helper
// this closes the block opened a few lines above
// nothing runs here it just marks the end
// later code can call this helper as needed
}
// L26: start a small helper that makes text safe to show
// it takes some text that may hold marks
// marks here mean signs used by pages
// the body below shows how cleaning is done
export function esc(s) {
// L27: look at each sign in the given text in turn
// match the few signs that need a safe swap
// this starts a chain that ends two lines below
// the next lines list the safe swaps to use
  return String(s).replace(/[&<>"']/g, (c) => ({
// L28: list what each risky sign becomes when safe
// and sign gets a safe word form for pages
// angle signs get safe word forms too
// quote signs get safe word forms too
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
// L29: pick the safe swap for the found sign
// this ends the swap list opened just above
// look up the match and use it as new text
// the chain ends on the next line
  })[c]);
// L30: end of the text safety helper
// this closes the block opened a few lines above
// nothing runs here it just marks the end
// the file has no more code after this
}
