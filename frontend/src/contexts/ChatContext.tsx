import { createContext, useContext, useReducer, ReactNode, useEffect, useCallback } from 'react';
import { ChatState, Message, QueryResponse } from '../types/chat.types';
import { apiService } from '../services/api.service';
import { showToast } from '../utils/toast';

type ChatAction =
  | { type: 'SET_MESSAGES'; payload: Message[] }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'PREPEND_MESSAGES'; payload: Message[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'SET_CHAT_ID'; payload: string | null }
  | { type: 'SET_PAGINATION'; payload: { hasMore: boolean; page: number } };

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null,
  currentChatId: null,
  hasMore: false,
  page: 1,
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_MESSAGES':
      return {
        ...state,
        messages: action.payload,
        error: null,
      };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        error: null,
      };
    case 'PREPEND_MESSAGES':
      return {
        ...state,
        messages: [...action.payload, ...state.messages],
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case 'CLEAR_MESSAGES':
      return {
        ...state,
        messages: [],
        page: 1,
        hasMore: false,
      };
    case 'SET_CHAT_ID':
      return {
        ...state,
        currentChatId: action.payload,
        messages: [],
        page: 1,
        hasMore: false,
      };
    case 'SET_PAGINATION':
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
}

interface ChatContextType {
  state: ChatState;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  loadChat: (chatId: string) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  setChatId: (chatId: string | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const loadChat = useCallback(async (chatId: string) => {
    dispatch({ type: 'SET_CHAT_ID', payload: chatId });
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const result = await apiService.getMessages(chatId, 1, 20);
      const messages = result.data.map((msg) => ({
        ...msg,
        timestamp: new Date(msg.createdAt),
      }));
      dispatch({ type: 'SET_MESSAGES', payload: messages });
      dispatch({
        type: 'SET_PAGINATION',
        payload: { hasMore: result.hasNext, page: 1 },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load chat';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      showToast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  useEffect(() => {
    if (state.currentChatId && state.messages.length === 0) {
      loadChat(state.currentChatId);
    }
  }, [state.currentChatId]);

  const loadMoreMessages = useCallback(async () => {
    if (!state.currentChatId || !state.hasMore || state.isLoading) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const nextPage = state.page + 1;
      const result = await apiService.getMessages(state.currentChatId, nextPage, 20);
      const messages = result.data.map((msg) => ({
        ...msg,
        timestamp: new Date(msg.createdAt),
      }));
      dispatch({ type: 'PREPEND_MESSAGES', payload: messages });
      dispatch({
        type: 'SET_PAGINATION',
        payload: { hasMore: result.hasNext, page: nextPage },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load messages';
      showToast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.currentChatId, state.hasMore, state.isLoading, state.page]);

  const sendMessage = async (content: string) => {
    // Create chat if none exists
    let chatId = state.currentChatId;
    if (!chatId) {
      try {
        const chat = await apiService.createChat();
        chatId = chat.id;
        dispatch({ type: 'SET_CHAT_ID', payload: chatId });
      } catch (error) {
        showToast.error('Failed to create chat');
        return;
      }
    }

    // Add user message
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      chatId: chatId!,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
      timestamp: new Date(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });

    // Set loading
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // Query RAG API (will save to chat automatically)
      const response: QueryResponse = await apiService.queryRAG(content, chatId);

      // Add assistant message
      const assistantMessage: Message = {
        id: `temp-${Date.now() + 1}`,
        chatId: chatId!,
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        createdAt: new Date().toISOString(),
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });

      // Reload messages to get actual IDs from server
      await loadChat(chatId!);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      const errorMsg: Message = {
        id: `temp-${Date.now() + 1}`,
        chatId: chatId!,
        role: 'assistant',
        content: errorMessage,
        createdAt: new Date().toISOString(),
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: errorMsg });
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      showToast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearMessages = () => {
    dispatch({ type: 'CLEAR_MESSAGES' });
    dispatch({ type: 'SET_CHAT_ID', payload: null });
  };

  const setChatId = (chatId: string | null) => {
    dispatch({ type: 'SET_CHAT_ID', payload: chatId });
  };

  return (
    <ChatContext.Provider
      value={{
        state,
        sendMessage,
        clearMessages,
        loadChat,
        loadMoreMessages,
        setChatId,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}

