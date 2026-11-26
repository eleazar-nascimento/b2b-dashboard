import { desc, eq } from 'drizzle-orm';
import type { AppDatabase } from '../../db';
import {
  type NewNotificationEntity,
  type NotificationEntity,
  notifications,
} from '../../db/schema';
import type { INotificationsRepository } from './notifications.contract';

export class SqliteNotificationsRepository implements INotificationsRepository {
  constructor(private readonly database: AppDatabase) {}

  async findAll(): Promise<NotificationEntity[]> {
    return this.database
      .select()
      .from(notifications)
      .orderBy(desc(notifications.id))
      .limit(30)
      .all();
  }

  async markAsRead(id: number): Promise<NotificationEntity | null> {
    this.database
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .run();

    const updated = this.database
      .select()
      .from(notifications)
      .where(eq(notifications.id, id))
      .get();

    return updated ?? null;
  }

  async markAllAsRead(): Promise<void> {
    this.database.update(notifications).set({ read: true }).run();
  }

  async create(
    notification: NewNotificationEntity
  ): Promise<NotificationEntity> {
    const inserted = this.database
      .insert(notifications)
      .values(notification)
      .returning()
      .get();

    return inserted;
  }
}
