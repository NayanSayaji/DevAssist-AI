import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { ChatProvider } from './contexts/ChatContext';
import { ChatListProvider } from './contexts/ChatListContext';
import { DocumentProvider } from './contexts/DocumentContext';
import { ModalProvider } from './contexts/ModalContext';
import LandingPage from './pages/landing/LandingPage';
import ChatPage from './pages/chat/ChatPage';
import DocumentManager from './pages/documents/DocumentManager';
import Layout from './components/layout/Layout';
import { ROUTES } from './constants/app.constants';
import 'react-toastify/dist/ReactToastify.css';
import './styles/toast.scss';

function App() {
  return (
    <Router>
      <Routes>
        <Route path={ROUTES.LANDING} element={<LandingPage />} />
        <Route
          path="/*"
          element={
            <ModalProvider>
              <DocumentProvider>
                <ChatListProvider>
                  <ChatProvider>
                    <Layout>
                      <Routes>
                        <Route path={ROUTES.HOME} element={<ChatPage />} />
                        <Route path={ROUTES.DOCUMENTS} element={<DocumentManager />} />
                      </Routes>
                    </Layout>
                    <ToastContainer
                      position="top-right"
                      autoClose={5000}
                      hideProgressBar={false}
                      newestOnTop={false}
                      closeOnClick
                      rtl={false}
                      pauseOnFocusLoss
                      draggable
                      pauseOnHover
                      theme="light"
                    />
                  </ChatProvider>
                </ChatListProvider>
              </DocumentProvider>
            </ModalProvider>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
