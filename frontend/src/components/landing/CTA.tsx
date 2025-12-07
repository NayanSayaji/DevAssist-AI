import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { ROUTES } from "../../constants/app.constants";
import "./CTA.scss";

export default function CTA() {
  return (
    <section className="cta">
      <div className="cta-content">
        <div className="cta-badge">
          <Sparkles className="icon" />
          <span>Ready to transform your workflow?</span>
        </div>

        <h2 className="cta-title">
          <span className="gradient-text">Ready to get started?</span>
        </h2>

        <p className="cta-description">
          Start uploading documents and experience the power of AI-assisted knowledge management
        </p>

        <Link to={ROUTES.HOME} className="cta-button">
          <span>Start Chatting</span>
          <ArrowRight className="icon" />
        </Link>
      </div>
    </section>
  );
}

