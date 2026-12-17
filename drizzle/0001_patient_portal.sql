CREATE TABLE `portal` (
	`user` integer PRIMARY KEY NOT NULL,
	`patient` integer NOT NULL,
	FOREIGN KEY (`user`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`patient`) REFERENCES `patients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_patient_unique` ON `portal` (`patient`);