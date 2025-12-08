import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUUID, IsEnum } from 'class-validator';
import { AIProviderType } from '../../ingestion/interfaces/ai-provider.interface';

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

  @ApiProperty({
    description: 'AI provider to use (gpt, gemini, or ollama)',
    example: 'gpt',
    enum: AIProviderType,
    required: false,
  })
  @IsOptional()
  @IsEnum(AIProviderType)
  provider?: AIProviderType;
}

