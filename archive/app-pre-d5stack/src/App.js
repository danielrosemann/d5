/* d5 shell — hash router, feed, rails. Vanilla, no framework, no build step. */
import { ViewCalc, ViewBmi, ViewBruch, ViewTokyo, ViewVerbrauch, ViewWetter } from "./tools/CalcTools.js";
import { ViewSnake, ViewTictactoe, ViewPong, ViewHangman, ViewGuess, View2048, ViewTank, ViewTama, ViewViz, ViewPark, ViewOrb, ViewOsquiz, ViewShoot, ViewCcna, ViewDice } from "./tools/Games.js";
import { ViewBedwars, ViewBuildffa, ViewClanwars } from "./tools/McGames.js";
import { ViewGuestbook, ViewSignin, ViewShortener, ViewGo } from "./tools/Apps.js";
import { ViewSplitwise, ViewSpeedtest, ViewSorting, ViewTodo, ViewNotes, ViewDataopt } from "./tools/Apps2.js";
import { ViewLock, ViewTablist, ViewAutosave, ViewRestart, ViewChest, ViewRanditem, ViewQuests, ViewLobby, ViewDirect, ViewElytra, ViewHorde, ViewTemplate, ViewAnticheat, ViewRolesync, ViewSandstone, ViewArena, ViewLocate, ViewTnt, ViewVoice, ViewHello, ViewPseudo } from "./tools/McTools.js";
import { ViewFortune, ViewApocalypse, ViewHearth, ViewRealms, ViewChall, ViewStreuland } from "./tools/McMisc.js";
import { ViewTrip } from "./tools/Trip.js";
import { ViewStream } from "./tools/Stream.js";
import { esc } from "./store.js";

let catalogData = [];
let catErr = "";
let catLoaded = false;
let catPromise = null;
function ensureCatalog() {
  if (catLoaded) return catPromise;
  catLoaded = true;
  catPromise = fetch("/catalog.json").then((r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }).then((d) => { catalogData = d; return true; }).catch((e) => {
    catErr = "Segments failed to load (" + e.message + ") — serve via the server.";
    return false;
  });
  return catPromise;
}
function catalog() { return catalogData; }

const feedSubs = new Set();
const favSubs = new Set();
function emit(set) { set.forEach((fn) => { try { fn(); } catch { /* ignore */ } }); }
function onFeed(fn) { feedSubs.add(fn); return () => feedSubs.delete(fn); }
function onFav(fn) { favSubs.add(fn); return () => favSubs.delete(fn); }

const RUNNABLE = {
  "stranded-horizons": "game.html",
  "uptime-site": "public/index.html",
  "clearcall": "client/index.html",
  "securestream-vpn": "client/index.html",
  "zapfile-html-css-javascript": "indexs.html",
  "color-cascade-browser-video-game": "color-cascade/index.html",
  "cascadeprojects": "windsurf-project/index.html",
  "browser-game": "index.html",
  "volcan-chico": "index.html",
};

const PORTED = {
  "calculator": "calc",
  "bodymassindex": "bmi",
  "die-klasse-bruch": "bruch",
  "tokyo-metro-pricing": "tokyo",
  "kilometerzaehler": "verbrauch",
  "wetter-daten-analyse": "wetter",
  "snake": "snake",
  "tic-tac-toe": "tictactoe",
  "ping-pong": "pong",
  "guestbook-html-css-javascript": "guestbook",
  "link-shortener": "shortener",
  "splitwise": "splitwise",
  "todo": "todo",
  "speedtest": "speedtest",
  "sorting-script": "sorting",
  "bedwars": "bedwars",
  "buildffa-revamp": "buildffa",
  "clan-wars": "clanwars",
  "automatic-login-plugin": "signin",
  "autosaver-minecraft": "autosave",
  "broadcast-restart-plugin": "restart",
  "chestspawner": "chest",
  "connecthub-java-mc-plugin": "lobby",
  "directserverconnect": "direct",
  "elytra-plugin": "elytra",
  "horden-plugin": "horde",
  "minecraft-minigame-template": "template",
  "minecraft-anticheat": "anticheat",
  "questsystem": "quests",
  "randomitem": "randitem",
  "rolesync": "rolesync",
  "sandstone-remover-pocketmine": "sandstone",
  "sessionlockplugin": "lock",
  "tablist": "tablist",
  "voicechat": "voice",
  "arena-auto-reset": "arena",
  "locate-structure-minecraft": "locate",
  "tnt-remover": "tnt",
  "sessionlock": "lock",
  "helloworld": "hello",
  "pseudocode": "pseudo",
  "pillars-of-fortune": "fortune",
  "apocalypseunleashed": "apocalypse",
  "challenges-source": "chall",
  "hearthrift": "hearth",
  "browser-game-open-world-minigame": "realms",
  "streuland": "streuland",
  "hangmen": "hangman",
  "guess-the-number": "guess",
  "2048": "play2048",
  "tank-shooter-browser": "tank",
  "tamagotchi-game": "tama",
  "audio-visualizer": "viz",
  "gpt-5-mini-game": "orb",
  "10billionvaluation": "osquiz",
  "shooter-html-css-javascript-and-python": "shoot",
  "fun-ccna-learning": "ccna",
};

const TOOLS = [
  { id: "calc", title: "Calculator", desc: "25 ops, mirrors archive/calculator.", View: ViewCalc },
  { id: "bmi", title: "BMI Rechner", desc: "Mirrors bodymassindex thresholds verbatim.", View: ViewBmi },
  { id: "bruch", title: "Klasse Bruch", desc: "Fraction reduce via gcd.", View: ViewBruch },
  { id: "tokyo", title: "Tokyo Metro Pricing", desc: "Fare table by distance.", View: ViewTokyo },
  { id: "verbrauch", title: "Kilometerzähler", desc: "Fuel consumption per 100 km.", View: ViewVerbrauch },
  { id: "wetter", title: "Wetter Daten Analyse", desc: "Record parser + sort.", View: ViewWetter },
  { id: "snake", title: "Snake", desc: "Port of games/snake.", View: ViewSnake },
  { id: "tictactoe", title: "Tic-Tac-Toe", desc: "Human X vs random bot O + tally.", View: ViewTictactoe },
  { id: "pong", title: "Ping Pong", desc: "W/S vs AI, first to 5, points shop.", View: ViewPong },
  { id: "hangman", title: "Hangman", desc: "Port of games/hangmen: German words, 7 tries.", View: ViewHangman },
  { id: "guess", title: "Guess the Number", desc: "Port of guess-the-number: 1-100, 10 tries.", View: ViewGuess },
  { id: "play2048", title: "2048", desc: "Port of games/2048: slide and merge to 2048.", View: View2048 },
  { id: "tank", title: "TankBlaster", desc: "Port of tank-shooter-browser: dodge and shoot.", View: ViewTank },
  { id: "tama", title: "Tamagotchi", desc: "Port of tamagotchi-game backend: feed/play/sleep, localStorage.", View: ViewTama },
  { id: "viz", title: "Audio Visualizer", desc: "Port of utilities/audio-visualizer: mic or demo tone bars.", View: ViewViz },
  { id: "orb", title: "Orb Runner", desc: "Port of ai/gpt-5-mini-game: one-input orbital dodger.", View: ViewOrb },
  { id: "osquiz", title: "OS Picker", desc: "Port of archive/10billionvaluation: 4-question OS recommender.", View: ViewOsquiz },
  { id: "shoot", title: "Action Shooter", desc: "Port of games/shooter-html-css-javascript-and-python: arrows + space shooter.", View: ViewShoot },
  { id: "ccna", title: "CCNA Quiz", desc: "Port of learning/fun-ccna-learning: 14 quizzes, 79 questions.", View: ViewCcna },
  { id: "dice", title: "Dice", desc: "Roll any dice, totals plus saved history.", View: ViewDice },
  { id: "trip", title: "Trip to the Makers", desc: "Meta HQ pilgrimage: timed days, checklist, budget, sights, videos.", View: ViewTrip },
  { id: "park", title: "Theme Park Tycoon", desc: "Build rides, attract visitors, reach €5000.", View: ViewPark },
  { id: "bedwars", title: "BedWars (web)", desc: "Native rewrite of the Java BedWars plugin: generators, shop tiers, bed armor, events.", View: ViewBedwars },
  { id: "buildffa", title: "BuildFFA (web)", desc: "Native rewrite of the Java BuildFFA plugin: arena FFA, kills/deaths/KD.", View: ViewBuildffa },
  { id: "clanwars", title: "ClanWars (web)", desc: "Native rewrite of the Java ClanWars plugin: clans, battles, ratings.", View: ViewClanwars },
  { id: "guestbook", title: "Guestbook", desc: "Social feed v2 + DMs: quotes, threads, polls, bookmarks, profiles, lists, drafts, schedule, edits, pins, mutes, permalinks, private Chats mit Sprachnachrichten.", View: ViewGuestbook },
  { id: "signin", title: "Login Demo", desc: "Local auth demo.", View: ViewSignin },
  { id: "shortener", title: "Link Shortener", desc: "Base62 + visit counter.", View: ViewShortener },
  { id: "splitwise", title: "Splitwise", desc: "Equal splits, balances, settle-up.", View: ViewSplitwise },
  { id: "speedtest", title: "Speedtest", desc: "Live ping + download.", View: ViewSpeedtest },
  { id: "sorting", title: "Sortier-Planer", desc: "Extension map, exports move scripts.", View: ViewSorting },
  { id: "todo", title: "ToDo", desc: "Task list with localStorage.", View: ViewTodo },
  { id: "notes", title: "NoteNest", desc: "AES-GCM encrypted notes.", View: ViewNotes },
  { id: "dataopt", title: "Edge-Payload-Decoder", desc: "Payload decoder.", View: ViewDataopt },
  { id: "lock", title: "SessionLock", desc: "Port of SessionLock/sessionlockplugin: PIN lock screen.", View: ViewLock },
  { id: "tablist", title: "Tablist", desc: "Port of tablist: player list with ping.", View: ViewTablist },
  { id: "autosave", title: "Autosaver", desc: "Port of autosaver-minecraft: interval world saves.", View: ViewAutosave },
  { id: "restart", title: "BroadcastRestart", desc: "Port of broadcast-restart-plugin: restart countdown.", View: ViewRestart },
  { id: "chest", title: "ChestSpawner", desc: "Port of chestspawner: loot chest generator.", View: ViewChest },
  { id: "randitem", title: "RandomItem", desc: "Port of randomitem: timed random drops.", View: ViewRanditem },
  { id: "quests", title: "QuestSystem", desc: "Port of questsystem: quest tracker.", View: ViewQuests },
  { id: "lobby", title: "Lobby + ConnectHub", desc: "Port of lobby-system/connecthub: server selector.", View: ViewLobby },
  { id: "direct", title: "DirectServerConnect", desc: "Port of directserverconnect: host/port ping.", View: ViewDirect },
  { id: "elytra", title: "Elytra", desc: "Port of elytra-plugin: glide calculator.", View: ViewElytra },
  { id: "horde", title: "Horden", desc: "Port of horden-plugin: horde waves.", View: ViewHorde },
  { id: "template", title: "MinigameTemplate", desc: "Port of minigame-template(s): starter-kit generator.", View: ViewTemplate },
  { id: "anticheat", title: "AntiCheat", desc: "Port of minecraft-anticheat: CPS detector demo.", View: ViewAnticheat },
  { id: "rolesync", title: "RoleSync", desc: "Port of rolesync: MC/Discord role mapper.", View: ViewRolesync },
  { id: "sandstone", title: "SandstoneRemover", desc: "Port of sandstone-remover: block filter sim.", View: ViewSandstone },
  { id: "arena", title: "ArenaAutoReset", desc: "Port of arena-auto-reset: reset timer.", View: ViewArena },
  { id: "locate", title: "LocateStructure", desc: "Port of locate-structure: seed-based finder.", View: ViewLocate },
  { id: "tnt", title: "TNTRemover", desc: "Port of tnt-remover: blast toggle.", View: ViewTnt },
  { id: "voice", title: "VoiceChat", desc: "Port of voicechat: channel sim.", View: ViewVoice },
  { id: "hello", title: "HelloWorld", desc: "Port of archive/helloworld.", View: ViewHello },
  { id: "pseudo", title: "Pseudocode Runner", desc: "Tiny SET/ADD/PRINT/LOOP interpreter.", View: ViewPseudo },
  { id: "fortune", title: "PillarsOfFortune", desc: "Port of pillars-of-fortune: timed loot pillar.", View: ViewFortune },
  { id: "apocalypse", title: "ApocalypseUnleashed", desc: "Port of apocalypseunleashed: survive 15 disasters.", View: ViewApocalypse },
  { id: "hearth", title: "Hearthrift", desc: "Port of hearthrift: daily + PvP rewards.", View: ViewHearth },
  { id: "realms", title: "RealmOfWonders", desc: "Port of games/browser-game-open-world-minigame: stats + achievements.", View: ViewRealms },
  { id: "chall", title: "Challenges", desc: "Port of challenges-source: timed challenge runner.", View: ViewChall },
  { id: "streuland", title: "Streuland Invites", desc: "Port of streuland invite-code signup flow.", View: ViewStreuland },
  { id: "stream", title: "Stream Studio", desc: "Twitch-artig: Kanal, Live mit Kamera, Chat mit Emotes/Mods/AutoMod/VIPs, Punkten, Vorhersagen, Umfragen, Hype, Clips, VODs mit Kapiteln, Planung.", View: ViewStream },
];

const SECTIONS = [
  { id: "everyday", title: "Everyday", ids: ["calc", "bmi", "bruch", "tokyo", "verbrauch", "wetter", "todo", "notes", "shortener", "splitwise", "guestbook", "signin", "speedtest", "sorting", "dataopt", "lock"] },
  { id: "play", title: "Play", ids: ["snake", "tictactoe", "pong", "hangman", "guess", "play2048", "tank", "tama", "viz", "park", "trip", "stream", "orb", "osquiz", "shoot", "ccna", "dice"] },
  { id: "minecraft", title: "Minecraft & servers", ids: ["bedwars", "buildffa", "clanwars", "lobby", "direct", "quests", "chest", "randitem", "arena", "locate", "tnt", "voice", "autosave", "restart", "tablist", "elytra", "horde", "template", "anticheat", "rolesync", "sandstone"] },
  { id: "stories", title: "Worlds & stories", ids: ["hello", "pseudo", "fortune", "apocalypse", "hearth", "realms", "chall", "streuland"] },
];

function storeGet(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch { return fb; } }
function storeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }
function favs() { return storeGet("d5_fav", []); }
function isFav(id) { return favs().includes(id); }
function toggleFav(id) {
  const f = favs();
  const i = f.indexOf(id);
  if (i >= 0) f.splice(i, 1); else f.push(id);
  storeSet("d5_fav", f);
  emit(favSubs);
}
function pushRecent(id) {
  const r = storeGet("d5_recent", []).filter((x) => x !== id);
  r.unshift(id);
  storeSet("d5_recent", r.slice(0, 8));
}
function toolById(id) { return TOOLS.find((t) => t.id === id) || null; }
function bySlug(s) { return catalog().find((e) => e.slug === s) || null; }
function rank(e) { return PORTED[e.slug] ? 0 : (RUNNABLE[e.slug] ? 1 : 2); }
function searchAll(q) {
  q = (q || "").toLowerCase().trim();
  if (!q) return { tools: [], entries: [] };
  const tools = TOOLS.filter((t) => (t.id + " " + t.title + " " + t.desc).toLowerCase().includes(q)).slice(0, 12);
  const entries = catalog().filter((e) => (e.slug + " " + e.name + " " + e.category + " " + e.stack).toLowerCase().includes(q));
  entries.sort((a, b) => rank(a) - rank(b));
  return { tools, entries: entries.slice(0, 12) };
}
function getFeed() { return storeGet("d5_feed", []); }
function addFeedPost(text) {
  const posts = getFeed();
  posts.unshift({ text, time: Date.now(), id: Date.now() });
  storeSet("d5_feed", posts.slice(0, 50));
  emit(feedSubs);
}
function seededPosts() {
  return [
    { who: "d5 · ecosystem", handle: "@d5", badge: "all 140 segments", body: "d5 merges every experiment into one super-app — games, tools, Minecraft ports, and 140 segments share one shell and one d5: state.", time: "now", likes: "1.2K", reposts: "241", replies: "89", views: "48K" },
    { who: "BedWars (web)", handle: "@minecraft", badge: "native", body: "Native rewrite of the Java BedWars plugin — generators, shop tiers, bed armor, events. Open #/tool/bedwars to play.", time: "2h", likes: "842", reposts: "112", replies: "41", views: "23K" },
    { who: "Snake · Play", handle: "@games", badge: "play", body: "Classic snake with the For You feed — high score, swipe, and instant retry. Everything runs static, no backend.", time: "4h", likes: "610", reposts: "88", replies: "23", views: "19K" },
    { who: "Guestbook · Everyday", handle: "@tools", badge: "localStorage", body: "BBCode guestbook now posts into the same d5: store as the composer. Write once, appears in Following.", time: "5h", likes: "432", reposts: "54", replies: "18", views: "12K" },
    { who: "infra-pilot", handle: "@github", badge: "segments", body: "Python + management panel + discord-service kept under segments/github/infra-pilot. CI remapped to that path — use segments to browse source.", time: "6h", likes: "311", reposts: "42", replies: "9", views: "9K" },
    { who: "d5niel", handle: "@d5_iel", badge: "profile", body: "I tinkered the last few weeks. No other commits — because d5 is building itself. One app, many surfaces.", time: "8h", likes: "2.1K", reposts: "320", replies: "102", views: "61K" },
  ];
}
function userPost(x) {
  return { who: "d5niel", handle: "@d5_iel", badge: "you", body: x.text, time: new Date(x.time).toLocaleTimeString(), likes: "0", reposts: "0", replies: "0", views: "0" };
}
function sourceWhy(e) {
  const s = (e.stack || "") + " " + (e.status || "");
  if (/Minecraft|Bukkit|Spigot|Java/i.test(s)) return "Runs on a Java/Minecraft server (Bukkit/Spigot API) — a browser cannot load it. Play the native rewrite under Tools instead.";
  if (/Flutter|Dart/.test(s)) return "Needs the Flutter/Dart toolchain to build — not runnable from a static page.";
  if (/Flask|Django|PHP|MySQL|backend/i.test(s)) return "Needs a server backend (or database) — the static app replaces it with an in-browser port where one exists.";
  if (/Discord bot/i.test(s)) return "A Discord bot needs tokens and a live gateway connection — kept as source.";
  return "Kept as source: no browser entry point (desktop tooling, scripts, or data).";
}

function toolCardHTML(t) {
  return `<div class="card"><strong>${esc(t.title)}</strong>` +
    `<p class="meta">${esc(t.desc)}</p>` +
    `<div class="card-row"><a class="btn" href="#/tool/${esc(t.id)}">Open</a>` +
    `<button class="fav" title="Favorite" data-tool="${esc(t.id)}">${isFav(t.id) ? "★" : "☆"}</button>` +
    `</div></div>`;
}
function wireToolCards(root) {
  root.querySelectorAll("button.fav[data-tool]").forEach((b) => {
    b.addEventListener("click", () => {
      toggleFav(b.getAttribute("data-tool"));
      b.textContent = isFav(b.getAttribute("data-tool")) ? "★" : "☆";
    });
  });
}

function feedCardHTML(p) {
  return `<div class="feed-card"><div class="feed-head">` +
    `<div class="avatar sm">${esc((p.who || "?")[0].toUpperCase())}</div>` +
    `<div><div><span class="name">${esc(p.who)}</span>` +
    `<span class="handle">${esc(" " + p.handle + " · " + p.time)}</span>` +
    (p.badge ? `<span class="badge">${esc(" " + p.badge)}</span>` : "") +
    `</div></div></div>` +
    `<div class="feed-body">${esc(p.body)}</div>` +
    `<div class="feed-actions"><span>💬 ${esc(p.replies || "12")}</span>` +
    `<span>🔁 ${esc(p.reposts || "34")}</span>` +
    `<span>♥ ${esc(p.likes || "120")}</span>` +
    `<span>▭ ${esc(p.views || "4K")}</span><span>↥</span>` +
    (p.tool ? `<a href="#/tool/${esc(p.tool)}">Open →</a>` : "") +
    `</div></div>`;
}

function Home(el) {
  function render() {
    const posts = [...getFeed().map(userPost), ...seededPosts()].slice(0, 12);
    const cont = storeGet("d5_recent", []).map(toolById).filter(Boolean).slice(0, 3);
    el.innerHTML =
      (cont.length
        ? `<h3>Continue — pick up where you left off</h3><div class="cards">${cont.map(toolCardHTML).join("")}</div>`
        : "") +
      `<div>${posts.map(feedCardHTML).join("")}</div>` +
      `<p class="meta"><a href="#/segments">Browse all ${catalog().length} segments →</a></p>`;
    wireToolCards(el);
  }
  render();
  return onFeed(render);
}

function Following(el) {
  function render() {
    const posts = getFeed();
    const fv = favs().map(toolById).filter(Boolean);
    el.innerHTML = `<h2>Following</h2>` +
      `<p class="meta">Only your favorites and your own posts. Star tools to pin them here.</p>` +
      (posts.length
        ? `<h3>Your posts</h3>${posts.map((x) => feedCardHTML(userPost(x))).join("")}`
        : "") +
      (fv.length
        ? `<h3>Favorites</h3><div class="cards">${fv.map(toolCardHTML).join("")}</div>`
        : `<p class="meta">No favorites yet. Open any tool and tap ☆.</p>`);
    wireToolCards(el);
  }
  render();
  const off1 = onFeed(render);
  const off2 = onFav(render);
  return () => { off1(); off2(); };
}

let exploreQ = "";
let segmentsQ = "";

function Explore(el, props) {
  exploreQ = props.q || "";
  function resultsHTML() {
    if (!exploreQ.trim()) {
      return TOOLS.slice(0, 16).map((t) => feedCardHTML({
        who: t.title, handle: "@tools " + t.id, badge: "tool", body: t.desc,
        time: "·", likes: "♥", reposts: "🔁", replies: "💬", views: "▭", tool: t.id,
      })).join("");
    }
    const res = searchAll(exploreQ);
    if (!res.tools.length && !res.entries.length) return `<p class="meta">No matches.</p>`;
    return res.tools.map((t) =>
      `<div class="feed-card"><div class="feed-head"><span class="name">${esc(t.title)}</span></div>` +
      `<div class="feed-body">${esc(t.desc)}</div>` +
      `<a href="#/tool/${esc(t.id)}" class="btn small">Open →</a></div>`
    ).join("") + res.entries.map((e) =>
      `<div class="feed-card"><div class="feed-body">${esc(e.name)}</div>` +
      `<p class="meta">${esc(e.category)} · ${esc(e.stack)}</p>` +
      (PORTED[e.slug]
        ? `<a href="#/tool/${esc(PORTED[e.slug])}">Open native port</a>`
        : `<a href="#/segment/${esc(e.slug)}">Details</a>`) +
      `</div>`
    ).join("");
  }
  el.innerHTML = `<h2>Explore</h2>` +
    `<p class="meta">Search every tool and every segment in one place.</p>` +
    `<input type="search" placeholder="Search d5…" value="${esc(exploreQ)}" class="search" />` +
    `<div class="cards"></div>`;
  const box = el.querySelector("input.search");
  const out = el.querySelector("div.cards");
  out.innerHTML = resultsHTML();
  box.addEventListener("input", () => { exploreQ = box.value; out.innerHTML = resultsHTML(); });
}

function segLink(e) {
  return PORTED[e.slug]
    ? `<a href="#/tool/${esc(PORTED[e.slug])}">Open native port</a>`
    : `<a href="#/segment/${esc(e.slug)}">Details</a>`;
}

function Segments(el, props) {
  segmentsQ = props.q || "";
  function listHTML() {
    const f = segmentsQ.toLowerCase();
    return catalog().slice().sort((a, b) => rank(a) - rank(b))
      .filter((e) => !f || (e.slug + " " + e.name + " " + e.category + " " + e.stack).toLowerCase().includes(f))
      .map((e) =>
        `<div class="card"><strong>${esc(e.name)}</strong>` +
        `<p class="meta">${esc(e.category)} · ${esc(e.stack)}</p>${segLink(e)}</div>`
      ).join("");
  }
  el.innerHTML = `<h2>Segments</h2>` +
    `<p class="meta">${catalog().length} entries. Native ports open directly — this shelf keeps every source segment and embed.</p>` +
    `<input type="search" placeholder="filter…" value="${esc(segmentsQ)}" />` +
    `<div class="cards"></div>`;
  const box = el.querySelector('input[type="search"]');
  const out = el.querySelector("div.cards");
  out.innerHTML = listHTML();
  box.addEventListener("input", () => { segmentsQ = box.value; out.innerHTML = listHTML(); });
}

function Segment(el, props) {
  const e = bySlug(props.slug);
  if (!e) {
    el.innerHTML = `<h2>Not found</h2><p class="meta">No segment with slug ${esc(props.slug)}</p>`;
    return;
  }
  const t = PORTED[e.slug] ? toolById(PORTED[e.slug]) : null;
  let mid = "";
  if (PORTED[e.slug]) {
    mid = `<p>Native web port: ${esc(t ? t.title : PORTED[e.slug])}</p>` +
      `<a class="btn" href="#/tool/${esc(PORTED[e.slug])}">Open the working port</a>`;
  } else if (RUNNABLE[e.slug]) {
    mid = `<iframe class="embed" title="${esc(e.name)}" src="/${esc(e.path)}/${esc(RUNNABLE[e.slug])}"></iframe>` +
      `<p class="meta">Embedded from ${esc(e.path)}/${esc(RUNNABLE[e.slug])}</p>`;
  } else {
    mid = `<p>${esc(sourceWhy(e))}</p><p class="meta">Source lives in ${esc(e.path)} — open it from the repo checkout.</p>`;
  }
  el.innerHTML = `<h2>${esc(e.name)}</h2>` +
    `<p class="meta">${esc(e.category)} · ${esc(e.stack)}</p>` +
    `<p class="meta">${esc(e.status)}</p>${mid}<pre class="meta">Loading README…</pre>`;
  const pre = el.querySelector("pre.meta");
  fetch("/" + e.path + "/README.md").then((r) => {
    if (!r.ok) throw 0;
    return r.text();
  }).then((txt) => { pre.textContent = txt.slice(0, 4000); }).catch(() => {
    pre.textContent = e.hasReadme
      ? "README present in repo (fetch blocked — serve via the server)."
      : "No README in repo.";
  });
}

function ToolsFiltered(el, props) {
  function render() {
    const sec = SECTIONS.find((s) => s.id === props.sectionId);
    const favsRow = favs().map(toolById).filter(Boolean);
    const shown = props.sectionId ? SECTIONS.filter((s) => s.id === props.sectionId) : SECTIONS;
    el.innerHTML = `<h2>${esc(sec ? sec.title : "Tools")}</h2>` +
      `<p class="meta">${TOOLS.length} working in-browser tools — one ecosystem, no backend.</p>` +
      (favsRow.length
        ? `<h3>Favorites</h3><div class="cards">${favsRow.map(toolCardHTML).join("")}</div>`
        : "") +
      shown.map((s) =>
        `<h3>${esc(s.title)}</h3><div class="cards">` +
        s.ids.map(toolById).filter(Boolean).map(toolCardHTML).join("") + `</div>`
      ).join("");
    wireToolCards(el);
  }
  render();
  return onFav(render);
}

function Profile(el) {
  function render() {
    const posts = getFeed();
    const rec = storeGet("d5_recent", []).map(toolById).filter(Boolean);
    el.innerHTML = `<h2>d5niel</h2>` +
      `<p class="meta">@d5_iel · the builder. One brain, 140 segments.</p>` +
      `<div class="cards"><div class="card">${TOOLS.length} tools</div>` +
      `<div class="card">${catalog().length} segments</div>` +
      `<div class="card">${favs().length} favorites</div>` +
      `<div class="card">${posts.length} posts</div></div>` +
      `<h3>Your posts</h3>` +
      (posts.length
        ? posts.map((x) => feedCardHTML({ ...userPost(x), time: new Date(x.time).toLocaleString() })).join("")
        : `<p class="meta">No posts yet — use the composer above.</p>`) +
      (rec.length
        ? `<h3>Recent</h3><div class="cards">${rec.map(toolCardHTML).join("")}</div>`
        : "");
    wireToolCards(el);
  }
  render();
  const off1 = onFeed(render);
  const off2 = onFav(render);
  return () => { off1(); off2(); };
}

function More(el) {
  const links = [["Segments", "#/segments"], ["Tools", "#/tools"], ["Play", "#/play"], ["Minecraft", "#/minecraft"], ["Profile", "#/profile"]];
  el.innerHTML = `<h2>More</h2>` +
    `<p class="meta">Links, docs, and version info.</p>` +
    `<p class="meta">Docs live in the repo root and docs/: architecture.md · vision.md · docs/UNIFICATION.md</p>` +
    `<div class="cards">` +
    links.map((x) => `<div class="card"><a href="${esc(x[1])}">${esc(x[0])}</a></div>`).join("") +
    `<div class="card"><a href="/launch/d5-launch-1x1.html" target="_blank" rel="noopener">Launch film (1:1)</a></div></div>`;
}

function ToolPage(el, props) {
  const t = toolById(props.id);
  if (!t) {
    el.innerHTML = `<h2>No such tool</h2><p class="meta">${esc(props.id)}</p>`;
    return;
  }
  pushRecent(t.id);
  el.innerHTML = `<h2>${esc(t.title)}</h2>` +
    `<p class="meta">${esc(t.desc)}</p>` +
    `<a href="#/tools">← all tools</a> ` +
    `<button class="fav-wide">${isFav(t.id) ? "★ Favorited" : "☆ Favorite"}</button>` +
    `<div data-tool-mount></div>`;
  const btn = el.querySelector("button.fav-wide");
  btn.addEventListener("click", () => {
    toggleFav(t.id);
    btn.textContent = isFav(t.id) ? "★ Favorited" : "☆ Favorite";
  });
  const sub = el.querySelector("div[data-tool-mount]");
  return t.View(sub, { arg: props.arg }) || undefined;
}

let draft = "";
let composerInput = null;
function doPost() {
  const txt = (composerInput ? composerInput.value : draft).trim();
  if (!txt) return;
  addFeedPost(txt);
  draft = "";
  if (composerInput) composerInput.value = "";
  if ((location.hash || "#/") !== "#/") location.hash = "#/";
}

let currentHash = location.hash || "#/";
function navOn(h, k) {
  if (k === "home") return (h === "#/" || h === "" || h === "#/home") ? "on" : "";
  if (k === "segments") return (h.startsWith("#/segments") || h.startsWith("#/catalog") || h === "#/library") ? "on" : "";
  return h.startsWith("#/" + k) ? "on" : "";
}
function navItem(k, href, ic, label) {
  return `<a href="${href}" data-nav="${k}" class="${navOn(currentHash, k)}"><span class="ic">${ic}</span> ${esc(label)}</a>`;
}
function leftNavHTML() {
  return `<aside class="left">` +
    `<div class="logo"><a href="#/" aria-label="d5 home"><span class="x">d5</span></a></div>` +
    `<nav class="nav">` +
    navItem("home", "#/", "⌂", "Home") +
    navItem("explore", "#/explore", "◎", "Explore") +
    navItem("tools", "#/tools", "▦", "Tools") +
    navItem("play", "#/play", "♟", "Play") +
    navItem("minecraft", "#/minecraft", "⛏", "Minecraft") +
    navItem("segments", "#/segments", "▤", "Segments") +
    navItem("profile", "#/profile", "◉", "Profile") +
    navItem("more", "#/more", "○", "More") +
    `</nav>` +
    `<button class="post-cta">Post</button>` +
    `<div class="user-mini"><div class="avatar">d</div>` +
    `<div class="user-meta"><strong>d5niel</strong><span>@d5_iel</span></div>` +
    `<span class="dots">···</span></div></aside>`;
}
function centerHeadHTML() {
  return `<div class="center-head"><div class="tabs">` +
    `<a href="#/" class="tab" data-tab="home">For you</a>` +
    `<a href="#/following" class="tab" data-tab="following">Following</a>` +
    `<span class="plus">+</span></div>` +
    `<div class="composer"><div class="composer-row">` +
    `<div class="avatar sm">d</div>` +
    `<input placeholder="What's happening?" maxlength="280" value="${esc(draft)}" />` +
    `</div><div class="composer-actions">` +
    `<span class="tool-icons">▣ ▭ ☰ ☺ ◐ ⌖ ⚑</span>` +
    `<button class="mini-post">Post</button>` +
    `</div></div></div>`;
}
function countsText() {
  return TOOLS.length + " tools · " + catalog().length + " segments · " + favs().length + " fav";
}
function railsHTML() {
  const trending = [["#d5 super-app", catalog().length + " segments"],
    ["Minecraft in browser", "bedwars · buildffa"],
    ["Play daily", "snake · 2048 · pong"],
    ["Everyday tools", "calc · splitwise · todo"],
    ["InfraPilot", "infra-pilot"]];
  return `<aside class="right">` +
    `<div class="searchbox"><input placeholder="Search" /><span>⌕</span></div>` +
    `<section class="rail-card"><h3>Your ecosystem</h3>` +
    `<p class="meta" data-counts>${esc(countsText())}</p>` +
    `<a class="btn small" href="#/tools">Open Tools</a></section>` +
    `<section class="rail-card"><h3>What's happening</h3>` +
    trending.map((x) =>
      `<div class="feed-card" style="border: none; padding: 6px 0;">` +
      `<div class="name">${esc(x[0])}</div><div class="meta">${esc(x[1])}</div></div>`
    ).join("") + `</section>` +
    `<section class="rail-card"><h3>Segments</h3>` +
    `<p class="meta">140 segments in one registry. Native ports open instantly, the rest is source.</p>` +
    `<a class="btn small ghost" href="#/segments">Browse segments</a></section></aside>`;
}

function route(h) {
  h = h || "#/";
  if (h === "#/" || h === "" || h === "#/home") return { kind: "home" };
  if (h.startsWith("#/explore")) return { kind: "explore", q: decodeURIComponent(h.slice(10) || "") };
  if (h.startsWith("#/segments")) return { kind: "segments", q: decodeURIComponent(h.slice(11) || "") };
  if (h.startsWith("#/segment/")) return { kind: "segment", slug: decodeURIComponent(h.slice(10)) };
  if (h.startsWith("#/tool/")) {
    const rest = h.slice(7).split("/");
    return { kind: "tool", id: rest[0], arg: rest[1] && decodeURIComponent(rest[1]) };
  }
  if (h.startsWith("#/go/")) return { kind: "go", code: decodeURIComponent(h.slice(5)) };
  if (h === "#/library") return { kind: "segments", q: "" };
  if (h.startsWith("#/catalog")) return { kind: "segments", q: decodeURIComponent(h.slice(10) || "") };
  if (h.startsWith("#/project/")) return { kind: "segment", slug: decodeURIComponent(h.slice(10)) };
  if (h === "#/tools") return { kind: "tools", sectionId: null };
  if (h === "#/play") return { kind: "tools", sectionId: "play" };
  if (h === "#/minecraft") return { kind: "tools", sectionId: "minecraft" };
  if (h === "#/profile") return { kind: "profile" };
  if (h === "#/more") return { kind: "more" };
  if (h === "#/following") return { kind: "following" };
  return { kind: "notfound", h };
}

let viewCleanup = null;
let viewEl = null;
function mountView() {
  if (viewCleanup) { try { viewCleanup(); } catch { /* ignore */ } viewCleanup = null; }
  if (!viewEl) return;
  viewEl.innerHTML = "";
  const r = route(currentHash);
  if (r.kind === "home") viewCleanup = Home(viewEl) || null;
  else if (r.kind === "explore") viewCleanup = Explore(viewEl, { q: r.q }) || null;
  else if (r.kind === "segments") viewCleanup = Segments(viewEl, { q: r.q }) || null;
  else if (r.kind === "segment") viewCleanup = Segment(viewEl, { slug: r.slug }) || null;
  else if (r.kind === "tool") viewCleanup = ToolPage(viewEl, { id: r.id, arg: r.arg }) || null;
  else if (r.kind === "go") viewCleanup = ViewGo(viewEl, { code: r.code }) || null;
  else if (r.kind === "tools") viewCleanup = ToolsFiltered(viewEl, { sectionId: r.sectionId }) || null;
  else if (r.kind === "profile") viewCleanup = Profile(viewEl) || null;
  else if (r.kind === "more") viewCleanup = More(viewEl) || null;
  else if (r.kind === "following") viewCleanup = Following(viewEl) || null;
  else viewEl.innerHTML = `<h2>Not found</h2><p class="meta">${esc(r.h)}</p>`;
}

function syncChrome(root) {
  root.querySelectorAll("nav.nav a[data-nav]").forEach((a) => {
    const cls = navOn(currentHash, a.getAttribute("data-nav"));
    if (cls) a.classList.add("on"); else a.classList.remove("on");
  });
  root.querySelectorAll(".tabs a[data-tab]").forEach((a) => {
    const k = a.getAttribute("data-tab");
    const on = (k === "home" && (currentHash === "#/" || currentHash === "" || currentHash === "#/home")) ||
      (k === "following" && currentHash === "#/following");
    if (on) a.classList.add("on"); else a.classList.remove("on");
  });
}

export function mountApp(root) {
  root.innerHTML = `<main id="view"><p class="meta">Loading segments…</p></main>`;
  ensureCatalog().then((ok) => {
    if (!ok) {
      root.innerHTML = `<main id="view"><h2>Segments unavailable</h2><p class="meta">${esc(catErr)}</p></main>`;
      return;
    }
    currentHash = location.hash || "#/";
    root.innerHTML = `<div class="shell">${leftNavHTML()}` +
      `<main class="center">${centerHeadHTML()}<div id="view"></div></main>` +
      `${railsHTML()}</div>` +
      `<footer class="foot"><p>d5 super-app · static build · no backend · <span data-counts>${esc(countsText())}</span></p></footer>`;
    viewEl = root.querySelector("#view");
    composerInput = root.querySelector(".composer input");
    composerInput.addEventListener("input", () => { draft = composerInput.value; });
    composerInput.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.ctrlKey) doPost(); });
    root.querySelector(".composer .mini-post").addEventListener("click", doPost);
    root.querySelector(".post-cta").addEventListener("click", doPost);
    root.querySelector(".searchbox input").addEventListener("input", (e) => {
      const v = e.target.value.trim();
      if (v) location.hash = "#/explore/" + encodeURIComponent(v);
    });
    onFav(() => {
      root.querySelectorAll("[data-counts]").forEach((n) => { n.textContent = countsText(); });
    });
    syncChrome(root);
    mountView();
    window.addEventListener("hashchange", () => {
      currentHash = location.hash || "#/";
      window.scrollTo(0, 0);
      syncChrome(root);
      mountView();
    });
  });
}

