# RAG (Retrieval Augmented Generation) Implementation

## What is RAG?

RAG combines information retrieval with text generation. Instead of relying solely on the LLM's training data, RAG:

1. Retrieves relevant information from your documents
2. Augments the prompt with this context
3. Generates an answer based on the retrieved context

This makes the AI more accurate and up-to-date with your specific knowledge base.

## RAG Pipeline

### Step 1: Document Ingestion

```
Document Upload
    ↓
Chunking (split into smaller pieces)
    ↓
Embedding Generation (convert to vectors)
    ↓
Storage (PostgreSQL with pgvector)
```

**Why Chunking?**
- Documents are too large for LLM context windows
- Smaller chunks improve retrieval accuracy
- Enables precise source attribution

**Chunking Strategy:**
```typescript
chunkText(content: string): string[] {
  // Split by paragraphs or fixed size
  // Overlap chunks for better context
  // Maintain semantic boundaries
}
```

### Step 2: Query Processing

```
User Question
    ↓
Generate Question Embedding
    ↓
Vector Similarity Search
    ↓
Retrieve Top-K Similar Chunks
    ↓
Build Context
    ↓
Generate Answer with Context
```

### Step 3: Answer Generation

The LLM receives:
- **Context**: Relevant document chunks
- **Question**: User's question
- **Instructions**: How to use the context

**Prompt Template:**
```
Based on the following context, answer the question. 
If the answer is not in the context, say so.

Context:
[Retrieved document chunks]

Question: [User question]

Answer:
```

## Implementation Details

### Vector Similarity Search

Uses PostgreSQL's pgvector extension with cosine similarity:

```typescript
async findSimilarChunks(
  embedding: number[],
  limit: number = 5
): Promise<SimilarChunk[]> {
  const embeddingStr = `[${embedding.join(',')}]`;
  
  // Cosine similarity: 1 - (embedding <=> query_embedding)
  const results = await this.repository
    .createQueryBuilder('chunk')
    .select([
      'chunk.id',
      'chunk.docId',
      'chunk.chunk',
      `1 - (chunk.embedding <=> '${embeddingStr}'::vector) as similarity`,
    ])
    .orderBy(`chunk.embedding <=> '${embeddingStr}'::vector`, 'ASC')
    .limit(limit)
    .getRawMany();
    
  return results;
}
```

**Similarity Metrics:**
- Cosine similarity: Measures angle between vectors (0-1, higher is better)
- Used for semantic similarity
- Works well with normalized embeddings

### Context Building

```typescript
const context = similarChunks
  .map((chunk) => chunk.chunk)
  .join('\n\n---\n\n');
```

**Best Practices:**
- Include top 3-5 most similar chunks
- Add separators between chunks
- Limit total context size (e.g., 2000 tokens)

### Answer Generation

```typescript
const prompt = `Based on the following context, answer the question. 
If the answer is not in the context, say so.

Context:
${context}

Question: ${question}

Answer:`;

const answer = await aiProvider.generateCompletion(prompt);
```

## Streaming RAG

For better user experience, RAG supports streaming:

```typescript
async *queryStream(question: string): AsyncIterable<{ type: string; data: any }> {
  // ... retrieve chunks ...
  
  // Stream answer chunk by chunk
  for await (const chunk of aiProvider.generateCompletionStream(prompt)) {
    yield { type: 'chunk', data: chunk };
  }
  
  // Send sources after answer
  yield { type: 'sources', data: sources };
  yield { type: 'done', data: null };
}
```

**Benefits:**
- Users see progress immediately
- Better perceived performance
- Can handle long responses efficiently

## Source Attribution

Each answer includes sources:

```typescript
const sources: SourceDto[] = similarChunks.map((chunk) => ({
  chunk: chunk.chunk.substring(0, 200) + '...', // Preview
  docId: chunk.docId,
  similarity: chunk.similarity,
}));
```

**Why Sources Matter:**
- Transparency: Users know where information came from
- Verification: Users can check original documents
- Trust: Builds confidence in the system

## Performance Optimization

### 1. Embedding Dimension Consistency
- All embeddings must be 768 dimensions
- Validated before similarity search
- Prevents dimension mismatch errors

### 2. Indexing
```sql
CREATE INDEX story_chunks_embedding_idx 
ON story_chunks USING ivfflat (embedding vector_cosine_ops);
```

**IVFFlat Index:**
- Inverted file index for fast approximate search
- Speeds up similarity queries
- Trade-off: Slight accuracy loss for speed

### 3. Async Message Saving
```typescript
private saveMessagesAsync(chatId: string, question: string, answer: string) {
  // Fire and forget - don't block response
  Promise.all([
    this.chatService.addMessage(chatId, 'user', question),
    this.chatService.addMessage(chatId, 'assistant', answer, sources),
  ]).catch((error) => {
    // Log but don't fail request
  });
}
```

**Benefits:**
- Faster response times
- Non-blocking database operations
- Better user experience

## Error Handling

### No Chunks Found
```typescript
if (similarChunks.length === 0) {
  return {
    answer: 'I could not find any relevant information...',
    sources: [],
  };
}
```

### Embedding Dimension Mismatch
```typescript
if (questionEmbedding.length !== EMBEDDING_DIMENSION) {
  throw new Error(
    `Embedding dimension mismatch: expected ${EMBEDDING_DIMENSION}, got ${questionEmbedding.length}`
  );
}
```

### Provider Errors
- Each provider handles its own errors
- Errors are logged with context
- User-friendly error messages returned

## Best Practices

1. **Chunk Size**: 200-500 tokens per chunk
2. **Top-K Retrieval**: 3-5 chunks usually sufficient
3. **Context Window**: Keep total context under model's limit
4. **Prompt Engineering**: Clear instructions improve accuracy
5. **Source Attribution**: Always include sources for transparency
6. **Error Handling**: Graceful degradation when no results found

## Future Enhancements

1. **Re-ranking**: Use cross-encoder to re-rank retrieved chunks
2. **Hybrid Search**: Combine vector and keyword search
3. **Query Expansion**: Expand user query for better retrieval
4. **Caching**: Cache common queries and embeddings
5. **Multi-hop Reasoning**: Chain multiple retrieval steps

