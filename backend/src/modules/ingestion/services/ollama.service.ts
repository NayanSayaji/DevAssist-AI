import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../../configs/config.service';
import { IAIProvider, EMBEDDING_DIMENSION } from '../interfaces/ai-provider.interface';

@Injectable()
export class OllamaService implements IAIProvider {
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

  async *generateCompletionStream(prompt: string): AsyncIterable<string> {
    const startTime = Date.now();
    this.logger.debug(`Generating Ollama streaming completion for prompt (length: ${prompt.length})`);

    try {
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.llmModel,
          prompt,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ollama streaming API error: ${response.statusText} - ${errorText}`,
        );
      }

      if (!response.body) {
        throw new Error('Response body is null');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.trim()) {
              try {
                const data = JSON.parse(line);
                if (data.response) {
                  yield data.response;
                }
              } catch (e) {
                // Skip invalid JSON lines
                continue;
              }
            }
          }
        }

        // Process remaining buffer
        if (buffer.trim()) {
          try {
            const data = JSON.parse(buffer);
            if (data.response) {
              yield data.response;
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      } finally {
        reader.releaseLock();
      }

      const duration = Date.now() - startTime;
      this.logger.debug(`Ollama streaming completion finished in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Failed to generate Ollama streaming completion after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }

  getEmbeddingDimension(): number {
    return EMBEDDING_DIMENSION; // 768 dimensions to match database schema
  }
}

