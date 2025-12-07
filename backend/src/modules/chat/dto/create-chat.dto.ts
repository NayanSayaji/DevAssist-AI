import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateChatDto {
  @ApiProperty({
    description: 'Chat title',
    example: 'Project Discussion',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;
}

