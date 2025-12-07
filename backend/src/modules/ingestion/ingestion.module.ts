import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { DocumentsModule } from '../documents/documents.module';
import { DatabaseModule } from '../database/database.module';
import { OllamaService } from './services/ollama.service';
import { ChunkService } from './services/chunk.service';

@Module({
  imports: [DocumentsModule, DatabaseModule],
  controllers: [IngestionController],
  providers: [IngestionService, OllamaService, ChunkService],
  exports: [IngestionService, OllamaService],
})
export class IngestionModule {}

