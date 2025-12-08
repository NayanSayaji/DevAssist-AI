import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatList } from '../../contexts/ChatListContext';
import { useChat } from '../../contexts/ChatContext';
import { useModal } from '../../contexts/ModalContext';
import { ChatListShimmer } from '../common/Shimmer';
import { showToast } from '../../utils/toast';
import { Plus, MessageSquare } from 'lucide-react';
import './ChatSidebar.scss';

function ChatSidebar() {
  const { state: chatListState, createChat, updateChat, deleteChat, loadMore } = useChatList();
  const { state: chatState, setChatId, loadChat } = useChat();
  const { showConfirmation } = useModal();
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleNewChat = async () => {
    try {
      const chat = await createChat();
      setChatId(chat.id);
      await loadChat(chat.id);
    } catch (error) {
      // Error handled by context
    }
  };

  const handleSelectChat = async (chatId: string) => {
    // Don't reload if this chat is already selected
    if (chatState.currentChatId === chatId) {
      return;
    }
    setChatId(chatId);
    await loadChat(chatId);
  };

  const handleDeleteChat = async (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    
    const confirmed = await showConfirmation({
      title: 'Delete Chat',
      message: 'Are you sure you want to delete this chat? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      confirmButtonVariant: 'danger',
    });

    if (confirmed) {
      setDeletingChatId(chatId);
      try {
        await deleteChat(chatId);
        if (chatState.currentChatId === chatId) {
          setChatId(null);
        }
      } catch (error) {
        // Error handled by context
      } finally {
        setDeletingChatId(null);
      }
    }
  };

  const handleLoadMore = () => {
    if (chatListState.hasNext && !chatListState.isLoading) {
      loadMore();
    }
  };

  const handleEditTitle = (e: React.MouseEvent, chat: { id: string; title: string | null }) => {
    e.stopPropagation();
    setEditingChatId(chat.id);
    setEditingTitle(chat.title || '');
  };

  const handleSaveTitle = async (chatId: string) => {
    const trimmedTitle = editingTitle.trim();
    if (trimmedTitle === '') {
      showToast.error('Chat title cannot be empty');
      return;
    }

    try {
      await updateChat(chatId, trimmedTitle);
      setEditingChatId(null);
      setEditingTitle('');
    } catch (error) {
      // Error handled by context
    }
  };

  const handleCancelEdit = () => {
    setEditingChatId(null);
    setEditingTitle('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, chatId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveTitle(chatId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  useEffect(() => {
    if (editingChatId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingChatId]);

  return (
    <div className="chat-sidebar">
      <div className="sidebar-header">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-purple-400" />
          <h2 className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
            Chats
          </h2>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="new-chat-button"
          onClick={handleNewChat}
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </motion.button>
      </div>

      <div className="chat-list">
        {chatListState.isLoading && chatListState.chats.length === 0 ? (
          <ChatListShimmer />
        ) : (
          <>
            <AnimatePresence>
              {chatListState.chats.map((chat, index) => (
                <motion.div
                  key={chat.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={`chat-item ${
                    chatState.currentChatId === chat.id ? 'active' : ''
                  }`}
                  onClick={() => {
                    if (editingChatId !== chat.id) {
                      handleSelectChat(chat.id);
                    }
                  }}
                >
                <div className="chat-content">
                  {editingChatId === chat.id ? (
                    <div className="chat-title-edit">
                      <input
                        ref={inputRef}
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, chat.id)}
                        onBlur={() => handleSaveTitle(chat.id)}
                        className="chat-title-input"
                        maxLength={255}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  ) : (
                    <>
                      <div
                        className="chat-title"
                        onDoubleClick={(e) => handleEditTitle(e, chat)}
                        title="Double-click to edit"
                      >
                        {chat.title || 'New Chat'}
                      </div>
                      <div className="chat-date">
                        {new Date(chat.updatedAt).toLocaleDateString()}
                      </div>
                    </>
                  )}
                </div>
                <div className="chat-actions">
                  {editingChatId === chat.id ? (
                    <>
                      <button
                        className="save-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveTitle(chat.id);
                        }}
                        title="Save"
                      >
                        ✓
                      </button>
                      <button
                        className="cancel-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelEdit();
                        }}
                        title="Cancel"
                      >
                        ×
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="edit-button"
                        onClick={(e) => handleEditTitle(e, chat)}
                        title="Edit title"
                      >
                        ✎
                      </button>
                      <button
                        className="delete-button"
                        onClick={(e) => handleDeleteChat(e, chat.id)}
                        title="Delete chat"
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
              ))}
            </AnimatePresence>
            {chatListState.hasNext && (
              <button
                className="load-more-button"
                onClick={handleLoadMore}
                disabled={chatListState.isLoading}
              >
                {chatListState.isLoading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ChatSidebar;

