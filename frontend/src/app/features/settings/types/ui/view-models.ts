export interface AuditLogUiListItem {
    id: string;
    userId: string;
    userName: string | null;
    message: string;
    createdAt: Date;
}