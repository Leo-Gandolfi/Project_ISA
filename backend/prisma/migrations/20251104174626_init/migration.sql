-- DropForeignKey
ALTER TABLE `Requirement` DROP FOREIGN KEY `Requirement_job_id_fkey`;

-- DropIndex
DROP INDEX `Requirement_job_id_fkey` ON `Requirement`;

-- AddForeignKey
ALTER TABLE `Requirement` ADD CONSTRAINT `Requirement_job_id_fkey` FOREIGN KEY (`job_id`) REFERENCES `Job`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
