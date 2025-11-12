import { Resume } from "generated/prisma";

export type ResumeWithUrls = Resume & {
    viewUrl?: string;
    viewExpiresAt?: Date;
    downloadUrl: string;
    downloadExpiresAt: Date;
};