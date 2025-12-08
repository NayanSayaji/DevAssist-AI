import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { DocumentsModule } from '../documents/documents.module';
import { DatabaseModule } from '../database/database.module';
import { OllamaService } from './services/ollama.service';
import { GPTService } from './services/gpt.service';
import { GeminiService } from './services/gemini.service';
import { AIProviderFactory } from './services/ai-provider.factory';
import { ChunkService } from './services/chunk.service';

@Module({
  imports: [DocumentsModule, DatabaseModule],
  controllers: [IngestionController],
  providers: [
    IngestionService,
    OllamaService,
    GPTService,
    GeminiService,
    AIProviderFactory,
    ChunkService,
  ],
  exports: [IngestionService, OllamaService, AIProviderFactory],
})
export class IngestionModule {}

