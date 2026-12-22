// L01: This line starts a function that looks for old items.
// This function takes a list and a date to compare with.
// It will return a sorted list of old and large items.
// Read the next lines to see how the score is made.
export function findDarkMatter(items, now) {
// L02: This line turns the given date into a date object.
// It stores the result in a value called today.
// Later lines use today to find how old items are.
// The input now can be a string or a date value.
  const today = new Date(now);
// L03: This line starts to return the final list.
// It uses the input list called items.
// The next lines change and filter that list.
// The chain continues on the lines below.
  return items
// L04: This line starts a loop over each item.
// It runs the same steps for every single item.
// Each item will get extra numbers added to it.
// The loop body is on the next few lines.
    .map((item) => {
// L05: This line finds how many days since last touch.
// It subtracts the last touched date from today.
// It divides by the count of millis in one day.
// It rounds the result to a whole day count.
      const ageDays = Math.round((today - new Date(item.lastTouched)) / 86400000);
// L06: This line makes a score for sorting old stuff.
// It multiplies age by size and by importance.
// Missing size or importance counts as one.
// Larger and older items get a larger score.
      const score = ageDays * (item.sizeKb || 1) * (item.importance || 1);
// L07: This line returns a copy of the item with extras.
// It keeps all old fields and adds age and score.
// The next step will use these new fields.
// This keeps the first list shape but richer.
      return { ...item, ageDays, score };
// L08: This line ends the loop started above.
// It closes the per item steps cleanly.
// After this we have a new list with scores.
// The next line will filter that new list.
    })
// L09: This line keeps only very old items.
// It drops items younger than ninety days.
// Age comes from the number made above.
// Only long untouched items move forward.
    .filter((item) => item.ageDays >= 90)
// L10: This line sorts the old items by score.
// Highest score comes first in the list.
// Score was made from age and size above.
// The most urgent items are now on top.
    .sort((a, b) => b.score - a.score);
// L11: This line ends the first function block.
// It closes the steps that find old items.
// The function now returns the sorted list.
// Next is a blank line for easy reading.
}
// L12: This blank line adds space for easy reading.
// It sits between the two functions in this file.
// It does not change how the code runs.
// It helps tired eyes see a new part start.

// L13: This line starts a function that sums things up.
// It takes the same list and date as above.
// It will call the finder and then count results.
// The details are on the next few lines.
export function summarizeDarkMatter(items, now) {
// L14: This line gets the old items list once.
// It calls the first function in this file.
// It saves the result for the lines below.
// This avoids running the search many times.
  const dark = findDarkMatter(items, now);
// L15: This line starts to return a small summary.
// The summary has counts and picks of old items.
// Each following line adds one part to it.
// Read below to see each part explained.
  return {
// L16: This line counts how many old items exist.
// It uses the length of the found list.
// Zero means nothing is very old right now.
// The count is the first part of the summary.
    count: dark.length,
// L17: This line adds up the size of all old items.
// It walks the list and sums each size value.
// Missing size counts as zero here.
// The total shows how much space is tied up.
    totalKb: dark.reduce((sum, i) => sum + (i.sizeKb || 0), 0),
// L18: This line picks the single oldest item.
// It compares ages and keeps the largest one.
// If the list is empty it uses a null value.
// Null means there was nothing old to show.
    oldest: dark.length ? dark.reduce((a, b) => (a.ageDays > b.ageDays ? a : b)) : null,
// L19: This line picks the first five old items.
// The list is already sorted by score above.
// So these five are the most urgent ones.
// Fewer than five is fine if list is short.
    top: dark.slice(0, 5),
// L20: This line ends the summary return block.
// It closes the small summary made above.
// After this the function is almost done.
// One more line closes the whole function.
  };
// L21: This line ends the second function block.
// It closes the summary steps cleanly.
// This is the last line of this file.
// No more code follows after this point.
}
