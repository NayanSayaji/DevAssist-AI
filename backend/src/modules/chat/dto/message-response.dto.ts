import { ApiProperty } from '@nestjs/swagger';

export class SourceDto {
  @ApiProperty({ description: 'Source chunk preview' })
  chunk: string;

  @ApiProperty({ description: 'Document ID' })
  docId: string;

  @ApiProperty({ description: 'Similarity score', required: false })
  similarity?: number;
}

export class MessageResponseDto {
  @ApiProperty({ description: 'Message ID' })
  id: string;

  @ApiProperty({ description: 'Chat ID' })
  chatId: string;

  @ApiProperty({ description: 'Message role', enum: ['user', 'assistant'] })
  role: string;

  @ApiProperty({ description: 'Message content' })
  content: string;

  @ApiProperty({ description: 'Sources (for assistant messages)', type: [SourceDto], required: false })
  sources?: SourceDto[];

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;
}

