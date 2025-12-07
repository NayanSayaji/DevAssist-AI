import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat } from '../entities/chat.entity';

@Injectable()
export class ChatRepository {
    constructor(
        @InjectRepository(Chat)
        private readonly repository: Repository<Chat>,
    ) { }

    async create(chat: Partial<Chat>): Promise<Chat | null> {
        const entity = this.repository.create(chat);
        return this.repository.save(entity);
    }

    async findById(id: string): Promise<Chat | null> {
        return this.repository.findOne({
            where: { id },
            relations: ['messages'],
            order: { createdAt: 'DESC' },
        });
    }

    async findAll(): Promise<Chat[]> {
        return this.repository.find({
            order: { updatedAt: 'DESC' },
        });
    }

    async findAllPaginated(
        page: number = 1,
        limit: number = 10,
    ): Promise<{ chats: Chat[]; total: number }> {
        const skip = (page - 1) * limit;
        const [chats, total] = await this.repository.findAndCount({
            order: { updatedAt: 'DESC' },
            skip,
            take: limit,
        });

        return { chats, total };
    }

    async update(id: string, updates: Partial<Chat>): Promise<Chat | null> {
        await this.repository.update(id, updates);
        return this.findById(id);
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }
}

