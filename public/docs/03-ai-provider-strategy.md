# AI Provider Strategy Pattern

## Overview

The AI Provider Strategy pattern allows the application to support multiple AI providers (GPT, Gemini, Ollama) with a unified interface. This enables users to choose their preferred provider and makes it easy to add new providers in the future.

## Architecture

### Interface Definition

All AI providers implement the `IAIProvider` interface:

```typescript
export interface IAIProvider {
  // Generate embeddings for text
  generateEmbedding(text: string): Promise<number[]>;
  
  // Generate completion (non-streaming)
  generateCompletion(prompt: string): Promise<string>;
  
  // Generate completion (streaming)
  generateCompletionStream(prompt: string): AsyncIterable<string>;
  
  // Get embedding dimension
  getEmbeddingDimension(): number;
}
```

### Provider Implementations

#### 1. GPT Service (OpenAI)

**Features:**
- Uses official `openai` SDK
- Supports streaming responses
- Configurable models and temperature
- 768-dimensional embeddings (configurable)

**Configuration:**
```env
OPENAI_API_KEY=your_key_here
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_LLM_MODEL=gpt-3.5-turbo
```

**Usage:**
```typescript
const gptService = new GPTService(configService);
const embedding = await gptService.generateEmbedding("Hello world");
const answer = await gptService.generateCompletion("What is AI?");
```

#### 2. Gemini Service (Google)

**Features:**
- Uses official `@google/generative-ai` SDK
- Supports streaming responses
- Configurable models
- 768-dimensional embeddings

**Configuration:**
```env
GEMINI_API_KEY=your_key_here
GEMINI_EMBEDDING_MODEL=models/embedding-001
GEMINI_LLM_MODEL=gemini-pro
```

**Usage:**
```typescript
const geminiService = new GeminiService(configService);
const embedding = await geminiService.generateEmbedding("Hello world");
const answer = await geminiService.generateCompletion("What is AI?");
```

#### 3. Ollama Service (Local)

**Features:**
- Uses REST API (no SDK required)
- Supports streaming responses
- Runs locally (no API keys needed)
- 768-dimensional embeddings

**Configuration:**
```env
OLLAMA_URL=http://localhost:11434
EMBEDDING_MODEL=nomic-embed-text
LLM_MODEL=llama3
```

**Usage:**
```typescript
const ollamaService = new OllamaService(configService);
const embedding = await ollamaService.generateEmbedding("Hello world");
const answer = await ollamaService.generateCompletion("What is AI?");
```

## Factory Pattern

The `AIProviderFactory` is responsible for creating and returning the appropriate provider:

```typescript
@Injectable()
export class AIProviderFactory {
  constructor(
    private readonly gptService: GPTService,
    private readonly geminiService: GeminiService,
    private readonly ollamaService: OllamaService,
  ) {}

  getProvider(providerType?: AIProviderType): IAIProvider {
    const type = providerType || this.configService.ENV_CONFIG.AI_PROVIDER;
    
    switch (type) {
      case AIProviderType.GPT:
        return this.gptService;
      case AIProviderType.GEMINI:
        return this.geminiService;
      case AIProviderType.OLLAMA:
        return this.ollamaService;
      default:
        return this.ollamaService; // Fallback
    }
  }
}
```

## Usage in RAG Service

```typescript
@Injectable()
export class RagService {
  constructor(
    private readonly aiProviderFactory: AIProviderFactory,
  ) {}

  async query(question: string, providerType?: AIProviderType) {
    // Get provider based on request or default
    const provider = this.aiProviderFactory.getProvider(providerType);
    
    // Use provider - same interface regardless of implementation
    const embedding = await provider.generateEmbedding(question);
    const answer = await provider.generateCompletion(prompt);
    
    return { answer, sources };
  }
}
```

## Streaming Support

All providers support streaming for real-time responses:

```typescript
async *queryStream(question: string, providerType?: AIProviderType) {
  const provider = this.aiProviderFactory.getProvider(providerType);
  
  // Stream the answer chunk by chunk
  for await (const chunk of provider.generateCompletionStream(prompt)) {
    yield { type: 'chunk', data: chunk };
  }
}
```

## Adding a New Provider

To add a new AI provider:

1. **Create the service:**
```typescript
@Injectable()
export class NewProviderService implements IAIProvider {
  async generateEmbedding(text: string): Promise<number[]> {
    // Implementation
  }
  
  async generateCompletion(prompt: string): Promise<string> {
    // Implementation
  }
  
  async *generateCompletionStream(prompt: string): AsyncIterable<string> {
    // Streaming implementation
  }
  
  getEmbeddingDimension(): number {
    return EMBEDDING_DIMENSION;
  }
}
```

2. **Register in module:**
```typescript
@Module({
  providers: [
    GPTService,
    GeminiService,
    OllamaService,
    NewProviderService, // Add here
    AIProviderFactory,
  ],
})
```

3. **Update factory:**
```typescript
getProvider(providerType?: AIProviderType): IAIProvider {
  switch (type) {
    // ... existing cases
    case AIProviderType.NEW_PROVIDER:
      return this.newProviderService;
  }
}
```

4. **Add configuration:**
```typescript
// In env-config.types.ts
NEW_PROVIDER_API_KEY?: string;
NEW_PROVIDER_MODEL?: string;
```

## Benefits

1. **Flexibility**: Switch providers without code changes
2. **Testability**: Mock providers easily for testing
3. **Extensibility**: Add new providers without modifying existing code
4. **Consistency**: Same interface across all providers
5. **User Choice**: Users can select their preferred provider

## Embedding Dimension Consistency

**Important**: All providers must produce embeddings with the same dimension (768) to ensure compatibility with the vector database.

- Database schema: `vector(768)`
- All providers configured to return 768 dimensions
- Validation ensures dimension matches before querying

## Error Handling

Each provider handles errors independently:

```typescript
try {
  const embedding = await provider.generateEmbedding(text);
} catch (error) {
  // Provider-specific error handling
  this.logger.error(`Provider error: ${error.message}`);
  throw error;
}
```

## Performance Considerations

1. **Connection Pooling**: Each provider manages its own connections
2. **Timeout Handling**: Configurable timeouts per provider
3. **Retry Logic**: Can be added per provider if needed
4. **Caching**: Embeddings can be cached (future enhancement)

