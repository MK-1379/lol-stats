-- CreateTable
CREATE TABLE `MatchTimeline` (
    `matchId` VARCHAR(30) NOT NULL,
    `gold` JSON NOT NULL,
    `objectives` JSON NOT NULL,

    PRIMARY KEY (`matchId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MatchTimeline` ADD CONSTRAINT `MatchTimeline_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `Match`(`matchId`) ON DELETE CASCADE ON UPDATE CASCADE;
