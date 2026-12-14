-- CreateTable
CREATE TABLE `RiotExport` (
    `id` INTEGER NOT NULL,
    `accountCreatedAt` DATETIME(3) NULL,
    `exportedAt` DATETIME(3) NOT NULL,
    `chromaCount` INTEGER NOT NULL,
    `importedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OwnedChampion` (
    `championId` INTEGER NOT NULL,
    `championKey` VARCHAR(191) NOT NULL,
    `championName` VARCHAR(191) NOT NULL,
    `acquiredAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`championId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OwnedSkin` (
    `skinId` INTEGER NOT NULL,
    `championId` INTEGER NOT NULL,
    `championKey` VARCHAR(191) NOT NULL,
    `championName` VARCHAR(191) NOT NULL,
    `num` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `acquiredAt` DATETIME(3) NOT NULL,

    INDEX `OwnedSkin_acquiredAt_idx`(`acquiredAt`),
    PRIMARY KEY (`skinId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ActivityDay` (
    `day` VARCHAR(10) NOT NULL,

    PRIMARY KEY (`day`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
