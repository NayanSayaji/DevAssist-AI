import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../../configs/config.service';
import { IAIProvider, EMBEDDING_DIMENSION } from '../interfaces/ai-provider.interface';
import OpenAI from 'openai';

@Injectable()
export class GPTService implements IAIProvider {
    private readonly logger = new Logger(GPTService.name);
    private readonly client: OpenAI;
    private readonly embeddingModel: string;
    private readonly llmModel: string;

    constructor(private readonly configService: AppConfigService) {
        const apiKey = configService.ENV_CONFIG.OPENAI_API_KEY || '';
        this.embeddingModel = configService.ENV_CONFIG.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';
        this.llmModel = configService.ENV_CONFIG.OPENAI_LLM_MODEL || 'gpt-3.5-turbo';

        if (!apiKey) {
            this.logger.warn('OpenAI API key not configured');
            // Create client anyway, will fail on actual usage
            this.client = new OpenAI({ apiKey: '' });
        } else {
            this.client = new OpenAI({ apiKey });
        }
    }

    async generateEmbedding(text: string): Promise<number[]> {
        const startTime = Date.now();
        this.logger.debug(`Generating GPT embedding for text (length: ${text.length})`);

        try {
            const response = await this.client.embeddings.create({
                model: this.embeddingModel,
                input: text,
                dimensions: EMBEDDING_DIMENSION, // Match database schema dimension
            });

            const duration = Date.now() - startTime;
            this.logger.debug(`GPT embedding generated in ${duration}ms`);
            return response.data[0].embedding;
        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger.error(
                `Failed to generate GPT embedding after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
            );
            throw error;
        }
    }

    async generateCompletion(prompt: string): Promise<string> {
        const startTime = Date.now();
        this.logger.debug(`Generating GPT completion for prompt (length: ${prompt.length})`);

        try {
            const response = await this.client.chat.completions.create({
                model: this.llmModel,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.7,
            });

            const duration = Date.now() - startTime;
            this.logger.debug(`GPT completion generated in ${duration}ms`);
            return response.choices[0].message.content || '';
        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger.error(
                `Failed to generate GPT completion after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
            );
            throw error;
        }
    }

    async *generateCompletionStream(prompt: string): AsyncIterable<string> {
        const startTime = Date.now();
        this.logger.debug(`Generating GPT streaming completion for prompt (length: ${prompt.length})`);

        try {
            const stream = await this.client.chat.completions.create({
                model: this.llmModel,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                stream: true,
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                    yield content;
                }
            }

            const duration = Date.now() - startTime;
            this.logger.debug(`GPT streaming completion finished in ${duration}ms`);
        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger.error(
                `Failed to generate GPT streaming completion after ${duration}ms: ${error instanceof Error ? error.message : 'Unknown error'}`,
            );
            throw error;
        }
    }

    getEmbeddingDimension(): number {
        return EMBEDDING_DIMENSION; // 768 dimensions to match database schema
    }
}
