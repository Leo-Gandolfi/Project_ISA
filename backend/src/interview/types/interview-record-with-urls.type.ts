import { InterviewRecord } from "generated/prisma";


export type InterviewRecordWithUrls = InterviewRecord & {
    viewUrl?: string;
    viewExpiresAt?: Date;
    downloadUrl: string;
    downloadExpiresAt: Date;
};