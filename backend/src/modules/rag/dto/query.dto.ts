import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class QueryDto {
  @ApiProperty({
    description: 'The question to ask',
    example: 'What is story ABC dependency?',
  })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({
    description: 'Chat ID to save the message to',
    example: 'abc123xyz',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  chatId?: string;
}

