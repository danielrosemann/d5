/* Server-system plugin ports — 21 tools. Vanilla, no framework. */
import { storeGet, storeSet, esc } from "../store.js";
import { runPseudo } from "../logic.js";

export function ViewLock(el) {
  let msg = storeGet("lock-pin", "1234") === "1234" ? "Default-PIN: 1234 — setze deine PIN." : "Gesperrt. PIN eingeben.";
  el.innerHTML = `<div class="tool-form"><p class="meta" data-f="msg"></p>` +
    `<input type="password" placeholder="PIN" /><button>Entsperren / Setzen</button></div>`;
  const m = el.querySelector('[data-f="msg"]');
  const inp = el.querySelector('input[type="password"]');
  m.textContent = msg;
  el.querySelector("button").addEventListener("click", () => {
    const pin = inp.value;
    if (!pin) return;
    if (storeGet("lock-pin", "1234") === "1234" && msg.startsWith("Default")) {
      storeSet("lock-pin", pin); msg = "PIN gesetzt. Gesperrt — PIN eingeben.";
    } else if (pin === storeGet("lock-pin", "")) msg = "Entsperrt. Sitzung aktiv.";
    else msg = "Falsche PIN.";
    inp.value = "";
    m.textContent = msg;
  });
}

export function ViewTablist(el) {
  function render() {
    const list = storeGet("tablist", [{ n: "Steve", ping: 42 }, { n: "Alex", ping: 87 }]);
    const sorted = list.slice().sort((a, b) => a.ping - b.ping);
    el.innerHTML = `<div><h3>Tabliste (${list.length})</h3>` +
      sorted.map((p) => `<p class="meta">${esc(p.n)} — ${p.ping}ms <button data-n="${esc(p.n)}">x</button></p>`).join("") +
      `<input placeholder="Spielername" /> <button data-a="add">Hinzufügen</button></div>`;
    el.querySelectorAll("[data-n]").forEach((b) => {
      b.addEventListener("click", () => {
        storeSet("tablist", storeGet("tablist", []).filter((q) => q.n !== b.getAttribute("data-n")));
        render();
      });
    });
    const inp = el.querySelector("input");
    el.querySelector('[data-a="add"]').addEventListener("click", () => {
      const n = inp.value.trim(); if (!n) return;
      const l = storeGet("tablist", []);
      l.push({ n, ping: 20 + Math.floor(Math.random() * 120) });
      storeSet("tablist", l);
      render();
    });
  }
  render();
}

export function ViewAutosave(el) {
  el.innerHTML = `<div class="tool-form"><p class="meta">Intervall (s):</p>` +
    `<input type="number" value="60" /><button data-a="start">Start</button>` +
    `<button data-a="stop">Stopp</button><p class="meta" data-f="msg">Bereit.</p>` +
    `<pre class="result" data-f="log"></pre></div>`;
  const inp = el.querySelector('input[type="number"]');
  const msg = el.querySelector('[data-f="msg"]');
  const log = el.querySelector('[data-f="log"]');
  let timer = null, left = 0;
  function tick() {
    if (--left <= 0) {
      const n = storeGet("autosave-n", 0) + 1; storeSet("autosave-n", n);
      log.textContent += "Welt gespeichert (#" + n + ")\n";
      left = parseInt(inp.value, 10) || 60;
    }
    msg.textContent = "Nächster Autosave in " + left + "s";
  }
  el.querySelector('[data-a="start"]').addEventListener("click", () => {
    clearInterval(timer);
    left = parseInt(inp.value, 10) || 60;
    timer = setInterval(tick, 1000);
  });
  el.querySelector('[data-a="stop"]').addEventListener("click", () => {
    clearInterval(timer);
    msg.textContent = "Bereit.";
  });
  return () => clearInterval(timer);
}

export function ViewRestart(el) {
  el.innerHTML = `<div class="tool-form"><input type="number" value="30" />` +
    `<button>Restart planen</button><p class="meta" data-f="msg">Bereit.</p>` +
    `<pre class="result" data-f="log"></pre></div>`;
  const inp = el.querySelector('input[type="number"]');
  const msg = el.querySelector('[data-f="msg"]');
  const log = el.querySelector('[data-f="log"]');
  let timer = null, left = 0;
  el.querySelector("button").addEventListener("click", () => {
    clearInterval(timer); left = parseInt(inp.value, 10) || 30;
    log.textContent += "Restart in " + left + "s angekündigt.\n";
    timer = setInterval(() => {
      left--;
      if (left <= 0) { clearInterval(timer); log.textContent += "Server startet neu … (simuliert)\n"; msg.textContent = "Bereit."; return; }
      if (left <= 5 || left % 10 === 0) log.textContent += "Broadcast: Restart in " + left + "s!\n";
      msg.textContent = "Restart in " + left + "s";
    }, 1000);
  });
  return () => clearInterval(timer);
}

const LOOT = ["Holzschwert", "Eisenbrust", "Goldapfel", "Bogen", "Enderperle", "Diamant", "Verzauberungsbuch", "Netheritbarren"];
export function ViewChest(el) {
  el.innerHTML = `<div><button>Kiste öffnen</button><div data-f="out"></div></div>`;
  const out = el.querySelector('[data-f="out"]');
  el.querySelector("button").addEventListener("click", () => {
    const n = 3 + Math.floor(Math.random() * 3);
    const arr = [];
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      arr.push("[" + (r < 0.6 ? "common" : r < 0.9 ? "rare" : "EPIC") + "] " + LOOT[Math.floor(Math.random() * LOOT.length)]);
    }
    out.innerHTML = arr.map((it) => `<p class="meta">${esc(it)}</p>`).join("");
  });
}

export function ViewRanditem(el) {
  el.innerHTML = `<div class="tool-form"><button data-a="roll">Zufalls-Item</button>` +
    `<button data-a="clear">Inventar leeren</button><div data-f="out"></div></div>`;
  const out = el.querySelector('[data-f="out"]');
  function paint() {
    const inv = storeGet("randitem", []);
    out.innerHTML = inv.length
      ? inv.map((it) => `<p class="meta">${esc(it)}</p>`).join("")
      : `<p class="meta">Inventar leer.</p>`;
  }
  paint();
  el.querySelector('[data-a="roll"]').addEventListener("click", () => {
    const n = [...storeGet("randitem", []), LOOT[Math.floor(Math.random() * LOOT.length)]];
    storeSet("randitem", n);
    paint();
  });
  el.querySelector('[data-a="clear"]').addEventListener("click", () => {
    storeSet("randitem", []);
    paint();
  });
}

const QUESTS = [
  { id: "q1", name: "Baue 10 Blöcke ab", need: 10 },
  { id: "q2", name: "Besiege 5 Gegner", need: 5 },
  { id: "q3", name: "Sammle 3 Diamanten", need: 3 },
];
export function ViewQuests(el) {
  function render() {
    const state = storeGet("quests", {});
    el.innerHTML = `<div>` + QUESTS.map((q) => {
      const p = state[q.id] || 0;
      return `<p class="meta">${esc(q.name)} — ${Math.min(p, q.need)}/${q.need}${p >= q.need ? " ABGESCHLOSSEN" : ""}</p>` +
        (p < q.need ? `<button data-q="${esc(q.id)}">+1 ${esc(q.id)}</button>` : "");
    }).join("") + `<button data-a="reset">Zurücksetzen</button></div>`;
    el.querySelectorAll("[data-q]").forEach((b) => {
      b.addEventListener("click", () => {
        const s = { ...storeGet("quests", {}) };
        const id = b.getAttribute("data-q");
        s[id] = (s[id] || 0) + 1;
        storeSet("quests", s);
        render();
      });
    });
    el.querySelector('[data-a="reset"]').addEventListener("click", () => {
      storeSet("quests", {});
      render();
    });
  }
  render();
}

export function ViewLobby(el) {
  const servers = [["Lobby", 124], ["BedWars-1", 16], ["BuildFFA", 9], ["ClanWars-Arena", 23]];
  el.innerHTML = `<div><p class="meta" data-f="msg">Wähle einen Server.</p>` +
    servers.map((s) => `<button data-s="${esc(s[0])}" style="margin: 2px;">${esc(s[0])} (${s[1]} online)</button>`).join("") + `</div>`;
  const msg = el.querySelector('[data-f="msg"]');
  el.querySelectorAll("[data-s]").forEach((b) => {
    b.addEventListener("click", () => {
      msg.textContent = "Verbinde mit " + b.getAttribute("data-s") + " … verbunden! (simuliert)";
    });
  });
}

export function ViewDirect(el) {
  el.innerHTML = `<div class="tool-form"><input placeholder="Host" value="localhost" />` +
    `<input type="number" placeholder="Port" value="25565" />` +
    `<button>Verbinden</button><p class="meta" data-f="msg"></p></div>`;
  const host = el.querySelector('input[placeholder="Host"]');
  const port = el.querySelector('input[type="number"]');
  const msg = el.querySelector('[data-f="msg"]');
  el.querySelector("button").addEventListener("click", () => {
    const ms = 15 + Math.floor(Math.random() * 120);
    msg.textContent = "Ping " + (host.value || "localhost") + ":" + (port.value || "25565") + " — " + ms + "ms, Server online (simuliert).";
  });
}

export function ViewElytra(el) {
  el.innerHTML = `<div class="tool-form"><p class="meta">Boost-Faktor:</p>` +
    `<input type="number" data-f="boost" value="1.5" />` +
    `<p class="meta">Gleitwinkel (Grad):</p>` +
    `<input type="number" data-f="angle" value="20" />` +
    `<button>Berechnen</button><p class="meta" data-f="msg"></p></div>`;
  const boost = el.querySelector('[data-f="boost"]');
  const angle = el.querySelector('[data-f="angle"]');
  const msg = el.querySelector('[data-f="msg"]');
  el.querySelector("button").addEventListener("click", () => {
    const b = parseFloat(boost.value) || 1, a = parseFloat(angle.value) || 0;
    const dist = Math.round(100 * b * Math.cos(a * Math.PI / 180));
    msg.textContent = "Reichweite: ~" + dist + " Blöcke · Speed: ~" + (12 * b).toFixed(1) + " m/s (Näherung).";
  });
}

export function ViewHorde(el) {
  el.innerHTML = `<div class="tool-form"><p class="meta" data-f="msg"></p>` +
    `<button data-a="hit">Schlagen</button><button data-a="reset">Reset</button></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  let wave = storeGet("horde-wave", 1), hp = 0;
  function startWave(w) {
    wave = w; storeSet("horde-wave", w);
    hp = 10 + w * 5;
    msg.textContent = "Welle " + w + ": Gegner-HP " + hp + " — klicken zum Schlagen (5 DMG).";
  }
  startWave(wave);
  el.querySelector('[data-a="hit"]').addEventListener("click", () => {
    const h = hp - 5;
    if (h <= 0) startWave(wave + 1);
    else { hp = h; msg.textContent = "Welle " + wave + ": Gegner-HP " + h; }
  });
  el.querySelector('[data-a="reset"]').addEventListener("click", () => startWave(1));
}

export function ViewTemplate(el) {
  el.innerHTML = `<div class="tool-form"><input placeholder="Minigame-Name" value="MyGame" />` +
    `<button data-a="gen">Generieren</button><pre class="result" data-f="out"></pre>` +
    `<button data-a="dl">Download .yml</button></div>`;
  const inp = el.querySelector("input");
  const out = el.querySelector('[data-f="out"]');
  let text = "";
  el.querySelector('[data-a="gen"]').addEventListener("click", () => {
    const n = ((inp.value || "").trim() || "MyGame").replace(/[^A-Za-z0-9_]/g, "") || "MyGame";
    text = "name: " + n + "\nversion: 1.0.0\nmain: com.example." + n.toLowerCase() + "." + n + "\narenas:\n  - name: arena1\n    spawns: 8\n    min-players: 2";
    out.textContent = text;
  });
  el.querySelector('[data-a="dl"]').addEventListener("click", () => {
    const blob = new Blob([text || "# erst Generieren klicken"], { type: "text/yaml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "plugin.yml";
    document.body.appendChild(a); a.click();
    setTimeout(() => document.body.removeChild(a), 100);
  });
}

export function ViewAnticheat(el) {
  el.innerHTML = `<div class="tool-form"><p class="meta" data-f="msg">Klicke so schnell du kannst (5s-Fenster).</p>` +
    `<button>Klicken</button></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  let clicks = [], timer = null;
  el.querySelector("button").addEventListener("click", () => {
    if (!timer) timer = setTimeout(() => {
      const cps = (clicks.length / 5).toFixed(1);
      msg.textContent = clicks.length + " Klicks = " + cps + " CPS — " + (cps > 12 ? "FLAG: Autoclicker-Verdacht!" : "OK: menschlich.");
      clicks = []; timer = null;
    }, 5000);
    clicks.push(Date.now());
    msg.textContent = "Klicks: " + clicks.length + " …";
  });
  return () => { if (timer) clearTimeout(timer); };
}

export function ViewRolesync(el) {
  function render() {
    const map = storeGet("rolesync", { Owner: "Admin", Member: "Spieler" });
    el.innerHTML = `<div>` + Object.keys(map).map((mc) =>
      `<p class="meta">MC: ${esc(mc)} ⇄ Discord: ${esc(map[mc])} <button data-mc="${esc(mc)}">x</button></p>`
    ).join("") +
      `<input placeholder="MC-Rang" data-f="a" /> <input placeholder="Discord-Rolle" data-f="b" /> ` +
      `<button data-a="map">Mappen</button></div>`;
    el.querySelectorAll("[data-mc]").forEach((b) => {
      b.addEventListener("click", () => {
        const d = { ...storeGet("rolesync", {}) };
        delete d[b.getAttribute("data-mc")];
        storeSet("rolesync", d);
        render();
      });
    });
    el.querySelector('[data-a="map"]').addEventListener("click", () => {
      const a = el.querySelector('[data-f="a"]').value;
      const b = el.querySelector('[data-f="b"]').value;
      if (!a.trim()) return;
      storeSet("rolesync", { ...storeGet("rolesync", {}), [a.trim()]: b.trim() || a.trim() });
      render();
    });
  }
  render();
}

export function ViewSandstone(el) {
  let grid = [];
  for (let i = 0; i < 24; i++) grid.push(Math.random() < 0.3 ? "sandstone" : "stone");
  const count = () => grid.filter((g) => g === "sandstone").length;
  el.innerHTML = `<div><p class="meta" data-f="msg"></p><button>Sandstein entfernen</button></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  msg.textContent = "Blöcke: " + grid.length + ", davon Sandstein: " + count();
  el.querySelector("button").addEventListener("click", () => {
    const n = count();
    grid = grid.map(() => "stone");
    msg.textContent = n + " Sandsteinblöcke entfernt. Übrig: " + grid.length + " stone.";
  });
}

export function ViewArena(el) {
  el.innerHTML = `<div class="tool-form"><p class="meta" data-f="msg">Arena intakt.</p>` +
    `<button>Match starten (Reset in 60s)</button></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  let timer = null, left = 0;
  el.querySelector("button").addEventListener("click", () => {
    clearInterval(timer); left = 60; msg.textContent = "Match läuft. Reset in 60s.";
    timer = setInterval(() => {
      if (--left <= 0) { clearInterval(timer); msg.textContent = "Arena zurückgesetzt. Bereit."; return; }
      msg.textContent = "Match läuft. Reset in " + left + "s.";
    }, 1000);
  });
  return () => clearInterval(timer);
}

export function ViewLocate(el) {
  const kinds = ["Village", "Stronghold", "Nether Fortress", "End City"];
  el.innerHTML = `<div class="tool-form"><input placeholder="Seed" value="12345" />` +
    `<select>${kinds.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")}</select>` +
    `<button>Finden</button><p class="meta" data-f="msg"></p></div>`;
  const seed = el.querySelector("input");
  const kind = el.querySelector("select");
  const msg = el.querySelector('[data-f="msg"]');
  el.querySelector("button").addEventListener("click", () => {
    let h = 0;
    const str = seed.value + kind.value;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    msg.textContent = kind.value + " bei X=" + (h % 3000 - 1500) + " Z=" + ((h >> 8) % 3000 - 1500) + " (deterministisch aus Seed).";
  });
}

export function ViewTnt(el) {
  let on = true;
  el.innerHTML = `<div><p class="meta" data-f="msg"></p><button>Umschalten</button></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  function paint() {
    msg.textContent = "TNT-Schaden: " + (on ? "AN" : "AUS") + ". Blockiert bisher: " + storeGet("tnt-blocked", 0);
  }
  paint();
  el.querySelector("button").addEventListener("click", () => {
    on = !on;
    if (!on) storeSet("tnt-blocked", storeGet("tnt-blocked", 0) + 1 + Math.floor(Math.random() * 5));
    paint();
  });
}

export function ViewVoice(el) {
  const channels = ["Lobby", "Team Rot", "Team Blau"];
  el.innerHTML = `<div><p class="meta" data-f="msg">Nicht verbunden.</p>` +
    channels.map((c) => `<button data-c="${esc(c)}" style="margin: 2px;">${esc(c)} beitreten</button>`).join("") +
    `<button data-a="leave">Verlassen</button></div>`;
  const msg = el.querySelector('[data-f="msg"]');
  el.querySelectorAll("[data-c]").forEach((b) => {
    b.addEventListener("click", () => {
      msg.textContent = "Im Channel: " + b.getAttribute("data-c") + " — sprich (simuliert, Reichweite 30 Blöcke).";
    });
  });
  el.querySelector('[data-a="leave"]').addEventListener("click", () => {
    msg.textContent = "Nicht verbunden.";
  });
}

export function ViewHello(el) {
  el.innerHTML = `<div class="tool-form"><input placeholder="Name" value="Welt" />` +
    `<button>Grüßen</button><p class="meta" data-f="msg"></p></div>`;
  const inp = el.querySelector("input");
  const msg = el.querySelector('[data-f="msg"]');
  el.querySelector("button").addEventListener("click", () => {
    msg.textContent = "Hello, " + (inp.value || "Welt") + "!";
  });
}

export function ViewPseudo(el) {
  el.innerHTML = `<div class="tool-form"><textarea rows="6" cols="40">${esc("SET x 5\nLOOP 3\n  ADD x 2\nPRINT x")}</textarea>` +
    `<button>Ausführen</button><pre class="result" data-f="out"></pre></div>`;
  const ta = el.querySelector("textarea");
  const out = el.querySelector('[data-f="out"]');
  el.querySelector("button").addEventListener("click", () => {
    out.textContent = runPseudo(ta.value);
  });
}
