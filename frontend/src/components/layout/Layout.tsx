import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ROUTES } from '../../constants/app.constants';
import { MessageSquare, FileText, Sparkles } from 'lucide-react';
import './Layout.scss';

interface LayoutProps {
    children: React.ReactNode;
}

function Layout({ children }: LayoutProps) {
    const location = useLocation();

    return (
        <div className="layout">
            <header className="header">
                <div className="container">
                    <Link to={ROUTES.LANDING} className="logo">
                        <Sparkles className="w-5 h-5 text-purple-400" />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                            DevAssist AI
                        </span>
                    </Link>
                    <nav className="nav">
                        <Link
                            to={ROUTES.HOME}
                            className={location.pathname === ROUTES.HOME ? 'active' : ''}
                        >
                            <MessageSquare className="w-4 h-4" />
                            <span>Chat</span>
                        </Link>
                        <Link
                            to={ROUTES.DOCUMENTS}
                            className={location.pathname === ROUTES.DOCUMENTS ? 'active' : ''}
                        >
                            <FileText className="w-4 h-4" />
                            <span>Documents</span>
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="main">
                <div className="main-content">{children}</div>
            </main>
        </div>
    );
}

export default Layout;
