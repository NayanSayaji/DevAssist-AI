import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChatAndMessages1699000000001 implements MigrationInterface {
  name = 'ChatAndMessages1699000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create chats table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS chats (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255),
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create messages table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "chatId" UUID NOT NULL,
        role VARCHAR(20) NOT NULL,
        content TEXT NOT NULL,
        sources JSONB,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("chatId") REFERENCES chats(id) ON DELETE CASCADE
      );
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS messages_chat_id_idx ON messages ("chatId");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages ("createdAt");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS messages_created_at_idx;`);
    await queryRunner.query(`DROP INDEX IF EXISTS messages_chat_id_idx;`);
    await queryRunner.query(`DROP TABLE IF EXISTS messages;`);
    await queryRunner.query(`DROP TABLE IF EXISTS chats;`);
  }
}

