-- CreateTable
CREATE TABLE `PlayerRankCache` (
    `puuid` VARCHAR(78) NOT NULL,
    `soloTier` VARCHAR(191) NULL,
    `soloRank` VARCHAR(191) NULL,
    `soloLp` INTEGER NULL,
    `flexTier` VARCHAR(191) NULL,
    `flexRank` VARCHAR(191) NULL,
    `flexLp` INTEGER NULL,
    `checkedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`puuid`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

