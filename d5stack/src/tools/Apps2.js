/* Splitwise / Speedtest / Sorting / Todo / Notes / Dataopt — vanilla, no framework. */
import { storeGet, storeSet, esc } from "../store.js";

/* ---------- Splitwise ---------- */
export function ViewSplitwise(el) {
  const fresh = () => ({ users: [], groups: [], expenses: [], payments: [] });
  let db = storeGet("splitwise", fresh());
  const drafts = { uname: "", gname: "", desc: "", amount: "", payer: "", pFrom: "", pTo: "", pAmt: "" };
  function balance(u) {
    let paid = 0, owed = 0, got = 0, gave = 0;
    db.expenses.forEach((x) => {
      if (x.members.indexOf(u) === -1) return;
      if (x.payer === u) paid += x.amount;
      owed += x.amount / x.members.length;
    });
    db.payments.forEach((p) => {
      if (p.from === u) gave += p.amount;
      if (p.to === u) got += p.amount;
    });
    return paid - owed - gave + got;
  }
  function opts(sel) {
    return db.users.map((u) => `<option${u === sel ? " selected" : ""}>${esc(u)}</option>`).join("");
  }
  function render() {
    el.innerHTML = `<div><div class="tool-form">` +
      `<label>Neue Person <input data-f="uname" value="${esc(drafts.uname)}" placeholder="Name" /></label>` +
      `<button type="button" data-a="addUser">Person hinzufügen</button>` +
      `<label>Neue Gruppe <input data-f="gname" value="${esc(drafts.gname)}" placeholder="Gruppenname" /></label>` +
      `<button type="button" data-a="addGroup">Gruppe anlegen (alle Personen)</button>` +
      `<label>Beschreibung <input data-f="desc" value="${esc(drafts.desc)}" placeholder="Beschreibung" /></label>` +
      `<label>Betrag <input type="number" data-f="amount" value="${esc(drafts.amount)}" placeholder="Betrag" /></label>` +
      `<label>Bezahlt von <select data-f="payer">${opts(drafts.payer)}</select></label>` +
      `<button type="button" data-a="addExp">Ausgabe hinzufügen (gleichmäßig geteilt)</button>` +
      `<label>Zahlt <select data-f="pFrom">${opts(drafts.pFrom)}</select></label>` +
      `<label>Empfängt <select data-f="pTo">${opts(drafts.pTo)}</select></label>` +
      `<label>Betrag <input type="number" data-f="pAmt" value="${esc(drafts.pAmt)}" placeholder="Betrag" /></label>` +
      `<button type="button" data-a="addPay">Ausgleichszahlung</button>` +
      `</div><div>` +
      `<h2>Personen &amp; Gruppen</h2>` +
      `<p class="meta">Personen: ${esc(db.users.join(", ") || "—")} · Gruppen: ${esc(db.groups.map((g) => g.name).join(", ") || "—")}</p>` +
      `<h2>Salden (gezahlt minus Anteil)</h2>` +
      (db.users.length
        ? `<table><tr><th>Person</th><th>Saldo</th></tr>` +
          db.users.map((u) => `<tr><td>${esc(u)}</td><td>${balance(u).toFixed(2)}</td></tr>`).join("") + `</table>`
        : `<table><tr><td>—</td><td>—</td></tr></table>`) +
      `<h2>Ausgaben</h2>` +
      (db.expenses.length
        ? `<table><tr><th>Was</th><th>Betrag</th><th>Von</th><th>Geteilt mit</th></tr>` +
          db.expenses.map((x) => `<tr><td>${esc(x.desc)}</td><td>${x.amount.toFixed(2)}</td><td>${esc(x.payer)}</td><td>${esc(x.members.join(", "))}</td></tr>`).join("") + `</table>`
        : `<table><tr><td>—</td><td>—</td><td>—</td><td>—</td></tr></table>`) +
      `<h2>Ausgleichszahlungen</h2>` +
      (db.payments.length
        ? `<table><tr><th>Von → An</th><th>Betrag</th></tr>` +
          db.payments.map((p) => `<tr><td>${esc(p.from)} → ${esc(p.to)}</td><td>${p.amount.toFixed(2)}</td></tr>`).join("") + `</table>`
        : `<table><tr><td>—</td><td>—</td></tr></table>`) +
      `</div></div>`;
    el.querySelectorAll("[data-f]").forEach((n) => {
      const k = n.getAttribute("data-f");
      n.addEventListener("input", () => { drafts[k] = n.value; });
      n.addEventListener("change", () => { drafts[k] = n.value; });
    });
    const save = (d) => { db = d; storeSet("splitwise", d); render(); };
    el.querySelector('[data-a="addUser"]').addEventListener("click", () => {
      const n = drafts.uname.trim();
      if (!n || db.users.includes(n)) return;
      drafts.uname = "";
      save({ ...db, users: [...db.users, n] });
    });
    el.querySelector('[data-a="addGroup"]').addEventListener("click", () => {
      const n = drafts.gname.trim();
      if (!n) return;
      drafts.gname = "";
      save({ ...db, groups: [...db.groups, { name: n, members: db.users.slice() }] });
    });
    el.querySelector('[data-a="addExp"]').addEventListener("click", () => {
      const a = parseFloat(drafts.amount);
      if (!drafts.desc.trim() || !(a > 0) || !drafts.payer) return;
      const d = { desc: drafts.desc.trim(), amount: a };
      drafts.desc = ""; drafts.amount = "";
      save({ ...db, expenses: [...db.expenses, { desc: d.desc, amount: d.amount, payer: drafts.payer, members: db.users.slice(), date: Date.now() }] });
    });
    el.querySelector('[data-a="addPay"]').addEventListener("click", () => {
      const a = parseFloat(drafts.pAmt);
      if (!drafts.pFrom || !drafts.pTo || drafts.pFrom === drafts.pTo || !(a > 0)) return;
      drafts.pAmt = "";
      save({ ...db, payments: [...db.payments, { from: drafts.pFrom, to: drafts.pTo, amount: a, date: Date.now() }] });
    });
  }
  render();
}

/* ---------- Speedtest ---------- */
export function ViewSpeedtest(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<button type="button">Messung starten</button><div data-f="out"></div></div>`;
  const out = el.querySelector('[data-f="out"]');
  out.textContent = "Misst Ping und Download gegen diesen Server. Upload nur falls der Server POST annimmt.";
  const bust = (u) => u + (u.includes("?") ? "&" : "?") + "t=" + Date.now() + Math.random();
  function run() {
    out.textContent = "Messe …";
    const lines = [];
    const pings = [];
    function ping(i) {
      if (i >= 3) return download();
      const t0 = performance.now();
      fetch(bust("./catalog.json"), { cache: "no-store" }).then((r) => r.text()).then(() => {
        pings.push(performance.now() - t0);
        ping(i + 1);
      }).catch(() => { lines.push("Ping-Messung fehlgeschlagen."); out.textContent = lines.join("\n"); });
    }
    function download() {
      let total = 0;
      const t0 = performance.now(), rounds = 5;
      let done = 0;
      for (let i = 0; i < rounds; i++) {
        fetch(bust("./catalog.json"), { cache: "no-store" }).then((r) => r.arrayBuffer()).then((b) => {
          total += b.byteLength;
          if (++done === rounds) {
            const s = (performance.now() - t0) / 1000;
            const mbps = total * 8 / s / 1e6;
            lines.push("Ping (min/3): " + Math.min(...pings).toFixed(0) + " ms");
            lines.push("Download (" + (total / 1024).toFixed(0) + " KB in " + s.toFixed(2) + " s): " + mbps.toFixed(2) + " Mbps");
            upload();
          }
        }).catch(() => { lines.push("Download-Messung fehlgeschlagen."); out.textContent = lines.join("\n"); });
      }
    }
    function upload() {
      const payload = new Uint8Array(200 * 1024);
      for (let i = 0; i < payload.length; i++) payload[i] = i % 251;
      const t0 = performance.now();
      fetch(bust("./index.html"), { method: "POST", body: payload }).then(() => {
        const s = (performance.now() - t0) / 1000;
        lines.push("Upload (200 KB in " + s.toFixed(2) + " s): " + (200 * 8 / s / 1024).toFixed(2) + " Mbps");
        out.textContent = lines.join("\n");
      }).catch(() => {
        lines.push("Upload: vom Server abgewiesen (statisches Hosting nimmt kein POST an) — nicht messbar.");
        out.textContent = lines.join("\n");
      });
    }
    ping(0);
  }
  el.querySelector("button").addEventListener("click", run);
}

/* ---------- Sortier-Planer ---------- */
const SORTMAP = {
  ".jpg": "Bilder", ".jpeg": "Bilder", ".png": "Bilder", ".gif": "Bilder", ".webp": "Bilder",
  ".mp4": "Videos", ".mkv": "Videos", ".mov": "Videos", ".avi": "Videos",
  ".mp3": "Musik", ".wav": "Musik", ".flac": "Musik",
  ".zip": "Archive", ".rar": "Archive", ".7z": "Archive",
  ".pdf": "PDFs", ".docx": "Dokumente", ".xlsx": "Dokumente", ".pptx": "Dokumente", ".txt": "Textdateien",
  ".py": "Code", ".js": "Code", ".html": "Code", ".css": "Code",
  ".exe": "Programme", ".msi": "Programme",
};
export function ViewSorting(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<label>Dateien wählen (bleiben wo sie sind)<input type="file" multiple /></label>` +
    `<div data-f="res"><p class="meta">Keine Dateien gewählt.</p></div></div>`;
  const res = el.querySelector('[data-f="res"]');
  function escapePowerShell(s) {
    return String(s).replace(/`/g, "``").replace(/\$/g, "`$").replace(/"/g, '""');
  }
  function escapeSh(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\$/g, "\\$").replace(/`/g, "\\`");
  }
  function dl(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  el.querySelector('input[type="file"]').addEventListener("change", (e) => {
    const g = {}, seen = {};
    Array.from(e.target.files).forEach((f) => {
      const m = f.name.match(/(\.[^.]+)$/);
      const ext = m ? m[1].toLowerCase() : "";
      const folder = SORTMAP[ext] || "Unbekannt";
      let name = f.name, i = 1;
      const base = name.replace(/(\.[^.]+)$/, ""), suf = m ? m[1] : "";
      while (seen[folder + "/" + name]) { name = base + "_" + (i++) + suf; }
      seen[folder + "/" + name] = 1;
      (g[folder] = g[folder] || []).push(name);
    });
    const names = Object.keys(g).sort();
    if (!names.length) { res.innerHTML = `<p class="meta">Keine Dateien gewählt.</p>`; return; }
    let ps = '# Erzeugt von d5 Sortier-Planer (Quelle: utilities/sorting-script/sort.py)\n$basis = "E:\\Sortiert"\n';
    let sh = '# Erzeugt von d5 Sortier-Planer (Quelle: utilities/sorting-script/sort.py)\nbasis="$HOME/Sortiert"\n';
    names.forEach((k) => {
      ps += 'New-Item -ItemType Directory -Force -Path "$basis\\' + k + '" | Out-Null\n';
      sh += 'mkdir -p "$basis/' + k + '"\n';
      g[k].forEach((n) => {
        ps += 'Move-Item -LiteralPath "$basis\\' + escapePowerShell(n) + '" -Destination "$basis\\' + k + '\\' + escapePowerShell(n) + '" -ErrorAction SilentlyContinue\n';
        sh += 'mv "$basis/' + escapeSh(n) + '" "$basis/' + k + '/" 2>/dev/null\n';
      });
    });
    res.innerHTML = names.map((k) =>
      `<div><h2>${esc(k)} (${g[k].length})</h2><pre class="meta">${esc(g[k].join("\n"))}</pre></div>`
    ).join("") +
      `<div><button type="button" data-a="ps">sortieren.ps1 herunterladen</button> ` +
      `<button type="button" data-a="sh">sortieren.sh herunterladen</button></div>`;
    res.querySelector('[data-a="ps"]').addEventListener("click", () => dl("sortieren.ps1", ps));
    res.querySelector('[data-a="sh"]').addEventListener("click", () => dl("sortieren.sh", sh));
  });
}

/* ---------- ToDo ---------- */
export function ViewTodo(el) {
  let items = storeGet("todo", []);
  el.innerHTML = `<div class="tool-form">` +
    `<label>Aufgabe <input data-f="inp" placeholder="Neue Aufgabe" /></label>` +
    `<button type="button" data-a="add">Add</button>` +
    `<div data-f="list"></div></div>`;
  const inp = el.querySelector('[data-f="inp"]');
  const list = el.querySelector('[data-f="list"]');
  function render() {
    list.innerHTML = items.length ? items.map((t, i) =>
      `<article class="card"><p>${t.done ? `<s>${esc(t.title)}</s>` : esc(t.title)}</p>` +
      `<p class="meta"><button type="button" data-a="t" data-i="${i}">${t.done ? "Reopen" : "Fertig"}</button> ` +
      `<button type="button" data-a="e" data-i="${i}">Edit</button> ` +
      `<button type="button" data-a="d" data-i="${i}">Delete</button></p></article>`
    ).join("") : `<p class="meta">Keine Aufgaben. Lege oben eine an.</p>`;
    list.querySelectorAll("button[data-a]").forEach((b) => {
      b.addEventListener("click", () => act(parseInt(b.getAttribute("data-i"), 10), b.getAttribute("data-a")));
    });
  }
  function addIt() {
    if (!inp.value.trim()) return;
    items = [...items, { title: inp.value.trim(), done: false }];
    storeSet("todo", items);
    inp.value = "";
    render();
  }
  function act(i, a) {
    const next = items.slice();
    if (a === "d") next.splice(i, 1);
    else if (a === "t") next[i] = { ...next[i], done: !next[i].done };
    else {
      const v = prompt("Aufgabe bearbeiten:", next[i].title);
      if (v != null && v.trim()) next[i] = { ...next[i], title: v.trim() };
    }
    items = next; storeSet("todo", next);
    render();
  }
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") addIt(); });
  el.querySelector('[data-a="add"]').addEventListener("click", addIt);
  render();
}

/* ---------- NoteNest (AES-GCM) ---------- */
const ENC = new TextEncoder();
const DEC = new TextDecoder();
function keyFrom(p, salt) {
  return crypto.subtle.importKey("raw", ENC.encode(p), "PBKDF2", false, ["deriveKey"]).then((base) =>
    crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 50000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]));
}
function saltFor(n) {
  return n.salt ? unb64(n.salt) : ENC.encode("d5-notenest");
}
const b64 = (buf) => { const b = new Uint8Array(buf); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
const unb64 = (s) => { const bin = atob(s); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
export function ViewNotes(el) {
  let items = storeGet("notes", []);
  const plain = {};
  let out = "";
  el.innerHTML = `<div class="tool-form">` +
    `<label>Passwort <input type="password" data-f="pw" placeholder="Passwort (Schlüssel)" /></label>` +
    `<label>Titel <input data-f="title" placeholder="Titel" /></label>` +
    `<label>Inhalt <textarea data-f="body" placeholder="Inhalt"></textarea></label>` +
    `<button type="button" data-a="save">Verschlüsselt speichern</button>` +
    `<div data-f="list"></div></div>`;
  const pwI = el.querySelector('[data-f="pw"]');
  const titleI = el.querySelector('[data-f="title"]');
  const bodyI = el.querySelector('[data-f="body"]');
  const list = el.querySelector('[data-f="list"]');
  function render() {
    list.innerHTML = `<h2>${items.length} Notizen</h2>` +
      (out ? `<p>${esc(out)}</p>` : "") +
      items.map((n, i) =>
        `<article class="card"><h3>${esc(n.title)}</h3>` +
        `<p class="meta"><button type="button" data-a="dec" data-i="${i}">Entschlüsseln</button> ` +
        `<button type="button" data-a="del" data-i="${i}">Löschen</button></p>` +
        `<p class="meta">${esc(plain[i] || "🔒 verschlüsselt")}</p></article>`
      ).join("");
    list.querySelectorAll("button[data-a]").forEach((b) => {
      const i = parseInt(b.getAttribute("data-i"), 10);
      if (b.getAttribute("data-a") === "del") {
        b.addEventListener("click", () => {
          const next = items.slice(); next.splice(i, 1);
          items = next; storeSet("notes", next);
          render();
        });
      } else {
        b.addEventListener("click", () => {
          if (!pwI.value) { alert("Erst Passwort eingeben."); return; }
          const n = items[i];
          keyFrom(pwI.value, saltFor(n)).then((kk) =>
            crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(n.iv) }, kk, unb64(n.data))
          ).then((pt) => {
            plain[i] = DEC.decode(pt);
            render();
          }).catch(() => alert("Falsches Passwort oder beschädigte Notiz."));
        });
      }
    });
  }
  pwI.addEventListener("change", () => {
    if (!pwI.value) return;
    items = storeGet("notes", []);
    render();
  });
  el.querySelector('[data-a="save"]').addEventListener("click", () => {
    if (!pwI.value || !titleI.value.trim()) { out = "Passwort und Titel eingeben."; render(); return; }
    out = "";
    const salt = crypto.getRandomValues(new Uint8Array(16));
    keyFrom(pwI.value, salt).then((k) => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, ENC.encode(bodyI.value)).then((ct) => {
        items = [{ title: titleI.value.trim(), salt: b64(salt), iv: b64(iv), data: b64(ct) }, ...items];
        storeSet("notes", items);
        titleI.value = ""; bodyI.value = "";
        render();
      });
    });
  });
  render();
}

/* ---------- Edge-Payload-Decoder ---------- */
export function ViewDataopt(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<label>Kompakt-Payload <textarea placeholder='{"i":"…","a":"…","x":{"a":…,"b":…,"c":…},"d":"YYMMDDHHMMSS","p":…,"f":[0/1,0/1,0/1]}'></textarea></label>` +
    `<button type="button">Dekodieren</button><div data-f="out"></div></div>`;
  const ta = el.querySelector("textarea");
  const out = el.querySelector('[data-f="out"]');
  el.querySelector("button").addEventListener("click", () => {
    let o;
    try { o = JSON.parse(ta.value); } catch { out.textContent = "Kein gültiges JSON."; return; }
    const d = String(o.d || "");
    const ts = d.length === 12
      ? "20" + d.slice(0, 2) + "-" + d.slice(2, 4) + "-" + d.slice(4, 6) + " " + d.slice(6, 8) + ":" + d.slice(8, 10) + ":" + d.slice(10, 12)
      : String(o.d);
    out.textContent = "Gerät: " + o.i + "\nStandort: " + o.a + "\nBehälter Farbe/Braun/Weiß: " +
      (o.x && o.x.a) + "/" + (o.x && o.x.b) + "/" + (o.x && o.x.c) +
      "\nZeit: " + ts + "\nBatterie: " + o.p + " %\nVoll: Farbe=" + (o.f && o.f[0]) +
      " Braun=" + (o.f && o.f[1]) + " Weiß=" + (o.f && o.f[2]);
  });
}
