# Streaming Implementation Guide

## Overview

Streaming allows the application to send AI responses in real-time as they're generated, providing a better user experience with immediate feedback.

## Architecture

### Backend Streaming

**Server-Sent Events (SSE) Pattern:**

```typescript
@Post('query/stream')
async queryStream(@Body() queryDto: QueryDto, @Res() res: Response) {
  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Stream chunks
  for await (const chunk of this.ragService.queryStream(...)) {
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  }

  res.end();
}
```

### Provider Streaming

Each provider implements streaming differently:

#### GPT Streaming

```typescript
async *generateCompletionStream(prompt: string): AsyncIterable<string> {
  const stream = await this.client.chat.completions.create({
    model: this.llmModel,
    messages: [{ role: 'user', content: prompt }],
    stream: true, // Enable streaming
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) {
      yield content; // Yield each token as it arrives
    }
  }
}
```

#### Gemini Streaming

```typescript
async *generateCompletionStream(prompt: string): AsyncIterable<string> {
  const model = this.genAI.getGenerativeModel({ model: this.llmModel });
  const result = await model.generateContentStream(prompt);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) {
      yield text;
    }
  }
}
```

#### Ollama Streaming

```typescript
async *generateCompletionStream(prompt: string): AsyncIterable<string> {
  const response = await fetch(`${this.ollamaUrl}/api/generate`, {
    method: 'POST',
    body: JSON.stringify({
      model: this.llmModel,
      prompt,
      stream: true, // Enable streaming
    }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.trim()) {
        const data = JSON.parse(line);
        if (data.response) {
          yield data.response;
        }
      }
    }
  }
}
```

## RAG Streaming Flow

```typescript
async *queryStream(question: string): AsyncIterable<{ type: string; data: any }> {
  // 1. Generate embedding (non-streaming)
  const embedding = await provider.generateEmbedding(question);

  // 2. Find similar chunks (non-streaming)
  const chunks = await repository.findSimilarChunks(embedding);

  // 3. Build prompt
  const prompt = buildPrompt(context, question);

  // 4. Stream answer
  for await (const chunk of provider.generateCompletionStream(prompt)) {
    yield { type: 'chunk', data: chunk };
  }

  // 5. Send sources
  yield { type: 'sources', data: sources };
  yield { type: 'done', data: null };
}
```

## Frontend Streaming

### API Service Implementation

The frontend uses the `ApiService` class to handle streaming requests:

```typescript
// frontend/src/services/api.service.ts
async queryRAGStream(
  question: string,
  chatId: string | undefined,
  provider: 'gpt' | 'gemini' | 'ollama' | undefined,
  onChunk: (chunk: string) => void,
  onFinal: (response: QueryResponse) => void,
  onError: (error: Error) => void,
): Promise<void> {
  const response = await fetch(API_ENDPOINTS.RAG_QUERY_STREAM, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, chatId, provider }),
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
  let sources: Source[] = [];

  try {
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
            onFinal({ answer: '', sources });
            return;
          }

          try {
            const parsed = JSON.parse(data);

            if (parsed.type === 'chunk') {
              onChunk(parsed.data); // Call chunk callback
            } else if (parsed.type === 'sources') {
              sources = parsed.data || [];
            } else if (parsed.type === 'done') {
              onFinal({ answer: '', sources });
              return;
            } else if (parsed.type === 'error') {
              throw new Error(parsed.data);
            }
          } catch (e) {
            // Skip invalid JSON
            continue;
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
```

### ChatContext Integration

The `ChatContext` manages streaming state and updates messages in real-time:

```typescript
// frontend/src/contexts/ChatContext.tsx
const sendMessage = async (content: string) => {
  // Create chat if none exists
  let chatId = state.currentChatId;
  if (!chatId) {
    const chat = await apiService.createChat();
    chatId = chat.id;
    dispatch({ type: "SET_CHAT_ID", payload: chatId });
  }

  // Add user message
  const userMessage: Message = {
    id: `temp-${Date.now()}`,
    chatId: chatId!,
    role: "user",
    content,
    createdAt: new Date().toISOString(),
  };
  dispatch({ type: "ADD_MESSAGE", payload: userMessage });

  // Create assistant message placeholder for streaming
  const assistantMessageId = `temp-${Date.now() + 1}`;
  const assistantMessage: Message = {
    id: assistantMessageId,
    chatId: chatId!,
    role: "assistant",
    content: "", // Start with empty content
    createdAt: new Date().toISOString(),
  };
  dispatch({ type: "ADD_MESSAGE", payload: assistantMessage });

  // Reset streaming content ref
  streamingContentRef.current = "";
  dispatch({ type: "SET_LOADING", payload: true });

  try {
    // Use streaming API
    await apiService.queryRAGStream(
      content,
      chatId,
      state.provider,
      // onChunk: Update message content with each chunk
      (chunk: string) => {
        streamingContentRef.current += chunk;
        dispatch({
          type: "UPDATE_MESSAGE",
          payload: {
            id: assistantMessageId,
            content: streamingContentRef.current,
          },
        });
      },
      // onFinal: Update message with final response and sources
      (response: QueryResponse) => {
        dispatch({
          type: "UPDATE_MESSAGE_WITH_SOURCES",
          payload: {
            id: assistantMessageId,
            content: streamingContentRef.current,
            sources: response.sources,
          },
        });
        // Reload messages to get actual IDs from server
        loadChat(chatId!);
      },
      // onError: Handle errors
      (error: Error) => {
        dispatch({
          type: "UPDATE_MESSAGE",
          payload: {
            id: assistantMessageId,
            content: error.message,
          },
        });
        showToast.error(error.message);
      }
    );
  } finally {
    dispatch({ type: "SET_LOADING", payload: false });
  }
};
```

### State Management

The reducer handles message updates during streaming:

```typescript
// Reducer actions for streaming
case 'UPDATE_MESSAGE':
  return {
    ...state,
    messages: state.messages.map((msg) =>
      msg.id === action.payload.id
        ? { ...msg, content: action.payload.content }
        : msg,
    ),
  };

case 'UPDATE_MESSAGE_WITH_SOURCES':
  return {
    ...state,
    messages: state.messages.map((msg) =>
      msg.id === action.payload.id
        ? { ...msg, content: action.payload.content, sources: action.payload.sources }
        : msg,
    ),
  };
```

### Real-time UI Updates

The `ChatPage` component automatically displays streaming messages:

```typescript
// frontend/src/pages/chat/ChatPage.tsx
{
  state.messages.map((message) => (
    <div key={message.id} className={`message ${message.role}`}>
      <div className="message-content">
        <p>{message.content}</p>
        {message.sources &&
          message.sources.length > 0 &&
          message.role === "assistant" && (
            <SourcesAccordion sources={message.sources} />
          )}
      </div>
    </div>
  ));
}
```

### Key Implementation Details

1. **Content Accumulation**: Uses a `useRef` to track streaming content without causing re-renders
2. **Incremental Updates**: Each chunk triggers a state update to show progress
3. **Sources Handling**: Sources are received separately and added when streaming completes
4. **Error Handling**: Errors are displayed in the message itself
5. **Message Persistence**: After streaming completes, messages are reloaded from the server to get actual IDs

## Message Format

### Chunk Message

```json
{
  "type": "chunk",
  "data": "Based on"
}
```

### Sources Message

```json
{
  "type": "sources",
  "data": [
    {
      "chunk": "Preview...",
      "docId": "uuid",
      "similarity": 0.95
    }
  ]
}
```

### Done Message

```json
{
  "type": "done",
  "data": null
}
```

### Error Message

```json
{
  "type": "error",
  "data": "Error message"
}
```

## Complete Streaming Flow

### Backend to Frontend Flow

1. **User sends message** → Frontend creates placeholder assistant message
2. **Streaming starts** → Backend generates embedding and finds similar chunks
3. **Chunks stream** → Backend yields `{ type: 'chunk', data: 'text' }` events
4. **Frontend updates** → Each chunk updates the message content in real-time
5. **Sources sent** → Backend yields `{ type: 'sources', data: [...] }` event
6. **Streaming completes** → Backend yields `{ type: 'done', data: null }` event
7. **Final update** → Frontend updates message with sources and reloads from server

### Message Lifecycle

```
User Message (sent)
  ↓
Assistant Message (created with empty content)
  ↓
Streaming starts (loading indicator shown)
  ↓
Chunks arrive → Content updates incrementally
  ↓
Sources received → Stored temporarily
  ↓
Done event → Final update with sources
  ↓
Messages reloaded → Get actual IDs from database
```

## Benefits of Streaming

1. **Better UX**: Users see progress immediately
2. **Perceived Performance**: Feels faster even if total time is same
3. **Memory Efficiency**: Process data as it arrives
4. **Scalability**: Handle long responses efficiently
5. **Real-time Feedback**: Users know system is working
6. **Progressive Rendering**: UI updates smoothly as content arrives

## Best Practices

### 1. Error Handling

```typescript
try {
  for await (const chunk of stream) {
    yield chunk;
  }
} catch (error) {
  yield { type: 'error', data: error.message };
}
```

### 2. Connection Management

```typescript
// Close connection on client disconnect
req.on("close", () => {
  // Cleanup resources
  stream.return();
});
```

### 3. Buffer Management

```typescript
// For Ollama: Handle partial JSON
let buffer = "";
buffer += decoder.decode(value, { stream: true });
const lines = buffer.split("\n");
buffer = lines.pop() || ""; // Keep incomplete line
```

### 4. Timeout Handling

```typescript
const timeout = setTimeout(() => {
  res.end();
}, 120000); // 2 minutes

// Clear timeout on completion
clearTimeout(timeout);
```

## Testing Streaming

### Backend Test

```typescript
it("should stream chunks", async () => {
  const chunks: string[] = [];

  for await (const chunk of service.queryStream("test")) {
    if (chunk.type === "chunk") {
      chunks.push(chunk.data);
    }
  }

  expect(chunks.length).toBeGreaterThan(0);
});
```

### Frontend Test

```typescript
it("should handle streaming response", async () => {
  const mockResponse = new ReadableStream({
    start(controller) {
      controller.enqueue(
        new TextEncoder().encode('data: {"type":"chunk","data":"Hello"}\n\n')
      );
      controller.close();
    },
  });

  // Test streaming logic
});
```

## Troubleshooting

### Stream Not Starting

- Check SSE headers are set correctly
- Verify provider supports streaming
- Check network connectivity
- Ensure `queryRAGStream` is being called (not `queryRAG`)
- Check browser console for fetch errors

### Incomplete Streams

- Handle connection drops gracefully
- Implement reconnection logic
- Buffer partial data correctly
- Check for `[DONE]` or `done` event to properly finalize

### Memory Issues

- Process chunks immediately
- Don't accumulate all chunks in memory
- Use generators/async iterators
- Use refs for content accumulation to avoid unnecessary re-renders

### Frontend Issues

- **Message not updating**: Check if `UPDATE_MESSAGE` action is being dispatched
- **Sources not showing**: Verify `UPDATE_MESSAGE_WITH_SOURCES` is called after streaming
- **Double messages**: Ensure `loadChat` is called after streaming completes, not during
- **Stale state in callbacks**: Use refs (`useRef`) for values that need to persist across renders

## Performance Considerations

1. **Chunk Size**: Balance between latency and overhead
2. **Connection Pooling**: Reuse connections when possible
3. **Compression**: Consider gzip for large streams
4. **Rate Limiting**: Prevent abuse of streaming endpoints

## Frontend Best Practices

### 1. Use Refs for Accumulation

```typescript
// ✅ Good: Use ref to track content
const streamingContentRef = useRef<string>("");
streamingContentRef.current += chunk;

// ❌ Bad: Don't use state for accumulation
const [content, setContent] = useState("");
setContent((prev) => prev + chunk); // Causes unnecessary re-renders
```

### 2. Update State Efficiently

```typescript
// ✅ Good: Batch updates when possible
dispatch({
  type: "UPDATE_MESSAGE_WITH_SOURCES",
  payload: { id, content, sources },
});

// ❌ Bad: Multiple separate updates
dispatch({ type: "UPDATE_MESSAGE", payload: { id, content } });
dispatch({ type: "UPDATE_SOURCES", payload: { id, sources } });
```

### 3. Handle Edge Cases

```typescript
// Handle empty responses
if (!response.body) {
  throw new Error("Response body is null");
}

// Handle partial JSON
try {
  const parsed = JSON.parse(data);
  // Process parsed data
} catch (e) {
  // Skip invalid JSON, continue processing
  continue;
}
```

### 4. Cleanup Resources

```typescript
try {
  // Streaming logic
} finally {
  reader.releaseLock(); // Always release reader
  dispatch({ type: "SET_LOADING", payload: false });
}
```

## Future Enhancements

1. **WebSocket Support**: For bidirectional communication
2. **Compression**: Compress stream data
3. **Reconnection**: Auto-reconnect on disconnect
4. **Progress Indicators**: Show streaming progress with percentage
5. **Cancellation**: Allow users to cancel streams mid-request
6. **Streaming Indicators**: Visual indicators showing active streaming
7. **Chunk-level Error Recovery**: Retry failed chunks without restarting entire stream
