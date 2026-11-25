import type {
  NewNotificationEntity,
  NotificationEntity,
} from '../../db/schema';

/**
 * Interface Segregation & Dependency Inversion (ISP / DIP):
 * Contract for reading and mutating operational notifications.
 */
export interface INotificationsRepository {
  findAll(): Promise<NotificationEntity[]>;
  markAsRead(id: number): Promise<NotificationEntity | null>;
  markAllAsRead(): Promise<void>;
  create(notification: NewNotificationEntity): Promise<NotificationEntity>;
}
