CREATE TABLE `alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stockId` int NOT NULL,
	`alertType` enum('price_above','price_below','volume_spike','pe_ratio') NOT NULL,
	`targetValue` decimal(12,4),
	`isActive` int NOT NULL DEFAULT 1,
	`triggered` int NOT NULL DEFAULT 0,
	`triggeredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `screening_results` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`filters` text NOT NULL,
	`resultCount` int,
	`savedAt` timestamp NOT NULL DEFAULT (now()),
	`lastRun` timestamp,
	CONSTRAINT `screening_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stock_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stockId` int NOT NULL,
	`date` timestamp NOT NULL,
	`openPrice` decimal(12,4),
	`highPrice` decimal(12,4),
	`lowPrice` decimal(12,4),
	`closePrice` decimal(12,4) NOT NULL,
	`volume` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stock_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`name` text NOT NULL,
	`sector` varchar(100),
	`industry` varchar(100),
	`currentPrice` decimal(12,4),
	`previousClose` decimal(12,4),
	`volume` int,
	`marketCap` varchar(50),
	`peRatio` decimal(8,2),
	`dividendYield` decimal(6,2),
	`fiftyTwoWeekHigh` decimal(12,4),
	`fiftyTwoWeekLow` decimal(12,4),
	`lastUpdated` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stocks_id` PRIMARY KEY(`id`),
	CONSTRAINT `stocks_symbol_unique` UNIQUE(`symbol`)
);
--> statement-breakpoint
CREATE TABLE `watchlist` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stockId` int NOT NULL,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	`notes` text,
	CONSTRAINT `watchlist_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `alertUserId_idx` ON `alerts` (`userId`);--> statement-breakpoint
CREATE INDEX `alertStockId_idx` ON `alerts` (`stockId`);--> statement-breakpoint
CREATE INDEX `screeningUserId_idx` ON `screening_results` (`userId`);--> statement-breakpoint
CREATE INDEX `stockId_idx` ON `stock_history` (`stockId`);--> statement-breakpoint
CREATE INDEX `date_idx` ON `stock_history` (`date`);--> statement-breakpoint
CREATE INDEX `symbol_idx` ON `stocks` (`symbol`);--> statement-breakpoint
CREATE INDEX `sector_idx` ON `stocks` (`sector`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `watchlist` (`userId`);--> statement-breakpoint
CREATE INDEX `watchlistStockId_idx` ON `watchlist` (`stockId`);