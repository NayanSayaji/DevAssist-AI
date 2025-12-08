import { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Source } from '../../types/chat.types';
import './SourcesAccordion.scss';

interface SourcesAccordionProps {
  sources: Source[];
}

const SourcesAccordion: React.FC<SourcesAccordionProps> = ({ sources }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <div className="sources-accordion">
      <button
        className="sources-accordion-header"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Hide sources' : 'Show sources'}
      >
        <div className="header-content">
          <Sparkles className="icon" />
          <span>Sources ({sources.length})</span>
        </div>
        {isOpen ? (
          <ChevronUp className="chevron-icon" />
        ) : (
          <ChevronDown className="chevron-icon" />
        )}
      </button>
      {isOpen && (
        <div className="sources-accordion-content">
          {sources.map((source, idx) => (
            <div key={idx} className="source-item">
              <span className="doc-id">Doc: {source.docId}</span>
              {source.similarity !== undefined && (
                <span className="similarity">
                  Similarity: {(source.similarity * 100).toFixed(1)}%
                </span>
              )}
              <p className="source-preview">{source.chunk}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SourcesAccordion;

