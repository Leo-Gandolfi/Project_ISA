export const Role = {
    ADMIN: process.env.ADMIN_ROLE_ID ?? 'ADMIN',
    RECRUITER: process.env.RECRUITER_ROLE_ID ?? 'RECRUITER',
    MANAGER: process.env.MANAGER_ROLE_ID ?? 'MANAGER',
    INTERVIEWER: process.env.INTERVIEWER_ROLE_ID ?? 'INTERVIEWER'
} as const;