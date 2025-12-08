import { Injectable, Logger } from '@nestjs/common';
import { StoryChunkRepository } from '../database/repositories/story-chunk.repository';
import { AIProviderFactory } from '../ingestion/services/ai-provider.factory';
import { ChatService } from '../chat/chat.service';
import { QueryResponseDto, SourceDto } from './dto/query-response.dto';
import { RAG_CONSTANTS } from '../../common/constants/app.constants';
import { AIProviderType, EMBEDDING_DIMENSION } from '../ingestion/interfaces/ai-provider.interface';

@Injectable()
export class RagService {
  private readonly logger = new Logger(RagService.name);

  constructor(
    private readonly chunkRepository: StoryChunkRepository,
    private readonly aiProviderFactory: AIProviderFactory,
    private readonly chatService: ChatService,
  ) { }

  async query(question: string, chatId?: string, providerType?: AIProviderType): Promise<QueryResponseDto> {
    const startTime = Date.now();
    this.logger.debug(`Processing RAG query: "${question.substring(0, 50)}..."`);

    try {
      // Get the AI provider based on the requested type
      const aiProvider = this.aiProviderFactory.getProvider(providerType);
      const providerName = providerType || 'default';
      this.logger.debug(`Using AI provider: ${providerName}`);

      // Generate embedding for the question
      const embeddingStart = Date.now();
      const questionEmbedding =
        await aiProvider.generateEmbedding(question);

      // Validate embedding dimension
      if (questionEmbedding.length !== EMBEDDING_DIMENSION) {
        throw new Error(
          `Embedding dimension mismatch: expected ${EMBEDDING_DIMENSION}, got ${questionEmbedding.length}. ` +
          `Please ensure all embeddings use the same dimension (${EMBEDDING_DIMENSION}).`,
        );
      }

      this.logger.debug(
        `Embedding generated in ${Date.now() - embeddingStart}ms (dimension: ${questionEmbedding.length})`,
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
      const answer = await aiProvider.generateCompletion(prompt);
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
   * Stream a RAG query response
   * @param question - The question to ask
   * @param chatId - Optional chat ID to save messages to
   * @param providerType - Optional AI provider type
   * @returns AsyncIterable that yields chunks of the answer as they are generated
   */
  async *queryStream(
    question: string,
    chatId?: string,
    providerType?: AIProviderType,
  ): AsyncIterable<{ type: 'chunk' | 'sources' | 'done'; data: any }> {
    const startTime = Date.now();
    this.logger.debug(`Processing streaming RAG query: "${question.substring(0, 50)}..."`);

    let sources: SourceDto[] = [];
    let fullAnswer = '';

    try {
      // Get the AI provider based on the requested type
      const aiProvider = this.aiProviderFactory.getProvider(providerType);
      const providerName = providerType || 'default';
      this.logger.debug(`Using AI provider: ${providerName}`);

      // Generate embedding for the question
      const embeddingStart = Date.now();
      const questionEmbedding = await aiProvider.generateEmbedding(question);

      // Validate embedding dimension
      if (questionEmbedding.length !== EMBEDDING_DIMENSION) {
        throw new Error(
          `Embedding dimension mismatch: expected ${EMBEDDING_DIMENSION}, got ${questionEmbedding.length}. ` +
          `Please ensure all embeddings use the same dimension (${EMBEDDING_DIMENSION}).`,
        );
      }

      this.logger.debug(
        `Embedding generated in ${Date.now() - embeddingStart}ms (dimension: ${questionEmbedding.length})`,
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
        const noAnswer = 'I could not find any relevant information in the uploaded documents to answer your question.';

        // Stream the no-answer message
        for (const char of noAnswer) {
          yield { type: 'chunk' as const, data: char };
          fullAnswer += char;
        }

        // Save messages to chat asynchronously
        if (chatId) {
          this.saveMessagesAsync(chatId, question, fullAnswer, []);
        }

        yield { type: 'sources' as const, data: [] };
        yield { type: 'done' as const, data: null };
        return;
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

      // Format sources
      sources = similarChunks.map((chunk) => ({
        chunk: chunk.chunk.substring(0, 200) + '...',
        docId: chunk.docId,
        similarity: chunk.similarity,
      }));

      // Stream the answer using LLM
      const completionStart = Date.now();
      for await (const chunk of aiProvider.generateCompletionStream(prompt)) {
        yield { type: 'chunk' as const, data: chunk };
        fullAnswer += chunk;
      }
      this.logger.debug(
        `Streaming completion finished in ${Date.now() - completionStart}ms`,
      );

      // Send sources
      yield { type: 'sources' as const, data: sources };

      // Save messages to chat asynchronously (non-blocking)
      if (chatId) {
        this.saveMessagesAsync(chatId, question, fullAnswer, sources);
      }

      const duration = Date.now() - startTime;
      this.logger.debug(`Streaming RAG query completed successfully in ${duration}ms`);

      yield { type: 'done' as const, data: null };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Streaming RAG query failed after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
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
