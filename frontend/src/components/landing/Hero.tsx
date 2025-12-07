import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/app.constants";
import { Sparkles } from "lucide-react";
import "./Hero.scss";

export default function Hero() {
  return (
    <div className="hero">
      <div className="hero-content">
        <div className="hero-badge">
          <Sparkles className="icon" />
          <span>Powered by Local AI</span>
        </div>

        <h1 className="hero-title">
          <span className="gradient-text">DevAssist</span>
          <span className="title-accent">AI</span>
        </h1>

        <p className="hero-description">
          Your intelligent knowledge assistant. Upload documents, ask questions, and get 
          <span className="highlight"> AI-powered answers</span> from your own data.
        </p>

        <div className="hero-actions">
          <Link to={ROUTES.HOME} className="btn btn-primary">
            Get Started
          </Link>
          <Link to={ROUTES.DOCUMENTS} className="btn btn-secondary">
            Upload Documents
          </Link>
        </div>
      </div>
    </div>
  );
}

