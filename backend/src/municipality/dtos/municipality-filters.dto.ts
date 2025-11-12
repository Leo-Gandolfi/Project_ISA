import { ApiPropertyOptional, OmitType } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString } from "class-validator";
import { ToInt } from "src/common/decorators/to-int.decorator";
import { PaginationDto } from "src/common/dtos/pagination.dto";

export class MunicipalityFiltersDto extends OmitType(PaginationDto, ['order'] as const) {
    @ApiPropertyOptional({
        description: 'Full municipality name (Portuguese).',
    })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional({
        description: 'Numeric State identifier (IBGE).',
    })
    @IsOptional()
    @ToInt()
    @IsInt()
    stateId?: number;

    @ApiPropertyOptional({
        description: 'State acronym (IBGE).',
    })
    @IsOptional()
    @IsString()
    stateAcronym?: string;

    @ApiPropertyOptional({
        description: 'Full state name (Portuguese).',
    })
    @IsOptional()
    @IsString()
    stateName?: string;

    @ApiPropertyOptional({
        description: 'Numeric Region identifier (IBGE).',
    })
    @IsOptional()
    @ToInt()
    @IsInt()
    regionId?: number;

    @ApiPropertyOptional({
        description: 'Region acronym (IBGE).',
    })
    @IsOptional()
    @IsString()
    regionAcronym?: string;

    @ApiPropertyOptional({
        description: 'Full region name (Portuguese).',
    })
    @IsOptional()
    @IsString()
    regionName?: string;
}