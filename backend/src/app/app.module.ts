import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from '../configs/config.module';
import { DocumentsModule } from '../modules/documents/documents.module';
import { IngestionModule } from '../modules/ingestion/ingestion.module';
import { RagModule } from '../modules/rag/rag.module';
import { DatabaseModule } from '../modules/database/database.module';
import { ChatModule } from '../modules/chat/chat.module';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    DocumentsModule,
    IngestionModule,
    RagModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
