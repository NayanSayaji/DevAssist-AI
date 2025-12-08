# Architecture Overview

## System Architecture

DevAssist AI is a full-stack RAG (Retrieval Augmented Generation) application built with modern technologies and best practices.

### Tech Stack

**Backend:**
- **NestJS** - Progressive Node.js framework for building efficient and scalable server-side applications
- **TypeScript** - Type-safe JavaScript
- **PostgreSQL** - Relational database with pgvector extension for vector similarity search
- **TypeORM** - Object-Relational Mapping for database operations
- **Swagger/OpenAPI** - API documentation

**Frontend:**
- **React** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **SCSS** - Styling with modern CSS features
- **Axios** - HTTP client

**AI Providers:**
- **OpenAI GPT** - Via official OpenAI SDK
- **Google Gemini** - Via official Google Generative AI SDK
- **Ollama** - Local LLM via REST API

## High-Level Architecture

```
┌─────────────────┐
│   Frontend      │
│   (React)       │
└────────┬────────┘
         │ HTTP/REST
         │
┌────────▼─────────────────────────┐
│      Backend (NestJS)             │
│  ┌─────────────────────────────┐ │
│  │   API Controllers           │ │
│  └──────────┬──────────────────┘ │
│             │                     │
│  ┌──────────▼──────────────────┐ │
│  │   Service Layer              │ │
│  │  - RAG Service               │ │
│  │  - Document Service          │ │
│  │  - Chat Service              │ │
│  │  - Ingestion Service         │ │
│  └──────────┬──────────────────┘ │
│             │                     │
│  ┌──────────▼──────────────────┐ │
│  │   AI Provider Strategy       │ │
│  │  - GPT Service               │ │
│  │  - Gemini Service            │ │
│  │  - Ollama Service            │ │
│  └──────────┬──────────────────┘ │
└─────────────┼─────────────────────┘
              │
┌─────────────▼─────────────────────┐
│   PostgreSQL + pgvector            │
│   - Documents                      │
│   - Story Chunks (with embeddings) │
│   - Chats & Messages               │
└────────────────────────────────────┘
```

## Key Components

### 1. Document Management
- Upload documents (PDF, TXT, MD)
- Store document metadata
- Track processing status

### 2. Document Ingestion
- Chunk documents into smaller pieces
- Generate embeddings using AI providers
- Store chunks with vector embeddings in PostgreSQL

### 3. RAG (Retrieval Augmented Generation)
- Generate embedding for user question
- Find similar document chunks using vector similarity
- Build context from similar chunks
- Generate answer using LLM with context

### 4. Chat Management
- Create and manage chat sessions
- Store conversation history
- Link messages to sources

### 5. AI Provider Strategy
- Unified interface for multiple AI providers
- Easy switching between GPT, Gemini, and Ollama
- Consistent API across providers

## Data Flow

### Document Upload Flow
```
User Uploads Document
    ↓
Document Service (save metadata)
    ↓
Ingestion Service (chunk document)
    ↓
AI Provider (generate embeddings)
    ↓
Database (store chunks with embeddings)
```

### Query Flow
```
User Asks Question
    ↓
RAG Service (generate question embedding)
    ↓
Vector Similarity Search (find relevant chunks)
    ↓
Build Context (combine chunks)
    ↓
AI Provider (generate answer with context)
    ↓
Return Answer + Sources
```

## Design Principles

1. **Separation of Concerns** - Clear separation between controllers, services, and repositories
2. **Dependency Injection** - NestJS built-in DI for loose coupling
3. **Strategy Pattern** - AI providers implement common interface
4. **Repository Pattern** - Data access abstraction
5. **DTO Pattern** - Data Transfer Objects for API contracts
6. **Error Handling** - Centralized error handling with interceptors
7. **Type Safety** - TypeScript throughout for compile-time safety

