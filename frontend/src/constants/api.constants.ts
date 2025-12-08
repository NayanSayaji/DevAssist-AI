export const API_ENDPOINTS = {
  DOCUMENTS: '/api/documents',
  DOCUMENTS_SINGLE: '/api/documents/single',
  INGEST: '/api/ingest',
  RAG_QUERY: '/api/rag/query',
  RAG_QUERY_STREAM: '/api/rag/query/stream',
  CHATS: '/api/chat',
  CHAT_MESSAGES: (chatId: string) => `/api/chat/${chatId}/messages`,
} as const;

export const API_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

