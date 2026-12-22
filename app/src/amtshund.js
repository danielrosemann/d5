// L01: this line starts a big list of letter drafts
// it holds all four letter texts in one place
// each draft has a short title and a long body
// the list is used later by small helper tools
const TEMPLATES = {
// L02: this line starts the first draft group
// it groups title and body together
// it is the first of four small groups
// the next lines give its title and text
  widerspruch: {
// L03: this line gives the title of the first draft
// the title is short and shown in a list
// it uses local words for an appeal letter
// the comma ends this small entry
    title: "Widerspruch gegen Bescheid",
// L04: this line starts the body text list
// the body is made of many short lines
// each line is one sentence of the letter
// the list ends later with a join
    body: [
// L05: this line is the polite hello at the top
// it opens the letter in a kind way
// every draft starts with a hello line
// the comma keeps the flow to the next line
      "Sehr geehrte Damen und Herren,",
// L06: this line adds an empty line in the letter
// it makes a small gap after the hello
// readers see white space here
// it keeps the letter easy to read
      "",
// L07: this line states the reason for the letter
// it mentions a date and a file number
// those parts are filled in later
// it says an appeal is made on time
      "gegen Ihren Bescheid vom {datum} ({aktenzeichen}) lege ich hiermit fristgerecht Widerspruch ein.",
// L08: this line gives room for the reason
// the reason is filled in later
// it follows the appeal sentence
// it keeps the reason on its own line
      "Begründung: {grund}",
// L09: this line adds an empty line in the letter
// it makes a small gap before the next wish
// readers see white space here
// it keeps parts apart and clear
      "",
// L10: this line asks for a new check
// it asks for a clear written answer
// it is polite and firm at once
// it comes after the small gap
      "Ich bitte um erneute Prüfung und um eine schriftliche Begründung Ihrer Entscheidung.",
// L11: this line asks to pause action for now
// it waits until a new choice is made
// it protects the writer meanwhile
// it is one short clear wish
      "Bis zur Entscheidung bitte ich, die Vollziehung auszusetzen.",
// L12: this line adds an empty line in the letter
// it makes a small gap before the close
// readers see white space here
// it sets off the last lines
      "",
// L13: this line starts the kind goodbye
// it is the usual close of a letter
// it comes near the very end
// the name follows on the next line
      "Mit freundlichen Grüßen",
// L14: this line holds room for the name
// the name is filled in later
// it is the last line of the letter
// it signs the draft with the writer
      "{name}",
// L15: this line joins all small lines together
// it puts a line break between each part
// the result is one full letter text
// the comma ends the first draft group
    ].join("\n"),
// L16: this line closes the first draft group
// it ends the block opened above
// the comma lets the next group follow
// it keeps the big list tidy
  },
// L17: this line starts the second draft group
// it groups title and body together
// it follows the same shape as before
// the next lines give its title and text
  frist: {
// L18: this line gives the title of the second draft
// the title is short and shown in a list
// it uses local words for more time
// the comma ends this small entry
    title: "Fristverlängerung beantragen",
// L19: this line starts the body text list
// the body is made of many short lines
// each line is one sentence of the letter
// the list ends later with a join
    body: [
// L20: this line is the polite hello at the top
// it opens the letter in a kind way
// every draft starts with a hello line
// the comma keeps the flow to the next line
      "Sehr geehrte Damen und Herren,",
// L21: this line adds an empty line in the letter
// it makes a small gap after the hello
// readers see white space here
// it keeps the letter easy to read
      "",
// L22: this line asks for more time in a case
// it mentions a file number and a date
// those parts are filled in later
// it is the main wish of this draft
      "in der Sache {aktenzeichen} bitte ich um Verlängerung der Frist bis zum {datum}.",
// L23: this line gives room for the reason
// the reason is filled in later
// it follows the main wish sentence
// it keeps the reason on its own line
      "Grund: {grund}",
// L24: this line adds an empty line in the letter
// it makes a small gap before the thanks
// readers see white space here
// it keeps parts apart and clear
      "",
// L25: this line says thanks for kind help
// it is short and polite
// it comes after the small gap
// it softens the ask for more time
      "Vielen Dank für Ihr Verständnis.",
// L26: this line adds an empty line in the letter
// it makes a small gap before the close
// readers see white space here
// it sets off the last lines
      "",
// L27: this line starts the kind goodbye
// it is the usual close of a letter
// it comes near the very end
// the name follows on the next line
      "Mit freundlichen Grüßen",
// L28: this line holds room for the name
// the name is filled in later
// it is the last line of the letter
// it signs the draft with the writer
      "{name}",
// L29: this line joins all small lines together
// it puts a line break between each part
// the result is one full letter text
// the comma ends the second draft group
    ].join("\n"),
// L30: this line closes the second draft group
// it ends the block opened above
// the comma lets the next group follow
// it keeps the big list tidy
  },
// L31: this line starts the third draft group
// it groups title and body together
// it follows the same shape as before
// the next lines give its title and text
  support: {
// L32: this line gives the title of the third draft
// the title is short and shown in a list
// it uses local words for help with a problem
// the comma ends this small entry
    title: "Support-Eskalation",
// L33: this line starts the body text list
// the body is made of many short lines
// each line is one sentence of the letter
// the list ends later with a join
    body: [
// L34: this line is the hello at the top
// it is short and less formal than before
// it opens the letter in a direct way
// the comma keeps the flow to the next line
      "Hallo Support-Team,",
// L35: this line adds an empty line in the letter
// it makes a small gap after the hello
// readers see white space here
// it keeps the letter easy to read
      "",
// L36: this line tells that a case is still open
// it mentions a file number and a date
// those parts are filled in later
// it says no fix came so far
      "mein Anliegen ({aktenzeichen}) ist seit dem {datum} offen und wurde bisher nicht gelöst.",
// L37: this line gives room for the problem
// the problem text is filled in later
// it follows the open case sentence
// it keeps the problem on its own line
      "Problem: {grund}",
// L38: this line adds an empty line in the letter
// it makes a small gap before the next wish
// readers see white space here
// it keeps parts apart and clear
      "",
// L39: this line asks to pass the case on
// it asks for a firm date for a fix
// it wants a lead to take over
// it is the main wish of this draft
      "Bitte eskalieren Sie den Fall an einen Teamleiter und nennen Sie mir eine verbindliche Frist zur Lösung.",
// L40: this line adds an empty line in the letter
// it makes a small gap before the close
// readers see white space here
// it sets off the last lines
      "",
// L41: this line starts the kind goodbye
// it is the usual close of a letter
// it comes near the very end
// the name follows on the next line
      "Mit freundlichen Grüßen",
// L42: this line holds room for the name
// the name is filled in later
// it is the last line of the letter
// it signs the draft with the writer
      "{name}",
// L43: this line joins all small lines together
// it puts a line break between each part
// the result is one full letter text
// the comma ends the third draft group
    ].join("\n"),
// L44: this line closes the third draft group
// it ends the block opened above
// the comma lets the next group follow
// it keeps the big list tidy
  },
// L45: this line starts the fourth draft group
// it groups title and body together
// it follows the same shape as before
// the next lines give its title and text
  akteneinsicht: {
// L46: this line gives the title of the fourth draft
// the title is short and shown in a list
// it uses local words for file review
// the comma ends this small entry
    title: "Akteneinsicht / Auskunft",
// L47: this line starts the body text list
// the body is made of many short lines
// each line is one sentence of the letter
// the list ends later with a join
    body: [
// L48: this line is the polite hello at the top
// it opens the letter in a kind way
// every draft starts with a hello line
// the comma keeps the flow to the next line
      "Sehr geehrte Damen und Herren,",
// L49: this line adds an empty line in the letter
// it makes a small gap after the hello
// readers see white space here
// it keeps the letter easy to read
      "",
// L50: this line asks about the state of a case
// it mentions a file number filled in later
// it wants to see the papers behind it
// it is the main wish of this draft
      "in der Sache {aktenzeichen} bitte ich um Auskunft über den aktuellen Stand und die zugrunde liegenden Unterlagen.",
// L51: this line gives room for the reason
// the reason is filled in later
// it follows the main wish sentence
// it keeps the reason on its own line
      "Anlass: {grund}",
// L52: this line adds an empty line in the letter
// it makes a small gap before the next wish
// readers see white space here
// it keeps parts apart and clear
      "",
// L53: this line asks for an answer by a date
// the date part is filled in later
// it sets a clear time limit
// it comes after the small gap
      "Ich bitte um Antwort bis zum {datum}.",
// L54: this line adds an empty line in the letter
// it makes a small gap before the close
// readers see white space here
// it sets off the last lines
      "",
// L55: this line starts the kind goodbye
// it is the usual close of a letter
// it comes near the very end
// the name follows on the next line
      "Mit freundlichen Grüßen",
// L56: this line holds room for the name
// the name is filled in later
// it is the last line of the letter
// it signs the draft with the writer
      "{name}",
// L57: this line joins all small lines together
// it puts a line break between each part
// the result is one full letter text
// the comma ends the fourth draft group
    ].join("\n"),
// L58: this line closes the fourth draft group
// it ends the block opened above
// the comma keeps the big list shape
// it gets ready to close the whole list
  },
// L59: this line closes the big list of drafts
// it ends the whole block from the top
// the mark ends the first part of the file
// the next part holds small helper tools
};
// L60: this blank line splits code into parts
// it sits after the big list of drafts
// it sits before the small helper tools
// it makes the file easy to scan

// L61: this line starts a helper that lists titles
// it will give back short title rows
// it takes no extra input at all
// the open mark starts its small block
export function amtshundTemplates() {
// L62: this line builds a short list of titles
// it walks through all four draft groups
// each row keeps a short tag and a title
// the result goes back to the caller
  return Object.entries(TEMPLATES).map(([id, t]) => ({ id, title: t.title }));
// L63: this line closes the title list helper
// it ends the small block opened above
// the file moves on to the next tool
// it keeps the shape clean and tidy
}
// L64: this blank line splits code into parts
// it sits after the title list helper
// it sits before the letter draft helper
// it makes the file easy to scan

// L65: this line starts a helper that writes a letter
// it needs a draft choice and some words
// those words fill the empty rooms later
// the open mark starts its small block
export function draftLetter(templateId, fields) {
// L66: this line picks one draft from the big list
// it uses the given choice to find it
// the picked draft is kept for next steps
// it will be used to build the letter
  const template = TEMPLATES[templateId];
// L67: this line stops when the choice is bad
// it cries out when nothing was found
// the note uses local words for unknown draft
// it adds the bad choice to the note
  if (!template) throw new Error("Unbekannte Vorlage: " + templateId);
// L68: this line starts a safe set of words
// it will hold clean values for the letter
// each empty room gets a fallback value
// the open mark starts its small block
  const safe = {
// L69: this line sets the name for the letter
// it uses the given name when present
// or it keeps a plain fallback text
// the comma lets the next entry follow
    name: fields.name || "[Name]",
// L70: this line sets the date for the letter
// it uses the given date when present
// or it keeps a plain fallback text
// the comma lets the next entry follow
    datum: fields.datum || "[Datum]",
// L71: this line sets the file number for the letter
// it uses the given number when present
// or it keeps a plain fallback text
// the comma lets the next entry follow
    aktenzeichen: fields.aktenzeichen || "[Aktenzeichen]",
// L72: this line sets the reason for the letter
// it uses the given reason when present
// or it keeps a plain fallback text
// the comma ends the last entry here
    grund: fields.grund || "[Grund eintragen]",
// L73: this line closes the safe set of words
// it ends the small block opened above
// the set is now ready to use
// the next line builds the letter
  };
// L74: this line fills all empty rooms in the text
// it looks for marked spots in the draft
// each spot gets its safe value
// unknown spots keep a plain fallback
  return template.body.replace(/\{(\w+)\}/g, (_, key) => safe[key] || "[" + key + "]");
// L75: this line closes the letter draft helper
// it ends the small block opened above
// the file moves on to the next tool
// it keeps the shape clean and tidy
}
// L76: this blank line splits code into parts
// it sits after the letter draft helper
// it sits before the date plan helper
// it makes the file easy to scan

// L77: this line starts a helper that plans dates
// it needs the day the letter was sent
// it will give back three future steps
// the open mark starts its small block
export function followUpPlan(sentDate) {
// L78: this line keeps the sent day as a date
// it turns the given value into a date
// the saved date is used as a start
// the next line lists three waiting times
  const base = new Date(sentDate);
// L79: this line starts a walk over three numbers
// the numbers mean one week two weeks one month
// each number will make one future date
// the open mark starts the small walk
  return [7, 14, 30].map((days) => {
// L80: this line copies the start date for math
// each walk gets its own fresh copy
// the copy will be moved forward
// it keeps the start date safe
    const d = new Date(base);
// L81: this line moves the copy forward by days
// it adds the waiting time to the date
// each walk uses its own number
// the date now points to the future
    d.setDate(d.getDate() + days);
// L82: this line builds one small plan row
// it keeps the wait length and the new date
// the last row asks a lead for help
// other rows only ask for news
    return { afterDays: days, date: d.toISOString().slice(0, 10), action: days === 30 ? "Eskalation an Teamleiter" : "Sachstand erfragen" };
// L83: this line ends the walk over three numbers
// it closes the small block opened above
// the three plan rows are now done
// the next line closes the helper
  });
// L84: this line closes the date plan helper
// it ends the small block opened above
// it is the last line of the file
// it keeps the shape clean and tidy
}
