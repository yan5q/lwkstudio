CREATE TABLE IF NOT EXISTS `outreach_leads` (
	`slug` text PRIMARY KEY NOT NULL,
	`summary` text NOT NULL,
	`detail` text NOT NULL,
	`sync_id` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `outreach_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `outreach_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`note` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `outreach_runs_created_idx` ON `outreach_runs` (`created_at`);