import { ApiProperty } from '@nestjs/swagger';
import { UploadDocumentResponseDto } from './upload-document.dto';

export class UploadDocumentsResponseDto {
  @ApiProperty({
    description: 'List of uploaded documents',
    type: [UploadDocumentResponseDto],
  })
  documents: UploadDocumentResponseDto[];

  @ApiProperty({
    description: 'Total number of files uploaded',
    example: 3,
  })
  total: number;

  @ApiProperty({
    description: 'Number of successful uploads',
    example: 3,
  })
  successful: number;

  @ApiProperty({
    description: 'Number of failed uploads',
    example: 0,
  })
  failed: number;
}

