/* Guestbook / Signin / Shortener / Go — vanilla, no framework. */
import { storeGet, storeSet, esc } from "../store.js";

export function bbcode(s) {
  return esc(s)
    .replace(/\[b\](.*?)\[\/b\]/g, "<strong>$1</strong>")
    .replace(/\[i\](.*?)\[\/i\]/g, "<em>$1</em>")
    .replace(/\[u\](.*?)\[\/u\]/g, "<u>$1</u>")
    .replace(/\[url\](.*?)\[\/url\]/g, (m, u) => /^https?:\/\//i.test(u)
      ? '<a href="' + u + '" target="_blank" rel="noopener">' + u + "</a>" : u)
    .replace(/\[img\](.*?)\[\/img\]/g, (m, u) => /^https?:\/\//i.test(u)
      ? '<img src="' + u + '" alt="User posted image">' : u);
}

function gbId() { return "gb" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function gbHandle(n) { const h = String(n).toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 15); return "@" + (h || "user"); }
function gbNorm(raw) {
  const now = Date.now();
  const e = {
    id: raw.id || gbId(),
    name: String(raw.name || "Anonym").slice(0, 40),
    message: String(raw.message || ""),
    date: raw.date || new Date(raw.ts || now).toLocaleString(),
    ts: raw.ts || now,
    likes: raw.likes | 0, liked: !!raw.liked,
    reposts: raw.reposts | 0, reposted: !!raw.reposted,
    views: raw.views | 0,
    replies: Array.isArray(raw.replies) ? raw.replies : []
  };
  e.handle = raw.handle || gbHandle(e.name);
  e.quoteId = raw.quoteId || null;
  e.threadId = raw.threadId || null;
  e.bookmarked = !!raw.bookmarked;
  e.pinned = !!raw.pinned;
  e.edited = !!raw.edited;
  e.editedAt = raw.editedAt || null;
  if (raw.poll && typeof raw.poll.q === "string" && Array.isArray(raw.poll.opts)) {
    e.poll = {
      q: raw.poll.q.slice(0, 140),
      opts: raw.poll.opts.slice(0, 4).map((o) => ({ t: String(o.t || "").slice(0, 60), v: Math.max(0, o.v | 0) })),
      voted: (typeof raw.poll.voted === "number" ? raw.poll.voted : -1)
    };
  } else e.poll = null;
  return e;
}
const GB_COLORS = ["#1d9bf0", "#e91e63", "#4caf50", "#ff9800", "#9c27b0", "#607d8b"];
function gbProfile() {
  const p = storeGet("gbprofile", {});
  const bio = p && typeof p.bio === "string" ? p.bio.slice(0, 160) : "";
  const color = p && GB_COLORS.indexOf(p.color) >= 0 ? p.color : "#1d9bf0";
  const banner = p && GB_COLORS.indexOf(p.banner) >= 0 ? p.banner : "#16181c";
  return { bio, color, banner };
}
function gbSuggest(list, me, follows, muted) {
  const score = {};
  list.forEach((e) => {
    if (e.name === me || follows.indexOf(e.name) >= 0 || muted.indexOf(e.name) >= 0) return;
    score[e.name] = (score[e.name] || 0) + 2 + e.likes + e.replies.length;
  });
  return Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, 3);
}
function gbPostUrl(id) {
  try {
    return String(window.location.href).split("#")[0] + "#/tool/guestbook/" + encodeURIComponent(id);
  } catch { return "#/tool/guestbook/" + id; }
}
function gbThreadInfo(list, en) {
  if (!en.threadId) return null;
  const sibs = list.filter((x) => x.threadId === en.threadId).slice().sort((a, b) => a.ts - b.ts);
  for (let i = 0; i < sibs.length; i++) if (sibs[i].id === en.id) return { i: i + 1, n: sibs.length };
  return { i: 1, n: sibs.length };
}
function gbFeedRead() {
  try { const v = JSON.parse(localStorage.getItem("d5_feed")); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
function gbFeedWrite(feed) { localStorage.setItem("d5_feed", JSON.stringify(feed.slice(0, 50))); }
const GB_PAGE = 10;
function gbTags(text) {
  const tags = {};
  const re = /#([A-Za-z0-9_äöüÄÖÜß]{2,30})/g;
  let m;
  while ((m = re.exec(String(text)))) tags[m[1].toLowerCase()] = true;
  return Object.keys(tags);
}
function gbBody(message) {
  const html = bbcode(message);
  return String(html).split(/(<[^>]*>)/g).map((part, i) =>
    i % 2 === 1 ? part : part.replace(/#([A-Za-z0-9_äöüÄÖÜß]{2,30})/g,
      '<button type="button" data-tag="$1">#$1</button>')
  ).join("");
}
function gbLoad(key) {
  const v = storeGet(key, []);
  return Array.isArray(v) ? v : [];
}
function gbPushNotif(type, post, by) {
  if (!post || post.name === by) return;
  const notifs = gbLoad("gbnotifs");
  notifs.unshift({ id: gbId(), type, postId: post.id, by, ts: Date.now(), read: false });
  try { storeSet("gbnotifs", notifs.slice(0, 30)); } catch { /* ignore */ }
}

export function ViewGuestbook(el, props) {
  const hl = (props && props.arg) || null;
  const boot = storeGet("guestbook", []).map(gbNorm);
  const nowTs = Date.now();
  const dueSched = gbLoad("gbsched").filter((s) => s.postAt <= nowTs);
  if (dueSched.length) {
    try { storeSet("gbsched", gbLoad("gbsched").filter((s) => s.postAt > nowTs)); } catch { /* ignore */ }
    dueSched.sort((a, b) => a.postAt - b.postAt).forEach((s) => {
      const de = gbNorm({ name: s.name, message: s.message, date: new Date(s.postAt).toLocaleString(), ts: s.postAt });
      boot.unshift(de);
      try {
        const feed = gbFeedRead();
        feed.unshift({ text: de.name + ": " + (de.message.length > 140 ? de.message.slice(0, 139) + "…" : de.message), time: de.ts, id: "gb-" + de.id });
        gbFeedWrite(feed);
      } catch { /* ignore */ }
    });
  }
  boot.forEach((e) => { e.views++; });
  try { storeSet("guestbook", boot); } catch { /* ignore */ }
  let entries = boot;
  let me = "";
  try { me = sessionStorage.getItem("d5:session") || ""; } catch { /* ignore */ }
  const d = { name: me, email: "", message: "", filter: "", sort: "new", page: 1, scope: "all", profile: null, editing: null, editText: "", profileTab: "posts", schedAt: "", out: "", mode: "post", quote: null, pollQ: "", newList: "", bio: "", color: "#1d9bf0", banner: "#16181c", mainTab: "time", dmConvo: null, dmAsMe: true, dmReply: null, dmFind: "", dmShowArch: false, dmNew: "", dmText: "", recLabel: "", termUnused: "" };
  let open = {};
  let follows = gbLoad("gbfollows");
  let notifs = gbLoad("gbnotifs");
  let notifsOpen = false;
  let muted = gbLoad("gbmuted");
  let lists = gbLoad("gblists");
  let listsOpen = false;
  let schedOpen = false;
  let tparts = ["", ""];
  let pollOpts = ["", ""];
  let profOpen = false;
  const prof0 = gbProfile();
  d.bio = prof0.bio; d.color = prof0.color; d.banner = prof0.banner;
  let dmRec = null, dmRecChunks = [], dmRecTimer = null, dmRecStart = 0, dmRecStream = null;
  const draft = storeGet("gbdraft", null);
  if (draft && typeof draft === "object" && !d.message && !d.name) {
    d.name = draft.name || ""; d.email = draft.email || ""; d.message = draft.message || "";
  }
  const actor = () => d.name.trim() || me || "Anonym";
  const reloadFollows = () => { follows = gbLoad("gbfollows"); };
  const reloadNotifs = () => { notifs = gbLoad("gbnotifs"); };
  function toggleFollow(nm) {
    const f = gbLoad("gbfollows");
    const i = f.indexOf(nm);
    if (i >= 0) f.splice(i, 1); else f.push(nm);
    try { storeSet("gbfollows", f); } catch { /* ignore */ }
    reloadFollows();
  }
  function markNotifsRead() {
    try { storeSet("gbnotifs", gbLoad("gbnotifs").map((n) => ({ ...n, read: true }))); } catch { /* ignore */ }
    reloadNotifs();
  }
  const unread = () => notifs.filter((n) => !n.read).length;
  function trends() {
    const counts = {};
    entries.forEach((e) => gbTags(e.message).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 5).map((t) => ({ tag: t, n: counts[t] }));
  }
  function save(next) { entries = next; try { storeSet("guestbook", next); } catch { /* ignore */ } }
  function stats() {
    const likes = entries.reduce((a, e) => a + e.likes, 0);
    const replies = entries.reduce((a, e) => a + e.replies.length, 0);
    return entries.length + " Posts · " + likes + " Likes · " + replies + " Antworten";
  }
  function visible() {
    const only = hl;
    if (only) return entries.filter((e) => e.id === only);
    const q = d.filter.trim().toLowerCase();
    const prof = d.profile;
    const v = entries.filter((e) => {
      if (muted.indexOf(e.name) >= 0) return false;
      if (prof && e.name !== prof) return false;
      if (prof && d.profileTab === "media" && e.message.indexOf("[img]") < 0) return false;
      if (prof && d.profileTab === "threads" && !e.threadId) return false;
      if (d.scope === "following" && follows.indexOf(e.name) < 0) return false;
      if (d.scope === "bookmarks" && !e.bookmarked) return false;
      if (d.scope.startsWith("list:")) {
        const li = lists.find((x) => x.id === d.scope.slice(5));
        if (!li || li.members.indexOf(e.name) < 0) return false;
      }
      if (!q) return true;
      if (q[0] === "#") return gbTags(e.message).indexOf(q.slice(1)) >= 0;
      return e.name.toLowerCase().includes(q) || e.message.toLowerCase().includes(q);
    });
    const s = v.slice().sort((a, b) => d.sort === "top" ? (b.likes - a.likes) || (b.ts - a.ts) : b.ts - a.ts);
    if (prof && d.profileTab === "posts") s.sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)));
    return s;
  }
  function paged() {
    const v = visible();
    const pages = Math.max(1, Math.ceil(v.length / GB_PAGE));
    const p = Math.min(d.page, pages);
    return { items: v.slice((p - 1) * GB_PAGE, p * GB_PAGE), page: p, pages, total: v.length };
  }
  const avColor = (nm) => (me && nm === me) ? gbProfile().color : "";
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  function setOut(t) {
    d.out = t;
    const n = el.querySelector('[data-f="out"]');
    if (n) n.textContent = t;
  }
  function publishOne(fd, extra) {
    const base = { name: fd.name, message: fd.message, date: new Date().toLocaleString(), ts: Date.now() };
    if (extra) Object.assign(base, extra);
    const e = gbNorm(base);
    try {
      const feed = gbFeedRead();
      feed.unshift({ text: e.name + ": " + (e.message.length > 140 ? e.message.slice(0, 139) + "…" : e.message), time: e.ts, id: "gb-" + e.id });
      gbFeedWrite(feed);
    } catch { save([e, ...entries]); setOut("Gespeichert (Home-Feed-Spiegel blockiert: Speicher voll oder privat)."); return null; }
    save([e, ...entries]);
    d.page = 1;
    return e;
  }
  function clearComposer() {
    d.message = ""; d.pollQ = ""; pollOpts = ["", ""]; tparts = ["", ""]; d.quote = null;
  }
  function send() {
    const fd = { name: d.name.trim(), email: d.email.trim(), message: d.message.trim() };
    if (d.mode === "thread") {
      const parts = tparts.map((t) => t.trim()).filter(Boolean);
      if (!fd.name) { setOut("Bitte einen Namen eingeben."); return; }
      if (!validEmail(fd.email)) { setOut("Invalid email format."); return; }
      if (parts.length < 2) { setOut("Ein Thread braucht mindestens 2 ausgefüllte Teile."); return; }
      if (parts.some((t) => t.length < 10 || t.length > 1000)) { setOut("Jeder Thread-Teil muss 10–1000 Zeichen haben."); return; }
      const tid = gbId();
      parts.slice().reverse().forEach((t) => publishOne({ name: fd.name, message: t }, { threadId: tid }));
      clearComposer();
      setOut("Thread mit " + parts.length + " Teilen gespeichert.");
      render();
      return;
    }
    if (d.mode === "poll") {
      const qq = d.pollQ.trim();
      const opts = pollOpts.map((o) => o.trim()).filter(Boolean);
      if (!fd.name) { setOut("Bitte einen Namen eingeben."); return; }
      if (!validEmail(fd.email)) { setOut("Invalid email format."); return; }
      if (qq.length < 4 || qq.length > 140) { setOut("Frage muss 4–140 Zeichen haben."); return; }
      if (opts.length < 2) { setOut("Mindestens 2 Antwortoptionen nötig."); return; }
      const e = publishOne({ name: fd.name, message: fd.message || qq }, {
        poll: { q: qq, opts: opts.map((t) => ({ t, v: 0 })), voted: -1 }
      });
      if (e) { clearComposer(); setOut("Umfrage gespeichert."); render(); }
      return;
    }
    if (fd.message.length < 10 || fd.message.length > 1000) {
      if (!fd.name) { setOut("Bitte einen Namen eingeben."); return; }
      if (!validEmail(fd.email)) { setOut("Invalid email format."); return; }
      setOut("Message must be between 10 and 1000 characters."); return;
    }
    if (!fd.name) { setOut("Bitte einen Namen eingeben."); return; }
    if (!validEmail(fd.email)) { setOut("Invalid email format."); return; }
    const extra = d.quote ? { quoteId: d.quote } : null;
    const one = publishOne({ name: fd.name, message: fd.message }, extra);
    if (one) {
      const qp = entries.find((x) => x.id === d.quote);
      if (qp) { gbPushNotif("repost", qp, actor()); reloadNotifs(); }
      clearComposer();
      setOut("Gespeichert.");
      render();
    }
  }
  function vote(id, idx) {
    const p = entries.find((x) => x.id === id);
    if (!p || !p.poll || p.poll.voted >= 0 || idx < 0 || idx >= p.poll.opts.length) return;
    save(entries.map((x) => x.id === id ? {
      ...x, poll: { ...x.poll, voted: idx, opts: x.poll.opts.map((o, i) => i === idx ? { ...o, v: o.v + 1 } : o) }
    } : x));
  }
  const toggleBm = (id) => { save(entries.map((x) => x.id === id ? { ...x, bookmarked: !x.bookmarked } : x)); };
  function saveEdit(id) {
    const p = entries.find((x) => x.id === id);
    const txt = d.editText.trim();
    if (!p || txt.length < 10 || txt.length > 1000) { setOut("Message must be between 10 and 1000 characters."); return; }
    save(entries.map((x) => x.id === id ? { ...x, message: txt, edited: true, editedAt: Date.now() } : x));
    d.editing = null;
  }
  const togglePin = (id) => { save(entries.map((x) => ({ ...x, pinned: x.id === id ? !x.pinned : false }))); };
  function muteAuthor(nm) {
    const m = gbLoad("gbmuted");
    if (m.indexOf(nm) < 0) m.push(nm);
    try { storeSet("gbmuted", m); } catch { /* ignore */ }
    muted = m;
  }
  function unmute(nm) {
    const m = gbLoad("gbmuted").filter((x) => x !== nm);
    try { storeSet("gbmuted", m); } catch { /* ignore */ }
    muted = m;
  }
  async function copyText(t, ok) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(t); setOut(ok || "Link kopiert."); return; }
      throw 0;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); setOut(ok || "Link kopiert."); }
      catch { setOut("Kopieren fehlgeschlagen: " + t); }
      document.body.removeChild(ta);
    }
  }
  function sharePost(en) {
    const url = gbPostUrl(en.id);
    try {
      if (navigator.share) { navigator.share({ title: "d5 Guestbook", text: en.message.slice(0, 100), url }).catch(() => {}); return; }
    } catch { /* ignore */ }
    copyText(url, "Link kopiert (Teilen nicht verfügbar).");
  }
  const reloadLists = () => { lists = gbLoad("gblists"); };
  function createList() {
    const nm = d.newList.trim().slice(0, 30);
    if (!nm) return;
    const all = gbLoad("gblists");
    all.push({ id: gbId(), name: nm, members: [] });
    try { storeSet("gblists", all); } catch { /* ignore */ }
    d.newList = ""; reloadLists();
  }
  function saveDraft() {
    if (d.mode !== "post") return;
    const dd = { name: d.name, email: d.email, message: d.message };
    try { storeSet("gbdraft", (dd.name || dd.email || dd.message) ? dd : null); } catch { /* ignore */ }
  }
  const pendSched = () => gbLoad("gbsched").slice().sort((a, b) => a.postAt - b.postAt);
  function schedulePost() {
    if (d.mode !== "post") { setOut("Planen geht nur im Post-Modus."); return; }
    const fd = { name: d.name.trim(), email: d.email.trim(), message: d.message.trim() };
    if (!fd.name) { setOut("Bitte einen Namen eingeben."); return; }
    if (!validEmail(fd.email)) { setOut("Invalid email format."); return; }
    if (fd.message.length < 10 || fd.message.length > 1000) { setOut("Message must be between 10 and 1000 characters."); return; }
    const when = new Date(d.schedAt).getTime();
    if (!when || when <= Date.now()) { setOut("Bitte einen Zeitpunkt in der Zukunft wählen."); return; }
    const all = gbLoad("gbsched");
    all.push({ id: gbId(), name: fd.name, message: fd.message, postAt: when });
    try { storeSet("gbsched", all); } catch { /* ignore */ }
    d.message = ""; saveDraft();
    setOut("Geplant für " + new Date(when).toLocaleString() + ".");
    render();
  }
  function saveProfile() {
    try { storeSet("gbprofile", { bio: d.bio.trim().slice(0, 160), color: d.color, banner: d.banner }); } catch { /* ignore */ }
    setOut("Profil gespeichert.");
  }
  const quotedEntry = () => entries.find((x) => x.id === d.quote) || null;
  const dmList = () => { const v = storeGet("gbdms", []); return Array.isArray(v) ? v : []; };
  function dmSave(c) { try { storeSet("gbdms", c); } catch { /* ignore */ } }
  function dmOpen(name) {
    const all = dmList();
    let c = all.find((x) => x.name === name);
    if (!c) { c = { id: gbId(), name, msgs: [], pinned: false, archived: false, created: Date.now() }; all.unshift(c); }
    dmSave(all);
    d.dmConvo = c.id; d.dmAsMe = true; d.dmReply = null; d.dmFind = "";
    d.mainTab = "dm";
  }
  function dmPreview(m) {
    if (!m) return "Noch keine Nachrichten.";
    if (m.audio) return "🎤 Sprachnachricht (" + Math.round(m.dur || 0) + "s)";
    return m.text && m.text.length > 60 ? m.text.slice(0, 59) + "…" : (m.text || "");
  }
  const dmTicks = (m) => m.from === "me" ? "✓" : (m.read ? "✓✓" : "✓");
  function dmSend(id) {
    const all = dmList();
    const c = all.find((x) => x.id === id);
    const txt = d.dmText.trim();
    if (!c || !txt || txt.length > 2000) { setOut("Nachricht muss 1–2000 Zeichen haben."); return; }
    c.msgs.push({ id: gbId(), from: d.dmAsMe ? "me" : c.name, text: txt, ts: Date.now(), read: d.dmAsMe, replyTo: d.dmReply });
    d.dmReply = null; d.dmText = "";
    dmSave(all);
  }
  function dmToggleRec(id) {
    if (dmRec) { try { dmRec.stop(); } catch { /* ignore */ } return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      setOut("Sprachnachrichten werden von diesem Browser nicht unterstützt."); return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      dmRecStream = stream;
      dmRecChunks = [];
      try { dmRec = new MediaRecorder(stream); }
      catch { stream.getTracks().forEach((t) => t.stop()); setOut("Aufnahme fehlgeschlagen."); return; }
      dmRecStart = Date.now();
      dmRec.ondataavailable = (ev) => { if (ev.data && ev.data.size) dmRecChunks.push(ev.data); };
      dmRec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        dmRecStream = null;
        if (dmRecTimer) { clearInterval(dmRecTimer); dmRecTimer = null; }
        const dur = Math.round((Date.now() - dmRecStart) / 1000);
        const mime = (dmRec && dmRec.mimeType) || "audio/webm";
        dmRec = null;
        d.recLabel = "";
        paintRecLabel();
        if (!dmRecChunks.length || dur < 1) return;
        const blob = new Blob(dmRecChunks, { type: mime });
        if (blob.size > 1500000) { setOut("Zu lang — Sprachnachrichten sind auf ~60s begrenzt (Speicherplatz)."); return; }
        const fr = new FileReader();
        fr.onload = () => {
          const all = dmList();
          const cc = all.find((x) => x.id === id);
          if (!cc) return;
          cc.msgs.push({ id: gbId(), from: d.dmAsMe ? "me" : cc.name, text: "", audio: String(fr.result), dur, ts: Date.now(), read: d.dmAsMe, replyTo: d.dmReply });
          d.dmReply = null;
          dmSave(all);
          render();
        };
        fr.readAsDataURL(blob);
      };
      dmRec.start();
      d.recLabel = "● 0s (zum Stoppen erneut 🎤)";
      paintRecLabel();
      dmRecTimer = setInterval(() => {
        d.recLabel = "● " + Math.round((Date.now() - dmRecStart) / 1000) + "s (zum Stoppen erneut 🎤)";
        paintRecLabel();
      }, 500);
    }).catch(() => { setOut("Mikrofon verweigert oder nicht verfügbar."); });
  }
  function paintRecLabel() {
    const n = el.querySelector('[data-f="reclabel"]');
    if (n) n.textContent = d.recLabel;
  }
  function toggleLike(id) {
    const p = entries.find((x) => x.id === id);
    if (p && !p.liked) { gbPushNotif("like", p, actor()); reloadNotifs(); }
    save(entries.map((x) => {
      if (x.id !== id) return x;
      const liked = !x.liked;
      return { ...x, liked, likes: Math.max(0, x.likes + (liked ? 1 : -1)) };
    }));
  }
  function toggleRepost(id) {
    const p = entries.find((x) => x.id === id);
    if (!p) return;
    try {
      if (p.reposted) {
        gbFeedWrite(gbFeedRead().filter((x) => x.id !== "gb-" + id));
        save(entries.map((x) => x.id === id ? { ...x, reposted: false, reposts: Math.max(0, x.reposts - 1) } : x));
      } else {
        gbPushNotif("repost", p, actor()); reloadNotifs();
        const feed = gbFeedRead();
        feed.unshift({ text: "🔁 " + p.name + ": " + (p.message.length > 120 ? p.message.slice(0, 119) + "…" : p.message), time: Date.now(), id: "gb-" + id + "-rt" });
        gbFeedWrite(feed);
        save(entries.map((x) => x.id === id ? { ...x, reposted: true, reposts: x.reposts + 1 } : x));
      }
    } catch { setOut("Repost im Feed fehlgeschlagen (Speicher blockiert). Zähler gespeichert."); }
  }
  function removePost(id) {
    try { gbFeedWrite(gbFeedRead().filter((x) => x.id !== "gb-" + id)); } catch { /* ignore */ }
    save(entries.filter((x) => x.id !== id));
  }
  const toggleOpen = (id) => { open = { ...open, [id]: !open[id] }; };
  function sendReply(id, btn) {
    const box = btn.parentElement;
    const inp = box ? box.querySelector("input") : null;
    const txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    if (txt.length > 280) { setOut("Antwort darf höchstens 280 Zeichen haben."); return; }
    const p = entries.find((x) => x.id === id);
    if (p) { gbPushNotif("reply", p, actor()); reloadNotifs(); }
    save(entries.map((x) => x.id === id
      ? { ...x, replies: [...x.replies, { name: actor(), message: txt, date: new Date().toLocaleString(), ts: Date.now() }] }
      : x));
    open = { ...open, [id]: true };
  }
  function removeReply(id, i) {
    save(entries.map((x) => x.id === id ? { ...x, replies: x.replies.filter((_, j) => j !== i) } : x));
  }
  function insertTag(a, b) {
    const ta = el.querySelector('[data-f="message"]');
    if (!a) {
      d.message += "😊";
      if (ta) { ta.value = d.message; ta.focus(); }
      paintCount();
      return;
    }
    const s = ta ? ta.selectionStart || 0 : 0;
    const e2 = ta ? ta.selectionEnd || 0 : 0;
    d.message = d.message.slice(0, s) + a + d.message.slice(s, e2) + b + d.message.slice(e2);
    if (ta) { ta.value = d.message; ta.focus(); }
    paintCount();
  }
  function paintCount() {
    const n = el.querySelector('[data-f="count"]');
    if (n) n.textContent = d.message.length + "/1000";
  }
  const toolbar = [["B", "[b]", "[/b]"], ["I", "[i]", "[/i]"], ["U", "[u]", "[/u]"], ["Link", "[url]", "[/url]"], ["Bild", "[img]", "[/img]"]];
  function entryHTML(en) {
    const ti = gbThreadInfo(entries, en);
    const col = avColor(en.name);
    let h = `<article class="feed-card"><div class="feed-head">` +
      `<div class="avatar sm"${col ? ` style="background: ${esc(col)}"` : ""}>${esc(en.name[0].toUpperCase())}</div>` +
      `<div><button type="button" class="name" data-a="post-profile" data-n="${esc(en.name)}">${esc(en.name)}</button>` +
      `<span class="handle"> ${esc(en.handle)} · ${esc(en.date)}${en.edited ? " · bearbeitet" : ""}</span>`;
    if (me && en.name === me) h += ` <span class="badge">you</span>`;
    else h += ` <button type="button" data-a="post-follow" data-n="${esc(en.name)}">${follows.indexOf(en.name) >= 0 ? "Entfolgt" : "Folgen"}</button>`;
    if (ti) h += ` <span class="badge">🧵 ${ti.i}/${ti.n}</span>`;
    if (en.poll) h += ` <span class="badge">Umfrage</span>`;
    if (en.pinned) h += ` <span class="badge">📌</span>`;
    h += `</div></div>`;
    if (d.editing === en.id) {
      h += `<div class="feed-body"><textarea data-f="editText">${esc(d.editText)}</textarea>` +
        `<p><button type="button" data-a="edit-save" data-id="${en.id}">Speichern</button> ` +
        `<button type="button" data-a="edit-cancel">Abbrechen</button></p></div>`;
    } else {
      h += `<div class="feed-body">${gbBody(en.message)}</div>`;
    }
    if (en.quoteId) {
      const qq = entries.find((x) => x.id === en.quoteId);
      h += qq
        ? `<div><p class="meta">Zitiert <strong>${esc(qq.name)}</strong> ${esc(qq.handle)}</p><p>${gbBody(qq.message)}</p></div>`
        : `<p class="meta">Zitierter Post gelöscht.</p>`;
    }
    if (en.poll) {
      const total = en.poll.opts.reduce((a, x) => a + x.v, 0);
      h += `<div><p><strong>${esc(en.poll.q)}</strong></p>` +
        en.poll.opts.map((o, i) => {
          const pct = total ? Math.round(o.v * 100 / total) : 0;
          return `<p>${en.poll.voted === i ? "◉ " : "○ "}${esc(o.t)} — ${pct}% (${o.v}) ` +
            (en.poll.voted < 0 ? `<button type="button" data-a="vote" data-id="${en.id}" data-i="${i}">Stimmen</button>` : "") + `</p>`;
        }).join("") + `<p class="meta">${total} Stimmen</p></div>`;
    }
    h += `<div class="feed-actions">` +
      `<span><button type="button" data-a="like" data-id="${en.id}">${en.liked ? "♥ " : "♡ "}${en.likes}</button></span>` +
      `<span><button type="button" data-a="open" data-id="${en.id}">💬 ${en.replies.length}</button></span>` +
      `<span><button type="button" data-a="repost" data-id="${en.id}">🔁 ${en.reposts}</button></span>` +
      `<span><button type="button" data-a="quote" data-id="${en.id}">Zitieren</button></span>` +
      `<span><button type="button" data-a="bm" data-id="${en.id}">${en.bookmarked ? "★" : "☆"}</button></span>` +
      `<span><button type="button" data-a="pin" data-id="${en.id}">${en.pinned ? "📌" : "📍"}</button></span>` +
      `<span><button type="button" data-a="edit" data-id="${en.id}">Edit</button></span>` +
      `<span><button type="button" data-a="share" data-id="${en.id}">Teilen</button></span>` +
      `<span><button type="button" data-a="permalink" data-id="${en.id}">🔗</button></span>`;
    if (!(me && en.name === me)) h += `<span><button type="button" data-a="mute" data-n="${esc(en.name)}">Stumm</button></span>`;
    h += `<span>▭ ${en.views}</span>` +
      `<span><button type="button" data-a="del" data-id="${en.id}">Löschen</button></span></div>`;
    if (open[en.id]) {
      h += `<div>` + en.replies.map((r, i) =>
        `<p><strong>${esc(r.name)}</strong> <span class="meta">${esc(r.date)}</span><br />${gbBody(r.message)} ` +
        `<button type="button" data-a="reply-del" data-id="${en.id}" data-i="${i}">Löschen</button></p>`
      ).join("") +
        `<p><input placeholder="Antworten … (max. 280)" maxlength="280" /> ` +
        `<button type="button" data-a="reply-send" data-id="${en.id}">Antworten</button></p></div>`;
    }
    return h + `</article>`;
  }
  function timelineHTML() {
    let h = `<div>` +
      `<button type="button" data-a="scope" data-s="all">Alle</button> ` +
      `<button type="button" data-a="scope" data-s="following">Folgen</button> ` +
      `<button type="button" data-a="scope" data-s="bookmarks">Gemerkt</button> ` +
      `<select data-f="listscope"><option value="">Liste…</option>` +
      lists.map((l) => `<option value="${l.id}"${d.scope === "list:" + l.id ? " selected" : ""}>${esc(l.name)}</option>`).join("") +
      `</select> ` +
      `<button type="button" data-a="lists-toggle">Listen</button> ` +
      `<button type="button" title="Mitteilungen" data-a="notifs-toggle">🔔</button> ` +
      `<span class="meta">${unread() ? unread() + " neu" : ""}</span></div>`;
    if (hl) {
      h += `<p class="meta">${entries.some((e) => e.id === hl) ? "Permalink" : "Post nicht gefunden."} ` +
        `<a href="#/tool/guestbook">Zurück zur Timeline</a></p>`;
    }
    if (listsOpen) {
      h += `<div><p class="meta">Listen: eigene Timelines aus Autoren.</p>` +
        `<p><input data-f="newList" value="${esc(d.newList)}" placeholder="Neue Liste" /> ` +
        `<button type="button" data-a="list-new">Anlegen</button></p>` +
        lists.map((l) =>
          `<div><p><strong>${esc(l.name)}</strong> (${l.members.length}) ` +
          `<button type="button" data-a="list-view" data-id="${l.id}">Ansehen</button> ` +
          `<button type="button" data-a="list-del" data-id="${l.id}">Löschen</button></p>` +
          `<p>${l.members.length === 0 ? `<span class="meta">leer</span>` : l.members.map((m) =>
            `<span>${esc(m)}</span> <button type="button" data-a="list-unmember" data-id="${l.id}" data-m="${esc(m)}">x</button> `).join("")}</p>` +
          `<p><input data-f="listmember-${l.id}" placeholder="Autor hinzufügen" /> ` +
          `<button type="button" data-a="list-addmember" data-id="${l.id}">＋</button></p></div>`
        ).join("") + `</div>`;
    }
    if (muted.length > 0) {
      h += `<p class="meta">Stumm: ` + muted.map((m) =>
        `<span>${esc(m)}</span> <button type="button" data-a="unmute" data-n="${esc(m)}">x</button> `).join("") + `</p>`;
    }
    h += `<div><input type="datetime-local" data-f="schedAt" value="${esc(d.schedAt)}" /> ` +
      `<button type="button" data-a="sched-plan">Planen</button> ` +
      `<button type="button" data-a="sched-toggle">Geplant (${pendSched().length})</button></div>`;
    if (schedOpen) {
      const ps = pendSched();
      h += `<div>` + (ps.length === 0 ? `<p class="meta">Nichts geplant.</p>` : ps.map((s) =>
        `<p class="meta">${esc(new Date(s.postAt).toLocaleString())} — <strong>${esc(s.name)}</strong>: ${esc(s.message.slice(0, 60))} ` +
        `<button type="button" data-a="sched-cancel" data-id="${s.id}">Abbrechen</button></p>`).join("")) + `</div>`;
    }
    if (notifsOpen) {
      h += `<div><p class="meta">Mitteilungen (${notifs.length}) ` +
        `<button type="button" data-a="notifs-read">Alle als gelesen</button></p>` +
        (notifs.length === 0 ? `<p class="meta">Keine Mitteilungen.</p>` : notifs.map((n) =>
          `<p class="meta">${!n.read ? `<strong>neu</strong> ` : ""}${esc(n.by)} ` +
          `${n.type === "like" ? "mag deinen Post" : n.type === "repost" ? "hat deinen Post geteilt" : "hat geantwortet"} ` +
          `<span class="meta">${esc(new Date(n.ts).toLocaleString())}</span></p>`).join("")) + `</div>`;
    }
    const tr = trends();
    if (tr.length > 0) {
      h += `<p class="meta">Trends: ` + tr.map((t) =>
        `<button type="button" data-a="trend" data-t="${esc(t.tag)}">#${esc(t.tag)} (${t.n})</button> `).join("") + `</p>`;
    }
    if (d.profile) {
      const nm = d.profile;
      const mine = entries.filter((e) => e.name === nm);
      const isMe = me && nm === me;
      const prof = isMe ? gbProfile() : null;
      const nMedia = mine.filter((e) => e.message.indexOf("[img]") >= 0).length;
      const nThreads = mine.filter((e) => e.threadId).length;
      h += `<div style="height: 48px; background: ${prof ? esc(prof.banner) : "#16181c"}; border-radius: 8px;"></div>` +
        `<p class="meta"><strong>${esc(nm)}</strong> ${esc(gbHandle(nm))} · ${mine.length} Posts · ${mine.reduce((a, e) => a + e.likes, 0)} Likes` +
        (prof && prof.bio ? `<br />${esc(prof.bio)}<br />` : " ") +
        (isMe ? `<span class="badge">you</span> `
          : `<button type="button" data-a="prof-follow" data-n="${esc(nm)}">${follows.indexOf(nm) >= 0 ? "Entfolgen" : "Folgen"}</button> `) +
        `<button type="button" data-a="prof-tab" data-t="posts">Posts</button> ` +
        `<button type="button" data-a="prof-tab" data-t="media">Medien (${nMedia})</button> ` +
        `<button type="button" data-a="prof-tab" data-t="threads">Threads (${nThreads})</button> ` +
        `<button type="button" data-a="prof-dm" data-n="${esc(nm)}">Nachricht</button> ` +
        `<button type="button" data-a="prof-back">Zurück</button></p>`;
    }
    if (!d.profile && !hl) {
      const sug = gbSuggest(entries, me, follows, muted);
      if (sug.length) {
        h += `<p class="meta">Folgen vielleicht: ` + sug.map((n) =>
          `<button type="button" data-a="suggest" data-n="${esc(n)}">${esc(n)}</button> `).join("") + `</p>`;
      }
    }
    h += `<label>Filter <input type="search" data-f="filter" value="${esc(d.filter)}" placeholder="Suchen … (#tag geht auch)" /></label>` +
      `<label>Sortierung <select data-f="sort"><option value="new"${d.sort === "new" ? " selected" : ""}>Neueste zuerst</option>` +
      `<option value="top"${d.sort === "top" ? " selected" : ""}>Beliebt zuerst</option></select></label>`;
    const pg = paged();
    h += `<div><p class="meta">${esc(stats())} · Posten landet auch im Home-Feed (Folgen).</p>` +
      (pg.items.length === 0 ? `<p class="meta">Noch keine Einträge.</p>` : pg.items.map(entryHTML).join("")) +
      (pg.pages > 1 ? `<p class="meta"><button type="button" data-a="page-prev"${pg.page <= 1 ? " disabled" : ""}>← Zurück</button> ` +
        `Seite ${pg.page} von ${pg.pages} ` +
        `<button type="button" data-a="page-next"${pg.page >= pg.pages ? " disabled" : ""}>Weiter →</button></p>` : "") +
      `</div>`;
    return h;
  }
  function dmHTML() {
    const all = dmList();
    const c = all.find((x) => x.id === d.dmConvo);
    if (!c) {
      const vis = all.filter((x) => d.dmShowArch ? x.archived : !x.archived).slice().sort((a, b) => {
        if ((b.pinned ? 1 : 0) !== (a.pinned ? 1 : 0)) return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
        const am = a.msgs[a.msgs.length - 1], bm = b.msgs[b.msgs.length - 1];
        return ((bm && bm.ts) || a.created) - ((am && am.ts) || a.created);
      });
      const archN = all.filter((x) => x.archived).length;
      return `<div><p class="meta">Private Chats — lokal auf diesem Gerät, nichts landet im Feed.</p>` +
        `<p><input data-f="dmNew" value="${esc(d.dmNew)}" placeholder="Name für neuen Chat" /> ` +
        `<button type="button" data-a="dm-new">＋</button> ` +
        `<button type="button" data-a="dm-archtoggle">${d.dmShowArch ? "Aktive" : "Archiv (" + archN + ")"}</button></p>` +
        (vis.length === 0 ? `<p class="meta">Keine Chats. Lege oben einen an — oder tippe im Profil auf „Nachricht“.</p>` :
          vis.map((x) => {
            const last = x.msgs[x.msgs.length - 1];
            return `<article class="feed-card" data-a="dm-open" data-id="${x.id}">` +
              `<div class="feed-head"><div class="avatar sm">${esc(x.name[0].toUpperCase())}</div>` +
              `<div><span class="name">${esc(x.name)}</span> ` +
              (x.pinned ? `<span class="badge">📌</span>` : "") +
              `<span class="handle">${last ? esc(new Date(last.ts).toLocaleString()) : ""}</span></div></div>` +
              `<div class="feed-body">${esc(dmPreview(last))}</div>` +
              `<div class="feed-actions">` +
              `<span><button type="button" data-a="dm-pin" data-id="${x.id}">${x.pinned ? "📌" : "📍"}</button></span>` +
              `<span><button type="button" data-a="dm-arch" data-id="${x.id}">${x.archived ? "Entarchivieren" : "Archiv"}</button></span>` +
              `<span><button type="button" data-a="dm-del" data-id="${x.id}">Löschen</button></span></div></article>`;
          }).join("")) + `</div>`;
    }
    let dmChanged = false;
    c.msgs.forEach((m) => { if (m.from !== "me" && !m.read) { m.read = true; dmChanged = true; } });
    if (dmChanged) dmSave(all);
    const shown = d.dmFind
      ? c.msgs.filter((m) => (m.text || "").toLowerCase().includes(d.dmFind.toLowerCase()))
      : c.msgs;
    const rq = d.dmReply ? c.msgs.find((x) => x.id === d.dmReply) : null;
    return `<div><p><button type="button" data-a="dm-back">← Alle Chats</button></p>` +
      `<div class="feed-head"><div class="avatar sm">${esc(c.name[0].toUpperCase())}</div>` +
      `<div><span class="name">${esc(c.name)}</span> <span class="handle">${c.msgs.length} Nachrichten</span></div></div>` +
      `<p class="meta">Ich schreibe als: <select data-f="dmAsMe">` +
      `<option value="me"${d.dmAsMe ? " selected" : ""}>${esc(me || "Ich")}</option>` +
      `<option value="ct"${!d.dmAsMe ? " selected" : ""}>${esc(c.name)}</option></select> ` +
      `<input data-f="dmFind" value="${esc(d.dmFind)}" placeholder="Im Chat suchen" /></p>` +
      `<div>` + (shown.length === 0 ? `<p class="meta">Noch nichts hier. Schreib die erste Nachricht.</p>` :
        shown.map((m) => {
          const qm = m.replyTo ? c.msgs.find((x) => x.id === m.replyTo) : null;
          return `<article class="feed-card"><div class="feed-head">` +
            `<div class="avatar sm">${esc((m.from === "me" ? (me || "I") : c.name)[0].toUpperCase())}</div>` +
            `<div><span class="name">${esc(m.from === "me" ? (me || "Ich") : c.name)}</span> ` +
            `<span class="handle">${esc(new Date(m.ts).toLocaleString())} · ${dmTicks(m)}</span></div></div>` +
            (m.replyTo ? `<p class="meta">↩ ${qm ? (qm.audio ? "🎤 Sprachnachricht" : esc((qm.text || "").slice(0, 60))) : "(gelöscht)"}</p>` : "") +
            (m.audio ? `<audio controls src="${esc(m.audio)}"></audio>` : `<p>${gbBody(m.text || "")}</p>`) +
            `<div class="feed-actions">` +
            `<span><button type="button" data-a="dm-reply" data-id="${m.id}">Antworten</button></span> ` +
            (m.text ? `<span><button type="button" data-a="dm-share" data-id="${m.id}">Teilen</button></span> ` : "") +
            `<span><button type="button" data-a="dm-msgdel" data-id="${m.id}">Löschen</button></span></div></article>`;
        }).join("")) + `</div>` +
      (rq ? `<p class="meta">Antwort auf: ${rq.audio ? "🎤 Sprachnachricht" : esc((rq.text || "").slice(0, 60))} ` +
        `<button type="button" data-a="dm-replycancel">x</button></p>` : "") +
      `<p><input data-f="dmText" value="${esc(d.dmText)}" placeholder="Nachricht (Enter = senden)" /> ` +
      `<button type="button" data-a="dm-send" data-id="${c.id}">Senden</button> ` +
      `<button type="button" data-a="dm-rec" data-id="${c.id}">🎤</button> ` +
      `<span class="meta" data-f="reclabel">${esc(d.recLabel)}</span></p></div>`;
  }
  function composerHTML() {
    const qe = quotedEntry();
    let h = `<label>Name <input data-f="name" value="${esc(d.name)}" placeholder="Your Name" /></label>` +
      `<label>Email <input type="email" data-f="email" value="${esc(d.email)}" placeholder="Your Email" /></label>`;
    if (d.mode !== "thread") {
      h += `<label>Nachricht <textarea data-f="message" placeholder="Your Message (10-1000 Zeichen)">${esc(d.message)}</textarea></label>`;
    }
    h += `<div>` + toolbar.map((b, i) =>
      `<button type="button" data-a="tool" data-i="${i}">${esc(b[0])}</button> `).join("") +
      `<button type="button" data-a="emoji">Emoji</button></div>`;
    if (d.quote && qe) {
      h += `<p class="meta">Zitiert <strong>${esc(qe.name)}</strong>: ${esc(qe.message.slice(0, 80))}… ` +
        `<button type="button" data-a="quote-cancel">Abbrechen</button></p>`;
    }
    h += `<div><button type="button" data-a="mode" data-m="post">Post</button> ` +
      `<button type="button" data-a="mode" data-m="thread">Thread</button> ` +
      `<button type="button" data-a="mode" data-m="poll">Umfrage</button> ` +
      `<button type="button" title="Bio und Avatarfarbe" data-a="prof-toggle">Profil</button></div>`;
    if (d.mode === "thread") {
      h += `<div>` + tparts.map((t, i) =>
        `<p><textarea data-f="thread-${i}" placeholder="Teil ${i + 1} (10-1000 Zeichen)">${esc(t)}</textarea></p>`).join("") +
        (tparts.length < 8 ? `<button type="button" data-a="thread-add">＋ Teil</button>` : "") + `</div>`;
    }
    if (d.mode === "poll") {
      h += `<div><label>Frage <input data-f="pollQ" value="${esc(d.pollQ)}" placeholder="Frage (max. 140)" /></label>` +
        pollOpts.map((o, i) =>
          `<label>Option ${i + 1} <input data-f="pollopt-${i}" value="${esc(o)}" placeholder="Option ${i + 1}" /></label>`).join("") +
        (pollOpts.length < 4 ? `<button type="button" data-a="poll-addopt">+ Option</button>` : "") + `</div>`;
    }
    if (profOpen) {
      h += `<div><label>Bio <input data-f="bio" value="${esc(d.bio)}" placeholder="Bio (max. 160)" /></label>` +
        `<label>Avatarfarbe <select data-f="color">` +
        GB_COLORS.map((c) => `<option value="${c}"${d.color === c ? " selected" : ""}>${c}</option>`).join("") +
        `</select></label>` +
        `<label>Banner <select data-f="banner">` +
        GB_COLORS.map((c) => `<option value="${c}"${d.banner === c ? " selected" : ""}>${c}</option>`).join("") +
        `</select></label>` +
        `<button type="button" data-a="profilesave">Speichern</button></div>`;
    }
    h += `<div><button type="button" data-a="send">Posten</button> <span class="meta" data-f="count">${d.message.length}/1000</span></div>` +
      `<div data-f="out">${esc(d.out)}</div>` +
      `<div><button type="button" data-a="tab-time">Timeline</button> ` +
      `<button type="button" data-a="tab-dm">Nachrichten</button></div>`;
    return h;
  }
  function render() {
    el.innerHTML = `<div class="tool-form">` + composerHTML() +
      (d.mainTab !== "dm" ? timelineHTML() : dmHTML()) + `</div>`;
  }
  el.addEventListener("input", (ev) => {
    const t = ev.target;
    const f = t.getAttribute && t.getAttribute("data-f");
    if (!f) return;
    if (f === "name") { d.name = t.value; saveDraft(); }
    else if (f === "email") { d.email = t.value; saveDraft(); }
    else if (f === "message") { d.message = t.value; saveDraft(); paintCount(); }
    else if (f === "pollQ") d.pollQ = t.value;
    else if (f === "bio") d.bio = t.value;
    else if (f === "schedAt") d.schedAt = t.value;
    else if (f === "newList") d.newList = t.value;
    else if (f === "filter") { d.filter = t.value; d.page = 1; render(); restoreFocus("filter"); }
    else if (f === "editText") d.editText = t.value;
    else if (f === "dmNew") d.dmNew = t.value;
    else if (f === "dmFind") { d.dmFind = t.value; render(); restoreFocus("dmFind"); }
    else if (f === "dmText") d.dmText = t.value;
    else if (f.startsWith("thread-")) { const n = tparts.slice(); n[parseInt(f.slice(7), 10)] = t.value; tparts = n; }
    else if (f.startsWith("pollopt-")) { const n = pollOpts.slice(); n[parseInt(f.slice(8), 10)] = t.value; pollOpts = n; }
  });
  el.addEventListener("change", (ev) => {
    const t = ev.target;
    const f = t.getAttribute && t.getAttribute("data-f");
    if (!f) return;
    if (f === "color") d.color = t.value;
    else if (f === "banner") d.banner = t.value;
    else if (f === "sort") { d.sort = t.value; d.page = 1; render(); }
    else if (f === "listscope") { d.scope = t.value ? "list:" + t.value : "all"; d.page = 1; render(); }
    else if (f === "dmAsMe") { d.dmAsMe = t.value === "me"; render(); }
  });
  function restoreFocus(f) {
    const n = el.querySelector(`[data-f="${f}"]`);
    if (n) { n.focus(); const v = n.value; n.value = ""; n.value = v; }
  }
  el.addEventListener("keydown", (ev) => {
    const t = ev.target;
    if (t.getAttribute && t.getAttribute("data-f") === "dmText" && ev.key === "Enter" && !ev.shiftKey) {
      ev.preventDefault();
      if (d.dmConvo) { dmSend(d.dmConvo); render(); }
    }
  });
  el.addEventListener("click", (ev) => {
    const tag = ev.target && ev.target.closest ? ev.target.closest("[data-tag]") : null;
    if (tag) { d.filter = "#" + tag.getAttribute("data-tag"); d.page = 1; render(); return; }
    const b = ev.target && ev.target.closest ? ev.target.closest("[data-a]") : null;
    if (!b) return;
    const a = b.getAttribute("data-a");
    const id = b.getAttribute("data-id");
    const R = () => render();
    if (a === "tool") { const tb = toolbar[parseInt(b.getAttribute("data-i"), 10)]; insertTag(tb[1], tb[2]); }
    else if (a === "emoji") insertTag(null, null);
    else if (a === "quote-cancel") { d.quote = null; R(); }
    else if (a === "mode") { d.mode = b.getAttribute("data-m"); R(); }
    else if (a === "prof-toggle") { profOpen = !profOpen; R(); }
    else if (a === "thread-add") { if (tparts.length < 8) { tparts = [...tparts, ""]; R(); } }
    else if (a === "poll-addopt") { if (pollOpts.length < 4) { pollOpts = [...pollOpts, ""]; R(); } }
    else if (a === "profilesave") saveProfile();
    else if (a === "send") send();
    else if (a === "tab-time") { d.mainTab = "time"; R(); }
    else if (a === "tab-dm") { d.mainTab = "dm"; d.dmConvo = null; R(); }
    else if (a === "scope") { d.scope = b.getAttribute("data-s"); d.page = 1; R(); }
    else if (a === "lists-toggle") { listsOpen = !listsOpen; R(); }
    else if (a === "notifs-toggle") { notifsOpen = !notifsOpen; R(); }
    else if (a === "notifs-read") { markNotifsRead(); R(); }
    else if (a === "list-new") { createList(); R(); }
    else if (a === "list-view") { d.scope = "list:" + id; d.page = 1; R(); }
    else if (a === "list-del") {
      try { storeSet("gblists", gbLoad("gblists").filter((x) => x.id !== id)); } catch { /* ignore */ }
      if (d.scope === "list:" + id) d.scope = "all";
      reloadLists(); R();
    }
    else if (a === "list-unmember") {
      const all = gbLoad("gblists");
      const li = all.find((x) => x.id === id);
      if (li) li.members = li.members.filter((x) => x !== b.getAttribute("data-m"));
      try { storeSet("gblists", all); } catch { /* ignore */ }
      reloadLists(); R();
    }
    else if (a === "list-addmember") {
      const box = b.parentElement;
      const inp = box ? box.querySelector("input") : null;
      const nm = inp ? inp.value.trim().slice(0, 40) : "";
      if (!nm) return;
      const all = gbLoad("gblists");
      const li = all.find((x) => x.id === id);
      if (li && li.members.indexOf(nm) < 0) li.members.push(nm);
      try { storeSet("gblists", all); } catch { /* ignore */ }
      reloadLists(); R();
    }
    else if (a === "unmute") { unmute(b.getAttribute("data-n")); R(); }
    else if (a === "sched-plan") schedulePost();
    else if (a === "sched-toggle") { schedOpen = !schedOpen; R(); }
    else if (a === "sched-cancel") {
      try { storeSet("gbsched", gbLoad("gbsched").filter((x) => x.id !== id)); } catch { /* ignore */ }
      R();
    }
    else if (a === "trend") { d.filter = "#" + b.getAttribute("data-t"); d.page = 1; R(); }
    else if (a === "prof-follow") { toggleFollow(b.getAttribute("data-n")); R(); }
    else if (a === "prof-tab") { d.profileTab = b.getAttribute("data-t"); d.page = 1; R(); }
    else if (a === "prof-dm") { dmOpen(b.getAttribute("data-n")); R(); }
    else if (a === "prof-back") { d.profile = null; d.page = 1; R(); }
    else if (a === "suggest") { d.profile = b.getAttribute("data-n"); d.page = 1; R(); }
    else if (a === "post-profile") { d.profile = b.getAttribute("data-n"); d.profileTab = "posts"; d.page = 1; R(); }
    else if (a === "post-follow") { toggleFollow(b.getAttribute("data-n")); R(); }
    else if (a === "like") { toggleLike(id); R(); }
    else if (a === "open") { toggleOpen(id); R(); }
    else if (a === "repost") { toggleRepost(id); R(); }
    else if (a === "quote") { d.quote = id; d.mode = "post"; R(); }
    else if (a === "bm") { toggleBm(id); R(); }
    else if (a === "pin") { togglePin(id); R(); }
    else if (a === "edit") { const p = entries.find((x) => x.id === id); d.editing = id; d.editText = p ? p.message : ""; R(); }
    else if (a === "share") { const p = entries.find((x) => x.id === id); if (p) sharePost(p); }
    else if (a === "permalink") { copyText(gbPostUrl(id), "Permalink kopiert."); }
    else if (a === "mute") { muteAuthor(b.getAttribute("data-n")); R(); }
    else if (a === "del") { removePost(id); R(); }
    else if (a === "edit-save") { saveEdit(id); R(); }
    else if (a === "edit-cancel") { d.editing = null; R(); }
    else if (a === "vote") { vote(id, parseInt(b.getAttribute("data-i"), 10)); R(); }
    else if (a === "reply-send") { sendReply(id, b); R(); }
    else if (a === "reply-del") { removeReply(id, parseInt(b.getAttribute("data-i"), 10)); R(); }
    else if (a === "page-prev") { d.page = Math.max(1, d.page - 1); R(); }
    else if (a === "page-next") { d.page = d.page + 1; R(); }
    else if (a === "dm-new") {
      const nm = d.dmNew.trim().slice(0, 40);
      if (!nm) return;
      d.dmNew = ""; dmOpen(nm); R();
    }
    else if (a === "dm-archtoggle") { d.dmShowArch = !d.dmShowArch; R(); }
    else if (a === "dm-pin" || a === "dm-arch" || a === "dm-del" || a === "dm-open") {
      if (a === "dm-pin") { const a2 = dmList(); const t = a2.find((y) => y.id === id); if (t) t.pinned = !t.pinned; dmSave(a2); }
      else if (a === "dm-arch") { const a2 = dmList(); const t = a2.find((y) => y.id === id); if (t) t.archived = !t.archived; dmSave(a2); }
      else if (a === "dm-del") dmSave(dmList().filter((y) => y.id !== id));
      else { d.dmConvo = id; d.dmAsMe = true; d.dmReply = null; d.dmFind = ""; }
      R();
    }
    else if (a === "dm-back") { d.dmConvo = null; R(); }
    else if (a === "dm-reply") { d.dmReply = id; R(); }
    else if (a === "dm-share") {
      const all = dmList();
      const c = all.find((x) => x.id === d.dmConvo);
      const m = c && c.msgs.find((x) => x.id === id);
      if (m && m.text) {
        publishOne({ name: actor(), message: m.text }, null);
        clearComposer(); d.mainTab = "time"; setOut("Im Feed geteilt."); R();
      }
    }
    else if (a === "dm-msgdel") {
      const a2 = dmList(); const cc = a2.find((x) => x.id === d.dmConvo);
      if (cc) cc.msgs = cc.msgs.filter((x) => x.id !== id);
      dmSave(a2); R();
    }
    else if (a === "dm-replycancel") { d.dmReply = null; R(); }
    else if (a === "dm-send") { dmSend(id); R(); }
    else if (a === "dm-rec") dmToggleRec(id);
  });
  render();
  return () => {
    if (dmRecTimer) clearInterval(dmRecTimer);
    try { if (dmRec) dmRec.stop(); } catch { /* ignore */ }
    if (dmRecStream) dmRecStream.getTracks().forEach((t) => { try { t.stop(); } catch { /* ignore */ } });
  };
}

function hash(s) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
}

export function ViewSignin(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<label>Benutzername <input data-f="user" placeholder="Benutzername" /></label>` +
    `<label>Passwort <input type="password" data-f="pass" placeholder="Passwort" /></label>` +
    `<button type="button" data-a="login">Login</button> ` +
    `<button type="button" data-a="reg">Registrieren</button> ` +
    `<button type="button" data-a="logout">Logout</button>` +
    `<div data-f="out"></div></div>`;
  const userI = el.querySelector('[data-f="user"]');
  const passI = el.querySelector('[data-f="pass"]');
  const out = el.querySelector('[data-f="out"]');
  const users = () => storeGet("users", {});
  function refresh() {
    let cur = null;
    try { cur = sessionStorage.getItem("d5:session"); } catch { /* ignore */ }
    out.textContent = cur ? "Eingeloggt als: " + cur + " (Logout: einfach anderen Benutzer anmelden oder Sitzung schließen)" : "Nicht eingeloggt.";
  }
  refresh();
  el.querySelector('[data-a="login"]').addEventListener("click", () => {
    const u = users();
    if (u[userI.value] && u[userI.value] === hash(passI.value)) {
      try { sessionStorage.setItem("d5:session", userI.value); } catch { /* ignore */ }
      out.textContent = "Login erfolgreich: " + userI.value;
    } else out.textContent = "Fehler: ungültige Anmeldedaten.";
    refresh();
  });
  el.querySelector('[data-a="reg"]').addEventListener("click", () => {
    if (!userI.value || !passI.value) { out.textContent = "Benutzername und Passwort eingeben."; return; }
    const u = users();
    if (u[userI.value]) { out.textContent = "Benutzer existiert bereits."; return; }
    u[userI.value] = hash(passI.value); storeSet("users", u);
    out.textContent = "Registriert: " + userI.value + ". Jetzt einloggen.";
  });
  el.querySelector('[data-a="logout"]').addEventListener("click", () => {
    try { sessionStorage.removeItem("d5:session"); } catch { /* ignore */ }
    refresh();
  });
}

const B62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function ViewShortener(el) {
  el.innerHTML = `<div class="tool-form">` +
    `<label>Original-URL <input type="url" data-f="url" placeholder="https://example.com/seite" /></label>` +
    `<button type="button" data-a="add">Kürzen</button>` +
    `<div data-f="out"></div><div data-f="list"></div></div>`;
  const urlI = el.querySelector('[data-f="url"]');
  const out = el.querySelector('[data-f="out"]');
  const list = el.querySelector('[data-f="list"]');
  function render() {
    const links = storeGet("shortlinks", {});
    list.innerHTML = `<p class="meta">${Object.keys(links).length} Kurzlinks gespeichert.</p>` +
      (Object.keys(links).length === 0 ? `<p class="meta">Noch keine Links.</p>` : Object.keys(links).map((code) => {
        const l = links[code];
        return `<article class="card"><h3><a href="#/go/${esc(code)}">d5:${esc(code)}</a></h3>` +
          `<p class="meta">${esc(l.url)}</p><p class="meta">Aufrufe: ${l.visits}</p></article>`;
      }).join(""));
  }
  el.querySelector('[data-a="add"]').addEventListener("click", () => {
    const u = urlI.value.trim();
    if (!/^https?:\/\/.+\..+/.test(u)) { out.textContent = "Bitte eine gültige http(s)-URL eingeben."; return; }
    const links = storeGet("shortlinks", {});
    let code;
    do {
      code = "";
      for (let i = 0; i < 6; i++) code += B62[Math.floor(Math.random() * 62)];
    } while (links[code]);
    links[code] = { url: u, visits: 0 };
    storeSet("shortlinks", links);
    urlI.value = "";
    out.textContent = "Kurzlink: d5:" + code;
    render();
  });
  render();
}

export function ViewGo(el, props) {
  const links = storeGet("shortlinks", {});
  const hit = links[props.code];
  if (!hit) {
    el.innerHTML = `<div><p>Unbekannter Kurzlink: ${esc(props.code)}</p><p><a href="#/segments">Zu den Segmenten</a></p></div>`;
    return;
  }
  el.innerHTML = `<div><h1>d5:${esc(props.code)}</h1>` +
    `<p class="meta">Weiterleitung zu ${esc(hit.url)} …</p>` +
    `<p><a href="${esc(hit.url)}" rel="noopener">Falls nichts passiert, hier klicken</a></p></div>`;
  links[props.code].visits++;
  storeSet("shortlinks", links);
  const t = setTimeout(() => { window.location.href = hit.url; }, 600);
  return () => clearTimeout(t);
}
