import { useState, FormEvent, useRef, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { CHAT_CONSTANTS } from '../../constants/app.constants';
import { MessageShimmer } from '../../components/common/Shimmer';
import ChatSidebar from '../../components/chat/ChatSidebar';
import SourcesAccordion from '../../components/chat/SourcesAccordion';
import { Send } from 'lucide-react';
import './ChatPage.scss';

function ChatPage() {
  const { state, sendMessage, loadMoreMessages, setProvider } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages]);

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;

    // Load more when near the top (within 100px)
    if (
      container.scrollTop < 100 &&
      state.hasMore &&
      !state.isLoading
    ) {
      const previousScrollHeight = container.scrollHeight;
      loadMoreMessages().then(() => {
        // Maintain scroll position after loading
        setTimeout(() => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            container.scrollTop = newScrollHeight - previousScrollHeight;
          }
        }, 0);
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || state.isLoading) return;

    const question = input.trim();
    setInput('');
    await sendMessage(question);
  };

  return (
    <div className="chat-page">
      <ChatSidebar />
      <div className="chat-container">
        <div
          className="messages"
          ref={messagesContainerRef}
          onScroll={handleScroll}
        >
          {state.hasMore && (
            <div className="load-more-indicator">
              {state.isLoading ? (
                <MessageShimmer />
              ) : (
                <button
                  className="load-more-button"
                  onClick={loadMoreMessages}
                >
                  Load older messages
                </button>
              )}
            </div>
          )}

          {state.messages.length === 0 && !state.isLoading && (
            <div className="empty-state">
              <h2>Ask me anything about your documents</h2>
              <p>Upload documents and ask questions to get AI-powered answers</p>
            </div>
          )}

          {state.messages.length === 0 && state.isLoading && (
            <>
              <MessageShimmer />
              <MessageShimmer />
            </>
          )}

          {state.messages.map((message) => (
            <div key={message.id} className={`message ${message.role}`}>
              <div className="message-content">
                <p>{message.content}</p>
                {message.sources &&
                  message.sources.length > 0 &&
                  message.role === 'assistant' && (
                    <SourcesAccordion sources={message.sources} />
                  )}
              </div>
            </div>
          ))}

          {state.isLoading && state.messages.length > 0 && (
            <div className="message assistant">
              <div className="message-content">
                <div className="loading">
                  <span>Thinking...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="provider-selector">
          <label htmlFor="provider-select">AI Provider:</label>
          <select
            id="provider-select"
            value={state.provider}
            onChange={(e) => setProvider(e.target.value as 'gpt' | 'gemini' | 'ollama')}
            disabled={state.isLoading}
            className="provider-select"
          >
            <option value="ollama">Ollama</option>
            <option value="gpt">GPT (OpenAI)</option>
            <option value="gemini">Gemini (Google)</option>
          </select>
        </div>

        <form className="input-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            disabled={state.isLoading}
            className="input-field"
            maxLength={CHAT_CONSTANTS.MAX_MESSAGE_LENGTH}
          />
          <button
            type="submit"
            disabled={state.isLoading || !input.trim()}
            className="send-button"
          >
            <Send className="icon" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatPage;

