import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../../configs/config.service';

@Injectable()
export class OllamaService {
  private readonly logger = new Logger(OllamaService.name);
  private readonly ollamaUrl: string;
  private readonly embeddingModel: string;
  private readonly llmModel: string;
  private readonly timeout: number = 120000; // 2 minutes timeout

  constructor(private readonly configService: AppConfigService) {
    this.ollamaUrl = configService.ENV_CONFIG.OLLAMA_URL || 'http://localhost:11434';
    this.embeddingModel = configService.ENV_CONFIG.EMBEDDING_MODEL || 'nomic-embed-text';
    this.llmModel = configService.ENV_CONFIG.LLM_MODEL || 'llama3';
  }

  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeout: number = this.timeout,
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${timeout}ms`);
      }
      throw error;
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const startTime = Date.now();
    this.logger.debug(`Generating embedding for text (length: ${text.length})`);

    try {
      const response = await this.fetchWithTimeout(
        `${this.ollamaUrl}/api/embeddings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: this.embeddingModel,
            prompt: text,
          }),
        },
        30000, // 30 seconds for embeddings
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ollama embedding API error: ${response.statusText} - ${errorText}`,
        );
      }

      const data = await response.json();
      const duration = Date.now() - startTime;
      this.logger.debug(`Embedding generated in ${duration}ms`);
      return data.embedding;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Failed to generate embedding after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }

  async generateCompletion(prompt: string): Promise<string> {
    const startTime = Date.now();
    this.logger.debug(`Generating completion for prompt (length: ${prompt.length})`);

    try {
      const response = await this.fetchWithTimeout(
        `${this.ollamaUrl}/api/generate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: this.llmModel,
            prompt,
            stream: false,
          }),
        },
        this.timeout, // Full timeout for LLM generation
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ollama completion API error: ${response.statusText} - ${errorText}`,
        );
      }

      const data = await response.json();
      const duration = Date.now() - startTime;
      this.logger.debug(`Completion generated in ${duration}ms`);
      return data.response;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Failed to generate completion after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }
}

