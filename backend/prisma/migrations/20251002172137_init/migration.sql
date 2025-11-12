/*
  Warnings:

  - You are about to drop the column `scheduled_at` on the `Interview` table. All the data in the column will be lost.
  - Added the required column `ends_at` to the `Interview` table without a default value. This is not possible if the table is not empty.
  - Added the required column `starts_at` to the `Interview` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Interview` DROP COLUMN `scheduled_at`,
    ADD COLUMN `ends_at` DATETIME(3) NOT NULL,
    ADD COLUMN `starts_at` DATETIME(3) NOT NULL
