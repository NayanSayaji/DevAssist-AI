import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../../configs/config.service';
import { IAIProvider, AIProviderType } from '../interfaces/ai-provider.interface';
import { GPTService } from './gpt.service';
import { GeminiService } from './gemini.service';
import { OllamaService } from './ollama.service';

@Injectable()
export class AIProviderFactory {
  private readonly logger = new Logger(AIProviderFactory.name);

  constructor(
    private readonly configService: AppConfigService,
    private readonly gptService: GPTService,
    private readonly geminiService: GeminiService,
    private readonly ollamaService: OllamaService,
  ) {}

  /**
   * Get the AI provider based on the provider type
   * @param providerType - The type of provider to get (defaults to configured provider)
   * @returns The AI provider instance
   */
  getProvider(providerType?: AIProviderType | string): IAIProvider {
    // Use provided type or fall back to configured default
    const configuredProvider = this.configService.ENV_CONFIG.AI_PROVIDER as AIProviderType;
    let type: AIProviderType;
    
    if (providerType) {
      // Normalize string to enum value
      const normalized = String(providerType).toLowerCase();
      if (normalized === 'gpt') {
        type = AIProviderType.GPT;
      } else if (normalized === 'gemini') {
        type = AIProviderType.GEMINI;
      } else if (normalized === 'ollama') {
        type = AIProviderType.OLLAMA;
      } else {
        type = configuredProvider || AIProviderType.OLLAMA;
      }
    } else {
      type = configuredProvider || AIProviderType.OLLAMA;
    }

    this.logger.debug(`Getting AI provider: ${type}`);

    switch (type) {
      case AIProviderType.GPT:
        return this.gptService;
      case AIProviderType.GEMINI:
        return this.geminiService;
      case AIProviderType.OLLAMA:
        return this.ollamaService;
      default:
        this.logger.warn(`Unknown provider type: ${type}, falling back to Ollama`);
        return this.ollamaService;
    }
  }

  /**
   * Get all available providers
   * @returns Array of available provider types
   */
  getAvailableProviders(): AIProviderType[] {
    return Object.values(AIProviderType);
  }
}

