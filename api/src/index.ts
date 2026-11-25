import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { ensureSqliteSeeded } from './db/seed';
import { errorHandlerPlugin } from './shared/errors/error-handler';
import { analyticsModule } from './modules/analytics';
import { shipmentsModule } from './modules/shipments';
import { trackingModule } from './modules/tracking';
import { notificationsModule } from './modules/notifications';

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
