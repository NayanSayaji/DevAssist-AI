import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentConfig } from './types/env-config.types';
import { ENVIRONMENTS } from './config.constants';

@Injectable()
export class AppConfigService {
    public readonly ENV_CONFIG: EnvironmentConfig;
    public readonly IS_PRODUCTION: boolean;
    constructor(private readonly configService: ConfigService) {
        this.IS_PRODUCTION = this.configService.get<string>('ENVIRONMENT', ENVIRONMENTS.DEVELOPMENT) === ENVIRONMENTS.PRODUCTION;

        this.ENV_CONFIG = {
            ENVIRONMENT: this.configService.get<string>('ENVIRONMENT', 'DEVELOPMENT'),
            PORT: this.configService.get<number>('PORT', 3000),
            GLOBAL_PREFIX: this.configService.get<string>('GLOBAL_PREFIX', 'api'),
            BASE_URL: this.configService.get<string>('BASE_URL', 'http://localhost'),
            // Database configuration
            DB_HOST: this.configService.get<string>('DB_HOST', 'localhost'),
            DB_PORT: this.configService.get<number>('DB_PORT', 5432),
            DB_USERNAME: this.configService.get<string>('DB_USERNAME', 'postgres'),
            DB_PASSWORD: this.configService.get<string>('DB_PASSWORD', 'postgres'),
            DB_NAME: this.configService.get<string>('DB_NAME', 'postgres'),
            DB_CONNECTION_POOL_SIZE: this.configService.get<number>('DB_CONNECTION_POOL_SIZE', 10),
            DB_CONNECTION_NAME: this.configService.get<string>('DB_CONNECTION_NAME', 'default'),
            // AI Provider configuration
            AI_PROVIDER: this.configService.get<'gpt' | 'gemini' | 'ollama'>('AI_PROVIDER', 'ollama'),
            // OpenAI (GPT) configuration
            OPENAI_API_KEY: this.configService.get<string>('OPENAI_API_KEY'),
            OPENAI_EMBEDDING_MODEL: this.configService.get<string>('OPENAI_EMBEDDING_MODEL', 'text-embedding-3-small'),
            OPENAI_LLM_MODEL: this.configService.get<string>('OPENAI_LLM_MODEL', 'gpt-3.5-turbo'),
            // Google Gemini configuration
            GEMINI_API_KEY: this.configService.get<string>('GEMINI_API_KEY'),
            GEMINI_EMBEDDING_MODEL: this.configService.get<string>('GEMINI_EMBEDDING_MODEL', 'models/embedding-001'),
            GEMINI_LLM_MODEL: this.configService.get<string>('GEMINI_LLM_MODEL', 'gemini-pro'),
            // Ollama configuration
            OLLAMA_URL: this.configService.get<string>('OLLAMA_URL', 'http://localhost:11434'),
            EMBEDDING_MODEL: this.configService.get<string>('EMBEDDING_MODEL', 'nomic-embed-text'),
            LLM_MODEL: this.configService.get<string>('LLM_MODEL', 'llama3'),
        };
    }
}

