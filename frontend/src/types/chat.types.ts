export interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  createdAt: string;
  timestamp?: Date; // For frontend compatibility
}

export interface Source {
  chunk: string;
  docId: string;
  similarity?: number;
}

export interface QueryResponse {
  answer: string;
  sources: Source[];
}

export interface Chat {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AIProvider = 'gpt' | 'gemini' | 'ollama';

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  currentChatId: string | null;
  hasMore: boolean;
  page: number;
  provider: AIProvider;
}

