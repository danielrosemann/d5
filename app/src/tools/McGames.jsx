// L001: this line is a note about the old game code source.
// it tells the reader this file holds past game work.
// it does not run, it only gives back story.
// it sits at the very top for quick facts.
/* BedWars / BuildFFA / ClanWars — ported from archive/app-static/mc-games.js. */
// L002: this line brings in live view helper tools.
// it gives tools that hold values that can change.
// it also gives a loop tool for lists.
// it runs before any game code below.
import { createSignal, createEffect, onCleanup, For } from "solid-js";
// L003: this line brings in save and load helper tools.
// it lets the game read past wins and losses.
// it also lets the game write new wins and losses.
// it points at a nearby save file without naming it.
import { storeGet, storeSet } from "../store.js";
// L004: this blank line splits the top imports from the next helper.
// it gives the eye a small rest between groups.
// it marks the end of the bring in block.
// it keeps the file easy to scan fast.

// L005: this line starts a small press watcher helper.
// it takes one small action to run on press change.
// it will set up two small listeners below.
// it keeps press work in one tidy place.
function useKeys(handler) {
// L006: this line makes a small down action for press start.
// it calls the given action with a true mark.
// it runs each time a press starts.
// it keeps the start path very short.
  const down = (e) => handler(e, true);
// L007: this line makes a small up action for press end.
// it calls the given action with a false mark.
// it runs each time a press ends.
// it mirrors the start action above.
  const up = (e) => handler(e, false);
// L008: this line listens for press start on the whole page.
// it links the down action to page input.
// it stays live until cleanup below.
// it lets play start with any press.
  document.addEventListener("keydown", down);
// L009: this line listens for press end on the whole page.
// it links the up action to page input.
// it stays live until cleanup below.
// it lets play stop when press ends.
  document.addEventListener("keyup", up);
// L010: this line frees both page listeners when done.
// it runs auto when the view goes away.
// it stops leaks from old listeners.
// it keeps the page clean after play.
  onCleanup(() => { document.removeEventListener("keydown", down); document.removeEventListener("keyup", up); });
// L011: this line shuts the small press helper block.
// it marks the end of that helper.
// it gives a clear stop point.
// it leads into math help below.
}
// L012: this line makes a small gap finder for two points.
// it takes four plain numbers for two spots.
// it returns the straight space between them.
// it is used for hit and pick checks.
const dist2 = (ax, ay, bx, by) => Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);
// L013: this blank line splits math help from game notes.
// it gives air between small helpers and game views.
// it ends the top helper group.
// it readies the eye for game code.

// L014: this line is a note that marks the first game block.
// it tells the reader the next view is first.
// it does not run, it only labels.
// it helps skim the long file fast.
/* ---------- BedWars ---------- */
// L015: this line starts the first game view block.
// it holds all play, draw, and shop work.
// it keeps one full game in one place.
// it opens a long block that ends later.
export function ViewBedwars() {
// L016: this line saves a slot for the drawing board.
// it will hold the board tool after first paint.
// it starts empty and fills later.
// it is used by all paint work.
  let cv;
// L017: this line holds the first hint words for play.
// it tells how to walk, pick up, and hit.
// it starts with long help words.
// it can change as play goes on.
  const [msg, setMsg] = createSignal("WASD/Pfeile laufen · Eisen-Orbs in der Mitte einsammeln · am blauen Bett ANGRIFF (Leertaste) · Shop unten.");
// L018: this line holds the win and loss count words.
// it starts at zero wins and zero losses.
// it shows past score under the board.
// it can change after each round.
  const [stats, setStats] = createSignal("Siege: 0 · Niederlagen: 0");
// L019: this line holds a small shop bell that wakes the shop.
// it starts at zero and ticks up on buys.
// it makes the shop show fresh counts.
// it is only a nudge, not real goods.
  const [shopTick, setShopTick] = createSignal(0);
// L020: this line saves a slot for the whole game state.
// it will hold both sides, dots, and flags.
// it starts empty and fills on reset.
// it is shared by all game work.
  let S;
// L021: this line makes a fresh side pack for one team.
// it sets bed, shield, goods, sword, and life.
// it takes a foe mark and a start spot.
// it gives the same fresh shape each time.
  const mkSide = (ai, x) => ({ ai, bed: 100, shield: 0, maxShield: 0, obsidian: 0, spike: false, sword: 1, gen: 1, iron: 0, gold: 0, hp: 20, alive: true, respawn: 0, x, y: 100, cool: 0 });
// L022: this line starts the reset that builds a fresh round.
// it clears old play and makes new sides.
// it runs at start and on restart.
// it readies all values for play.
  function reset() {
// L023: this line builds fresh state for your side and foe side.
// it sets left and right starts and clears dots.
// it also clears flags, ticks, and close fight time.
// it puts all in one shared state slot.
    S = { you: mkSide(false, 60), bot: mkSide(true, 420), over: false, tick: 0, orbs: [], keys: {}, melee: 0 };
// L024: this line reads past wins and losses from save.
// it falls back to zeros when no save is found.
// it keeps score across visits.
// it feeds the score words below.
    const lb = storeGet("bw-lb", { w: 0, l: 0 });
// L025: this line writes wins and losses into score words.
// it joins plain numbers with small divider marks.
// it shows the score under the board.
// it runs after each load and round end.
    setStats("Siege: " + lb.w + " · Niederlagen: " + lb.l);
// L026: this line nudges the shop bell by one.
// it wakes the shop to show fresh goods.
// it runs after reset so buys show right.
// it is a tiny refresh trick.
    setShopTick((v) => v + 1);
// L027: this line shuts the reset block.
// it marks the end of fresh start work.
// it groups reset lines as one unit.
// it leads back to price help.
  }
// L028: this line makes a small price finder for ranks.
// it takes one rank number and returns ten times more.
// it keeps shop prices fair and plain.
// it is used by buys for foe and your side.
  const cost = (n) => n * 10;
// L029: this line starts bed harm math for one hit.
// it takes a guard side, raw harm, and a name.
// it will cut shield first, then bed.
// it keeps all bed harm in one place.
  function damageBed(def, raw, atkName) {
// L030: this line copies raw harm into a work value.
// it lets later steps cut the value down.
// it keeps the first harm safe for trap math.
// it starts the harm block fresh.
    let d = raw;
// L031: this line trims harm by wall rank cover.
// it keeps at least one harm no matter what.
// it rounds the cut harm to a whole number.
// it makes wall buys feel strong but fair.
    d = Math.max(1, Math.round(d * (1 - def.obsidian * 0.2)));
// L032: this line lets shield soak harm first.
// it takes from shield up to the harm left.
// it drops both shield and left harm together.
// it skips when shield is empty.
    if (def.shield > 0) { const ab = Math.min(def.shield, d); def.shield -= ab; d -= ab; }
// L033: this line takes left harm from the bed.
// it drops the guard bed value down.
// it may bring the bed near zero.
// it is the core of each hit.
    def.bed -= d;
// L034: this line starts trap payback at zero.
// it will hold harm sent back to the hitter.
// it starts empty for each hit.
// it readies trap math below.
    let reflected = 0;
// L035: this line fires the spike trap when set.
// it sends back half the first harm rounded up.
// it then turns the trap off after one use.
// it skips when no trap is set.
    if (def.spike) { reflected = Math.ceil(raw * 0.5); def.spike = false; }
// L036: this line ends the bed at zero when broken.
// it clamps low beds so none go below zero.
// it also sets a broke bed hint for play.
// it names the hitter in that hint.
    if (def.bed <= 0) { def.bed = 0; setMsg(atkName + " hat das Bett zerstört!"); }
// L037: this line gives back trap payback to the caller.
// it hands zero when no trap fired.
// it lets hit work cut hitter life next.
// it ends the harm block clean.
    return reflected;
// L038: this line shuts the bed harm block.
// it marks the end of harm math.
// it groups harm lines as one unit.
// it leads into hit work below.
  }
// L039: this line starts the hit work for two sides.
// it takes hitter, guard, and two plain names.
// it will check life, harm bed, and cut life.
// it keeps all fight math in one place.
  function attack(a, d, an, dn) {
// L040: this line stops hits when a side is down.
// it checks both hitter and guard life first.
// it leaves fast when one side rests.
// it keeps dead sides from hitting.
    if (!a.alive || !d.alive) return;
// L041: this line fills blank names with plain fallbacks.
// it uses your side and foe side as backup names.
// it keeps hints readable when names miss.
// it runs before harm math starts.
    an = an || "Du"; dn = dn || "Bot";
// L042: this line rolls base harm from sword rank.
// it adds sword times eight plus a small random bit.
// it makes each hit feel a bit new.
// it feeds harm math below.
    const raw = a.sword * 8 + Math.floor(Math.random() * 6);
// L043: this line sends raw harm into bed harm math.
// it gets back trap payback if any.
// it links hit work to bed harm work.
// it keeps the flow in one short step.
    const refl = damageBed(d, raw, an);
// L044: this line cuts hitter life when trap payback hits.
// it drops hitter life by the payback sum.
// it also sets a trap hint for play.
// it skips when payback is zero.
    if (refl) { a.hp -= refl; setMsg("Stachelfalle! " + an + " nimmt " + refl + " Schaden."); }
// L045: this line cuts hitter life for close fight cost.
// it takes two plus a small random bit.
// it shows that hits tire the hitter too.
// it keeps fights from lasting too long.
    a.hp -= 2 + Math.floor(Math.random() * 4);
// L046: this line checks if the hitter just went down.
// it opens the down path for fainted sides.
// it runs only when life hits zero or less.
// it leads into bed loss checks.
    if (a.hp <= 0) {
// L047: this line marks the hitter as down and empty.
// it clamps life at zero and clears live mark.
// it stops more moves for this side.
// it readies rest or end work.
      a.hp = 0; a.alive = false;
// L048: this line checks if the down side lost its bed.
// it looks at the right bed for the down side.
// it saves a true or false mark for next.
// it links faint to bed state.
      const bedGone = (a === S.you ? S.you : S.bot).bed <= 0;
// L049: this line ends the round when bed and life are gone.
// it calls round end with the live side as champ.
// it leaves fast so no rest starts.
// it keeps last stand rules clean.
      if (bedGone) return end(d === S.you ? "you" : "bot");
// L050: this line sets a three beat wait to return.
// it gives a short rest before play again.
// it only runs when the bed still stands.
// it keeps faint fair and quick.
      a.respawn = 3;
// L051: this line sets a faint hint with return wait note.
// it adds a bed stands note when true.
// it tells why play paused for a bit.
// it keeps the reader in the loop.
      setMsg(an + " gefallen — Respawn in 3s" + (a.bed <= 0 ? "" : " (Bett steht)."));
// L052: this line shuts the faint path block.
// it marks the end of down checks.
// it returns flow to normal hit end.
// it keeps faint lines grouped well.
    }
// L053: this line wakes the shop and repaints the board.
// it nudges the shop bell by one.
// it then paints fresh spots and bars.
// it ends each hit with fresh view.
    setShopTick((v) => v + 1); draw();
// L054: this line shuts the hit work block.
// it marks the end of fight math.
// it groups hit lines as one unit.
// it leads into your strike work.
  }
// L055: this line starts your own strike move.
// it checks life and round end first.
// it will aim at foe bed or foe body.
// it keeps your hit choice in one place.
  function strike() {
// L056: this line stops strikes when you rest or round ends.
// it leaves fast when play is closed.
// it keeps dead strikes from running.
// it guards the strike path well.
    if (!S.you.alive || S.over) return;
// L057: this line hits foe bed when you stand near it.
// it checks bed life and close gap to foe home.
// it calls hit work with your side first.
// it favors bed play over body play.
    if (S.bot.bed > 0 && dist2(S.you.x, S.you.y, 420, 145) < 75) attack(S.you, S.bot, "Du", "Bot");
// L058: this line opens body hit path when bed is far.
// it checks foe life and close gap to foe body.
// it runs only when bed hit missed.
// it leads into body harm lines.
    else if (S.bot.alive && dist2(S.you.x, S.you.y, S.bot.x, S.bot.y) < 32) {
// L059: this line cuts foe body life for your sword hit.
// it takes four plus sword times two in harm.
// it rewards higher sword rank with more harm.
// it starts the body hit block.
      S.bot.hp -= 4 + S.you.sword * 2;
// L060: this line checks if the foe just went down.
// it opens foe faint path when life is low.
// it runs only at zero or less.
// it leads into foe rest or end.
      if (S.bot.hp <= 0) {
// L061: this line marks the foe as down and empty.
// it clamps foe life at zero and clears live mark.
// it stops foe moves for now.
// it readies rest or end checks.
        S.bot.hp = 0; S.bot.alive = false;
// L062: this line ends the round when foe bed and life are gone.
// it calls round end with your side as champ.
// it leaves fast so no foe rest starts.
// it keeps win rules clean.
        if (S.bot.bed <= 0) return end("you");
// L063: this line sets foe return wait and a hint.
// it gives foe a short rest since bed stands.
// it tells you to keep pushing hard.
// it runs only when foe bed still stands.
        S.bot.respawn = 3; setMsg("Bot ausgeschaltet! Sein Bett steht noch — bleib dran.");
// L064: this line sets a hit hint with foe life left.
// it runs when foe still stands after your hit.
// it shows your hit did real work.
// it keeps mood up for next hit.
      } else setMsg("Treffer! Bot-HP: " + S.bot.hp);
// L065: this line sets a too far hint for missed strikes.
// it tells you to walk to foe home or foe body.
// it runs when no close aim is found.
// it guides next steps in plain words.
    } else setMsg("Zu weit weg — lauf ans blaue Bett (rechts) oder zum Bot!");
// L066: this line wakes the shop and repaints the board.
// it nudges the shop bell by one.
// it shows new life and hint words.
// it ends each strike with fresh view.
    setShopTick((v) => v + 1); draw();
// L067: this line shuts your strike block.
// it marks the end of strike choice.
// it groups strike lines as one unit.
// it leads into round end work.
  }
// L068: this line starts round end work with a champ name.
// it takes one plain champ mark for who won.
// it will save score and set end hints.
// it keeps end rules in one place.
  function end(winner) {
// L069: this line guards round end from running twice.
// it leaves fast when round already closed.
// it then marks the round as closed.
// it keeps score from double count.
    if (S.over) return; S.over = true;
// L070: this line reads past wins and losses from save.
// it falls back to zeros when no save is found.
// it readies counts for one more mark.
// it feeds win or loss growth below.
    const lb = storeGet("bw-lb", { w: 0, l: 0 });
// L071: this line grows wins and sets a win hint.
// it runs only when your side takes the round.
// it cheers the blue foe team is out.
// it marks the good end path.
    if (winner === "you") { lb.w++; setMsg("SIEG! Das blaue Team ist ausgeschaltet."); }
// L072: this line grows losses and sets a loss hint.
// it runs when foe side takes the round.
// it tells your bed and life are gone.
// it marks the sad end path.
    else { lb.l++; setMsg("NIEDERLAGE! Dein Bett und dein Leben sind weg."); }
// L073: this line writes new wins and losses to save.
// it keeps score across visits.
// it stores the same small counts back.
// it locks the round result in.
    storeSet("bw-lb", lb);
// L074: this line writes new score into score words.
// it joins wins and losses with divider marks.
// it shows fresh score under the board.
// it runs once per round end.
    setStats("Siege: " + lb.w + " · Niederlagen: " + lb.l);
// L075: this line wakes the shop and repaints the board.
// it nudges the shop bell by one.
// it shows end hints and bars fresh.
// it ends the round with fresh view.
    setShopTick((v) => v + 1); draw();
// L076: this line shuts the round end block.
// it marks the end of champ work.
// it groups end lines as one unit.
// it leads into beat work below.
  }
// L077: this line starts the once a beat game logic.
// it grows goods, moves dots, and wakes foe buys.
// it runs each second while round stays open.
// it keeps slow game growth in one place.
  function step() {
// L078: this line stops beat work when round is closed.
// it leaves fast when end mark is set.
// it keeps closed rounds still.
// it guards the beat path well.
    if (S.over) return;
// L079: this line grows the round beat count by one.
// it marks time for dot and storm checks.
// it starts each beat with fresh time.
// it feeds beat math below.
    S.tick++;
// L080: this line loops over your side and foe side.
// it gives each side goods and shield care.
// it also cares for rest and return.
// it keeps both sides fair each beat.
    [S.you, S.bot].forEach((s, i) => {
// L081: this line grows iron and gold by maker rank.
// it adds one times rank to iron each beat.
// it adds a small slice times rank to gold.
// it makes makers feel worth the buy.
      s.iron += 1 * s.gen; s.gold += 0.2 * s.gen;
// L082: this line slowly refills shield up to its top.
// it adds one shield when below top.
// it skips sides with no top set.
// it keeps shield buys useful over time.
      if (s.maxShield && s.shield < s.maxShield) s.shield = Math.min(s.maxShield, s.shield + 1);
// L083: this line wakes resting sides when wait ends.
// it counts rest down and returns life full.
// it puts woken sides back at home spots.
// it skips live sides and long rests.
      if (!s.alive && s.respawn > 0 && --s.respawn <= 0) { s.alive = true; s.hp = 20; s.x = i === 0 ? 60 : 420; s.y = 100; }
// L084: this line shuts the both sides loop.
// it marks the end of fair care work.
// it groups loop lines as one unit.
// it leads into dot spawn checks.
    });
// L085: this line drops new dots in the middle zone.
// it caps dots at six and ticks on even beats.
// it picks a spot with random middle numbers.
// it keeps picks coming for both sides.
    if (S.tick % 2 === 0 && S.orbs.length < 6) S.orbs.push({ x: 180 + Math.random() * 120, y: 60 + Math.random() * 100 });
// L086: this line opens sky fall harm on a slow beat.
// it runs only on each forty fifth beat.
// it readies shared bed harm below.
// it keeps late game from stalling.
    if (S.tick % 45 === 0) {
// L087: this line rolls sky fall harm size.
// it picks ten plus a small random bit.
// it keeps harm fair but scary.
// it feeds shared harm below.
      const m = 10 + Math.floor(Math.random() * 11);
// L088: this line cuts both beds by sky fall harm.
// it clamps beds so none go below zero.
// it hits your side and foe side the same.
// it shares pain to push the end near.
      S.you.bed = Math.max(0, S.you.bed - m); S.bot.bed = Math.max(0, S.bot.bed - m);
// L089: this line sets a sky fall hint with harm size.
// it tells both beds took the same hit.
// it warns play just got harder.
// it keeps the reader in the loop.
      setMsg("Meteorschauer! Beide Betten nehmen " + m + " Schaden.");
// L090: this line shuts the sky fall block.
// it marks the end of shared harm work.
// it groups storm lines as one unit.
// it leads into foe buy checks.
    }
// L091: this line opens foe shop checks on a quick beat.
// it runs only on each fourth beat.
// it readies foe buys and foe hits.
// it keeps foe play smart and steady.
    if (S.tick % 4 === 0) {
// L092: this line grabs foe side into a short name.
// it makes foe lines below read short.
// it points at the same foe state.
// it starts the foe smart block.
      const b = S.bot;
// L093: this line lets foe buy sword rank when rich.
// it checks iron, low sword, and luck.
// it cuts iron and grows sword by one.
// it favors harm first for foe play.
      if (b.iron >= 20 && b.sword < 3 && Math.random() < 0.4) { b.iron -= cost(b.sword); b.sword++; }
// L094: this line lets foe buy wall rank when rich.
// it checks iron, low wall, and luck.
// it cuts iron and grows wall by one.
// it favors cover when sword is fine.
      else if (b.iron >= 20 && b.obsidian < 2 && Math.random() < 0.3) { b.iron -= cost(b.obsidian + 1); b.obsidian++; }
// L095: this line lets foe hit your bed when near.
// it checks foe life, your bed life, and close gap.
// it adds luck so foe does not always hit.
// it calls hit work with foe first.
      else if (b.alive && S.you.bed > 0 && dist2(b.x, b.y, 60, 145) < 75 && Math.random() < 0.7) attack(b, S.you, "Bot", "Du");
// L096: this line shuts the foe smart block.
// it marks the end of foe buy checks.
// it groups foe lines as one unit.
// it leads into last stand checks.
    }
// L097: this line ends the round when you lose all.
// it checks your bed empty and your rest at once.
// it calls round end with foe as champ.
// it keeps loss rules clean and quick.
    if (S.you.bed <= 0 && !S.you.alive) return end("bot");
// L098: this line ends the round when foe loses all.
// it checks foe bed empty and foe rest at once.
// it calls round end with you as champ.
// it keeps win rules clean and quick.
    if (S.bot.bed <= 0 && !S.bot.alive) return end("you");
// L099: this line wakes the shop and repaints the board.
// it nudges the shop bell by one.
// it shows new goods and hints fresh.
// it ends each beat with fresh view.
    setShopTick((v) => v + 1); draw();
// L100: this line shuts the beat block.
// it marks the end of slow game logic.
// it groups beat lines as one unit.
// it leads into small bar help.
  }
// L101: this line starts small bar paint help.
// it takes spot, size, words, fill, and tint.
// it will paint back, fill, and words.
// it keeps all bars looking the same.
  function bar(c, x, y, w, label, frac, color) {
// L102: this line paints the dark bar back plate.
// it fills a short flat box at the spot.
// it gives fill a clean base to sit on.
// it starts each bar the same way.
    c.fillStyle = "#333"; c.fillRect(x, y, w, 10);
// L103: this line paints the live bar fill part.
// it trims fill to a zero to one range.
// it scales fill width by health share.
// it shows life at a quick glance.
    c.fillStyle = color; c.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 10);
// L104: this line paints small white bar words.
// it sets a tiny plain font for words.
// it lifts words a bit above the bar.
// it ends each bar with clear text.
    c.fillStyle = "#fff"; c.font = "10px sans-serif"; c.fillText(label, x, y - 3);
// L105: this line shuts the bar paint block.
// it marks the end of bar help.
// it groups bar lines as one unit.
// it leads into board paint work.
  }
// L106: this line starts the full board repaint.
// it clears and paints all spots, beds, and bars.
// it runs after each hit, beat, and move.
// it keeps the view true to state.
  function draw() {
// L107: this line grabs the flat paint tool from the board.
// it readies the tool for boxes and dots.
// it runs fresh on each repaint.
// it feeds all paint lines below.
    const c = cv.getContext("2d");
// L108: this line paints the whole board dark.
// it clears old spots with a fresh back.
// it covers the full play field.
// it starts each repaint clean.
    c.fillStyle = "#000"; c.fillRect(0, 0, 480, 200);
// L109: this line paints the middle pick zone.
// it marks the shared dot field box.
// it sits center for both sides to reach.
// it guides eyes to the prize area.
    c.fillStyle = "#1a1a1a"; c.fillRect(150, 40, 180, 120);
// L110: this line paints each pick dot as a small disc.
// it walks all dots and paints them light.
// it shows where to walk for goods.
// it ends with dots ready to grab.
    S.orbs.forEach((o) => { c.fillStyle = "#ccc"; c.beginPath(); c.arc(o.x, o.y, 5, 0, Math.PI * 2); c.fill(); });
// L111: this line paints your body box when you live.
// it uses a warm tint for your side.
// it centers the box on your spot.
// it skips when you rest.
    if (S.you.alive) { c.fillStyle = "#f44"; c.fillRect(S.you.x - 8, S.you.y - 8, 16, 16); }
// L112: this line paints foe body box when foe lives.
// it uses a cool tint for foe side.
// it centers the box on foe spot.
// it skips when foe rests.
    if (S.bot.alive) { c.fillStyle = "#44f"; c.fillRect(S.bot.x - 8, S.bot.y - 8, 16, 16); }
// L113: this line paints your home bed box.
// it shows warm tint when bed stands.
// it shows dull tint when bed is gone.
// it sits left for quick spotting.
    c.fillStyle = S.you.bed > 0 ? "#f88" : "#555"; c.fillRect(30, 135, 60, 20);
// L114: this line paints foe home bed box.
// it shows cool tint when bed stands.
// it shows dull tint when bed is gone.
// it sits right for quick spotting.
    c.fillStyle = S.bot.bed > 0 ? "#88f" : "#555"; c.fillRect(390, 135, 60, 20);
// L115: this line paints your return wait words.
// it shows only when you rest.
// it prints wait beats left near left side.
// it keeps faint clear on the board.
    if (!S.you.alive) { c.fillStyle = "#fff"; c.fillText("RESPAWN " + S.you.respawn, 30, 80); }
// L116: this line paints foe return wait words.
// it shows only when foe rests.
// it prints wait beats left near right side.
// it keeps foe faint clear on board.
    if (!S.bot.alive) { c.fillStyle = "#fff"; c.fillText("RESPAWN " + S.bot.respawn, 390, 80); }
// L117: this line paints your bed health bar.
// it feeds your bed share and warm tint.
// it sits near the top left of board.
// it shows bed life at a glance.
    bar(c, 30, 30, 120, "Dein Bett", S.you.bed / 100, "#f44");
// L118: this line paints foe bed health bar.
// it feeds foe bed share and cool tint.
// it sits near the top right of board.
// it shows foe bed life fast.
    bar(c, 330, 30, 120, "Bot-Bett", S.bot.bed / 100, "#44f");
// L119: this line paints your body health bar.
// it feeds your life share and fresh tint.
// it sits under your bed bar left.
// it shows your life at a glance.
    bar(c, 30, 55, 120, "Dein HP", S.you.hp / 20, "#0f0");
// L120: this line paints foe body health bar.
// it feeds foe life share and fresh tint.
// it sits under foe bed bar right.
// it shows foe life at a glance.
    bar(c, 330, 55, 120, "Bot HP", S.bot.hp / 20, "#0f0");
// L121: this line shuts the board repaint block.
// it marks the end of paint work.
// it groups paint lines as one unit.
// it leads into beat timer setup.
  }
// L122: this line starts the once a beat timer.
// it calls beat work each second.
// it keeps slow growth moving alone.
// it lives until cleanup frees it.
  const secTimer = setInterval(() => step(), 1000);
// L123: this line links press input to play moves.
// it takes press state and down or up mark.
// it will guard arrows, read inputs, and strike.
// it stays live for the whole round.
  useKeys((e, isDown) => {
// L124: this line reads the pushed button as low words.
// it makes big and small pushes match.
// it saves the push in a short name.
// it feeds guard and move checks below.
    const k = e.key.toLowerCase();
// L125: this line stops page scroll on game pushes.
// it checks down mark and game push list.
// it blocks normal page moves for those pushes.
// it keeps play smooth and still.
    if (isDown && ["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)) e.preventDefault();
// L126: this line saves held push state in a small map.
// it marks down or up for each push.
// it lets move work read held pushes.
// it updates on every press change.
    S.keys[k] = isDown;
// L127: this line fires your strike on space push.
// it needs space down and round still open.
// it calls strike work when all pass.
// it gives one button for hits.
    if (k === " " && isDown && !S.over) strike();
// L128: this line shuts the press link block.
// it marks the end of input setup.
// it groups input lines as one unit.
// it leads into smooth move setup.
  });
// L129: this line saves slots for smooth move work.
// it holds frame mark and last beat time.
// it starts empty before first frame.
// it feeds move math below.
  let raf, mvLast;
// L130: this line starts smooth move work per frame.
// it takes the new frame beat time.
// it will move you, move foe, and repaint.
// it keeps motion soft between beats.
  function mv(t) {
// L131: this line seeds last beat time on first frame.
// it copies new time when no old time lives.
// it stops first jump from big gaps.
// it readies gap math below.
    if (!mvLast) mvLast = t;
// L132: this line finds the small step gap for motion.
// it trims the gap so big lags stay small.
// it saves last time for next frame.
// it feeds speed math for both sides.
    const dt = Math.min((t - mvLast) / 1000, 0.05); mvLast = t;
// L133: this line opens your move path when you live.
// it needs round open and your life on.
// it skips when you rest or round ends.
// it leads into your walk work.
    if (!S.over && S.you.alive) {
// L134: this line readies your walk speed and push map.
// it scales speed by the small step gap.
// it grabs held pushes for quick reads.
// it feeds four way walk checks.
      const sp = 130 * dt, k = S.keys;
// L135: this line walks you left on left push.
// it checks plain and arrow left pushes.
// it cuts your across spot by speed.
// it runs each frame while held.
      if (k.a || k.arrowleft) S.you.x -= sp;
// L136: this line walks you right on right push.
// it checks plain and arrow right pushes.
// it grows your across spot by speed.
// it runs each frame while held.
      if (k.d || k.arrowright) S.you.x += sp;
// L137: this line walks you up on up push.
// it checks plain and arrow up pushes.
// it cuts your down spot by speed.
// it runs each frame while held.
      if (k.w || k.arrowup) S.you.y -= sp;
// L138: this line walks you down on down push.
// it checks plain and arrow down pushes.
// it grows your down spot by speed.
// it runs each frame while held.
      if (k.s || k.arrowdown) S.you.y += sp;
// L139: this line clamps your across spot in bounds.
// it keeps you inside left and right walls.
// it trims low and high overshoot.
// it stops walk through edge faults.
      S.you.x = Math.max(10, Math.min(470, S.you.x));
// L140: this line clamps your down spot in bounds.
// it keeps you inside top and bottom walls.
// it trims low and high overshoot.
// it stops walk through edge faults.
      S.you.y = Math.max(10, Math.min(190, S.you.y));
// L141: this line loops dots back to front for safe take.
// it walks the dot list from the end.
// it lets takes cut dots without skips.
// it readies pick checks below.
      for (let i = S.orbs.length - 1; i >= 0; i--) {
// L142: this line checks if you touch a dot.
// it finds gap between you and each dot.
// it needs a very close gap to count.
// it opens pick work when true.
        if (dist2(S.you.x, S.you.y, S.orbs[i].x, S.orbs[i].y) < 15) {
// L143: this line takes the dot and grows your iron.
// it cuts the dot from the dot list.
// it adds five iron for the grab.
// it wakes the shop to show new iron.
          S.orbs.splice(i, 1); S.you.iron += 5; setShopTick((v) => v + 1);
// L144: this line shuts the dot touch block.
// it marks the end of one dot check.
// it groups take lines as one unit.
// it leads back to loop next dot.
        }
// L145: this line shuts the dot loop lines.
// it marks the end of all dot walks.
// it groups loop lines as one unit.
// it leads out of dot work.
      }
// L146: this line shuts your move path block.
// it marks the end of your walk work.
// it groups walk lines as one unit.
// it leads into foe move work.
    }
// L147: this line opens foe move path when foe lives.
// it needs round open and foe life on.
// it skips when foe rests or round ends.
// it leads into foe seek work.
    if (!S.over && S.bot.alive) {
// L148: this line grabs foe side into a short name.
// it makes foe lines below read short.
// it points at the same foe state.
// it starts the foe move block.
      const b = S.bot;
// L149: this line starts foe aim empty and far.
// it holds best dot and best gap guess.
// it starts with none and a huge gap.
// it readies dot seek below.
      let tgt = null, bd = 1e9;
// L150: this line seeks the closest dot for foe.
// it walks all dots and keeps the near one.
// it saves best gap and best dot.
// it ends with a clear aim or none.
      S.orbs.forEach((o) => { const d = dist2(b.x, b.y, o.x, o.y); if (d < bd) { bd = d; tgt = o; } });
// L151: this line picks foe goal spot from aim.
// it uses dot spot when aim lives.
// it falls back to near your home when none.
// it keeps foe moving with purpose.
      const gx = tgt ? tgt.x : 90, gy = tgt ? tgt.y : 140;
// L152: this line finds run gaps to the goal spot.
// it takes across and down gaps to goal.
// it finds straight gap with root math.
// it guards zero gaps with one.
      const dx = gx - b.x, dy = gy - b.y, dd = Math.sqrt(dx * dx + dy * dy) || 1;
// L153: this line walks foe toward the goal spot.
// it steps only when gap is still wide.
// it scales steps by foe speed and gap time.
// it stops close to avoid shake.
      if (dd > (tgt ? 12 : 50)) { b.x += dx / dd * 95 * dt; b.y += dy / dd * 95 * dt; }
// L154: this line lets foe hit your bed at your home.
// it needs no dot aim and your bed alive.
// it waits for foe cool time to pass.
// it then calls hit work with foe first.
      else if (!tgt && S.you.bed > 0) { if (b.cool <= 0) { b.cool = 2.5; attack(b, S.you, "Bot", "Du"); } }
// L155: this line lets foe take a close dot.
// it needs an aim and a very close gap.
// it cuts the dot and grows foe iron.
// it mirrors your pick work above.
      else if (tgt && bd < 15) { S.orbs.splice(S.orbs.indexOf(tgt), 1); b.iron += 5; }
// L156: this line cools foe hit wait by step gap.
// it drops wait time each frame.
// it skips when wait already empty.
// it readies next foe hit soon.
      if (b.cool > 0) b.cool -= dt;
// L157: this line opens close body trade when near.
// it needs trade ready and both sides live.
// it checks a tight gap between bodies.
// it leads into trade harm lines.
      if (S.melee <= 0 && S.you.alive && dist2(S.you.x, S.you.y, b.x, b.y) < 24) {
// L158: this line trades harm between close bodies.
// it sets trade wait and cuts both lives.
// it cuts you a bit and foe by sword more.
// it starts the trade block strong.
        S.melee = 0.8; S.you.hp -= 3; b.hp -= 2 + S.you.sword;
// L159: this line checks if you went down in trade.
// it opens your faint path when life is low.
// it runs only at zero or less.
// it leads into your rest or end.
        if (S.you.hp <= 0) {
// L160: this line marks you as down and empty.
// it clamps your life at zero and clears live mark.
// it stops your moves for now.
// it readies rest or end checks.
          S.you.hp = 0; S.you.alive = false;
// L161: this line ends the round when you lose all in trade.
// it checks your bed empty at faint time.
// it calls round end with foe as champ.
// it leaves fast so no rest starts.
          if (S.you.bed <= 0) return end("bot");
// L162: this line sets your short return wait.
// it gives a brief rest since bed stands.
// it runs only when bed still stands.
// it keeps trade faint fair.
          S.you.respawn = 3;
// L163: this line shuts your trade faint block.
// it marks the end of your down checks.
// it groups your faint lines well.
// it leads into foe faint checks.
        }
// L164: this line checks if foe went down in trade.
// it opens foe faint path when life is low.
// it runs only at zero or less.
// it leads into foe rest or end.
        if (b.hp <= 0) {
// L165: this line marks foe as down and empty.
// it clamps foe life at zero and clears live mark.
// it stops foe moves for now.
// it readies rest or end checks.
          b.hp = 0; b.alive = false;
// L166: this line ends the round when foe loses all in trade.
// it checks foe bed empty at faint time.
// it calls round end with you as champ.
// it leaves fast so no rest starts.
          if (S.bot.bed <= 0) return end("you");
// L167: this line sets foe short return wait.
// it gives a brief rest since bed stands.
// it runs only when bed still stands.
// it keeps trade faint fair.
          b.respawn = 3;
// L168: this line shuts foe trade faint block.
// it marks the end of foe down checks.
// it groups foe faint lines well.
// it leads to shop wake below.
        }
// L169: this line wakes the shop after a trade.
// it nudges the shop bell by one.
// it shows new life counts fresh.
// it ends trade work with fresh view.
        setShopTick((v) => v + 1);
// L170: this line shuts the close trade block.
// it marks the end of body trade work.
// it groups trade lines as one unit.
// it leads out of foe move checks.
      }
// L171: this line cools trade wait by step gap.
// it drops wait time each frame.
// it skips when wait already empty.
// it readies next trade soon.
      if (S.melee > 0) S.melee -= dt;
// L172: this line shuts the foe move path block.
// it marks the end of foe seek work.
// it groups foe move lines well.
// it leads into repaint and next frame.
    }
// L173: this line repaints the board after moves.
// it shows new spots, dots, and bars.
// it runs each frame for smooth view.
// it keeps eyes true to state.
    draw();
// L174: this line asks for the next smooth frame.
// it links move work to the next paint beat.
// it keeps motion going without timers.
// it ends the frame with a new ask.
    raf = requestAnimationFrame(mv);
// L175: this line shuts the smooth move block.
// it marks the end of per frame work.
// it groups move lines as one unit.
// it leads into start effect work.
  }
// L176: this line starts side work that runs on show.
// it will reset play and kick first frame.
// it runs once when the view first shows.
// it links start to view life.
  createEffect(() => {
// L177: this line builds a fresh round on view show.
// it clears old state for new play.
// it runs inside side work above.
// it readies score and shop bell too.
    reset();
// L178: this line kicks the first smooth frame.
// it asks for motion right after reset.
// it starts the frame loop for play.
// it hands motion its first beat.
    raf = requestAnimationFrame(mv);
// L179: this line shuts the on show side work.
// it marks the end of start lines.
// it groups start lines as one unit.
// it leads into cleanup work.
  });
// L180: this line frees timers and frames when view leaves.
// it stops the once a beat timer.
// it stops the next frame ask too.
// it keeps the page clean after play.
  onCleanup(() => { clearInterval(secTimer); cancelAnimationFrame(raf); });
// L181: this line starts small shop buy button help.
// it takes words, price, and a small action.
// it will check goods and run the action.
// it keeps all buys looking the same.
  function buy(label, price, fn) {
// L182: this line opens the buy button show block.
// it starts the words that paint the button.
// it groups button paint lines well.
// it leads into button paint work.
    return (
// L183: this line paints the buy button with guards.
// it blocks buys when round ends or goods low.
// it cuts goods and runs the buy action on push.
// it wakes the shop bell after each buy.
      <button disabled={S.over || S.you.iron < price} onClick={() => { if (S.over || S.you.iron < price) return; S.you.iron -= price; fn(); setShopTick((v) => v + 1); }}>
// L184: this line paints buy words and price words.
// it shows buy name plus iron cost.
// it sits inside the button for quick reads.
// it helps pick the next buy fast.
        {label} ({price} Eisen)
// L185: this line shuts the buy button paint.
// it marks the end of button words.
// it groups button lines as one unit.
// it leads back to buy help end.
      </button>
// L186: this line shuts the buy show block.
// it marks the end of button return work.
// it groups buy paint lines well.
// it leads into buy help end.
    );
// L187: this line shuts the buy button help.
// it marks the end of buy help work.
// it groups buy help lines well.
// it leads into main show work.
  }
// L188: this line opens the main view show block.
// it starts words that paint the whole game.
// it groups board, hints, and shop well.
// it leads into board paint work.
  return (
// L189: this line opens the main view box.
// it holds board, hints, and shop in one.
// it starts the outer wrap for layout.
// it keeps all view parts together.
    <div>
// L190: this line paints the board box for play.
// it sets a fixed wide and tall play field.
// it links the board slot for paint work.
// it adds a thin dark edge for looks.
      <canvas ref={cv} width="480" height="200" style={{ border: "1px solid #2b3644" }} />
// L191: this line paints the hint words under the board.
// it shows live help that changes with play.
// it sits first under the board box.
// it keeps tips near the eyes.
      <p class="meta">{msg()}</p>
// L192: this line paints the score words under hints.
// it shows live wins and losses counts.
// it sits second under the board box.
// it keeps score near the eyes.
      <p class="meta">{stats()}</p>
// L193: this line opens the shop box group.
// it holds shop wake, end, and buy work.
// it starts the lower shop block.
// it keeps shop parts together.
      <div class="tool-form">
// L194: this line wakes the shop on each bell tick.
// it reads the bell so shop shows fresh.
// it paints none, it only nudges refresh.
// it sits first inside the shop box.
        {(() => { shopTick(); return null; })()}
// L195: this line opens the end or shop choice.
// it checks if the round is closed.
// it shows restart when closed below.
// it shows buys when still open.
        {S.over ? (
// L196: this line paints the restart button.
// it shows when the round is closed.
// it builds a fresh round on push.
// it gives a quick way to play anew.
          <button onClick={reset}>Neustart</button>
// L197: this line opens the still open shop path.
// it marks the else side of end choice.
// it groups live shop lines below.
// it keeps end and shop split clear.
        ) : (
// L198: this line opens a light wrap for shop lines.
// it holds goods words and buy rows.
// it adds no box, it only groups.
// it keeps shop lines tidy in one.
          <>
// L199: this line paints live goods and rank words.
// it shows iron, gold, sword, wall, shield, and maker.
// it sits at top of the live shop path.
// it helps pick the next buy fast.
            <p class="meta">Eisen: {Math.floor(S.you.iron)} · Gold: {Math.floor(S.you.gold)} · Schwert T{S.you.sword} · Obsidian {S.you.obsidian} · Schild {S.you.shield}/{S.you.maxShield} · Generator T{S.you.gen}</p>
// L200: this line paints the sword rank buy row.
// it prices by your now sword rank.
// it grows sword by one on push.
// it sits first among shop buys.
            {buy("Schwert-Upgrade", cost(S.you.sword), () => { S.you.sword++; })}
// L201: This line shows one buy row in the shop list.
// It only shows while the owned count stays low.
// It uses a price that grows with owned count.
// It adds one more level when bought.
            {S.you.obsidian < 3 && buy("Obsidian-Schicht", cost(S.you.obsidian + 1), () => { S.you.obsidian++; })}
// L202: This line shows one more buy row in the shop.
// It always shows in this part of the list.
// It pays a flat price for a shield boost.
// It fills the shield to the new max.
            {buy("Regenerations-Schild", 20, () => { S.you.maxShield += 50; S.you.shield = S.you.maxShield; })}
// L203: This line shows a trap buy row in the shop.
// It hides once the trap is already owned.
// It pays a flat price for the trap.
// It turns the trap on when bought.
            {!S.you.spike && buy("Stachelfalle", 30, () => { S.you.spike = true; })}
// L204: This line shows a maker upgrade row.
// It always shows in this part of the list.
// It uses a price that grows with level.
// It adds one level when bought.
            {buy("Generator-Upgrade", cost(S.you.gen), () => { S.you.gen++; })}
// L205: This line shows the main attack button.
// It calls the strike action on click.
// It also hints at the space bar press.
// It stands out from the shop rows.
            <button onClick={strike}>ANGRIFF! (Leertaste)</button>
// L206: This line closes the small list group.
// It ends the shop rows block.
// It keeps markup paired and tidy.
// It returns to the outer block.
          </>
// L207: This line closes a show block.
// It ends the conditional view part.
// It pairs with an earlier open.
// It keeps nesting correct.
        )}
// L208: This line closes a box.
// It ends one inner panel.
// It keeps layout nesting right.
// It steps back one level.
      </div>
// L209: This line closes the outer box.
// It ends the whole panel.
// It keeps layout nesting right.
// It steps back to the top.
    </div>
// L210: This line ends the return value.
// It closes the view output.
// It follows normal view rules.
// It leads into the close of the block.
  );
// L211: This line closes the whole block.
// It ends this view part.
// It pairs with the top open.
// It leaves a clean end.
}
// L212: This blank line splits two big parts.
// It ends the first view block.
// It starts the gap before the next note.
// It makes the file easier to scan.

/* ---------- BuildFFA ---------- */
// L213: This line marks a new section in the file.
// It uses a plain comment band.
// It tells the reader a new part starts.
// It does not change how code runs.
export function ViewBuildffa() {
// L214: This line opens a public view for one screen.
// It starts the code for one game screen.
// It groups all state and helpers inside.
// It ends with a paired close later.
  let cv;
// L215: This line keeps a drawing area handle.
// It will point at the canvas item.
// It starts empty before first show.
// It is set when the view mounts.
  const W = 480, H = 300;
// L216: This line sets the play field size.
// It stores width and height numbers.
// It is used for bounds and drawing.
// It keeps size in one place.
  const [msg, setMsg] = createSignal("Pfeiltasten/WASD bewegen, Leertaste schlagen. 3 Bots.");
// L217: This line holds the top hint text.
// It starts with move and hit help.
// It can change during play.
// It shows above the play field.
  const [board, setBoard] = createSignal("Kills: 0 · Deaths: 0 · K/D: 0 · Best-Streak: 0");
// L218: This line holds the score line text.
// It starts with zero wins and losses.
// It can change after each fight.
// It shows below the hint text.
  let P, bots;
// L219: This line names player and bot spots.
// It holds the main player state.
// It holds the list of foes.
// It starts empty before reset.
  const keys = {};
// L220: This line keeps track of held inputs.
// It stores which buttons are down.
// It starts empty with no press.
// It is updated by the press handler.
  function stats() { return storeGet("bffa-stats", { k: 0, d: 0, best: 0 }); }
// L221: This line reads saved score numbers.
// It pulls wins losses and best run.
// It gives zeros when nothing is saved.
// It is used by many helpers.
  const kd = (k, d) => d === 0 ? k : Math.round(k / d * 100) / 100;
// L222: This line makes a win loss ratio.
// It avoids divide by zero.
// It rounds to two decimal places.
// It is used for the score line.
  function drawBoard() {
// L223: This line opens the score line writer.
// It refreshes the shown score text.
// It reads saved numbers first.
// It closes with a paired end.
    const s = stats();
// L224: This line reads the saved numbers.
// It gets wins losses and best run.
// It is used to build the text.
// It stays local to this helper.
    setBoard("Kills: " + s.k + " · Deaths: " + s.d + " · K/D: " + kd(s.k, s.d) + " · Best-Streak: " + s.best);
// L225: This line builds the score line text.
// It joins wins losses ratio and best.
// It shows all parts in one line.
// It updates the shown board.
  }
// L226: This line closes the score writer.
// It ends this small helper.
// It pairs with the open above.
// It returns to the outer scope.
  function reset() {
// L227: This line opens the round reset.
// It puts player and foes at start.
// It clears old positions and health.
// It closes with a paired end.
    P = { x: 240, y: 150, hp: 20, streak: 0, cool: 0 };
// L228: This line sets the player start state.
// It centers the player on the field.
// It gives full health and zero run.
// It clears the hit pause timer.
    bots = [];
// L229: This line clears the foe list.
// It removes all old foes.
// It gets ready for fresh foes.
// It keeps the list empty for now.
    for (let i = 0; i < 3; i++) bots.push({ x: 60 + i * 160, y: 60 + (i % 2) * 140, hp: 20, cool: 0 });
// L230: This line adds three foes to the field.
// It spreads them across the area.
// It gives each full health.
// It gives each a ready timer.
    drawBoard();
// L231: This line refreshes the score line.
// It shows fresh numbers after reset.
// It keeps theboard in sync.
// It ends the reset work.
  }
// L232: This line closes the reset helper.
// It ends the start state work.
// It pairs with the open above.
// It returns to the outer scope.
  function kill(att, def, an) {
// L233: This line opens the takedown handler.
// It runs when health hits zero.
// It takes attacker defender and name.
// It closes with a paired end.
    const s = stats();
// L234: This line reads the saved numbers.
// It will update wins or losses.
// It keeps best run in mind.
// It stays local to this helper.
    if (att === P) {
// L235: This line checks if player scored.
// It picks the player win path.
// It skips the loss path here.
// It opens the win block.
      s.k++; P.streak++;
// L236: This line adds one win and one run.
// It bumps the total win count.
// It bumps the current run.
// It keeps both in sync.
      if (P.streak > s.best) s.best = P.streak;
// L237: This line saves a new best run.
// It compares run with best.
// It keeps the higher value.
// It does nothing when run is lower.
      setMsg(an + " schaltet einen Bot aus! Streak: " + P.streak);
// L238: This line shows a win message.
// It names who scored the hit.
// It shows the current run.
// It updates the hint text.
      def.x = 10 + Math.random() * (W - 20); def.y = 10 + Math.random() * (H - 20); def.hp = 20;
// L239: This line moves the beaten foe away.
// It picks a random spot on the field.
// It gives back full health.
// It lets that foe return later.
    } else if (def === P) {
// L240: This line checks if player was beaten.
// It picks the player loss path.
// It runs when a foe scored.
// It opens the loss block.
      s.d++; P.streak = 0;
// L241: This line adds one loss and clears run.
// It bumps the total loss count.
// It resets the current run to zero.
// It keeps both in sync.
      setMsg("Du wurdest ausgeschaltet! Respawn…");
// L242: This line shows a loss message.
// It tells the player they are out.
// It hints at a fresh start.
// It updates the hint text.
      P.x = 240; P.y = 150; P.hp = 20;
// L243: This line puts the player back at start.
// It centers the player on the field.
// It gives back full health.
// It clears old position.
    }
// L244: This line closes the win loss split.
// It ends the two paths.
// It pairs with the open check.
// It steps back to shared work.
    storeSet("bffa-stats", s); drawBoard();
// L245: This line saves scores and refreshes text.
// It writes wins losses and best.
// It updates the shown score line.
// It ends the takedown work.
  }
// L246: This line closes the takedown handler.
// It ends this helper.
// It pairs with the open above.
// It returns to the outer scope.
  function hit(att, def, an) {
// L247: This line opens the damage helper.
// It takes attacker defender and name.
// It lowers health by a small amount.
// It closes with a paired end.
    if (def.hp <= 0) return;
// L248: This line skips already beaten targets.
// It guards against extra hits.
// It leaves at once when health is zero.
// It keeps counts correct.
    def.hp -= 4 + Math.floor(Math.random() * 3);
// L249: This line lowers health a little.
// It uses a small random amount.
// It keeps fights a bit varied.
// It updates the defender health.
    if (def.hp <= 0) kill(att, def, an);
// L250: This line calls takedown when health ends.
// It checks for zero or less.
// It passes along the same sides.
// It does nothing when health remains.
  }
// L251: This line closes the damage helper.
// It ends this small helper.
// It pairs with the open above.
// It returns to the outer scope.
  function step(dt) {
// L252: This line opens the per frame mover.
// It takes the time gap since last frame.
// It moves player and foes a little.
// It closes with a paired end.
    const sp = 160 * dt;
// L253: This line sets move length for this frame.
// It scales speed by time gap.
// It keeps motion smooth on slow frames.
// It is used for player moves.
    if (keys.a || keys.arrowleft) P.x -= sp;
// L254: This line moves left when left inputs are held.
// It checks two left button states.
// It shifts the player left by step.
// It does nothing when not held.
    if (keys.d || keys.arrowright) P.x += sp;
// L255: This line moves right when right inputs are held.
// It checks two right button states.
// It shifts the player right by step.
// It does nothing when not held.
    if (keys.w || keys.arrowup) P.y -= sp;
// L256: This line moves up when up inputs are held.
// It checks two up button states.
// It shifts the player up by step.
// It does nothing when not held.
    if (keys.s || keys.arrowdown) P.y += sp;
// L257: This line moves down when down inputs are held.
// It checks two down button states.
// It shifts the player down by step.
// It does nothing when not held.
    P.x = Math.max(8, Math.min(W - 8, P.x)); P.y = Math.max(8, Math.min(H - 8, P.y));
// L258: This line keeps the player inside bounds.
// It clamps left right top bottom.
// It uses a small margin from edge.
// It updates both spot values.
    if (P.cool > 0) P.cool -= dt;
// L259: This line cools the player hit timer.
// It counts down by time gap.
// It lets the player hit again at zero.
// It does nothing when already ready.
    bots.forEach((b, i) => {
// L260: This line opens a loop over all foes.
// It visits each foe in turn.
// It gives each foe and its place.
// It closes with a paired end.
      const dx = P.x - b.x, dy = P.y - b.y, dist = Math.sqrt(dx * dx + dy * dy) || 1;
// L261: This line finds range to the player.
// It takes side gaps in both axes.
// It turns them into straight range.
// It avoids divide by zero.
      b.x += dx / dist * 90 * dt; b.y += dy / dist * 90 * dt;
// L262: This line walks each foe toward player.
// It moves along the range line.
// It scales by time gap.
// It updates both spot values.
      if (b.cool > 0) b.cool -= dt;
// L263: This line cools each foe hit timer.
// It counts down by time gap.
// It lets that foe hit again at zero.
// It does nothing when already ready.
      if (dist < 26 && b.cool <= 0) { b.cool = 0.9; hit(b, P, "Bot " + (i + 1)); }
// L264: This line hits when a foe is close.
// It checks range and ready timer.
// It sets a short pause after a hit.
// It calls the damage helper.
    });
// L265: This line closes the foe loop.
// It ends the per foe work.
// It pairs with the loop open.
// It returns to the mover scope.
  }
// L266: This line closes the mover helper.
// It ends the per frame work.
// It pairs with the open above.
// It returns to the outer scope.
  function draw() {
// L267: This line opens the paint helper.
// It draws field player and foes.
// It runs each frame after moves.
// It closes with a paired end.
    const c = cv.getContext("2d");
// L268: This line gets the flat paint handle.
// It points at the drawing area.
// It is used for all paint calls.
// It stays local to this helper.
    c.fillStyle = "#0a0f0a"; c.fillRect(0, 0, W, H);
// L269: This line paints the dark field back.
// It fills the whole play area.
// It clears old marks each frame.
// It sets the base for new marks.
    c.strokeStyle = "#223"; c.strokeRect(4, 4, W - 8, H - 8);
// L270: This line paints a thin edge line.
// It marks the play bounds.
// It sits just inside the field.
// It helps the eye track limits.
    bots.forEach((b, i) => {
// L271: This line opens a loop over all foes.
// It paints each foe in turn.
// It gives each foe and its place.
// It closes with a paired end.
      c.fillStyle = "#f80"; c.fillRect(b.x - 8, b.y - 8, 16, 16);
// L272: This line paints one foe as a square.
// It uses a warm fill tone.
// It centers the square on the foe.
// It gives all foes the same size.
      c.fillStyle = "#fff"; c.font = "10px sans-serif"; c.fillText("B" + (i + 1), b.x - 6, b.y - 12);
// L273: This line paints a small tag over each foe.
// It uses a light text tone.
// It shows a short name with number.
// It sits just above the square.
    });
// L274: This line closes the foe paint loop.
// It ends the per foe paint.
// It pairs with the loop open.
// It returns to the paint scope.
    c.fillStyle = "#0c0"; c.fillRect(P.x - 8, P.y - 8, 16, 16);
// L275: This line paints the player as a square.
// It uses a green fill tone.
// It centers the square on the player.
// It matches foe size for fair view.
    c.fillStyle = "#fff"; c.fillText("DU " + P.hp + "HP", P.x - 16, P.y - 12);
// L276: This line paints player health text.
// It uses a light text tone.
// It shows health next to the player.
// It sits just above the square.
  }
// L277: This line closes the paint helper.
// It ends all paint work.
// It pairs with the open above.
// It returns to the outer scope.
  useKeys((e, isDown) => {
// L278: This line opens the press watcher.
// It runs on press down and press up.
// It takes the event and its state.
// It closes with a paired end.
    const k = e.key.toLowerCase();
// L279: This line reads the pressed button name.
// It makes the name lower case.
// It keeps names in one form.
// It stores it for checks below.
    if (isDown && ["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)) e.preventDefault();
// L280: This line blocks scroll for game buttons.
// It checks a small list of move names.
// It also covers the space bar.
// It stops the page from shifting.
    keys[k] = isDown;
// L281: This line saves the current press state.
// It marks the button down or up.
// It uses the lower case name.
// It keeps the held list fresh.
    if (k === " " && isDown && P.cool <= 0) {
// L282: This line starts a player hit on space.
// It needs press down and ready timer.
// It opens the hit search block.
// It skips when still cooling.
      P.cool = 0.5;
// L283: This line sets a short hit pause.
// It blocks instant repeat hits.
// It lasts half a time unit.
// It cools down in the mover.
      let best = null, bd = 30;
// L284: This line sets up the nearest foe search.
// It starts with no foe found.
// It sets a max reach value.
// It will hold the best pick.
      bots.forEach((b) => {
// L285: This line opens a loop over all foes.
// It checks each foe in turn.
// It will keep the closest one.
// It closes with a paired end.
        const d = Math.sqrt((b.x - P.x) ** 2 + (b.y - P.y) ** 2);
// L286: This line finds range to one foe.
// It uses both axis gaps.
// It turns them into straight range.
// It is used to compare foes.
        if (d < bd) { bd = d; best = b; }
// L287: This line keeps the closer foe.
// It updates best when nearer.
// It updates max reach too.
// It skips farther foes.
      });
// L288: This line closes the foe search loop.
// It ends the per foe check.
// It pairs with the loop open.
// It leaves best set or empty.
      if (best) hit(P, best, "Du");
// L289: This line hits the nearest foe if any.
// It skips when no foe is near.
// It passes player as attacker.
// It calls the damage helper.
    }
// L290: This line closes the space hit block.
// It ends the hit search.
// It pairs with the open check.
// It returns to the watcher scope.
  });
// L291: This line closes the press watcher.
// It ends press down and up work.
// It pairs with the open above.
// It returns to the outer scope.
  let raf, last;
// L292: This line names frame loop handles.
// It holds the frame request mark.
// It holds the last frame time.
// It starts empty before first frame.
  function loop(t) {
// L293: This line opens the frame loop.
// It takes the current frame time.
// It moves then paints each frame.
// It closes with a paired end.
    if (!last) last = t;
// L294: This line sets first frame time.
// It avoids a big first gap.
// It copies current time once.
// It does nothing after first frame.
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
// L295: This line finds the time gap in seconds.
// It caps the gap to stay smooth.
// It saves current time for next frame.
// It stays local to this loop.
    step(dt); draw();
// L296: This line moves then paints one frame.
// It updates spots first.
// It paints field next.
// It keeps play smooth.
    raf = requestAnimationFrame(loop);
// L297: This line asks for the next frame.
// It keeps the loop going.
// It passes this same loop along.
// It stores the request mark.
  }
// L298: This line closes the frame loop.
// It ends this helper.
// It pairs with the open above.
// It returns to the outer scope.
  createEffect(() => {
// L299: This line opens a start side job.
// It runs once when view shows.
// It starts reset and loop.
// It closes with a paired end.
    reset();
// L300: This line resets the round at start.
// It places player and foes.
// It refreshes the score line.
// It gets play ready.
    raf = requestAnimationFrame(loop);
// L301: This line starts the frame loop.
// It asks for the first frame.
// It keeps play moving.
// It stores the request mark.
  });
// L302: This line closes the start side job.
// It ends the mount work.
// It pairs with the open above.
// It returns to the outer scope.
  onCleanup(() => cancelAnimationFrame(raf));
// L303: This line stops the loop on leave.
// It cancels the frame request.
// It avoids work after unmount.
// It runs during clean up.
  return (
// L304: This line opens the shown markup.
// It returns the view items.
// It groups canvas and texts.
// It pairs with a close below.
    <div>
// L305: This line opens the outer box.
// It holds canvas and text lines.
// It gives structure to the view.
// It pairs with a close below.
      <canvas ref={cv} width={W} height={H} tabindex="0" style={{ border: "1px solid #2b3644" }} />
// L306: This line shows the play drawing area.
// It links to the paint handle.
// It sets size from shared values.
// It adds a thin edge style.
      <p class="meta">{msg()}</p>
// L307: This line shows the hint text line.
// It prints the current message.
// It uses a small text style.
// It sits below the drawing area.
      <p class="meta">{board()}</p>
// L308: This line shows the score text line.
// It prints wins losses and best.
// It uses a small text style.
// It sits below the hint line.
    </div>
// L309: This line closes the outer box.
// It ends the view items.
// It pairs with the open above.
// It steps back one level.
  );
// L310: This line ends the shown markup.
// It closes the return value.
// It follows normal view rules.
// It leads into the close of the block.
}
// L311: This line closes the whole block.
// It ends this game screen.
// It pairs with the top open.
// It leaves a clean end.

// L312: This blank line splits two big parts.
// It ends the arena screen block.
// It starts the gap before the next note.
// It makes the file easier to scan.
/* ---------- ClanWars ---------- */
// L313: This line marks a new section in the file.
// It uses a plain comment band.
// It tells the reader a new part starts.
// It does not change how code runs.
export function ViewClanwars() {
// L314: This line opens a public view for one screen.
// It starts the code for a group screen.
// It groups all state and helpers inside.
// It ends with a paired close later.
  const [tick, setTick] = createSignal(0);
// L315: This line holds a refresh counter.
// It starts at zero on first show.
// It bumps to redraw the list.
// It has a setter for updates.
  const [msg, setMsg] = createSignal("Gründe einen Clan, wirb Mitglieder, fordere KI-Clans und klettere im Rating.");
// L316: This line holds the top hint text.
// It starts with group help words.
// It can change after each action.
// It shows above the group list.
  const [tagInput, setTagInput] = createSignal("");
// L317: This line holds the short label input.
// It starts empty before typing.
// It updates as the user types.
// It is used when making a group.
  const [nameInput, setNameInput] = createSignal("");
// L318: This line holds the long name input.
// It starts empty before typing.
// It updates as the user types.
// It is used when making a group.
  function data() { return storeGet("cw", { clans: {}, mine: null }); }
// L319: This line reads saved group numbers.
// It pulls the group map and mine.
// It gives empty defaults when missing.
// It is used by many helpers.
  function ensureBots(d) {
// L320: This line opens the foe group filler.
// It takes the saved group store.
// It adds three rival groups if missing.
// It closes with a paired end.
    [["CR", "Crimson", 1200], ["VB", "VoidBorn", 1100], ["AS", "Ashen", 1000]].forEach((b) => {
// L321: This line opens a loop over rival presets.
// It visits three fixed presets.
// It adds each one when missing.
// It closes with a paired end.
      if (!d.clans[b[0]]) d.clans[b[0]] = { tag: b[0], name: b[1], rating: b[2], members: 5, wins: 0, losses: 0 };
// L322: This line adds one rival group if missing.
// It uses short label long name score.
// It starts with five members.
// It starts with zero wins and losses.
    });
// L323: This line closes the preset loop.
// It ends the per preset work.
// It pairs with the loop open.
// It returns to the filler scope.
    return d;
// L324: This line gives back the filled store.
// It returns the same group object.
// It lets callers use fresh rivals.
// It ends the filler work.
  }
// L325: This line closes the filler helper.
// It ends this small helper.
// It pairs with the open above.
// It returns to the outer scope.
  function battle(foeTag) {
// L326: This line opens the fight starter.
// It takes one rival short label.
// It runs a timed mock fight.
// It closes with a paired end.
    const d = data(); const me = d.clans[d.mine], foe = d.clans[foeTag];
// L327: This line loads both fighting groups.
// It reads my group and rival group.
// It uses saved store values.
// It stays local to this helper.
    if (!me || !foe || battle._on) return;
// L328: This line guards bad or busy fights.
// It stops when a side is missing.
// It stops when a fight is running.
// It leaves at once in those cases.
    battle._on = true;
// L329: This line marks a fight as running.
// It blocks a second fight.
// It stays true till the end.
// It is cleared after round eight.
    const power = me.members * (0.8 + Math.random() * 0.4) + me.rating / 200;
// L330: This line rates my group strength.
// It mixes member count and score.
// It adds a small random swing.
// It stays local to this fight.
    const fpower = foe.members * (0.8 + Math.random() * 0.4) + foe.rating / 200;
// L331: This line rates rival group strength.
// It mixes member count and score.
// It adds a small random swing.
// It stays local to this fight.
    let myPow = 50, foPow = 50, n = 0;
// L332: This line sets live fight numbers.
// It starts both sides at fifty.
// It starts the round count at zero.
// It will move during the timer.
    setMsg("[" + d.mine + "] gegen [" + foeTag + "] — Kampf läuft!");
// L333: This line shows the fight start text.
// It names both fighting sides.
// It tells the reader it is live.
// It updates the hint text.
    const bt = setInterval(() => {
// L334: This line opens a round timer.
// It runs one round after another.
// It updates live numbers each tick.
// It closes with a paired end.
      n++;
// L335: This line counts one more round.
// It bumps the round number.
// It moves toward round eight.
// It keeps fight progress.
      myPow += (power > fpower ? 1 : -1) * (2 + Math.random() * 4);
// L336: This line moves my live number.
// It goes up when stronger.
// It goes down when weaker.
// It adds a random swing.
      foPow += (fpower >= power ? 1 : -1) * (2 + Math.random() * 4);
// L337: This line moves rival live number.
// It goes up when stronger.
// It goes down when weaker.
// It adds a random swing.
      setMsg("[" + d.mine + "] " + Math.max(0, Math.round(myPow)) + " gegen " +
// L338: This line shows the live score text.
// It starts with my live number.
// It keeps values at zero or more.
// It joins both sides in one line.
        Math.max(0, Math.round(foPow)) + " [" + foeTag + "] (Runde " + n + "/8)");
// L339: This line ends the live score text.
// It adds rival live number.
// It adds rival name and round.
// It updates the hint text.
      if (n >= 8) {
// L340: This line checks for fight end.
// It runs after eight rounds.
// It opens the result block.
// It skips when still early.
        clearInterval(bt); battle._on = false;
// L341: This line stops the round timer.
// It clears the running timer.
// It marks no fight running.
// It lets a new fight start.
        const dd = data(); const m2 = dd.clans[dd.mine], f2 = dd.clans[foeTag];
// L342: This line reloads both groups fresh.
// It reads my group and rival group.
// It uses latest saved values.
// It stays local to this result.
        if (!m2 || !f2) { setTick((v) => v + 1); return; }
// L343: This line guards missing groups.
// It stops when a side is gone.
// It still refreshes the view.
// It leaves the result early.
        if (power >= fpower) {
// L344: This line picks the win path.
// It compares both strength rates.
// It opens the win block.
// It skips the loss path here.
          m2.rating += 16; f2.rating = Math.max(0, f2.rating - 16); m2.wins++; f2.losses++;
// L345: This line moves score for a win.
// It adds sixteen to my score.
// It takes sixteen from rival score.
// It updates wins and losses.
          setMsg("SIEG gegen [" + foeTag + "]! +16 Rating.");
// L346: This line shows a win message.
// It names the beaten rival.
// It tells the score gain.
// It updates the hint text.
        } else {
// L347: This line opens the loss path.
// It runs when rival is stronger.
// It opens the loss block.
// It pairs with the win check.
          m2.rating = Math.max(0, m2.rating - 16); f2.rating += 16; m2.losses++; f2.wins++;
// L348: This line moves score for a loss.
// It takes sixteen from my score.
// It adds sixteen to rival score.
// It updates wins and losses.
          setMsg("NIEDERLAGE gegen [" + foeTag + "]. -16 Rating. Wirb Mitglieder und versuch es erneut.");
// L349: This line shows a loss message.
// It names the winning rival.
// It tells the score loss.
// It hints at adding members.
        }
// L350: This line closes the win loss split.
// It ends the two result paths.
// It pairs with the open check.
// It steps back to shared work.
        storeSet("cw", dd); setTick((v) => v + 1);
// L351: This line saves groups and refreshes view.
// It writes the changed store.
// It bumps the redraw counter.
// It ends the result work.
      }
// L352: This line closes the fight end check.
// It ends the round eight work.
// It pairs with the open check.
// It returns to the timer scope.
    }, 400);
// L353: This line sets the round pace.
// It ticks about twice per second.
// It keeps the fight watchable.
// It pairs with the timer open.
    onCleanup(() => { clearInterval(bt); battle._on = false; });
// L354: This line stops the timer on leave.
// It clears the running timer.
// It marks no fight running.
// It runs during clean up.
  }
// L355: This line closes the fight starter.
// It ends this helper.
// It pairs with the open above.
// It returns to the outer scope.
  const d = () => ensureBots(data());
// L356: This line gives filled group store.
// It reads saved store first.
// It adds rival groups if missing.
// It is used by the view below.
  return (
// L357: This line opens the shown markup.
// It returns the view items.
// It groups text form and list.
// It pairs with a close below.
    <div>
// L358: This line opens the outer box.
// It holds message form and list.
// It gives structure to the view.
// It pairs with a close below.
      <p class="meta">{msg()}</p>
// L359: This line shows the hint text line.
// It prints the current message.
// It uses a small text style.
// It sits at the top of the box.
      {(() => {
// L360: This line opens a live view block.
// It redraws when counter bumps.
// It builds form and list inside.
// It closes with a paired end.
        tick();
// L361: This line tracks the redraw counter.
// It makes the block refresh.
// It has no shown output.
// It keeps the list fresh.
        const dd = d();
// L362: This line reads the filled store.
// It gets groups and mine.
// It stays local to this block.
// It feeds the list below.
        return (
// L363: This line opens the inner markup.
// It returns form and list.
// It groups both parts.
// It pairs with a close below.
          <>
// L364: This line opens a light group.
// It holds form and score list.
// It adds no extra box.
// It pairs with a close below.
            <div class="tool-form">
// L365: This line opens the form box.
// It holds inputs and buttons.
// It uses a form style group.
// It pairs with a close below.
              {!dd.mine || !dd.clans[dd.mine] ? (
// L366: This line checks for a missing own group.
// It picks make form or play form.
// It opens the choice block.
// It shows make form when missing.
                <>
// L367: This line opens a light group.
// It holds make form items.
// It adds no extra box.
// It pairs with a close below.
                  <input placeholder="Clan-Tag (max 4)" value={tagInput()} onInput={(e) => setTagInput(e.target.value)} />
// L368: This line shows the short label field.
// It takes up to four marks.
// It links to the short label state.
// It updates on each input.
                  <input placeholder="Clan-Name" value={nameInput()} onInput={(e) => setNameInput(e.target.value)} />
// L369: This line shows the long name field.
// It takes the full group name.
// It links to the long name state.
// It updates on each input.
                  <button onClick={() => {
// L370: This line opens the make button.
// It starts the click action.
// It reads both typed values.
// It closes with a paired end.
                    const tag = (tagInput() || "").trim().toUpperCase().slice(0, 4);
// L371: This line cleans the typed short label.
// It trims space and makes upper case.
// It keeps at most four marks.
// It stores it for checks below.
                    if (!tag) { setMsg("Gib einen Tag ein."); return; }
// L372: This line stops empty short labels.
// It shows a hint when empty.
// It leaves at once in that case.
// It keeps bad groups out.
                    const cur = data();
// L373: This line reads the saved store.
// It gets groups and mine.
// It will add the new group.
// It stays local to this click.
                    if (cur.clans[tag]) { setMsg("Tag vergeben."); return; }
// L374: This line stops taken short labels.
// It shows a hint when taken.
// It leaves at once in that case.
// It keeps labels unique.
                    cur.clans[tag] = { tag, name: nameInput().trim() || tag, rating: 1000, members: 1, wins: 0, losses: 0 };
// L375: This line adds the new own group.
// It uses typed label and name.
// It starts with base score.
// It starts with one member.
                    cur.mine = tag; storeSet("cw", cur); setTick((v) => v + 1);
// L376: This line saves mine and refreshes.
// It marks the new group as mine.
// It writes the changed store.
// It bumps the redraw counter.
                  }}>Clan gründen</button>
// L377: This line closes the make button.
// It ends the click action.
// It shows the button label.
// It pairs with the button open.
                </>
// L378: This line closes the make form group.
// It ends the make form items.
// It pairs with the open above.
// It steps back to the choice.
              ) : (
// L379: This line opens the play form path.
// It runs when own group exists.
// It shows member and fight buttons.
// It pairs with the make path.
                <>
// L380: This line opens a light group.
// It holds play form items.
// It adds no extra box.
// It pairs with a close below.
                  <button onClick={() => { const cur = data(); cur.clans[cur.mine].members++; storeSet("cw", cur); setTick((v) => v + 1); }}>Mitglied werben</button>
// L381: This line shows the add member button.
// It adds one member on click.
// It saves the changed store.
// It refreshes the view after.
                  <For each={Object.keys(dd.clans).filter((t) => t !== dd.mine)}>{(t) => (
// L382: This line opens a loop over rivals.
// It skips the own group.
// It makes one button per rival.
// It closes with a paired end.
                    <button onClick={() => battle(t)}>{dd.clans[t].tag} herausfordern ({dd.clans[t].rating})</button>
// L383: This line shows one fight button.
// It names one rival group.
// It shows that rival score.
// It starts a fight on click.
                  )}</For>
// L384: This line closes the rival loop.
// It ends the per rival work.
// It pairs with the loop open.
// It returns to the form scope.
                </>
// L385: This line closes the play form group.
// It ends the play form items.
// It pairs with the open above.
// It steps back to the choice.
              )}
// L386: This line closes the make or play choice.
// It ends the two form paths.
// It pairs with the open check.
// It steps back to the form box.
            </div>
// L387: This line closes the form box.
// It ends inputs and buttons.
// It pairs with the open above.
// It steps to the list part.
            <div>
// L388: This line opens the score list box.
// It holds the ranked groups.
// It gives structure to the list.
// It pairs with a close below.
              <h3>Bestenliste (Rating)</h3>
// L389: This line shows the list title.
// It names the score board.
// It sits above the rows.
// It uses a head style.
              <For each={Object.keys(dd.clans).map((t) => dd.clans[t]).sort((a, b) => b.rating - a.rating)}>
// L390: This line opens a loop over all groups.
// It turns the map into a list.
// It sorts by score high to low.
// It closes with a paired end.
                {(c, i) => <p class="meta">{i() + 1}. [{c.tag}] {c.name} — {c.rating} ({c.wins}S/{c.losses}N, {c.members} Mitgl.)</p>}
// L391: This line shows one ranked row.
// It prints place label name score.
// It prints wins losses members.
// It uses a small text style.
              </For>
// L392: This line closes the group loop.
// It ends the per group row.
// It pairs with the loop open.
// It returns to the list scope.
            </div>
// L393: This line closes the score list box.
// It ends the ranked rows.
// It pairs with the open above.
// It steps back one level.
          </>
// L394: This line closes the light group.
// It ends form and list.
// It pairs with the open above.
// It steps back one level.
        );
// L395: This line ends the inner markup.
// It closes the return value.
// It follows normal view rules.
// It leads back to the block.
      })()}
// L396: This line runs the live view block.
// It calls the block at once.
// It shows form and list.
// It pairs with the block open.
    </div>
// L397: This line closes the outer box.
// It ends the view items.
// It pairs with the open above.
// It steps back one level.
  );
// L398: This line ends the shown markup.
// It closes the return value.
// It follows normal view rules.
// It leads into the close of the block.
}
// L399: This line closes the whole block.
// It ends this group screen.
// It pairs with the top open.
// It leaves a clean end.
