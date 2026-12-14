-- CreateTable
CREATE TABLE `OwnedChroma` (
    `chromaId` INTEGER NOT NULL,
    `skinId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `acquiredAt` DATETIME(3) NOT NULL,

    INDEX `OwnedChroma_skinId_idx`(`skinId`),
    PRIMARY KEY (`chromaId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
