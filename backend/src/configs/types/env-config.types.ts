export type AIProviderType = 'gpt' | 'gemini' | 'ollama';

export interface EnvironmentConfig {
    ENVIRONMENT: string;
    PORT: number;
    GLOBAL_PREFIX: string;
    BASE_URL: string;
    /*
     * Database configuration
     */
    DB_HOST: string;
    DB_PORT: number;
    DB_USERNAME: string;
    DB_PASSWORD: string;
    DB_NAME: string;
    DB_CONNECTION_POOL_SIZE: number;
    DB_CONNECTION_NAME: string;
    /*
     * AI Provider configuration
     */
    AI_PROVIDER: AIProviderType;
    /*
     * OpenAI (GPT) configuration
     */
    OPENAI_API_KEY?: string;
    OPENAI_EMBEDDING_MODEL?: string;
    OPENAI_LLM_MODEL?: string;
    /*
     * Google Gemini configuration
     */
    GEMINI_API_KEY?: string;
    GEMINI_EMBEDDING_MODEL?: string;
    GEMINI_LLM_MODEL?: string;
    /*
     * Ollama configuration
     */
    OLLAMA_URL: string;
    EMBEDDING_MODEL: string;
    LLM_MODEL: string;
}