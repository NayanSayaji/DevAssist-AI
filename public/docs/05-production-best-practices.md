# Production Best Practices for GenAI Applications

## 1. Error Handling & Resilience

### Graceful Degradation

```typescript
try {
  const answer = await aiProvider.generateCompletion(prompt);
  return { answer, sources };
} catch (error) {
  // Fallback to default response
  return {
    answer: 'I apologize, but I encountered an error processing your request.',
    sources: [],
  };
}
```

### Retry Logic

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(1000 * (i + 1)); // Exponential backoff
    }
  }
}
```

### Timeout Management

```typescript
private readonly timeout: number = 120000; // 2 minutes

const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), timeout);

try {
  const response = await fetch(url, {
    signal: controller.signal,
  });
} finally {
  clearTimeout(timeoutId);
}
```

## 2. Security Best Practices

### API Key Management

```typescript
// ✅ Good: Environment variables
const apiKey = process.env.OPENAI_API_KEY;

// ❌ Bad: Hardcoded keys
const apiKey = 'sk-1234567890';
```

**Best Practices:**
- Store keys in environment variables
- Never commit keys to version control
- Use secret management services in production (AWS Secrets Manager, etc.)
- Rotate keys regularly

### Input Validation

```typescript
@IsString()
@IsNotEmpty()
@MaxLength(1000)
question: string;
```

**Validate:**
- Input length limits
- Content type
- File size
- File extensions

### Rate Limiting

```typescript
// Implement rate limiting middleware
@UseGuards(RateLimitGuard)
@Post('query')
async query(@Body() dto: QueryDto) {
  // ...
}
```

**Considerations:**
- Per-user rate limits
- Per-IP rate limits
- Cost-based limits (API calls cost money)

## 3. Performance Optimization

### Caching Strategy

```typescript
// Cache embeddings for common queries
@Cacheable({ ttl: 3600 })
async generateEmbedding(text: string): Promise<number[]> {
  // ...
}
```

**What to Cache:**
- Document embeddings (rarely change)
- Common queries
- Model responses (if appropriate)

### Database Optimization

```sql
-- Index for fast similarity search
CREATE INDEX story_chunks_embedding_idx 
ON story_chunks USING ivfflat (embedding vector_cosine_ops);

-- Index for document lookups
CREATE INDEX story_chunks_doc_id_idx 
ON story_chunks ("docId");
```

### Connection Pooling

```typescript
DB_CONNECTION_POOL_SIZE: 10 // Adjust based on load
```

### Async Operations

```typescript
// Non-blocking message saving
private saveMessagesAsync(chatId: string, question: string, answer: string) {
  Promise.all([
    this.chatService.addMessage(chatId, 'user', question),
    this.chatService.addMessage(chatId, 'assistant', answer),
  ]).catch((error) => {
    // Log but don't block
  });
}
```

## 4. Monitoring & Logging

### Structured Logging

```typescript
this.logger.debug(`Processing RAG query: "${question.substring(0, 50)}..."`);
this.logger.error(
  `Failed after ${duration}ms: ${error.message}`,
  error.stack
);
```

**Log Levels:**
- **DEBUG**: Detailed information for debugging
- **INFO**: General informational messages
- **WARN**: Warning messages
- **ERROR**: Error messages with stack traces

### Metrics to Track

1. **Response Times**
   - Embedding generation time
   - Similarity search time
   - LLM completion time
   - Total query time

2. **Error Rates**
   - Provider errors
   - Database errors
   - Validation errors

3. **Usage Metrics**
   - Queries per user
   - Documents processed
   - Provider usage distribution

4. **Cost Metrics**
   - API calls per provider
   - Tokens used
   - Estimated costs

### Health Checks

```typescript
@Get('health')
async healthCheck() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: await this.checkDatabase(),
    providers: await this.checkProviders(),
  };
}
```

## 5. Cost Management

### Token Usage Tracking

```typescript
interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

// Track and log token usage
const usage = await provider.generateCompletion(prompt);
logTokenUsage(usage);
```

### Provider Selection

- **Ollama**: Free (local)
- **GPT-3.5**: Lower cost, good quality
- **GPT-4**: Higher cost, better quality
- **Gemini**: Competitive pricing

### Optimization Strategies

1. **Use appropriate models**: Don't use GPT-4 for simple tasks
2. **Cache responses**: Avoid regenerating same answers
3. **Limit context size**: Shorter prompts = lower costs
4. **Batch operations**: Process multiple items together

## 6. Scalability Considerations

### Horizontal Scaling

- **Stateless Services**: All services are stateless
- **Database**: PostgreSQL can be replicated
- **Load Balancing**: Multiple backend instances

### Vertical Scaling

- **Connection Pooling**: Adjust pool size
- **Memory**: Embeddings can be memory-intensive
- **CPU**: Vector similarity search is CPU-intensive

### Database Scaling

```sql
-- Partition large tables
CREATE TABLE story_chunks_2024 PARTITION OF story_chunks
FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
```

## 7. Data Privacy & Compliance

### Data Retention

```typescript
// Implement data retention policies
async deleteOldChats(olderThan: Date) {
  await this.chatRepository.delete({
    createdAt: LessThan(olderThan),
  });
}
```

### User Data Handling

- **Encryption**: Encrypt sensitive data at rest
- **Access Control**: Implement proper authentication/authorization
- **Audit Logs**: Log all data access
- **GDPR Compliance**: Allow users to delete their data

### API Key Security

- Never expose API keys to frontend
- Use backend proxy for all AI API calls
- Monitor for key leakage

## 8. Testing Strategies

### Unit Tests

```typescript
describe('RagService', () => {
  it('should generate answer from context', async () => {
    const mockProvider = {
      generateEmbedding: jest.fn().resolves([0.1, 0.2, ...]),
      generateCompletion: jest.fn().resolves('Answer'),
    };
    
    const service = new RagService(mockProvider);
    const result = await service.query('test');
    
    expect(result.answer).toBe('Answer');
  });
});
```

### Integration Tests

- Test full RAG pipeline
- Test with real database
- Test error scenarios

### Load Testing

- Test concurrent requests
- Test with large documents
- Test streaming performance

## 9. Deployment Best Practices

### Environment Configuration

```env
# Development
ENVIRONMENT=DEVELOPMENT
AI_PROVIDER=ollama

# Production
ENVIRONMENT=PRODUCTION
AI_PROVIDER=gpt
OPENAI_API_KEY=${OPENAI_API_KEY}
```

### Docker Configuration

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
CMD ["node", "dist/main"]
```

### CI/CD Pipeline

1. **Lint & Test**: Run on every commit
2. **Build**: Create production build
3. **Deploy**: Deploy to staging/production
4. **Health Check**: Verify deployment

## 10. Documentation & Maintenance

### API Documentation

- Swagger/OpenAPI for all endpoints
- Clear examples
- Error response documentation

### Code Documentation

```typescript
/**
 * Generate embeddings for the given text
 * @param text - The text to generate embeddings for
 * @returns Promise resolving to an array of numbers representing the embedding
 * @throws Error if API key is not configured or API call fails
 */
async generateEmbedding(text: string): Promise<number[]>
```

### Change Management

- Version your API
- Document breaking changes
- Provide migration guides

## Summary

Production-grade GenAI applications require:

1. ✅ Robust error handling
2. ✅ Security best practices
3. ✅ Performance optimization
4. ✅ Comprehensive monitoring
5. ✅ Cost management
6. ✅ Scalability planning
7. ✅ Data privacy compliance
8. ✅ Thorough testing
9. ✅ Proper deployment
10. ✅ Good documentation

This application implements many of these practices and provides a solid foundation for production deployment.

