import { Elysia } from 'elysia';
import { db } from '../../db';
import { SqliteAnalyticsRepository } from './analytics.repository';
import { AnalyticsService } from './analytics.service';

export function createAnalyticsController(service: AnalyticsService) {
  return new Elysia({ prefix: '/api/analytics' })
    .get('/stats', () => service.getExecutiveStats())
    .get('/charts', () => service.getDashboardCharts());
}

// Composition Root for the Analytics Module
const analyticsRepository = new SqliteAnalyticsRepository(db);
const analyticsService = new AnalyticsService(analyticsRepository);

export const analyticsModule = createAnalyticsController(analyticsService);
