import { ChangeEvent, useState } from 'react';
import { useDocuments } from '../../contexts/DocumentContext';
import { DOCUMENT_STATUS, FILE_CONSTANTS } from '../../constants/app.constants';
import { showToast } from '../../utils/toast';
import { DocumentShimmer } from '../../components/common/Shimmer';
import { DocumentViewer } from '../../components/documents/DocumentViewer';
import { Upload, FileText, CheckCircle2, Clock, XCircle, Loader2, Eye } from 'lucide-react';
import './DocumentManager.scss';

function DocumentManager() {
  const { state, uploadDocument, uploadDocuments, processDocument, loadMoreDocuments } = useDocuments();
  const [viewingDocId, setViewingDocId] = useState<string | null>(null);
  const [viewingFileName, setViewingFileName] = useState<string>('');

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Validate all files
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    files.forEach((file) => {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (!fileExtension || !FILE_CONSTANTS.ALLOWED_FILE_TYPES.includes(fileExtension as any)) {
        invalidFiles.push(`${file.name} (invalid type)`);
        return;
      }

      if (file.size > FILE_CONSTANTS.MAX_FILE_SIZE) {
        invalidFiles.push(`${file.name} (exceeds ${FILE_CONSTANTS.MAX_FILE_SIZE / 1024 / 1024}MB)`);
        return;
      }

      validFiles.push(file);
    });

    if (invalidFiles.length > 0) {
      showToast.warning(
        `Invalid files:\n${invalidFiles.join('\n')}`,
      );
    }

    if (validFiles.length === 0) {
      e.target.value = '';
      return;
    }

    try {
      if (validFiles.length === 1) {
        await uploadDocument(validFiles[0]);
        showToast.success(`Successfully uploaded ${validFiles[0].name}`);
      } else {
        const result = await uploadDocuments(validFiles);
        if (result.failed > 0) {
          showToast.warning(
            `Uploaded ${result.successful} files successfully. ${result.failed} files failed.`,
          );
        } else {
          showToast.success(`Successfully uploaded ${result.successful} files!`);
        }
      }
    } catch (error) {
      showToast.error(
        error instanceof Error ? error.message : 'Failed to upload documents',
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleProcessDocument = async (docId: string) => {
    try {
      showToast.success('Document processing started successfully');
      await processDocument(docId);
    } catch (error) {
      showToast.error(
        error instanceof Error ? error.message : 'Failed to process document',
      );
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      [DOCUMENT_STATUS.PENDING]: { label: 'Pending', className: 'status-pending' },
      [DOCUMENT_STATUS.PROCESSING]: { label: 'Processing', className: 'status-processing' },
      [DOCUMENT_STATUS.COMPLETED]: { label: 'Completed', className: 'status-completed' },
      [DOCUMENT_STATUS.FAILED]: { label: 'Failed', className: 'status-failed' },
    };

    const statusInfo = statusMap[status] || statusMap[DOCUMENT_STATUS.PENDING];
    return (
      <span className={`status-badge ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case DOCUMENT_STATUS.COMPLETED:
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case DOCUMENT_STATUS.PROCESSING:
        return <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />;
      case DOCUMENT_STATUS.FAILED:
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-400" />;
    }
  };

  return (
    <div className="document-manager">
      <div className="document-manager-container">
        <div className="header-section">
          <div>
            <h2 className="title">Document Manager</h2>
            <p className="subtitle">
              Upload and manage your documents for AI-powered analysis
            </p>
          </div>
          <label className="upload-button-wrapper">
            <div className="upload-button">
              <Upload className="icon" />
              <span>{state.isLoading ? 'Uploading...' : 'Upload Documents'}</span>
            </div>
            <input
              type="file"
              accept={FILE_CONSTANTS.ALLOWED_FILE_TYPES.map((t) => `.${t}`).join(',')}
              onChange={handleFileUpload}
              disabled={state.isLoading}
              multiple
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {state.isLoading && state.documents.length === 0 ? (
          <div className="loading">
            <DocumentShimmer />
            <DocumentShimmer />
            <DocumentShimmer />
          </div>
        ) : state.documents.length === 0 ? (
          <div className="empty-state">
            <FileText className="empty-icon" />
            <h3>No documents yet</h3>
            <p>Upload a PDF, TXT, or Markdown file to get started</p>
            <button
              onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
              className="btn-primary"
            >
              Upload Your First Document
            </button>
          </div>
        ) : (
          <div className="documents-list">
            {state.documents.map((doc) => (
              <div key={doc.id} className="document-card">
                <div className="document-content">
                  <div className="document-icon">
                    <FileText className="icon" />
                  </div>
                  <div className="document-info">
                    <h3>{doc.fileName}</h3>
                    <div className="document-meta">
                      <span>Type: <strong>{doc.fileType.toUpperCase()}</strong></span>
                      <span>Size: <strong>{(doc.fileSize / 1024).toFixed(2)} KB</strong></span>
                      <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="document-actions">
                    <div className="status-badge-wrapper">
                      {getStatusIcon(doc.status)}
                      {getStatusBadge(doc.status)}
                    </div>
                    <div className="action-buttons">
                      <button
                        onClick={() => {
                          setViewingDocId(doc.id);
                          setViewingFileName(doc.fileName);
                        }}
                        className="view-button"
                        title="View document"
                      >
                        <Eye className="icon" />
                        <span>View</span>
                      </button>
                      {doc.status === DOCUMENT_STATUS.PENDING && (
                        <button
                          onClick={() => handleProcessDocument(doc.id)}
                          disabled={state.isLoading}
                          className="process-button"
                        >
                          <Loader2 className="icon" />
                          <span>{state.isLoading ? 'Processing...' : 'Process'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {state.hasNext && (
              <button
                className="load-more-button"
                onClick={loadMoreDocuments}
                disabled={state.isLoading}
              >
                {state.isLoading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </div>
      {viewingDocId && (
        <DocumentViewer
          docId={viewingDocId}
          fileName={viewingFileName}
          isOpen={!!viewingDocId}
          onClose={() => {
            setViewingDocId(null);
            setViewingFileName('');
          }}
        />
      )}
    </div>
  );
}

export default DocumentManager;

