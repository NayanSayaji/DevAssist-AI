import { ApiProperty } from '@nestjs/swagger';

export class ChatResponseDto {
  @ApiProperty({ description: 'Chat ID', example: 'abc123xyz' })
  id: string;

  @ApiProperty({ description: 'Chat title', example: 'Project Discussion', nullable: true })
  title: string | null;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

