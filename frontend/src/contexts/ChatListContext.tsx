import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { Chat } from '../types/chat.types';
import { apiService } from '../services/api.service';
import { showToast } from '../utils/toast';

type ChatListAction =
  | { type: 'SET_CHATS'; payload: Chat[] }
  | { type: 'ADD_CHAT'; payload: Chat }
  | { type: 'UPDATE_CHAT'; payload: Chat }
  | { type: 'REMOVE_CHAT'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PAGINATION'; payload: { total: number; page: number; hasNext: boolean; hasPrev: boolean } };

interface ChatListState {
  chats: Chat[];
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  hasNext: boolean;
  hasPrev: boolean;
}

const initialState: ChatListState = {
  chats: [],
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  hasNext: false,
  hasPrev: false,
};

function chatListReducer(
  state: ChatListState,
  action: ChatListAction,
): ChatListState {
  switch (action.type) {
    case 'SET_CHATS':
      return {
        ...state,
        chats: action.payload,
        error: null,
      };
    case 'ADD_CHAT':
      return {
        ...state,
        chats: [action.payload, ...state.chats],
      };
    case 'UPDATE_CHAT':
      return {
        ...state,
        chats: state.chats.map((chat) =>
          chat.id === action.payload.id ? action.payload : chat,
        ),
      };
    case 'REMOVE_CHAT':
      return {
        ...state,
        chats: state.chats.filter((chat) => chat.id !== action.payload),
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
    case 'SET_PAGINATION':
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
}

interface ChatListContextType {
  state: ChatListState;
  loadChats: (page?: number) => Promise<void>;
  createChat: (title?: string) => Promise<Chat>;
  updateChat: (id: string, title: string) => Promise<Chat>;
  deleteChat: (id: string) => Promise<void>;
  loadMore: () => Promise<void>;
}

const ChatListContext = createContext<ChatListContextType | undefined>(
  undefined,
);

export function ChatListProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(chatListReducer, initialState);

  useEffect(() => {
    loadChats(1);
  }, []);

  const loadChats = async (page: number = 1) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const result = await apiService.listChats(page, 20);
      if (page === 1) {
        dispatch({ type: 'SET_CHATS', payload: result.data });
      } else {
        dispatch({
          type: 'SET_CHATS',
          payload: [...state.chats, ...result.data],
        });
      }
      dispatch({
        type: 'SET_PAGINATION',
        payload: {
          total: result.total,
          page: result.page,
          hasNext: result.hasNext,
          hasPrev: result.hasPrev,
        },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load chats';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      showToast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const createChat = async (title?: string): Promise<Chat> => {
    try {
      const chat = await apiService.createChat(title);
      dispatch({ type: 'ADD_CHAT', payload: chat });
      showToast.success('Chat created successfully');
      return chat;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create chat';
      showToast.error(errorMessage);
      throw error;
    }
  };

  const updateChat = async (id: string, title: string): Promise<Chat> => {
    try {
      const updatedChat = await apiService.updateChat(id, title);
      dispatch({ type: 'UPDATE_CHAT', payload: updatedChat });
      showToast.success('Chat title updated successfully');
      return updatedChat;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update chat';
      showToast.error(errorMessage);
      throw error;
    }
  };

  const deleteChat = async (id: string) => {
    try {
      await apiService.deleteChat(id);
      dispatch({ type: 'REMOVE_CHAT', payload: id });
      showToast.success('Chat deleted successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete chat';
      showToast.error(errorMessage);
      throw error;
    }
  };

  const loadMore = async () => {
    if (state.hasNext && !state.isLoading) {
      await loadChats(state.page + 1);
    }
  };

  return (
    <ChatListContext.Provider
      value={{ state, loadChats, createChat, updateChat, deleteChat, loadMore }}
    >
      {children}
    </ChatListContext.Provider>
  );
}

export function useChatList() {
  const context = useContext(ChatListContext);
  if (context === undefined) {
    throw new Error('useChatList must be used within a ChatListProvider');
  }
  return context;
}

