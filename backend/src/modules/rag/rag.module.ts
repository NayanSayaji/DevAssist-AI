import { Module } from '@nestjs/common';
import { RagController } from './rag.controller';
import { RagService } from './rag.service';
import { DatabaseModule } from '../database/database.module';
import { IngestionModule } from '../ingestion/ingestion.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [DatabaseModule, IngestionModule, ChatModule],
  controllers: [RagController],
  providers: [RagService],
})
export class RagModule {}

