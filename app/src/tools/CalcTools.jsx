// L01: top note that lists what this file holds
// it sits at the very start of the file
// it helps a reader know what to find below
// it does not change how the code runs
/* Calculator / BMI / Bruch / Tokyo / Verbrauch / Wetter — ported from app.js tool views. */
// L02: brings in helpers for live updating values
// it takes two small tools from outside
// one holds a value and one loops a list
// this line runs before any view is made
import { createSignal, For } from "solid-js";
// L03: brings in math and text helpers from nearby
// it takes ready made rules for each small tool
// this keeps the views short and simple
// it runs right after the line above
import { CALC_OPS, calc, bmi, bruchText, tokyo, verbrauch, parseWetter, WETTER_SAMPLE } from "../logic.js";
// L04: blank line with no code or text
// it separates the top imports from below
// it gives the eye a small rest gap
// it does not affect how code runs

// L05: starts the first small tool view for math
// it opens a block that builds one form
// it shares that view with other files
// the name tells what the view is for
export function ViewCalc() {
// L06: makes a holder for the picked math choice
// it starts with the first choice picked
// one part reads it and one part sets it
// this drives the drop menu below
  const [op, setOp] = createSignal("1");
// L07: makes a holder for the first number text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the first number box
  const [a, setA] = createSignal("");
// L08: makes a holder for the second number text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the second number box
  const [b, setB] = createSignal("");
// L09: makes a holder for the answer text
// it starts empty with no value yet
// one part reads it and one part sets it
// this shows the final output below
  const [result, setResult] = createSignal("");
// L10: starts the output that this view will show
// it opens the markup block for this tool
// all the form parts sit inside it
// it ends a few lines below
  return (
// L11: opens a box that groups the form parts
// it gives the form a neat outer wrap
// all inputs and buttons sit inside
// it closes near the end of this view
    <div class="tool-form">
// L12: opens a drop menu for picking a choice
// it shows the current picked value
// picking a new item updates the holder
// it closes at the end of this line
      <select value={op()} onChange={(e) => setOp(e.target.value)}>
// L13: loops through the list of math choices
// it makes one small option per item
// each option shows number and name
// it sits inside the drop menu
        <For each={CALC_OPS}>{(o) => <option value={o[0]}>{o[0]}. {o[1]}</option>}</For>
// L14: closes the drop menu opened above
// it ends the list of choices here
// nothing else sits between these tags
// the form moves to inputs next
      </select>
// L15: adds a number box for the first value
// it shows a short hint with one letter
// typing here updates the first holder
// it takes only number style input
      <input type="number" placeholder="a" value={a()} onInput={(e) => setA(e.target.value)} />
// L16: adds a number box for the second value
// it shows a short hint with one letter
// typing here updates the second holder
// it takes only number style input
      <input type="number" placeholder="b" value={b()} onInput={(e) => setB(e.target.value)} />
// L17: adds a small press button to run math
// pressing it reads both number boxes
// it turns the texts to numbers then works
// it stores the answer as plain text
      <button onClick={() => setResult(String(calc(op(), parseFloat(a()), parseFloat(b()))))}>Run</button>
// L18: shows the answer text in a plain block
// it reads from the answer holder above
// it updates each time the answer changes
// it keeps spacing as typed
      <pre class="result">{result()}</pre>
// L19: closes the outer box for this form
// it ends the group started near the top
// no more form parts sit after it here
// only the view close follows
    </div>
// L20: ends the output block for this view
// it closes the open mark from near the top
// it hands the built form back to the caller
// one line for the view close follows
  );
// L21: closes the block for the math view
// it ends all the lines for this small tool
// the next line is left blank for space
// nothing runs on this line itself
}
// L22: blank line with no code or text
// it separates the math view from the next view
// it gives the eye a small rest gap
// it does not affect how code runs

// L23: starts the next small tool view for body size
// it opens a block that builds one form
// it shares that view with other files
// the name tells what the view is for
export function ViewBmi() {
// L24: makes a holder for the weight text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the weight box below
  const [w, setW] = createSignal("");
// L25: makes a holder for the height text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the height box below
  const [h, setH] = createSignal("");
// L26: makes a holder for the answer text
// it starts empty with no value yet
// one part reads it and one part sets it
// this shows the final output below
  const [result, setResult] = createSignal("");
// L27: starts the output that this view will show
// it opens the markup block for this tool
// all the form parts sit inside it
// it ends a few lines below
  return (
// L28: opens a box that groups the form parts
// it gives the form a neat outer wrap
// all inputs and buttons sit inside
// it closes near the end of this view
    <div class="tool-form">
// L29: adds a number box for weight in kilos
// it shows a short hint about weight
// typing here updates the weight holder
// it takes only number style input
      <input type="number" placeholder="weight kg" value={w()} onInput={(e) => setW(e.target.value)} />
// L30: adds a number box for height in meters
// it shows a short hint about height
// typing here updates the height holder
// it takes only number style input
      <input type="number" placeholder="height m" value={h()} onInput={(e) => setH(e.target.value)} />
// L31: adds a small press button to run the check
// pressing it reads weight and height boxes
// it turns the texts to numbers then works
// it stores the answer as plain text
      <button onClick={() => setResult(bmi(parseFloat(w()), parseFloat(h())))}>Run</button>
// L32: shows the answer text in a plain block
// it reads from the answer holder above
// it updates each time the answer changes
// it keeps spacing as typed
      <pre class="result">{result()}</pre>
// L33: closes the outer box for this form
// it ends the group started near the top
// no more form parts sit after it here
// only the view close follows
    </div>
// L34: ends the output block for this view
// it closes the open mark from near the top
// it hands the built form back to the caller
// one line for the view close follows
  );
// L35: closes the block for the body size view
// it ends all the lines for this small tool
// the next line is left blank for space
// nothing runs on this line itself
}
// L36: blank line with no code or text
// it separates the body view from the next view
// it gives the eye a small rest gap
// it does not affect how code runs

// L37: starts the next small tool view for fractions
// it opens a block that builds one form
// it shares that view with other files
// the name tells what the view is for
export function ViewBruch() {
// L38: makes a holder for the top part text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the top number box
  const [z, setZ] = createSignal("");
// L39: makes a holder for the bottom part text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the bottom number box
  const [n, setN] = createSignal("");
// L40: makes a holder for the answer text
// it starts empty with no value yet
// one part reads it and one part sets it
// this shows the final output below
  const [result, setResult] = createSignal("");
// L41: starts the output that this view will show
// it opens the markup block for this tool
// all the form parts sit inside it
// it ends a few lines below
  return (
// L42: opens a box that groups the form parts
// it gives the form a neat outer wrap
// all inputs and buttons sit inside
// it closes near the end of this view
    <div class="tool-form">
// L43: adds a number box for the top part
// it shows a short hint in the box
// typing here updates the top holder
// it takes only number style input
      <input type="number" placeholder="Zähler" value={z()} onInput={(e) => setZ(e.target.value)} />
// L44: adds a number box for the bottom part
// it shows a short hint in the box
// typing here updates the bottom holder
// it takes only number style input
      <input type="number" placeholder="Nenner" value={n()} onInput={(e) => setN(e.target.value)} />
// L45: adds a small press button to run the check
// pressing it reads top and bottom boxes
// it turns the texts to whole numbers first
// it stores the answer as plain text
      <button onClick={() => setResult(bruchText(parseInt(z(), 10) || 0, parseInt(n(), 10) || 1))}>Run</button>
// L46: shows the answer text in a plain block
// it reads from the answer holder above
// it updates each time the answer changes
// it keeps spacing as typed
      <pre class="result">{result()}</pre>
// L47: closes the outer box for this form
// it ends the group started near the top
// no more form parts sit after it here
// only the view close follows
    </div>
// L48: ends the output block for this view
// it closes the open mark from near the top
// it hands the built form back to the caller
// one line for the view close follows
  );
// L49: closes the block for the fraction view
// it ends all the lines for this small tool
// the next line is left blank for space
// nothing runs on this line itself
}
// L50: blank line with no code or text
// it separates the fraction view from next view
// it gives the eye a small rest gap
// it does not affect how code runs

// L51: starts the next small tool view for distance
// it opens a block that builds one form
// it shares that view with other files
// the name tells what the view is for
export function ViewTokyo() {
// L52: makes a holder for the distance text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the distance box below
  const [km, setKm] = createSignal("");
// L53: makes a holder for the answer text
// it starts empty with no value yet
// one part reads it and one part sets it
// this shows the final output below
  const [result, setResult] = createSignal("");
// L54: starts the output that this view will show
// it opens the markup block for this tool
// all the form parts sit inside it
// it ends a few lines below
  return (
// L55: opens a box that groups the form parts
// it gives the form a neat outer wrap
// all inputs and buttons sit inside
// it closes near the end of this view
    <div class="tool-form">
// L56: adds a number box for distance value
// it shows a short hint about distance
// typing here updates the distance holder
// it takes only number style input
      <input type="number" placeholder="km" value={km()} onInput={(e) => setKm(e.target.value)} />
// L57: adds a small press button to run the check
// pressing it reads the distance box
// it turns the text to a number then works
// it stores the answer as plain text
      <button onClick={() => setResult(tokyo(parseFloat(km())))}>Run</button>
// L58: shows the answer text in a plain block
// it reads from the answer holder above
// it updates each time the answer changes
// it keeps spacing as typed
      <pre class="result">{result()}</pre>
// L59: closes the outer box for this form
// it ends the group started near the top
// no more form parts sit after it here
// only the view close follows
    </div>
// L60: ends the output block for this view
// it closes the open mark from near the top
// it hands the built form back to the caller
// one line for the view close follows
  );
// L61: closes the block for the distance view
// it ends all the lines for this small tool
// the next line is left blank for space
// nothing runs on this line itself
}
// L62: blank line with no code or text
// it separates the distance view from next view
// it gives the eye a small rest gap
// it does not affect how code runs

// L63: starts the next small tool view for fuel use
// it opens a block that builds one form
// it shares that view with other files
// the name tells what the view is for
export function ViewVerbrauch() {
// L64: makes a holder for the first meter text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the first meter box
  const [p, setP] = createSignal("");
// L65: makes a holder for the second meter text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the second meter box
  const [n, setN] = createSignal("");
// L66: makes a holder for the fuel amount text
// it starts empty with no value yet
// one part reads it and one part sets it
// this feeds the fuel box below
  const [l, setL] = createSignal("");
// L67: makes a holder for the answer text
// it starts empty with no value yet
// one part reads it and one part sets it
// this shows the final output below
  const [result, setResult] = createSignal("");
// L68: starts the output that this view will show
// it opens the markup block for this tool
// all the form parts sit inside it
// it ends a few lines below
  return (
// L69: opens a box that groups the form parts
// it gives the form a neat outer wrap
// all inputs and buttons sit inside
// it closes near the end of this view
    <div class="tool-form">
// L70: adds a number box for the first meter
// it shows a short hint in the box
// typing here updates the first holder
// it takes only number style input
      <input type="number" placeholder="km vorher" value={p()} onInput={(e) => setP(e.target.value)} />
// L71: adds a number box for the second meter
// it shows a short hint in the box
// typing here updates the second holder
// it takes only number style input
      <input type="number" placeholder="km jetzt" value={n()} onInput={(e) => setN(e.target.value)} />
// L72: adds a number box for fuel amount
// it shows a short hint in the box
// typing here updates the fuel holder
// it takes only number style input
      <input type="number" placeholder="Liter" value={l()} onInput={(e) => setL(e.target.value)} />
// L73: adds a small press button to run the check
// pressing it reads all three boxes above
// it turns each text to a number then works
// it stores the answer as plain text
      <button onClick={() => setResult(verbrauch(parseFloat(p()), parseFloat(n()), parseFloat(l())))}>Run</button>
// L74: shows the answer text in a plain block
// it reads from the answer holder above
// it updates each time the answer changes
// it keeps spacing as typed
      <pre class="result">{result()}</pre>
// L75: closes the outer box for this form
// it ends the group started near the top
// no more form parts sit after it here
// only the view close follows
    </div>
// L76: ends the output block for this view
// it closes the open mark from near the top
// it hands the built form back to the caller
// one line for the view close follows
  );
// L77: closes the block for the fuel use view
// it ends all the lines for this small tool
// the next line is left blank for space
// nothing runs on this line itself
}
// L78: blank line with no code or text
// it separates the fuel view from the next view
// it gives the eye a small rest gap
// it does not affect how code runs

// L79: starts the last small tool view for weather text
// it opens a block that builds one form
// it shares that view with other files
// the name tells what the view is for
export function ViewWetter() {
// L80: makes a holder for the pasted text
// it starts filled with sample text
// one part reads it and one part sets it
// this feeds the large text box below
  const [text, setText] = createSignal(WETTER_SAMPLE);
// L81: makes a holder for the answer text
// it starts empty with no value yet
// one part reads it and one part sets it
// this shows the final output below
  const [result, setResult] = createSignal("");
// L82: starts a small helper that does the work
// it runs when the press button is used
// it reads the text holder and parses it
// it ends a few lines below
  function run() {
// L83: reads the pasted text and parses it
// it holds the parsed outcome in a small holder
// that holder has rows and error notes
// this line sits inside the helper
    const r = parseWetter(text());
// L84: starts to store the shown answer text
// it opens a call that sets the answer holder
// the built text spans the next few lines
// it closes a few lines below
    setResult(
// L85: turns each parsed row into one line
// it joins fields with a plain bar mark
// it joins all rows with line breaks
// more error text is added next
      r.records.map((x) => x.id + " | " + x.name + " | " + x.date + " | " + x.value).join("\n") +
// L86: adds error notes when some rows fail
// it adds a plain divider line for errors
// it joins all error notes with line breaks
// it adds nothing when there are no errors
        (r.errors.length ? "\n--- errors ---\n" + r.errors.join("\n") : "")
// L87: closes the store call for the answer
// it ends the text built in lines above
// the answer holder now has fresh text
// the helper still needs its close
    );
// L88: closes the small helper block
// it ends all the work steps above
// the view output follows next
// nothing runs on this line itself
  }
// L89: starts the output that this view will show
// it opens the markup block for this tool
// all the form parts sit inside it
// it ends a few lines below
  return (
// L90: opens a box that groups the form parts
// it gives the form a neat outer wrap
// all inputs and buttons sit inside
// it closes near the end of this view
    <div class="tool-form">
// L91: adds a large text box for pasting text
// it shows six rows and fifty cols wide
// typing here updates the text holder
// it takes many lines of plain text
      <textarea rows="6" cols="50" value={text()} onInput={(e) => setText(e.target.value)} />
// L92: adds a small press button to start work
// pressing it calls the helper above
// the button label tells what it will do
// it sits above the answer block
      <button onClick={run}>Parse + sort</button>
// L93: shows the answer text in a plain block
// it reads from the answer holder above
// it updates each time the answer changes
// it keeps spacing as typed
      <pre class="result">{result()}</pre>
// L94: closes the outer box for this form
// it ends the group started near the top
// no more form parts sit after it here
// only the view close follows
    </div>
// L95: ends the output block for this view
// it closes the open mark from near the top
// it hands the built form back to the caller
// one line for the view close follows
  );
// L96: closes the block for the last view
// it ends all the lines for this small tool
// it is the final line of the file
// nothing runs on this line itself
}
