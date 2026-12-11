-- CreateTable
CREATE TABLE `CoachSummary` (
    `queue` VARCHAR(10) NOT NULL,
    `day` VARCHAR(10) NOT NULL,
    `text` TEXT NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `generatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`queue`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
