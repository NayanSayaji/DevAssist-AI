# 🧠 DevAssist AI

_A Modern Local AI Knowledge Assistant Powered by RAG (Retrieval Augmented Generation)_

![DevAssist AI](public/assets/Hero.jpg)

DevAssist AI is a full-stack RAG application that runs entirely on your local machine, providing intelligent document analysis and AI-powered Q&A without sending your data to the cloud.

---

## 🚀 Overview

DevAssist AI helps you understand your documents, project stories, tasks, and documentation by asking natural language questions. It uses local Large Language Models (LLMs) with a RAG pipeline to provide accurate, context-aware answers with source citations.

### Key Highlights

- **100% Local Processing** - All AI processing happens on your machine
- **No Cloud Costs** - Free to use with local LLMs
- **Privacy First** - Your data never leaves your system
- **Modern UI** - Beautiful, responsive interface with dark theme
- **Multiple Chat Sessions** - Manage multiple conversations
- **Real-time Updates** - Toast notifications and loading states

---

## 🎯 Core Features

| Feature                         | Description                                            |
| ------------------------------- | ------------------------------------------------------ |
| 📄 **Multiple Document Upload** | Upload PDF, Markdown, and TXT files in batch           |
| 🧩 **Intelligent Chunking**     | Automatic text chunking with smart boundaries          |
| 🔍 **Semantic Search**          | Vector similarity search using pgvector                |
| 💬 **AI-Powered Q&A**           | Ask questions and get context-aware answers            |
| 📚 **Source Citations**         | See exact document chunks used in answers              |
| 💾 **Multiple Chat Sessions**   | Create and manage multiple conversation threads        |
| 📜 **Chat History**             | Lazy-loaded message history with pagination            |
| ⚡ **Real-time Status**         | Document processing status with shimmer effects        |
| 🎨 **Modern UI**                | Dark theme with gradient accents and smooth animations |
| 🔔 **Toast Notifications**      | Beautiful notifications for all user actions           |
| ✏️ **Chat Title Editing**       | Edit chat session titles inline                        |
| 📱 **Responsive Design**        | Works seamlessly on desktop and mobile                 |

---

## 🧱 Tech Stack

### Backend (NestJS)

| Component  | Technology                         |
| ---------- | ---------------------------------- |
| Framework  | NestJS 11                          |
| ORM        | TypeORM 0.3                        |
| Database   | PostgreSQL + pgvector extension    |
| Embeddings | Ollama (`nomic-embed-text`)        |
| LLM        | Ollama (Llama 3)                   |
| API Docs   | Swagger/OpenAPI                    |
| Validation | class-validator, class-transformer |

### Frontend (React)

| Component     | Technology            |
| ------------- | --------------------- |
| Framework     | React 18              |
| Build Tool    | Vite 5                |
| Routing       | React Router 6        |
| Styling       | SCSS + Tailwind CSS 4 |
| HTTP Client   | Axios                 |
| Notifications | react-toastify        |
| Icons         | lucide-react          |
| Animations    | Framer Motion         |

---

## 📁 Project Structure

```
devassist-ai/
│
├── backend/                          # NestJS Backend
│   ├── src/
│   │   ├── app/                      # Main app module
│   │   ├── common/                   # Shared utilities
│   │   │   ├── constants/           # API and app constants
│   │   │   ├── dto/                 # Base DTOs (pagination, responses)
│   │   │   ├── interceptors/        # Response and exception interceptors
│   │   │   └── validators/          # Custom validators
│   │   ├── configs/                  # Configuration module
│   │   │   ├── config.module.ts
│   │   │   ├── config.service.ts
│   │   │   └── services/
│   │   ├── modules/                  # Feature modules
│   │   │   ├── chat/                # Chat management
│   │   │   │   ├── chat.controller.ts
│   │   │   │   ├── chat.service.ts
│   │   │   │   ├── dto/
│   │   │   │   ├── entities/
│   │   │   │   └── repositories/
│   │   │   ├── documents/           # Document management
│   │   │   ├── ingestion/           # Document processing & embeddings
│   │   │   ├── rag/                 # RAG query processing
│   │   │   └── database/            # Database entities & repositories
│   │   ├── migrations/              # TypeORM migrations
│   │   └── main.ts
│   ├── uploads/                     # Uploaded documents storage
│   └── package.json
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/                # Chat sidebar component
│   │   │   ├── common/              # Reusable components
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── ConfirmationModal.tsx
│   │   │   │   └── Shimmer.tsx
│   │   │   ├── landing/             # Landing page components
│   │   │   │   ├── Hero.tsx
│   │   │   │   ├── Features.tsx
│   │   │   │   └── CTA.tsx
│   │   │   ├── layout/              # Layout components
│   │   │   └── ui/                  # UI utility components
│   │   ├── pages/                   # Page components
│   │   │   ├── chat/               # Chat page
│   │   │   ├── documents/          # Document manager page
│   │   │   └── landing/            # Landing page
│   │   ├── contexts/               # React contexts
│   │   │   ├── ChatContext.tsx
│   │   │   ├── ChatListContext.tsx
│   │   │   ├── DocumentContext.tsx
│   │   │   └── ModalContext.tsx
│   │   ├── services/               # API service
│   │   ├── constants/              # App constants
│   │   ├── types/                  # TypeScript types
│   │   ├── utils/                  # Utility functions
│   │   └── styles/                 # Global styles
│   └── package.json
│
├── public/
│   └── assets/                     # Static assets
│       ├── Hero.jpg
│       ├── chat_window_1.png
│       ├── chat_window_2.png
│       └── documents.png
│
├── README.md
└── PROJECT_STRUCTURE.md
```

---

## 🛠 Local Setup Instructions

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14 with pgvector extension
- Ollama installed and running

### 1️⃣ Install PostgreSQL + pgvector

```sql
-- Create database
CREATE DATABASE devassist;

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;
```

### 2️⃣ Install Ollama

Download from: [https://ollama.ai](https://ollama.ai)

Pull required models:

```sh
ollama pull llama3
ollama pull nomic-embed-text
```

Start Ollama server:

```sh
ollama serve
```

### 3️⃣ Backend Setup

```sh
cd backend
npm install
```

Create `.env` file:

```env
PORT=3333
DATABASE_URL=postgres://user:password@localhost:5432/devassist
OLLAMA_URL=http://localhost:11434
EMBEDDING_MODEL=nomic-embed-text
LLM_MODEL=llama3
OLLAMA_EMBEDDING_TIMEOUT_MS=30000
OLLAMA_COMPLETION_TIMEOUT_MS=120000
```

Run migrations:

```sh
npm run start:dev
```

### 4️⃣ Frontend Setup

```sh
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

---

## 🧠 RAG Pipeline

### Document Ingestion Flow

```
Document Upload → File Storage → Text Extraction
    ↓
Chunking Service → Text Chunks
    ↓
Ollama Service → Generate Embeddings
    ↓
PostgreSQL (pgvector) → Store Embeddings
```

### Query Flow

```
User Question → RAG Service
    ↓
Ollama Service → Question Embedding
    ↓
PostgreSQL (pgvector) → Similarity Search
    ↓
Retrieve Top Chunks → Build Context
    ↓
Ollama Service → Generate Answer
    ↓
Return Answer + Source Citations
```

---

## 🔌 API Endpoints

### Documents

- `POST /api/documents` - Upload single document
- `POST /api/documents/multiple` - Upload multiple documents
- `GET /api/documents?page=1&limit=20` - List documents (paginated)
- `POST /api/ingest/:docId` - Process document (generate embeddings)

### Chat

- `POST /api/chats` - Create new chat
- `GET /api/chats?page=1&limit=20` - List chats (paginated)
- `GET /api/chats/:id` - Get chat details
- `PUT /api/chats/:id` - Update chat title
- `DELETE /api/chats/:id` - Delete chat
- `GET /api/chats/:id/messages?page=1&limit=20` - Get messages (paginated)

### RAG Query

- `POST /api/rag/query` - Ask a question
  ```json
  {
    "question": "What is the main topic?",
    "chatId": "optional-chat-id"
  }
  ```

Response:

```json
{
  "answer": "The main topic is...",
  "sources": [
    {
      "docId": "uuid",
      "chunk": "relevant text chunk",
      "similarity": 0.95
    }
  ]
}
```

---

## 🎨 UI Screenshots

### Landing Page

![Landing Page](public/assets/Hero.jpg)

### Chat Interface

![Chat Window 1](public/assets/chat_window_1.png)
![Chat Window 2](public/assets/chat_window_2.png)

### Document Manager

![Documents](public/assets/documents.png)

---

## ✨ Key Features in Detail

### Multiple Chat Sessions

- Create unlimited chat sessions
- Each chat maintains its own conversation history
- Edit chat titles inline
- Delete chats with confirmation modal

### Lazy Loading

- Messages load on-demand when scrolling
- Pagination for all list views
- Smooth scroll position maintenance
- "Load More" buttons for manual loading

### Modern UI Components

- **Shimmer Effects**: Beautiful loading skeletons
- **Toast Notifications**: Success, error, warning, and info toasts
- **Custom Modals**: Replace browser alerts with styled modals
- **Dark Theme**: Modern dark UI with gradient accents
- **Responsive Design**: Works on all screen sizes

### Document Management

- Batch file upload
- Real-time processing status
- Document metadata display
- Process documents on-demand

---

## 🔐 Data Safety

- ✅ All processing happens **locally on your machine**
- ✅ No cloud LLM services required
- ✅ No data sent to external servers
- ✅ Safe for enterprise private repositories
- ✅ Full control over your data

---

## 🧪 Development

### Backend

```sh
cd backend
npm run start:dev    # Development mode with hot reload
npm run build        # Build for production
npm run start:prod   # Run production build
```

### Frontend

```sh
cd frontend
npm run dev          # Development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### API Documentation

Once the backend is running, visit:

- Swagger UI: `http://localhost:3333/api`

---

## 🧭 Future Enhancements

- [ ] Auto-ingest entire repositories
- [ ] Codebase embeddings + code Q&A
- [ ] Jira/Confluence API integration
- [ ] Vector index optimization
- [ ] Role-based access control (for teams)
- [ ] Export chat conversations
- [ ] Document search and filtering
- [ ] Multi-language support

---

## 🧑‍💻 Contributing

PRs welcome! Please ensure:

- TypeScript strict mode compliance
- All modules remain isolated
- Tests pass
- Code follows existing patterns

---

## 📌 Summary

**DevAssist AI** is your local AI teammate that understands your full project context. No cloud costs. No privacy risks. Full control.

Built with ❤️ using NestJS, React, PostgreSQL, and Ollama.

---

## 📄 License

MIT
