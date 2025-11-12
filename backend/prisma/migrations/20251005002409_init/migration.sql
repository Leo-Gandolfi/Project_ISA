/*
  Warnings:

  - A unique constraint covering the columns `[interview_id]` on the table `InterviewFeedback` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[interview_id]` on the table `InterviewFinalRecommendation` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[interview_id]` on the table `InterviewSummary` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE INDEX `Interview_starts_at_idx` ON `Interview`(`starts_at`);

-- CreateIndex
CREATE INDEX `Interview_interviewer_id_starts_at_idx` ON `Interview`(`interviewer_id`, `starts_at`);

-- CreateIndex
CREATE INDEX `Interview_candidate_id_starts_at_idx` ON `Interview`(`candidate_id`, `starts_at`);

-- CreateIndex
CREATE INDEX `Interview_job_id_starts_at_idx` ON `Interview`(`job_id`, `starts_at`);

-- CreateIndex
CREATE UNIQUE INDEX `InterviewFeedback_interview_id_key` ON `InterviewFeedback`(`interview_id`);

-- CreateIndex
CREATE UNIQUE INDEX `InterviewFinalRecommendation_interview_id_key` ON `InterviewFinalRecommendation`(`interview_id`);

-- CreateIndex
CREATE UNIQUE INDEX `InterviewSummary_interview_id_key` ON `InterviewSummary`(`interview_id`);
