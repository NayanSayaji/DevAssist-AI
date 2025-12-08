# DevAssist AI Documentation

Welcome to the comprehensive documentation for DevAssist AI, a production-grade RAG (Retrieval Augmented Generation) application.

## 📚 Documentation Index

### 1. [Architecture Overview](./01-architecture-overview.md)
- System architecture
- Tech stack
- Component overview
- Data flow diagrams

### 2. [Design Patterns](./02-design-patterns.md)
- Strategy Pattern (AI Providers)
- Repository Pattern
- Dependency Injection
- DTO Pattern
- Interceptor Pattern
- Factory Pattern
- And more...

### 3. [AI Provider Strategy](./03-ai-provider-strategy.md)
- How the provider system works
- Adding new providers
- Configuration
- Streaming support
- Embedding dimension consistency

### 4. [RAG Implementation](./04-rag-implementation.md)
- RAG pipeline explained
- Vector similarity search
- Context building
- Source attribution
- Performance optimization

### 5. [Production Best Practices](./05-production-best-practices.md)
- Error handling & resilience
- Security best practices
- Performance optimization
- Monitoring & logging
- Cost management
- Scalability considerations
- Testing strategies

### 6. [API Documentation](./06-api-documentation.md)
- Complete API reference
- Request/response examples
- Error codes
- Streaming endpoints

### 7. [Frontend Architecture](./07-frontend-architecture.md)
- Component structure
- State management
- API service layer
- Performance optimization
- Best practices

### 8. [Streaming Implementation](./08-streaming-implementation.md)
- Server-Sent Events (SSE)
- Provider streaming implementations
- Frontend streaming handling
- Best practices and troubleshooting

## 🚀 Quick Start

### Prerequisites

- Node.js >= 22.10.7
- PostgreSQL with pgvector extension
- (Optional) Ollama for local LLM

### Installation

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run start:dev

# Frontend
cd frontend
npm install
npm run dev
```

### Configuration

See `.env.example` for required environment variables:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=devassist

# AI Provider (choose one or all)
AI_PROVIDER=ollama  # or 'gpt' or 'gemini'

# OpenAI (if using GPT)
OPENAI_API_KEY=your_key_here
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_LLM_MODEL=gpt-3.5-turbo

# Gemini (if using Gemini)
GEMINI_API_KEY=your_key_here
GEMINI_EMBEDDING_MODEL=models/embedding-001
GEMINI_LLM_MODEL=gemini-pro

# Ollama (if using Ollama)
OLLAMA_URL=http://localhost:11434
EMBEDDING_MODEL=nomic-embed-text
LLM_MODEL=llama3
```

## 🎯 Key Features

### 1. Multi-Provider Support
- Switch between GPT, Gemini, and Ollama
- Unified interface across providers
- Runtime provider selection

### 2. RAG Pipeline
- Document ingestion
- Vector embeddings
- Semantic search
- Context-aware answers

### 3. Streaming Support
- Real-time response streaming
- Server-Sent Events (SSE)
- Better user experience

### 4. Document Management
- Upload multiple formats (PDF, TXT, MD)
- View document content
- Track processing status

### 5. Chat Management
- Multiple chat sessions
- Message history
- Source attribution

## 🏗️ Architecture Highlights

### Backend
- **NestJS**: Modern Node.js framework
- **TypeORM**: Database ORM
- **PostgreSQL + pgvector**: Vector database
- **Strategy Pattern**: AI provider abstraction
- **Repository Pattern**: Data access layer

### Frontend
- **React + TypeScript**: Type-safe UI
- **Context API**: State management
- **SCSS Modules**: Scoped styling
- **Axios**: HTTP client

## 📖 Learning Path

### For Beginners

1. Start with [Architecture Overview](./01-architecture-overview.md)
2. Read [Design Patterns](./02-design-patterns.md) to understand the code structure
3. Explore [RAG Implementation](./04-rag-implementation.md) to understand the core feature

### For Developers

1. [API Documentation](./06-api-documentation.md) - Understand the API
2. [Frontend Architecture](./07-frontend-architecture.md) - Frontend patterns
3. [AI Provider Strategy](./03-ai-provider-strategy.md) - How to extend providers

### For Production Deployment

1. [Production Best Practices](./05-production-best-practices.md) - Essential reading
2. Security considerations
3. Performance optimization
4. Monitoring setup

## 🔧 Common Tasks

### Adding a New AI Provider

See [AI Provider Strategy](./03-ai-provider-strategy.md) for detailed instructions.

### Customizing RAG Pipeline

See [RAG Implementation](./04-rag-implementation.md) for customization options.

### Extending the API

See [API Documentation](./06-api-documentation.md) and follow existing patterns.

## 🐛 Troubleshooting

### Embedding Dimension Mismatch

**Error**: `different vector dimensions 768 and 1536`

**Solution**: Ensure all providers return 768-dimensional embeddings. GPT service uses `dimensions: 768` parameter.

### Provider Not Working

1. Check API keys are set correctly
2. Verify provider service is initialized
3. Check network connectivity
4. Review logs for specific errors

### Database Connection Issues

1. Verify PostgreSQL is running
2. Check connection credentials
3. Ensure pgvector extension is installed
4. Verify database exists

## 📝 Code Examples

### Using RAG Service

```typescript
// Backend
const result = await ragService.query(
  'What is the dependency?',
  'chat-id',
  'gpt'
);
```

### Streaming Query

```typescript
// Backend
for await (const chunk of ragService.queryStream(question)) {
  if (chunk.type === 'chunk') {
    // Send chunk to client
  }
}
```

### Frontend Query

```typescript
// Frontend
const response = await apiService.queryRAG(
  'What is the dependency?',
  chatId,
  'gpt'
);
```

## 🤝 Contributing

When contributing:

1. Follow existing code patterns
2. Add tests for new features
3. Update documentation
4. Follow TypeScript best practices
5. Use meaningful commit messages

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Built with:
- NestJS
- React
- PostgreSQL
- pgvector
- OpenAI SDK
- Google Generative AI SDK

---

**Happy Coding! 🚀**

For questions or issues, please refer to the specific documentation files or check the codebase.

