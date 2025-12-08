import { useState, useEffect } from 'react';
import { apiService } from '../../services/api.service';
import { showToast } from '../../utils/toast';
import { X, FileText, Loader2 } from 'lucide-react';
import './DocumentViewer.scss';

interface DocumentViewerProps {
  docId: string;
  fileName: string;
  isOpen: boolean;
  onClose: () => void;
}

export function DocumentViewer({ docId, fileName, isOpen, onClose }: DocumentViewerProps) {
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && docId) {
      loadDocument();
    } else {
      setContent('');
    }
  }, [isOpen, docId]);

  const loadDocument = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.getDocumentContent(docId);
      setContent(result.content);
    } catch (error) {
      showToast.error(
        error instanceof Error ? error.message : 'Failed to load document content',
      );
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="document-viewer-overlay" onClick={onClose}>
      <div className="document-viewer" onClick={(e) => e.stopPropagation()}>
        <div className="document-viewer-header">
          <div className="document-viewer-title">
            <FileText className="icon" />
            <span>{fileName}</span>
          </div>
          <button className="close-button" onClick={onClose}>
            <X className="icon" />
          </button>
        </div>
        <div className="document-viewer-content">
          {isLoading ? (
            <div className="loading-state">
              <Loader2 className="spinner" />
              <p>Loading document...</p>
            </div>
          ) : (
            <pre className="document-content">{content}</pre>
          )}
        </div>
      </div>
    </div>
  );
}

