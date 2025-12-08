# API Documentation

## Base URL

```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## Authentication

Currently, the API does not require authentication. For production, implement:
- JWT tokens
- API keys
- OAuth2

## Common Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "statusCode": 400,
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Endpoints

### Documents

#### Upload Document

```http
POST /api/documents/single
Content-Type: multipart/form-data

file: [binary]
```

**Response:**
```json
{
  "success": true,
  "data": {
    "docId": "uuid",
    "fileName": "document.pdf",
    "fileSize": 1024000
  }
}
```

#### List Documents

```http
GET /api/documents?page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "uuid",
        "fileName": "document.pdf",
        "fileType": "pdf",
        "fileSize": 1024000,
        "status": "completed",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

#### Get Document

```http
GET /api/documents/:id
```

#### Get Document Content

```http
GET /api/documents/:id/content
```

**Response:**
```json
{
  "success": true,
  "data": {
    "content": "Document text content...",
    "fileName": "document.pdf",
    "fileType": "pdf"
  }
}
```

### Ingestion

#### Process Document

```http
POST /api/ingest/:docId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "docId": "uuid",
    "chunksProcessed": 25,
    "status": "completed"
  }
}
```

### RAG (Retrieval Augmented Generation)

#### Query (Non-Streaming)

```http
POST /api/rag/query
Content-Type: application/json

{
  "question": "What is the dependency?",
  "chatId": "optional-chat-id",
  "provider": "gpt" // optional: "gpt" | "gemini" | "ollama"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "answer": "Based on the documents, the dependency is...",
    "sources": [
      {
        "chunk": "Preview of source text...",
        "docId": "uuid",
        "similarity": 0.95
      }
    ]
  }
}
```

#### Query (Streaming)

```http
POST /api/rag/query/stream
Content-Type: application/json

{
  "question": "What is the dependency?",
  "chatId": "optional-chat-id",
  "provider": "gpt"
}
```

**Response:** Server-Sent Events (SSE)

```
data: {"type":"chunk","data":"Based"}

data: {"type":"chunk","data":" on"}

data: {"type":"chunk","data":" the"}

data: {"type":"sources","data":[...]}

data: {"type":"done","data":null}

data: [DONE]
```

**Frontend Usage:**
```typescript
// Using fetch API (EventSource doesn't support POST)
const response = await fetch('/api/rag/query/stream', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ question, chatId, provider }),
});

const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = '';
let sources: Source[] = [];

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';

  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = line.slice(6);
      if (data === '[DONE]') {
        // Streaming complete
        return;
      }

      const parsed = JSON.parse(data);
      if (parsed.type === 'chunk') {
        // Append chunk to answer
        answer += parsed.data;
      } else if (parsed.type === 'sources') {
        sources = parsed.data;
      } else if (parsed.type === 'done') {
        // Finalize with sources
        return;
      }
    }
  }
}
```

**Using ApiService:**
```typescript
await apiService.queryRAGStream(
  question,
  chatId,
  provider,
  (chunk) => {
    // Update UI with each chunk
    setAnswer(prev => prev + chunk);
  },
  (response) => {
    // Final response with sources
    setSources(response.sources);
  },
  (error) => {
    // Handle errors
    console.error(error);
  }
);
```

### Chat

#### Create Chat

```http
POST /api/chat
Content-Type: application/json

{
  "title": "Optional chat title"
}
```

#### List Chats

```http
GET /api/chat?page=1&limit=20
```

#### Get Chat

```http
GET /api/chat/:id
```

#### Update Chat

```http
PUT /api/chat/:id
Content-Type: application/json

{
  "title": "New title"
}
```

#### Delete Chat

```http
DELETE /api/chat/:id
```

#### Get Messages

```http
GET /api/chat/:id/messages?page=1&limit=20
```

## Error Codes

- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

Currently not implemented. For production:
- Implement per-user rate limits
- Implement per-IP rate limits
- Consider API tier limits

## Swagger Documentation

Interactive API documentation available at:
```
http://localhost:3000/api
```

## Examples

### Complete RAG Flow

```typescript
// 1. Upload document
const uploadResponse = await fetch('/api/documents/single', {
  method: 'POST',
  body: formData,
});
const { docId } = await uploadResponse.json();

// 2. Process document (generate embeddings)
await fetch(`/api/ingest/${docId}`, { method: 'POST' });

// 3. Query RAG
const queryResponse = await fetch('/api/rag/query', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    question: 'What is this document about?',
    provider: 'gpt',
  }),
});
const { answer, sources } = await queryResponse.json();
```

### Streaming Query

```typescript
const response = await fetch('/api/rag/query/stream', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    question: 'What is this document about?',
    chatId: 'optional-chat-id',
    provider: 'gpt',
  }),
});

if (!response.ok) {
  throw new Error(`HTTP error! status: ${response.status}`);
}

if (!response.body) {
  throw new Error('Response body is null');
}

const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = '';
let answer = '';
let sources: Source[] = [];

try {
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // Keep incomplete line in buffer

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        
        if (data === '[DONE]') {
          // Streaming complete
          break;
        }

        try {
          const parsed = JSON.parse(data);
          
          if (parsed.type === 'chunk') {
            answer += parsed.data;
            // Update UI with new chunk in real-time
            updateAnswer(answer);
          } else if (parsed.type === 'sources') {
            sources = parsed.data || [];
          } else if (parsed.type === 'done') {
            // Finalize with sources
            displaySources(sources);
            break;
          } else if (parsed.type === 'error') {
            throw new Error(parsed.data);
          }
        } catch (e) {
          // Skip invalid JSON lines
          continue;
        }
      }
    }
  }
} finally {
  reader.releaseLock();
}
```

