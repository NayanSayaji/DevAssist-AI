import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateChatDto {
  @ApiProperty({
    description: 'Chat title',
    example: 'Updated Project Discussion',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;
}

