// L001: this line notes the code came from older shared code.
// it tells the reader this file holds plain logic only.
// it helps future readers know the source was copied.
// it sets context before any real code starts.
// Pure logic ported verbatim from archive/app-static/tools.js (window.d5Tools).
// L002: this line defines a small rounding helper.
// it takes one number and keeps two decimal places.
// it is used later to clean up long decimals.
// it returns a plain number result.
export function r2(x) { return Math.round(x * 100) / 100; }
// L003: this blank line adds space for easy reading.
// it separates the rounding helper from the next part.
// it gives the eye a short rest between blocks.
// it holds no code and does nothing on its own.

// L004: this line starts a list of math choices.
// it names the list used by the menu later.
// it opens the list and more rows follow.
// it holds pairs of ids names and input counts.
export const CALC_OPS = [
// L005: this line lists the first three menu entries.
// it covers add subtract and multiply actions.
// each entry has an id a name and a count.
// the count tells how many inputs are needed.
  ["1", "Addition", 2], ["2", "Subtraction", 2], ["3", "Multiplication", 2],
// L006: this line lists the next three menu entries.
// it covers divide power and square root actions.
// each entry again has id name and input count.
// single input actions need only one number.
  ["4", "Division", 2], ["5", "Power", 2], ["6", "Square Root", 1],
// L007: this line lists three more single input actions.
// it covers factorial sine and cosine actions.
// sine and cosine here use degree values.
// each entry keeps the same simple shape.
  ["7", "Factorial", 1], ["8", "Sine (degrees)", 1], ["9", "Cosine (degrees)", 1],
// L008: this line lists tangent and log actions.
// tangent also uses degree values here.
// the two log forms use base ten and base e.
// all three need only one input number.
  ["10", "Tangent (degrees)", 1], ["11", "Log10", 1], ["12", "Natural Log", 1],
// L009: this line lists three simple number helpers.
// it covers absolute value floor and ceiling.
// each one cleans up a single number.
// floor goes down and ceiling goes up.
  ["13", "Absolute Value", 1], ["14", "Floor", 1], ["15", "Ceiling", 1],
// L010: this line lists modulo percent and square.
// modulo needs two numbers to work.
// percent turns a number into hundredths.
// square multiplies a number by itself.
  ["16", "Modulo", 2], ["17", "Percentage", 1], ["18", "Square", 1],
// L011: this line lists cube inverse and exp actions.
// cube multiplies a number by itself twice.
// inverse flips a number to one over it.
// exp raises e to the given power.
  ["19", "Cube", 1], ["20", "Inverse", 1], ["21", "Exponential", 1],
// L012: this line lists angle change actions.
// one way turns degrees into radian units.
// the other way turns radians into degrees.
// both need only one input number.
  ["22", "Degrees to Radians", 1], ["23", "Radians to Degrees", 1],
// L013: this line lists the last two menu entries.
// one finds the long side of a right triangle.
// the other finds a number in a known series.
// the list ends on the next line.
  ["24", "Hypotenuse", 2], ["25", "Fibonacci", 1],
// L014: this line closes the menu list.
// it ends the block started above.
// no more entries follow after this.
// the list is now ready for use.
];
// L015: this blank line separates blocks for clarity.
// it sits between the menu list and helpers.
// it makes the file easier to scan.
// it holds no code itself.

// L016: this line starts a factorial helper.
// it takes one number as input.
// the body below will loop and multiply.
// the open line shows the input name only.
export function factorial(a) {
// L017: this line drops any decimal part.
// it turns the input into a whole number.
// whole numbers are needed for the loop.
// it updates the input value in place.
  a = Math.trunc(a);
// L018: this line guards against negative input.
// it returns a short error message in that case.
// negative values have no factorial result.
// it stops early before the loop starts.
  if (a < 0) return "Error: Cannot calculate factorial of negative number";
// L019: this line guards against very large input.
// it returns a short error message in that case.
// huge values would overflow the result.
// it stops early to avoid bad output.
  if (a > 170) return "Error: Cannot calculate factorial above 170";
// L020: this line handles the zero case.
// zero factorial is defined as one.
// it returns one right away.
// no loop is needed for this case.
  if (a === 0) return 1;
// L021: this line starts the running total at one.
// the loop below will grow this value.
// one is the safe start for multiply steps.
// it uses a short local name for speed.
  let r = 1;
// L022: this line loops from two up to the input.
// each pass multiplies the running total.
// it builds the factorial step by step.
// it ends with the full product stored.
  for (let i = 2; i <= a; i++) r *= i;
// L023: this line returns the final product.
// it sends the running total back to the caller.
// the caller gets a plain number.
// this ends the helper successfully.
  return r;
// L024: this line closes the factorial helper.
// it ends the block opened above.
// all paths above return or fall here.
// the next line starts a new helper.
}
// L025: this line starts a number series helper.
// it takes one number as input.
// the body below builds the series value.
// the open line shows the input name only.
export function fibonacci(n) {
// L026: this line drops any decimal part.
// it turns the input into a whole number.
// whole numbers are needed for counting steps.
// it updates the input value in place.
  n = Math.trunc(n);
// L027: this line guards against bad small input.
// it returns a short error message in that case.
// the series needs a positive position.
// it stops early before more work.
  if (n <= 0) return "Error: Input must be positive";
// L028: this line guards against very large input.
// it returns a short error message in that case.
// huge positions would take too long to build.
// it stops early to avoid bad output.
  if (n > 1000) return "Error: Input must be 1000 or less";
// L029: this line handles the first two positions.
// both of them have the value one.
// it returns one right away.
// no loop is needed for this case.
  if (n === 1 || n === 2) return 1;
// L030: this line sets the first two series values.
// both start at one for the build up.
// they will move forward in the loop.
// it prepares the state for later steps.
  let a = 1, b = 1;
// L031: this line loops to build the series value.
// each pass adds the last two numbers.
// the two stored values shift forward.
// it ends with the wanted position stored.
  for (let i = 3; i <= n; i++) { const t = a + b; a = b; b = t; }
// L032: this line returns the series value.
// it sends the last stored number back.
// the caller gets a plain number.
// this ends the helper successfully.
  return b;
// L033: this line closes the series helper.
// it ends the block opened above.
// all paths above return or fall here.
// the next line starts a new helper.
}
// L034: this line starts the main choice helper.
// it takes a choice id and two numbers.
// the body below picks one math action.
// the open line shows all three inputs.
export function calc(op, a, b) {
// L035: this line starts a choice check.
// it looks at the choice id value.
// each branch below handles one id.
// it routes to the right math action.
  switch (op) {
// L036: this line handles add subtract multiply.
// each small branch returns its result.
// add sums the two inputs.
// subtract and multiply work the same way.
    case "1": return a + b; case "2": return a - b; case "3": return a * b;
// L037: this line handles divide with a guard.
// zero divisor returns a short error message.
// otherwise it divides the first by the second.
// it keeps divide by zero from breaking.
    case "4": return b === 0 ? "Error: Division by zero" : a / b;
// L038: this line handles power action.
// it raises the first number to the second.
// it uses the built in power helper.
// it returns a plain number result.
    case "5": return Math.pow(a, b);
// L039: this line handles square root with a guard.
// negative input returns a short error message.
// otherwise it returns the square root value.
// it avoids bad input for this action.
    case "6": return a < 0 ? "Error: Cannot calculate square root of negative number" : Math.sqrt(a);
// L040: this line handles the factorial choice.
// it calls the factorial helper above.
// it passes the first input along.
// it returns whatever that helper returns.
    case "7": return factorial(a);
// L041: this line handles sine in degrees.
// it turns degrees into radian units first.
// then it finds the sine value.
// it returns a plain number result.
    case "8": return Math.sin(a * Math.PI / 180);
// L042: this line handles cosine in degrees.
// it turns degrees into radian units first.
// then it finds the cosine value.
// it returns a plain number result.
    case "9": return Math.cos(a * Math.PI / 180);
// L043: this line handles tangent in degrees.
// it turns degrees into radian units first.
// then it finds the tangent value.
// it returns a plain number result.
    case "10": return Math.tan(a * Math.PI / 180);
// L044: this line handles base ten log with guard.
// bad input returns a short error message.
// otherwise it returns the base ten log.
// it needs a positive input number.
    case "11": return a <= 0 ? "Error: Cannot calculate log of non-positive number" : Math.log10(a);
// L045: this line handles natural log with guard.
// bad input returns a short error message.
// otherwise it returns the natural log value.
// it needs a positive input number.
    case "12": return a <= 0 ? "Error: Cannot calculate log of non-positive number" : Math.log(a);
// L046: this line handles absolute value.
// it drops the sign from the input.
// negative becomes positive here.
// it returns a plain number result.
    case "13": return Math.abs(a);
// L047: this line handles floor and ceiling.
// floor rounds down to whole number.
// ceiling rounds up to whole number.
// both return plain number results.
    case "14": return Math.floor(a); case "15": return Math.ceil(a);
// L048: this line handles remainder with a guard.
// zero divisor returns a short error message.
// otherwise it returns the division remainder.
// it keeps divide by zero from breaking.
    case "16": return b === 0 ? "Error: Division by zero" : a % b;
// L049: this line handles percent square and cube.
// percent divides the input by one hundred.
// square multiplies the input by itself.
// cube multiplies it by itself twice.
    case "17": return a / 100; case "18": return a * a; case "19": return a * a * a;
// L050: this line handles inverse with a guard.
// zero input returns a short error message.
// otherwise it returns one over the input.
// it keeps divide by zero from breaking.
    case "20": return a === 0 ? "Error: Division by zero" : 1 / a;
// L051: this line handles exponential action.
// it raises e to the given input.
// it uses the built in exp helper.
// it returns a plain number result.
    case "21": return Math.exp(a);
// L052: this line handles angle changes both ways.
// one branch turns degrees into radians.
// the other turns radians into degrees.
// both return plain number results.
    case "22": return a * Math.PI / 180; case "23": return a * 180 / Math.PI;
// L053: this line handles right triangle long side.
// it uses the two short sides as inputs.
// it uses the built in hypot helper.
// it returns a plain number result.
    case "24": return Math.hypot(a, b);
// L054: this line handles the series choice.
// it calls the series helper defined above.
// it passes the first input along.
// it returns whatever that helper returns.
    case "25": return fibonacci(a);
// L055: this line handles unknown choice ids.
// it returns a short hint message.
// it tells the caller to pick one to twenty five.
// it catches all ids not listed above.
    default: return "Invalid choice. Please choose a number between 1 and 25.";
// L056: this line closes the choice check.
// it ends the branch block opened above.
// no more branches follow after this.
// the helper ends on the next line.
  }
// L057: this line closes the main choice helper.
// it ends the block opened above.
// all branches above return or fall here.
// the next line starts a new section.
}
// L058: this blank line separates blocks for clarity.
// it sits between math and body mass parts.
// it makes the file easier to scan.
// it holds no code itself.

// L059: this line starts a body mass helper.
// it takes weight and height as inputs.
// the body below finds the mass value.
// the open line shows both input names.
export function bmi(weight, height) {
// L060: this line guards against bad body inputs.
// it checks that both inputs are positive.
// bad input returns a short user message.
// the message uses words for the user to read.
  if (!(weight > 0) || !(height > 0)) return "Gewicht und Grösse müssen positive Werte sein.";
// L061: this line finds the body mass value.
// it divides weight by height squared.
// the result is stored in a short local name.
// it is a plain number for now.
  const v = weight / (height * height);
// L062: this line starts picking a weight group.
// low values map to the lightest group.
// the full choice spans the next two lines.
// it stores the group word for later use.
  const cat = v < 18.5 ? "Untergewicht"
// L063: this line checks the middle weight group.
// values under twenty five fall here.
// it is the second step in the chain.
// it keeps the chain easy to read.
    : v < 25 ? "Normalgewicht"
// L064: this line ends the weight group chain.
// higher values map to heavier groups.
// the last word covers the highest range.
// it finishes the group pick statement.
    : v < 30 ? "Übergewicht" : "Adipositas";
// L065: this line builds the result message.
// it shows the value with two decimals.
// it adds the group word at the end.
// it returns the full text to the caller.
  return "Ihr BMI beträgt: " + v.toFixed(2) + "\nSie haben: " + cat;
// L066: this line closes the body mass helper.
// it ends the block opened above.
// all paths above return or fall here.
// the next line starts a new section.
}
// L067: this blank line separates blocks for clarity.
// it sits between body mass and fraction parts.
// it makes the file easier to scan.
// it holds no code itself.

// L068: this line starts a common divisor helper.
// it takes two numbers as inputs.
// the body below shrinks them in a loop.
// the open line shows both input names.
export function gcd(a, b) {
// L069: this line drops any negative signs.
// both inputs become positive values.
// positive values keep the loop simple.
// it updates both inputs in place.
  a = Math.abs(a); b = Math.abs(b);
// L070: this line loops to find the divisor.
// each pass keeps the remainder for next step.
// the two values shift until none remains.
// it ends with the answer in the first value.
  while (b) { const t = a % b; a = b; b = t; }
// L071: this line returns the divisor value.
// it sends the found number back.
// it falls back to one if empty.
// this ends the helper successfully.
  return a || 1;
// L072: this line closes the divisor helper.
// it ends the block opened above.
// the result was returned just above.
// the next line starts a new helper.
}
// L073: this line starts a fraction text helper.
// it takes top and bottom numbers.
// the body below shortens the fraction.
// the open line shows both input names.
export function bruchText(z, n) {
// L074: this line finds the common divisor.
// it guards the bottom against zero.
// zero bottom is treated as one.
// it stores the divisor for later use.
  const g = gcd(z, n === 0 ? 1 : n);
// L075: this line guards the bottom number.
// zero becomes one to avoid bad math.
// other values pass through unchanged.
// it stores the safe bottom value.
  const nn = n === 0 ? 1 : n;
// L076: this line builds the fraction text.
// both parts are divided by the divisor.
// it joins them with a slash and spaces.
// it returns the full text to the caller.
  return (z / g) + " / " + (nn / g);
// L077: this line closes the fraction text helper.
// it ends the block opened above.
// the result was returned just above.
// the next line starts a new section.
}
// L078: this blank line separates blocks for clarity.
// it sits between fraction and fare parts.
// it makes the file easier to scan.
// it holds no code itself.

// L079: this line starts a fare helper.
// it takes a travel length as input.
// the body below picks prices by length.
// the open line shows the input name only.
export function tokyo(km) {
// L080: this line guards against bad length input.
// it checks that the length is positive.
// bad input returns a short user message.
// it stops early before price steps.
  if (!(km > 0)) return "Bitte eine positive Strecke eingeben.";
// L081: this line picks the adult fare by length.
// longer trips map to higher fare steps.
// five steps cover short to long trips.
// it stores the picked fare for later use.
  const adult = km <= 6 ? 170 : km <= 11 ? 200 : km <= 19 ? 250 : km <= 27 ? 290 : 320;
// L082: this line finds the child fare value.
// it halves the adult fare first.
// then it rounds up to even tens.
// it stores the child fare for later use.
  const child = Math.ceil((adult / 2) / 10) * 10;
// L083: this line builds the fare result message.
// it shows length and both fare values.
// it uses line breaks to split the parts.
// it returns the full text to the caller.
  return "Der Fahrpreis für " + km + " km beträgt:\nErwachsene: " + adult + " Yen\nKinder: " + child + " Yen";
// L084: this line closes the fare helper.
// it ends the block opened above.
// the result was returned just above.
// the next line starts a new section.
}
// L085: this blank line separates blocks for clarity.
// it sits between fare and fuel use parts.
// it makes the file easier to scan.
// it holds no code itself.

// L086: this line starts a fuel use helper.
// it takes old and new distance plus fuel.
// the body below finds use per hundred.
// the open line shows all three inputs.
export function verbrauch(previous, now, litres) {
// L087: this line finds the trip length.
// it subtracts old distance from new.
// the result is stored for later math.
// it is a plain number for now.
  const dist = now - previous;
// L088: this line guards against bad distance.
// it checks that the trip length grew.
// bad input returns a short user message.
// it stops early before more math.
  if (!(dist > 0)) return "Der Kilometerstand muss steigen (jetzt > vorher).";
// L089: this line guards against bad fuel input.
// fuel must be zero or more here.
// bad input returns a short user message.
// it stops early before more math.
  if (!(litres >= 0)) return "Die getankte Menge muss 0 oder mehr sein.";
// L090: this line builds the fuel use message.
// it uses the rounding helper for clean output.
// it shows use per one hundred length units.
// it returns the full text to the caller.
  return "Der durchschnittliche Verbrauch beträgt " + r2(litres / dist * 100).toFixed(2) + " Liter pro 100 Kilometer.";
// L091: this line closes the fuel use helper.
// it ends the block opened above.
// the result was returned just above.
// the next line starts a new section.
}
// L092: this blank line separates blocks for clarity.
// it sits between fuel use and pattern parts.
// it makes the file easier to scan.
// it holds no code itself.

// L093: this line defines a line match pattern.
// it matches id name date and value parts.
// pipes split the four parts in each line.
// it is used by the weather parser below.
const PAT = /^\s*(\d+)\s*\|\s*([^|]+)\s*\|\s*([\d-]+)\s*\|\s*([\d.]+)\s*$/;
// L094: this line starts a weather text parser.
// it takes a block of text as input.
// the body below splits and checks each line.
// the open line shows the input name only.
export function parseWetter(text) {
// L095: this line prepares two empty lists.
// one list will hold good records.
// the other will hold error messages.
// both start empty and grow below.
  const out = [], errors = [];
// L096: this line loops over each text line.
// it splits the input on line breaks.
// each line gets its position number.
// the body below checks one line at a time.
  text.split(/\r?\n/).forEach((line, i) => {
// L097: this line skips empty lines.
// blank lines add nothing to the output.
// it returns early from this pass only.
// the loop then moves to the next line.
    if (!line.trim()) return;
// L098: this line tests the line with the pattern.
// it tries to match the four expected parts.
// a good match gives groups for later use.
// a bad match gives a null value here.
    const m = PAT.exec(line);
// L099: this line handles lines that do not match.
// it records the line number and content.
// the message uses words for the user to read.
// it then moves on to the next line.
    if (!m) { errors.push("Zeile " + (i + 1) + " ungültig: " + line); return; }
// L100: this line stores a good parsed record.
// it turns number parts into real numbers.
// it trims extra space from the name part.
// it adds the record to the good list.
    out.push({ id: parseInt(m[1], 10), name: m[2].trim(), date: m[3], value: parseFloat(m[4]) });
// L101: this line ends the per line loop.
// it closes the loop opened above.
// all lines have been visited by now.
// the code below will sort the results.
  });
// L102: this line starts sorting the good records.
// it compares two records at a time.
// the rules below decide the order.
// the sort runs before the return.
  out.sort((a, b) => {
// L103: this line sorts by id first.
// smaller ids come before larger ids.
// if ids differ this decides the order.
// if ids match later rules apply.
    if (a.id !== b.id) return a.id - b.id;
// L104: this line sorts by date next.
// newer dates come before older dates.
// it only runs when ids are equal.
// it returns one or minus one.
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
// L105: this line sorts by name last.
// it uses plain word order for names.
// it only runs when id and date match.
// equal names return zero here.
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
// L106: this line ends the sort block.
// it closes the sort opened above.
// the list is now in final order.
// the code below returns the outcome.
  });
// L107: this line returns both result lists.
// one list holds good records.
// the other holds error messages.
// the caller gets both at once.
  return { records: out, errors };
// L108: this line closes the weather parser.
// it ends the block opened above.
// the result was returned just above.
// the next line holds sample data.
}
// L109: this line holds sample input text.
// it shows three sample data lines.
// each line has id name date and value.
// it helps test the parser by hand.
export const WETTER_SAMPLE = "42 | Müller | 2025-11-01 | 123.45\n7  | Schmidt| 2024-06-20 |  98.00\n42 | Mueller| 2025-11-02 | 123.50";
// L110: this blank line separates blocks for clarity.
// it sits between sample data and pseudo parts.
// it makes the file easier to scan.
// it holds no code itself.

// L111: this line notes the pseudo code helper source.
// it tells the reader this part is borrowed.
// it sets context for the code below.
// it holds no runnable code itself.
/* Pseudocode interpreter (from archive/app-static/mc-tools.js viewPseudo). */
// L112: this line starts a pseudo code runner.
// it takes a block of source text.
// the body below runs one line at a time.
// the open line shows the input name only.
export function runPseudo(src) {
// L113: this line prepares two empty stores.
// one store holds named number values.
// the other collects output lines.
// both start empty and grow below.
  const vars = {}, res = [];
// L114: this line starts a single line runner.
// it takes one pseudo line as input.
// the body below handles set add print.
// it is used for each plain line.
  function exec(line) {
// L115: this line splits a line into words.
// it trims extra space first.
// then it splits on gaps between words.
// the parts are stored for checks below.
    const p = line.trim().split(/\s+/);
// L116: this line handles the set command.
// it stores a number under a given name.
// bad numbers fall back to zero here.
// it updates the named value store.
    if (p[0] === "SET") vars[p[1]] = parseFloat(p[2]) || 0;
// L117: this line handles the add command.
// it adds a number to a stored value.
// missing values start from zero here.
// it updates the named value store.
    else if (p[0] === "ADD") vars[p[1]] = (vars[p[1]] || 0) + (parseFloat(p[2]) || 0);
// L118: this line handles the print command.
// known names print their stored value.
// unknown input prints the raw words.
// it adds the result to the output list.
    else if (p[0] === "PRINT") res.push(vars[p[1]] !== undefined ? String(vars[p[1]]) : p.slice(1).join(" "));
// L119: this line ends the single line runner.
// it closes the helper opened above.
// all three commands are handled above.
// the code below prepares the main loop.
  }
// L120: this line splits source into lines.
// it breaks on each line break mark.
// each entry holds one source line.
// the list is used by the loop below.
  const lines = src.split("\n");
// L121: this line starts a position counter.
// it begins at zero for the first line.
// it will move forward through the list.
// it tracks where the runner is now.
  let i = 0;
// L122: this line starts the main run loop.
// it visits each source line in order.
// it stops after the last line.
// the body below handles loop blocks.
  while (i < lines.length) {
// L123: this line splits the current line.
// it trims extra space first.
// then it splits on gaps between words.
// the parts tell which command is next.
    const t = lines[i].trim().split(/\s+/);
// L124: this line checks for a loop start.
// loop blocks repeat the indented lines.
// it opens the branch for loop handling.
// plain lines go to the other branch.
    if (t[0] === "LOOP") {
// L125: this line reads the repeat count.
// bad counts fall back to one here.
// it turns the text into a whole number.
// it stores the count for the loop below.
      const n = parseInt(t[1], 10) || 1;
// L126: this line guards against huge loops.
// very large counts return a user message.
// the cap keeps run time safe here.
// it stops early before doing work.
      if (n > 10000) return "LOOP ist auf maximal 10000 Wiederholungen begrenzt.";
// L127: this line prepares an empty body list.
// it will hold the indented loop lines.
// the list starts empty and grows below.
// it keeps loop content apart for repeats.
      const body = [];
// L128: this line moves past the loop start.
// it points to the first body line.
// the collect step below starts here.
// it prepares to gather the body.
      i++;
// L129: this line gathers indented body lines.
// it keeps lines that start with space.
// each such line joins the body list.
// it stops at the first plain line.
      while (i < lines.length && /^\s/.test(lines[i])) { body.push(lines[i]); i++; }
// L130: this line runs the body many times.
// it repeats once per requested count.
// each pass runs every body line in order.
// it uses the single line runner above.
      for (let k = 0; k < n; k++) body.forEach(exec);
// L131: this line handles plain non loop lines.
// it runs the current line once.
// then it moves to the next line.
// it closes the loop branch choice.
    } else { exec(lines[i]); i++; }
// L132: this line ends the main run loop.
// it closes the loop opened above.
// all source lines have been visited.
// the code below returns the output.
  }
// L133: this line returns the collected output.
// it joins output lines with line breaks.
// empty output gives a short note instead.
// the caller gets plain text back.
  return res.join("\n") || "(keine Ausgabe)";
// L134: this line closes the pseudo code runner.
// it ends the block opened above.
// the result was returned just above.
// the next line starts a new section.
}
// L135: this blank line separates blocks for clarity.
// it sits between pseudo and dice parts.
// it makes the file easier to scan.
// it holds no code itself.

// L136: this line starts a dice roll helper.
// it takes count and side inputs.
// the body below builds a roll list.
// the open line shows both input names.
export function rollDice(count, sides) {
// L137: this line cleans the count input.
// it drops any decimal part.
// whole numbers are needed for looping.
// it updates the count in place.
  count = Math.trunc(count);
// L138: this line cleans the side input.
// it drops any decimal part.
// whole numbers are needed for range math.
// it updates the side value in place.
  sides = Math.trunc(sides);
// L139: this line guards the count low end.
// counts below one become one.
// at least one roll always happens.
// it fixes bad small input here.
  if (!(count >= 1)) count = 1;
// L140: this line guards the count high end.
// counts above one hundred become one hundred.
// the cap keeps run time safe here.
// it fixes bad large input here.
  if (count > 100) count = 100;
// L141: this line guards the side low end.
// bad small values become six.
// six is the common dice default.
// it fixes bad small input here.
  if (!(sides >= 2)) sides = 6;
// L142: this line guards the side high end.
// sides above one thousand become one thousand.
// the cap keeps the range sane here.
// it fixes bad large input here.
  if (sides > 1000) sides = 1000;
// L143: this line prepares an empty roll list.
// it will hold one number per roll.
// the list starts empty and grows below.
// it keeps all results in order.
  const rolls = [];
// L144: this line rolls the dice in a loop.
// each pass adds one random roll.
// rolls fall between one and side count.
// it fills the list fully by the end.
  for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * sides));
// L145: this line returns the roll list.
// it sends all rolled numbers back.
// the caller gets a plain list.
// this ends the helper successfully.
  return rolls;
// L146: this line closes the dice roll helper.
// it ends the block opened above.
// the result was returned just above.
// the next line starts a new helper.
}
// L147: this blank line separates blocks for clarity.
// it sits between dice roll and total parts.
// it makes the file easier to scan.
// it holds no code itself.

// L148: this line starts a dice total helper.
// it takes a list of rolls as input.
// the body below adds them together.
// the open line shows the input name only.
export function diceTotal(rolls) {
// L149: this line starts the total at zero.
// each roll will add to this value.
// zero is the safe start for sums.
// it prepares the sum for the loop.
  let total = 0;
// L150: this line adds each roll to the total.
// it visits every entry in order.
// each value grows the running sum.
// it ends with the full sum stored.
  rolls.forEach((r) => { total += r; });
// L151: this line returns the total sum.
// it sends the added value back.
// the caller gets a plain number.
// this ends the helper successfully.
  return total;
// L152: this line closes the dice total helper.
// it ends the block opened above.
// the result was returned just above.
// it is the last line of the file.
}
