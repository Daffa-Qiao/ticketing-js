// Use explicit .js extension so Node ESM can resolve the compiled file in `dist`.
// Keep this import pointing to the compiled JS filename (server.js) — tsc will preserve it.
import { redis } from '../server.js';

const NOTIF_CHANNEL = 'ticket_notification';

export async function pushTicketNotification(type: string, data: any) {
  // type: event name, data: payload bebas
  if (!redis) return;
  const notif = { type, ...data, timestamp: Date.now() };
  await redis.publish(NOTIF_CHANNEL, JSON.stringify(notif));
}


