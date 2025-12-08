# Frontend Architecture

## Overview

The frontend is built with React, TypeScript, and modern React patterns including Context API for state management.

## Project Structure

```
frontend/src/
├── components/          # Reusable UI components
│   ├── chat/           # Chat-related components
│   ├── common/          # Shared components
│   ├── documents/      # Document-related components
│   ├── landing/        # Landing page components
│   ├── layout/         # Layout components
│   └── ui/             # UI primitives
├── contexts/           # React Context providers
│   ├── ChatContext.tsx
│   ├── ChatListContext.tsx
│   ├── DocumentContext.tsx
│   └── ModalContext.tsx
├── pages/              # Page components
│   ├── chat/
│   ├── documents/
│   └── landing/
├── services/           # API service layer
│   └── api.service.ts
├── types/             # TypeScript type definitions
├── utils/             # Utility functions
└── constants/         # App constants
```

## State Management

### Context API Pattern

The application uses React Context API for state management:

#### 1. Chat Context

Manages current chat state and messages:

```typescript
interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  currentChatId: string | null;
  hasMore: boolean;
  page: number;
  provider: AIProvider;
}
```

**Features:**
- Message management
- Loading states
- Error handling
- Pagination
- Provider selection

#### 2. Chat List Context

Manages list of all chats:

```typescript
interface ChatListState {
  chats: Chat[];
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

#### 3. Document Context

Manages document list and operations:

```typescript
interface DocumentState {
  documents: Document[];
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

#### 4. Modal Context

Manages modal dialogs:

```typescript
interface ModalContextType {
  showConfirmation: (options: ConfirmationOptions) => Promise<boolean>;
}
```

## Component Patterns

### 1. Container/Presentational Pattern

**Container Components:**
- Manage state and logic
- Connect to contexts
- Handle data fetching

**Presentational Components:**
- Receive props
- Focus on UI rendering
- Reusable and testable

### 2. Custom Hooks

```typescript
export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
```

**Benefits:**
- Encapsulates context access
- Provides type safety
- Clear error messages

### 3. Compound Components

```typescript
<Modal>
  <Modal.Header>Title</Modal.Header>
  <Modal.Body>Content</Modal.Body>
  <Modal.Footer>Actions</Modal.Footer>
</Modal>
```

## API Service Layer

### Centralized API Client

```typescript
class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: '',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Non-streaming RAG query
  async queryRAG(question: string, chatId?: string, provider?: AIProvider) {
    const response = await this.client.post(API_ENDPOINTS.RAG_QUERY, {
      question,
      chatId,
      provider,
    });
    return response.data.data;
  }

  // Streaming RAG query with Server-Sent Events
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
            onFinal({ answer: '', sources });
            return;
          }

          const parsed = JSON.parse(data);
          if (parsed.type === 'chunk') {
            onChunk(parsed.data);
          } else if (parsed.type === 'sources') {
            sources = parsed.data || [];
          } else if (parsed.type === 'done') {
            onFinal({ answer: '', sources });
            return;
          }
        }
      }
    }
  }
}
```

**Benefits:**
- Single source of truth for API calls
- Consistent error handling
- Easy to mock for testing
- Type-safe responses
- Streaming support for real-time updates
- Callback-based streaming API for flexible UI updates

## Routing

Currently using simple conditional rendering. For production, consider:
- React Router
- Route-based code splitting
- Protected routes

## Styling

### SCSS Modules

Each component has its own SCSS file:

```scss
// ChatPage.scss
.chat-page {
  display: flex;
  height: 100%;
  
  .chat-container {
    flex: 1;
  }
}
```

**Benefits:**
- Scoped styles
- No naming conflicts
- Easy to maintain

### Design System

- Consistent color palette
- Reusable component styles
- Responsive design
- Dark theme optimized

## Performance Optimization

### 1. Code Splitting

```typescript
const ChatPage = lazy(() => import('./pages/chat/ChatPage'));
const DocumentManager = lazy(() => import('./pages/documents/DocumentManager'));
```

### 2. Memoization

```typescript
const MemoizedComponent = memo(({ data }) => {
  // Only re-renders if data changes
});
```

### 3. Virtual Scrolling

For long message lists:
- Only render visible items
- Reduces DOM nodes
- Improves performance

### 4. Debouncing

```typescript
const debouncedSearch = useMemo(
  () => debounce((query) => {
    // Search logic
  }, 300),
  []
);
```

## Error Handling

### Toast Notifications

```typescript
import { showToast } from '../utils/toast';

try {
  await apiService.queryRAG(question);
} catch (error) {
  showToast.error(error.message);
}
```

### Error Boundaries

```typescript
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    // Log error
    // Show fallback UI
  }
}
```

## Best Practices

### 1. Type Safety

```typescript
// Define types for all data
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
}
```

### 2. Component Composition

```typescript
// ✅ Good: Composable
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
</Card>

// ❌ Bad: Monolithic
<Card title="Title" content="Content" />
```

### 3. Prop Drilling Prevention

```typescript
// ✅ Good: Use Context
const { state, sendMessage } = useChat();

// ❌ Bad: Prop drilling
<Component state={state} sendMessage={sendMessage} />
```

### 4. Separation of Concerns

- **Components**: UI rendering
- **Contexts**: State management
- **Services**: API calls
- **Utils**: Helper functions

## Testing Strategy

### Unit Tests

```typescript
describe('ChatContext', () => {
  it('should add message', () => {
    const { result } = renderHook(() => useChat());
    act(() => {
      result.current.sendMessage('Hello');
    });
    expect(result.current.state.messages).toHaveLength(1);
  });
});
```

### Integration Tests

- Test full user flows
- Test API integration
- Test error scenarios

### E2E Tests

- Use Playwright or Cypress
- Test critical paths
- Test cross-browser compatibility

## Accessibility

### ARIA Labels

```typescript
<button aria-label="Send message">
  <SendIcon />
</button>
```

### Keyboard Navigation

- Tab order
- Enter to submit
- Escape to close modals

### Screen Reader Support

- Semantic HTML
- Proper heading hierarchy
- Alt text for images

## Future Enhancements

1. **React Router**: Proper routing
2. **State Management**: Consider Zustand or Redux for complex state
3. **Streaming Support**: Real-time streaming UI
4. **Offline Support**: Service workers
5. **PWA**: Progressive Web App features
6. **Internationalization**: Multi-language support

