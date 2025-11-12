import { ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

export class RegionFiltersDto extends OmitType(PaginationDto, ['order'] as const) {
    @ApiPropertyOptional({
        description: 'Region acronym (IBGE).',
    })
    @IsOptional()
    @IsString()
    acronym?: string;

    @ApiPropertyOptional({
        description: 'Full region name (Portuguese).',
    })
    @IsOptional()
    @IsString()
    name?: string;
}
