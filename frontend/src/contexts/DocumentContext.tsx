import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { Document } from '../types/document.types';
import { apiService } from '../services/api.service';
import { showToast } from '../utils/toast';

type DocumentAction =
  | { type: 'SET_DOCUMENTS'; payload: Document[] }
  | { type: 'APPEND_DOCUMENTS'; payload: Document[] }
  | { type: 'ADD_DOCUMENT'; payload: Document }
  | { type: 'UPDATE_DOCUMENT'; payload: { id: string; updates: Partial<Document> } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PAGINATION'; payload: { total: number; page: number; hasNext: boolean; hasPrev: boolean } };

interface DocumentState {
  documents: Document[];
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  hasNext: boolean;
  hasPrev: boolean;
}

const initialState: DocumentState = {
  documents: [],
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  hasNext: false,
  hasPrev: false,
};

function documentReducer(
  state: DocumentState,
  action: DocumentAction,
): DocumentState {
  switch (action.type) {
    case 'SET_DOCUMENTS':
      return {
        ...state,
        documents: action.payload,
        error: null,
      };
    case 'APPEND_DOCUMENTS':
      return {
        ...state,
        documents: [...state.documents, ...action.payload],
      };
    case 'ADD_DOCUMENT':
      return {
        ...state,
        documents: [action.payload, ...state.documents],
      };
    case 'UPDATE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.map((doc) =>
          doc.id === action.payload.id
            ? { ...doc, ...action.payload.updates }
            : doc,
        ),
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

interface DocumentContextType {
  state: DocumentState;
  loadDocuments: (page?: number) => Promise<void>;
  loadMoreDocuments: () => Promise<void>;
  uploadDocument: (file: File) => Promise<void>;
  uploadDocuments: (files: File[]) => Promise<{
    documents: Array<{ docId: string; fileName: string; fileSize: number }>;
    total: number;
    successful: number;
    failed: number;
  }>;
  processDocument: (docId: string) => Promise<void>;
}

const DocumentContext = createContext<DocumentContextType | undefined>(
  undefined,
);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(documentReducer, initialState);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async (page: number = 1) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const result = await apiService.listDocuments(page, 20);
      if (page === 1) {
        dispatch({ type: 'SET_DOCUMENTS', payload: result.data });
      } else {
        dispatch({
          type: 'APPEND_DOCUMENTS',
          payload: result.data,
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
      const errorMessage = error instanceof Error ? error.message : 'Failed to load documents';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      showToast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadMoreDocuments = async () => {
    if (state.hasNext && !state.isLoading) {
      await loadDocuments(state.page + 1);
    }
  };

  const uploadDocument = async (file: File) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      await apiService.uploadDocument(file);
      // Reload documents to get the full document object
      await loadDocuments();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload document';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      showToast.error(errorMessage);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const uploadDocuments = async (files: File[]) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const result = await apiService.uploadDocuments(files);
      // Reload documents to get the full document objects
      await loadDocuments();
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload documents';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      showToast.error(errorMessage);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const processDocument = async (docId: string) => {
    dispatch({
      type: 'UPDATE_DOCUMENT',
      payload: { id: docId, updates: { status: 'processing' } },
    });
    try {
      await apiService.generateEmbeddings(docId);
      dispatch({
        type: 'UPDATE_DOCUMENT',
        payload: { id: docId, updates: { status: 'completed' } },
      });
      showToast.success('Document processed successfully');
    } catch (error) {
      dispatch({
        type: 'UPDATE_DOCUMENT',
        payload: { id: docId, updates: { status: 'failed' } },
      });
      const errorMessage = error instanceof Error ? error.message : 'Failed to process document';
      showToast.error(errorMessage);
      throw error;
    }
  };

  return (
    <DocumentContext.Provider
      value={{ state, loadDocuments, loadMoreDocuments, uploadDocument, uploadDocuments, processDocument }}
    >
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocuments() {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
}


