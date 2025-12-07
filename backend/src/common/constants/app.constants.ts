export const FILE_CONSTANTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: ['pdf', 'txt', 'md', 'markdown'],
  UPLOADS_DIR: 'uploads',
} as const;

export const CHUNK_CONSTANTS = {
  DEFAULT_CHUNK_SIZE: 1000,
  DEFAULT_CHUNK_OVERLAP: 200,
} as const;

export const RAG_CONSTANTS = {
  DEFAULT_SIMILARITY_LIMIT: 10,
} as const;

export const DOCUMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

