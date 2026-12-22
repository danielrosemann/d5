// L001: Top note tells in plain words what this file is for
// It says the file shows a travel plan with tabbed pages
// It notes that words and facts live in a nearby data file
// Skim it first to get the broad aim before code starts
/* Trip to the Makers — hub with tabs (ported from archive/app-static/trip.js). Data in trip-data.js. */
// L002: This line brings in small view helpers for later use
// It takes a state hook plus list and show helpers
// Those helpers let the page update without full reload
// Think of it as borrowing tools from the view library
import { createSignal, For, Show } from "solid-js";
// L003: This line brings in words and facts from nearby data
// It takes tab names plus text in two tongues
// It also takes the first tongue picked at start
// This keeps content apart from layout code below
import { TRIP, TRIP_DE, STR, TABS, LANG_KEY, initialLang } from "../trip-data.js";
// L004: Blank line adds air after the top import lines
// It marks the end of the bring in section at the top
// It lets the eye rest before the store name comes next
// It holds no code and changes no run time acts

// L005: This line fixes the store name for saved tick boxes
// It uses one plain text label kept in a single place
// All later save and load steps reuse this same label
// Keeping it here avoids typing slips further down
const CHECK_KEY = "d5-trip-checklist";
// L006: This line starts a small loader for saved tick boxes
// It will try to read past choices from the browser store
// It needs no input and will give back a plain object
// The name tells a reader it loads saved checks
function loadCheck() {
// L007: This line opens a safe attempt block for reading
// It guards the next read steps from store faults
// If the store fails the code can still carry on
// Think of it as try first and fall back if needed
  try {
// L008: This line reads saved text from the browser store
// It uses the single store label fixed near the top
// The read value may be empty when nothing was saved
// It holds the raw text for the next parse step
    const raw = localStorage.getItem(CHECK_KEY);
// L009: This line checks if any saved text was found
// When text is there it turns text form into an object
// That object holds past tick box choices by position
// When empty it simply moves to the safe fallback
    if (raw) return JSON.parse(raw);
// L010: This line catches faults from the read or parse steps
// It does nothing on fault and lets the flow carry on
// A short note in code marks the quiet ignore aim
// This keeps a bad save from breaking the whole view
  } catch { /* ignore */ }
// L011: This line gives back an empty set when no save exists
// It runs when read found nothing or when read failed
// Later code treats empty as none ticked yet
// It keeps the shape steady for callers above
  return {};
// L012: This line ends the small loader started above
// It closes the block that tried to read saved ticks
// Past this point the loader can be called by others
// It adds no new act on its own at run time
}
// L013: Blank line adds air after the loader block ends
// It parts the helper from the main view below
// It helps the eye see where shared logic stops
// It holds no code and changes nothing at run time

// L014: This line starts the main view for the travel pages
// It takes props that tell which small page to show
// It holds all tab row and content parts inside one place
// Think of it as the front door for this whole tool
export function ViewTrip(props) {
// L015: This line picks which small page was asked for
// It reads the arg from props when present at start
// When no arg is set it falls back to the day list view
// Later lines branch on this picked value in many spots
  const a = () => props.arg || "days";
// L016: This line holds the picked tongue for all words shown
// It starts from the saved tongue or the first run pick
// The second part lets later clicks flip the tongue
// Many text lookups below read this same tongue state
  const [lang, setLang] = createSignal(initialLang());
// L017: This line makes a short text lookup helper
// Given a plain name it gives back the tongue matched words
// It reads the present tongue state on each call
// It keeps text lines short further down in markup
  const T = (k) => STR[lang()][k];
// L018: This line picks the full data set for the tongue
// One set serves the first tongue and one the second
// Later lists for days and meals all read from this pick
// It updates on its own when the tongue state flips
  const D = () => (lang() === "de" ? TRIP_DE : TRIP);
// L019: Blank line adds air before the tab row part starts
// It parts the top state lines from the small view parts
// It helps a tired eye find where helpers turn to layout
// It holds no code and runs no acts by itself

// L020: This line starts the small tab row view part
// It takes the name of the now open tab as input
// It will draw links plus a tongue flip button in a row
// Other views reuse this same row for steady looks
  function TabsBar({ active }) {
// L021: This line opens the return of the tab row markup
// It tells that what follows is shown on screen
// The open mark pairs with a close mark further down
// Nothing shows yet until the close mark is reached
    return (
// L022: This line opens a plain box for the tab row
// It groups tab links and the tongue button as one unit
// Style rules target this box to lay tabs in a line
// It holds no words itself only inner parts
      <div class="trip-tabs">
// L023: This line starts a loop over the tab name list
// One link will be drawn for each tab in order
// The loop keeps markup short for any tab count
// It reads the shared tab list fixed in data
        <For each={TABS}>{(t) => (
// L024: This line draws one tab link with matched words
// It marks the now open tab with a plain on style
// Its link path points to the tool page for that tab
// Clicking it asks the main view to swap content
          <a class={t[0] === active ? "on" : ""} href={"/#/tool/trip/" + t[0]}>{T(t[0])}</a>
// L025: This line ends the loop over tab names above
// It closes the per tab link draw started just above
// Past this point the tongue button comes next
// It adds no visual part on its own
        )}</For>
// L026: This line opens the tongue flip button markup
// Pressing it swaps words from one tongue to the other
// It sits at the end of the tab row for easy reach
// The label inside comes from the text lookup helper
        <button onClick={() => {
// L027: This line picks the other tongue from the now one
// When now is first it picks second and back again
// The pick is kept in a small local name for reuse
// Next lines save it and push it to state
          const next = lang() === "de" ? "en" : "de";
// L028: This line pushes the picked tongue into state
// The whole view will re read text after this act
// It uses the state writer made near the top
// No screen draw happens on this line alone
          setLang(next);
// L029: This line tries to save the picked tongue aside
// It writes to the browser store under a tongue label
// A fault here is caught and quietly passed over
// Saving lets the next visit start in the same tongue
          try { localStorage.setItem(LANG_KEY, next); } catch { /* ignore */ }
// L030: This line ends the click act and shows button words
// It pulls the button label from the text lookup helper
// The close marks pair with opens from two lines above
// After this the tab row box will close next
        }}>{T("langBtn")}</button>
// L031: This line closes the plain box for the tab row
// It pairs with the box open from a few lines above
// Past this point the tab row part is fully drawn
// Layout of tabs is now grouped as one unit
      </div>
// L032: This line ends the return of the tab row part
// It pairs with the return open from above in this part
// Control now goes back to the caller of this part
// No more markup belongs to the tab row after this
    );
// L033: This line ends the tab row view part block
// It closes the block that draws links and button
// Other parts can now call this row by name
// It adds no draw on its own at run time
  }
// L034: Blank line adds air after the tab row part ends
// It parts the tab row from the day list part next
// It helps the eye spot the next view part start
// It holds no code and does nothing at run time

// L035: This line starts the day list view part
// It takes an optional single day id when present
// Without an id it shows all day cards in a grid
// With an id it hands work to the one day view
  function Days({ dayId }) {
// L036: This line opens the return of the day list part
// What follows is the markup shown for days
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
    return (
// L037: This line opens a light wrap with no box of its own
// It groups many top parts without adding extra markup
// The wrap lets the part give back more than one root
// It pairs with a close wrap near the end of this part
      <>
// L038: This line draws the shared tab row at the top
// It tells the row that the day list tab is now open
// This keeps way finding steady across all pages
// The row sits above the day content that follows
        <TabsBar active="days" />
// L039: This line shows a short note about tongues
// It pulls the note words from the text lookup helper
// The note sits under the tab row as small muted words
// It helps readers know words may shift with tongue
        <p class="meta">{T("langNote")}</p>
// L040: This line picks list view or one day view by id
// When no id is set it shows the all days card grid
// When an id is set it shows the one day facts instead
// The swap keeps one path for both day needs
        <Show when={!dayId} fallback={<DayDetail dayId={dayId} />}>
// L041: This line opens a plain box for day cards
// It groups all day cards into one card grid unit
// Style rules lay its inner cards in neat rows
// It holds no words itself only card parts
          <div class="cards">
// L042: This line starts a loop over all day facts
// One card will be drawn for each day in order
// The loop keeps markup short for any day count
// It reads days from the picked tongue data set
            <For each={D().days}>{(d) => (
// L043: This line opens a plain box for one day card
// Each loop turn draws one such card for one day
// The card groups title plus leg count plus link
// Style rules frame it as a small raised card
              <div class="card">
// L044: This line shows the day title in bold words
// It pulls the title from the now loop day facts
// Bold helps the title stand out in the card top
// No link act happens on this line alone
                <strong>{d.title}</strong>
// L045: This line shows how many legs the day holds
// It joins the count with the matched legs word
// Small muted style marks it as side facts
// It helps readers gauge the day length at a glance
                <p class="meta">{d.legs.length} {T("legs")}</p>
// L046: This line draws the open link for one day card
// Its link path points to the one day page for that day
// The link words come from the text lookup helper
// Pressing it moves the main view to that one day
                <a href={"/#/tool/trip/" + d.id}>{T("open")}</a>
// L047: This line closes the plain box for one day card
// It pairs with the card box open from three lines above
// Past this point one full card is fully drawn
// The loop will then move on to the next day
              </div>
// L048: This line ends the loop over day facts above
// It closes the per day card draw started just above
// Past this point the card grid box will close next
// It adds no visual part on its own
            )}</For>
// L049: This line closes the plain box for day cards
// It pairs with the grid box open from above
// Past this point all day cards are fully drawn
// The one day swap block will close next
          </div>
// L050: This line ends the swap of list or one day view
// It pairs with the swap open from a few lines above
// Past this point the day list part is near its end
// It adds no new words on its own
        </Show>
// L051: This line closes the light wrap for this part
// It pairs with the wrap open near the part start
// Past this point the day list markup is complete
// The return will close right after this line
      </>
// L052: This line ends the return of the day list part
// It pairs with the return open from above in this part
// Control now goes back to the caller of this part
// No more markup belongs to days after this
    );
// L053: This line ends the day list view part block
// It closes the block that draws cards or one day
// Other parts can now call this view by need
// It adds no draw on its own at run time
  }
// L054: Blank line adds air after the day list part ends
// It parts day list logic from one day facts next
// It helps the eye find the next view part start
// It holds no code and does nothing at run time

// L055: This line starts the one day facts view part
// It takes a single day id to know which day to show
// It will draw title plus image plus leg steps below
// The day list calls it when an id is present
  function DayDetail({ dayId }) {
// L056: This line finds the day facts for the asked id
// It scans the day list from the picked tongue data
// When found it holds title plus image plus legs
// When not found later lines show a short miss note
    const d = D().days.find((x) => x.id === dayId);
// L057: This line guards the case of an unknown day id
// When no day matches it shows a short miss note
// The note joins matched words with the asked id text
// It stops further draw for bad ids at once
    if (!d) return <p>{T("unknown")}{dayId}</p>;
// L058: This line opens the return for known day facts
// What follows is the markup for one full day
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
    return (
// L059: This line opens a light wrap with no box of its own
// It groups title plus image plus steps as one unit
// The wrap lets the part give back many roots as one
// It pairs with a close wrap near the end of this part
      <>
// L060: This line shows the one day title as a head
// It pulls the title from the found day facts
// The head sits at the top of the one day view
// It helps readers know which day they now see
        <h3>{d.title}</h3>
// L061: This line draws the day image with title words
// Its source path joins a slash with the stored image name
// When the image fails it hides itself to avoid gaps
// Style rules size it as a wide soft photo block
        <img src={"/" + d.img} class="trip-img" alt={d.title} onError={(e) => { e.currentTarget.style.display = "none"; }} />
// L062: This line shows a short note under the day image
// It pulls the note words from the text lookup helper
// Small muted style marks it as side facts
// It tells readers the image is art not proof
        <p class="meta">{T("caption")}</p>
// L063: This line opens a plain box for leg steps
// It groups all leg rows of the day as one time line
// Style rules draw a line down its side for flow
// It holds no words itself only leg rows
        <div class="trip-timeline">
// L064: This line starts a loop over leg steps of the day
// One row will be drawn for each leg in order
// The loop keeps markup short for any leg count
// It reads legs from the found day facts
          <For each={d.legs}>{(leg) => (
// L065: This line draws one leg row with two plain parts
// First part shows the time in bold and second the place
// Both parts come from the now loop leg facts
// Rows stack to read as a plain time line
            <div class="trip-leg"><strong>{leg[0]}</strong><span>{leg[1]}</span></div>
// L066: This line ends the loop over leg steps above
// It closes the per leg row draw started just above
// Past this point the time line box will close next
// It adds no visual part on its own
          )}</For>
// L067: This line closes the plain box for leg steps
// It pairs with the time line box open from above
// Past this point all leg rows are fully drawn
// The light wrap will close next
        </div>
// L068: This line closes the light wrap for this part
// It pairs with the wrap open near the part start
// Past this point the one day markup is complete
// The return will close right after this line
      </>
// L069: This line ends the return of the one day part
// It pairs with the return open from above in this part
// Control now goes back to the caller of this part
// No more markup belongs to one day after this
    );
// L070: This line ends the one day view part block
// It closes the block that draws title plus steps
// Other parts can now call this view by need
// It adds no draw on its own at run time
  }
// L071: Blank line adds air after the one day part ends
// It parts day facts from the pack list part next
// It helps the eye spot the next view part start
// It holds no code and does nothing at run time

// L072: This line starts the pack list tick box view part
// It needs no input and reads shared data on its own
// It will draw groups with tick boxes that stay saved
// Think of it as a todo list for the whole travel plan
  function Checklist() {
// L073: This line holds tick states for all pack groups
// It starts from past choices loaded from the browser store
// The second part lets clicks flip one box at a time
// Counts below read this same tick state on each draw
    const [state, setState] = createSignal(loadCheck());
// L074: This line counts all pack items in all groups
// It walks each group and adds its item count to a sum
// The count updates on its own when data or tongue flips
// It feeds the packed count line shown near the top
    const total = () => D().checklist.reduce((s, g) => s + g.items.length, 0);
// L075: This line counts how many pack boxes are ticked
// It walks each group and keeps only ticked spots
// Ticked means the stored mark for that row is set
// It feeds the done part of the packed count line
    const done = () => D().checklist.reduce((s, g, gi) => s + g.items.filter((_, ii) => state()[gi + "|" + ii]).length, 0);
// L076: This line opens the return of the pack list part
// What follows is the markup shown for pack groups
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
    return (
// L077: This line opens a light wrap with no box of its own
// It groups tab row plus counts plus group lists as one
// The wrap lets the part give back many roots as one
// It pairs with a close wrap near the end of this part
      <>
// L078: This line draws the shared tab row at the top
// It tells the row that the pack list tab is now open
// This keeps way finding steady across all pages
// The row sits above the pack counts that follow
        <TabsBar active="checklist" />
// L079: This line shows packed counts as done over total
// It joins matched words with the two live counts
// Small muted style marks it as side facts
// Readers see at once how much is left to pack
        <p class="meta">{T("packed")}{done()} / {total()}</p>
// L080: This line starts a loop over all pack groups
// One block will be drawn for each group in order
// The loop keeps markup short for any group count
// It reads groups from the picked tongue data set
        <For each={D().checklist}>{(g, gi) => (
// L081: This line opens a light wrap for one pack group
// It groups the group head with its tick box list
// The wrap adds no box and keeps roots together
// It pairs with a close wrap at the group end
          <>
// L082: This line shows the pack group name as a head
// It pulls the name from the now loop group facts
// The head sits above its own tick box list
// It helps readers scan groups in order
            <h3>{g.group}</h3>
// L083: This line starts a loop over items in one group
// One tick box row will be drawn for each item
// The loop gives both item and spot numbers to use
// It reads items from the now loop group facts
            <For each={g.items}>{(_, ii) => {
// L084: This line builds a plain spot name for one row
// It joins group spot with item spot by a bar mark
// The name is used to save and read that one tick
// Each row thus gets its own steady slot in the store
              const id = gi() + "|" + ii();
// L085: This line opens the return for one tick box row
// What follows is the markup for that single item
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
              return (
// L086: This line opens a labeled row for one tick box
// Pressing its words flips the box without fine aim
// Style rules lay box plus words in one neat line
// It holds the box plus the item words inside
                <label class="trip-check">
// L087: This line draws the tick box input for one row
// Its ticked state comes from saved marks by spot name
// Changing it saves the new mark to the browser store
// The box sits at the start of the labeled row
                  <input type="checkbox" checked={!!state()[id]} onChange={(e) => {
// L088: This line makes a fresh copy of all tick marks
// It flips only the now row to its new ticked state
// Copying keeps past marks safe while one row shifts
// The copy is then pushed to state and saved aside
                    const next = { ...state(), [id]: e.target.checked };
// L089: This line pushes the fresh tick marks into state
// The view will re read counts right after this act
// It uses the state writer made at the part top
// No save to store happens on this line alone
                    setState(next);
// L090: This line tries to save fresh tick marks aside
// It turns the marks into text form for the browser store
// A fault here is caught and quietly passed over
// Saving lets the next visit keep the same ticks
                    try { localStorage.setItem(CHECK_KEY, JSON.stringify(next)); } catch { /* ignore */ }
// L091: This line ends the box change act and self closes
// It pairs with the box open from a few lines above
// Past this point the box markup is fully shut
// The item words will be drawn right next
                  }} />
// L092: This line draws the item words with a front gap
// It adds a plain space then the matched item words
// The gap keeps box and words from touching at draw
// It pulls words from the group by spot number
                  {" " + g.items[ii()]}
// L093: This line closes the labeled row for one item
// It pairs with the label open from a few lines above
// Past this point one full tick row is fully drawn
// The item loop will then move to the next item
                </label>
// L094: This line ends the return for one tick box row
// It pairs with the return open from above in this loop
// Control now moves back to the item loop above
// No more markup belongs to this one row after this
              );
// L095: This line ends the loop over items in one group
// It closes the per item row draw started just above
// Past this point the group wrap will close next
// It adds no visual part on its own
            }}</For>
// L096: This line closes the light wrap for one group
// It pairs with the wrap open at the group start
// Past this point one full group is fully drawn
// The outer group loop moves to the next group
          </>
// L097: This line ends the loop over all pack groups
// It closes the per group block draw started above
// Past this point the pack list markup is near done
// It adds no visual part on its own
        )}</For>
// L098: This line closes the light wrap for this part
// It pairs with the wrap open near the part start
// Past this point the pack list markup is complete
// The return will close right after this line
      </>
// L099: This line ends the return of the pack list part
// It pairs with the return open from above in this part
// Control now goes back to the caller of this part
// No more markup belongs to pack list after this
    );
// L100: This line ends the pack list view part block
// It closes the block that draws groups and boxes
// Other parts can now call this view by need
// It adds no draw on its own at run time
  }
// L101: Blank line adds air after the pack list part ends
// It parts pack logic from the cost view part next
// It helps the eye find the next view part start
// It holds no code and does nothing at run time

// L102: This line starts the cost view part for three levels
// It takes an optional level name when present at call
// It will draw level links plus rows plus total below
// Think of it as the money page for the whole plan
  function Budget({ level }) {
// L103: This line picks the cost level to show now
// When no level is passed it falls back to middle level
// Later sums and rows all read this same picked level
// The tab links below mark this level as now open
    const lv = level || "m";
// L104: This line fixes the order of the three cost levels
// Low then middle then high gives steady link order
// Later loops and lookups reuse this same order
// Keeping it here avoids slips in many spots
    const order = ["b", "m", "c"];
// L105: This line pulls level names from the text helper
// Names shift with tongue so both tongues read well
// Later link labels and total line reuse these names
// It keeps words apart from sums and rows
    const names = T("budgetNames");
// L106: This line finds the spot of the now level in order
// The spot number picks the right name for the total line
// When level is off list the spot may show as lost
// Later lines use the name at this spot in order
    const li = order.indexOf(lv);
// L107: This line adds all cost rows for the now level
// It walks each cost row and adds its level sum to total
// The total updates on its own when tongue or level flips
// It feeds the total line shown near the top
    const sum = D().budget.reduce((s, r) => s + r[lv], 0);
// L108: This line builds plain text rows for each cost
// Each row joins item name with its level sum and mark
// The list is shown as pre shaped text further down
// It keeps row work apart from markup below
    const rows = D().budget.map((r) => r.item + ": ~€" + r[lv]);
// L109: This line opens the return of the cost view part
// What follows is the markup shown for costs
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
    return (
// L110: This line opens a light wrap with no box of its own
// It groups tab row plus links plus rows as one unit
// The wrap lets the part give back many roots as one
// It pairs with a close wrap near the end of this part
      <>
// L111: This line draws the shared tab row at the top
// It tells the row that the cost tab is now open
// This keeps way finding steady across all pages
// The row sits above the level links that follow
        <TabsBar active="budget" />
// L112: This line opens a plain box for level links
// It groups the three level links as one small row
// Style rules lay its inner links in a neat line
// It holds no words itself only link parts
        <div class="trip-tabs">
// L113: This line starts a loop over the level order list
// One link will be drawn for each level in order
// The loop keeps markup short for all three levels
// It reads the order fixed near the part top
          <For each={order}>{(l, i) => (
// L114: This line draws one level link with matched name
// It marks the now level with a plain on style
// Its link path points to the cost page for that level
// Pressing it asks the main view to swap levels
            <a class={l === lv ? "on" : ""} href={"/#/tool/trip/budget-" + l}>{names[i()]}</a>
// L115: This line ends the loop over cost levels above
// It closes the per level link draw started just above
// Past this point the level link box will close next
// It adds no visual part on its own
          )}</For>
// L116: This line closes the plain box for level links
// It pairs with the link box open from above
// Past this point all level links are fully drawn
// Cost rows and totals will be drawn right next
        </div>
// L117: This line shows the total cost line with names
// It joins matched words with name plus sums plus note
// Small muted style marks it as side facts
// Readers see at once the full spend for the level
        <p class="meta">{T("budgetTotal")} {names[li]}: ~€{sum} {T("budgetPer")}</p>
// L118: This line shows cost rows as pre shaped text
// It joins rows with line breaks plus a split rule
// It ends with matched total words plus the full sum
// Pre shape keeps gaps and breaks as built above
        <pre class="result">{rows.join("\n") + "\n— — —\n" + T("budgetTotal") + ": €" + sum}</pre>
// L119: This line shows a short note on cost levers
// It pulls the note words from the text lookup helper
// Small muted style marks it as side facts
// It hints how to trim spend without new facts
        <p class="meta">{T("budgetLevers")}</p>
// L120: This line closes the light wrap for this part
// It pairs with the wrap open near the part start
// Past this point the cost markup is complete
// The return will close right after this line
      </>
// L121: This line ends the return of the cost view part
// It pairs with the return open from above in this part
// Control now goes back to the caller of this part
// No more markup belongs to costs after this
    );
// L122: This line ends the cost view part block
// It closes the block that draws levels and sums
// Other parts can now call this view by need
// It adds no draw on its own at run time
  }
// L123: Blank line adds air after the cost part ends
// It parts cost logic from the main branch below
// It helps the eye see where small parts stop
// It holds no code and does nothing at run time

// L124: This line opens the return of the main view
// What follows picks one small page by the asked arg
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
  return (
// L125: This line opens a light wrap with no box of its own
// It groups the whole branch pick as one unit
// The wrap lets the main view give back one root
// It pairs with a close wrap at the main end
    <>
// L126: This line starts the branch pick for day pages
// When arg is day list or starts with day it shows days
// It passes null for list or the arg for one day
// This is the first and most used branch of the pick
      {a() === "days" || a().startsWith("day") ? <Days dayId={a() === "days" ? null : a()} />
// L127: This line picks the meal card page for food
// It draws the shared tab row plus meal cards plus note
// The cards come from the food facts in picked data
// It runs only when the asked arg means food
        : a() === "food" ? <><TabsBar active="food" /><FoodCards cards={D().food} /><p class="meta">{T("foodNote")}</p></>
// L128: This line picks the meal card page for extras
// It draws the shared tab row plus extra cards plus note
// The cards come from the extra facts in picked data
// It runs only when the asked arg means extra
        : a() === "extra" ? <><TabsBar active="extra" /><FoodCards cards={D().extra} /><p class="meta">{T("extraNote")}</p></>
// L129: This line picks the pack list page branch
// It draws the pack list view part with no extra props
// The part reads its own saved marks from the store
// It runs only when the asked arg means pack list
        : a() === "checklist" ? <Checklist />
// L130: This line picks the cost page branch by level
// It takes the tail after the dash or middle when empty
// The cost view then draws rows for that level
// It runs for cost and cost with dash level forms
        : a() === "budget" || a().startsWith("budget-") ? <Budget level={a().slice(7) || "m"} />
// L131: This line picks the sights page branch start
// It draws the tab row then loops over sight facts
// Each sight will show name plus where plus note
// It runs only when the asked arg means sights
        : a() === "sights" ? <><TabsBar active="sights" /><For each={D().sights}>{(s) => (
// L132: This line opens a card box for one sight
// It shows bold name plus where plus plain note
// Cards stack to read as a plain sight list
// Style rules frame it as a small raised card
            <div class="card"><strong>{s.name}</strong><p class="meta">{s.where}</p><p>{s.note}</p></div>
// L133: This line ends the loop over sight facts above
// It closes the per sight card draw started above
// Past this point the sights branch wrap will close
// It adds no visual part on its own
          )}</For></>
// L134: This line picks the video page branch start
// It draws the tab row plus a plain box for videos
// The box will hold one line per video facts below
// It runs only when the asked arg means videos
        : a() === "videos" ? <><TabsBar active="videos" /><div><For each={D().videos}>{(v) => (
// L135: This line draws one video line with a link
// The link opens in a new tab with safe link guards
// Its words come from the video title facts
// Pressing it leaves this tool for the video page
            <p><a href={v.url} target="_blank" rel="noopener">{v.title}</a></p>
// L136: This line ends the loop over video facts above
// It also shuts the video box and shows a short note
// The note words come from the text lookup helper
// Past this point only the day fallback is left
          )}</For></div><p class="meta">{T("videosNote")}</p></>
// L137: This line is the last fallback to the day list
// When no branch matched it shows days with empty id
// This keeps unknown args from drawing a blank page
// It sits at the end of the long branch chain
        : <Days dayId={null} />}
// L138: This line closes the light wrap for main view
// It pairs with the wrap open near the main start
// Past this point the whole branch pick is complete
// The return will close right after this line
    </>
// L139: This line ends the return of the main view
// It pairs with the return open from above in main
// Control now goes back to the caller of main view
// No more markup belongs to main after this
  );
// L140: This line ends the main view block for this tool
// It closes the block that holds all small view parts
// Past this point main can be called by outer code
// It adds no draw on its own at run time
}
// L141: Blank line adds air after the main view ends
// It parts main logic from the meal card part next
// It helps the eye find the last helper part start
// It holds no code and does nothing at run time

// L142: This line starts the meal card list view part
// It takes a card list to draw one card per day
// Food and extra pages both reuse this same part
// It keeps meal markup in one shared place
function FoodCards({ cards }) {
// L143: This line opens the return of the meal card part
// What follows is the markup shown for meal cards
// The open mark pairs with a close mark below
// Nothing is drawn until the block closes
  return (
// L144: This line starts a loop over meal card facts
// One card will be drawn for each card in order
// The loop keeps markup short for any card count
// It reads cards passed in from the caller above
    <For each={cards}>{(f) => (
// L145: This line opens a plain box for one meal card
// Each loop turn draws one such card for one day
// The card will hold day head plus meal lines
// Style rules frame it as a small raised card
      <div class="card">
// L146: This line shows the meal card day in bold words
// It pulls the day words from the now loop card facts
// Bold helps the day stand out at the card top
// No link act happens on this line alone
        <strong>{f.day}</strong>
// L147: This line starts a loop over meals in one card
// One plain line will be drawn for each meal
// The loop keeps markup short for any meal count
// It reads meals from the now loop card facts
        <For each={f.meals}>{(m) => <p>{m}</p>}</For>
// L148: This line closes the plain box for one meal card
// It pairs with the card box open from above
// Past this point one full meal card is fully drawn
// The card loop will then move to the next card
      </div>
// L149: This line ends the loop over meal cards above
// It closes the per card draw started just above
// Past this point the meal card markup is near done
// It adds no visual part on its own
    )}</For>
// L150: This line ends the return of the meal card part
// It pairs with the return open from above in this part
// Control now goes back to the caller of this part
// No more markup belongs to meal cards after this
  );
// L151: This line ends the meal card view part block
// It is the last line of code in this whole file
// Past this point the file holds no more parts
// It adds no draw on its own at run time
}
