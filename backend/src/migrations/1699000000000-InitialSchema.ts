import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1699000000000 implements MigrationInterface {
  name = 'InitialSchema1699000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable pgvector extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS vector;`);

    // Create documents table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id UUID PRIMARY KEY,
        "fileName" VARCHAR(255) NOT NULL,
        "fileType" VARCHAR(50) NOT NULL,
        "fileSize" BIGINT NOT NULL,
        "filePath" VARCHAR(500) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create story_chunks table with vector column
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS story_chunks (
        id SERIAL PRIMARY KEY,
        "docId" UUID NOT NULL,
        chunk TEXT NOT NULL,
        embedding vector(768) NOT NULL,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("docId") REFERENCES documents(id) ON DELETE CASCADE
      );
    `);

    // Create index for vector similarity search
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS story_chunks_embedding_idx 
      ON story_chunks USING ivfflat (embedding vector_cosine_ops);
    `);

    // Create index on docId for faster lookups
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS story_chunks_doc_id_idx 
      ON story_chunks ("docId");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS story_chunks_doc_id_idx;`);
    await queryRunner.query(`DROP INDEX IF EXISTS story_chunks_embedding_idx;`);
    await queryRunner.query(`DROP TABLE IF EXISTS story_chunks;`);
    await queryRunner.query(`DROP TABLE IF EXISTS documents;`);
  }
}

