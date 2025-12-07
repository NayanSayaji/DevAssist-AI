import { ApiProperty } from '@nestjs/swagger';

export class DocumentResponseDto {
  @ApiProperty({ description: 'Document ID', example: 'abc123xyz' })
  id: string;

  @ApiProperty({ description: 'File name', example: 'story.pdf' })
  fileName: string;

  @ApiProperty({ description: 'File type', example: 'pdf' })
  fileType: string;

  @ApiProperty({ description: 'File size in bytes', example: 1024000 })
  fileSize: number;

  @ApiProperty({ description: 'File path', example: '/uploads/abc123xyz.pdf' })
  filePath: string;

  @ApiProperty({
    description: 'Processing status',
    example: 'completed',
    enum: ['pending', 'processing', 'completed', 'failed'],
  })
  status: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;
}

