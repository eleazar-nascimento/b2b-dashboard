import { cors } from '@elysiajs/cors';
import { Elysia } from 'elysia';
import { ensureSqliteSeeded } from './db/seed';
import { analyticsModule } from './modules/analytics';
import { notificationsModule } from './modules/notifications';
import { shipmentsModule } from './modules/shipments';
import { trackingModule } from './modules/tracking';
import { errorHandlerPlugin } from './shared/errors/error-handler';

await ensureSqliteSeeded();

export const app = new Elysia()
  .use(cors())
  .use(errorHandlerPlugin)
  .get('/api/health', () => ({
    status: 'ok',
    runtime: 'bun',
    framework: 'elysia',
    database: 'sqlite',
    orm: 'drizzle-orm',
  }))
  .use(analyticsModule)
  .use(shipmentsModule)
  .use(trackingModule)
  .use(notificationsModule)
  .listen(3001);

export type App = typeof app;

console.log(
  `🦊 NEXUS Logistics API (Bun + Elysia + Drizzle SQLite) rodando em http://localhost:${app.server?.port}`
);
