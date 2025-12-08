import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_ENDPOINTS } from '../constants/api.constants';
import { ApiResponse, ApiError } from '../types/api.types';
import {
  Document,
  UploadDocumentResponse,
} from '../types/document.types';
import { QueryResponse, Chat, Message } from '../types/chat.types';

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

  private handleError(error: AxiosError<ApiError>): never {
    if (error.response?.data) {
      throw new Error(error.response.data.error.message);
    }
    throw new Error(error.message || 'An unexpected error occurred');
  }

  async uploadDocument(file: File): Promise<UploadDocumentResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await this.client.post<ApiResponse<UploadDocumentResponse>>(
        API_ENDPOINTS.DOCUMENTS_SINGLE,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async uploadDocuments(files: File[]): Promise<{
    documents: UploadDocumentResponse[];
    total: number;
    successful: number;
    failed: number;
  }> {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('files', file);
      });
      const response = await this.client.post<
        ApiResponse<{
          documents: UploadDocumentResponse[];
          total: number;
          successful: number;
          failed: number;
        }>
      >(API_ENDPOINTS.DOCUMENTS, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async listDocuments(page: number = 1, limit: number = 20): Promise<{
    data: Document[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    try {
      const response = await this.client.get<
        ApiResponse<{
          data: Document[];
          total: number;
          page: number;
          limit: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        }>
      >(API_ENDPOINTS.DOCUMENTS, {
        params: { page, limit },
      });
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async getDocument(id: string): Promise<Document> {
    try {
      const response = await this.client.get<ApiResponse<Document>>(
        `${API_ENDPOINTS.DOCUMENTS}/${id}`,
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async getDocumentContent(id: string): Promise<{ content: string; fileName: string; fileType: string }> {
    try {
      const response = await this.client.get<ApiResponse<{ content: string; fileName: string; fileType: string }>>(
        `${API_ENDPOINTS.DOCUMENTS}/${id}/content`,
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async generateEmbeddings(docId: string): Promise<void> {
    try {
      await this.client.post(`${API_ENDPOINTS.INGEST}/${docId}`);
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async queryRAG(question: string, chatId?: string, provider?: 'gpt' | 'gemini' | 'ollama'): Promise<QueryResponse> {
    try {
      const response = await this.client.post<ApiResponse<QueryResponse>>(
        API_ENDPOINTS.RAG_QUERY,
        { question, chatId, provider },
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async queryRAGStream(
    question: string,
    chatId: string | undefined,
    provider: 'gpt' | 'gemini' | 'ollama' | undefined,
    onChunk: (chunk: string) => void,
    onFinal: (response: QueryResponse) => void,
    onError: (error: Error) => void,
  ): Promise<void> {
    try {
      const response = await fetch(API_ENDPOINTS.RAG_QUERY_STREAM, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      let sources: any[] = [];

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6); // Remove 'data: ' prefix

              if (data === '[DONE]') {
                // Call onFinal with accumulated answer and sources
                onFinal({
                  answer: '', // Will be set by the caller from accumulated content
                  sources: sources,
                });
                return;
              }

              try {
                const parsed = JSON.parse(data);

                if (parsed.type === 'chunk') {
                  onChunk(parsed.data);
                } else if (parsed.type === 'sources') {
                  sources = parsed.data || [];
                } else if (parsed.type === 'done') {
                  // Call onFinal with accumulated answer and sources
                  onFinal({
                    answer: '', // Will be set by the caller from accumulated content
                    sources: sources,
                  });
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

        // Process remaining buffer
        if (buffer.trim()) {
          if (buffer.startsWith('data: ')) {
            const data = buffer.slice(6);
            if (data === '[DONE]') {
              onFinal({
                answer: '',
                sources: sources,
              });
              return;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.type === 'done') {
                onFinal({
                  answer: '',
                  sources: sources,
                });
                return;
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Unknown error'));
    }
  }

  // Chat APIs
  async createChat(title?: string): Promise<Chat> {
    try {
      const response = await this.client.post<ApiResponse<Chat>>(API_ENDPOINTS.CHATS, {
        title,
      });
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async listChats(page: number = 1, limit: number = 20): Promise<{
    data: Chat[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    try {
      const response = await this.client.get<
        ApiResponse<{
          data: Chat[];
          total: number;
          page: number;
          limit: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        }>
      >(API_ENDPOINTS.CHATS, {
        params: { page, limit },
      });
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async getChat(id: string): Promise<Chat> {
    try {
      const response = await this.client.get<ApiResponse<Chat>>(`${API_ENDPOINTS.CHATS}/${id}`);
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async getMessages(
    chatId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: Message[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    try {
      const response = await this.client.get<
        ApiResponse<{
          data: Message[];
          total: number;
          page: number;
          limit: number;
          totalPages: number;
          hasNext: boolean;
          hasPrev: boolean;
        }>
      >(API_ENDPOINTS.CHAT_MESSAGES(chatId), {
        params: { page, limit },
      });
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async updateChat(id: string, title: string): Promise<Chat> {
    try {
      const response = await this.client.put<ApiResponse<Chat>>(
        `${API_ENDPOINTS.CHATS}/${id}`,
        { title },
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async deleteChat(id: string): Promise<void> {
    try {
      await this.client.delete(`${API_ENDPOINTS.CHATS}/${id}`);
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }
}

export const apiService = new ApiService();

