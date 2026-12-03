/* Fortune / Apocalypse / Hearth / Realms / Chall / Streuland — vanilla, no framework. */
import { storeGet, storeSet, esc } from "../store.js";

const FORTUNE_LOOT = ["Diamant", "Goldapfel", "Enderperle", "Eisenblock", "Bogen", "Verzauberungsbuch", "Netherit", "Smaragd"];
export function ViewFortune(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<p class="meta">Drop-Intervall (s):</p>` +
    `<input type="number" value="5" />` +
    `<button data-a="start">Säule starten</button>` +
    `<button data-a="stop">Stopp</button>` +
    `<p class="meta" data-f="msg">Säule aktiv. Warte auf Drops…</p>` +
    `<pre class="result" data-f="log"></pre></div>`;
  const inp = el.querySelector('input[type="number"]');
  const msg = el.querySelector('[data-f="msg"]');
  const log = el.querySelector('[data-f="log"]');
  let timer = null, n = 0;
  el.querySelector('[data-a="start"]').addEventListener("click", () => {
    clearInterval(timer); n = 0;
    timer = setInterval(() => {
      n++;
      const count = 1 + Math.floor(Math.random() * 3);
      const items = [];
      for (let i = 0; i < count; i++) items.push(FORTUNE_LOOT[Math.floor(Math.random() * FORTUNE_LOOT.length)]);
      log.textContent += "Drop #" + n + ": " + items.join(", ") + "\n";
      try { new Audio(); } catch { /* no asset shipped */ }
      msg.textContent = "Drop #" + n + " gefallen!";
    }, (parseInt(inp.value, 10) || 5) * 1000);
  });
  el.querySelector('[data-a="stop"]').addEventListener("click", () => {
    clearInterval(timer);
    msg.textContent = "Säule gestoppt.";
  });
  return () => clearInterval(timer);
}

const DISASTERS = ["Säureregen", "Asteroidenregen", "Blizzard", "Erdbeben", "Flut", "Heuschrecken", "Meteor", "Seuche", "Strahlung", "Sandsturm", "Erdloch", "Gewitter", "Tornado", "Vulkan", "Waldbrand"];
export function ViewApocalypse(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<p class="meta" data-f="hp"></p>` +
    `<p class="meta" data-f="msg"></p>` +
    `<button data-a="shelter">Schutz suchen</button>` +
    `<button data-a="start">Apokalypse starten</button></div>`;
  const hpLine = el.querySelector('[data-f="hp"]');
  const msg = el.querySelector('[data-f="msg"]');
  let hp = 100, active = null, over = false, survived = 0, timer = null;
  function paint() {
    hpLine.textContent = "HP: " + hp + " · Überlebt: " + survived;
  }
  paint();
  msg.textContent = "Apokalypse bereit. Starte und suche bei Katastrophen Schutz!";
  el.querySelector('[data-a="shelter"]').addEventListener("click", () => {
    if (!active || over) return;
    hp = Math.min(100, hp + 15);
    active = { ...active, sheltered: true };
    msg.textContent = "Du suchst Schutz vor " + active.name + "!";
    paint();
  });
  el.querySelector('[data-a="start"]').addEventListener("click", () => {
    clearInterval(timer);
    hp = 100; survived = 0; over = false; active = null;
    paint();
    timer = setInterval(() => {
      if (over) { clearInterval(timer); return; }
      const act = active;
      if (!act) {
        const next = { name: DISASTERS[Math.floor(Math.random() * DISASTERS.length)], ticks: 3, sheltered: false };
        active = next;
        msg.textContent = next.name + "! Such Schutz!";
        return;
      }
      const dmg = act.sheltered ? 5 : 15 + Math.floor(Math.random() * 10);
      hp = Math.max(0, hp - dmg);
      const ticks = act.ticks - 1;
      let surv = survived;
      let nextActive = { ...act, sheltered: false, ticks };
      if (ticks <= 0) { surv++; survived = surv; nextActive = null; }
      active = nextActive;
      if (hp - dmg <= 0) {
        hp = 0; over = true;
        const best = Math.max(storeGet("apoc-best", 0), surv); storeSet("apoc-best", best);
        msg.textContent = "Du bist umgekommen. Überlebt: " + surv + " · Rekord: " + best;
      } else {
        msg.textContent = nextActive ? nextActive.name + " wütet! (-" + dmg + " HP)" : "Ruhig…";
      }
      paint();
    }, 1200);
  });
  return () => clearInterval(timer);
}

export function ViewHearth(el) {
  const today = () => new Date().toISOString().slice(0, 10);
  const yest = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  function render() {
    const d = storeGet("hearth", { streak: 0, last: "", pvp: 0 });
    const can = d.last !== today();
    el.innerHTML = `<div>` +
      `<p class="meta">Streak: ${d.streak} Tage · PvP-Siege: ${d.pvp}</p>` +
      `<button data-a="daily"${can ? "" : " disabled"}>${can ? "Tagesbelohnung abholen" : "Heute schon abgeholt"}</button> ` +
      `<button data-a="pvp">PvP-Sieg eintragen</button>` +
      `<p class="meta">Bonus: +${10 + Math.min(d.streak, 7) * 5 + d.pvp * 2} Münzen (Streak + PvP).</p></div>`;
    el.querySelector('[data-a="daily"]').addEventListener("click", () => {
      const cur = storeGet("hearth", { streak: 0, last: "", pvp: 0 });
      if (cur.last === today()) return;
      storeSet("hearth", { ...cur, streak: cur.last === yest() ? cur.streak + 1 : 1, last: today() });
      render();
    });
    el.querySelector('[data-a="pvp"]').addEventListener("click", () => {
      const cur = { ...storeGet("hearth", { streak: 0, last: "", pvp: 0 }) };
      cur.pvp++;
      storeSet("hearth", cur);
      render();
    });
  }
  render();
}

const ACH = ["Erster Beitritt", "10 Kills", "5 Tode überlebt", "Reisender (3 Welten)"];
export function ViewRealms(el) {
  function render() {
    const s = storeGet("realms", { kills: 0, deaths: 0, worlds: 1, ach: [] });
    const lvl = 1 + Math.floor(s.kills / 5);
    el.innerHTML = `<div class="tool-form">` +
      `<p class="meta">Level ${lvl} · Kills ${s.kills} · Deaths ${s.deaths} · Welten ${s.worlds}</p>` +
      ACH.map((a) => `<button data-ach="${esc(a)}">${s.ach.includes(a) ? "✓ " : "+ "}${esc(a)}</button>`).join("") +
      `<button data-a="reset">Reset</button></div>`;
    el.querySelectorAll("[data-ach]").forEach((b) => {
      b.addEventListener("click", () => {
        const a = b.getAttribute("data-ach");
        const cur = { ...storeGet("realms", { kills: 0, deaths: 0, worlds: 1, ach: [] }) };
        if (a === "10 Kills") cur.kills += 10;
        else if (a === "5 Tode überlebt") cur.deaths += 5;
        else if (a.startsWith("Reisender")) cur.worlds = 3;
        if (!cur.ach.includes(a)) cur.ach = [...cur.ach, a];
        storeSet("realms", cur);
        render();
      });
    });
    el.querySelector('[data-a="reset"]').addEventListener("click", () => {
      const next = { kills: 0, deaths: 0, worlds: 1, ach: [] };
      storeSet("realms", next);
      render();
    });
  }
  render();
}

const CHALLENGES = ["Kein Springen", "Kein Schaden", "Nur Holzwerkzeuge", "Speedrun 60s", "Kein Sprint"];
export function ViewChall(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<p class="meta" data-f="msg">Wähle eine Challenge und halte durch!</p>` +
    CHALLENGES.map((c) => `<button data-c="${esc(c)}">${esc(c)} starten</button>`).join("") +
    `<pre class="result" data-f="log"></pre></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  const log = el.querySelector('[data-f="log"]');
  let timer = null, done = 0;
  el.querySelectorAll("[data-c]").forEach((b) => {
    b.addEventListener("click", () => {
      const c = b.getAttribute("data-c");
      clearInterval(timer);
      let t = 60;
      msg.textContent = c + " läuft: 60s durchhalten!";
      timer = setInterval(() => {
        t--;
        if (t <= 0) {
          clearInterval(timer);
          done++;
          log.textContent += "GESCHAFFT: " + c + "\n";
          msg.textContent = "Challenge geschafft! (" + done + " heute)";
        } else msg.textContent = c + " läuft: noch " + t + "s";
      }, 1000);
    });
  });
  return () => clearInterval(timer);
}

export function ViewStreuland(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<h3 data-f="count"></h3>` +
    `<button data-a="gen">Code erzeugen</button>` +
    `<input placeholder="CODE eingeben" data-f="code" />` +
    `<input placeholder="Benutzername" data-f="name" />` +
    `<button data-a="reg">Registrieren</button>` +
    `<p class="meta" data-f="msg"></p>` +
    `<p class="meta" data-f="users"></p></div>`;
  const count = el.querySelector('[data-f="count"]');
  const inp = el.querySelector('[data-f="code"]');
  const name = el.querySelector('[data-f="name"]');
  const msg = el.querySelector('[data-f="msg"]');
  const users = el.querySelector('[data-f="users"]');
  function paint() {
    const d = storeGet("streuland", { codes: {}, users: [] });
    count.textContent = "Einladungen (" + Object.keys(d.codes).length + ")";
    users.textContent = d.users.length ? "Registriert: " + d.users.join(", ") : "Noch niemand registriert.";
  }
  paint();
  el.querySelector('[data-a="gen"]').addEventListener("click", () => {
    const cur = storeGet("streuland", { codes: {}, users: [] });
    let code = "";
    for (let i = 0; i < 8; i++) code += "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)];
    cur.codes[code] = { used: false, created: Date.now() };
    storeSet("streuland", cur);
    paint();
  });
  el.querySelector('[data-a="reg"]').addEventListener("click", () => {
    const cur = storeGet("streuland", { codes: {}, users: [] });
    const c = (inp.value || "").trim().toUpperCase();
    if (!cur.codes[c]) { msg.textContent = "Ungültiger Code."; return; }
    if (cur.codes[c].used) { msg.textContent = "Code bereits verwendet."; return; }
    if (!name.value.trim()) { msg.textContent = "Benutzernamen eingeben."; return; }
    cur.codes[c].used = true;
    cur.users = [...cur.users, name.value.trim()];
    storeSet("streuland", cur);
    paint();
    msg.textContent = "Willkommen, " + name.value.trim() + "!";
  });
}
