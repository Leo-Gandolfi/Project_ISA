import { EntityType } from "./enums";

export interface AuditLog {
    id: string;
    created_at: Date;

    action: string;
    message: string;

    user_id: string;
    entity_id: string;

    entity_type: EntityType;

    data: Record<string, any>;
}