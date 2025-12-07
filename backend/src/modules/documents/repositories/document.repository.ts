import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from '../../database/entities/document.entity';

@Injectable()
export class DocumentRepository {
    constructor(
        @InjectRepository(Document)
        private readonly repository: Repository<Document>,
    ) { }

    async create(document: Partial<Document>): Promise<Document> {
        const entity = this.repository.create(document);
        return this.repository.save(entity);
    }

    async findById(id: string): Promise<Document | null> {
        return this.repository.findOne({ where: { id } });
    }

  async findAll(): Promise<Document[]> {
    return this.repository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ documents: Document[]; total: number }> {
    const skip = (page - 1) * limit;
    const [documents, total] = await this.repository.findAndCount({
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return { documents, total };
  }

    async update(id: string, updates: Partial<Document>): Promise<Document | null> {
        await this.repository.update(id, updates);
        return this.findById(id);
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }
}

