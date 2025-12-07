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

  async generateEmbeddings(docId: string): Promise<void> {
    try {
      await this.client.post(`${API_ENDPOINTS.INGEST}/${docId}`);
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
    }
  }

  async queryRAG(question: string, chatId?: string): Promise<QueryResponse> {
    try {
      const response = await this.client.post<ApiResponse<QueryResponse>>(
        API_ENDPOINTS.RAG_QUERY,
        { question, chatId },
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error as AxiosError<ApiError>);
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

