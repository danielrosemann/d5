import { emit } from "./events.js";
import { startNotifications } from "./notifications.js";
import { whatHappened } from "./dashboard.js";

export function wireEconomy(economy) {
  const earn = economy.earn.bind(economy);
  const spend = economy.spend.bind(economy);
  economy.earn = (amount, source) => {
    const result = earn(amount, source);
    emit("coins_earned", source || "economy", { amount });
    return result;
  };
  economy.spend = (amount, source) => {
    const result = spend(amount, source);
    emit("coins_spent", source || "economy", { amount });
    return result;
  };
  return economy;
}

export function wireAmtshund(amtshund) {
  const draft = amtshund.draftLetter.bind(amtshund);
  amtshund.draftLetter = (kind, data) => {
    const result = draft(kind, data);
    emit("letter_drafted", "amtshund", { kind });
    return result;
  };
  return amtshund;
}

export function startSharedState(onToast) {
  const stop = onToast ? startNotifications(onToast) : () => {};
  return { stop, dashboard: whatHappened };
}
