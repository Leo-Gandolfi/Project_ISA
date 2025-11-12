import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { EntityType, Prisma } from 'generated/prisma';

export class CreateAuditLogDto {
    @ApiProperty({
        description: 'Action code that classifies the event.',
        example: 'Vaga criada',
    })
    @IsString()
    action: string;

    @ApiProperty({
        description: 'Message displayed in the UI for this event.',
        example: 'Criou a vaga Desenvolvedor Front-end',
    })
    @IsString()
    message: string;

    @ApiProperty({
        description: 'ID of the user who performed the event.',
        example: 'b1d5f7a8-9c32-4e0a-8b6f-1f2e3d4c5b6a',
    })
    @IsString()
    userId: string;

    @ApiProperty({
        description: 'Primary entity category affected by the event.',
        enum: EntityType,
        enumName: "EntityType",
        example: EntityType.VAGA,
    })
    @IsEnum(EntityType)
    entityType: EntityType;

    @ApiProperty({
        description: 'ID of the target entity affected by the event.',
        example: '3b98183f-5998-4247-8c2f-c8f806251f87',
    })
    @IsString()
    entityId: string;

    @ApiProperty({
        description: 'Structured context for the event to support filtering and auditing.',
        example: { jobTitle: 'Desenvolvedor Front-end' },
        type: 'object',
        additionalProperties: true,
    })
    data: Prisma.JsonObject;
}
