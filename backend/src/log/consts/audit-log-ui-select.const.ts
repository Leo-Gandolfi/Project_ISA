export const AUDIT_LOG_UI_SELECT = {
    id: true,
    created_at: true,
    message: true,
    user: {
        select: {
            id: true,
            sso_id: true,
        },
    },
} as const;
