import { ApiProperty } from '@nestjs/swagger';

export class IngestionResponseDto {
    @ApiProperty({
        description: 'Document ID',
        example: 'abc123xyz',
    })
    docId: string;

    @ApiProperty({
        description: 'Number of chunks processed',
        example: 15,
    })
    chunksProcessed: number;

    @ApiProperty({
        description: 'Processing status',
        example: 'completed',
        enum: ['pending', 'processing', 'completed', 'failed'],
    })
    status: string;
}

