// L01: this line gathers view tools made elsewhere
// it lets the file reuse change tracking help
// it runs before anything else on the page
// think of it as laying out tools first
import { createSignal, For, Show } from "solid-js";
// L02: this line brings in the summary data helper
// it gives fresh facts for the lower blocks
// it keeps data work out of the view code
// think of it as fetching the daily notes
import { whatHappened } from "./dashboard.js";
// L03: this line brings in the clear all helper
// it marks every note as seen in one go
// it keeps update work out of the view code
// think of it as a done stamp for the list
import { markAllRead } from "./events.js";
// L04: this blank line adds breathing room in the file
// it splits the top supply lines from the main block
// it helps tired eyes see where setup ends
// think of it as a pause before the real work

// L05: this line starts the main view block
// it groups all the markup that follows below
// other files can reuse this whole block
// think of it as opening a new box
export function WhatHappened() {
// L06: this line makes a live data holder
// it starts with fresh facts from the helper
// it also makes a way to update those facts
// think of it as a whiteboard with a marker
  const [state, setState] = createSignal(whatHappened());
// L07: this line makes a small reload helper
// it asks for fresh facts when called
// it puts those fresh facts on the board
// think of it as a redo button in code form
  const refresh = () => setState(whatHappened());
// L08: this line starts the output description
// it tells what should show on screen
// everything after belongs to this output
// think of it as saying here is the page part
  return (
// L09: this line opens a grouped page block
// it wraps the headline list and button below
// it gives the block a style hook for layout
// think of it as a labeled tray holding items
    <section class="what-happened">
// L10: this line shows the big title text
// it reads the title from the live data
// it updates by itself when data changes
// think of it as the headline on top
      <h2>{state().headline}</h2>
// L11: this line shows content only when needed
// it checks if the list has any rows at all
// empty lists stay hidden from view here
// think of it as a gate that opens with data
      <Show when={state().items.length}>
// L12: this line starts a plain bullet list
// each row below becomes one list row
// it keeps the rows in tidy order
// think of it as ruling lines on paper
        <ul>
// L13: this line loops over all list rows
// it repeats the row markup for each entry
// it tracks changes as rows come and go
// think of it as stamping one row per note
          <For each={state().items}>
// L14: this line opens the per row pattern
// it names the single row used inside
// everything inside describes one row only
// think of it as a cookie cutter for rows
            {(item) => (
// L15: this line makes one single list row
// it picks a seen or new look per row
// seen rows look calm and new rows stand out
// think of it as coloring read and new apart
              <li class={item.read ? "read" : "unread"}>
// L16: this line shows the row title words
// it reads the title from the single row
// it sits inside the list row above
// think of it as the name tag on the row
                <span>{item.title}</span>
// L17: this line shows the row date and time
// it turns stored time into plain readable text
// it sits next to the title in the same row
// think of it as a small clock stamp
                <time>{new Date(item.ts).toLocaleString("de-DE")}</time>
// L18: this line closes the single list row
// it ends the row started a few lines up
// the title and time stay inside that row
// think of it as shutting the row box
              </li>
// L19: this line closes the per row pattern
// it ends the repeat rule for rows
// no more row copies happen past here
// think of it as putting the cutter away
            )}
// L20: this line ends the loop over rows
// it closes the repeat block from above
// the list now holds all made rows
// think of it as stopping the stamp run
          </For>
// L21: this line ends the bullet list
// it closes the list started a few lines up
// all rows are now wrapped together
// think of it as drawing the last list line
        </ul>
// L22: this line starts a press button
// more detail about the press sits below
// it will clear the new look from rows
// think of it as a doorbell plate waiting
        <button
// L23: this line listens for a press on the button
// it runs steps when the user taps it
// the steps are listed right below here
// think of it as wiring the doorbell wire
          onClick={() => {
// L24: this line marks every row as seen
// it updates the stored seen flags at once
// the screen still needs a reload after
// think of it as stamping all done together
            markAllRead();
// L25: this line reloads the view data
// it pulls fresh facts after the stamp step
// the list then shows the calm seen look
// think of it as wiping the board clean anew
            refresh();
// L26: this line ends the press steps block
// it closes the tap run started above
// no more tap steps follow past here
// think of it as capping the wire ends
          }}
// L27: this line ends the button opener tag
// it moves from setup into button content
// the words on the button come right next
// think of it as opening the lid to speak
        >
// L28: this line holds the words on the button
// it tells the user what the press will do
// the words mean all items are seen
// think of it as the label on the switch
          Alles gelesen
// L29: this line closes the press button
// it ends the button started a few lines up
// taps outside no longer hit the button
// think of it as closing the switch cover
        </button>
// L30: this line ends the gated list block
// it closes the show when rows exist rule
// what follows shows in other cases instead
// think of it as shutting the first gate
      </Show>
// L31: this line gates an extra help note
// it shows only when a note text exists
// empty notes stay hidden from view here
// think of it as a second small gate
      <Show when={state().hint}>
// L32: this line shows the small help note
// it reads the note text from live data
// it sits below the main list block
// think of it as a foot line whisper
        <p>{state().hint}</p>
// L33: this line ends the help note gate
// it closes the show when note exists rule
// nothing more in this gate past here
// think of it as shutting the second gate
      </Show>
// L34: this line closes the grouped page block
// it ends the tray opened near the top
// all titles lists and notes stay inside
// think of it as closing the tray lid
    </section>
// L35: this line ends the output description
// it closes the return started near the top
// the view block is now fully built
// think of it as signing off the page plan
  );
// L36: this line closes the main view block
// it ends the group opened at line five
// no more code belongs to this block
// think of it as shutting the outer box
}
