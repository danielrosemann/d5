// L01: This line starts a helper that counts days left.
// It takes an end date and a start date.
// It will return a whole number of days.
// The math is on the next line below.
export function daysUntil(expiry, today) {
// L02: This line returns the day gap between dates.
// It turns both inputs into date values first.
// It divides the millis gap by one day millis.
// It rounds to the nearest whole day count.
  return Math.round((new Date(expiry) - new Date(today)) / 86400000);
// L03: This line ends the days left helper.
// It closes the short count steps above.
// The result is now sent back to the caller.
// Next is a blank line for easy reading.
}
// L04: This blank line adds space for easy reading.
// It sits between two helpers in this file.
// It does not change how the code runs.
// It helps tired eyes see a new part start.

// L05: This line starts a function that prices an item.
// It takes one item and today date value.
// It will return a price that drops near end.
// The steps are on the next few lines.
export function futurePrice(item, today) {
// L06: This line finds how many days are left.
// It calls the days helper from above.
// It uses the end date from the item.
// The result is saved for use below.
  const left = daysUntil(item.expiry, today);
// L07: This line handles items past their end date.
// If days left is below zero it returns zero.
// Zero means the item has no value now.
// Later lines only run for live items.
  if (left < 0) return 0;
// L08: This line finds the full shelf life in days.
// It counts from bought date to end date.
// It never lets the life drop below one.
// This avoids a divide by zero later on.
  const shelf = Math.max(1, daysUntil(item.expiry, item.bought));
// L09: This line finds how much life is left.
// It divides days left by full shelf life.
// It caps the result so it never tops one.
// One means fresh and zero means spent.
  const fraction = Math.min(1, left / shelf);
// L10: This line returns the scaled price value.
// It multiplies full price by the life left.
// It rounds to two places after the point.
// Old items thus cost less than fresh ones.
  return Math.round(item.priceEur * fraction * 100) / 100;
// L11: This line ends the price function block.
// It closes the price steps cleanly.
// The price is now sent back to the caller.
// Next is a blank line for easy reading.
}
// L12: This blank line adds space for easy reading.
// It sits before the last function in this file.
// It does not change how the code runs.
// It helps tired eyes see a new part start.

// L13: This line starts a function that lists items.
// It takes a list and today date value.
// It will build one row per item with advice.
// The details are on the next few lines.
export function portfolio(items, today) {
// L14: This line starts to build a row per item.
// It loops over each item in the input list.
// Each row will hold dates and advice text.
// The row parts are listed on lines below.
  const rows = items.map((item) => ({
// L15: This line copies the item name to the row.
// It keeps the same name for easy search.
// No change is made to the name text.
// The next lines add more row parts.
    name: item.name,
// L16: This line copies the end date to the row.
// It keeps the same date for easy reading.
// No change is made to the date value.
// The next lines add more row parts.
    expiry: item.expiry,
// L17: This line adds days left to the row.
// It calls the days helper from above.
// It uses the item end date and today.
// This number drives the advice below.
    daysLeft: daysUntil(item.expiry, today),
// L18: This line adds the scaled price to the row.
// It calls the price function from above.
// It uses the same item and today values.
// This shows what the item is worth now.
    valueEur: futurePrice(item, today),
// L19: This line starts to pick advice text for the row.
// Past end date means throw the item away.
// The word here means discard action.
// More choices follow on the next lines.
    action: daysUntil(item.expiry, today) < 0 ? "entsorgen" :
// L20: This line picks advice for very short life.
// Three days or less means use it right now.
// The words here mean use soon action.
// More choices follow on the next line.
      daysUntil(item.expiry, today) <= 3 ? "jetzt verbrauchen" :
// L21: This line picks advice for longer life left.
// Up to two weeks means plan its use.
// More than that means just keep it.
// This ends the advice choice chain.
      daysUntil(item.expiry, today) <= 14 ? "einplanen" : "halten",
// L22: This line ends the loop and sorts by days left.
// Soonest end dates come first in the list.
// This helps the reader see urgent rows first.
// The sorted rows are saved for return below.
  })).sort((a, b) => a.daysLeft - b.daysLeft);
// L23: This line returns rows plus a total sum.
// It adds up all row values into one total.
// It rounds the total to two places after point.
// The caller gets both list and total back.
  return { rows, totalEur: Math.round(rows.reduce((s, r) => s + r.valueEur, 0) * 100) / 100 };
// L24: This line ends the last function block.
// It closes the list steps cleanly.
// This is the last line of this file.
// No more code follows after this point.
}
