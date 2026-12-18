/* Shared identity (Phase 5, step 1): one local profile used by profile,
   feed and guestbook instead of separate demo logins. Server-backed sync
   replaces storeGet/storeSet later without changing callers. */
import { storeGet, storeSet } from "./store.js";
export function getIdentity() {
  return storeGet("identity", { name: "Daniel", handle: "@daniel", color: "#1d9bf0", createdAt: null });
}
export function setIdentity(patch) {
  const next = { ...getIdentity(), ...patch };
  if (!next.createdAt) next.createdAt = new Date().toISOString();
  storeSet("identity", next);
  return next;
}
