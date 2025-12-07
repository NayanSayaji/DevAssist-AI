import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StoryChunk } from '../entities/story-chunk.entity';

export interface SimilarChunk {
  id: number;
  docId: string;
  chunk: string;
  similarity: number;
}

@Injectable()
export class StoryChunkRepository {
  constructor(
    @InjectRepository(StoryChunk)
    private readonly repository: Repository<StoryChunk>,
  ) {}

  async create(chunk: Partial<StoryChunk>): Promise<StoryChunk> {
    const entity = this.repository.create(chunk);
    return this.repository.save(entity);
  }

  async createMany(chunks: Partial<StoryChunk>[]): Promise<StoryChunk[]> {
    const entities = this.repository.create(chunks);
    return this.repository.save(entities);
  }

  async findSimilarChunks(
    embedding: number[],
    limit: number = 5,
  ): Promise<SimilarChunk[]> {
    const embeddingStr = `[${embedding.join(',')}]`;

    // Use pgvector cosine similarity (<=> operator)
    const results = await this.repository
      .createQueryBuilder('chunk')
      .select([
        'chunk.id',
        'chunk.docId',
        'chunk.chunk',
        `1 - (chunk.embedding <=> '${embeddingStr}'::vector) as similarity`,
      ])
      .orderBy(`chunk.embedding <=> '${embeddingStr}'::vector`, 'ASC')
      .limit(limit)
      .getRawMany();

    return results.map((r) => ({
      id: r.chunk_id,
      docId: r.chunk_docId,
      chunk: r.chunk_chunk,
      similarity: parseFloat(r.similarity),
    }));
  }

  async findByDocId(docId: string): Promise<StoryChunk[]> {
    return this.repository.find({ where: { docId } });
  }

  async deleteByDocId(docId: string): Promise<void> {
    await this.repository.delete({ docId });
  }
}

