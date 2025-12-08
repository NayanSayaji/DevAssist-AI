import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../../configs/config.service';
import { IAIProvider, EMBEDDING_DIMENSION } from '../interfaces/ai-provider.interface';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService implements IAIProvider {
  private readonly logger = new Logger(GeminiService.name);
  private readonly genAI: GoogleGenerativeAI;
  private readonly embeddingModel: string;
  private readonly llmModel: string;

  constructor(private readonly configService: AppConfigService) {
    const apiKey = configService.ENV_CONFIG.GEMINI_API_KEY || '';
    this.embeddingModel = configService.ENV_CONFIG.GEMINI_EMBEDDING_MODEL || 'models/embedding-001';
    this.llmModel = configService.ENV_CONFIG.GEMINI_LLM_MODEL || 'gemini-pro';

    if (!apiKey) {
      this.logger.warn('Gemini API key not configured');
      // Create client anyway, will fail on actual usage
      this.genAI = new GoogleGenerativeAI('');
    } else {
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const startTime = Date.now();
    this.logger.debug(`Generating Gemini embedding for text (length: ${text.length})`);

    try {
      const model = this.genAI.getGenerativeModel({ model: this.embeddingModel });
      const result = await model.embedContent(text);
      const embedding = result.embedding.values;

      const duration = Date.now() - startTime;
      this.logger.debug(`Gemini embedding generated in ${duration}ms`);
      return embedding;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Failed to generate Gemini embedding after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }

  async generateCompletion(prompt: string): Promise<string> {
    const startTime = Date.now();
    this.logger.debug(`Generating Gemini completion for prompt (length: ${prompt.length})`);

    try {
      const model = this.genAI.getGenerativeModel({ model: this.llmModel });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const duration = Date.now() - startTime;
      this.logger.debug(`Gemini completion generated in ${duration}ms`);
      return text;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Failed to generate Gemini completion after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }

  async *generateCompletionStream(prompt: string): AsyncIterable<string> {
    const startTime = Date.now();
    this.logger.debug(`Generating Gemini streaming completion for prompt (length: ${prompt.length})`);

    try {
      const model = this.genAI.getGenerativeModel({ model: this.llmModel });
      const result = await model.generateContentStream(prompt);

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield text;
        }
      }

      const duration = Date.now() - startTime;
      this.logger.debug(`Gemini streaming completion finished in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Failed to generate Gemini streaming completion after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }

  getEmbeddingDimension(): number {
    return EMBEDDING_DIMENSION; // 768 dimensions to match database schema
  }
}
