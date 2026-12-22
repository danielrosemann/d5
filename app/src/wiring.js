// L01: this line brings in a send helper
// it comes from a nearby helper file
// later code uses it to share news
// it is ready for use below
import { emit } from "./events.js";
// L02: this line brings in a notice starter
// it comes from a nearby helper file
// later code uses it to show notes
// it is ready for use below
import { startNotifications } from "./notifications.js";
// L03: this line brings in a past news reader
// it comes from a nearby helper file
// later code shares it with callers
// it is ready for use below
import { whatHappened } from "./dashboard.js";
// L04: this blank line splits input from logic
// it sits after the three bring in lines
// it sits before the first wrap helper
// it makes the top easy to spot

// L05: this line starts the money wrap helper
// it takes the money store as input
// it will add news hooks to it
// it gives back the same store
export function wireEconomy(economy) {
// L06: this line saves the old gain action
// it keeps a safe copy for later use
// the copy stays tied to its home
// the new form will call this copy
  const earn = economy.earn.bind(economy);
// L07: this line saves the old spend action
// it keeps a safe copy for later use
// the copy stays tied to its home
// the new form will call this copy
  const spend = economy.spend.bind(economy);
// L08: this line starts a new gain action
// it takes a sum and a from name
// it will call the old gain action
// it will then share the news
  economy.earn = (amount, source) => {
// L09: this line runs the old gain action
// it passes on the sum and from name
// the outcome is kept for later use
// nothing is shared yet at this point
    const result = earn(amount, source);
// L10: this line shares news of new gain
// it names where the gain came from
// it carries the sum along as well
// others can now react to this news
    emit("coins_earned", source || "economy", { amount });
// L11: this line gives back the gain outcome
// it hands the saved outcome onward
// the caller gets what it expects
// no change is made to the outcome
    return result;
// L12: this line ends the new gain action
// it closes the block opened above
// after this the gain form is done
// spend wrap comes next below
  };
// L13: this line starts a new spend action
// it takes a sum and a from name
// it will call the old spend action
// it will then share the news
  economy.spend = (amount, source) => {
// L14: this line runs the old spend action
// it passes on the sum and from name
// the outcome is kept for later use
// nothing is shared yet at this point
    const result = spend(amount, source);
// L15: this line shares news of new spend
// it names where the spend came from
// it carries the sum along as well
// others can now react to this news
    emit("coins_spent", source || "economy", { amount });
// L16: this line gives back the spend outcome
// it hands the saved outcome onward
// the caller gets what it expects
// no change is made to the outcome
    return result;
// L17: this line ends the new spend action
// it closes the block opened above
// after this the spend form is done
// the wrap helper ends next
  };
// L18: this line gives back the money store
// it hands back the wrapped form
// callers use this wrapped form next
// both actions now share news
  return economy;
// L19: this line ends the money wrap helper
// it closes the block opened above
// after this the helper is done
// control goes back to the caller
}
// L20: this blank line splits two wrap helpers
// it sits after the money wrap helper
// it sits before the letter wrap helper
// it keeps related code grouped

// L21: this line starts the letter wrap helper
// it takes the letter tool as input
// it will add a news hook to it
// it gives back the same tool
export function wireAmtshund(amtshund) {
// L22: this line saves the old draft action
// it keeps a safe copy for later use
// the copy stays tied to its home
// the new form will call this copy
  const draft = amtshund.draftLetter.bind(amtshund);
// L23: this line starts a new draft action
// it takes a sort name and some input
// it will call the old draft action
// it will then share the news
  amtshund.draftLetter = (kind, data) => {
// L24: this line runs the old draft action
// it passes on sort name and input
// the outcome is kept for later use
// nothing is shared yet at this point
    const result = draft(kind, data);
// L25: this line shares news of new draft
// it says the letter tool made it
// it carries the sort name as well
// others can now react to this news
    emit("letter_drafted", "amtshund", { kind });
// L26: this line gives back the draft outcome
// it hands the saved outcome onward
// the caller gets what it expects
// no change is made to the outcome
    return result;
// L27: this line ends the new draft action
// it closes the block opened above
// after this the draft form is done
// the wrap helper ends next
  };
// L28: this line gives back the letter tool
// it hands back the wrapped form
// callers use this wrapped form next
// the draft action now shares news
  return amtshund;
// L29: this line ends the letter wrap helper
// it closes the block opened above
// after this the helper is done
// control goes back to the caller
}
// L30: this blank line splits wrap from start
// it sits after the letter wrap helper
// it sits before the shared start helper
// it keeps related code grouped

// L31: this line starts the shared start helper
// it takes a small pop note action
// it may get no input at all
// it sets up shared parts for use
export function startSharedState(onToast) {
// L32: this line starts notes or makes a no op
// it checks if a pop note action was given
// with one it starts the notice flow
// without one it makes a calm empty action
  const stop = onToast ? startNotifications(onToast) : () => {};
// L33: this line builds the shared answer pack
// it packs a halt action for later use
// it also packs the past news reader
// callers keep this pack to run the app
  return { stop, dashboard: whatHappened };
// L34: this line ends the shared start helper
// it closes the block opened above
// it also ends the whole file logic
// nothing follows after this line
}
