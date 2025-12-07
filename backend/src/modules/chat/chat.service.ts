import { Injectable, NotFoundException } from '@nestjs/common';
import { ChatRepository } from './repositories/chat.repository';
import { MessageRepository } from './repositories/message.repository';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
import { MessageResponseDto } from './dto/message-response.dto';

@Injectable()
export class ChatService {
    constructor(
        private readonly chatRepository: ChatRepository,
        private readonly messageRepository: MessageRepository,
    ) { }

    async createChat(dto: CreateChatDto): Promise<ChatResponseDto> {
        const chat = await this.chatRepository.create({
            title: dto.title,
        });

        return this.toChatDto(chat);
    }

    async getChat(id: string): Promise<ChatResponseDto> {
        const chat = await this.chatRepository.findById(id);
        if (!chat) {
            throw new NotFoundException(`Chat with ID ${id} not found`);
        }
        return this.toChatDto(chat);
    }

    async listChats(
        page: number = 1,
        limit: number = 10,
    ): Promise<{
        chats: ChatResponseDto[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    }> {
        const { chats, total } = await this.chatRepository.findAllPaginated(page, limit);
        const totalPages = Math.ceil(total / limit);

        return {
            chats: chats.map(this.toChatDto),
            total,
            page,
            limit,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        };
    }

    async getMessages(
        chatId: string,
        page: number = 1,
        limit: number = 20,
    ): Promise<{
        messages: MessageResponseDto[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    }> {
        // Verify chat exists
        const chat = await this.chatRepository.findById(chatId);
        if (!chat) {
            throw new NotFoundException(`Chat with ID ${chatId} not found`);
        }

        const { messages, total } = await this.messageRepository.findByChatIdPaginated(
            chatId,
            page,
            limit,
        );

        const totalPages = Math.ceil(total / limit);

        return {
            messages: messages.map(this.toMessageDto),
            total,
            page,
            limit,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        };
    }

    async addMessage(
        chatId: string,
        role: 'user' | 'assistant',
        content: string,
        sources?: any[],
    ): Promise<MessageResponseDto> {
        // Verify chat exists
        const chat = await this.chatRepository.findById(chatId);
        if (!chat) {
            throw new NotFoundException(`Chat with ID ${chatId} not found`);
        }

        // Update chat's updatedAt timestamp
        await this.chatRepository.update(chatId, {});

        const message = await this.messageRepository.create({
            chatId,
            role,
            content,
            sources: sources || null,
        });

        return this.toMessageDto(message);
    }

    async updateChat(id: string, dto: UpdateChatDto): Promise<ChatResponseDto> {
        const chat = await this.chatRepository.findById(id);
        if (!chat) {
            throw new NotFoundException(`Chat with ID ${id} not found`);
        }

        const updatedChat = await this.chatRepository.update(id, {
            title: dto.title,
        });

        if (!updatedChat) {
            throw new NotFoundException(`Chat with ID ${id} not found`);
        }

        return this.toChatDto(updatedChat);
    }

    async deleteChat(id: string): Promise<void> {
        const chat = await this.chatRepository.findById(id);
        if (!chat) {
            throw new NotFoundException(`Chat with ID ${id} not found`);
        }
        await this.chatRepository.delete(id);
    }

    private toChatDto(chat: any): ChatResponseDto {
        return {
            id: chat.id,
            title: chat.title,
            createdAt: chat.createdAt,
            updatedAt: chat.updatedAt,
        };
    }

    private toMessageDto(message: any): MessageResponseDto {
        return {
            id: message.id,
            chatId: message.chatId,
            role: message.role,
            content: message.content,
            sources: message.sources,
            createdAt: message.createdAt,
        };
    }
}

