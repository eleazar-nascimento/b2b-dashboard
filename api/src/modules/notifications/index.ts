import { Elysia } from 'elysia';
import { db } from '../../db';
import { SqliteNotificationsRepository } from './notifications.repository';
import { NotificationsService } from './notifications.service';

export function createNotificationsController(service: NotificationsService) {
  return new Elysia({ prefix: '/api/notifications' })
    .get('/', () => service.listNotifications())
    .patch('/:id/read', ({ params }) => service.markAsRead(Number(params.id)))
    .patch('/read-all', () => service.markAllAsRead());
}

const notificationsRepository = new SqliteNotificationsRepository(db);
const notificationsService = new NotificationsService(notificationsRepository);

export const notificationsModule =
  createNotificationsController(notificationsService);
