import 'express-async-errors';
import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { keycloakMiddleware } from './middlewares/keycloakProtect.js';
import ticketsRouter from './modules/tickets/index.js';
import inventoryRouter from './modules/inventory/index.js';
import schedulesRouter from './modules/schedules/index.js';
import slaRouter from './modules/sla/index.js';
import usersRouter from './modules/users/index.js';
import authRouter from './modules/auth/index.js';
import ticketTypesRouter from './modules/ticket_types/index.js';

dotenv.config();

export function createApp(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Halaman root (publik) untuk informasi singkat
  app.get('/', (_req, res) => {
    res.json({
      name: 'Ticketing Backend',
      status: 'ok',
      docs: '/health, /api/auth/public/ping',
    });
  });

  // Pemeriksaan kesehatan (healthcheck)
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Autentikasi/otorisasi via Keycloak (melindungi API secara default; buka endpoint publik di router bila perlu)
  app.use(keycloakMiddleware);

  // Router modul
  app.use('/api/auth', authRouter);
  app.use('/api/tickets', ticketsRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/schedules', schedulesRouter);
  app.use('/api/sla', slaRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/ticket-types', ticketTypesRouter);

  // Handler ketika rute tidak ditemukan
  app.use((_req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  // Handler error sederhana
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    res.status(500).json({ message });
  });

  return app;
}


