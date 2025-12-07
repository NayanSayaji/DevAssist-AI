import { 
  FileText, 
  MessageSquare, 
  Zap, 
  Shield, 
  Brain, 
  Search 
} from "lucide-react";
import "./Features.scss";

const features = [
  {
    icon: FileText,
    title: "Document Intelligence",
    description: "Upload and process PDFs, Markdown, and text files with intelligent chunking and embedding generation.",
    color: "#3b82f6",
  },
  {
    icon: Brain,
    title: "AI-Powered RAG",
    description: "Retrieval Augmented Generation for accurate, context-aware answers from your documents.",
    color: "#8b5cf6",
  },
  {
    icon: MessageSquare,
    title: "Chat Interface",
    description: "Natural conversation interface with chat history and multiple conversation management.",
    color: "#10b981",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Optimized for speed with local AI processing and efficient vector search.",
    color: "#f59e0b",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "All processing happens locally. Your data never leaves your machine.",
    color: "#6366f1",
  },
  {
    icon: Search,
    title: "Semantic Search",
    description: "Find relevant information using advanced vector similarity search.",
    color: "#ec4899",
  },
];

export default function Features() {
  return (
    <section className="features">
      <div className="features-container">
        <div className="features-header">
          <h2 className="features-title">
            <span className="gradient-text">Powerful Features</span>
          </h2>
          <p className="features-subtitle">
            Everything you need for intelligent document analysis and AI-powered assistance
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="feature-card">
                <div className="feature-icon" style={{ backgroundColor: `${feature.color}20`, borderColor: `${feature.color}40` }}>
                  <Icon style={{ color: feature.color }} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

