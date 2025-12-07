import {
  Controller,
  Post,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { IngestionService } from './ingestion.service';
import { IngestionResponseDto } from './dto/ingestion-response.dto';
import { ErrorResponseDto } from '../../common/dto/base-response.dto';
import { API_TAGS, API_PATHS } from '../../common/constants/api.constants';

@ApiTags(API_TAGS.INGESTION)
@Controller(API_PATHS.INGEST)
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) { }

  @Post(':docId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate embeddings for a document' })
  @ApiParam({
    name: 'docId',
    description: 'Document ID to process',
    example: 'abc123xyz',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Document processed successfully',
    type: IngestionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Document not found',
    type: ErrorResponseDto,
  })
  async generateEmbeddings(
    @Param('docId') docId: string,
  ): Promise<IngestionResponseDto> {
    const result = await this.ingestionService.processDocument(docId);
    return result
  }
}

