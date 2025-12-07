import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { RagService } from './rag.service';
import { QueryDto } from './dto/query.dto';
import { QueryResponseDto } from './dto/query-response.dto';
import { ErrorResponseDto } from '../../common/dto/base-response.dto';
import { API_TAGS, API_PATHS } from '../../common/constants/api.constants';

@ApiTags(API_TAGS.RAG)
@Controller(API_PATHS.RAG)
export class RagController {
  constructor(private readonly ragService: RagService) { }

  @Post('query')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ask a question using RAG' })
  @ApiBody({ type: QueryDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Query processed successfully',
    type: QueryResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request',
    type: ErrorResponseDto,
  })
  async query(
    @Body() queryDto: QueryDto,
  ): Promise<QueryResponseDto> {
    const result = await this.ragService.query(queryDto.question, queryDto.chatId);
    return result;
  }
}

