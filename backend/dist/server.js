import dotenv from 'dotenv';
import { createApp } from './app.js';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createClient } from 'redis';
dotenv.config();
const port = Number(process.env.PORT || 4000);
const app = createApp();
const server = http.createServer(app);
// Socket.io server
const io = new SocketIOServer(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
});
// Redis client
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const redis = createClient({ url: redisUrl });
redis.connect().catch((err) => console.error('Redis connection error:', err));
// Redis subscriber for notifikasi event (misal: ticket_updated)
const NOTIF_CHANNEL = 'ticket_notification';
(async () => {
    const sub = createClient({ url: redisUrl });
    await sub.connect();
    await sub.subscribe(NOTIF_CHANNEL, (msg) => {
        try {
            const data = JSON.parse(msg);
            io.emit('ticket_notification', data);
        }
        catch { }
    });
})();
// Socket.io connection event
io.on('connection', (socket) => {
    console.log('Socket client connected:', socket.id);
    // dapat di-custom emit event per user selanjutnya
});
server.listen(port, () => {
    console.log(`Backend with Socket.io listening on http://localhost:${port}`);
});
export { io, redis };
