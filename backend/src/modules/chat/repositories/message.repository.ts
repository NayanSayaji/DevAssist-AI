import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../entities/message.entity';

@Injectable()
export class MessageRepository {
  constructor(
    @InjectRepository(Message)
    private readonly repository: Repository<Message>,
  ) {}

  async create(message: Partial<Message>): Promise<Message> {
    const entity = this.repository.create(message);
    return this.repository.save(entity);
  }

  async createMany(messages: Partial<Message>[]): Promise<Message[]> {
    const entities = this.repository.create(messages);
    return this.repository.save(entities);
  }

  async findByChatId(chatId: string): Promise<Message[]> {
    return this.repository.find({
      where: { chatId },
      order: { createdAt: 'ASC' },
    });
  }

  async findByChatIdPaginated(
    chatId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ messages: Message[]; total: number }> {
    const skip = (page - 1) * limit;
    const [messages, total] = await this.repository.findAndCount({
      where: { chatId },
      order: { createdAt: 'ASC' },
      skip,
      take: limit,
    });

    return { messages, total };
  }

  async deleteByChatId(chatId: string): Promise<void> {
    await this.repository.delete({ chatId });
  }
}

