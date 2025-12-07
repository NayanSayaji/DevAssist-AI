export const FILE_CONSTANTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: ['pdf', 'txt', 'md', 'markdown'],
  ALLOWED_MIME_TYPES: ['application/pdf', 'text/plain', 'text/markdown'],
} as const;

export const DOCUMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export const ROUTES = {
  LANDING: '/',
  HOME: '/chat',
  DOCUMENTS: '/documents',
} as const;

export const CHAT_CONSTANTS = {
  MAX_MESSAGE_LENGTH: 1000,
  SOURCE_PREVIEW_LENGTH: 200,
} as const;

