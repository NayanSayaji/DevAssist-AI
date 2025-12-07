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
│   │   │   ├── documents/            # Document management
│   │   │   │   ├── documents.module.ts
│   │   │   │   ├── documents.controller.ts
│   │   │   │   └── documents.service.ts
│   │   │   │
│   │   │   ├── ingestion/            # Document ingestion & embeddings
│   │   │   │   ├── ingestion.module.ts
│   │   │   │   ├── ingestion.controller.ts
│   │   │   │   ├── ingestion.service.ts
│   │   │   │   └── services/
│   │   │   │       ├── ollama.service.ts
│   │   │   │       └── chunk.service.ts
│   │   │   │
│   │   │   ├── rag/                  # RAG query processing
│   │   │   │   ├── rag.module.ts
│   │   │   │   ├── rag.controller.ts
│   │   │   │   ├── rag.service.ts
│   │   │   │   └── dto/
│   │   │   │       └── query.dto.ts
│   │   │   │
│   │   │   └── database/             # Database module
│   │   │       ├── database.module.ts
│   │   │       ├── database.service.ts
│   │   │       └── entities/
│   │   │           ├── document.entity.ts
│   │   │           └── story-chunk.entity.ts
│   │   │
│   │   ├── migrations/               # Database migrations
│   │   │   └── 001-initial-schema.sql
│   │   │
│   │   └── main.ts                    # Application entry point
│   │
│   ├── test/                          # E2E tests
│   ├── .env.example                  # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   └── SETUP.md                      # Backend setup guide
│
├── frontend/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/                 # Chat interface
│   │   │   │   ├── ChatPage.tsx
│   │   │   │   └── ChatPage.css
│   │   │   │
│   │   │   ├── documents/            # Document management UI
│   │   │   │   ├── DocumentManager.tsx
│   │   │   │   └── DocumentManager.css
│   │   │   │
│   │   │   └── layout/               # Layout components
│   │   │       ├── Layout.tsx
│   │   │       └── Layout.css
│   │   │
│   │   ├── services/
│   │   │   └── api.ts                # API client
│   │   │
│   │   ├── App.tsx                   # Main app component
│   │   ├── main.tsx                  # React entry point
│   │   └── index.css                 # Global styles
│   │
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   ├── .gitignore
│   └── README.md
│
├── .gitignore                         # Root gitignore
├── README.md                          # Main project README
└── PROJECT_STRUCTURE.md              # This file
```

## 🎯 Module Responsibilities

### Backend Modules

1. **Documents Module** (`modules/documents/`)
   - Handles file uploads
   - Manages document metadata
   - Stores files on local filesystem

2. **Ingestion Module** (`modules/ingestion/`)
   - Processes uploaded documents
   - Chunks text into manageable pieces
   - Generates embeddings using Ollama
   - Stores embeddings in database

3. **RAG Module** (`modules/rag/`)
   - Handles user queries
   - Performs semantic search on embeddings
   - Generates answers using LLM
   - Returns answers with source citations

4. **Database Module** (`modules/database/`)
   - Manages database connections
   - Provides repository access
   - Handles vector similarity searches

### Frontend Components

1. **Chat Page** (`components/chat/`)
   - Interactive chat interface
   - Displays Q&A with source citations
   - Chat history

2. **Document Manager** (`components/documents/`)
   - Upload documents
   - View document list
   - Process documents (generate embeddings)
   - View ingestion status

3. **Layout** (`components/layout/`)
   - Navigation header
   - Page layout wrapper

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
Response with Sources
```

## 📦 Key Dependencies

### Backend:
- `@nestjs/common`, `@nestjs/core` - NestJS framework
- `@nestjs/typeorm`, `typeorm` - ORM
- `pg` - PostgreSQL driver
- `@nestjs/platform-express` - Express adapter
- `@nestjs/swagger` - API documentation
- `nanoid` - ID generation

### Frontend:
- `react`, `react-dom` - React framework
- `react-router-dom` - Routing
- `axios` - HTTP client
- `vite` - Build tool

## 🚀 Next Steps

1. Install dependencies: `npm install` in both `backend/` and `frontend/`
2. Set up PostgreSQL with pgvector extension
3. Install and configure Ollama
4. Configure environment variables
5. Run migrations
6. Start backend: `cd backend && npm run start:dev`
7. Start frontend: `cd frontend && npm run dev`

See `backend/SETUP.md` for detailed setup instructions.

