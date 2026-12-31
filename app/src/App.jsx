import { createSignal, onCleanup, For, Show, createMemo, createEffect, lazy, Suspense } from "solid-js";
import { Dynamic } from "solid-js/web";
import { storeGet, storeSet } from "./store.js";
const ViewCalc = lazy(() => import("./tools/CalcTools.jsx").then((m) => ({ default: m.ViewCalc })));
const ViewBmi = lazy(() => import("./tools/CalcTools.jsx").then((m) => ({ default: m.ViewBmi })));
const ViewBruch = lazy(() => import("./tools/CalcTools.jsx").then((m) => ({ default: m.ViewBruch })));
const ViewTokyo = lazy(() => import("./tools/CalcTools.jsx").then((m) => ({ default: m.ViewTokyo })));
const ViewVerbrauch = lazy(() => import("./tools/CalcTools.jsx").then((m) => ({ default: m.ViewVerbrauch })));
const ViewWetter = lazy(() => import("./tools/CalcTools.jsx").then((m) => ({ default: m.ViewWetter })));
const ViewSnake = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewSnake })));
const ViewTictactoe = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewTictactoe })));
const ViewPong = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewPong })));
const ViewHangman = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewHangman })));
const ViewGuess = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewGuess })));
const View2048 = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.View2048 })));
const ViewTank = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewTank })));
const ViewTama = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewTama })));
const ViewViz = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewViz })));
const ViewPark = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewPark })));
const ViewOrb = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewOrb })));
const ViewOsquiz = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewOsquiz })));
const ViewShoot = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewShoot })));
const ViewCcna = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewCcna })));
const ViewBedwars = lazy(() => import("./tools/McGames.jsx").then((m) => ({ default: m.ViewBedwars })));
const ViewBuildffa = lazy(() => import("./tools/McGames.jsx").then((m) => ({ default: m.ViewBuildffa })));
const ViewClanwars = lazy(() => import("./tools/McGames.jsx").then((m) => ({ default: m.ViewClanwars })));
const ViewGuestbook = lazy(() => import("./tools/Apps.jsx").then((m) => ({ default: m.ViewGuestbook })));
const ViewSignin = lazy(() => import("./tools/Apps.jsx").then((m) => ({ default: m.ViewSignin })));
const ViewShortener = lazy(() => import("./tools/Apps.jsx").then((m) => ({ default: m.ViewShortener })));
const ViewGo = lazy(() => import("./tools/Apps.jsx").then((m) => ({ default: m.ViewGo })));
const ViewSplitwise = lazy(() => import("./tools/Apps2.jsx").then((m) => ({ default: m.ViewSplitwise })));
const ViewSpeedtest = lazy(() => import("./tools/Apps2.jsx").then((m) => ({ default: m.ViewSpeedtest })));
const ViewSorting = lazy(() => import("./tools/Apps2.jsx").then((m) => ({ default: m.ViewSorting })));
const ViewTodo = lazy(() => import("./tools/Apps2.jsx").then((m) => ({ default: m.ViewTodo })));
const ViewNotes = lazy(() => import("./tools/Apps2.jsx").then((m) => ({ default: m.ViewNotes })));
const ViewDataopt = lazy(() => import("./tools/Apps2.jsx").then((m) => ({ default: m.ViewDataopt })));
const ViewLock = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewLock })));
const ViewTablist = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewTablist })));
const ViewAutosave = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewAutosave })));
const ViewRestart = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewRestart })));
const ViewChest = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewChest })));
const ViewRanditem = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewRanditem })));
const ViewQuests = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewQuests })));
const ViewLobby = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewLobby })));
const ViewDirect = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewDirect })));
const ViewElytra = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewElytra })));
const ViewHorde = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewHorde })));
const ViewTemplate = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewTemplate })));
const ViewAnticheat = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewAnticheat })));
const ViewRolesync = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewRolesync })));
const ViewSandstone = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewSandstone })));
const ViewArena = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewArena })));
const ViewLocate = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewLocate })));
const ViewTnt = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewTnt })));
const ViewVoice = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewVoice })));
const ViewHello = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewHello })));
const ViewPseudo = lazy(() => import("./tools/McTools.jsx").then((m) => ({ default: m.ViewPseudo })));
const ViewFortune = lazy(() => import("./tools/McMisc.jsx").then((m) => ({ default: m.ViewFortune })));
const ViewApocalypse = lazy(() => import("./tools/McMisc.jsx").then((m) => ({ default: m.ViewApocalypse })));
const ViewHearth = lazy(() => import("./tools/McMisc.jsx").then((m) => ({ default: m.ViewHearth })));
const ViewRealms = lazy(() => import("./tools/McMisc.jsx").then((m) => ({ default: m.ViewRealms })));
const ViewChall = lazy(() => import("./tools/McMisc.jsx").then((m) => ({ default: m.ViewChall })));
const ViewStreuland = lazy(() => import("./tools/McMisc.jsx").then((m) => ({ default: m.ViewStreuland })));
const ViewTrip = lazy(() => import("./tools/Trip.jsx").then((m) => ({ default: m.ViewTrip })));
const ViewStream = lazy(() => import("./tools/Stream.jsx").then((m) => ({ default: m.ViewStream})));
const ViewDice = lazy(() => import("./tools/Games.jsx").then((m) => ({ default: m.ViewDice })));
import { getIdentity, setIdentity, syncIdentity } from "./identity.js";
import {
  apiAvailable, checkApi, apiGetFeed, apiCreatePost, apiSaveProfile,
  apiUser, apiSocial, apiFollow, apiUnfollow, apiStream
} from "./api.js";
import { WhatHappened } from "./WhatHappened.jsx";
import { emit, subscribe, unreadCount, syncServerEvents } from "./events.js";
import { search as searchEverything } from "./search.js";
import { startNotifications } from "./notifications.js";
import { loadCatalog } from "./resilience.js";

const [catState, setCatState] = createSignal({ state: "loading", catalog: [], cachedAt: null, error: null });
const catalog = () => catState().catalog;
function catErr() {
  const s = catState();
  if (s.state === "loading" || s.state === "ready") return "";
  const reason = s.error ? s.error.message : "Segments could not be loaded.";
  if (s.state === "stale") {
    return "Segments unavailable — showing cached copy from " + new Date(s.cachedAt).toLocaleDateString() + " (" + reason + ").";
  }
  return "Segments could not load (" + reason + ") — serve via the dev server.";
}
let catPending = false;
async function ensureCatalog() {
  if (catPending) return;
  catPending = true;
  try {
    setCatState(await loadCatalog());
  } finally {
    catPending = false;
  }
}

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
  { id: "bmi", title: "BMI Rechner", desc: "BMI with chained thresholds.", View: ViewBmi },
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

function favs() { return storeGet("fav", []); }
function isFav(id) { return favs().includes(id); }
const [favVer, setFavVer] = createSignal(0);
function toggleFav(id) {
  const f = favs();
  const i = f.indexOf(id);
  if (i >= 0) f.splice(i, 1); else f.push(id);
  storeSet("fav", f);
  setFavVer((v) => v + 1);
}
function pushRecent(id) {
  const r = storeGet("recent", []).filter((x) => x !== id);
  r.unshift(id);
  storeSet("recent", r.slice(0, 8));
}
function toolById(id) { return TOOLS.find((t) => t.id === id) || null; }
function bySlug(s) { return catalog().find((e) => e.slug === s) || null; }
function rank(e) { return PORTED[e.slug] ? 0 : (RUNNABLE[e.slug] ? 1 : 2); }
function searchAll(q) {
  q = (q || "").toLowerCase().trim();
  if (!q) return { tools: [], entries: [], events: [] };
  const tools = TOOLS.filter((t) => (t.id + " " + t.title + " " + t.desc).toLowerCase().includes(q)).slice(0, 12);
  const entries = catalog().filter((e) => (e.slug + " " + e.name + " " + e.category + " " + e.stack).toLowerCase().includes(q));
  entries.sort((a, b) => rank(a) - rank(b));
  const events = searchEverything(q, { limit: 8 }).filter((r) => r.kind === "event").slice(0, 6);
  return { tools, entries: entries.slice(0, 12), events };
}
const [feedVer, setFeedVer] = createSignal(0);
const [inboxVer, setInboxVer] = createSignal(0);
function getFeed() {
  return apiAvailable() ? storeGet("feed-server", []) : storeGet("feed", []);
}
function serverMode() {
  feedVer();
  return apiAvailable();
}
async function refreshServerFeeds() {
  if (!apiAvailable()) return;
  const [all, following] = await Promise.all([apiGetFeed("all"), apiGetFeed("following")]);
  if (all) storeSet("feed-server", all.slice(0, 50));
  if (following) storeSet("feed-server-following", following.slice(0, 50));
  setFeedVer((v) => v + 1);
}
async function addFeedPost(text) {
  if (apiAvailable()) {
    const post = await apiCreatePost(text);
    if (!post) {
      addToast("Post could not be sent.");
      return false;
    }
    const posts = storeGet("feed-server", []);
    storeSet("feed-server", [post, ...posts].slice(0, 50));
    syncServerEvents();
    setFeedVer((v) => v + 1);
    return true;
  }
  const posts = getFeed();
  const post = { text, time: Date.now(), id: Date.now() };
  posts.unshift(post);
  storeSet("feed", posts.slice(0, 50));
  emit("feed_post", "feed", { id: post.id, text: post.text.slice(0, 80) });
  setFeedVer((v) => v + 1);
  return true;
}
subscribe(() => {
  setInboxVer((v) => v + 1);
  setFeedVer((v) => v + 1);
});
startNotifications((note) => {
  if (note && note.title) addToast(note.title);
});function seededPosts() {
  return [
    { who: "d5 · ecosystem", handle: "@d5", badge: "all " + catalog().length + " segments", body: "d5 merges every experiment into one super-app — games, tools, Minecraft ports, and " + catalog().length + " segments share one shell and one d5: state.", time: "now", likes: "1.2K", reposts: "241", replies: "89", views: "48K" },
    { who: "BedWars (web)", handle: "@minecraft", badge: "native", body: "Native rewrite of the Java BedWars plugin — generators, shop tiers, bed armor, events. Open #/tool/bedwars to play.", time: "2h", likes: "842", reposts: "112", replies: "41", views: "23K" },
    { who: "Snake · Play", handle: "@games", badge: "play", body: "Classic snake with the For You feed — high score, swipe, and instant retry. Everything runs static, no backend.", time: "4h", likes: "610", reposts: "88", replies: "23", views: "19K" },
    { who: "Guestbook · Everyday", handle: "@tools", badge: "localStorage", body: "BBCode guestbook now posts into the same d5: store as the composer. Write once, appears in Following.", time: "5h", likes: "432", reposts: "54", replies: "18", views: "12K" },
    { who: "infra-pilot", handle: "@github", badge: "segments", body: "Python + management panel + discord-service kept under segments/github/infra-pilot. CI remapped to that path — use segments to browse source.", time: "6h", likes: "311", reposts: "42", replies: "9", views: "9K" },
    { who: "d5niel", handle: "@d5_iel", badge: "profile", body: "I tinkered the last few weeks. No other commits — because d5 is building itself. One app, many surfaces.", time: "8h", likes: "2.1K", reposts: "320", replies: "102", views: "61K" },
  ];
}
function userPost(x) {
  const id = getIdentity();
  const fromServer = x.author !== undefined || x.createdAt !== undefined;
  const who = fromServer ? (x.author || id.name) : id.name;
  const handle = fromServer ? (x.handle || id.handle) : id.handle;
  const when = x.createdAt ? new Date(x.createdAt).toLocaleTimeString() : new Date(x.time).toLocaleTimeString();
  return {
    who,
    handle,
    badge: who === id.name ? "you" : "",
    body: x.text,
    time: when,
    likes: String(x.likes !== undefined ? x.likes : "0"),
    reposts: String(x.reposts !== undefined ? x.reposts : "0"),
    replies: String(x.replies !== undefined ? x.replies : "0"),
    views: String(x.views !== undefined ? x.views : "0")
  };
}
function sourceWhy(e) {
  const s = (e.stack || "") + " " + (e.status || "");
  if (/Minecraft|Bukkit|Spigot|Java/i.test(s)) return "Runs on a Java/Minecraft server (Bukkit/Spigot API) — a browser cannot load it. Play the native rewrite under Tools instead.";
  if (/Flutter|Dart/.test(s)) return "Needs the Flutter/Dart toolchain to build — not runnable from a static page.";
  if (/Flask|Django|PHP|MySQL|backend/i.test(s)) return "Needs a server backend (or database) — the static app replaces it with an in-browser port where one exists.";
  if (/Discord bot/i.test(s)) return "A Discord bot needs tokens and a live gateway connection — kept as source.";
  return "Kept as source: no browser entry point (desktop tooling, scripts, or data).";
}

function useHash() {
  const [hash, setHash] = createSignal(location.hash || "#/");
  const on = () => { setHash(location.hash || "#/"); window.scrollTo(0, 0); };
  window.addEventListener("hashchange", on);
  onCleanup(() => window.removeEventListener("hashchange", on));
  return hash;
}

function ToolCard({ t }) {
  const [fav, setFav] = createSignal(isFav(t.id));
  return (
    <div class="card">
      <strong>{t.title}</strong>
      <p class="meta">{t.desc}</p>
      <div class="card-row">
        <a class="btn" href={"#/tool/" + t.id}>Open</a>
        <button class="fav" title="Favorite" onClick={() => { toggleFav(t.id); setFav(isFav(t.id)); }}>{fav() ? "★" : "☆"}</button>
      </div>
    </div>
  );
}

function FeedCard({ p }) {
  return (
    <div class="feed-card">
      <div class="feed-head">
        <div class="avatar sm">{p.who[0].toUpperCase()}</div>
        <div>
          <div><span class="name">{p.who}</span><span class="handle">{" " + p.handle + " · " + p.time}</span>
            <Show when={p.badge}><span class="badge">{" " + p.badge}</span></Show></div>
        </div>
      </div>
      <div class="feed-body">{p.body}</div>
      <div class="feed-actions">
        <span>💬 {p.replies || "12"}</span><span>🔁 {p.reposts || "34"}</span>
        <span>♥ {p.likes || "120"}</span><span>▭ {p.views || "4K"}</span><span>↥</span>
        <Show when={p.tool}><a href={"#/tool/" + p.tool}>Open →</a></Show>
      </div>
    </div>
  );
}

function Home() {
  const [scope, setScope] = createSignal("all");
  const posts = createMemo(() => {
    feedVer();
    scope();
    if (apiAvailable() && scope() === "following") {
      return storeGet("feed-server-following", []).map(userPost).slice(0, 12);
    }
    return [...getFeed().map(userPost), ...seededPosts()].slice(0, 12);
  });
  const cont = createMemo(() => storeGet("recent", []).map(toolById).filter(Boolean).slice(0, 3));
  async function switchScope(next) {
    setScope(next);
    const data = await apiGetFeed(next);
    if (data) storeSet(next === "all" ? "feed-server" : "feed-server-following", data.slice(0, 50));
    setFeedVer((v) => v + 1);
  }
  return (
    <>
      <Show when={cont().length}>
        <h3>Continue — pick up where you left off</h3>
        <div class="cards"><For each={cont()}>{(t) => <ToolCard t={t} />}</For></div>
      </Show>
      <Show when={serverMode()}>
        <div class="tabs">
          <button type="button" class={"tab" + (scope() === "all" ? " on" : "")} onClick={() => switchScope("all")}>Everyone</button>
          <button type="button" class={"tab" + (scope() === "following" ? " on" : "")} onClick={() => switchScope("following")}>Following</button>
        </div>
      </Show>
      <div><For each={posts()}>{(p) => <FeedCard p={p} />}</For></div>
      <p class="meta"><a href="#/segments">Browse all {catalog().length} segments →</a></p>
    </>
  );
}

function Following() {
  const posts = createMemo(() => {
    feedVer();
    return getFeed();
  });
  const fv = createMemo(() => {
    favVer();
    return favs().map(toolById).filter(Boolean);
  });
  return (
    <>
      <h2>Following</h2>
      <p class="meta">Only your favorites and your own posts. Star tools to pin them here.</p>
      <Show when={posts().length}>
        <h3>Your posts</h3>
        <For each={posts()}>{(x) => <FeedCard p={userPost(x)} />}</For>
      </Show>
      <Show when={fv().length} fallback={<p class="meta">No favorites yet. Open any tool and tap ☆.</p>}>
        <h3>Favorites</h3>
        <div class="cards"><For each={fv()}>{(t) => <ToolCard t={t} />}</For></div>
      </Show>
    </>
  );
}

function Explore(props) {
  const [box, setBox] = createSignal(props.q || "");
  createEffect(() => setBox(props.q || ""));
  const res = createMemo(() => searchAll(box()));
  return (
    <>
      <h2>Explore</h2>
      <p class="meta">Search tools, segments, and recent activity in one place.</p>
      <label for="explore-search" class="meta">Search everything</label>
      <input id="explore-search" type="search" placeholder="Search d5" value={box()} onInput={(e) => setBox(e.target.value)} class="search" />
      <div class="cards">
        <Show when={!box().trim()}>
          <For each={TOOLS.slice(0, 16)}>{(t) => (
            <FeedCard p={{ who: t.title, handle: "@tools " + t.id, badge: "tool", body: t.desc, time: "now", likes: "0", reposts: "0", replies: "0", views: "0", tool: t.id }} />
          )}</For>
        </Show>
        <Show when={box().trim() && !res().tools.length && !res().entries.length && !res().events.length}>
          <p class="meta">No matches.</p>
        </Show>
        <Show when={box().trim()}>
          <For each={res().tools}>{(t) => (
            <div class="feed-card">
              <div class="feed-head"><span class="name">{t.title}</span></div>
              <div class="feed-body">{t.desc}</div>
              <a href={"#/tool/" + t.id} class="btn small">Open</a>
            </div>
          )}</For>
          <For each={res().entries}>{(e) => (
            <div class="feed-card">
              <div class="feed-body">{e.name}</div>
              <p class="meta">{e.category} / {e.stack}</p>
              <a href={PORTED[e.slug] ? "#/tool/" + PORTED[e.slug] : "#/segment/" + encodeURIComponent(e.slug)}>
                {PORTED[e.slug] ? "Open native port" : "Details"}
              </a>
            </div>
          )}</For>
          <For each={res().events}>{(ev) => (
            <div class="feed-card">
              <div class="feed-head"><span class="name">{ev.title}</span></div>
              <p class="meta">Recent activity / {new Date(ev.item.ts).toLocaleString()}</p>
            </div>
          )}</For>
        </Show>
      </div>
    </>
  );
}
function Segments(props) {
  const [filter, setFilter] = createSignal(props.q || "");
  createEffect(() => setFilter(props.q || ""));
  const list = createMemo(() => {
    const f = filter().toLowerCase();
    return catalog().slice().sort((a, b) => rank(a) - rank(b))
      .filter((e) => !f || (e.slug + " " + e.name + " " + e.category + " " + e.stack).toLowerCase().includes(f));
  });
  return (
    <>
      <h2>Segments</h2>
      <p class="meta">{catState().state === "loading" ? "Loading segments…" : catalog().length + " entries. Native ports open directly — this shelf keeps every source segment and embed."}</p>
      <Show when={catErr()}>
        <div class="card">
          <p class="meta">{catErr()}</p>
          <button class="btn ghost small" onClick={ensureCatalog}>Retry</button>
        </div>
      </Show>
      <label for="segments-filter" class="meta">Filter segments</label>
      <input id="segments-filter" type="search" placeholder="filter…" value={filter()} onInput={(e) => setFilter(e.target.value)} />
      <div class="cards">
        <For each={list()} fallback={<p class="meta">{catErr() || "No segments match."}</p>}>{(e) => (
          <div class="card">
            <strong>{e.name}</strong>
            <p class="meta">{e.category} · {e.stack}</p>
            <a href={PORTED[e.slug] ? "#/tool/" + PORTED[e.slug] : "#/segment/" + encodeURIComponent(e.slug)}>
              {PORTED[e.slug] ? "Open native port" : "Details"}
            </a>
          </div>
        )}</For>
      </div>
    </>
  );
}

function Segment(props) {
  const [readme, setReadme] = createSignal("Loading README…");
  const entry = createMemo(() => bySlug(props.slug));
  const tool = createMemo(() => {
    const e = entry();
    return e && PORTED[e.slug] ? toolById(PORTED[e.slug]) : null;
  });
  createEffect(() => {
    const e = entry();
    setReadme("Loading README…");
    if (!e) return;
    if (!e.hasReadme) {
      setReadme("No README in repo.");
      return;
    }
    const base = import.meta.env.BASE_URL + e.path + "/";
    const names = ["README.md", "README", "readme.md", "readme"];
    let i = 0;
    const next = () => {
      if (i >= names.length) {
        setReadme("README present in repo (fetch blocked — serve via the dev server).");
        return;
      }
      const url = base + names[i];
      i += 1;
      fetch(url).then((r) => {
        if (!r.ok) throw 0;
        return r.text();
      }).then((t) => setReadme(t.slice(0, 4000))).catch(next);
    };
    next();
  });
  return (
    <Show when={entry()} fallback={<>
      <h2>{catErr() ? "Segments unavailable" : "Not found"}</h2>
      <p class="meta">{catErr() || ("No segment with slug " + props.slug)}</p>
      <Show when={catErr()}><button class="btn ghost small" onClick={ensureCatalog}>Retry</button></Show>
    </>}>
      <h2>{entry().name}</h2>
      <p class="meta">{entry().category} · {entry().stack}</p>
      <p class="meta">{entry().status}</p>
      <Show when={PORTED[entry().slug]}>
        <p>Native web port: {tool() ? tool().title : PORTED[entry().slug]}</p>
        <a class="btn" href={"#/tool/" + PORTED[entry().slug]}>Open the working port</a>
      </Show>
      <Show when={!PORTED[entry().slug] && RUNNABLE[entry().slug]}>
        <iframe class="embed" title={entry().name} sandbox="allow-scripts" src={import.meta.env.BASE_URL + entry().path + "/" + RUNNABLE[entry().slug]} />
        <p class="meta">Embedded from {entry().path}/{RUNNABLE[entry().slug]}</p>
      </Show>
      <Show when={!PORTED[entry().slug] && !RUNNABLE[entry().slug]}>
        <p>{sourceWhy(entry())}</p>
        <p class="meta">Source lives in {entry().path} — open it from the repo checkout.</p>
      </Show>
      <pre class="meta">{readme()}</pre>
    </Show>
  );
}

function ToolsFiltered(props) {
  const sec = createMemo(() => SECTIONS.find((s) => s.id === props.sectionId));
  const favsRow = createMemo(() => {
    favVer();
    return favs().map(toolById).filter(Boolean);
  });
  const shown = createMemo(() => props.sectionId ? SECTIONS.filter((s) => s.id === props.sectionId) : SECTIONS);
  return (
    <>
      <h2>{sec() ? sec().title : "Tools"}</h2>
      <p class="meta">{TOOLS.length} working in-browser tools — one ecosystem, no backend.</p>
      <Show when={favsRow().length}>
        <h3>Favorites</h3>
        <div class="cards"><For each={favsRow()}>{(t) => <ToolCard t={t} />}</For></div>
      </Show>
      <For each={shown()}>{(s) => (
        <>
          <h3>{s.title}</h3>
          <div class="cards"><For each={s.ids.map(toolById).filter(Boolean)}>{(t) => <ToolCard t={t} />}</For></div>
        </>
      )}</For>
    </>
  );
}

function Profile() {
  const posts = createMemo(() => {
    feedVer();
    const all = getFeed();
    if (!apiAvailable()) return all;
    const me = getIdentity().name.toLowerCase();
    return all.filter((x) => String(x.author || "").toLowerCase() === me);
  });
  const favCount = createMemo(() => {
    favVer();
    return favs().length;
  });
  const rec = createMemo(() => storeGet("recent", []).map(toolById).filter(Boolean));
  const ident = () => { inboxVer(); return getIdentity(); };
  const [name, setName] = createSignal(ident().name || "");
  const [handle, setHandle] = createSignal(ident().handle || "@d5_iel");
  const [msg, setMsg] = createSignal("");
  const [social, setSocial] = createSignal({ following: [], followers: [] });
  async function refreshSocial() {
    if (!apiAvailable()) return;
    const data = await apiSocial();
    if (data) setSocial(data);
  }
  createEffect(() => {
    feedVer();
    refreshSocial();
  });
  async function toggleServerFollow(nm) {
    const isFollowing = social().following.includes(nm);
    const data = isFollowing ? await apiUnfollow(nm) : await apiFollow(nm);
    if (data && Array.isArray(data.following)) {
      setSocial((s) => ({ ...s, following: data.following }));
      emit("follow_changed", "social", { name: nm, following: !isFollowing });
      setFeedVer((v) => v + 1);
      refreshServerFeeds();
    }
  }
  async function saveProfile() {
    const nextName = name().trim() || "d5niel";
    let nextHandle = handle().trim() || "@d5_iel";
    if (!nextHandle.startsWith("@")) nextHandle = "@" + nextHandle;
    const serverUser = apiAvailable() ? await apiUser() : null;
    if (serverUser) {
      const saved = await apiSaveProfile({ name: nextName, handle: nextHandle });
      if (!saved) {
        setMsg("Could not save on server.");
        return;
      }
      await syncIdentity();
      emit("profile_updated", "profile", { name: saved.name });
      setInboxVer((v) => v + 1);
      setMsg("Saved.");
      return;
    }
    setIdentity({ name: nextName, handle: nextHandle });
    emit("profile_updated", "profile", { name: nextName });
    setInboxVer((v) => v + 1);
    setMsg("Saved.");
  }
  return (
    <>
      <h2>{ident().name}</h2>
      <p class="meta">{ident().handle} | one identity used across posts, guestbook, and sign-in.</p>
      <div class="cards">
        <div class="card">{TOOLS.length} tools</div>
        <div class="card">{catalog().length} segments</div>
        <div class="card">{favCount()} favorites</div>
        <div class="card">{posts().length} posts</div>
      </div>
      <div class="tool-form">
        <label>Name <input value={name()} onInput={(e) => setName(e.target.value)} placeholder="Your name" /></label>
        <label>Handle <input value={handle()} onInput={(e) => setHandle(e.target.value)} placeholder="@name" /></label>
        <button type="button" onClick={saveProfile}>Save identity</button>
        <Show when={msg()}><p class="meta">{msg()}</p></Show>
      </div>
      <Show when={serverMode()}>
        <h3>Social</h3>
        <p class="meta">Following {social().following.length} · Followers {social().followers.length}</p>
        <div class="cards">
          <For each={social().followers}>{(nm) => (
            <div class="card">
              <strong>{nm}</strong>{" "}
              <button type="button" onClick={() => toggleServerFollow(nm)}>
                {social().following.includes(nm) ? "Unfollow" : "Follow"}
              </button>
            </div>
          )}</For>
        </div>
      </Show>
      <h3>Your posts</h3>
      <Show when={posts().length} fallback={<p class="meta">No posts yet - use the composer above.</p>}>
        <For each={posts()}>{(x) => <FeedCard p={{ ...userPost(x), time: x.createdAt ? new Date(x.createdAt).toLocaleString() : new Date(x.time).toLocaleString() }} />}</For>
      </Show>
      <Show when={rec().length}>
        <h3>Recent</h3>
        <div class="cards"><For each={rec()}>{(t) => <ToolCard t={t} />}</For></div>
      </Show>
    </>
  );
}
function More() {
  const links = [["Segments", "#/segments"], ["Tools", "#/tools"], ["Play", "#/play"], ["Minecraft", "#/minecraft"], ["Profile", "#/profile"]];
  return (
    <>
      <h2>More</h2>
      <p class="meta">Links, docs, and version info.</p>
      <p class="meta">Docs live in the repo root and docs/: architecture.md · vision.md · docs/UNIFICATION.md</p>
      <div class="cards">
        <For each={links}>{(x) => (
          <div class="card"><a href={x[1]}>{x[0]}</a></div>
        )}</For>
        <div class="card"><a href={import.meta.env.BASE_URL + "launch/d5-launch-1x1.html"} target="_blank" rel="noopener">Launch film (1:1)</a></div>
      </div>
    </>
  );
}

function ToolPage(props) {
  const tool = createMemo(() => toolById(props.id));
  const [fav, setFav] = createSignal(false);
  createEffect(() => {
    const t = tool();
    if (!t) return;
    pushRecent(t.id);
    setFav(isFav(t.id));
  });
  return (
    <Show when={tool()} fallback={<><h2>No such tool</h2><p class="meta">{props.id}</p></>}>
      <h2>{tool().title}</h2>
      <p class="meta">{tool().desc}</p>
      <a href="#/tools">← all tools</a>
      <button class="fav-wide" onClick={() => { toggleFav(tool().id); setFav(isFav(tool().id)); }}>{fav() ? "★ Favorited" : "☆ Favorite"}</button>
      <Dynamic component={tool().View} arg={props.arg} />
    </Show>
  );
}

const [draft, setDraft] = createSignal("");
const [toasts, setToasts] = createSignal([]);
function addToast(text) {
  const toast = { id: Date.now() + Math.random(), text };
  setToasts((all) => [toast, ...all].slice(0, 3));
  setTimeout(() => setToasts((all) => all.filter((t) => t.id !== toast.id)), 3200);
}
async function doPost() {
  const txt = draft().trim();
  if (!txt) return;
  const ok = await addFeedPost(txt);
  if (ok === false) return;
  setDraft("");
  if ((location.hash || "#/") !== "#/") location.hash = "#/";
}

function LeftNav({ hash }) {
  const on = (k) => {
    const h = hash();
    if (k === "home") return (h === "#/" || h === "" || h === "#/home") ? "on" : "";
    if (k === "segments") return (h.startsWith("#/segments") || h.startsWith("#/catalog") || h === "#/library") ? "on" : "";
    return h.startsWith("#/" + k) ? "on" : "";
  };
  const item = (k, href, ic, label) => (
    <a href={href} data-nav={k} class={on(k)}><span class="ic">{ic}</span> {label}</a>
  );
  const ident = () => { inboxVer(); return getIdentity(); };
  return (
    <aside class="left">
      <div class="logo"><a href="#/" aria-label="d5 home"><span class="x">d5</span></a></div>
      <nav class="nav">
        {item("home", "#/", "H", "Home")}
        {item("explore", "#/explore", "E", "Explore")}
        {item("tools", "#/tools", "T", "Tools")}
        {item("play", "#/play", "P", "Play")}
        {item("minecraft", "#/minecraft", "M", "Minecraft")}
        {item("segments", "#/segments", "S", "Segments")}
        {item("profile", "#/profile", "U", "Profile")}
        {item("more", "#/more", "+", "More")}
      </nav>
      <button class="post-cta" onClick={doPost}>Post</button>
      <div class="user-mini">
        <div class="avatar">{ident().name[0] ? ident().name[0].toUpperCase() : "D"}</div>
        <div class="user-meta"><strong>{ident().name}</strong><span>{ident().handle}</span></div>
        <span class="dots">...</span>
      </div>
    </aside>
  );
}
function CenterHead({ hash }) {
  const ident = () => { inboxVer(); return getIdentity(); };
  return (
    <div class="center-head">
      <div class="tabs">
        <a href="#/" class={"tab" + (hash() === "#/" || hash() === "" || hash() === "#/home" ? " on" : "")}>For you</a>
        <a href="#/following" class={"tab" + (hash() === "#/following" ? " on" : "")}>Following</a>
        <span class="plus">+</span>
      </div>
      <div class="composer">
        <div class="composer-row">
          <div class="avatar sm">{ident().name[0] ? ident().name[0].toUpperCase() : "D"}</div>
          <label for="composer-input" class="meta">Write a post</label>
          <input id="composer-input" placeholder="What's happening?" maxlength="280" value={draft()}
            onInput={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) doPost(); }} />
        </div>
        <div class="composer-actions">
          <span class="tool-icons">post as {ident().name}</span>
          <button class="mini-post" onClick={doPost}>Post</button>
        </div>
      </div>
    </div>
  );
}
function Rails() {
  const counts = () => {
    favVer();
    inboxVer();
    return TOOLS.length + " tools | " + catalog().length + " segments | " + favs().length + " fav | " + unreadCount() + " unread";
  };
  const trending = [["#d5 super-app", catalog().length + " segments"],
    ["Minecraft in browser", "bedwars / buildffa"],
    ["Play daily", "snake / 2048 / pong"],
    ["Everyday tools", "calc / splitwise / todo"],
    ["InfraPilot", "infra-pilot"]];
  return (
    <aside class="right">
      <div class="searchbox"><label for="rail-search" class="meta">Search</label><input id="rail-search" placeholder="Search" onInput={(e) => {
        const v = e.target.value.trim();
        if (v) location.hash = "#/explore/" + encodeURIComponent(v);
      }} /><span>go</span></div>
      <section class="rail-card">
        <h3>Your ecosystem</h3>
        <p class="meta">{counts()}</p>
        <a class="btn small" href="#/tools">Open Tools</a>
      </section>
      <section class="rail-card">
        <h3>What's happening</h3>
        <For each={trending}>{(x) => (
          <div class="feed-card" style={{ border: "none", padding: "6px 0" }}>
            <div class="name">{x[0]}</div>
            <div class="meta">{x[1]}</div>
          </div>
        )}</For>
      </section>
      <section class="rail-card">
        <h3>Segments</h3>
        <p class="meta">{catalog().length} segments in one registry. Native ports open instantly, the rest is source.</p>
        <a class="btn small ghost" href="#/segments">Browse segments</a>
      </section>
    </aside>
  );
}
function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
export default function App() {
  ensureCatalog();
  let disposed = false;
  let stopStream = null;
  checkApi().then((ok) => {
    if (!ok || disposed) return;
    syncIdentity();
    refreshServerFeeds();
    syncServerEvents();
    stopStream = apiStream((change) => {
      if (!change || !change.kind) return;
      if (change.kind === "events") {
        setInboxVer((v) => v + 1);
        syncServerEvents();
      } else {
        setFeedVer((v) => v + 1);
        refreshServerFeeds();
      }
    });
  });
  onCleanup(() => {
    disposed = true;
    if (stopStream) stopStream();
  });
  const hash = useHash();
  const route = createMemo(() => {
    const h = hash() || "#/";
    if (h === "#/" || h === "" || h === "#/home") return { kind: "home" };
    if (h.startsWith("#/explore")) return { kind: "explore", q: safeDecode(h.slice(10) || "") };
    if (h.startsWith("#/segments")) return { kind: "segments", q: safeDecode(h.slice(11) || "") };
    if (h.startsWith("#/segment/")) return { kind: "segment", slug: safeDecode(h.slice(10)) };
    if (h.startsWith("#/tool/")) {
      const rest = h.slice(7).split("/");
      return { kind: "tool", id: rest[0], arg: rest[1] && safeDecode(rest[1]) };
    }
    if (h.startsWith("#/go/")) return { kind: "go", code: safeDecode(h.slice(5)) };
    if (h === "#/library") return { kind: "segments", q: "" };
    if (h.startsWith("#/catalog")) return { kind: "segments", q: safeDecode(h.slice(10) || "") };
    if (h.startsWith("#/project/")) return { kind: "segment", slug: safeDecode(h.slice(10)) };
    if (h === "#/tools") return { kind: "tools", sectionId: null };
    if (h === "#/play") return { kind: "tools", sectionId: "play" };
    if (h === "#/minecraft") return { kind: "tools", sectionId: "minecraft" };
    if (h === "#/profile") return { kind: "profile" };
    if (h === "#/more") return { kind: "more" };
    if (h === "#/following") return { kind: "following" };
    return { kind: "notfound", h };
  });
  const counts = () => {
    favVer();
    return TOOLS.length + " tools · " + catalog().length + " segments · " + favs().length + " fav";
  };
  return (

    <>
      <div class="shell">
        <LeftNav hash={hash} />
        <main class="center">
          <CenterHead hash={hash} />
          <div id="view">
            <Suspense fallback={<p class="meta">Loading…</p>}>
              <WhatHappened />
              {(() => {
                const r = route();
                if (r.kind === "home") return <Home />;
                if (r.kind === "explore") return <Explore q={r.q} />;
                if (r.kind === "segments") return <Segments q={r.q} />;
                if (r.kind === "segment") return <Segment slug={r.slug} />;
                if (r.kind === "tool") return <ToolPage id={r.id} arg={r.arg} />;
                if (r.kind === "go") return <ViewGo code={r.code} />;
                if (r.kind === "tools") return <ToolsFiltered sectionId={r.sectionId} />;
                if (r.kind === "profile") return <Profile />;
                if (r.kind === "more") return <More />;
                if (r.kind === "following") return <Following />;
                return <><h2>Not found</h2><p class="meta">{r.h}</p></>;
              })()}
            </Suspense>
          </div>
        </main>
        <Rails />
      </div>
      <div class="toast-stack" aria-live="polite">
        <For each={toasts()}>{(t) => <div class="toast">{t.text}</div>}</For>
      </div>
      <footer class="foot"><p>d5 super-app | static build | no backend | <span>{counts()}</span></p></footer>
    </>
  );
}