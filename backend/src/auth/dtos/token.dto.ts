import { ApiProperty } from '@nestjs/swagger';

export class TokenDto {
  @ApiProperty({
    description: 'The JWT token for authentication',
    required: true,
  })
  token: string;
}