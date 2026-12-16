CREATE TABLE `notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`shipment_id` text NOT NULL,
	`tracking_number` text NOT NULL,
	`title` text NOT NULL,
	`message` text NOT NULL,
	`time` text NOT NULL,
	`read` integer DEFAULT false NOT NULL,
	`type` text NOT NULL,
	`route_highlight` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shipment_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`shipment_id` text NOT NULL,
	`step_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`location` text NOT NULL,
	`timestamp` text NOT NULL,
	FOREIGN KEY (`shipment_id`) REFERENCES `shipments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_shipment_events_shipment_id` ON `shipment_events` (`shipment_id`);--> statement-breakpoint
CREATE TABLE `shipments` (
	`id` text PRIMARY KEY NOT NULL,
	`tracking_number` text NOT NULL,
	`status` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`date` text NOT NULL,
	`value` real NOT NULL,
	`alert_note` text,
	`estimated_delivery` text,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_shipments_status` ON `shipments` (`status`);--> statement-breakpoint
CREATE INDEX `idx_shipments_origin` ON `shipments` (`origin`);--> statement-breakpoint
CREATE INDEX `idx_shipments_destination` ON `shipments` (`destination`);--> statement-breakpoint
CREATE INDEX `idx_shipments_tracking` ON `shipments` (`tracking_number`);