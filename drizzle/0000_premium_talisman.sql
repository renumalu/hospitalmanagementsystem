CREATE TABLE `attempts` (
	`key` text PRIMARY KEY NOT NULL,
	`count` integer NOT NULL,
	`until` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `beds` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ward` text NOT NULL,
	`room` text NOT NULL,
	`number` text NOT NULL,
	`status` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `location` ON `beds` (`ward`,`room`,`number`);--> statement-breakpoint
CREATE TABLE `doctors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`department` text NOT NULL,
	`speciality` text NOT NULL,
	`start` text NOT NULL,
	`end` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lines` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`stay` integer NOT NULL,
	`category` text NOT NULL,
	`description` text NOT NULL,
	`qty` integer NOT NULL,
	`rate` integer NOT NULL,
	FOREIGN KEY (`stay`) REFERENCES `stays`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `items` ON `lines` (`stay`);--> statement-breakpoint
CREATE TABLE `patients` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`dob` text NOT NULL,
	`gender` text NOT NULL,
	`phone` text NOT NULL,
	`address` text NOT NULL,
	`emergency` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`stay` integer NOT NULL,
	`amount` integer NOT NULL,
	`mode` text NOT NULL,
	`paid` text NOT NULL,
	`reference` text NOT NULL,
	FOREIGN KEY (`stay`) REFERENCES `stays`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `receipts` ON `payments` (`stay`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`token` text PRIMARY KEY NOT NULL,
	`user` integer NOT NULL,
	`expires` integer NOT NULL,
	FOREIGN KEY (`user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `stays` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`patient` integer NOT NULL,
	`doctor` integer NOT NULL,
	`department` text NOT NULL,
	`bed` integer NOT NULL,
	`at` text NOT NULL,
	`reason` text NOT NULL,
	`discharged` text,
	`diagnosis` text,
	`summary` text,
	`advice` text,
	`followup` text,
	FOREIGN KEY (`patient`) REFERENCES `patients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`doctor`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bed`) REFERENCES `beds`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `active_bed` ON `stays` (`bed`) WHERE discharged IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `active_patient` ON `stays` (`patient`) WHERE discharged IS NULL;--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`role` text NOT NULL,
	`hash` text NOT NULL,
	`doctor` integer,
	FOREIGN KEY (`doctor`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `visits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`patient` integer NOT NULL,
	`doctor` integer NOT NULL,
	`department` text NOT NULL,
	`slot` text NOT NULL,
	`reason` text NOT NULL,
	`status` text NOT NULL,
	`symptoms` text,
	`diagnosis` text,
	`notes` text,
	`advice` text,
	`rx` text,
	FOREIGN KEY (`patient`) REFERENCES `patients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`doctor`) REFERENCES `doctors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `slot` ON `visits` (`doctor`,`slot`) WHERE status <> 'Cancelled';--> statement-breakpoint
CREATE INDEX `history` ON `visits` (`patient`);