export interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  status: DocumentStatus;
  createdAt: string;
}

export type DocumentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed';

export interface UploadDocumentResponse {
  docId: string;
  fileName: string;
  fileSize: number;
}

