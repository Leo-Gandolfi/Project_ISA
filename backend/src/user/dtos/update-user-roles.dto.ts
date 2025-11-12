import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ArrayUnique, IsOptional, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateUserRolesDto {
  @ApiProperty({
    description: 'Role IDs to add to the user.',
    type: [String],
    example: [
      'afea8874-88e5-4241-b7e6-129387ab2c0e',
      '76282825-ade4-4436-a417-12bc474d46cb',
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  @Type(() => String)
  toAdd?: string[];

  @ApiProperty({
    description: 'Role IDs to remove from the user.',
    type: [String],
    example: ['63fbef85-f48e-4a60-9621-b762771b837b'],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  @Type(() => String)
  toRemove?: string[];
}
