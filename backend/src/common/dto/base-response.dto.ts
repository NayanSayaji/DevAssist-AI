import { ApiProperty } from '@nestjs/swagger';

export class BaseResponseDto<T> {
  @ApiProperty({ description: 'Indicates if the request was successful' })
  success: boolean;

  @ApiProperty({ description: 'Response data' })
  data: T;

  @ApiProperty({ description: 'Optional message', required: false })
  message?: string;

  @ApiProperty({ description: 'Response timestamp' })
  timestamp: string;
}

export class ErrorResponseDto {
  @ApiProperty({ description: 'Indicates if the request was successful' })
  success: false;

  @ApiProperty({ description: 'Error details' })
  error: {
    message: string;
    statusCode: number;
    timestamp: string;
  };
}

