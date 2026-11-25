import { Elysia } from 'elysia';
import { db } from '../../db';
import { SqliteTrackingRepository } from './tracking.repository';
import { TrackingService } from './tracking.service';

export function createTrackingController(service: TrackingService) {
  return new Elysia({ prefix: '/api/tracking' }).get(
    '/:identifier',
    ({ params }) => service.getShipmentDetails(params.identifier)
  );
}

// Composition Root for the Tracking Module
const trackingRepository = new SqliteTrackingRepository(db);
const trackingService = new TrackingService(trackingRepository);

export const trackingModule = createTrackingController(trackingService);
