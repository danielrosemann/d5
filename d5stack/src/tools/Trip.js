/* Trip to the Makers — hub with tabs. Vanilla, no framework. Data in trip-data.js. */
import { TRIP, TRIP_DE, STR, TABS, LANG_KEY, initialLang } from "../trip-data.js";
import { esc } from "../store.js";

const CHECK_KEY = "d5-trip-checklist";
function loadCheck() {
  try {
    const raw = localStorage.getItem(CHECK_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return {};
}

export function ViewTrip(el, props) {
  const a = (props && props.arg) || "days";
  let lang = initialLang();
  const T = (k) => STR[lang][k];
  const D = () => (lang === "de" ? TRIP_DE : TRIP);

  function tabsBar(active) {
    return `<div class="trip-tabs">` +
      TABS.map((t) => `<a class="${t[0] === active ? "on" : ""}" href="/#/tool/trip/${t[0]}">${esc(T(t[0]))}</a>`).join("") +
      `<button data-a="lang">${esc(T("langBtn"))}</button></div>`;
  }
  function wireLang(root) {
    const b = root.querySelector('[data-a="lang"]');
    if (b) b.addEventListener("click", () => {
      lang = lang === "de" ? "en" : "de";
      try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
      render();
    });
  }
  function foodCards(cards) {
    return cards.map((f) =>
      `<div class="card"><strong>${esc(f.day)}</strong>${f.meals.map((m) => `<p>${esc(m)}</p>`).join("")}</div>`
    ).join("");
  }
  function dayDetail(dayId) {
    const d = D().days.find((x) => x.id === dayId);
    if (!d) return `<p>${esc(T("unknown"))}${esc(dayId)}</p>`;
    return `<h3>${esc(d.title)}</h3>` +
      `<img src="/${esc(d.img)}" class="trip-img" alt="${esc(d.title)}" />` +
      `<p class="meta">${esc(T("caption"))}</p>` +
      `<div class="trip-timeline">` +
      d.legs.map((leg) => `<div class="trip-leg"><strong>${esc(leg[0])}</strong><span>${esc(leg[1])}</span></div>`).join("") +
      `</div>`;
  }
  function daysView(dayId) {
    if (dayId) return tabsBar("days") + `<p class="meta">${esc(T("langNote"))}</p>` + dayDetail(dayId);
    return tabsBar("days") + `<p class="meta">${esc(T("langNote"))}</p>` +
      `<div class="cards">` +
      D().days.map((d) =>
        `<div class="card"><strong>${esc(d.title)}</strong>` +
        `<p class="meta">${d.legs.length} ${esc(T("legs"))}</p>` +
        `<a href="/#/tool/trip/${esc(d.id)}">${esc(T("open"))}</a></div>`
      ).join("") + `</div>`;
  }
  function checklistView() {
    const state = loadCheck();
    const total = D().checklist.reduce((s, g) => s + g.items.length, 0);
    const done = () => D().checklist.reduce((s, g, gi) => s + g.items.filter((_, ii) => state[gi + "|" + ii]).length, 0);
    let h = tabsBar("checklist") + `<p class="meta" data-f="count">${esc(T("packed"))}${done()} / ${total}</p>`;
    D().checklist.forEach((g, gi) => {
      h += `<h3>${esc(g.group)}</h3>`;
      g.items.forEach((_, ii) => {
        const id = gi + "|" + ii;
        h += `<label class="trip-check"><input type="checkbox" data-id="${esc(id)}"${state[id] ? " checked" : ""} /> ${esc(g.items[ii])}</label>`;
      });
    });
    return h;
  }
  function budgetView(level) {
    const lv = level || "m";
    const order = ["b", "m", "c"];
    const names = T("budgetNames");
    const li = order.indexOf(lv);
    const sum = D().budget.reduce((s, r) => s + r[lv], 0);
    const rows = D().budget.map((r) => r.item + ": ~€" + r[lv]);
    return tabsBar("budget") +
      `<div class="trip-tabs">` +
      order.map((l, i) => `<a class="${l === lv ? "on" : ""}" href="/#/tool/trip/budget-${l}">${esc(names[i])}</a>`).join("") +
      `</div>` +
      `<p class="meta">${esc(T("budgetTotal"))} ${esc(names[li])}: ~€${sum} ${esc(T("budgetPer"))}</p>` +
      `<pre class="result">${esc(rows.join("\n") + "\n— — —\n" + T("budgetTotal") + ": €" + sum)}</pre>` +
      `<p class="meta">${esc(T("budgetLevers"))}</p>`;
  }

  function render() {
    let h;
    if (a === "days" || a.startsWith("day")) h = daysView(a === "days" ? null : a);
    else if (a === "food") h = tabsBar("food") + foodCards(D().food) + `<p class="meta">${esc(T("foodNote"))}</p>`;
    else if (a === "extra") h = tabsBar("extra") + foodCards(D().extra) + `<p class="meta">${esc(T("extraNote"))}</p>`;
    else if (a === "checklist") h = checklistView();
    else if (a === "budget" || a.startsWith("budget-")) h = budgetView(a.slice(7) || "m");
    else if (a === "sights") h = tabsBar("sights") + D().sights.map((s) =>
      `<div class="card"><strong>${esc(s.name)}</strong><p class="meta">${esc(s.where)}</p><p>${esc(s.note)}</p></div>`).join("");
    else if (a === "videos") h = tabsBar("videos") + `<div>` + D().videos.map((v) =>
      `<p><a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.title)}</a></p>`).join("") +
      `</div><p class="meta">${esc(T("videosNote"))}</p>`;
    else h = daysView(null);
    el.innerHTML = h;
    wireLang(el);
    const img = el.querySelector("img.trip-img");
    if (img) img.addEventListener("error", () => { img.style.display = "none"; });
    const boxes = el.querySelectorAll('input[type="checkbox"][data-id]');
    if (boxes.length) {
      const state = loadCheck();
      const count = el.querySelector('[data-f="count"]');
      const total = D().checklist.reduce((s, g) => s + g.items.length, 0);
      boxes.forEach((box) => {
        box.addEventListener("change", () => {
          state[box.getAttribute("data-id")] = box.checked;
          try { localStorage.setItem(CHECK_KEY, JSON.stringify(state)); } catch { /* ignore */ }
          const done = D().checklist.reduce((s, g, gi) => s + g.items.filter((_, ii) => state[gi + "|" + ii]).length, 0);
          count.textContent = T("packed") + done + " / " + total;
        });
      });
    }
  }
  render();
}
