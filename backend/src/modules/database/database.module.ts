import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from '../../configs/config.module';
import { StoryChunk } from './entities/story-chunk.entity';
import { Document } from './entities/document.entity';
import { StoryChunkRepository } from './repositories/story-chunk.repository';
import { Chat } from '../chat/entities/chat.entity';
import { Message } from '../chat/entities/message.entity';

@Global()
@Module({
  imports: [
    AppConfigModule, // Import AppConfigModule (TypeORM root is configured there)
    TypeOrmModule.forFeature([StoryChunk, Document, Chat, Message]), // Register entities for repositories
  ],
  providers: [StoryChunkRepository],
  exports: [TypeOrmModule, StoryChunkRepository], // Export TypeOrmModule so other modules can use forFeature
})
export class DatabaseModule { }

