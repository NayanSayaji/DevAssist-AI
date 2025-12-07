# DevAssist AI - Project Structure

## 📁 Complete Folder Structure

```
devassist-ai/
│
├── backend/                          # NestJS Backend
│   ├── src/
│   │   ├── app/                      # Main app module
│   │   │   ├── app.controller.ts
│   │   │   ├── app.module.ts
│   │   │   └── app.service.ts
│   │   │
│   │   ├── common/                   # Shared utilities
│   │   │   ├── constants/
│   │   │   │   ├── api.constants.ts  # API paths and tags
│   │   │   │   └── app.constants.ts  # App-wide constants
│   │   │   ├── dto/
│   │   │   │   ├── base-response.dto.ts    # Standardized API responses
│   │   │   │   └── pagination.dto.ts       # Pagination DTOs
│   │   │   ├── interceptors/
│   │   │   │   ├── response.interceptor.ts # Response standardization
│   │   │   │   └── exception.interceptor.ts # Error handling
│   │   │   └── validators/
│   │   │       └── file-extension.validator.ts
│   │   │
│   │   ├── configs/                  # Configuration module
│   │   │   ├── config.module.ts
│   │   │   ├── config.service.ts
│   │   │   ├── config.constants.ts
│   │   │   ├── services/
│   │   │   │   └── db-connection.service.ts
│   │   │   └── types/
│   │   │       └── env-config.types.ts
│   │   │
│   │   ├── modules/                  # Feature modules
│   │   │   ├── chat/                 # Chat management
│   │   │   │   ├── chat.module.ts
│   │   │   │   ├── chat.controller.ts
│   │   │   │   ├── chat.service.ts
│   │   │   │   ├── dto/
│   │   │   │   │   ├── create-chat.dto.ts
│   │   │   │   │   ├── update-chat.dto.ts
│   │   │   │   │   ├── chat-response.dto.ts
│   │   │   │   │   └── message-response.dto.ts
│   │   │   │   ├── entities/
│   │   │   │   │   ├── chat.entity.ts
│   │   │   │   │   └── message.entity.ts
│   │   │   │   └── repositories/
│   │   │   │       ├── chat.repository.ts
│   │   │   │       └── message.repository.ts
│   │   │   │
│   │   │   ├── documents/            # Document management
│   │   │   │   ├── documents.module.ts
│   │   │   │   ├── documents.controller.ts
│   │   │   │   ├── documents.service.ts
│   │   │   │   ├── dto/
│   │   │   │   │   ├── document-response.dto.ts
│   │   │   │   │   ├── upload-document.dto.ts
│   │   │   │   │   └── upload-documents.dto.ts
│   │   │   │   └── repositories/
│   │   │   │       └── document.repository.ts
│   │   │   │
│   │   │   ├── ingestion/            # Document ingestion & embeddings
│   │   │   │   ├── ingestion.module.ts
│   │   │   │   ├── ingestion.controller.ts
│   │   │   │   ├── ingestion.service.ts
│   │   │   │   ├── dto/
│   │   │   │   │   └── ingestion-response.dto.ts
│   │   │   │   └── services/
│   │   │   │       ├── ollama.service.ts    # Ollama API integration
│   │   │   │       └── chunk.service.ts     # Text chunking logic
│   │   │   │
│   │   │   ├── rag/                  # RAG query processing
│   │   │   │   ├── rag.module.ts
│   │   │   │   ├── rag.controller.ts
│   │   │   │   ├── rag.service.ts
│   │   │   │   └── dto/
│   │   │   │       ├── query.dto.ts
│   │   │   │       └── query-response.dto.ts
│   │   │   │
│   │   │   └── database/             # Database module
│   │   │       ├── database.module.ts
│   │   │       ├── entities/
│   │   │       │   ├── document.entity.ts
│   │   │       │   └── story-chunk.entity.ts
│   │   │       └── repositories/
│   │   │           ├── document.repository.ts
│   │   │           └── story-chunk.repository.ts
│   │   │
│   │   ├── migrations/               # TypeORM migrations
│   │   │   ├── 1699000000000-InitialSchema.ts
│   │   │   └── 1699000000001-ChatAndMessages.ts
│   │   │
│   │   └── main.ts                    # Application entry point
│   │
│   ├── uploads/                       # Uploaded documents storage
│   ├── test/                          # E2E tests
│   ├── .env.example                   # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   ├── SETUP.md                       # Backend setup guide
│   └── QUICK_START_WINDOWS.md         # Windows quick start
│
├── frontend/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/                 # Chat components
│   │   │   │   ├── ChatSidebar.tsx
│   │   │   │   └── ChatSidebar.scss
│   │   │   │
│   │   │   ├── common/               # Reusable components
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Modal.scss
│   │   │   │   ├── ConfirmationModal.tsx
│   │   │   │   ├── ConfirmationModal.scss
│   │   │   │   ├── Shimmer.tsx
│   │   │   │   └── Shimmer.scss
│   │   │   │
│   │   │   ├── landing/              # Landing page components
│   │   │   │   ├── Hero.tsx
│   │   │   │   ├── Hero.scss
│   │   │   │   ├── Features.tsx
│   │   │   │   ├── Features.scss
│   │   │   │   ├── CTA.tsx
│   │   │   │   └── CTA.scss
│   │   │   │
│   │   │   ├── layout/               # Layout components
│   │   │   │   ├── Layout.tsx
│   │   │   │   └── Layout.scss
│   │   │   │
│   │   │   └── ui/                    # UI utility components
│   │   │       ├── AnimatedBackground.tsx
│   │   │       ├── AnimatedButton.tsx
│   │   │       ├── AnimatedCard.tsx
│   │   │       ├── GradientText.tsx
│   │   │       └── TextReveal.tsx
│   │   │
│   │   ├── pages/                     # Page components
│   │   │   ├── chat/
│   │   │   │   ├── ChatPage.tsx
│   │   │   │   └── ChatPage.scss
│   │   │   ├── documents/
│   │   │   │   ├── DocumentManager.tsx
│   │   │   │   └── DocumentManager.scss
│   │   │   └── landing/
│   │   │       └── LandingPage.tsx
│   │   │
│   │   ├── contexts/                  # React contexts
│   │   │   ├── ChatContext.tsx        # Current chat state
│   │   │   ├── ChatListContext.tsx    # Chat list management
│   │   │   ├── DocumentContext.tsx    # Document management
│   │   │   └── ModalContext.tsx       # Global modal state
│   │   │
│   │   ├── services/
│   │   │   └── api.service.ts         # Centralized API client
│   │   │
│   │   ├── constants/
│   │   │   ├── api.constants.ts       # API endpoints
│   │   │   └── app.constants.ts       # App constants
│   │   │
│   │   ├── types/
│   │   │   ├── api.types.ts           # API response types
│   │   │   ├── chat.types.ts          # Chat types
│   │   │   └── document.types.ts      # Document types
│   │   │
│   │   ├── utils/
│   │   │   ├── toast.ts               # Toast notification utility
│   │   │   └── cn.ts                  # Class name utility
│   │   │
│   │   ├── styles/
│   │   │   └── toast.scss             # Toast styles
│   │   │
│   │   ├── App.tsx                    # Main app component
│   │   ├── main.tsx                   # React entry point
│   │   └── index.scss                 # Global styles
│   │
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   ├── postcss.config.js
│   ├── .gitignore
│   └── README.md
│
├── public/                            # Static assets
│   └── assets/
│       ├── Hero.jpg                   # Landing page hero image
│       ├── chat_window_1.png         # Chat interface screenshot 1
│       ├── chat_window_2.png         # Chat interface screenshot 2
│       └── documents.png             # Document manager screenshot
│
├── .gitignore                         # Root gitignore
├── README.md                          # Main project README
└── PROJECT_STRUCTURE.md              # This file
```

---

## 🎯 Module Responsibilities

### Backend Modules

#### 1. **Chat Module** (`modules/chat/`)

- Manages chat sessions and messages
- CRUD operations for chats
- Message pagination
- Chat title updates

#### 2. **Documents Module** (`modules/documents/`)

- Handles single and multiple file uploads
- Manages document metadata
- Stores files on local filesystem
- Document listing with pagination

#### 3. **Ingestion Module** (`modules/ingestion/`)

- Processes uploaded documents
- Chunks text into manageable pieces
- Generates embeddings using Ollama
- Stores embeddings in database

#### 4. **RAG Module** (`modules/rag/`)

- Handles user queries
- Performs semantic search on embeddings
- Generates answers using LLM
- Returns answers with source citations
- Saves messages to chat sessions

#### 5. **Database Module** (`modules/database/`)

- Manages database connections
- Provides repository access
- Handles vector similarity searches
- Entity definitions

### Frontend Components

#### 1. **Pages** (`pages/`)

- **Chat Page**: Interactive chat interface with message history
- **Document Manager**: Upload and manage documents
- **Landing Page**: Marketing/landing page

#### 2. **Components** (`components/`)

- **Chat Sidebar**: Chat list with create/edit/delete
- **Common Components**: Modal, ConfirmationModal, Shimmer
- **Landing Components**: Hero, Features, CTA sections
- **Layout**: Navigation header and page wrapper

#### 3. **Contexts** (`contexts/`)

- **ChatContext**: Manages current chat state and messages
- **ChatListContext**: Manages list of chat sessions
- **DocumentContext**: Manages document list and uploads
- **ModalContext**: Global modal state management

---

## 🔄 Data Flow

### Document Ingestion Flow:

```
Upload → Documents Service → File Storage
  ↓
Ingestion Service → Chunk Service → Text Chunks
  ↓
Ollama Service → Embeddings
  ↓
Database Service → PostgreSQL (pgvector)
```

### Query Flow:

```
User Question → RAG Service
  ↓
Ollama Service → Question Embedding
  ↓
Database Service → Similar Chunks (pgvector)
  ↓
RAG Service → Build Context
  ↓
Ollama Service → LLM Answer
  ↓
Chat Service → Save Messages (async)
  ↓
Response with Sources
```

### Chat Flow:

```
Create Chat → Chat Service → Database
  ↓
Send Message → RAG Service → Generate Answer
  ↓
Save Messages → Chat Service → Database
  ↓
Load Messages → Paginated Query → Display
```

---

## 📦 Key Dependencies

### Backend:

- `@nestjs/common`, `@nestjs/core` - NestJS framework
- `@nestjs/typeorm`, `typeorm` - ORM
- `pg` - PostgreSQL driver
- `@nestjs/platform-express` - Express adapter
- `@nestjs/swagger` - API documentation
- `@nestjs/config` - Configuration management
- `class-validator`, `class-transformer` - Validation
- `nanoid` - ID generation

### Frontend:

- `react`, `react-dom` - React framework
- `react-router-dom` - Routing
- `axios` - HTTP client
- `vite` - Build tool
- `sass` - SCSS preprocessor
- `tailwindcss` - Utility-first CSS
- `framer-motion` - Animation library
- `react-toastify` - Toast notifications
- `lucide-react` - Icon library

---

## 🗂 File Organization Principles

1. **Feature-based organization**: Each feature has its own module/folder
2. **Separation of concerns**: Controllers, services, repositories are separate
3. **Shared utilities**: Common code in `common/` or `utils/`
4. **Type safety**: TypeScript types in dedicated `types/` folders
5. **Consistent naming**: kebab-case for files, PascalCase for components

---

## 🚀 Next Steps

1. Install dependencies: `npm install` in both `backend/` and `frontend/`
2. Set up PostgreSQL with pgvector extension
3. Install and configure Ollama
4. Configure environment variables
5. Run migrations (automatic with TypeORM synchronize in dev)
6. Start backend: `cd backend && npm run start:dev`
7. Start frontend: `cd frontend && npm run dev`

See `backend/SETUP.md` for detailed setup instructions.

---

## 📝 Notes

- Backend runs on port `3333` by default
- Frontend runs on port `5173` by default
- API is available at `http://localhost:3333/api`
- Swagger documentation at `http://localhost:3333/api`
- All uploads stored in `backend/uploads/`
- Database migrations run automatically in development mode
