export const API_PATHS = {
  DOCUMENTS: 'documents',
  INGEST: 'ingest',
  RAG: 'rag',
  CHAT: 'chat',
} as const;

export const API_TAGS = {
  DOCUMENTS: 'Documents',
  INGESTION: 'Ingestion',
  RAG: 'RAG',
  CHAT: 'Chat',
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

