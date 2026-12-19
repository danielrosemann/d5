function toBase64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function fromBase64(text) {
  const s = atob(text);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

export async function seal(text) {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(text);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
  const rawKey = await crypto.subtle.exportKey("raw", key);
  return {
    iv: toBase64(iv),
    cipher: toBase64(new Uint8Array(cipher)),
    key: toBase64(new Uint8Array(rawKey)),
  };
}

export async function open(sealed) {
  if (!sealed.key) throw new Error("Key verbrannt: Inhalt ist unwiederbringlich geloescht.");
  const key = await crypto.subtle.importKey("raw", fromBase64(sealed.key), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(sealed.iv) }, key, fromBase64(sealed.cipher));
  return new TextDecoder().decode(plain);
}

export function burnKey(sealed) {
  return { iv: sealed.iv, cipher: sealed.cipher, key: null, burnedAt: new Date().toISOString() };
}
