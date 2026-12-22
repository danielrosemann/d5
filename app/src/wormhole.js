export function createReplica(id) {
  return { id, clock: 0, entries: {} };
}

export function setLocal(replica, key, value) {
  replica.clock += 1;
  replica.entries[key] = { value, clock: replica.clock, origin: replica.id, deleted: false };
  return replica;
}

export function deleteLocal(replica, key) {
  replica.clock += 1;
  replica.entries[key] = { value: null, clock: replica.clock, origin: replica.id, deleted: true };
  return replica;
}

export function exportPacket(replica) {
  return JSON.stringify({ from: replica.id, clock: replica.clock, entries: replica.entries });
}

export function importPacket(replica, packetJson) {
  const packet = JSON.parse(packetJson);
  let changed = 0;
  for (const [key, incoming] of Object.entries(packet.entries)) {
    const local = replica.entries[key];
    const wins = !local || incoming.clock > local.clock ||
      (incoming.clock === local.clock && incoming.origin > local.origin);
    if (wins) {
      replica.entries[key] = incoming;
      changed += 1;
    }
  }
  replica.clock = Math.max(replica.clock, packet.clock);
  return changed;
}

export function visible(replica) {
  const out = {};
  for (const [key, entry] of Object.entries(replica.entries)) {
    if (!entry.deleted) out[key] = entry.value;
  }
  return out;
}
