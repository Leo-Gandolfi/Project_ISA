-- DropForeignKey
ALTER TABLE `Resume` DROP FOREIGN KEY `Resume_job_id_fkey`;

-- DropIndex
DROP INDEX `Resume_job_id_fkey` ON `Resume`;

-- AlterTable
ALTER TABLE `Resume` MODIFY `job_id` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `Resume` ADD CONSTRAINT `Resume_job_id_fkey` FOREIGN KEY (`job_id`) REFERENCES `Job`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
