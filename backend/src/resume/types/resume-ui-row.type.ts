import { Prisma } from "generated/prisma";
import { RESUME_UI_SELECT } from "../consts/resume-ui-select.const";

export type ResumeUiRow = Prisma.ResumeGetPayload<{
    select: typeof RESUME_UI_SELECT;
}>;
