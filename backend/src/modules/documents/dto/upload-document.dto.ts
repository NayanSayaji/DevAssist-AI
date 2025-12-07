import { ApiProperty } from '@nestjs/swagger';

export class UploadDocumentResponseDto {
  @ApiProperty({
    description: 'Document ID',
    example: 'abc123xyz',
  })
  docId: string;

  @ApiProperty({
    description: 'Original file name',
    example: 'story.pdf',
  })
  fileName: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1024000,
  })
  fileSize: number;
}

