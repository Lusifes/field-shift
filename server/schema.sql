CREATE TABLE `scores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`day` text NOT NULL,
	`difficulty` integer NOT NULL,
	`actor` text NOT NULL,
	`nickname` text NOT NULL,
	`score` integer NOT NULL,
	`lines` integer NOT NULL,
	`submitted` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `daily_person` ON `scores` (`day`,`difficulty`,`actor`);--> statement-breakpoint
CREATE INDEX `daily_top` ON `scores` (`day`,`difficulty`,`score`,`lines`,`submitted`);--> statement-breakpoint
CREATE TABLE `visits` (
	`day` text NOT NULL,
	`actor` text NOT NULL,
	`daily` integer NOT NULL,
	`finished` integer NOT NULL,
	PRIMARY KEY(`day`, `actor`)
);
