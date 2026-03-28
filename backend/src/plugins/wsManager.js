const rooms = new Map();

export function joinRoom(showtimeId, ws) {
  if (!rooms.has(showtimeId)) rooms.set(showtimeId, new Set());
  rooms.get(showtimeId).add(ws);
  ws.on("close", () => leaveRoom(showtimeId, ws));
}

export function leaveRoom(showtimeId, ws) {
  rooms.get(showtimeId)?.delete(ws);
}

export function broadcastSeatUpdate(showtimeId, payload) {
  const clients = rooms.get(showtimeId);
  if (!clients) return;
  const msg = JSON.stringify(payload);
  for (const ws of clients) {
    if (ws.readyState === 1) ws.send(msg);
  }
}
