/*
  Warnings:

  - A unique constraint covering the columns `[external_ref]` on the table `Job` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `Job` ADD COLUMN `address` VARCHAR(191) NULL,
    ADD COLUMN `create_date_local` DATETIME(3) NULL,
    ADD COLUMN `division` VARCHAR(191) NULL,
    ADD COLUMN `employment_type` VARCHAR(191) NULL,
    ADD COLUMN `external_ref` VARCHAR(191) NULL,
    ADD COLUMN `hiring_manager` JSON NULL,
    ADD COLUMN `job_responsibilities` TEXT NULL,
    ADD COLUMN `minimum_qualification` TEXT NULL,
    ADD COLUMN `open_date_local` DATETIME(3) NULL,
    ADD COLUMN `position` VARCHAR(191) NULL,
    ADD COLUMN `target_hire_date` DATETIME(3) NULL,
    MODIFY `area` VARCHAR(191) NULL,
    MODIFY `locality` VARCHAR(191) NULL,
    MODIFY `responsibilities` TEXT NULL,
    MODIFY `contract_type` ENUM('Presencial', 'Híbrido', 'Remoto') NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Job_external_ref_key` ON `Job`(`external_ref`);
