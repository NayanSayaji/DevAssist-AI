import { Injectable, NotFoundException } from '@nestjs/common';
import { DocumentsService } from '../documents/documents.service';
import { OllamaService } from './services/ollama.service';
import { ChunkService } from './services/chunk.service';
import { StoryChunkRepository } from '../database/repositories/story-chunk.repository';
import { StoryChunk } from '../database/entities/story-chunk.entity';
import { DOCUMENT_STATUS } from '../../common/constants/app.constants';
import * as fs from 'fs';

@Injectable()
export class IngestionService {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly ollamaService: OllamaService,
    private readonly chunkService: ChunkService,
    private readonly chunkRepository: StoryChunkRepository,
  ) { }

  async processDocument(docId: string) {
    // Update document status to processing
    await this.documentsService.updateDocumentStatus(
      docId,
      DOCUMENT_STATUS.PROCESSING,
    );

    try {
      // Get document file path
      const filePath = this.documentsService.getDocumentPath(docId);
      if (!filePath) {
        throw new NotFoundException(`Document ${docId} not found`);
      }

      // Read and parse document
      const content = fs.readFileSync(filePath, 'utf-8');

      // Chunk the document
      const chunks = this.chunkService.chunkText(content);

      // Generate embeddings for each chunk
      const chunksWithEmbeddings = await Promise.all(
        chunks.map(async (chunk) => {
          const embedding = await this.ollamaService.generateEmbedding(chunk);
          return {
            docId,
            chunk,
            embedding: `[${embedding.join(',')}]`, // Format for pgvector
          };
        }),
      );

      // Store in database
      const entities = chunksWithEmbeddings.map((c) => {
        const entity = new StoryChunk();
        entity.docId = c.docId;
        entity.chunk = c.chunk;
        entity.embedding = c.embedding;
        return entity;
      });

      await this.chunkRepository.createMany(entities);

      // Update document status to completed
      await this.documentsService.updateDocumentStatus(
        docId,
        DOCUMENT_STATUS.COMPLETED,
      );

      return {
        docId,
        chunksProcessed: chunksWithEmbeddings.length,
        status: DOCUMENT_STATUS.COMPLETED,
      };
    } catch (error) {
      // Update document status to failed
      await this.documentsService.updateDocumentStatus(
        docId,
        DOCUMENT_STATUS.FAILED,
      );
      throw error;
    }
  }
}

