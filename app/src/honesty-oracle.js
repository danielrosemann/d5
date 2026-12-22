// L01: start a helper that grades one guess
// it takes a guess and what truly happened
// higher numbers mean the guess was closer
// the body below shows how the number is made
export function scorePrediction(prediction, outcome) {
// L02: keep the guessed chance inside safe edges
// this stops zero and one from breaking the math
// read the chance value from the given guess
// save it in a short name for use just below
  const p = Math.min(0.99, Math.max(0.01, prediction.probability));
// L03: turn what happened into a plain number
// yes becomes one and no becomes zero
// this makes the math below easy to do
// save it in a short name for use just below
  const o = outcome ? 1 : 0;
// L04: give back a grade near one for close guesses
// far guesses get a grade near zero
// round to three places after the point for tidiness
// the caller gets this number as the result
  return Math.round((1 - Math.pow(p - o, 2)) * 1000) / 1000;
// L05: end of the single guess grading helper
// this closes the block opened a few lines above
// nothing runs here it just marks the end
// later code will call this helper often
}
// L06: this blank line adds space for easy reading
// it sits between the first helper and the next one
// it does nothing when the file runs
// it helps tired eyes see where parts split

// L07: start a helper that groups many guesses
// it takes a list of guesses with known results
// it will sort them into small ranges by chance
// the body below shows how groups are built
export function calibration(predictions) {
// L08: make an empty holder for the groups
// groups will be added one by one by chance range
// it starts empty before the loop below
// by the end it will hold all ten ranges
  const buckets = {};
// L09: loop over each guess in the given list
// each pass will place one guess in a group
// this covers every guess passed in
// the next lines say how to place each one
  for (const pred of predictions) {
// L10: skip guesses that have no known result yet
// only scored guesses can teach us about aim
// move on to the next guess in this case
// this keeps unknown rows out of the groups
    if (pred.outcome === undefined) continue;
// L11: find which tenth range this guess falls into
// drop extra detail so near chances share a group
// read the chance value from the guess
// save that range for use just below
    const bucket = Math.floor(pred.probability * 10) / 10;
// L12: get or make the group for this range
// first guess in a range starts counts at zero
// keep said range plus total plus hit count
// later lines will grow these counts
    buckets[bucket] = buckets[bucket] || { said: bucket, total: 0, happened: 0 };
// L13: add one to the total for this group
// this counts how many guesses fell here
// it grows by one on each visit
// totals help find the true hit rate later
    buckets[bucket].total += 1;
// L14: if this guess came true add one to hits
// this counts how many in the group happened
// it stays the same when the guess missed
// hits help find the true hit rate later
    if (pred.outcome) buckets[bucket].happened += 1;
// L15: end of the loop over all guesses
// this closes the block opened just above
// nothing runs here it just marks the end
// next we turn groups into a clean list
  }
// L16: turn the groups holder into a plain list
// list form is easier to shape and sort
// this starts a chain that ends just below
// the next lines finish the shaping work
  return Object.values(buckets)
// L17: add a hit rate to each group in the list
// rate means hits split by total rounded neat
// keep all old fields and add the new rate
// each group now shows aim versus truth
    .map((b) => ({ ...b, actual: Math.round((b.happened / b.total) * 100) / 100 }))
// L18: sort groups so low ranges come first
// low means small said chance at the top
// this makes the list easy to read in order
// give that ordered list back to the caller
    .sort((a, b) => a.said - b.said);
// L19: end of the grouping helper
// this closes the block opened a few lines above
// nothing runs here it just marks the end
// later code can call this helper as needed
}
// L20: this blank line adds space for easy reading
// it sits between the grouping helper and the last one
// it does nothing when the file runs
// it helps tired eyes see the next part start

// L21: start a helper that picks a short message
// it takes a list of guesses with known results
// it will grade them then choose words to show
// the body below shows how the choice is made
export function verdict(predictions) {
// L22: keep only guesses that have a known result
// drop rows that are still waiting for truth
// this clean list drives all steps below
// an empty clean list needs special care next
  const done = predictions.filter((p) => p.outcome !== undefined);
// L23: if no guess is scored yet give a plain note
// this note is written in another language
// it tells the reader there is nothing to judge
// stop early here and show that note
  if (!done.length) return "Noch keine aufgeloesten Vorhersagen.";
// L24: grade each scored guess then find the mean
// mean means add all grades then split by count
// reuse the first helper in this file for grades
// save that mean for the checks just below
  const avg = done.reduce((s, p) => s + scorePrediction(p, p.outcome), 0) / done.length;
// L25: if the mean is very high show top praise
// very high here means near perfect aim
// the shown words are in another language
// stop here when this best case fits
  if (avg >= 0.9) return "Orakel-Level: deine Einschaetzungen sitzen.";
// L26: if the mean is fairly high show kind praise
// this is below top praise but still good
// the shown words are in another language
// stop here when this good case fits
  if (avg >= 0.75) return "Gut kalibriert, kleine Uebertreibungen.";
// L27: if the mean is middling show a plain note
// this means aim is near chance level
// the shown words are in another language
// stop here when this middle case fits
  if (avg >= 0.5) return "Muenzwurf mit Selbstbewusstsein.";
// L28: if none of the cases above fit show last note
// this is for low means and weak aim
// the shown words are in another language
// give that note back to the caller
  return "Das Orakel sagt: du luegst dich selbst an.";
// L29: end of the message picking helper
// this closes the block opened a few lines above
// nothing runs here it just marks the end
// the file has no more code after this
}
