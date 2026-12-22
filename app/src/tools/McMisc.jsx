// L001: Top note that opens the file with context.
// It tells where this code came from before.
// It lists the six small parts held inside.
// An intern can read it and know the scope.
/* Fortune / Apocalypse / Hearth / Realms / Chall / Streuland — ported from archive/app-static/mc-misc.js. */
// L002: Brings in helpers for live view values.
// It gives tools to hold small state.
// It also gives a cleanup hook on exit.
// It gives a loop helper for lists.
import { createSignal, onCleanup, For } from "solid-js";
// L003: Brings in helpers for saved data.
// It gives a load helper and a save helper.
// Those helpers read and write small slots.
// The file path points one level up.
import { storeGet, storeSet } from "../store.js";
// L004: Blank line that adds air to read.
// It sits after the two bring in lines.
// It splits header from the drop list.
// It holds no code and runs nothing.

// L005: Holds the list of drop names.
// It keeps eight plain text names.
// The list stays fixed while running.
// Later code picks from it at random.
const FORTUNE_LOOT = ["Diamant", "Goldapfel", "Enderperle", "Eisenblock", "Bogen", "Verzauberungsbuch", "Netherit", "Smaragd"];
// L006: Starts the first small view block.
// It opens a plain view with no input.
// Later lines hold its state and markup.
// It ends much later with a close.
export function ViewFortune() {
// L007: Holds the wait time as text.
// It starts with five as plain text.
// The user can change it in a box.
// Timer math reads this value later.
  const [interval, setInterval] = createSignal("5");
// L008: Holds the short status message.
// It starts with an active note.
// The note uses foreign words in code.
// Docs here stay in plain words only.
  const [msg, setMsg] = createSignal("Säule aktiv. Warte auf Drops…");
// L009: Holds the long text log.
// It starts empty with no text.
// Each drop adds one more line.
// The view shows it at the bottom.
  const [log, setLog] = createSignal("");
// L010: Holds timer handle and drop count.
// Both start in a clear base state.
// Timer stays empty till start press.
// Count starts at zero drops.
  let timer = null, n = 0;
// L011: Clears the timer on view exit.
// It stops background work at close.
// This avoids a runaway tick.
// It runs once when view goes away.
  onCleanup(() => clearInterval(timer));
// L012: Opens the markup return block.
// It groups all shown boxes below.
// All view lines sit inside this.
// It closes near the end of view.
  return (
// L013: Opens the outer form box.
// It groups inputs and buttons inside.
// It uses a plain form style.
// It closes after the log line.
    <div class="tool-form">
// L014: Shows a small label for wait time.
// It tells what the number box means.
// The text in code is short and plain.
// It sits just above the number box.
      <p class="meta">Drop-Intervall (s):</p>
// L015: Number box for wait seconds.
// It shows the live wait value.
// Typing here updates the saved wait.
// It sends typed text to state.
      <input type="number" value={interval()} onInput={(e) => setInterval(e.target.value)} />
// L016: Starts the start button press block.
// A press runs the lines below.
// It opens a small inline action.
// It pairs with a label line later.
      <button onClick={() => {
// L017: Stops old timer and resets count.
// It clears past ticks before start.
// It sets drop count back to zero.
// This gives a clean fresh start.
        clearInterval(timer); n = 0;
// L018: Starts a repeat timer tick.
// It runs a small step each round.
// Each round may add one drop line.
// Rate comes from the number box.
        timer = setInterval(() => {
// L019: Adds one to the drop count.
// It marks a new round has run.
// The count feeds the log text.
// It grows by one each tick.
          n++;
// L020: Picks one to three items this round.
// It uses a plain random pick.
// The base is one plus zero to two.
// Result sets how many names to add.
          const count = 1 + Math.floor(Math.random() * 3);
// L021: Makes an empty list for names.
// It holds this round picks only.
// It fills in the next line loop.
// It resets each tick by being new.
          const items = [];
// L022: Fills the round list with picks.
// It loops as many times as needed.
// Each loop adds one name from stock.
// Stock is the fixed drop name list.
          for (let i = 0; i < count; i++) items.push(FORTUNE_LOOT[Math.floor(Math.random() * FORTUNE_LOOT.length)]);
// L023: Adds one line to the long log.
// It keeps old text and adds new.
// It shows count and names in line.
// New line split keeps log tidy.
          setLog((l) => l + "Drop #" + n + ": " + items.join(", ") + "\n");
// L024: Tries a small sound with care.
// It does nothing loud if missing.
// A quiet fallback keeps it safe.
// Note in code says no file sent.
          try { new Audio(); } catch { /* no asset shipped */ }
// L025: Updates the short status line.
// It shows the latest drop count.
// Text in code uses foreign words.
// Docs here keep it plain and short.
          setMsg("Drop #" + n + " gefallen!");
// L026: Sets tick speed from wait box.
// It reads text and makes seconds.
// Fallback is five if text is bad.
// Times one thousand for millis.
        }, (parseInt(interval(), 10) || 5) * 1000);
// L027: Closes press block and labels start.
// Label in code uses foreign words.
// Press starts the repeat ticks.
// It sits as first button in form.
      }}>Säule starten</button>
// L028: Stop button that halts the ticks.
// A press clears the repeat timer.
// It also sets a stopped message.
// Label in code is short and plain.
      <button onClick={() => { clearInterval(timer); setMsg("Säule gestoppt."); }}>Stopp</button>
// L029: Shows the live status message.
// It reads the short message value.
// It updates on each tick or stop.
// Small text style keeps it light.
      <p class="meta">{msg()}</p>
// L030: Shows the long drop log.
// It keeps line splits as typed.
// It reads the long text value.
// Plain result style keeps it clear.
      <pre class="result">{log()}</pre>
// L031: Closes the outer form box.
// It ends the group opened above.
// All inputs sit inside till here.
// Next lines close the view block.
    </div>
// L032: Closes the markup return group.
// It ends the view output section.
// One short line with close marks.
// Next line closes the view block.
  );
// L033: Closes the first small view block.
// It ends the whole view section.
// All state and markup sit above.
// Next is air before next group.
}
// L034: Blank line that adds air to read.
// It sits after the first view close.
// It splits first view from next list.
// It holds no code and runs nothing.

// L035: Holds the list of harm event names.
// It keeps many plain text names.
// The list stays fixed while running.
// Later code picks from it at random.
const DISASTERS = ["Säureregen", "Asteroidenregen", "Blizzard", "Erdbeben", "Flut", "Heuschrecken", "Meteor", "Seuche", "Strahlung", "Sandsturm", "Erdloch", "Gewitter", "Tornado", "Vulkan", "Waldbrand"];
// L036: Starts the second small view block.
// It opens a plain view with no input.
// Later lines hold its state and markup.
// It ends much later with a close.
export function ViewApocalypse() {
// L037: Holds health points as number.
// It starts at one hundred full.
// Low numbers mean near the end.
// Full means ready to face harm.
  const [hp, setHp] = createSignal(100);
// L038: Holds the live harm event or none.
// It starts empty with no event.
// Later it holds name and ticks.
// Empty means calm time right now.
  const [active, setActive] = createSignal(null);
// L039: Holds if the run has ended.
// It starts false meaning alive.
// True means the run is done.
// Buttons read this to allow moves.
  const [over, setOver] = createSignal(false);
// L040: Holds count of lived through events.
// It starts at zero lived through.
// It grows by one per calm turn.
// View shows it next to health.
  const [survived, setSurvived] = createSignal(0);
// L041: Holds the short status message.
// It starts with a ready note.
// Note in code uses foreign words.
// Docs here keep it plain and short.
  const [msg, setMsg] = createSignal("Apokalypse bereit. Starte und suche bei Katastrophen Schutz!");
// L042: Holds timer handle at start.
// It starts empty with no tick.
// Later start sets a repeat tick.
// Stop clears it back to empty.
  let timer = null;
// L043: Clears the timer on view exit.
// It stops background work at close.
// This avoids a runaway tick.
// It runs once when view goes away.
  onCleanup(() => clearInterval(timer));
// L044: Opens the markup return block.
// It groups all shown boxes below.
// All view lines sit inside this.
// It closes near the end of view.
  return (
// L045: Opens the outer form box.
// It groups text and buttons inside.
// It uses a plain form style.
// It closes after the start button.
    <div class="tool-form">
// L046: Shows health and lived count line.
// It reads two live values in one line.
// Text in code mixes plain marks.
// It updates on each tick or heal.
      <p class="meta">HP: {hp()} · Überlebt: {survived()}</p>
// L047: Shows the live status message.
// It reads the short message value.
// It updates on each tick or move.
// Small text style keeps it light.
      <p class="meta">{msg()}</p>
// L048: Starts the seek cover button block.
// A press runs the lines below.
// It opens a small inline action.
// It pairs with a label line later.
      <button onClick={() => {
// L049: Guards the cover move for valid time.
// It exits if no live event now.
// It also exits if run has ended.
// This keeps heal safe and fair.
        if (!active() || over()) return;
// L050: Adds fifteen to health with cap.
// It never goes past one hundred.
// Small heal helps live longer.
// It reads old health to make new.
        setHp((h) => Math.min(100, h + 15));
// L051: Marks the live event as covered.
// It keeps old event facts the same.
// It flips cover flag to true now.
// Next harm tick will hurt less.
        setActive({ ...active(), sheltered: true });
// L052: Updates status to in cover note.
// Text in code uses foreign words.
// It names the live event in line.
// Docs here keep it plain and short.
        setMsg("Du suchst Schutz vor " + active().name + "!");
// L053: Closes press block and labels cover.
// Label in code uses foreign words.
// Press seeks cover from live event.
// It sits as first button in form.
      }}>Schutz suchen</button>
// L054: Starts the start button press block.
// A press runs the reset and timer.
// It opens a small inline action.
// It pairs with a label line later.
      <button onClick={() => {
// L055: Stops old timer before fresh start.
// It clears past ticks if any ran.
// This gives a clean fresh start.
// Next lines reset state to base.
        clearInterval(timer);
// L056: Resets all run values to base.
// Health goes back to full count.
// Lived count goes back to zero.
// End flag and event clear to none.
        setHp(100); setSurvived(0); setOver(false); setActive(null);
// L057: Starts a repeat timer tick.
// It runs a small step each round.
// Each round moves the run ahead.
// Rate is fixed at just over one sec.
        timer = setInterval(() => {
// L058: Stops ticks once the run ends.
// It clears the repeat timer now.
// It exits the step with no change.
// This keeps end state still.
          if (over()) { clearInterval(timer); return; }
// L059: Reads the live event for this tick.
// It stores it in a short local.
// Later lines test and use this.
// Empty means calm time right now.
          const act = active();
// L060: Opens the calm time branch.
// It runs only when no live event.
// It will make a new event next.
// It closes after a few lines.
          if (!act) {
// L061: Makes a new harm event to face.
// It picks one name from the stock.
// It sets life to three ticks long.
// It starts with cover flag as false.
            const next = { name: DISASTERS[Math.floor(Math.random() * DISASTERS.length)], ticks: 3, sheltered: false };
// L062: Stores the new event as live.
// It puts the fresh facts in state.
// View will show harm name soon.
// Next ticks will act on this.
            setActive(next);
// L063: Warns to seek cover right now.
// Text in code uses foreign words.
// It shows the new event name.
// Docs here keep it plain and short.
            setMsg(next.name + "! Such Schutz!");
// L064: Ends this tick step with no more.
// It skips harm math this round.
// New event shows first harm later.
// Next tick will resume the flow.
            return;
// L065: Closes the calm time branch.
// It ends the new event section.
// Later lines handle live events.
// Flow rejoins the main tick path.
          }
// L066: Picks harm points for this tick.
// Covered takes five points now.
// Open takes fifteen plus zero to nine.
// Random keeps each round a bit new.
          const dmg = act.sheltered ? 5 : 15 + Math.floor(Math.random() * 10);
// L067: Takes harm off health with floor.
// It never drops past zero now.
// It reads old health to make new.
// Zero means the run may end soon.
          setHp((h) => Math.max(0, h - dmg));
// L068: Counts down event life by one.
// It reads life left from live event.
// Each tick drops the count lower.
// Zero means this event will end.
          let ticks = act.ticks - 1;
// L069: Reads lived count for this tick.
// It stores it in a short local.
// Later lines may grow this by one.
// It feeds end and best math next.
          let surv = survived();
// L070: Builds next event facts for store.
// It keeps name and harm life count.
// It clears cover flag for next tick.
// It may turn to none if done soon.
          let nextActive = { ...act, sheltered: false, ticks };
// L071: Opens the event done branch.
// It runs when life hits zero or less.
// It will count one more lived through.
// It closes after a few lines.
          if (ticks <= 0) {
// L072: Adds one to the lived count.
// It stores the new count in state.
// It marks this event as beaten.
// View shows the new total soon.
            surv++; setSurvived(surv);
// L073: Clears live event back to none.
// It means calm time till next tick.
// Next round may make a new event.
// It pairs with the lived count rise.
            nextActive = null;
// L074: Closes the event done branch.
// It ends the lived count section.
// Flow moves to store the next facts.
// Next line saves the live event.
          }
// L075: Stores next event facts as live.
// It may hold an event or none.
// Ticks and cover flag move ahead.
// View reads this on next render.
          setActive(nextActive);
// L076: Opens the run end test branch.
// It checks if health will hit zero.
// True means the run ends now.
// It closes after best save lines.
          if (hp() - dmg <= 0) {
// L077: Sets health zero and ends run.
// Zero shows no health left now.
// End flag stops more cover moves.
// Timer stop comes on next tick.
            setHp(0); setOver(true);
// L078: Loads best lived count from save.
// It keeps the larger of old or new.
// It writes the best back to save.
// View shows best in end message.
            const best = Math.max(storeGet("apoc-best", 0), surv); storeSet("apoc-best", best);
// L079: Shows end note with lived and best.
// Text in code uses foreign words.
// It joins counts into one line.
// Docs here keep it plain and short.
            setMsg("Du bist umgekommen. Überlebt: " + surv + " · Rekord: " + best);
// L080: Opens the still alive branch.
// It runs when health stays above zero.
// It will show harm or calm note.
// It closes after one message line.
          } else {
// L081: Shows harm or calm note for tick.
// It names live event when present.
// It shows harm points in the line.
// Calm note shows when event is none.
            setMsg(nextActive ? nextActive.name + " wütet! (-" + dmg + " HP)" : "Ruhig…");
// L082: Closes the still alive branch.
// It ends the tick message choice.
// Flow moves to close the timer.
// Next lines close press and view.
          }
// L083: Sets tick speed to twelve hundred.
// It means just over one sec per tick.
// This line ends the repeat timer call.
// Next line labels the start button.
        }, 1200);
// L084: Closes press block and labels start.
// Label in code uses foreign words.
// Press starts the harm event loop.
// It sits as second button in form.
      }}>Apokalypse starten</button>
// L085: Closes the outer form box.
// It ends the group opened above.
// All text and buttons sit inside.
// Next lines close the view block.
    </div>
// L086: Closes the markup return group.
// It ends the view output section.
// One short line with close marks.
// Next line closes the view block.
  );
// L087: Closes the second small view block.
// It ends the whole view section.
// All state and markup sit above.
// Next is air before next group.
}
// L088: Blank line that adds air to read.
// It sits after the second view close.
// It splits second view from next view.
// It holds no code and runs nothing.

// L089: Starts the third small view block.
// It opens a plain view with no input.
// Later lines hold its state and markup.
// It ends much later with a close.
export function ViewHearth() {
// L090: Loads daily bonus facts to state.
// It starts from saved data or base.
// Base has zero streak and no date.
// View reads this for streak and wins.
  const [d, setD] = createSignal(storeGet("hearth", { streak: 0, last: "", pvp: 0 }));
// L091: Makes today text as year month day.
// It reads the live date each call.
// Format is ten signs long in code.
// Later lines match this to saved date.
  const today = () => new Date().toISOString().slice(0, 10);
// L092: Makes prior day text the same way.
// It takes now minus one day in millis.
// Format matches today text above.
// Later lines test streak keep or reset.
  const yest = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
// L093: Tests if reward take is allowed.
// True means last date is not today.
// False means already taken today.
// Button reads this to allow press.
  const can = () => d().last !== today();
// L094: Opens the markup return block.
// It groups all shown boxes below.
// All view lines sit inside this.
// It closes near the end of view.
  return (
// L095: Opens a plain box for this view.
// It groups text and buttons inside.
// No fancy style is used here.
// It closes after the bonus line.
    <div>
// L096: Shows streak and fight wins line.
// It reads two live values in one line.
// Text in code mixes plain marks.
// It updates on each save or press.
      <p class="meta">Streak: {d().streak} Tage · PvP-Siege: {d().pvp}</p>
// L097: Starts reward button with guard.
// Button stays off if taken today.
// A press runs the lines below.
// It opens a small inline action.
      <button disabled={!can()} onClick={() => {
// L098: Loads saved facts fresh for press.
// It starts from saved data or base.
// Base has zero streak and no date.
// Next lines test date before change.
        const cur = storeGet("hearth", { streak: 0, last: "", pvp: 0 });
// L099: Guards double take on same day.
// It exits if saved date is today.
// This keeps one take per day.
// Later lines run only if allowed.
        if (cur.last === today()) return;
// L100: Builds next bonus facts to save.
// It keeps streak if last was prior day.
// Else it resets streak back to one.
// It stamps today as last take date.
        const next = { ...cur, streak: cur.last === yest() ? cur.streak + 1 : 1, last: today() };
// L101: Writes next facts to save and state.
// Save keeps it past reload in time.
// State shows it right now in view.
// Both hold the same fresh facts.
        storeSet("hearth", next); setD(next);
// L102: Closes press and labels reward line.
// Label picks taken or not taken text.
// Text in code uses foreign words.
// Press is off when already taken.
      }}>{can() ? "Tagesbelohnung abholen" : "Heute schon abgeholt"}</button>
// L103: Fight win button that adds one win.
// It loads saved facts fresh first.
// It grows win count by one then saves.
// Label in code uses foreign words.
      <button onClick={() => { const cur = { ...storeGet("hearth", { streak: 0, last: "", pvp: 0 }) }; cur.pvp++; storeSet("hearth", cur); setD(cur); }}>PvP-Sieg eintragen</button>
// L104: Shows bonus coins math in a line.
// It mixes streak and wins for total.
// Small cap keeps streak part fair.
// Text in code uses foreign words.
      <p class="meta">Bonus: +{10 + Math.min(d().streak, 7) * 5 + d().pvp * 2} Münzen (Streak + PvP).</p>
// L105: Closes the plain box for this view.
// It ends the group opened above.
// All text and buttons sit inside.
// Next lines close the view block.
    </div>
// L106: Closes the markup return group.
// It ends the view output section.
// One short line with close marks.
// Next line closes the view block.
  );
// L107: Closes the third small view block.
// It ends the whole view section.
// All state and markup sit above.
// Next is air before next group.
}
// L108: Blank line that adds air to read.
// It sits after the third view close.
// It splits third view from next list.
// It holds no code and runs nothing.

// L109: Holds the list of medal names.
// It keeps four plain text names.
// The list stays fixed while running.
// Later code loops it to show buttons.
const ACH = ["Erster Beitritt", "10 Kills", "5 Tode überlebt", "Reisender (3 Welten)"];
// L110: Starts the fourth small view block.
// It opens a plain view with no input.
// Later lines hold its state and markup.
// It ends much later with a close.
export function ViewRealms() {
// L111: Loads progress facts to state.
// It starts from saved data or base.
// Base has zeros and one world.
// View reads this for level and totals.
  const [s, setS] = createSignal(storeGet("realms", { kills: 0, deaths: 0, worlds: 1, ach: [] }));
// L112: Makes level from kill count.
// One plus kills split by five.
// More kills means higher level.
// View shows this next to totals.
  const lvl = () => 1 + Math.floor(s().kills / 5);
// L113: Opens the markup return block.
// It groups all shown boxes below.
// All view lines sit inside this.
// It closes near the end of view.
  return (
// L114: Opens the outer form box.
// It groups text and buttons inside.
// It uses a plain form style.
// It closes after the reset button.
    <div class="tool-form">
// L115: Shows level and totals in one line.
// It reads live values for each part.
// Text in code mixes plain marks.
// It updates on each save or press.
      <p class="meta">Level {lvl()} · Kills {s().kills} · Deaths {s().deaths} · Welten {s().worlds}</p>
// L116: Starts loop over medal name list.
// Each name gets its own button.
// It opens a small inline action.
// It closes after button lines below.
      <For each={ACH}>{(a) => {
// L117: Tests if this medal is owned.
// True means list holds this name.
// False means not yet earned now.
// Button label reads this to show mark.
        const got = () => s().ach.includes(a);
// L118: Opens the medal button return.
// It groups button markup below.
// One button per medal name here.
// It closes after button lines.
        return (
// L119: Starts medal button press block.
// A press runs the lines below.
// It opens a small inline action.
// It pairs with a label line later.
          <button onClick={() => {
// L120: Loads saved facts fresh for press.
// It starts from saved data or base.
// Base has zeros and one world.
// Next lines bump counts by medal.
            const cur = { ...storeGet("realms", { kills: 0, deaths: 0, worlds: 1, ach: [] }) };
// L121: Adds ten kills for kill medal.
// It runs only on that medal name.
// Other medals skip this line.
// Count feeds level math later.
            if (a === "10 Kills") cur.kills += 10;
// L122: Adds five deaths for death medal.
// It runs only on that medal name.
// Other medals skip this line.
// Text in code uses foreign words.
            else if (a === "5 Tode überlebt") cur.deaths += 5;
// L123: Sets worlds to three for trip medal.
// It runs only on that medal name.
// Other medals skip this line.
// Text in code uses foreign words.
            else if (a.startsWith("Reisender")) cur.worlds = 3;
// L124: Adds medal name if not owned.
// It keeps old owned names too.
// This stops double medal entries.
// Saved list stays clean and short.
            if (!cur.ach.includes(a)) cur.ach = [...cur.ach, a];
// L125: Writes fresh facts to save and state.
// Save keeps it past reload in time.
// State shows it right now in view.
// Both hold the same fresh facts.
            storeSet("realms", cur); setS(cur);
// L126: Closes press and labels medal line.
// Owned shows a check mark in code.
// Missing shows a plus mark in code.
// Name in code follows the marks.
          }}>{got() ? "✓ " : "+ "}{a}</button>
// L127: Closes the medal button return.
// It ends the button markup group.
// One short line with close marks.
// Next lines close the loop block.
        );
// L128: Closes the medal list loop block.
// It ends the per name button group.
// Flow moves to reset button next.
// Loop covers all four medal names.
      }}</For>
// L129: Reset button that clears progress.
// A press makes fresh base facts.
// It writes base to save and state.
// Label in code is short and plain.
      <button onClick={() => { const next = { kills: 0, deaths: 0, worlds: 1, ach: [] }; storeSet("realms", next); setS(next); }}>Reset</button>
// L130: Closes the outer form box.
// It ends the group opened above.
// All text and buttons sit inside.
// Next lines close the view block.
    </div>
// L131: Closes the markup return group.
// It ends the view output section.
// One short line with close marks.
// Next line closes the view block.
  );
// L132: Closes the fourth small view block.
// It ends the whole view section.
// All state and markup sit above.
// Next is air before next group.
}
// L133: Blank line that adds air to read.
// It sits after the fourth view close.
// It splits fourth view from next list.
// It holds no code and runs nothing.

// L134: Holds the list of trial names.
// It keeps five plain text names.
// The list stays fixed while running.
// Later code loops it to show buttons.
const CHALLENGES = ["Kein Springen", "Kein Schaden", "Nur Holzwerkzeuge", "Speedrun 60s", "Kein Sprint"];
// L135: Starts the fifth small view block.
// It opens a plain view with no input.
// Later lines hold its state and markup.
// It ends much later with a close.
export function ViewChall() {
// L136: Holds the short status message.
// It starts with a pick note in code.
// Note in code uses foreign words.
// Docs here keep it plain and short.
  const [msg, setMsg] = createSignal("Wähle eine Challenge und halte durch!");
// L137: Holds the long text log.
// It starts empty with no text.
// Each win adds one more line.
// The view shows it at the bottom.
  const [log, setLog] = createSignal("");
// L138: Holds count of finished trials.
// It starts at zero finished now.
// It grows by one per full run.
// View shows it inside status line.
  const [done, setDone] = createSignal(0);
// L139: Holds timer handle at start.
// It starts empty with no tick.
// Later start sets a repeat tick.
// Stop clears it back to empty.
  let timer = null;
// L140: Clears the timer on view exit.
// It stops background work at close.
// This avoids a runaway tick.
// It runs once when view goes away.
  onCleanup(() => clearInterval(timer));
// L141: Opens the markup return block.
// It groups all shown boxes below.
// All view lines sit inside this.
// It closes near the end of view.
  return (
// L142: Opens the outer form box.
// It groups text and buttons inside.
// It uses a plain form style.
// It closes after the log line.
    <div class="tool-form">
// L143: Shows the live status message.
// It reads the short message value.
// It updates on each tick or win.
// Small text style keeps it light.
      <p class="meta">{msg()}</p>
// L144: Starts loop over trial name list.
// Each name gets its own button.
// It opens a small inline action.
// It closes after button lines below.
      <For each={CHALLENGES}>{(c) => (
// L145: Starts trial button press block.
// A press runs the lines below.
// It opens a small inline action.
// It pairs with a label line later.
        <button onClick={() => {
// L146: Stops old timer before fresh start.
// It clears past ticks if any ran.
// This gives a clean fresh start.
// Next lines set base count time.
          clearInterval(timer);
// L147: Sets sixty secs and reads wins.
// Sixty is the full trial length.
// Wins base feeds end count math.
// Both live only for this press run.
          let t = 60, n = done();
// L148: Shows trial run note with time.
// Text in code uses foreign words.
// It names the picked trial in line.
// Docs here keep it plain and short.
          setMsg(c + " läuft: 60s durchhalten!");
// L149: Starts a repeat timer tick.
// It runs a small step each round.
// Each round drops time by one.
// Rate is fixed at one sec per tick.
          timer = setInterval(() => {
// L150: Takes one off time left.
// It marks one sec has passed.
// Sixty steps down toward zero.
// Zero means trial is beaten.
            t--;
// L151: Opens the trial done branch.
// It runs when time hits zero.
// It will count one more win.
// It closes after a few lines.
            if (t <= 0) {
// L152: Stops timer at trial end.
// It clears the repeat tick now.
// This ends the countdown loop.
// Next lines save the win log.
              clearInterval(timer);
// L153: Adds one to finished count.
// It stores the new count in state.
// It marks this trial as beaten.
// View shows the new total soon.
              n++; setDone(n);
// L154: Adds one win line to long log.
// It keeps old text and adds new.
// It shows trial name in the line.
// Text in code uses foreign words.
              setLog((l) => l + "GESCHAFFT: " + c + "\n");
// L155: Shows win note with win count.
// Text in code uses foreign words.
// It joins count into one line.
// Docs here keep it plain and short.
              setMsg("Challenge geschafft! (" + n + " heute)");
// L156: Shows time left note each tick.
// Text in code uses foreign words.
// It joins trial and time in line.
// Docs here keep it plain and short.
            } else setMsg(c + " läuft: noch " + t + "s");
// L157: Sets tick speed to one thousand.
// It means one sec per tick now.
// This line ends the repeat timer call.
// Next line labels the trial button.
          }, 1000);
// L158: Closes press block and labels run.
// Label in code uses foreign words.
// Press starts the sixty sec countdown.
// Each trial name has such button.
        }}>{c} starten</button>
// L159: Closes the trial list loop block.
// It ends the per name button group.
// Flow moves to log line next.
// Loop covers all five trial names.
      )}</For>
// L160: Shows the long win log.
// It keeps line splits as typed.
// It reads the long text value.
// Plain result style keeps it clear.
      <pre class="result">{log()}</pre>
// L161: Closes the outer form box.
// It ends the group opened above.
// All text and buttons sit inside.
// Next lines close the view block.
    </div>
// L162: Closes the markup return group.
// It ends the view output section.
// One short line with close marks.
// Next line closes the view block.
  );
// L163: Closes the fifth small view block.
// It ends the whole view section.
// All state and markup sit above.
// Next is air before next group.
}
// L164: Blank line that adds air to read.
// It sits after the fifth view close.
// It splits fifth view from last view.
// It holds no code and runs nothing.

// L165: Starts the sixth small view block.
// It opens a plain view with no input.
// Later lines hold its state and markup.
// It ends much later with a close.
export function ViewStreuland() {
// L166: Loads invite facts to state.
// It starts from saved data or base.
// Base has no codes and no users.
// View reads this for counts below.
  const [d, setD] = createSignal(storeGet("streuland", { codes: {}, users: [] }));
// L167: Holds typed invite text in state.
// It starts empty with no text.
// First input box writes here.
// Later press reads this to match.
  const [inp, setInp] = createSignal("");
// L168: Holds typed user name in state.
// It starts empty with no text.
// Second input box writes here.
// Later press reads this to add.
  const [name, setName] = createSignal("");
// L169: Holds the short status message.
// It starts empty with no text.
// Each press sets a new note here.
// View shows it near the bottom.
  const [msg, setMsg] = createSignal("");
// L170: Small save helper for this view.
// It takes fresh facts as input.
// It writes to state and to save.
// Later lines call it after change.
  function save(next) {
// L171: Writes fresh facts to save and state.
// Save keeps it past reload in time.
// State shows it right now in view.
// Both hold the same fresh facts.
    setD(next); storeSet("streuland", next);
// L172: Closes the small save helper.
// It ends the two line save group.
// All save work sits just above.
// Next lines open the markup block.
  }
// L173: Opens the markup return block.
// It groups all shown boxes below.
// All view lines sit inside this.
// It closes near the end of view.
  return (
// L174: Opens the outer form box.
// It groups text and buttons inside.
// It uses a plain form style.
// It closes after the last lines.
    <div class="tool-form">
// L175: Shows invite count in a head line.
// It reads live invite facts now.
// Count grows as codes are made.
// Text in code uses foreign words.
      <h3>Einladungen ({Object.keys(d().codes).length})</h3>
// L176: Starts make code button block.
// A press runs the lines below.
// It opens a small inline action.
// It pairs with a label line later.
      <button onClick={() => {
// L177: Loads saved facts fresh for press.
// It starts from saved data or base.
// Base has no codes and no users.
// Next lines add one new code.
        const cur = storeGet("streuland", { codes: {}, users: [] });
// L178: Makes empty text for new code.
// It starts with no signs inside.
// Loop below fills eight signs.
// Later line stores it in save.
        let code = "";
// L179: Fills new code with eight signs.
// It loops eight times in a row.
// Each loop adds one plain sign.
// Set in code holds letters and digits.
        for (let i = 0; i < 8; i++) code += "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)];
// L180: Stores new code in saved facts.
// It marks the code as not used.
// It stamps now as made time.
// Later press can mark it used.
        cur.codes[code] = { used: false, created: Date.now() };
// L181: Calls save helper with new facts.
// It writes state and save at once.
// View shows new count right away.
// Next line closes the press block.
        save(cur);
// L182: Closes press block and labels make.
// Label in code uses foreign words.
// Press makes one new invite code.
// It sits as first button in form.
      }}>Code erzeugen</button>
// L183: Box for typed invite code text.
// It shows live typed text now.
// Typing here updates saved invite text.
// Hint in code uses short plain words.
      <input placeholder="CODE eingeben" value={inp()} onInput={(e) => setInp(e.target.value)} />
// L184: Box for typed user name text.
// It shows live typed text now.
// Typing here updates saved name text.
// Hint in code uses foreign words.
      <input placeholder="Benutzername" value={name()} onInput={(e) => setName(e.target.value)} />
// L185: Starts join button press block.
// A press runs checks below in order.
// It opens a small inline action.
// It pairs with a label line later.
      <button onClick={() => {
// L186: Loads saved facts fresh for press.
// It starts from saved data or base.
// Base has no codes and no users.
// Next lines test code and name.
        const cur = storeGet("streuland", { codes: {}, users: [] });
// L187: Cleans typed code to upper form.
// It trims air and lifts case up.
// Empty stays empty with no crash.
// Match uses this clean form next.
        const c = (inp() || "").trim().toUpperCase();
// L188: Guards unknown code with a note.
// It exits if code is not found.
// Note in code uses foreign words.
// Later lines run only if known.
        if (!cur.codes[c]) { setMsg("Ungültiger Code."); return; }
// L189: Guards used code with a note.
// It exits if code shows used.
// Note in code uses foreign words.
// Later lines run only if fresh.
        if (cur.codes[c].used) { setMsg("Code bereits verwendet."); return; }
// L190: Guards empty name with a note.
// It exits if no name was typed.
// Note in code uses foreign words.
// Later lines run only if named.
        if (!name().trim()) { setMsg("Benutzernamen eingeben."); return; }
// L191: Marks the code as used now.
// It flips used flag to true.
// Same code cannot pass twice.
// Save call below keeps this change.
        cur.codes[c].used = true;
// L192: Adds trimmed name to user list.
// It keeps old users and adds new.
// Spread keeps prior entries safe.
// Save call below keeps this change.
        cur.users = [...cur.users, name().trim()];
// L193: Calls save helper with new facts.
// It writes state and save at once.
// View shows new user right away.
// Next line sets the ok message.
        save(cur);
// L194: Shows hello note with user name.
// Text in code uses foreign words.
// It joins name into one line.
// Docs here keep it plain and short.
        setMsg("Willkommen, " + name().trim() + "!");
// L195: Closes press block and labels join.
// Label in code uses foreign words.
// Press adds user if checks pass.
// It sits as last button in form.
      }}>Registrieren</button>
// L196: Shows the live status message.
// It reads the short message value.
// It updates on each press or fail.
// Small text style keeps it light.
      <p class="meta">{msg()}</p>
// L197: Shows user list or empty note.
// It reads live user facts now.
// Names join with comma in code.
// Empty shows a plain empty note.
      <p class="meta">{d().users.length ? "Registriert: " + d().users.join(", ") : "Noch niemand registriert."}</p>
// L198: Closes the outer form box.
// It ends the group opened above.
// All text and buttons sit inside.
// Next lines close the view block.
    </div>
// L199: Closes the markup return group.
// It ends the view output section.
// One short line with close marks.
// Next line closes the view block.
  );
// L200: Closes the sixth small view block.
// It ends the whole view section.
// All state and markup sit above.
// File ends right after this line.
}
