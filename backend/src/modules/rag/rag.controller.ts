import { Controller, Post, Body, HttpCode, HttpStatus, Res } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { RagService } from './rag.service';
import { QueryDto } from './dto/query.dto';
import { QueryResponseDto } from './dto/query-response.dto';
import { ErrorResponseDto } from '../../common/dto/base-response.dto';
import { API_TAGS, API_PATHS } from '../../common/constants/api.constants';
import { AIProviderType } from '../ingestion/interfaces/ai-provider.interface';

@ApiTags(API_TAGS.RAG)
@Controller(API_PATHS.RAG)
export class RagController {
  constructor(private readonly ragService: RagService) { }

  @Post('query')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ask a question using RAG (non-streaming)' })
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
    const result = await this.ragService.query(
      queryDto.question,
      queryDto.chatId,
      queryDto.provider,
    );
    return result;
  }

  @Post('query/stream')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ask a question using RAG with streaming response' })
  @ApiBody({ type: QueryDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Streaming response (Server-Sent Events)',
  })
  async queryStream(
    @Body() queryDto: QueryDto,
    @Res() res: Response,
  ): Promise<void> {
    // Set headers for Server-Sent Events
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    try {
      for await (const chunk of this.ragService.queryStream(
        queryDto.question,
        queryDto.chatId,
        queryDto.provider,
      )) {
        // Format as Server-Sent Events
        const data = JSON.stringify(chunk);
        res.write(`data: ${data}\n\n`);
      }

      // Send done event
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      const errorData = JSON.stringify({
        type: 'error',
        data: error instanceof Error ? error.message : 'Unknown error',
      });
      res.write(`data: ${errorData}\n\n`);
      res.end();
    }
  }
}

