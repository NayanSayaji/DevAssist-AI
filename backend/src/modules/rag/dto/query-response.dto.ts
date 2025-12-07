import { ApiProperty } from '@nestjs/swagger';

export class SourceDto {
  @ApiProperty({
    description: 'Preview of the source chunk',
    example: 'This is a preview of the source text...',
  })
  chunk: string;

  @ApiProperty({
    description: 'Document ID of the source',
    example: 'abc123xyz',
  })
  docId: string;

  @ApiProperty({
    description: 'Similarity score',
    example: 0.95,
    required: false,
  })
  similarity?: number;
}

export class QueryResponseDto {
  @ApiProperty({
    description: 'AI-generated answer',
    example: 'Based on the documents, Task A depends on Task B...',
  })
  answer: string;

  @ApiProperty({
    description: 'Source chunks used for the answer',
    type: [SourceDto],
  })
  sources: SourceDto[];
}

