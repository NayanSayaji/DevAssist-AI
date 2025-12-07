import { Injectable, Logger } from '@nestjs/common';
import { StoryChunkRepository } from '../database/repositories/story-chunk.repository';
import { OllamaService } from '../ingestion/services/ollama.service';
import { ChatService } from '../chat/chat.service';
import { QueryResponseDto, SourceDto } from './dto/query-response.dto';
import { RAG_CONSTANTS } from '../../common/constants/app.constants';

@Injectable()
export class RagService {
  private readonly logger = new Logger(RagService.name);

  constructor(
    private readonly chunkRepository: StoryChunkRepository,
    private readonly ollamaService: OllamaService,
    private readonly chatService: ChatService,
  ) { }

  async query(question: string, chatId?: string): Promise<QueryResponseDto> {
    const startTime = Date.now();
    this.logger.debug(`Processing RAG query: "${question.substring(0, 50)}..."`);

    try {
      // Generate embedding for the question
      const embeddingStart = Date.now();
      const questionEmbedding =
        await this.ollamaService.generateEmbedding(question);
      this.logger.debug(
        `Embedding generated in ${Date.now() - embeddingStart}ms`,
      );

      // Find similar chunks
      const searchStart = Date.now();
      const similarChunks = await this.chunkRepository.findSimilarChunks(
        questionEmbedding,
        RAG_CONSTANTS.DEFAULT_SIMILARITY_LIMIT,
      );
      this.logger.debug(
        `Similarity search completed in ${Date.now() - searchStart}ms, found ${similarChunks.length} chunks`,
      );

      if (similarChunks.length === 0) {
        const noAnswerResponse = {
          answer: 'I could not find any relevant information in the uploaded documents to answer your question.',
          sources: [],
        };

        // Save messages to chat asynchronously (non-blocking)
        if (chatId) {
          this.saveMessagesAsync(chatId, question, noAnswerResponse.answer, []);
        }

        const duration = Date.now() - startTime;
        this.logger.debug(`RAG query completed in ${duration}ms (no chunks found)`);
        return noAnswerResponse;
      }

      // Build context from chunks
      const context = similarChunks
        .map((chunk) => chunk.chunk)
        .join('\n\n---\n\n');

      // Build prompt with context
      const prompt = `Based on the following context, answer the question. If the answer is not in the context, say so.

Context:
${context}

Question: ${question}

Answer:`;

      // Generate answer using LLM
      const completionStart = Date.now();
      const answer = await this.ollamaService.generateCompletion(prompt);
      this.logger.debug(
        `Completion generated in ${Date.now() - completionStart}ms`,
      );

      // Format sources
      const sources: SourceDto[] = similarChunks.map((chunk) => ({
        chunk: chunk.chunk.substring(0, 200) + '...', // Preview
        docId: chunk.docId,
        similarity: chunk.similarity,
      }));

      // Save messages to chat asynchronously (non-blocking)
      if (chatId) {
        this.saveMessagesAsync(chatId, question, answer, sources);
      }

      const duration = Date.now() - startTime;
      this.logger.debug(`RAG query completed successfully in ${duration}ms`);

      return {
        answer,
        sources,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `RAG query failed after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }

  /**
   * Save messages to chat asynchronously without blocking the response
   */
  private saveMessagesAsync(
    chatId: string,
    question: string,
    answer: string,
    sources: SourceDto[],
  ): void {
    // Fire and forget - don't wait for completion
    Promise.all([
      this.chatService.addMessage(chatId, 'user', question),
      this.chatService.addMessage(chatId, 'assistant', answer, sources),
    ]).catch((error) => {
      this.logger.error(
        `Failed to save messages to chat ${chatId}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      // Don't throw - we don't want to fail the request if message saving fails
    });
  }
}
