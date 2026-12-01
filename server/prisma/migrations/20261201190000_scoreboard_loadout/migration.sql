-- AlterTable
ALTER TABLE `ScoreboardEntry` ADD COLUMN `items` JSON NULL,
    ADD COLUMN `keystone` INTEGER NULL,
    ADD COLUMN `spell1` INTEGER NULL,
    ADD COLUMN `spell2` INTEGER NULL,
    ADD COLUMN `subStyle` INTEGER NULL;

