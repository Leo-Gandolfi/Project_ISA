export type ResumeUiListItem = {
    id: string;
    fullName: string;
    gender: string;
    age: number;
    lastExperienceTitle: string | null;
    lastEducationProgram: string | null;
    lastEducationInstitution?: string | null;
}