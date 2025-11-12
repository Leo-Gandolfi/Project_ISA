/*
  Warnings:

  - You are about to drop the column `text` on the `InterviewTranscription` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[interview_id]` on the table `InterviewTranscription` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `InterviewTranscription` DROP COLUMN `text`;

-- CreateTable
CREATE TABLE `InterviewTranscriptionSegment` (
    `id` VARCHAR(191) NOT NULL,
    `start_ms` INTEGER NOT NULL,
    `end_ms` INTEGER NOT NULL,
    `speaker` ENUM('Entrevistador', 'Candidato', 'Outro') NOT NULL DEFAULT 'Outro',
    `text` TEXT NOT NULL,
    `interview_transcription_id` VARCHAR(191) NOT NULL,

    INDEX `InterviewTranscriptionSegment_interview_transcription_id_sta_idx`(`interview_transcription_id`, `start_ms`),
    FULLTEXT INDEX `InterviewTranscriptionSegment_text_idx`(`text`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `InterviewTranscription_interview_id_key` ON `InterviewTranscription`(`interview_id`);

-- AddForeignKey
ALTER TABLE `InterviewTranscriptionSegment` ADD CONSTRAINT `InterviewTranscriptionSegment_interview_transcription_id_fkey` FOREIGN KEY (`interview_transcription_id`) REFERENCES `InterviewTranscription`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
