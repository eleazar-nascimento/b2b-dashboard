import type { NotificationEntity } from '../../db/schema';
import { EntityNotFoundError } from '../../shared/errors/domain-errors';
import type { INotificationsRepository } from './notifications.contract';

export class NotificationsService {
  constructor(private readonly repository: INotificationsRepository) {}

  async listNotifications(): Promise<NotificationEntity[]> {
    return this.repository.findAll();
  }

  async markAsRead(id: number): Promise<NotificationEntity> {
    const updated = await this.repository.markAsRead(id);
    if (!updated) {
      throw new EntityNotFoundError('Notificação', String(id));
    }
    return updated;
  }

  async markAllAsRead(): Promise<{ success: boolean }> {
    await this.repository.markAllAsRead();
    return { success: true };
  }
}
