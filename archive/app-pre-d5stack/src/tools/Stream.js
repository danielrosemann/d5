/* Stream Studio — lokales Twitch-artiges Streaming. Vanilla, no framework. */
import { storeGet, storeSet, esc } from "../store.js";

const P = "d5stream_";
function sload(k, d) {
  try { const v = JSON.parse(localStorage.getItem(P + k)); return v == null ? d : v; }
  catch { return d; }
}
function ssave(k, v) {
  try { localStorage.setItem(P + k, JSON.stringify(v)); return true; }
  catch { return false; }
}
function sid() { return "st" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function gme() { try { return sessionStorage.getItem("d5:session") || ""; } catch { return ""; } }
function nameColor(n) {
  let h = 0;
  for (let i = 0; i < n.length; i++) h = ((h * 31) + n.charCodeAt(i)) >>> 0;
  return "hsl(" + (h % 360) + ",70%,45%)";
}
const EMOTES = {
  Kappa: "😎", PogChamp: "😲", LUL: "😂", KEKW: "🤣", FeelsGoodMan: "🐸👍",
  FeelsBadMan: "🐸👎", MonkaS: "😰", PepeHands: "😭", HYPE: "🎉", F: "🇫",
  EZ: "😏", GG: "🤝", RIP: "⚰️", POGGERS: "🤩"
};
function emoteify(html) {
  return String(html).split(/(<[^>]*>)/g).map((part, i) => {
    if (i % 2 === 1) return part;
    Object.keys(EMOTES).forEach((code) => { part = part.split(code).join(EMOTES[code]); });
    return part;
  }).join("");
}
function vipOf(nm) { return sload("vips", []).indexOf(nm) >= 0; }
function chatLevel(nm) {
  const c = (sload("counts", {})[nm] || 0);
  if (c >= 200) return ' <span class="badge">👑 Stammgast</span>';
  if (c >= 50) return ' <span class="badge">💎 aktiv</span>';
  if (c >= 10) return ' <span class="badge">⭐ bekannt</span>';
  return '';
}
function chatLine(m) {
  return "<button type=\"button\" data-ucc=\"" + esc(m.name) + "\" style=\"background:none;border:none;padding:0;cursor:pointer;color:" + nameColor(m.name) + ";font-weight:bold\">" + esc(m.name) + "</button>" +
    (m.mod ? " <span class=\"badge\">mod</span>" : "") +
    (vipOf(m.name) ? " <span class=\"badge\">💠</span>" : "") + chatLevel(m.name) +
    " <span class=\"meta\">" + esc(new Date(m.ts).toLocaleTimeString()) + "</span><br>" +
    emoteify(esc(m.text));
}

export function ViewStream(el) {
  let chan = sload("chan", { title: "d5 Live", category: "Just Chatting" });
  let live = sload("live", { on: false, startedAt: 0 });
  let chatName = gme();
  let chatMsgV = "";
  let audioOnly = false;
  let camOn = false;
  let outV = "";
  let schedName = "", schedCat = "", schedAt = "";
  let selUser = null;
  let chatFindV = "";
  let termIn = "";
  let stream = null, rec = null, recChunks = [], recMime = "video/webm", recStart = 0;
  let upTimer = null, earnTimer = null;
  const me = gme();
  const lastSent = {};
  // Views zaehlen (echte lokale Kanalaufrufe)
  try {
    const vv = parseInt(localStorage.getItem(P + "views") || "0", 10) || 0;
    localStorage.setItem(P + "views", JSON.stringify(vv + 1));
  } catch { /* ignore */ }
  const views = () => sload("views", 0);
  const stats = () => sload("stats", { streams: 0, liveMinutes: 0, chats: 0 });
  const chat = () => { const v = sload("chat", []); return Array.isArray(v) ? v : []; };
  const vods = () => { const v = sload("vods", []); return Array.isArray(v) ? v : []; };
  const sched = () => { const v = sload("sched", []); return Array.isArray(v) ? v : []; };
  const followers = () => { const v = sload("streamfollows", []); return Array.isArray(v) ? v : []; };
  const holdList = () => { const v = sload("holds", []); return Array.isArray(v) ? v : []; };
  const modTerms = () => { const v = sload("automod", []); return Array.isArray(v) ? v : []; };
  const pred = () => sload("streampred", null);
  const poll = () => sload("streampoll", null);
  const slow = () => sload("slow", 0);
  const myName = () => (chatName.trim() || me || "Gast").slice(0, 30);
  const myPoints = () => (sload("points", {})[myName()] || 0);
  function hasCam() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== "undefined");
  }
  function stopTracks() {
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    if (videoEl) { try { videoEl.srcObject = null; } catch { /* ignore */ } }
    camOn = false;
  }
  function armUptime() {
    if (upTimer) { clearInterval(upTimer); upTimer = null; }
    if (!live.on) return;
    upTimer = setInterval(() => {
      if (!live.on) { clearInterval(upTimer); upTimer = null; return; }
      paint();
      checkExpiry();
    }, 1000);
  }
  let hype = null;
  const hypeWin = [];
  function hypeHit() {
    const now = Date.now();
    while (hypeWin.length && now - hypeWin[0] > 60000) hypeWin.shift();
    hypeWin.push(now);
    if (hype && now > hype.until) hype = null;
    if (!hype && hypeWin.length >= 10) {
      hype = { level: 1, until: now + 300000 };
      botSay("🚂 HYPE-ZUG Level 1! Weiter chatten für Level 2!");
      return;
    }
    if (hype && hype.level < 5 && hypeWin.length >= (hype.level + 1) * 15) {
      hype.level++;
      hype.until = now + 300000;
      botSay("🚂 HYPE-ZUG Level " + hype.level + "!");
    }
  }
  function addPoints(nm, n) { const p = sload("points", {}); p[nm] = Math.max(0, (p[nm] || 0) + n); ssave("points", p); return p[nm]; }
  function isVip(nm) { return sload("vips", []).indexOf(nm) >= 0; }
  function owner() { return me; }
  function isMod(nm) {
    if (nm && nm === owner() && owner() !== "") return true;
    return sload("mods", []).indexOf(nm) >= 0;
  }
  function setOut(t) { outV = t; paint(); }
  function bump() { paint(); }
  function persistLive(v) { try { storeSet("live", v); } catch { /* ignore */ } }
  function botSay(text) {
    const c = sload("chat", []);
    c.push({ id: sid(), name: "Nachtbot", text, ts: Date.now(), mod: true });
    ssave("chat", c.slice(-150));
    const st = stats();
    st.chats++;
    ssave("stats", st);
    paint();
  }
  function pushChat(nm, text, mod) {
    const c = sload("chat", []);
    c.push({ id: sid(), name: nm, text: text.slice(0, 500), ts: Date.now(), mod: !!mod });
    ssave("chat", c.slice(-150));
    const st = stats();
    st.chats++;
    ssave("stats", st);
    const counts = sload("counts", {});
    counts[nm] = (counts[nm] || 0) + 1;
    ssave("counts", counts);
    addPoints(nm, 2);
    hypeHit();
    paint();
  }
  function saveVod(blob, title, durSec, markers) {
    if (!blob || !blob.size) { setOut("Leere Aufnahme, nichts gespeichert."); return; }
    if (blob.size > 8000000) {
      setOut("VOD zu groß für localStorage (" + Math.round(blob.size / 1048576) + " MB) — verworfen.");
      return;
    }
    const fr = new FileReader();
    fr.onload = () => {
      const v = vods();
      v.unshift({ id: sid(), title, ts: Date.now(), dur: durSec || 0, src: String(fr.result), markers: markers || [] });
      if (!ssave("vods", v.slice(0, 10))) setOut("Speicher voll — VOD verworfen.");
      else { setOut("VOD gespeichert."); paint(); }
    };
    fr.readAsDataURL(blob);
  }
  function startRec() {
    recChunks = [];
    try { rec = new MediaRecorder(stream); recMime = rec.mimeType || "video/webm"; }
    catch { rec = null; return false; }
    recStart = Date.now();
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) recChunks.push(ev.data); };
    try { rec.start(1000); } catch { rec = null; return false; }
    return true;
  }
  function stopRec() {
    if (!rec) return null;
    const dur = Math.round((Date.now() - recStart) / 1000);
    try { rec.stop(); } catch { /* ignore */ }
    const chunks = recChunks; rec = null;
    if (!chunks.length) return null;
    return { blob: new Blob(chunks, { type: recMime }), dur };
  }
  async function ensureStream() {
    if (stream) return true;
    if (!hasCam()) { setOut("Kamera/Mikrofon werden von diesem Browser nicht unterstützt."); return false; }
    try {
      stream = await navigator.mediaDevices.getUserMedia(audioOnly ? { audio: true } : { video: true, audio: true });
      if (videoEl) { try { videoEl.srcObject = stream; videoEl.play(); } catch { /* ignore */ } }
      camOn = true;
      paint();
      return true;
    } catch { setOut("Kamera/Mikrofon verweigert oder nicht verfügbar."); return false; }
  }
  function toggleCam() {
    if (stream) {
      stopTracks();
      setOut("Vorschau aus.");
      return;
    }
    ensureStream().then((ok) => { if (ok) setOut(audioOnly ? "Mikrofon aktiv (nur Audio)." : "Vorschau aktiv."); });
  }
  function toggleLive() {
    if (live.on) {
      const mins = Math.round((Date.now() - live.startedAt) / 60000);
      const st = stats();
      st.liveMinutes += mins;
      ssave("stats", st);
      const fin = stopRec();
      live = { on: false, startedAt: 0 };
      persistLive(live);
      stopTracks();
      const mks = sload("streammarkers", []);
      ssave("streammarkers", []);
      if (fin) saveVod(fin.blob, chan.title + " (VOD)", fin.dur, mks);
      else setOut("Stream beendet (keine Aufnahme).");
      paint();
      return;
    }
    ensureStream().then((ok) => {
      if (!ok) return;
      live = { on: true, startedAt: Date.now() };
      persistLive(live);
      ssave("streammarkers", []);
      const st = stats();
      st.streams++;
      ssave("stats", st);
      if (!startRec()) setOut("Live! (Aufnahme fehlgeschlagen — kein VOD.)");
      else setOut("Live! Aufnahme läuft.");
      armUptime();
      paint();
    });
  }
  function takeClip() {
    if (!stream) { setOut("Erst Kamera starten, dann Clip aufnehmen."); return; }
    let r;
    const chunks = [];
    try { r = new MediaRecorder(stream); } catch { setOut("Clip fehlgeschlagen."); return; }
    r.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    r.onstop = () => {
      if (!chunks.length) { setOut("Clip leer."); return; }
      saveVod(new Blob(chunks, { type: r.mimeType || "video/webm" }), chan.title + " (Clip)", 30);
    };
    try { r.start(1000); } catch { setOut("Clip fehlgeschlagen."); return; }
    setOut("Clip läuft (30s)…");
    setTimeout(() => { try { r.stop(); } catch { /* ignore */ } }, 30000);
  }
  function handleCmd(nm, raw, mod) {
    const parts = raw.trim().split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const rest = raw.slice(parts[0].length).trim();
    const needMod = ["/slow", "/slowoff", "/ban", "/unban", "/timeout", "/mod", "/unmod", "/title", "/category", "/vip", "/unvip", "/predict", "/resolve", "/refund", "/poll", "/endpoll", "/marker"].indexOf(cmd) >= 0;
    if (needMod && !mod) { setOut("Nur für Mods."); return true; }
    if (cmd === "/slow") {
      const n = parseInt(parts[1], 10);
      if (!n || n < 1 || n > 300) { setOut("/slow <Sekunden 1-300>"); return true; }
      ssave("slow", n); botSay("Langsamer Modus: " + n + "s (von " + nm + ")");
      return true;
    }
    if (cmd === "/slowoff") { ssave("slow", 0); botSay("Langsamer Modus aus."); return true; }
    if (cmd === "/ban" || cmd === "/timeout") {
      const target = parts[1];
      if (!target) { setOut(cmd + " <Name> [Minuten]"); return true; }
      const mins = cmd === "/ban" ? 0 : (parseInt(parts[2], 10) || 10);
      const bans = sload("bans", []).filter((b) => b.name !== target);
      bans.push({ name: target, until: mins === 0 ? 0 : Date.now() + mins * 60000 });
      ssave("bans", bans);
      botSay(target + (mins === 0 ? " wurde gebannt." : " Timeout für " + mins + " Min."));
      return true;
    }
    if (cmd === "/unban") {
      ssave("bans", sload("bans", []).filter((b) => b.name !== parts[1]));
      botSay(parts[1] + " entbannt.");
      return true;
    }
    if (cmd === "/mod" || cmd === "/unmod") {
      if (nm !== owner() || owner() === "") { setOut("Nur für den Kanalbesitzer (Login Demo)."); return true; }
      let mods = sload("mods", []);
      if (cmd === "/mod") { if (parts[1] && mods.indexOf(parts[1]) < 0) mods.push(parts[1]); }
      else mods = mods.filter((m) => m !== parts[1]);
      ssave("mods", mods);
      botSay(parts[1] + (cmd === "/mod" ? " ist jetzt Mod." : " ist kein Mod mehr."));
      return true;
    }
    if (cmd === "/title") {
      if (!rest) { setOut("/title <Text>"); return true; }
      chan = { ...chan, title: rest.slice(0, 80) };
      ssave("chan", chan);
      botSay("Titel: " + chan.title);
      paint();
      return true;
    }
    if (cmd === "/category") {
      if (!rest) { setOut("/category <Text>"); return true; }
      chan = { ...chan, category: rest.slice(0, 40) };
      ssave("chan", chan);
      botSay("Kategorie: " + chan.category);
      paint();
      return true;
    }
    if (cmd === "!uptime") {
      botSay(live.on
        ? "Live seit " + Math.floor((Date.now() - live.startedAt) / 60000) + " Min — " + chan.title
        : "Gerade offline. Nächster Stream: siehe Planung.");
      return true;
    }
    if (cmd === "!title") { botSay(chan.title + " · " + chan.category); return true; }
    if (cmd === "!so") {
      if (!rest) { setOut("!so <Name>"); return true; }
      botSay("Schaut bei " + rest.slice(0, 40) + " vorbei! 🎉");
      return true;
    }
    if (cmd === "!clip") {
      if (!stream) { botSay("Kein aktiver Stream für Clips."); return true; }
      botSay("Clip läuft (30s)…");
      takeClip();
      return true;
    }
    if (cmd === "/vip" || cmd === "/unvip") {
      if (nm !== owner() || owner() === "") { setOut("Nur für den Kanalbesitzer (Login Demo)."); return true; }
      let vips = sload("vips", []);
      if (cmd === "/vip") { if (parts[1] && vips.indexOf(parts[1]) < 0) vips.push(parts[1]); }
      else vips = vips.filter((m) => m !== parts[1]);
      ssave("vips", vips);
      botSay(parts[1] + (cmd === "/vip" ? " ist jetzt VIP. 💠" : " ist kein VIP mehr."));
      return true;
    }
    if (cmd === "!points") {
      botSay(nm + ": " + ((sload("points", {})[nm]) || 0) + " Punkte. (+2 pro Nachricht, +10 pro Minute)");
      return true;
    }
    if (cmd === "/redeem") {
      const rw = (parts[1] || "").toLowerCase();
      if (rw === "highlight") {
        const bal = (sload("points", {})[nm]) || 0;
        if (bal < 50) { setOut("Braucht 50 Punkte (du hast " + bal + ")."); return true; }
        addPoints(nm, -50);
        const cc = sload("chat", []);
        const mine2 = cc.filter((m) => m.name === nm);
        if (mine2.length) { ssave("hl", mine2[mine2.length - 1].id); botSay(nm + " hebt eine Nachricht hervor. ✨"); }
        else botSay("Schreib erst eine Nachricht, dann /redeem highlight.");
        return true;
      }
      if (rw === "slowmo") {
        const bal = (sload("points", {})[nm]) || 0;
        if (bal < 200) { setOut("Braucht 200 Punkte (du hast " + bal + ")."); return true; }
        addPoints(nm, -200);
        const prevSlow = sload("slow", 0);
        ssave("slow", 15);
        botSay(nm + " löst Slow-Mo (15s) für 60 Sekunden aus! 🐌");
        setTimeout(() => { ssave("slow", prevSlow); }, 60000);
        return true;
      }
      setOut("/redeem highlight (50) | slowmo (200)");
      return true;
    }
    if (cmd === "/predict") {
      if (!mod) { setOut("Nur für Mods."); return true; }
      const pm = raw.match(/^\/predict\s+"([^"]+)"\s+"([^"]+)"\s+"([^"]+)"(?:\s+(\d+))?/);
      if (!pm) { setOut('/predict "Frage" "A" "B" [Minuten 1-5]'); return true; }
      const mins = Math.min(5, Math.max(1, parseInt(pm[4] || "2", 10) || 2));
      ssave("streampred", { id: sid(), q: pm[1].slice(0, 140), opts: [{ t: pm[2].slice(0, 60), pool: 0 }, { t: pm[3].slice(0, 60), pool: 0 }], bets: {}, endsAt: Date.now() + mins * 60000, by: nm, open: true });
      botSay("🔮 Vorhersage: " + pm[1] + " — 1) " + pm[2] + "  2) " + pm[3] + " — !bet <1|2> <Punkte> (" + mins + " Min)");
      return true;
    }
    if (cmd === "!bet") {
      const prd = sload("streampred", null);
      if (!prd || !prd.open) { setOut("Keine offene Vorhersage."); return true; }
      if (Date.now() > prd.endsAt) { closePred(); setOut("Vorhersage ist zu."); return true; }
      const oi = parseInt(parts[1], 10), amt = parseInt(parts[2], 10);
      if ((oi !== 1 && oi !== 2) || !amt || amt < 1) { setOut("!bet <1|2> <Punkte>"); return true; }
      const have = (sload("points", {})[nm]) || 0;
      if (have < amt) { setOut("Nur " + have + " Punkte."); return true; }
      if (prd.bets[nm]) { setOut("Du hast schon gesetzt."); return true; }
      addPoints(nm, -amt);
      prd.bets[nm] = { idx: oi - 1, amt };
      prd.opts[oi - 1].pool += amt;
      ssave("streampred", prd);
      botSay(nm + " setzt " + amt + " auf „" + prd.opts[oi - 1].t + "“.");
      return true;
    }
    if (cmd === "/resolve" || cmd === "/refund") {
      if (!mod) { setOut("Nur für Mods."); return true; }
      const pr = sload("streampred", null);
      if (!pr || !pr.open) { setOut("Keine offene Vorhersage."); return true; }
      const win = parseInt(parts[1], 10) - 1;
      const names = Object.keys(pr.bets);
      if (cmd === "/refund" || win < 0 || win > 1) {
        names.forEach((u) => addPoints(u, pr.bets[u].amt));
        botSay("Vorhersage abgebrochen — Einsätze zurück.");
      } else {
        let totWin = 0, totLose = 0;
        names.forEach((u) => { if (pr.bets[u].idx === win) totWin += pr.bets[u].amt; else totLose += pr.bets[u].amt; });
        names.forEach((u) => {
          if (pr.bets[u].idx === win) {
            const share = totWin ? Math.floor(pr.bets[u].amt / totWin * totLose) : 0;
            addPoints(u, pr.bets[u].amt + share);
          }
        });
        botSay("🏆 „" + pr.opts[win].t + "“ gewinnt! (" + pr.q + ")");
      }
      pr.open = false;
      ssave("streampred", pr);
      return true;
    }
    if (cmd === "/poll") {
      if (!mod) { setOut("Nur für Mods."); return true; }
      const plm = raw.match(/^\/poll\s+"([^"]+)"((?:\s+"[^"]+"){2,4})(?:\s+(\d+))?/);
      if (!plm) { setOut('/poll "Frage" "A" "B" ["C" "D"] [Sek 30-300]'); return true; }
      const popts = (plm[2].match(/"[^"]+"/g) || []).map((s) => s.slice(1, -1).slice(0, 60));
      if (popts.length < 2) { setOut("Mindestens 2 Optionen."); return true; }
      const psec = Math.min(300, Math.max(30, parseInt(plm[3] || "60", 10) || 60));
      ssave("streampoll", { id: sid(), q: plm[1].slice(0, 140), opts: popts.map((t) => ({ t, v: 0 })), voters: {}, endsAt: Date.now() + psec * 1000 });
      botSay("📊 Umfrage: " + plm[1] + " — abstimmen mit Klick (" + psec + "s)");
      return true;
    }
    if (cmd === "/endpoll") {
      if (!mod) { setOut("Nur für Mods."); return true; }
      closePoll(true);
      return true;
    }
    if (cmd === "/marker") {
      if (!mod) { setOut("Nur für Mods."); return true; }
      if (!live.on) { setOut("Nur live möglich."); return true; }
      const mk = sload("streammarkers", []);
      mk.push({ off: Math.round((Date.now() - live.startedAt) / 1000), note: rest.slice(0, 80) });
      ssave("streammarkers", mk);
      botSay("🔖 Marker gesetzt" + (rest ? ": " + rest.slice(0, 80) : "") + ".");
      return true;
    }
    if (raw[0] === "/") { setOut("Unbekannter Befehl: " + cmd); return true; }
    return false;
  }
  function closePred() {
    const pr = sload("streampred", null);
    if (!pr || !pr.open) return;
    Object.keys(pr.bets).forEach((u) => addPoints(u, pr.bets[u].amt));
    pr.open = false;
    ssave("streampred", pr);
    botSay("Vorhersage zu — Einsätze zurück.");
  }
  function closePoll(manual) {
    const po = sload("streampoll", null);
    if (!po) return;
    botSay("📊 Ergebnis (" + po.q + "): " + po.opts.map((o) => o.t + " " + o.v).join(" · "));
    ssave("streampoll", null);
  }
  function checkExpiry() {
    const pr = sload("streampred", null);
    if (pr && pr.open && Date.now() > pr.endsAt) closePred();
    const po = sload("streampoll", null);
    if (po && Date.now() > po.endsAt) closePoll(false);
  }
  function sendChat() {
    const nm = (chatName.trim() || me || "Gast").slice(0, 30);
    const txt = chatMsgV.trim();
    if (!txt) return;
    const mod = isMod(nm);
    if (txt.length > 500) { setOut("Maximal 500 Zeichen."); return; }
    const ban = sload("bans", []).find((b) => b.name === nm);
    if (ban && (ban.until === 0 || ban.until > Date.now())) {
      setOut(ban.until === 0 ? "Du bist gebannt." : "Timeoutet bis " + new Date(ban.until).toLocaleTimeString() + ".");
      return;
    }
    if (handleCmd(nm, txt, mod)) { chatMsgV = ""; msgI.value = ""; paint(); return; }
    const sl = sload("slow", 0);
    if (sl > 0 && !mod && !isVip(nm)) {
      const last = lastSent[nm] || 0;
      if (Date.now() - last < sl * 1000) {
        setOut("Langsamer Modus: noch " + Math.ceil((sl * 1000 - (Date.now() - last)) / 1000) + "s warten.");
        return;
      }
      lastSent[nm] = Date.now();
    }
    if (sload("folonly", false) && !mod && !isVip(nm)) {
      if (followers().indexOf(nm) < 0) { setOut("Follower-Only-Chat: erst Kanal folgen (Button oben)."); return; }
    }
    const terms = sload("automod", []);
    const bad = !mod && !isVip(nm) && terms.find((t) => t && txt.toLowerCase().indexOf(t) >= 0);
    if (bad) {
      const holds = sload("holds", []);
      holds.push({ id: sid(), name: nm, text: txt.slice(0, 500), ts: Date.now() });
      ssave("holds", holds.slice(-50));
      chatMsgV = ""; msgI.value = "";
      setOut("AutoMod: Nachricht enthält „" + bad + "“ — zur Freigabe gehalten.");
      return;
    }
    pushChat(nm, txt, mod);
    chatMsgV = ""; msgI.value = "";
    paint();
  }
  function fmtDur(s) {
    s = s | 0;
    const mm = Math.floor(s / 60), ss = s % 60;
    return mm + ":" + (ss < 10 ? "0" : "") + ss;
  }
  function uptime() {
    const sec = Math.floor((Date.now() - live.startedAt) / 1000);
    const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
    return hh + ":" + (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss;
  }
  function setTitle(v) {
    chan = { ...chan, title: v.slice(0, 80) || "d5 Live" };
    ssave("chan", chan); paint();
  }
  function setCategory(v) {
    chan = { ...chan, category: v.slice(0, 40) || "Just Chatting" };
    ssave("chan", chan); paint();
  }
  el.innerHTML = `<div class="tool-form">` +
    `<p><label>Titel <input data-f="title" /></label> <label>Kategorie <input data-f="cat" /></label></p>` +
    `<p class="meta" data-f="live"></p>` +
    `<p class="meta"><button type="button" data-f="follow"></button> <span data-f="followmeta"></span></p>` +
    `<video data-f="video" width="480" muted playsinline style="max-width: 100%; background: #000;"></video>` +
    `<div><button type="button" data-f="cam"></button> ` +
    `<label><input type="checkbox" data-f="audio" /> Nur Audio</label> ` +
    `<button type="button" data-f="livebtn"></button> ` +
    `<button type="button" data-f="clip">Clip (30s)</button></div>` +
    `<div data-f="out"></div>` +
    `<h3>Chat</h3>` +
    `<p class="meta" data-f="chatmeta"></p>` +
    `<p><input data-f="find" placeholder="Chat durchsuchen" /></p>` +
    `<div data-f="chatlist" style="max-height: 320px; overflow: auto;"></div>` +
    `<div><input data-f="name" placeholder="Name" style="width: 110px;" /> ` +
    `<input data-f="msg" placeholder="Nachricht (Enter = senden)" style="width: 220px;" /> ` +
    `<button type="button" data-f="send">Senden</button></div>` +
    `<div data-f="emotes"></div>` +
    `<div data-f="pred"></div><div data-f="poll"></div>` +
    `<h3>Moderation</h3>` +
    `<div><input data-f="term" placeholder="Blockierter Begriff" /> ` +
    `<button type="button" data-f="banword">Wort sperren</button> ` +
    `<button type="button" data-f="folonly"></button></div>` +
    `<p class="meta" data-f="terms"></p>` +
    `<div data-f="holds"></div>` +
    `<div data-f="user"></div>` +
    `<h3>Videos (VODs &amp; Clips)</h3><div data-f="vods"></div>` +
    `<h3>Streamplan</h3>` +
    `<div><input data-f="sname" placeholder="Titel" /> ` +
    `<input data-f="scat" placeholder="Kategorie" /> ` +
    `<input type="datetime-local" data-f="sat" /> ` +
    `<button type="button" data-f="plan">Planen</button></div>` +
    `<div data-f="sched"></div>` +
    `<h3>Dashboard</h3><p class="meta" data-f="dash"></p></div>`;
  const q = (s) => el.querySelector(`[data-f="${s}"]`);
  const titleI = q("title"), catI = q("cat"), videoEl = q("video"), msgI = q("msg");
  function paint() {
    if (document.activeElement !== titleI) titleI.value = chan.title;
    if (document.activeElement !== catI) catI.value = chan.category;
    q("live").innerHTML = live.on
      ? `<span class="badge">● LIVE</span> ${esc(chan.title)} · ${esc(chan.category)} · ${esc(uptime())}`
      : `Offline — ${esc(chan.title)} · ${esc(chan.category)}`;
    const fl = followers();
    q("follow").textContent = fl.indexOf(myName()) >= 0 ? "Entfolgen" : "Folgen";
    q("followmeta").textContent = `${fl.length} Follower (lokal) · ${myPoints()} Punkte${hype ? ` · 🚂 HYPE ${hype.level}` : ""}`;
    q("cam").textContent = camOn ? "Kamera aus" : "Kamera an";
    q("livebtn").textContent = live.on ? "Stream beenden" : "Live gehen";
    q("audio").checked = audioOnly;
    q("out").textContent = outV;
    const sl = slow();
    q("chatmeta").textContent = (sl > 0 ? "Langsamer Modus: " + sl + "s" : "Chat: Emotes mit Klick einfügen. Mod-Befehle: /slow /ban /timeout /mod /title — Bot: !uptime !so !clip") + (hype ? " · 🚂 HYPE " + hype.level : "");
    const f = chatFindV.trim().toLowerCase();
    const list = f ? chat().filter((m) => m.text.toLowerCase().indexOf(f) >= 0 || m.name.toLowerCase().indexOf(f) >= 0) : chat();
    const hl = sload("hl", null);
    q("chatlist").innerHTML = list.length === 0
      ? `<p class="meta">Noch keine Nachrichten. Schreib die erste!</p>`
      : list.slice(-60).map((m) => hl && m.id === hl
        ? `<div style="background: #3a3000; border-radius: 8px;"><p>${chatLine(m)}</p></div>`
        : `<p>${chatLine(m)}</p>`).join("");
    const p = pred();
    if (p && p.open) {
      const left = Math.max(0, Math.round((p.endsAt - Date.now()) / 1000));
      q("pred").innerHTML = `<div class="card"><p><strong>🔮 ${esc(p.q)}</strong> <span class="meta">noch ${left}s · ${Object.keys(p.bets).length} Tipps</span></p>` +
        p.opts.map((o, i) => `<p>${i + 1}) ${esc(o.t)} — Pool ${o.pool}</p>`).join("") +
        `<p class="meta">Tippen: !bet &lt;1|2&gt; &lt;Punkte&gt;</p></div>`;
    } else q("pred").innerHTML = "";
    const po = poll();
    if (po) {
      if (Date.now() > po.endsAt) { closePoll(false); q("poll").innerHTML = ""; }
      else {
        const left = Math.max(0, Math.round((po.endsAt - Date.now()) / 1000));
        const nm = myName();
        const voted = po.voters[nm];
        q("poll").innerHTML = `<div class="card"><p><strong>📊 ${esc(po.q)}</strong> <span class="meta">noch ${left}s</span></p>` +
          po.opts.map((o, i) => {
            const total = po.opts.reduce((a, x) => a + x.v, 0);
            const pct = total ? Math.round(o.v * 100 / total) : 0;
            return `<p>${esc(o.t)} — ${pct}% (${o.v})` +
              (voted == null ? ` <button type="button" data-vote="${i}">Stimmen</button>` : (voted === i ? " ◉" : "")) + `</p>`;
          }).join("") + `</div>`;
        q("poll").querySelectorAll("[data-vote]").forEach((b) => {
          b.addEventListener("click", () => {
            const all = sload("streampoll", null);
            if (!all || Date.now() > all.endsAt) return;
            if (all.voters[nm] != null) return;
            all.opts[parseInt(b.getAttribute("data-vote"), 10)].v++;
            all.voters[nm] = parseInt(b.getAttribute("data-vote"), 10);
            ssave("streampoll", all); paint();
          });
        });
      }
    } else q("poll").innerHTML = "";
    q("folonly").textContent = "Follower-Only: " + (sload("folonly", false) ? "an" : "aus");
    q("terms").textContent = "AutoMod-Begriffe: " + (modTerms().join(", ") || "keine");
    const holds = holdList();
    q("holds").innerHTML = holds.length === 0
      ? `<p class="meta">Freigabe-Queue leer.</p>`
      : holds.map((h) => `<p><strong>${esc(h.name)}</strong>: ${esc(h.text)} ` +
        `<button type="button" data-ok="${h.id}">OK</button> ` +
        `<button type="button" data-no="${h.id}">Weg</button></p>`).join("");
    q("holds").querySelectorAll("[data-ok]").forEach((b) => {
      b.addEventListener("click", () => {
        if (!isMod(myName())) { setOut("Nur für Mods."); return; }
        const all = sload("holds", []);
        const it = all.find((x) => x.id === b.getAttribute("data-ok"));
        ssave("holds", all.filter((x) => x.id !== b.getAttribute("data-ok")));
        if (it) pushChat(it.name, it.text, isMod(it.name));
        paint();
      });
    });
    q("holds").querySelectorAll("[data-no]").forEach((b) => {
      b.addEventListener("click", () => {
        if (!isMod(myName())) { setOut("Nur für Mods."); return; }
        ssave("holds", sload("holds", []).filter((x) => x.id !== b.getAttribute("data-no")));
        paint();
      });
    });
    if (!selUser) q("user").innerHTML = "";
    else {
      const nm = selUser;
      const all = chat().filter((m) => m.name === nm);
      const pts = (sload("points", {})[nm] || 0);
      q("user").innerHTML = `<div class="card"><h3>${esc(nm)}</h3>` +
        `<p class="meta">${all.length} Nachrichten · ${pts} Punkte${isMod(nm) ? " · Mod" : ""}${vipOf(nm) ? " · 💠 VIP" : ""}</p>` +
        `<p class="meta">${esc(all.slice(-3).map((m) => m.text.slice(0, 50)).join(" · "))}</p>` +
        `<p><button type="button" data-u="to">Timeout 10m</button> ` +
        `<button type="button" data-u="ban">Bann</button> ` +
        `<button type="button" data-u="unban">Entbannen</button> ` +
        `<button type="button" data-u="vip">VIP an/aus</button> ` +
        `<button type="button" data-u="del">Nachrichten löschen</button> ` +
        `<button type="button" data-u="x">x</button></p></div>`;
      q("user").querySelectorAll("[data-u]").forEach((b) => {
        b.addEventListener("click", () => {
          const a = b.getAttribute("data-u");
          const actor = myName();
          if (a === "x") { selUser = null; paint(); return; }
          if (a === "vip") {
            if (actor !== owner() || owner() === "") { setOut("Nur für den Kanalbesitzer (Login Demo)."); return; }
            let vips = sload("vips", []);
            if (vips.indexOf(nm) >= 0) vips = vips.filter((x) => x !== nm); else vips.push(nm);
            ssave("vips", vips);
            botSay(nm + (vips.indexOf(nm) >= 0 ? " ist jetzt VIP. 💠" : " ist kein VIP mehr."));
            return;
          }
          if (!isMod(actor)) { setOut("Nur für Mods."); return; }
          if (a === "to") {
            const bans = sload("bans", []).filter((bb) => bb.name !== nm);
            bans.push({ name: nm, until: Date.now() + 600000 });
            ssave("bans", bans);
            botSay(nm + " Timeout für 10 Min. (durch " + actor + ")");
          } else if (a === "ban") {
            const bans = sload("bans", []).filter((bb) => bb.name !== nm);
            bans.push({ name: nm, until: 0 });
            ssave("bans", bans);
            botSay(nm + " wurde gebannt. (durch " + actor + ")");
          } else if (a === "unban") {
            ssave("bans", sload("bans", []).filter((bb) => bb.name !== nm));
            botSay(nm + " entbannt.");
          } else if (a === "del") {
            ssave("chat", sload("chat", []).filter((m) => m.name !== nm));
            botSay("Nachrichten von " + nm + " gelöscht.");
          }
        });
      });
    }
    const vs = vods();
    q("vods").innerHTML = vs.length === 0
      ? `<p class="meta">Noch keine Videos. Beende einen Stream oder nimm einen Clip auf.</p>`
      : vs.map((v) =>
        `<article class="card"><h3>${esc(v.title)}</h3>` +
        `<p class="meta">${esc(new Date(v.ts).toLocaleString())} · ${fmtDur(v.dur)} · ${Math.round(String(v.src || "").length / 1024)} KB</p>` +
        `<video controls width="320" id="vod-${v.id}" src="${esc(v.src)}" style="max-width: 100%;"></video>` +
        ((v.markers || []).length > 0
          ? `<p class="meta">Kapitel: ` + (v.markers || []).map((m, i) =>
            `<button type="button" data-chap="${m.off || 0}" data-vod="${v.id}">${fmtDur(m.off)} ${esc(m.note || "Marker " + (i + 1))}</button> `).join("") + `</p>`
          : "") +
        `<p class="meta"><button type="button" data-dl="${v.id}">Download</button> ` +
        `<button type="button" data-del="${v.id}">Löschen</button></p></article>`
      ).join("");
    q("vods").querySelectorAll("[data-chap]").forEach((b) => {
      b.addEventListener("click", () => {
        const vid = document.getElementById("vod-" + b.getAttribute("data-vod"));
        if (vid) { try { vid.currentTime = parseFloat(b.getAttribute("data-chap")) || 0; vid.play(); } catch { /* ignore */ } }
      });
    });
    q("vods").querySelectorAll("[data-dl]").forEach((b) => {
      b.addEventListener("click", () => {
        const v = vods().find((x) => x.id === b.getAttribute("data-dl"));
        if (!v) return;
        const a = document.createElement("a");
        a.href = v.src;
        a.download = (v.title || "clip").replace(/[^\w\-äöüÄÖÜß ]+/g, "").slice(0, 40) + ".webm";
        document.body.appendChild(a);
        try { a.click(); } catch { /* ignore */ }
        document.body.removeChild(a);
      });
    });
    q("vods").querySelectorAll("[data-del]").forEach((b) => {
      b.addEventListener("click", () => {
        ssave("vods", vods().filter((x) => x.id !== b.getAttribute("data-del")));
        paint();
      });
    });
    const ss = sched();
    q("sched").innerHTML = ss.length === 0
      ? `<p class="meta">Nichts geplant.</p>`
      : ss.slice().sort((a, b) => a.at - b.at).map((s) =>
        `<p><strong>${esc(s.title)}</strong> <span class="meta">${esc(s.category)} · ${esc(new Date(s.at).toLocaleString())}</span> ` +
        `<button type="button" data-now="${s.id}">Jetzt starten</button> ` +
        `<button type="button" data-rm="${s.id}">x</button></p>`).join("");
    q("sched").querySelectorAll("[data-now]").forEach((b) => {
      b.addEventListener("click", () => {
        const s = sched().find((x) => x.id === b.getAttribute("data-now"));
        if (!s) return;
        chan = { title: s.title, category: s.category };
        ssave("chan", chan);
        ssave("sched", sched().filter((x) => x.id !== s.id));
        setOut("Planung übernommen — jetzt „Live gehen“.");
        paint();
      });
    });
    q("sched").querySelectorAll("[data-rm]").forEach((b) => {
      b.addEventListener("click", () => {
        ssave("sched", sched().filter((x) => x.id !== b.getAttribute("data-rm")));
        paint();
      });
    });
    const st = stats();
    q("dash").textContent = `Streams: ${st.streams} · Live-Minuten: ${st.liveMinutes} · Kanalaufrufe: ${views()} · Chatnachrichten: ${st.chats} · VODs: ${vods().length}`;
  }
  titleI.addEventListener("input", () => setTitle(titleI.value));
  catI.addEventListener("input", () => setCategory(catI.value));
  q("follow").addEventListener("click", () => {
    const nm = myName();
    if (!nm) return;
    const f = followers().slice();
    const i = f.indexOf(nm);
    if (i >= 0) f.splice(i, 1); else f.push(nm);
    ssave("streamfollows", f);
    outV = i >= 0 ? "Entfolgt." : "Du folgst dem Kanal. 🎉";
    paint();
  });
  q("cam").addEventListener("click", toggleCam);
  q("livebtn").addEventListener("click", toggleLive);
  q("clip").addEventListener("click", takeClip);
  q("audio").addEventListener("change", (e) => { audioOnly = e.target.checked; });
  const findI = q("find");
  findI.addEventListener("input", () => { chatFindV = findI.value; paint(); });
  q("chatlist").addEventListener("click", (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest("[data-ucc]") : null;
    if (b) { selUser = b.getAttribute("data-ucc"); paint(); }
  });
  const nameI = q("name");
  nameI.value = chatName;
  nameI.addEventListener("input", () => { chatName = nameI.value; });
  msgI.addEventListener("input", () => { chatMsgV = msgI.value; });
  msgI.addEventListener("keydown", (e) => { if (e.key === "Enter") sendChat(); });
  q("send").addEventListener("click", sendChat);
  q("emotes").innerHTML = Object.keys(EMOTES).map((code) =>
    `<button type="button" data-e="${esc(code)}" title="${esc(code)}">${EMOTES[code]} ${esc(code)}</button> `).join("");
  q("emotes").querySelectorAll("[data-e]").forEach((b) => {
    b.addEventListener("click", () => {
      const code = b.getAttribute("data-e");
      chatMsgV = chatMsgV + (chatMsgV && !/\s$/.test(chatMsgV) ? " " + code : code);
      msgI.value = chatMsgV;
    });
  });
  const termI = q("term");
  termI.addEventListener("input", () => { termIn = termI.value; });
  q("banword").addEventListener("click", () => {
    if (!isMod(myName())) { setOut("Nur für Mods."); return; }
    const t = termIn.trim().toLowerCase().slice(0, 40);
    if (!t) return;
    const terms = sload("automod", []);
    if (terms.indexOf(t) < 0) terms.push(t);
    ssave("automod", terms);
    termIn = ""; termI.value = "";
    outV = "Begriff gesperrt: " + t;
    paint();
  });
  q("folonly").addEventListener("click", () => {
    if (!isMod(myName())) { setOut("Nur für Mods."); return; }
    ssave("folonly", !sload("folonly", false));
    paint();
  });
  const snameI = q("sname"), scatI = q("scat"), satI = q("sat");
  snameI.addEventListener("input", () => { schedName = snameI.value; });
  scatI.addEventListener("input", () => { schedCat = scatI.value; });
  satI.addEventListener("input", () => { schedAt = satI.value; });
  q("plan").addEventListener("click", () => {
    const when = new Date(schedAt).getTime();
    if (!schedName.trim() || !when || when <= Date.now()) { setOut("Titel und Zukunfts-Zeitpunkt nötig."); return; }
    const all = sload("sched", []);
    all.push({ id: sid(), title: schedName.trim().slice(0, 80), category: schedCat.trim().slice(0, 40) || "Just Chatting", at: when });
    ssave("sched", all);
    schedName = ""; schedCat = "";
    snameI.value = ""; scatI.value = "";
    outV = "Geplant.";
    paint();
  });
  paint();
  armUptime();
  earnTimer = setInterval(() => { const nm = myName(); if (nm) { addPoints(nm, 10); paint(); } }, 60000);
  return () => {
    if (upTimer) clearInterval(upTimer);
    if (earnTimer) clearInterval(earnTimer);
    try { if (rec) rec.stop(); } catch { /* ignore */ }
    stopTracks();
  };
}
