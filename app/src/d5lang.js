// L01: this line opens the main run unit.
// it takes one text input to read.
// it sets up work for later lines.
// the rest of the file lives inside it.
export function runD5Lang(source) {
// L02: this line makes a fresh store for names.
// it starts empty with nothing inside.
// later lines add and change entries here.
// it lasts for the whole run.
  const vars = {};
// L03: this line makes a fresh list for results.
// it starts empty with no items.
// later lines push text here in order.
// it is sent back at the end.
  const output = [];
// L04: this line cuts the input into lines.
// it breaks on each line end mark.
// each piece keeps one source line.
// the run walks this list in order.
  const lines = source.split("\n");
// L05: this line makes a spot marker.
// it starts at zero for the first line.
// it moves forward as lines are read.
// it shows which line is next.
  let i = 0;
// L06: this line opens a small read unit.
// it takes one input part to look at.
// it turns that part into plain data.
// other parts of the file call it.
  function value(token) {
// L07: this line deals with a lost input.
// if no input was given it ends early.
// it gives back an empty text piece.
// this keeps later steps safe.
    if (token === undefined) return "";
// L08: this line cleans up the given text.
// it drops space from both ends.
// it keeps the short form for next steps.
// it stores it in a short lived place.
    const t = token.trim();
// L09: this line finds quoted text parts.
// if both ends have marks it strips them.
// it gives back the inner text alone.
// this keeps words as plain words.
    if (t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1);
// L10: this line looks in the name store.
// if the short text matches a saved name.
// it gives back the saved entry.
// this lets names stand for values.
    if (t in vars) return vars[t];
// L11: this line tries to make a number.
// it reads the short text as a count.
// if it looks like digits it becomes one.
// if not it stays marked as not a number.
    const n = Number(t);
// L12: this line picks text or number.
// if the count try did not work.
// it gives back the short text.
// if not it gives back the number.
    return Number.isNaN(n) ? t : n;
// L13: this line ends the small read unit.
// it closes the block started above.
// no more steps belong to that unit.
// the next line starts fresh work.
  }
// L14: this line opens a small test unit.
// it takes one test phrase to check.
// it will say yes or no for that phrase.
// other parts call it for branch moves.
  function condition(expr) {
// L15: this line looks for a compare shape.
// it splits left part sign and right part.
// it notes which sign was used.
// a miss means it is not a compare.
    const m = expr.match(/^(\S+)\s*(==|!=|<=|>=|<|>)\s*(\S+)$/);
// L16: this line deals with a plain phrase.
// if no compare shape was found.
// it reads the phrase as plain data.
// then it turns that data into yes or no.
    if (!m) return Boolean(value(expr));
// L17: this line reads the left side part.
// it turns that part into plain data.
// it keeps it for the compare below.
// left side is now ready to use.
    const a = value(m[1]);
// L18: this line reads the right side part.
// it turns that part into plain data.
// it keeps it for the compare below.
// right side is now ready to use.
    const b = value(m[3]);
// L19: this line checks if both sides match.
// if the sign asks for same it tests same.
// it gives back yes when they match.
// if not it moves to the next test.
    if (m[2] === "==") return a == b;
// L20: this line checks for a mismatch.
// if the sign asks for not same it tests that.
// it gives back yes when they differ.
// if not it moves to the next test.
    if (m[2] === "!=") return a != b;
// L21: this line checks less than.
// it tests if left is smaller than right.
// it gives back yes when that holds.
// if not it moves to the next test.
    if (m[2] === "<") return a < b;
// L22: this line checks more than.
// it tests if left is larger than right.
// it gives back yes when that holds.
// if not it moves to the next test.
    if (m[2] === ">") return a > b;
// L23: this line checks less or same.
// it tests if left is not larger than right.
// it gives back yes when that holds.
// if not it moves to the next test.
    if (m[2] === "<=") return a <= b;
// L24: this line ends with more or same test.
// what is left can only be that last case.
// it gives back yes when left fits it.
// if not it gives back no.
    return a >= b;
// L25: this line ends the small test unit.
// it closes the block started above.
// no more steps belong to that unit.
// the next line starts fresh work.
  }
// L26: this line opens a skip ahead unit.
// it is used when a branch is not taken.
// it moves past lines to the right end.
// other parts call it to jump forward.
  function skipBlock() {
// L27: this line starts a depth count at one.
// it marks one open block to close.
// nested opens will raise this count.
// close marks will lower it again.
    let depth = 1;
// L28: this line loops while blocks stay open.
// it stops when the count drops to zero.
// it also stops at the end of lines.
// each pass reads one more line.
    while (i < lines.length && depth > 0) {
// L29: this line reads the now pointed line.
// it drops space from both ends.
// it keeps the clean form for tests.
// the spot marker is not moved yet.
      const l = lines[i].trim();
// L30: this line finds nested block starts.
// if the clean line opens a new block.
// it raises the depth count by one.
// this keeps nested blocks in step.
      if (l.startsWith("MACH-ES-FÜR-DIE-METRIKEN") || l.startsWith("BLEIB-BIS-ZUM-SPRINT-ENDE")) depth++;
// L31: this line finds block end marks.
// if the clean line closes a block.
// it lowers the depth count by one.
// this moves toward the right end.
      if (l === "DAS HÄTTE EINE EMAIL SEIN KÖNNEN" || l === "BOY, DU HAST KI-VERBOT") depth--;
// L32: this line moves the spot marker on.
// it steps past the line just read.
// this keeps the loop moving forward.
// the next pass reads the next line.
      i++;
// L33: this line ends the skip loop.
// it closes the while opened above.
// no more steps repeat for skipping.
// the next line leaves the skip unit.
    }
// L34: this line ends the skip ahead unit.
// it closes the block started above.
// no more steps belong to that unit.
// the next line starts fresh work.
  }
// L35: this line starts the main line walk.
// it runs while lines remain to read.
// each pass deals with one line.
// it ends when the spot hits the end.
  while (i < lines.length) {
// L36: this line reads the now pointed line.
// it drops space from both ends.
// it keeps the clean form for tests.
// the spot is still on this line.
    const line = lines[i].trim();
// L37: this line moves the spot marker on.
// it steps past the line just read.
// later jumps use this new spot.
// the next test uses the clean line.
    i++;
// L38: this line skips empty and note lines.
// if the clean line has no text it skips.
// if it is marked as a note it skips.
// it moves on to the next line.
    if (!line || line.startsWith("//")) continue;
// L39: this line tests for one fixed phrase.
// if the clean line matches that phrase.
// it starts the steps for that phrase.
// the next lines push that same phrase.
    if (line === "SHINE, LITTLE BOY, SHINE") {
// L40: this line adds that fixed phrase.
// it puts the same words in results.
// order in results keeps run order.
// this keeps the phrase in the output.
      output.push("SHINE, LITTLE BOY, SHINE");
// L41: this line jumps to the next line.
// it ends work for the now line.
// it skips the tests placed below.
// the main walk starts the next pass.
      continue;
// L42: this line ends that phrase block.
// it closes the test opened above.
// no more steps belong to that test.
// the next line tries the next test.
    }
// L43: this line tests for one plain stop phrase.
// if the clean line matches that phrase.
// it breaks out of the main walk.
// no more lines are read after it.
    if (line === "BOY, DU HAST KI-VERBOT") break;
// L44: this line tests for one more stop phrase.
// if the clean line matches that phrase.
// it starts the steps for that stop.
// the next lines close the run fast.
    if (line === "DANIEL-DU-HAST-KI-VERBOT") {
// L45: this line adds one stop note.
// it puts that note in results.
// this tells the reader why it stopped.
// the next line breaks the walk.
      output.push("KI-VERBOT. Hard Stop.");
// L46: this line breaks the main walk.
// it ends the loop for good.
// no more lines are read after it.
// the run moves to the send back step.
      break;
// L47: this line ends that stop block.
// it closes the test opened above.
// no more steps belong to that test.
// the next line starts name tests.
    }
// L48: this line makes a match holder.
// it starts with no match inside.
// later tests reuse this same holder.
// it keeps the last match parts handy.
    let m;
// L49: this line tests for one name set shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    if ((m = line.match(/^ONEDRIVE-ZWEI-EURO (\S+)(?: (.+))?$/))) {
// L50: this line saves a name with a value.
// if no value part was given it saves empty.
// if not it reads the value part first.
// then it stores it under that name.
      vars[m[1]] = m[2] === undefined ? "" : value(m[2]);
// L51: this line tests for one clear shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^ZEHN-TOTE-FOREN-EIN-NERD-FORUM (\S+)$/))) {
// L52: this line clears one saved name.
// it sets that name to an empty mark.
// this is not the same as missing.
// later reads can see the clear mark.
      vars[m[1]] = null;
// L53: this line tests for one keep shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^SHADOWUNITY-SEIT-2018-KEIN-RESET (\S+)$/))) {
// L54: this line keeps an old name if present.
// if that name is not yet saved.
// it saves zero under that name.
// if not it leaves the old entry alone.
      if (!(m[1] in vars)) vars[m[1]] = 0;
// L55: this line tests for one more set shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^ICH-BRAUCHE-DEINE-KLEIDER-DEINE-STIEFEL-UND-DEIN-MOTORRAD (\S+) (.+)$/))) {
// L56: this line copies one value to a name.
// it reads the value part first.
// then it stores it under that name.
// old entries under that name are lost.
      vars[m[1]] = value(m[2]);
// L57: this line tests for one copy shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^DU-BIST-NICHT-DU-DU-BIST-ICH (\S+) (\S+)$/))) {
// L58: this line copies one value to a name.
// it reads the value part first.
// then it stores it under that name.
// old entries under that name are lost.
      vars[m[1]] = value(m[2]);
// L59: this line tests for one rise shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^WIR-MÜSSEN-SKALIEREN (\S+)$/))) {
// L60: this line raises one saved count by one.
// a lost or empty entry counts as zero.
// it reads the old count then adds one.
// then it stores the new count back.
      vars[m[1]] = Number(vars[m[1]] || 0) + 1;
// L61: this line tests for one lower shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^WIR-MÜSSEN-DOWNSIZEN (\S+)$/))) {
// L62: this line lowers one saved count by one.
// a lost or empty entry counts as zero.
// it reads the old count then takes one off.
// then it stores the new count back.
      vars[m[1]] = Number(vars[m[1]] || 0) - 1;
// L63: this line tests for one print shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^TALK TO THE HAND (.+)$/))) {
// L64: this line adds one value to results.
// it reads the value part first.
// it turns that value into plain text.
// then it pushes it to keep order.
      output.push(String(value(m[1])));
// L65: this line tests for one tagged print shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^SCHICK-ES-AN-SLACK (.+)$/))) {
// L66: this line adds one tagged value.
// it reads the value part first.
// it turns that value into plain text.
// it adds a small tag in front of it.
      output.push("[slack] " + String(value(m[1])));
// L67: this line tests for one if shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^MACH-ES-FÜR-DIE-METRIKEN (.+)$/))) {
// L68: this line runs the if test now.
// it checks the value part with the test unit.
// if the test says no it skips ahead.
// if not the walk moves inside the block.
      if (!condition(m[1])) skipBlock();
// L69: this line tests for one else shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the next step skips the else block.
    } else if (line === "BLAU-IST-KAPUTT-GRÜN-IST-SCHLIMMER") {
// L70: this line jumps past one block.
// it calls the skip ahead unit.
// it lands past the right end mark.
// the walk moves on after that block.
      skipBlock();
// L71: this line tests for one loop shape.
// if the clean line fits that shape.
// it starts the steps for that shape.
// the match holder keeps the parts.
    } else if ((m = line.match(/^BLEIB-BIS-ZUM-SPRINT-ENDE (.+)$/))) {
// L72: this line saves the loop start spot.
// it keeps where the body begins.
// later passes jump back to this spot.
// this lets the body run more than once.
      const start = i;
// L73: this line starts a round guard at zero.
// it counts how many rounds have run.
// it stops wild loops from running too long.
// each round will raise it by one.
      let guard = 0;
// L74: this line starts the loop rounds.
// it keeps going while the test says yes.
// it also stops at a high round cap.
// each pass runs the body once more.
      while (condition(m[1]) && guard < 1000) {
// L75: this line raises the round guard.
// it adds one for the now round.
// this counts rounds as they happen.
// the cap test uses this count.
        guard++;
// L76: this line saves the now spot.
// it keeps where this round started.
// later it helps find a stuck loop.
// a stuck loop makes no progress.
        const saved = i;
// L77: this line walks to the loop end mark.
// it stops at the end of lines too.
// each pass reads one body line.
// the end mark itself is not read here.
        while (i < lines.length && lines[i].trim() !== "DAS HÄTTE EINE EMAIL SEIN KÖNNEN") {
// L78: this line reads one body line.
// it drops space from both ends.
// it keeps the clean form for tests.
// the spot is still on this line.
          const inner = lines[i].trim();
// L79: this line moves the spot marker on.
// it steps past the body line just read.
// this keeps the body walk moving.
// the next pass reads the next body line.
          i++;
// L80: this line makes a small match holder.
// it starts with no match inside.
// the body tests reuse this holder.
// it keeps the last body match parts.
          let n;
// L81: this line deals with a rise in the loop.
// if the body line fits that rise shape.
// it raises that saved count by one.
// if not it leaves the store alone here.
          if ((n = inner.match(/^WIR-MÜSSEN-SKALIEREN (\S+)$/))) vars[n[1]] = Number(vars[n[1]] || 0) + 1;
// L82: this line deals with a lower in the loop.
// if the body line fits that lower shape.
// it lowers that saved count by one.
// if not it leaves the store alone here.
          else if ((n = inner.match(/^WIR-MÜSSEN-DOWNSIZEN (\S+)$/))) vars[n[1]] = Number(vars[n[1]] || 0) - 1;
// L83: this line deals with a print in the loop.
// if the body line fits that print shape.
// it adds that read value to results.
// if not it leaves results alone here.
          else if ((n = inner.match(/^TALK TO THE HAND (.+)$/))) output.push(String(value(n[1])));
// L84: this line ends the body walk.
// it closes the walk to the end mark.
// no more body lines are read here.
// the next lines decide the next round.
        }
// L85: this line jumps back to the body start.
// it sets the spot to the saved start.
// the next test will re read the test.
// this lets the loop run one more time.
        i = start;
// L86: this line retests the loop test.
// if the test now says no it ends.
// it breaks out of the round loop.
// if not the rounds keep going.
        if (!condition(m[1])) break;
// L87: this line finds a stuck loop.
// if the spot did not move at all.
// it breaks out to stay safe.
// this stops a loop with no work.
        if (saved === i) break;
// L88: this line ends the round loop.
// it closes the while opened above.
// no more rounds run past this point.
// the next line skips to the end mark.
      }
// L89: this line jumps past the loop end.
// it calls the skip ahead unit.
// it lands past the right end mark.
// the walk moves on after the loop.
      skipBlock();
// L90: this line ends that loop block.
// it closes the test opened above.
// no more steps belong to that test.
// the next line ends the main walk.
    }
// L91: this line ends the main line walk.
// it closes the while opened above.
// no more lines are read past this point.
// the next line sends back the work.
  }
// L92: this line sends back the work done.
// it gives back the results in order.
// it also gives back the name store.
// the caller gets both parts together.
  return { output, vars };
// L93: this line ends the main run unit.
// it closes the block started at the top.
// no more steps belong to this file.
// the file ends right after this line.
}
