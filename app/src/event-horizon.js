// L01: this line starts a helper that turns raw bytes into text
// it takes in a list of small byte values to change
// the helper is used later when storing safe output
// next line begins the empty text that will grow
function toBase64(bytes) {
// L02: this line makes an empty text holder for later steps
// it will grow one small piece at a time in a loop
// the holder starts empty so results stay clean
// next line loops over each byte value in order
  let s = "";
// L03: this line walks through each byte one by one in order
// it changes each byte into a small text piece
// each piece is added to the end of the holder
// the loop ends when no bytes are left to read
  for (const b of bytes) s += String.fromCharCode(b);
// L04: this line returns the built text in a safe plain form
// it uses a built in change from plain text to safe text
// the safe text can move through places that need text
// next line ends this small helper block
  return btoa(s);
// L05: this line ends the first small helper block
// it marks that no more steps are in this helper
// the safe text leaves from the line just above
// a blank gap follows to rest the eyes
}
// L06: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the first small helper
// it sets apart the next helper that follows

// L07: this line starts a helper that turns safe text back
// it takes in safe text made by the first helper
// the helper will give back raw bytes at the end
// next line changes safe text back to plain text
function fromBase64(text) {
// L08: this line changes safe text back to plain text
// it uses a built in change back to plain form
// the plain text still hides raw byte values inside
// next line makes an empty byte holder of the same size
  const s = atob(text);
// L09: this line makes an empty byte holder of the same size
// the holder is as long as the plain text is long
// it will be filled one spot at a time below
// next line loops over each spot to fill it in
  const bytes = new Uint8Array(s.length);
// L10: this line loops over each spot to fill it in
// it reads one plain text spot at a time in order
// it writes the small byte value into the holder
// the loop ends when all spots are filled
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
// L11: this line sends back the filled byte holder
// the bytes match the first input from before
// later steps can use these raw bytes again
// next line ends this small helper block
  return bytes;
// L12: this line ends the whole second helper block
// it marks that no more steps are in this helper
// the filled bytes leave from the line just above
// a blank gap follows to rest the eyes
}
// L13: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the second helper above
// it sets apart the seal helper that follows

// L14: this line starts a helper that seals plain text
// it takes in plain text to make unreadable
// the work is slow so it waits for each slow step
// next line makes a fresh private lock value for one use
export async function seal(text) {
// L15: this line makes a fresh private lock value for one use
// it waits for the slow make step to finish first
// the new value can both lock and later unlock data
// next line makes a fresh random start value of twelve long
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
// L16: this line makes a fresh random start value
// it asks the system for safe random numbers
// the start value is twelve units long in this code
// next line turns plain input text into raw bytes
  const iv = crypto.getRandomValues(new Uint8Array(12));
// L17: this line turns input text into raw bytes
// it uses a plain text helper to do the change
// the raw bytes are ready for the lock step
// next line locks the raw bytes with the new values
  const data = new TextEncoder().encode(text);
// L18: this line locks the raw bytes into unreadable bytes
// it waits for the slow lock step to finish first
// it mixes in the start value made just above
// next line pulls out the stored form of the lock value
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
// L19: this line pulls out a storable form of the lock value
// it waits for the slow pull step to finish first
// the stored form lets the data be opened later
// next line starts the small result pack to return
  const rawKey = await crypto.subtle.exportKey("raw", key);
// L20: this line starts the small result pack to send back
// the pack will hold three safe text parts
// each part is made safe for plain text places
// next line adds the start value in safe text form
  return {
// L21: this line adds the start value in safe text form
// it changes raw bytes to text with the first helper
// the text form is easy to store and move around
// next line adds the locked bytes in safe text form
    iv: toBase64(iv),
// L22: this line adds the locked bytes in safe text form
// it changes raw locked bytes to text the same way
// the text form keeps the locked bytes safe in transit
// next line adds the lock value in safe text form
    cipher: toBase64(new Uint8Array(cipher)),
// L23: this line adds the lock value in safe text form
// it changes raw lock bytes to text the same way
// the text form lets the pack be stored as plain text
// next line ends the small result pack
    key: toBase64(new Uint8Array(rawKey)),
// L24: this line ends the small result pack
// it closes the pack that holds the three parts
// the pack is now ready to be sent back
// next line ends the whole seal helper
  };
// L25: this line ends the whole seal helper block
// it marks that no more steps are in this helper
// the sealed pack leaves from the line just above
// a blank gap follows to rest the eyes
}
// L26: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the seal helper above
// it sets apart the next open helper below

// L27: this line starts a helper that opens a sealed pack
// it takes in one sealed pack made by the prior helper
// the work is slow so it waits for each slow step
// next line checks that the open data is still there
export async function open(sealed) {
// L28: this line stops fast if the open data is missing
// it throws a plain error with a short message
// the message says the content can no longer be opened
// next line rebuilds the lock value from stored text
  if (!sealed.key) throw new Error("Key verbrannt: Inhalt ist unwiederbringlich geloescht.");
// L29: this line rebuilds the lock value from stored text
// it changes safe text back to raw bytes first
// it waits for the slow rebuild step to finish
// next line unlocks the locked bytes with those values
  const key = await crypto.subtle.importKey("raw", fromBase64(sealed.key), "AES-GCM", false, ["decrypt"]);
// L30: this line unlocks the locked bytes back to plain bytes
// it changes two safe text parts back to raw bytes
// it waits for the slow unlock step to finish first
// next line turns the plain bytes back into text
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(sealed.iv) }, key, fromBase64(sealed.cipher));
// L31: this line turns the plain bytes back into text
// it uses a plain text helper to do the change
// the result is the first input text from before
// next line ends this open helper block
  return new TextDecoder().decode(plain);
// L32: this line ends the whole open helper block
// it marks that no more steps are in this helper
// the plain text leaves from the line just above
// a blank gap follows to rest the eyes
}
// L33: this line is blank and holds no code at all
// it gives a small visual gap for tired eyes
// it marks the end of the open helper above
// it sets apart the last burn helper below

// L34: this line starts a helper that drops the open data
// it takes in one sealed pack made by the prior helper
// the helper keeps two parts and drops the third part
// next line builds the new pack with empty open data
export function burnKey(sealed) {
// L35: this line builds a new pack with empty open data
// it keeps the first two parts exactly the same
// it clears the third part so open is no longer possible
// it also adds the current time in plain text form
  return { iv: sealed.iv, cipher: sealed.cipher, key: null, burnedAt: new Date().toISOString() };
// L36: this line ends the whole burn helper block
// it marks that no more steps are in this file
// the new pack with empty data leaves just above
// this is the last line of the file
}
