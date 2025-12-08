import { Readable } from 'stream';

/**
 * Interface for AI providers (GPT, Gemini, Ollama)
 * All AI providers must implement this interface
 */
export interface IAIProvider {
    /**
     * Generate embeddings for the given text
     * @param text - The text to generate embeddings for
     * @returns Promise resolving to an array of numbers representing the embedding
     */
    generateEmbedding(text: string): Promise<number[]>;

    /**
     * Generate a completion/response for the given prompt
     * @param prompt - The prompt to generate a completion for
     * @returns Promise resolving to the generated text
     */
    generateCompletion(prompt: string): Promise<string>;

    /**
     * Generate a streaming completion/response for the given prompt
     * @param prompt - The prompt to generate a completion for
     * @returns AsyncIterable that yields chunks of text as they are generated
     */
    generateCompletionStream(prompt: string): AsyncIterable<string>;

    /**
     * Get the expected embedding dimension for this provider
     * @returns The dimension of embeddings produced by this provider
     */
    getEmbeddingDimension(): number;
}

/**
 * Supported AI provider types
 */
export enum AIProviderType {
    GPT = 'gpt',
    GEMINI = 'gemini',
    OLLAMA = 'ollama',
}

/**
 * Database embedding dimension - must match all providers
 */
export const EMBEDDING_DIMENSION = 768;

