# Design Patterns Used

This document explains the design patterns implemented in DevAssist AI and why they're important for production-grade applications.

## 1. Strategy Pattern - AI Provider Selection

### Purpose
Allow the application to switch between different AI providers (GPT, Gemini, Ollama) at runtime without changing the core logic.

### Implementation

**Interface Definition:**
```typescript
export interface IAIProvider {
  generateEmbedding(text: string): Promise<number[]>;
  generateCompletion(prompt: string): Promise<string>;
  generateCompletionStream(prompt: string): AsyncIterable<string>;
  getEmbeddingDimension(): number;
}
```

**Factory Pattern:**
```typescript
@Injectable()
export class AIProviderFactory {
  getProvider(providerType?: AIProviderType): IAIProvider {
    switch (type) {
      case AIProviderType.GPT: return this.gptService;
      case AIProviderType.GEMINI: return this.geminiService;
      case AIProviderType.OLLAMA: return this.ollamaService;
    }
  }
}
```

### Benefits
- **Flexibility**: Easy to add new providers
- **Testability**: Can mock providers easily
- **Consistency**: All providers have the same interface
- **Runtime Selection**: Users can choose provider per request

### Usage
```typescript
const provider = aiProviderFactory.getProvider('gpt');
const answer = await provider.generateCompletion(prompt);
```

## 2. Repository Pattern

### Purpose
Abstract data access logic, making it easier to test and maintain.

### Implementation

**Repository Interface:**
```typescript
@Injectable()
export class StoryChunkRepository {
  async findSimilarChunks(
    embedding: number[],
    limit: number
  ): Promise<SimilarChunk[]>
  
  async createMany(chunks: Partial<StoryChunk>[]): Promise<StoryChunk[]>
}
```

### Benefits
- **Testability**: Can mock repositories for unit tests
- **Maintainability**: Database changes isolated to repositories
- **Reusability**: Same repository can be used by multiple services

## 3. Dependency Injection (DI)

### Purpose
NestJS built-in DI container manages object creation and dependencies.

### Implementation

```typescript
@Injectable()
export class RagService {
  constructor(
    private readonly chunkRepository: StoryChunkRepository,
    private readonly aiProviderFactory: AIProviderFactory,
    private readonly chatService: ChatService,
  ) {}
}
```

### Benefits
- **Loose Coupling**: Services don't create their dependencies
- **Testability**: Easy to inject mocks
- **Lifecycle Management**: NestJS manages object lifecycle
- **Modularity**: Clear dependency graph

## 4. DTO (Data Transfer Object) Pattern

### Purpose
Define clear contracts for API requests and responses.

### Implementation

```typescript
export class QueryDto {
  @IsString()
  @IsNotEmpty()
  question: string;

  @IsOptional()
  @IsUUID()
  chatId?: string;

  @IsOptional()
  @IsEnum(AIProviderType)
  provider?: AIProviderType;
}
```

### Benefits
- **Validation**: Automatic validation with class-validator
- **Type Safety**: TypeScript ensures correct types
- **Documentation**: Swagger auto-generates API docs
- **Security**: Whitelist prevents unwanted fields

## 5. Interceptor Pattern

### Purpose
Cross-cutting concerns like response formatting and error handling.

### Implementation

**Response Interceptor:**
```typescript
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
```

**Exception Interceptor:**
```typescript
@Injectable()
export class ExceptionInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((error) => {
        // Format error response
        return throwError(() => new HttpException(errorResponse, status));
      }),
    );
  }
}
```

### Benefits
- **Consistency**: All responses have same format
- **Error Handling**: Centralized error processing
- **Separation**: Business logic separate from cross-cutting concerns

## 6. Factory Pattern

### Purpose
Create objects without specifying exact class.

### Implementation

```typescript
@Injectable()
export class AIProviderFactory {
  getProvider(providerType?: AIProviderType): IAIProvider {
    // Returns appropriate provider based on type
  }
}
```

### Benefits
- **Encapsulation**: Creation logic in one place
- **Flexibility**: Easy to change creation logic
- **Extensibility**: Easy to add new providers

## 7. Async/Await Pattern

### Purpose
Handle asynchronous operations cleanly.

### Implementation

```typescript
async query(question: string): Promise<QueryResponseDto> {
  const embedding = await aiProvider.generateEmbedding(question);
  const chunks = await chunkRepository.findSimilarChunks(embedding);
  const answer = await aiProvider.generateCompletion(prompt);
  return { answer, sources };
}
```

### Benefits
- **Readability**: Code reads like synchronous code
- **Error Handling**: Try/catch works naturally
- **Debugging**: Easier to debug than callbacks

## 8. Stream Pattern (AsyncIterable)

### Purpose
Handle streaming responses efficiently.

### Implementation

```typescript
async *generateCompletionStream(prompt: string): AsyncIterable<string> {
  const stream = await this.client.chat.completions.create({
    model: this.llmModel,
    messages: [{ role: 'user', content: prompt }],
    stream: true,
  });

  for await (const chunk of stream) {
    yield chunk.choices[0]?.delta?.content || '';
  }
}
```

### Benefits
- **Memory Efficiency**: Process data as it arrives
- **User Experience**: Show progress in real-time
- **Scalability**: Handle large responses efficiently

## Best Practices Demonstrated

1. **Single Responsibility Principle**: Each class has one reason to change
2. **Open/Closed Principle**: Open for extension (new providers), closed for modification
3. **Dependency Inversion**: Depend on abstractions (IAIProvider), not concretions
4. **Interface Segregation**: Small, focused interfaces
5. **Don't Repeat Yourself (DRY)**: Reusable components and utilities

