## Ticketing & Inventory - Full Tech Guide

### Ringkasan
Stack: Next.js (frontend), Node.js + Express (backend), PostgreSQL, Redis, RabbitMQ, Keycloak (SSO). Backend TypeScript, Redis untuk cache, RabbitMQ untuk worker auto-assign dan notifikasi.

### Struktur Proyek
```
.
├── backend/
├── docker-compose.yml
├── package.json (root scripts)
```

### Menjalankan Lokal (tanpa Docker)
1) Instal dependency backend
```
npm run backend:dev-install # jika diperlukan: npm --prefix backend install
```
2) Jalankan backend (dev)
```
npm start
```
Catatan: `npm start` di root menjalankan `backend` dev server. Atau jalankan manual:
```
cd backend
npm run dev
```

### Menjalankan via Docker Compose
```
docker compose up -d --build
```
Layanan yang tersedia:
- Backend: http://localhost:4000/health
- Postgres: localhost:5432 (db: ticketing / user: postgres / pass: postgres)
- Redis: localhost:6379
- RabbitMQ: amqp://localhost:5672 (UI: http://localhost:15672)
- Keycloak: http://localhost:8080 (admin/admin)

### Variabel Lingkungan Backend
Salin sebagai `.env` (opsional) atau gunakan default:
```
PORT=4000

# PostgreSQL
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=ticketing
# DATABASE_URL=postgres://postgres:postgres@localhost:5432/ticketing

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
# REDIS_URL=redis://localhost:6379

# RabbitMQ
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
# RABBITMQ_URL=amqp://localhost:5672

# Keycloak (placeholder untuk pengembangan)
KEYCLOAK_AUTH_SERVER_URL=http://localhost:8080
KEYCLOAK_REALM=TicketingInventory
KEYCLOAK_CLIENT_ID=backend
KEYCLOAK_CLIENT_SECRET=changeme
```

### Endpoint Backend (Contoh)
- POST `/api/tickets` (user)
- GET `/api/tickets` (semua)
- PUT `/api/tickets/:id/assign` (admin)
- PUT `/api/tickets/:id/close` (admin/it/maintenance)
- GET `/api/inventory` (admin)
- POST `/api/inventory` (admin)
- GET `/api/schedules` (admin/it/maintenance)
- POST `/api/schedules` (admin)
- GET `/api/auth/public/ping` (publik)
- GET `/api/auth/me` (butuh token)

### Keycloak
- Realm: `TicketingInventory`
- Roles: `super-admin`, `admin`, `it`, `maintenance`, `user`
- Client: `backend` (confidential), `frontend` (public)

Untuk produksi: gunakan `keycloak-connect` atau validasi JWT via JWKS Keycloak, ganti middleware sementara yang ada di `backend/src/middlewares/keycloakProtect.ts`.

### Arsitektur Backend Singkat
- Express app: `backend/src/app.ts`
- Modul API: `modules/{tickets,inventory,schedules,sla,users,auth}`
- Config: `config/{database,redis,rabbitmq,keycloak}`
- Worker: `jobs/autoAssignWorker.ts` (queue: `ticket.autoAssign`)

### Perintah Berguna
```
# Jalankan backend dev dari root
npm start

# Build backend TypeScript
npm run backend:build

# Jalankan worker (dev) dari root
npm run worker

# Docker Compose
npm run compose:up
npm run compose:down
```

### Catatan
- Untuk error `npm start` dari root: sekarang sudah ada `package.json` di root yang meneruskan perintah ke `backend`.
- Frontend (Next.js) akan ditambahkan berikutnya dengan integrasi Keycloak SSR.



