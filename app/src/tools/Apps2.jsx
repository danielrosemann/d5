// L001: this line is a top note about the old file source
// it tells that this file was moved from an old place
// it names the small tools kept in this file in short
// it sits at the very top before any code starts
/* Splitwise / Speedtest / Sorting / Todo / Notes / Dataopt — ported from archive/app-static/apps2.js. */
// L002: this line brings in small helpers for live values
// it also brings in helpers for lists and show hide
// it gets them from the main view helper source
// it runs before any tool code in this file
import { createSignal, onCleanup, For, Show } from "solid-js";
// L003: this line brings in helpers for saved data
// it brings a reader and a writer for stored state
// it also brings a small text safety helper
// it runs right after the view helpers above
import { storeGet, storeSet, esc } from "../store.js";
// L004: this blank line adds air after the bring in lines
// it splits the top bring in part from what comes next
// it makes the file calm to read and scan
// it holds no code and no text at all

// L005: this line is a plain gap note for the first tool
// it marks where the shared cost part starts
// it uses dashes to stand out when scanning
// it helps a tired reader find the next part fast
/* ---------- Splitwise ---------- */
// L006: this line starts the shared cost view block
// it makes the view open for use by other files
// it opens a block that holds all cost logic
// it is the entry point for the first tool
export function ViewSplitwise() {
// L007: this line makes a starter for empty saved state
// it returns lists for people groups costs and pays
// it is used when no saved data is found yet
// it keeps the start shape in one small place
  const fresh = () => ({ users: [], groups: [], expenses: [], payments: [] });
// L008: this line holds the main saved data in memory
// it reads old saved data or uses the fresh starter
// it gives a reader and a writer for later changes
// it is the core state for the cost part
  const [db, setDb] = createSignal(storeGet("splitwise", fresh()));
// L009: this line holds the typed name for a new person
// it starts as empty text before typing starts
// it gives a reader and a writer for the field
// it is cleared after a person is added
  const [uname, setUname] = createSignal("");
// L010: this line holds the typed name for a new group
// it starts as empty text before typing starts
// it gives a reader and a writer for the field
// it is cleared after a group is added
  const [gname, setGname] = createSignal("");
// L011: this line holds the typed note for a new cost
// it starts as empty text before typing starts
// it gives a reader and a writer for the field
// it is cleared after a cost is added
  const [desc, setDesc] = createSignal("");
// L012: this line holds the typed sum for a new cost
// it starts as empty text before typing starts
// it gives a reader and a writer for the field
// it is cleared after a cost is added
  const [amount, setAmount] = createSignal("");
// L013: this line holds the picked payer for a new cost
// it starts as empty text before any pick is made
// it gives a reader and a writer for the field
// it is used when saving the cost entry
  const [payer, setPayer] = createSignal("");
// L014: this line holds the picked sender for a pay back
// it starts as empty text before any pick is made
// it gives a reader and a writer for the field
// it is used when saving the pay back entry
  const [pFrom, setPFrom] = createSignal("");
// L015: this line holds the picked taker for a pay back
// it starts as empty text before any pick is made
// it gives a reader and a writer for the field
// it is used when saving the pay back entry
  const [pTo, setPTo] = createSignal("");
// L016: this line holds the typed sum for a pay back
// it starts as empty text before typing starts
// it gives a reader and a writer for the field
// it is cleared after a pay back is added
  const [pAmt, setPAmt] = createSignal("");
// L017: this line makes a small saver for the main data
// it puts new data in memory for fast redraw
// it also writes the same data to long term store
// it is called after each add or change
  const save = (d) => { setDb(d); storeSet("splitwise", d); };
// L018: this line starts a helper that finds a rest sum
// it takes one person sign as input for the math
// it opens a block with the math steps inside
// it is used to show who owes and who paid
  function balance(u) {
// L019: this line reads the fresh copy of saved data
// it puts the data in a short local name
// it is used by the math steps below
// it stays local to this helper only
    const d = db();
// L020: this line starts four small sums at zero
// it tracks paid owed got and gave in plain sums
// it gives a clear base before the loops run
// it stays local to this helper only
    let paid = 0, owed = 0, got = 0, gave = 0;
// L021: this line walks through each cost entry in turn
// it runs a small step for each entry found
// it opens a block for the per entry math
// it covers all costs before pay backs are read
    d.expenses.forEach((x) => {
// L022: this line skips costs not shared with this person
// it checks the member list for the person sign
// it leaves the step early when there is no match
// it keeps the sums clean from other groups
      if (x.members.indexOf(u) === -1) return;
// L023: this line adds to paid when this person paid
// it compares the payer sign with the given sign
// it grows the paid sum by the full cost sum
// it runs only for matching payer entries
      if (x.payer === u) paid += x.amount;
// L024: this line adds the fair share to owed sum
// it splits the cost sum by member count
// it grows owed even when this person did not pay
// it runs for each shared cost entry
      owed += x.amount / x.members.length;
// L025: this line ends the walk through cost entries
// it closes the small per entry block above
// it returns flow to the main helper body
// it sits right before the pay walk starts
    });
// L026: this line walks through each pay back entry
// it runs a small step for each pay found
// it opens a block for the per pay math
// it covers all pays after costs are done
    d.payments.forEach((p) => {
// L027: this line adds to gave when this person sent pay
// it compares the sender sign with the given sign
// it grows the gave sum by the pay sum
// it runs only for matching sender entries
      if (p.from === u) gave += p.amount;
// L028: this line adds to got when this person got pay
// it compares the taker sign with the given sign
// it grows the got sum by the pay sum
// it runs only for matching taker entries
      if (p.to === u) got += p.amount;
// L029: this line ends the walk through pay entries
// it closes the small per pay block above
// it returns flow to the main helper body
// it sits right before the final math line
    });
// L030: this line returns the final rest sum number
// it mixes paid owed gave and got in one math
// it gives plus for paid and got and minus for rest
// it ends the helper with a plain number
    return paid - owed - gave + got;
// L031: this line ends the rest sum helper block
// it closes the block opened for the math
// it returns flow to the main view body
// it sits right before the people reader line
  }
// L032: this line makes a short reader for people list
// it reads the people list from saved data
// it is used to fill drop downs below
// it keeps list reads in one small place
  const users = () => db().users;
// L033: this line starts the shown markup for this view
// it opens the return of visible parts
// it groups all forms and tables in one block
// it sits right before the outer box starts
  return (
// L034: this line opens the outer box for this view
// it groups the form part and the show part
// it is a plain box with no text of its own
// it closes near the end of this view
    <div>
// L035: this line opens the top form box for inputs
// it groups all add and pick fields in one place
// it uses a form style for calm layout
// it closes after the pay back button line
      <div class="tool-form">
// L036: this line shows a field for a new person name
// it links the field to the person name memory
// it shows a short hint text inside the field
// it sits first inside the form box
        <label>Neue Person <input value={uname()} onInput={(e) => setUname(e.target.value)} placeholder="Name" /></label>
// L037: this line shows a button to add a new person
// it reads the typed name and trims edge space
// it skips empty or twice added names safely
// it saves and then clears the name field
        <button type="button" onClick={() => { const n = uname().trim(); if (!n || db().users.includes(n)) return; const d = { ...db(), users: [...db().users, n] }; save(d); setUname(""); }}>Person hinzufügen</button>
// L038: this line shows a field for a new group name
// it links the field to the group name memory
// it shows a short hint text inside the field
// it sits after the add person button line
        <label>Neue Gruppe <input value={gname()} onInput={(e) => setGname(e.target.value)} placeholder="Gruppenname" /></label>
// L039: this line shows a button to add a new group
// it reads the typed group name and trims space
// it skips empty names and saves with all people
// it clears the group field after saving
        <button type="button" onClick={() => { const n = gname().trim(); if (!n) return; const d = { ...db(), groups: [...db().groups, { name: n, members: db().users.slice() }] }; save(d); setGname(""); }}>Gruppe anlegen (alle Personen)</button>
// L040: this line shows a field for a cost note
// it links the field to the cost note memory
// it shows a short hint text inside the field
// it sits after the group button line
        <label>Beschreibung <input value={desc()} onInput={(e) => setDesc(e.target.value)} placeholder="Beschreibung" /></label>
// L041: this line shows a number field for a cost sum
// it links the field to the cost sum memory
// it shows a short hint text inside the field
// it sits after the cost note field line
        <label>Betrag <input type="number" value={amount()} onInput={(e) => setAmount(e.target.value)} placeholder="Betrag" /></label>
// L042: this line opens a drop down for the payer pick
// it links the pick to the payer memory
// it shows who paid for the new cost entry
// it stays open for the option list lines
        <label>Bezahlt von <select value={payer()} onChange={(e) => setPayer(e.target.value)}>
// L043: this line lists each person as a drop option
// it walks the people list and shows each name
// it puts each name in its own option row
// it sits inside the payer drop down block
          <For each={users()}>{(u) => <option>{u}</option>}</For>
// L044: this line ends the payer drop down and label
// it closes the pick list opened above
// it closes the text label around the pick
// it sits right before the add cost button
        </select></label>
// L045: this line shows a button to add a new cost
// it reads note sum and payer and checks them
// it skips bad sums or missing payer safely
// it splits the cost evenly across all people
        <button type="button" onClick={() => { const a = parseFloat(amount()); if (!desc().trim() || !(a > 0) || !payer()) return; save({ ...db(), expenses: [...db().expenses, { desc: desc().trim(), amount: a, payer: payer(), members: db().users.slice(), date: Date.now() }] }); setDesc(""); setAmount(""); }}>Ausgabe hinzufügen (gleichmäßig geteilt)</button>
// L046: this line opens a drop down for the sender pick
// it links the pick to the sender memory
// it shows who sends the pay back sum
// it stays open for the option list lines
        <label>Zahlt <select value={pFrom()} onChange={(e) => setPFrom(e.target.value)}>
// L047: this line lists each person as a sender option
// it walks the people list and shows each name
// it puts each name in its own option row
// it sits inside the sender drop down block
          <For each={users()}>{(u) => <option>{u}</option>}</For>
// L048: this line ends the sender drop down and label
// it closes the pick list opened above
// it closes the text label around the pick
// it sits right before the taker label line
        </select></label>
// L049: this line opens a drop down for the taker pick
// it links the pick to the taker memory
// it shows who gets the pay back sum
// it stays open for the option list lines
        <label>Empfängt <select value={pTo()} onChange={(e) => setPTo(e.target.value)}>
// L050: this line lists each person as a taker option
// it walks the people list and shows each name
// it puts each name in its own option row
// it sits inside the taker drop down block
          <For each={users()}>{(u) => <option>{u}</option>}</For>
// L051: this line ends the taker drop down and label
// it closes the pick list opened above
// it closes the text label around the pick
// it sits right before the pay sum field
        </select></label>
// L052: this line shows a number field for a pay sum
// it links the field to the pay sum memory
// it shows a short hint text inside the field
// it sits after the taker drop down line
        <label>Betrag <input type="number" value={pAmt()} onInput={(e) => setPAmt(e.target.value)} placeholder="Betrag" /></label>
// L053: this line shows a button to add a pay back
// it reads sender taker and sum and checks them
// it skips same person or bad sums safely
// it saves the pay and clears the sum field
        <button type="button" onClick={() => { const a = parseFloat(pAmt()); if (!pFrom() || !pTo() || pFrom() === pTo() || !(a > 0)) return; save({ ...db(), payments: [...db().payments, { from: pFrom(), to: pTo(), amount: a, date: Date.now() }] }); setPAmt(""); }}>Ausgleichszahlung</button>
// L054: this line ends the top form box block
// it closes the box opened for inputs above
// it splits the form part from the show part
// it sits right before the show box starts
      </div>
// L055: this line opens the lower show box block
// it groups all lists and tables in one place
// it is a plain box with no text of its own
// it closes near the end of this view
      <div>
// L056: this line shows a head for people and groups
// it marks the start of the show lists part
// it uses a mid size head style for scanning
// it sits first inside the show box
        <h2>Personen &amp; Gruppen</h2>
// L057: this line shows all people and groups in one row
// it joins names with commas for calm reading
// it shows a dash when a list is still empty
// it sits right under the first head line
        <p class="meta">Personen: {db().users.join(", ") || "—"} · Gruppen: {db().groups.map((g) => g.name).join(", ") || "—"}</p>
// L058: this line shows a head for the rest sums
// it tells that paid minus share comes next
// it uses a mid size head style for scanning
// it sits above the rest sum table block
        <h2>Salden (gezahlt minus Anteil)</h2>
// L059: this line shows the rest table or a dummy table
// it checks if any person list is not empty
// it shows a dash table when no person exists
// it wraps the whole rest sum table block
        <Show when={db().users.length} fallback={<table><tr><td>—</td><td>—</td></tr></table>}>
// L060: this line opens the rest sum table block
// it groups head row and people rows in one grid
// it is a plain grid with no text of its own
// it closes after the people loop line
          <table>
// L061: this line shows the head row of the rest table
// it names the person side and the sum side
// it sits first inside the rest table block
// it helps read the rows that come next
            <tr><th>Person</th><th>Saldo</th></tr>
// L062: this line shows one row per person with rest sum
// it walks the people list in order
// it calls the rest helper for each person row
// it shows the sum with two digits after dot
            <For each={db().users}>{(u) => <tr><td>{u}</td><td>{balance(u).toFixed(2)}</td></tr>}</For>
// L063: this line ends the rest sum table block
// it closes the grid opened above
// it sits right before the end of the show block
// it returns flow to the outer show part
          </table>
// L064: this line ends the rest sum show block
// it closes the show or dummy logic above
// it returns flow to the main show box
// it sits right before the cost head line
        </Show>
// L065: this line shows a head for the cost list
// it marks where the cost table starts
// it uses a mid size head style for scanning
// it sits above the cost show block
        <h2>Ausgaben</h2>
// L066: this line shows the cost table or a dummy table
// it checks if any cost entry exists yet
// it shows a dash table when no cost exists
// it wraps the whole cost table block
        <Show when={db().expenses.length} fallback={<table><tr><td>—</td><td>—</td><td>—</td><td>—</td></tr></table>}>
// L067: this line opens the cost table block
// it groups head row and cost rows in one grid
// it is a plain grid with no text of its own
// it closes after the cost loop line
          <table>
// L068: this line shows the head row of the cost table
// it names what sum from and shared with sides
// it sits first inside the cost table block
// it helps read the rows that come next
            <tr><th>Was</th><th>Betrag</th><th>Von</th><th>Geteilt mit</th></tr>
// L069: this line shows one row per cost entry in turn
// it walks the cost list in saved order
// it shows note sum payer and member names
// it joins member names with commas for calm read
            <For each={db().expenses}>{(x) => <tr><td>{x.desc}</td><td>{x.amount.toFixed(2)}</td><td>{x.payer}</td><td>{x.members.join(", ")}</td></tr>}</For>
// L070: this line ends the cost table block
// it closes the grid opened above
// it sits right before the end of the show block
// it returns flow to the outer show part
          </table>
// L071: this line ends the cost show block
// it closes the show or dummy logic above
// it returns flow to the main show box
// it sits right before the pay head line
        </Show>
// L072: this line shows a head for the pay back list
// it marks where the pay table starts
// it uses a mid size head style for scanning
// it sits above the pay show block
        <h2>Ausgleichszahlungen</h2>
// L073: this line shows the pay table or a dummy table
// it checks if any pay entry exists yet
// it shows a dash table when no pay exists
// it wraps the whole pay table block
        <Show when={db().payments.length} fallback={<table><tr><td>—</td><td>—</td></tr></table>}>
// L074: this line opens the pay table block
// it groups head row and pay rows in one grid
// it is a plain grid with no text of its own
// it closes after the pay loop line
          <table>
// L075: this line shows the head row of the pay table
// it names the from to side and the sum side
// it sits first inside the pay table block
// it helps read the rows that come next
            <tr><th>Von → An</th><th>Betrag</th></tr>
// L076: this line shows one row per pay entry in turn
// it walks the pay list in saved order
// it shows sender taker and sum for each pay
// it shows the sum with two digits after dot
            <For each={db().payments}>{(p) => <tr><td>{p.from} → {p.to}</td><td>{p.amount.toFixed(2)}</td></tr>}</For>
// L077: this line ends the pay table block
// it closes the grid opened above
// it sits right before the end of the show block
// it returns flow to the outer show part
          </table>
// L078: this line ends the pay show block
// it closes the show or dummy logic above
// it returns flow to the main show box
// it sits right before the show box ends
        </Show>
// L079: this line ends the lower show box block
// it closes the box opened for lists above
// it sits right before the outer box ends
// it splits show part from the view end
      </div>
// L080: this line ends the outer box of this view
// it closes the box opened near the start
// it groups form and show parts as one view
// it sits right before the return end
    </div>
// L081: this line ends the return of visible parts
// it closes the markup block opened above
// it hands the built view back to the caller
// it sits right before the view block ends
  );
// L082: this line ends the shared cost view block
// it closes the block opened at the view start
// it frees the local names used inside the view
// it sits right before a blank gap line
}
// L083: this blank line adds air after the first view
// it splits the cost part from the next note
// it makes the file calm to read and scan
// it holds no code and no text at all

// L084: this line is a plain gap note for the next tool
// it marks where the pace check part starts
// it uses dashes to stand out when scanning
// it helps a tired reader find the next part fast
/* ---------- Speedtest ---------- */
// L085: this line starts the pace check view block
// it makes the view open for use by other files
// it opens a block that holds all pace logic
// it is the entry point for the second tool
export function ViewSpeedtest() {
// L086: this line holds the result text for the check
// it starts with a hint about ping and load pace
// it gives a reader and a writer for the text
// it is shown under the start button below
  const [out, setOut] = createSignal("Misst Ping und Download gegen diesen Server. Upload nur falls der Server POST annimmt.");
// L087: this line makes a cache buster for fetch calls
// it adds time and chance bits to a given path
// it forces fresh loads and skips stored copies
// it is used by ping load and send steps
  const bust = (u) => u + (u.includes("?") ? "&" : "?") + "t=" + Date.now() + Math.random();
// L088: this line starts the main check run helper
// it opens a block with ping load and send steps
// it is called when the start button is hit
// it resets the shown text at its start
  function run() {
// L089: this line shows a short busy note to the user
// it tells that the check is now running
// it clears old result text from the view
// it sits first inside the run helper
    setOut("Messe …");
// L090: this line starts an empty list for result rows
// it will hold one text row per check step
// it lives only for one run of the check
// it is shown as one joined text at the end
    const lines = [];
// L091: this line starts an empty list for ping times
// it will hold small time spans from ping steps
// it lives only for one run of the check
// it is used to find the best ping time
    const pings = [];
// L092: this line starts a helper for ping rounds
// it takes a round count as input for the loop
// it opens a block with fetch and time math
// it moves to load step after three rounds
    function ping(i) {
// L093: this line moves to load step after three pings
// it checks if the round count reached three
// it calls the load helper when done with ping
// it ends this ping round early on match
      if (i >= 3) return download();
// L094: this line saves the start time for one ping
// it reads a fine clock value right now
// it keeps the start in a short local name
// it is used to find the spent time later
      const t0 = performance.now();
// L095: this line asks for a small file to time ping
// it adds buster bits to skip stored copies
// it reads the file as plain text for timing
// it chains next steps on good or bad reply
      fetch(bust("./catalog.json"), { cache: "no-store" }).then((r) => r.text()).then(() => {
// L096: this line saves the spent time for one ping
// it takes now minus start as the span
// it adds the span to the ping time list
// it runs only when the fetch worked well
        pings.push(performance.now() - t0);
// L097: this line starts the next ping round in turn
// it grows the round count by one each time
// it keeps the ping loop moving forward
// it runs only when the fetch worked well
        ping(i + 1);
// L098: this line shows a note when ping fetch fails
// it adds a fail row to the result rows
// it shows the rows joined as one text block
// it ends this ping branch on error
      }).catch(() => { lines.push("Ping-Messung fehlgeschlagen."); setOut(lines.join("\n")); });
// L099: this line ends the ping helper block
// it closes the block opened for ping rounds
// it returns flow to the main run helper
// it sits right before the load helper starts
    }
// L100: this line starts a helper for the load check
// it opens a block with fetch and math steps
// it runs after the three ping rounds are done
// it moves to send step when load is done
    function download() {
// L101: this line starts a byte sum at zero
// it will grow as each load reply lands
// it stays local to the load helper only
// it is used for pace math at the end
      let total = 0;
// L102: this line saves start time and round count
// it sets five rounds for the load check
// it keeps both in short local names
// it is used for pace math at the end
      const t0 = performance.now(), rounds = 5;
// L103: this line starts a done count at zero
// it tracks how many load replies have landed
// it stays local to the load helper only
// it is used to spot the last reply
      let done = 0;
// L104: this line loops once per load round in turn
// it starts five fetch calls with no wait between
// it opens a block for the loop body
// it covers all load rounds for this run
      for (let i = 0; i < rounds; i++) {
// L105: this line asks for a small file to time load
// it adds buster bits to skip stored copies
// it reads the reply as raw bytes for count
// it chains next steps on good or bad reply
        fetch(bust("./catalog.json"), { cache: "no-store" }).then((r) => r.arrayBuffer()).then((b) => {
// L106: this line adds reply size to the byte sum
// it reads the size from the raw reply
// it grows the total with each landed reply
// it runs only when the fetch worked well
          total += b.byteLength;
// L107: this line checks if the last reply just landed
// it grows the done count and compares to rounds
// it opens a block for the final load math
// it runs only on the last landed reply
          if (++done === rounds) {
// L108: this line finds spent seconds for the load run
// it takes now minus start and splits by thousand
// it keeps the span in a short local name
// it is used for pace math right below
            const s = (performance.now() - t0) / 1000;
// L109: this line turns bytes and seconds to pace
// it makes bits from bytes and splits by time
// it keeps the pace in a short local name
// it is used for the load result row
            const mbps = total * 8 / s / 1e6;
// L110: this line adds a best ping row to results
// it picks the smallest saved ping time span
// it shows the span with no digits after dot
// it runs only on the last landed reply
            lines.push("Ping (min/3): " + Math.min(...pings).toFixed(0) + " ms");
// L111: this line adds a load pace row to results
// it shows size time and pace in one plain row
// it shows size with no digits and time with two
// it runs only on the last landed reply
            lines.push("Download (" + (total / 1024).toFixed(0) + " KB in " + s.toFixed(2) + " s): " + mbps.toFixed(2) + " Mbps");
// L112: this line moves to the send step next
// it calls the send helper after load math
// it runs only on the last landed reply
// it sits last inside the final load block
            upload();
// L113: this line ends the last reply block
// it closes the block for final load math
// it returns flow to the reply handler
// it sits right before the error branch
          }
// L114: this line shows a note when load fetch fails
// it adds a fail row to the result rows
// it shows the rows joined as one text block
// it ends this load branch on error
        }).catch(() => { lines.push("Download-Messung fehlgeschlagen."); setOut(lines.join("\n")); });
// L115: this line ends the loop through load rounds
// it closes the loop block opened above
// it returns flow to the load helper body
// it sits right before the load helper ends
      }
// L116: this line ends the load helper block
// it closes the block opened for load check
// it returns flow to the main run helper
// it sits right before the send helper starts
    }
// L117: this line starts a helper for the send check
// it opens a block with send and math steps
// it runs after the load check is done
// it tries a post and notes when refused
    function upload() {
// L118: this line makes a test blob of fixed size
// it uses two hundred times one thousand bytes
// it keeps the blob in a short local name
// it is used as the send body below
      const payload = new Uint8Array(200 * 1024);
// L119: this line fills the test blob with plain values
// it walks each slot and writes a small number
// it keeps values under a safe top bound
// it readies the blob for the send step
      for (let i = 0; i < payload.length; i++) payload[i] = i % 251;
// L120: this line saves the start time for send
// it reads a fine clock value right now
// it keeps the start in a short local name
// it is used to find the spent time later
      const t0 = performance.now();
// L121: this line tries to send the test blob by post
// it adds buster bits to skip stored copies
// it sends the blob as the post body
// it chains next steps on good or bad reply
      fetch(bust("./index.html"), { method: "POST", body: payload }).then((r) => {
// L122: this line checks if the send was refused
// it looks at the reply ok flag for truth
// it opens a block for the refused case
// it runs for each send reply in turn
        if (!r.ok) {
// L123: this line adds a refused send row to results
// it shows the reply code inside the note
// it tells that send pace cannot be found
// it runs only when the send was refused
          lines.push("Upload: vom Server abgewiesen (HTTP " + r.status + ") — nicht messbar.");
// L124: this line shows all result rows as one text
// it joins rows with line breaks for calm read
// it puts the text in the shown result box
// it runs for the refused send case
          setOut(lines.join("\n"));
// L125: this line ends the send helper on refuse
// it leaves early with no more math steps
// it keeps the refused note as final text
// it sits last inside the refused block
          return;
// L126: this line ends the refused send block
// it closes the block opened for refuse case
// it returns flow to the send reply handler
// it sits right before the good send math
        }
// L127: this line finds spent seconds for the send run
// it takes now minus start and splits by thousand
// it keeps the span in a short local name
// it is used for pace math right below
        const s = (performance.now() - t0) / 1000;
// L128: this line adds a send pace row to results
// it shows size time and pace in one plain row
// it shows time and pace with two digits
// it runs only when the send worked well
        lines.push("Upload (200 KB in " + s.toFixed(2) + " s): " + (200 * 8 / s / 1024).toFixed(2) + " Mbps");
// L129: this line shows all result rows as one text
// it joins rows with line breaks for calm read
// it puts the text in the shown result box
// it runs when the send worked well
        setOut(lines.join("\n"));
// L130: this line opens the send error branch
// it catches fetch faults from the send try
// it opens a block for the error note
// it sits after the good send steps
      }).catch(() => {
// L131: this line adds a no send row to results
// it tells that plain hosts take no post sends
// it tells that send pace cannot be found
// it runs only when the send fetch faults
        lines.push("Upload: vom Server abgewiesen (statisches Hosting nimmt kein POST an) — nicht messbar.");
// L132: this line shows all result rows as one text
// it joins rows with line breaks for calm read
// it puts the text in the shown result box
// it runs when the send fetch faults
        setOut(lines.join("\n"));
// L133: this line ends the send reply handler
// it closes the chain opened for send fetch
// it returns flow to the send helper body
// it sits right before the send helper ends
      });
// L134: this line ends the send helper block
// it closes the block opened for send check
// it returns flow to the main run helper
// it sits right before the first ping call
    }
// L135: this line starts the check with ping zero
// it calls the ping helper with first round
// it kicks off ping then load then send chain
// it sits last inside the run helper
    ping(0);
// L136: this line ends the main run helper block
// it closes the block opened for the run
// it returns flow to the main view body
// it sits right before the shown markup starts
  }
// L137: this line starts the shown markup for this view
// it opens the return of visible parts
// it groups the button and result in one block
// it sits right before the form box starts
  return (
// L138: this line opens the form box for this view
// it groups the start button and result text
// it uses a form style for calm layout
// it closes after the result text line
    <div class="tool-form">
// L139: this line shows a button to start the check
// it calls the run helper when hit
// it shows a short start text on its face
// it sits first inside the form box
      <button type="button" onClick={run}>Messung starten</button>
// L140: this line shows the result text of the check
// it reads the live result text memory
// it shows busy hint then rows when done
// it sits last inside the form box
      <div>{out()}</div>
// L141: this line ends the form box block
// it closes the box opened above
// it groups button and result as one view
// it sits right before the return end
    </div>
// L142: this line ends the return of visible parts
// it closes the markup block opened above
// it hands the built view back to the caller
// it sits right before the view block ends
  );
// L143: this line ends the pace check view block
// it closes the block opened at the view start
// it frees the local names used inside the view
// it sits right before a blank gap line
}
// L144: this blank line adds air after the pace view
// it splits the pace part from the next note
// it makes the file calm to read and scan
// it holds no code and no text at all

// L145: this line is a plain gap note for the next tool
// it marks where the file group plan part starts
// it uses dashes to stand out when scanning
// it helps a tired reader find the next part fast
/* ---------- Sortier-Planer ---------- */
// L146: this line starts a map from ending to folder
// it makes the map open for use below
// it opens a block that holds all map rows
// it sits right before the first map row
const SORTMAP = {
// L147: this line maps photo endings to the photo folder
// it covers five common photo ending types
// it sends each type to the same folder name
// it sits first inside the map block
  ".jpg": "Bilder", ".jpeg": "Bilder", ".png": "Bilder", ".gif": "Bilder", ".webp": "Bilder",
// L148: this line maps movie endings to the movie folder
// it covers four common movie ending types
// it sends each type to the same folder name
// it sits after the photo map row
  ".mp4": "Videos", ".mkv": "Videos", ".mov": "Videos", ".avi": "Videos",
// L149: this line maps sound endings to the sound folder
// it covers three common sound ending types
// it sends each type to the same folder name
// it sits after the movie map row
  ".mp3": "Musik", ".wav": "Musik", ".flac": "Musik",
// L150: this line maps pack endings to the pack folder
// it covers three common pack ending types
// it sends each type to the same folder name
// it sits after the sound map row
  ".zip": "Archive", ".rar": "Archive", ".7z": "Archive",
// L151: this line maps paper endings to paper folders
// it covers five common paper ending types
// it sends each type to its own folder name
// it sits after the pack map row
  ".pdf": "PDFs", ".docx": "Dokumente", ".xlsx": "Dokumente", ".pptx": "Dokumente", ".txt": "Textdateien",
// L152: this line maps code endings to the code folder
// it covers four common code ending types
// it sends each type to the same folder name
// it sits after the paper map row
  ".py": "Code", ".js": "Code", ".html": "Code", ".css": "Code",
// L153: this line maps app endings to the app folder
// it covers two common app ending types
// it sends each type to the same folder name
// it sits last inside the map block
  ".exe": "Programme", ".msi": "Programme",
// L154: this line ends the ending to folder map
// it closes the block opened for map rows
// it returns flow to the top file body
// it sits right before the next view starts
};
// L155: this line starts the file group view block
// it makes the view open for use by other files
// it opens a block that holds all group logic
// it is the entry point for the third tool
export function ViewSorting() {
// L156: this line holds the grouped names in memory
// it starts as an empty list before files come
// it gives a reader and a writer for later use
// it feeds the shown groups below
  const [groups, setGroups] = createSignal([]);
// L157: this line holds the made move texts in memory
// it starts as empty before files come
// it gives a reader and a writer for later use
// it feeds the load buttons below
  const [scripts, setScripts] = createSignal(null);
// L158: this line starts a helper for picked files
// it takes the picked file list as input
// it opens a block with group and text steps
// it runs when the file field changes
  function onFiles(fileList) {
// L159: this line starts two small maps for this run
// one map holds folder to names for show
// one map tracks used paths to avoid twice names
// both stay local to this helper only
    const g = {}, seen = {};
// L160: this line walks each picked file in turn
// it makes a true list from the picked files
// it runs a small step for each file found
// it opens a block for the per file steps
    Array.from(fileList).forEach((f) => {
// L161: this line finds the ending part of the name
// it looks for dot plus tail at the end
// it keeps the match or empty when none found
// it is used to pick the folder below
      const m = f.name.match(/(\.[^.]+)$/);
// L162: this line makes the ending lower case text
// it reads the first match part when present
// it falls back to empty text when none found
// it is used to look up the folder map
      const ext = m ? m[1].toLowerCase() : "";
// L163: this line picks the folder for this ending
// it reads the map with the lower ending
// it falls back to unknown folder when missing
// it keeps the pick in a short local name
      const folder = SORTMAP[ext] || "Unbekannt";
// L164: this line saves the file name and a count
// it keeps the start name for next steps
// it starts the count at one for twice names
// both stay local to this file step
      let name = f.name, i = 1;
// L165: this line splits base name and ending tail
// it takes the ending off for twice name math
// it keeps the tail or empty when none found
// both parts stay local to this file step
      const base = name.replace(/(\.[^.]+)$/, ""), suf = m ? m[1] : "";
// L166: this line makes twice names unique in folder
// it adds dash plus count while name is used
// it grows the count on each clash in turn
// it leaves a free name when the loop ends
      while (seen[folder + "/" + name]) { name = base + "_" + (i++) + suf; }
// L167: this line marks this path as now used
// it writes a small mark in the seen map
// it stops later files from reusing this name
// it sits before the group add step
      seen[folder + "/" + name] = 1;
// L168: this line adds the name to its folder group
// it makes the folder list when still missing
// it pushes the free name to the end
// it sits last inside the per file steps
      (g[folder] = g[folder] || []).push(name);
// L169: this line ends the walk through picked files
// it closes the per file block opened above
// it returns flow to the main helper body
// it sits right before the ordered names line
    });
// L170: this line reads folder names in neat order
// it takes the group map names as a list
// it orders the list for calm shown order
// it is used for show and move texts below
    const names = Object.keys(g).sort();
// L171: this line puts grouped names in memory
// it pairs each folder with its own name list
// it feeds the shown group blocks below
// it runs after the ordered names are known
    setGroups(names.map((k) => [k, g[k]]));
// L172: this line checks if any folder was found
// it opens a block for the move text steps
// it runs only when the list is not empty
// it skips move texts when no files came
    if (names.length) {
// L173: this line starts the first move text with a head
// it sets a base folder path for later move rows
// it notes the source of the plan in short
// it sits first inside the move text block
      let ps = '# Erzeugt von d5 Sortier-Planer (Quelle: utilities/sorting-script/sort.py)\n$basis = "E:\\Sortiert"\n';
// L174: this line starts the second move text with a head
// it sets a base folder path for later move rows
// it notes the source of the plan in short
// it sits after the first move text start
      let sh = '# Erzeugt von d5 Sortier-Planer (Quelle: utilities/sorting-script/sort.py)\nbasis="$HOME/Sortiert"\n';
// L175: this line walks each folder name in turn
// it runs a small step for each folder found
// it opens a block for folder move rows
// it covers all folders before show update
      names.forEach((k) => {
// L176: this line adds a make folder row to first text
// it makes sure the folder exists before moves
// it uses the folder name in the row
// it runs once per folder in turn
        ps += 'New-Item -ItemType Directory -Force -Path "$basis\\' + k + '" | Out-Null\n';
// L177: this line adds a make folder row to second text
// it makes sure the folder exists before moves
// it uses the folder name in the row
// it runs once per folder in turn
        sh += 'mkdir -p "$basis/' + k + '"\n';
// L178: this line walks each name in this folder
// it runs a small step for each file name
// it opens a block for per file move rows
// it covers all names in this folder
        g[k].forEach((n) => {
// L179: this line adds a move row to the first text
// it moves one file to its folder in safe way
// it escapes odd signs in the file name
// it runs once per file in this folder
          ps += 'Move-Item -LiteralPath "$basis\\' + escapePowerShell(n) + '" -Destination "$basis\\' + k + '\\' + escapePowerShell(n) + '" -ErrorAction SilentlyContinue\n';
// L180: this line adds a move row to the second text
// it moves one file to its folder in safe way
// it escapes odd signs in the file name
// it runs once per file in this folder
          sh += 'mv "$basis/' + escapeSh(n) + '" "$basis/' + k + '/" 2>/dev/null\n';
// L181: this line ends the walk through names in folder
// it closes the per file block opened above
// it returns flow to the folder step body
// it sits right before the folder block ends
        });
// L182: this line ends the walk through folder names
// it closes the per folder block opened above
// it returns flow to the move text block
// it sits right before the move text save step
      });
// L183: This line saves both script texts in state.
// It runs after the texts are built from files.
// It keeps the two script versions together.
// The view then shows download buttons for them.
      setScripts({ ps, sh });
// L184: This line clears saved scripts when none exist.
// It runs when the file list is empty.
// It sets the saved value back to none.
// The view then hides the download buttons.
    } else setScripts(null);
// L185: This line ends the small block above.
// It closes the branch that sets state.
// It keeps the code blocks tidy.
// The next block starts a new helper.
  }
// L186: This line starts a small download helper.
// It takes a name and some plain text.
// It is used for saving script files.
// The buttons below call this helper.
  function dl(name, text) {
// L187: This line makes a link object for download.
// It uses the built in page link maker.
// It holds the file content for a moment.
// The next lines set its address and press it.
    const a = document.createElement("a");
// L188: This line sets the link address from text.
// It turns plain text into a text block.
// It uses the built in text block maker.
// The link now points at the new content.
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
// L189: This line sets the file name and presses it.
// It starts the save step in the browser.
// It uses the name passed in above.
// The file then lands in downloads.
    a.download = name; a.click();
// L190: This line frees the link address later.
// It waits a short time then clears it.
// It avoids leaving unused data behind.
// The wait is five seconds long.
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
// L191: This line ends the download helper block.
// It closes the small helper above.
// It keeps the code blocks tidy.
// The next block starts another helper.
  }
// L192: This line starts a helper for shell text.
// It takes one text value as input.
// It fixes marks for one shell family.
// The sort script builder uses it.
  function escapePowerShell(s) {
// L193: This line fixes backticks and other marks.
// It doubles some marks for safe use.
// It keeps quoted text from breaking.
// The fixed text goes back to the caller.
    return String(s).replace(/`/g, "``").replace(/\$/g, "`$").replace(/"/g, '""');
// L194: This line ends the shell text helper.
// It closes the small helper above.
// It keeps the code blocks tidy.
// The next block starts another helper.
  }
// L195: This line starts a helper for other shell text.
// It takes one text value as input.
// It fixes marks for the second shell family.
// The sort script builder uses it.
  function escapeSh(s) {
// L196: This line fixes slashes and other marks.
// It adds guards before risky marks.
// It keeps quoted text from breaking.
// The fixed text goes back to the caller.
    return String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\$/g, "\\$").replace(/`/g, "\\`");
// L197: This line ends the second shell helper.
// It closes the small helper above.
// It keeps the code blocks tidy.
// The next block starts the shown form.
  }
// L198: This line starts the shown form block.
// It returns the page markup below.
// It holds all inputs and buttons.
// The caller shows this on screen.
  return (
// L199: This line opens the outer form block.
// It groups the file picker and results.
// It gives the form its plain look.
// The inner rows sit inside it.
    <div class="tool-form">
// L200: This line opens the file picker row.
// It shows local words asking for files.
// It keeps files where they are now.
// The input inside it picks the files.
      <label>Dateien wählen (bleiben wo sie sind)
// L201: This line is the file picker input.
// It lets the user pick many files.
// It calls the file handler on change.
// The label above explains its use.
        <input type="file" multiple onChange={(e) => onFiles(e.target.files)} />
// L202: This line closes the file picker row.
// It ends the label opened above.
// It keeps the markup balanced.
// The result block comes next.
      </label>
// L203: This line opens the result show block.
// It only shows when groups exist.
// It shows a short empty note else.
// The list of groups sits inside it.
      <Show when={groups().length} fallback={<p class="meta">Keine Dateien gewählt.</p>}>
// L204: This line opens the loop over groups.
// It walks each group name and files.
// It gives each group its own block.
// The group title sits inside it.
        <For each={groups()}>{([k, items]) => (
// L205: This line opens one group block.
// It holds one group title and list.
// It repeats once per group.
// The title line comes next.
          <div>
// L206: This line shows the group name and count.
// It prints the name then the file count.
// It marks the start of one group.
// The file list follows it.
            <h2>{k} ({items.length})</h2>
// L207: This line shows the file names as text.
// It joins names with line breaks.
// It uses a plain pre like look.
// The group block ends after it.
            <pre class="meta">{items.join("\n")}</pre>
// L208: This line closes one group block.
// It ends the block opened above.
// It keeps the markup balanced.
// The loop then moves to next group.
          </div>
// L209: This line ends the loop over groups.
// It closes the loop opened above.
// It keeps the markup balanced.
// The script buttons come next.
        )}</For>
// L210: This line opens the script button show block.
// It only shows when scripts exist.
// It hides the buttons when empty.
// The two download buttons sit inside.
        <Show when={scripts()}>
// L211: This line opens the button row block.
// It groups the two download buttons.
// It keeps them on one row.
// The first button comes next.
          <div>
// L212: This line is the first download button.
// It saves the first script file.
// It calls the download helper above.
// A space mark keeps layout tidy.
            <button type="button" onClick={() => dl("sortieren.ps1", scripts().ps)}>sortieren.ps1 herunterladen</button>{" "}
// L213: This line is the second download button.
// It saves the second script file.
// It calls the download helper above.
// It sits next to the first button.
            <button type="button" onClick={() => dl("sortieren.sh", scripts().sh)}>sortieren.sh herunterladen</button>
// L214: This line closes the button row block.
// It ends the block opened above.
// It keeps the markup balanced.
// The show block ends after it.
          </div>
// L215: This line ends the script button show block.
// It closes the show block above.
// It keeps the markup balanced.
// The outer show block ends after it.
        </Show>
// L216: This line ends the result show block.
// It closes the show block above.
// It keeps the markup balanced.
// The outer form ends after it.
      </Show>
// L217: This line closes the outer form block.
// It ends the block opened above.
// It keeps the markup balanced.
// The return block ends after it.
    </div>
// L218: This line ends the shown form block.
// It closes the return opened above.
// It sends the markup to the caller.
// The view helper ends after it.
  );
// L219: This line ends the whole view helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// A blank line follows for air.
}
// L220: This blank line splits two big view parts.
// It sits between the last view and next banner.
// It gives the file some breathing room.
// It holds no code at all.

// L221: This banner comment splits file parts in two.
// It marks the start of the next list part.
// It uses dashes for easy eyes.
// It holds no code that runs.
/* ---------- ToDo ---------- */
// L222: This line starts the next list view helper.
// It holds rows for tasks to do.
// It is shared for use by the app shell.
// The state lines come next.
export function ViewTodo() {
// L223: This line loads saved task rows in state.
// It reads the saved list or starts empty.
// It gives getters and setters for rows.
// The input state comes next.
  const [items, setItems] = createSignal(storeGet("todo", []));
// L224: This line holds the typed text in state.
// It starts with an empty string.
// It tracks what the user types.
// The add helper comes next.
  const [inp, setInp] = createSignal("");
// L225: This line starts the add row helper.
// It reads the typed text.
// It skips empty input.
// The next lines build the new row.
  function addIt() {
// L226: This line stops when input is blank.
// It trims spaces then checks empty.
// It returns early with no change.
// The next line builds the new list.
    if (!inp().trim()) return;
// L227: This line builds a new list with one more row.
// It copies old rows then adds the new one.
// It marks the new row as not done.
// The next line saves it.
    const next = [...items(), { title: inp().trim(), done: false }];
// L228: This line saves the new list twice.
// It updates state and saved store.
// It keeps screen and store in sync.
// The next line clears input.
    setItems(next); storeSet("todo", next);
// L229: This line clears the typed text.
// It resets input back to empty.
// It readies the box for next entry.
// The helper ends after it.
    setInp("");
// L230: This line ends the add row helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The row action helper comes next.
  }
// L231: This line starts the row action helper.
// It takes a row number and action mark.
// It handles change, toggle, and remove.
// The next line copies the list.
  function act(i, a) {
// L232: This line copies the task rows.
// It makes a shallow copy to change.
// It avoids touching the old list.
// The branch checks come next.
    let next = items().slice();
// L233: This line removes one row by number.
// It runs when the mark means remove.
// It cuts one row out of the copy.
// The next branch handles toggle.
    if (a === "d") next.splice(i, 1);
// L234: This line flips done state for one row.
// It runs when the mark means toggle.
// It keeps other fields the same.
// The else branch handles edit.
    else if (a === "t") next[i] = { ...next[i], done: !next[i].done };
// L235: This line opens the edit branch.
// It runs for any other action mark.
// It asks the user for new text.
// The prompt line comes next.
    else {
// L236: This line asks for new row text.
// It shows the old title as hint.
// It waits for user input.
// The next line checks the answer.
      const v = prompt("Aufgabe bearbeiten:", next[i].title);
// L237: This line saves new text when valid.
// It skips empty or closed prompts.
// It trims spaces then stores title.
// The branch ends after it.
      if (v != null && v.trim()) next[i] = { ...next[i], title: v.trim() };
// L238: This line ends the edit branch.
// It closes the else opened above.
// It keeps the code blocks tidy.
// The save line comes next.
    }
// L239: This line saves the changed list twice.
// It updates state and saved store.
// It keeps screen and store in sync.
// The helper ends after it.
    setItems(next); storeSet("todo", next);
// L240: This line ends the row action helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The shown form comes next.
  }
// L241: This line starts the shown form block.
// It returns the page markup below.
// It holds inputs, buttons, and rows.
// The caller shows this on screen.
  return (
// L242: This line opens the outer form block.
// It groups the input and the list.
// It gives the form its plain look.
// The task input row sits inside it.
    <div class="tool-form">
// L243: This line opens the task input row.
// It shows a short local label.
// It tracks typed text in state.
// The press handler sits on the next line.
      <label>Aufgabe <input value={inp()} onInput={(e) => setInp(e.target.value)} placeholder="Neue Aufgabe"
// L244: This line adds on confirm press to add.
// It checks the press name for confirm.
// It calls the add helper on match.
// The row ends after it.
        onKeyDown={(e) => { if (e.key === "Enter") addIt(); }} /></label>
// L245: This line is the add press button.
// It calls the add helper on press.
// It sits next to the text box.
// The list block comes next.
      <button type="button" onClick={addIt}>Add</button>
// L246: This line opens the list block.
// It holds the rows or empty note.
// It keeps the list apart from input.
// The show block sits inside it.
      <div>
// L247: This line opens the empty check show block.
// It shows rows when the list is not empty.
// It shows a short empty note else.
// The loop over rows sits inside it.
        <Show when={!items().length} fallback={
// L248: This line opens the loop over rows.
// It walks each row with its number.
// It gives each row its own card.
// The card block comes next.
          <For each={items()}>{(t, i) => (
// L249: This line opens one row card.
// It holds title and action buttons.
// It repeats once per row.
// The title line comes next.
            <article class="card">
// L250: This line shows the row title text.
// It strikes through when done.
// It shows plain text when open.
// The button row comes next.
              <p>{t.done ? <s>{t.title}</s> : t.title}</p>
// L251: This line opens the button row.
// It groups the three action buttons.
// It uses a small muted look.
// The toggle button comes next.
              <p class="meta">
// L252: This line is the toggle done button.
// It flips done state for this row.
// It shows one label when done.
// It shows another label when open.
                <button type="button" onClick={() => act(i(), "t")}>{t.done ? "Reopen" : "Fertig"}</button>{" "}
// L253: This line is the change button.
// It opens the edit prompt for this row.
// It sits next to the toggle button.
// A space mark keeps layout tidy.
                <button type="button" onClick={() => act(i(), "e")}>Edit</button>{" "}
// L254: This line is the remove button.
// It deletes this row from the list.
// It sits next to the change button.
// The button row ends after it.
                <button type="button" onClick={() => act(i(), "d")}>Delete</button>
// L255: This line closes the button row.
// It ends the muted text block above.
// It keeps the markup balanced.
// The card ends after it.
              </p>
// L256: This line closes one row card.
// It ends the card opened above.
// It keeps the markup balanced.
// The loop moves to next row.
            </article>
// L257: This line ends the loop over rows.
// It closes the loop opened above.
// It keeps the markup balanced.
// The fallback ends after it.
          )}</For>
// L258: This line ends the fallback part.
// It closes the fallback opened above.
// It keeps the markup balanced.
// The empty note comes next.
        }>
// L259: This line is the empty list note.
// It shows when no rows exist.
// It tells the user to add one above.
// The show block ends after it.
          <p class="meta">Keine Aufgaben. Lege oben eine an.</p>
// L260: This line ends the empty check show block.
// It closes the show block above.
// It keeps the markup balanced.
// The list block ends after it.
        </Show>
// L261: This line closes the list block.
// It ends the block opened above.
// It keeps the markup balanced.
// The outer form ends after it.
      </div>
// L262: This line closes the outer form block.
// It ends the block opened above.
// It keeps the markup balanced.
// The return block ends after it.
    </div>
// L263: This line ends the shown form block.
// It closes the return opened above.
// It sends the markup to the caller.
// The view helper ends after it.
  );
// L264: This line ends the whole list view helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// A blank line follows for air.
}
// L265: This blank line splits two big view parts.
// It sits between the last view and next banner.
// It gives the file some breathing room.
// It holds no code at all.

// L266: This banner comment splits file parts in two.
// It marks the start of the next note part.
// It uses dashes for easy eyes.
// It holds no code that runs.
/* ---------- NoteNest (AES-GCM) ---------- */
// L267: This line makes a text to bytes helper.
// It turns typed text into bytes.
// It is used before lock steps.
// The bytes to text helper comes next.
const ENC = new TextEncoder();
// L268: This line makes a bytes to text helper.
// It turns bytes back into typed text.
// It is used after unlock steps.
// The count values come next.
const DEC = new TextDecoder();
// L269: This line holds the old repeat count.
// It keeps back support for old notes.
// It stores a plain whole number.
// The new count comes next.
const PBKDF2_OLD = 50000;
// L270: This line holds the new repeat count.
// It is used for all new notes.
// It stores a larger whole number.
// The ready check comes next.
const PBKDF2_NEW = 210000;
// L271: This line starts the safe context check.
// It reports if lock tools exist.
// It checks the built in math box.
// The return line comes next.
function subtleReady() {
// L272: This line checks for the math box.
// It looks for the built in subtle part.
// It returns true when found.
// The helper ends after it.
  return typeof crypto !== "undefined" && !!crypto.subtle;
// L273: This line ends the safe context check.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The lock material helper comes next.
}
// L274: This line starts the lock material helper.
// It takes a phrase plus random parts.
// It builds lock material for notes.
// The built in math calls come next.
function keyFrom(p, salt, iters) {
// L275: This line starts the slow math chain.
// It loads the private phrase as bytes.
// It starts from a raw base value.
// The next line finishes the chain.
  return crypto.subtle.importKey("raw", ENC.encode(p), "PBKDF2", false, ["deriveKey"]).then((base) =>
// L276: This line asks for lock material.
// It uses salt plus repeat counts.
// It picks a strong hash shape.
// The next line sets use limits.
    crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iters || PBKDF2_NEW, hash: "SHA-256" },
// L277: This line sets use limits for material.
// It asks for a long lock length.
// It allows lock and unlock use.
// The helper ends after it.
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]));
// L278: This line ends the lock material helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The salt picker comes next.
}
// L279: This line starts the salt picker helper.
// It takes one saved note object.
// It returns random parts for math.
// The return line comes next.
function saltFor(n) {
// L280: This line picks old or fixed random parts.
// It decodes saved parts when present.
// It falls back to a fixed phrase else.
// The helper ends after it.
  return n.salt ? unb64(n.salt) : ENC.encode("d5-notenest");
// L281: This line ends the salt picker helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The count picker comes next.
}
// L282: This line starts the count picker helper.
// It takes one saved note object.
// It returns repeat counts for math.
// The return line comes next.
function itersFor(n) {
// L283: This line picks saved or old count.
// It uses the saved count when present.
// It falls back to the old count else.
// The helper ends after it.
  return n.iter || PBKDF2_OLD;
// L284: This line ends the count picker helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The byte helpers come next.
}
// L285: This line makes bytes into plain letters.
// It walks each byte in order.
// It builds a letter string then codes it.
// The reverse helper comes next.
const b64 = (buf) => { const b = new Uint8Array(buf); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
// L286: This line turns plain letters into bytes.
// It decodes the letter string first.
// It walks each mark into a byte array.
// The note view helper comes next.
const unb64 = (s) => { const bin = atob(s); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
// L287: This line starts the next note view helper.
// It holds locked notes and inputs.
// It is shared for use by the app shell.
// The state lines come next.
export function ViewNotes() {
// L288: This line holds the private phrase in state.
// It starts with an empty string.
// It tracks what the user types.
// The title state comes next.
  const [pw, setPw] = createSignal("");
// L289: This line holds the note title in state.
// It starts with an empty string.
// It tracks what the user types.
// The body state comes next.
  const [title, setTitle] = createSignal("");
// L290: This line holds the note body in state.
// It starts with an empty string.
// It tracks what the user types.
// The saved notes state comes next.
  const [body, setBody] = createSignal("");
// L291: This line loads saved notes in state.
// It reads the saved list or starts empty.
// It gives getters and setters for notes.
// The message state comes next.
  const [items, setItems] = createSignal(storeGet("notes", []));
// L292: This line holds screen messages in state.
// It starts with an empty string.
// It shows short hints to the user.
// The opened text map comes next.
  const [out, setOut] = createSignal("");
// L293: This line holds opened texts by number.
// It starts with an empty map.
// It keeps unlocked text per row.
// The save helper comes next.
  const [plain, setPlain] = createSignal({});
// L294: This line starts the save note helper.
// It checks inputs then locks text.
// It stores the locked note first.
// The input check comes next.
  function saveNote() {
// L295: This line stops when phrase or title is blank.
// It asks for both before saving.
// It shows a short hint then returns.
// The safe context check comes next.
    if (!pw() || !title().trim()) { setOut("Passwort und Titel eingeben."); return; }
// L296: This line stops when lock tools are missing.
// It needs a safe page context.
// It shows a short hint then returns.
// The random value step comes next.
    if (!subtleReady()) { setOut("Verschlüsselung braucht eine sichere Verbindung (https oder localhost)."); return; }
// L297: This line makes fresh random parts.
// It asks for sixteen random bytes.
// It uses the built in random maker.
// The lock chain comes next.
    const salt = crypto.getRandomValues(new Uint8Array(16));
// L298: This line starts the lock chain.
// It builds lock material from phrase.
// It uses fresh parts and new count.
// The fresh vector step comes next.
    keyFrom(pw(), salt, PBKDF2_NEW).then((k) => {
// L299: This line makes a fresh vector value.
// It asks for twelve random bytes.
// It is used once per note.
// The lock call comes next.
      const iv = crypto.getRandomValues(new Uint8Array(12));
// L300: This line locks the body text.
// It turns typed text into bytes.
// It uses the fresh vector value.
// The save list step comes next.
      return crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, ENC.encode(body())).then((ct) => {
// L301: This line builds a new notes list.
// It puts the new locked note first.
// It codes salt and data as letters.
// The state save step comes next.
        const next = [{ title: title().trim(), salt: b64(salt), iv: b64(iv), data: b64(ct), iter: PBKDF2_NEW }, ...items()];
// L302: This line saves the new list twice.
// It updates state and saved store.
// It keeps screen and store in sync.
// The clear step comes next.
        setItems(next); storeSet("notes", next);
// L303: This line clears title and body boxes.
// It resets both back to empty.
// It readies them for next entry.
// The done hint comes next.
        setTitle(""); setBody("");
// L304: This line shows a short saved hint.
// It tells the user it worked.
// It writes to the message state.
// The chain ends after it.
        setOut("Gespeichert.");
// L305: This line ends the lock result block.
// It closes the block opened above.
// It keeps the code blocks tidy.
// The error path comes next.
      });
// L306: This line shows a short fail hint.
// It runs when lock steps fail.
// It writes to the message state.
// The helper ends after it.
    }).catch(() => setOut("Verschlüsseln fehlgeschlagen."));
// L307: This line ends the save note helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The shown form comes next.
  }
// L308: This line starts the shown form block.
// It returns the page markup below.
// It holds inputs and note rows.
// The caller shows this on screen.
  return (
// L309: This line opens the outer form block.
// It groups inputs and note list.
// It gives the form its plain look.
// The private phrase row sits inside.
    <div class="tool-form">
// L310: This line opens the private phrase row.
// It shows a short local label.
// It tracks the phrase in state.
// The reload step sits on next line.
      <label>Passwort <input type="password" value={pw()} onInput={(e) => setPw(e.target.value)} placeholder="Passwort (Schlüssel)"
// L311: This line reloads notes on phrase change.
// It skips when the phrase is empty.
// It reads the saved store again.
// The row ends after it.
        onChange={() => { if (!pw()) return; setItems(storeGet("notes", [])); }} /></label>
// L312: This line is the title input row.
// It shows a short local label.
// It tracks the title in state.
// The body row comes next.
      <label>Titel <input value={title()} onInput={(e) => setTitle(e.target.value)} placeholder="Titel" /></label>
// L313: This line is the body input row.
// It shows a short local label.
// It tracks the body in state.
// The save button comes next.
      <label>Inhalt <textarea value={body()} onInput={(e) => setBody(e.target.value)} placeholder="Inhalt" /></label>
// L314: This line is the save press button.
// It calls the save helper on press.
// It sits below the input rows.
// The list block comes next.
      <button type="button" onClick={saveNote}>Verschlüsselt speichern</button>
// L315: This line opens the note list block.
// It holds the count and rows.
// It keeps list apart from inputs.
// The count line comes next.
      <div>
// L316: This line shows the note count.
// It prints how many notes exist.
// It marks the start of the list.
// The message line comes next.
        <h2>{items().length} Notizen</h2>
// L317: This line shows screen messages.
// It only shows when text exists.
// It prints hints from actions.
// The loop over notes comes next.
        {out() && <p>{out()}</p>}
// L318: This line opens the loop over notes.
// It walks each note with its number.
// It gives each note its own card.
// The card block comes next.
        <For each={items()}>{(n, i) => (
// L319: This line opens one note card.
// It holds title and action buttons.
// It repeats once per note.
// The title line comes next.
          <article class="card">
// L320: This line shows the note title.
// It prints the saved title text.
// It marks the start of one card.
// The button row comes next.
            <h3>{n.title}</h3>
// L321: This line opens the button row.
// It groups unlock and remove buttons.
// It uses a small muted look.
// The unlock button comes next.
            <p class="meta">
// L322: This line starts the unlock button press.
// It opens the press handler block.
// It checks inputs before unlock.
// The phrase check comes next.
              <button type="button" onClick={() => {
// L323: This line stops when phrase is blank.
// It asks for the phrase first.
// It warns then returns early.
// The safe context check comes next.
                if (!pw()) { alert("Erst Passwort eingeben."); return; }
// L324: This line stops when lock tools are missing.
// It needs a safe page context.
// It warns then returns early.
// The unlock chain comes next.
                if (!subtleReady()) { alert("Entschlüsselung braucht eine sichere Verbindung (https oder localhost)."); return; }
// L325: This line starts the unlock chain.
// It builds lock material again.
// It uses saved parts and counts.
// The math unlock call comes next.
                keyFrom(pw(), saltFor(n), itersFor(n)).then((kk) =>
// L326: This line calls math unlock.
// It uses the saved vector value.
// It decodes the saved data letters.
// The opened text step comes next.
                  crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(n.iv) }, kk, unb64(n.data))
// L327: This line opens the unlock result block.
// It takes the opened bytes.
// It will turn them into text.
// The text store step comes next.
                ).then((pt) => {
// L328: This line stores the opened text.
// It keeps text mapped by row number.
// It turns bytes into typed text.
// The error path comes next.
                  setPlain({ ...plain(), [i()]: DEC.decode(pt) });
// L329: This line shows a short fail warn.
// It runs when unlock steps fail.
// It warns about bad phrase or data.
// The button ends after it.
                }).catch(() => alert("Falsches Passwort oder beschädigte Notiz."));
// L330: This line ends the unlock button.
// It closes the press handler block.
// It shows a local unlock label.
// A space mark keeps layout tidy.
              }}>Entschlüsseln</button>{" "}
// L331: This line is the remove button.
// It deletes this note by number.
// It saves the shorter list twice.
// The button row ends after it.
              <button type="button" onClick={() => { const next = items().slice(); next.splice(i(), 1); setItems(next); storeSet("notes", next); }}>Löschen</button>
// L332: This line closes the button row.
// It ends the muted text block above.
// It keeps the markup balanced.
// The opened text line comes next.
            </p>
// L333: This line shows opened or locked text.
// It shows opened text when present.
// It shows a lock mark and word else.
// The card ends after it.
            <p class="meta">{plain()[i()] || "🔒 verschlüsselt"}</p>
// L334: This line closes one note card.
// It ends the card opened above.
// It keeps the markup balanced.
// The loop moves to next note.
          </article>
// L335: This line ends the loop over notes.
// It closes the loop opened above.
// It keeps the markup balanced.
// The list block ends after it.
        )}</For>
// L336: This line closes the note list block.
// It ends the block opened above.
// It keeps the markup balanced.
// The outer form ends after it.
      </div>
// L337: This line closes the outer form block.
// It ends the block opened above.
// It keeps the markup balanced.
// The return block ends after it.
    </div>
// L338: This line ends the shown form block.
// It closes the return opened above.
// It sends the markup to the caller.
// The view helper ends after it.
  );
// L339: This line ends the whole note view helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// A blank line follows for air.
}
// L340: This blank line splits two big view parts.
// It sits between the last view and next banner.
// It gives the file some breathing room.
// It holds no code at all.

// L341: This banner comment splits file parts in two.
// It marks the start of the next decode part.
// It uses dashes for easy eyes.
// It holds no code that runs.
/* ---------- Edge-Payload-Decoder ---------- */
// L342: This line starts the next decode view helper.
// It holds text input and output.
// It is shared for use by the app shell.
// The state lines come next.
export function ViewDataopt() {
// L343: This line holds the typed text in state.
// It starts with an empty string.
// It tracks what the user types.
// The output state comes next.
  const [text, setText] = createSignal("");
// L344: This line holds the result text in state.
// It starts with an empty string.
// It shows the decoded lines.
// The run helper comes next.
  const [out, setOut] = createSignal("");
// L345: This line starts the run helper.
// It reads typed text and decodes it.
// It builds plain lines for display.
// The temp holder comes next.
  function run() {
// L346: This line makes a temp holder.
// It will hold the parsed object.
// It starts with no value.
// The parse step comes next.
    let o;
// L347: This line parses typed text as data.
// It shows a short hint when bad.
// It returns early on bad input.
// The date field step comes next.
    try { o = JSON.parse(text()); } catch { setOut("Kein gültiges JSON."); return; }
// L348: This line reads the date field as text.
// It falls back to empty when missing.
// It keeps a plain string for later.
// The time text step comes next.
    const d = String(o.d || "");
// L349: This line starts the time text build.
// It checks for a twelve mark date.
// It will shape it for display.
// The shape lines come next.
    const ts = d.length === 12
// L350: This line shapes the twelve mark date.
// It splits it into day and time parts.
// It adds marks between the parts.
// The fallback line comes next.
      ? "20" + d.slice(0,2) + "-" + d.slice(2,4) + "-" + d.slice(4,6) + " " + d.slice(6,8) + ":" + d.slice(8,10) + ":" + d.slice(10,12)
// L351: This line keeps raw date when not twelve.
// It turns the field into plain text.
// It ends the time text build.
// The output build comes next.
      : String(o.d);
// L352: This line starts the output text build.
// It adds device and place lines.
// It adds color counts for bins.
// The count line comes next.
    setOut("Gerät: " + o.i + "\nStandort: " + o.a + "\nBehälter Farbe/Braun/Weiß: " +
// L353: This line adds three small counts.
// It reads three nested number fields.
// It joins them with slash marks.
// The time line comes next.
      (o.x && o.x.a) + "/" + (o.x && o.x.b) + "/" + (o.x && o.x.c) +
// L354: This line adds time and power lines.
// It uses the shaped time text.
// It adds power with a percent mark.
// The full flags line comes next.
      "\nZeit: " + ts + "\nBatterie: " + o.p + " %\nVoll: Farbe=" + (o.f && o.f[0]) +
// L355: This line adds the last full flags.
// It reads the last two flag fields.
// It ends the output text build.
// The helper ends after it.
      " Braun=" + (o.f && o.f[1]) + " Weiß=" + (o.f && o.f[2]));
// L356: This line ends the run helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// The shown form comes next.
  }
// L357: This line starts the shown form block.
// It returns the page markup below.
// It holds input and result lines.
// The caller shows this on screen.
  return (
// L358: This line opens the outer form block.
// It groups the input and result.
// It gives the form its plain look.
// The payload row sits inside it.
    <div class="tool-form">
// L359: This line is the payload input row.
// It shows a short local label.
// It tracks typed text in state.
// It hints at the plain data shape.
      <label>Kompakt-Payload <textarea value={text()} onInput={(e) => setText(e.target.value)} placeholder='{"i":"…","a":"…","x":{"a":…,"b":…,"c":…},"d":"YYMMDDHHMMSS","p":…,"f":[0/1,0/1,0/1]}' /></label>
// L360: This line is the decode press button.
// It calls the run helper on press.
// It sits below the text box.
// The result block comes next.
      <button type="button" onClick={run}>Dekodieren</button>
// L361: This line shows the result text.
// It prints the decoded lines.
// It updates after each run.
// The outer form ends after it.
      <div>{out()}</div>
// L362: This line closes the outer form block.
// It ends the block opened above.
// It keeps the markup balanced.
// The return block ends after it.
    </div>
// L363: This line ends the shown form block.
// It closes the return opened above.
// It sends the markup to the caller.
// The view helper ends after it.
  );
// L364: This line ends the whole decode view helper.
// It closes the helper opened above.
// It keeps the code blocks tidy.
// It is the last line of the file.
}
