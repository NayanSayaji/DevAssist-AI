import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Query,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { ErrorResponseDto } from '../../common/dto/base-response.dto';
import { PaginationDto, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { API_PATHS, API_TAGS } from '../../common/constants/api.constants';

@ApiTags(API_TAGS.CHAT)
@Controller(API_PATHS.CHAT)
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new chat' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Chat created successfully',
    type: ChatResponseDto,
  })
  async createChat(
    @Body() dto: CreateChatDto,
  ): Promise<ChatResponseDto> {
    const chat = await this.chatService.createChat(dto);
    return chat;
  }

  @Get()
  @ApiOperation({ summary: 'List all chats with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of chats',
    type: PaginatedResponseDto<ChatResponseDto>,
  })
  async listChats(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<ChatResponseDto>> {
    const { chats, ...result } = await this.chatService.listChats(
      pagination.page,
      pagination.limit,
    );
    return { ...result, data: chats };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get chat by ID' })
  @ApiParam({ name: 'id', description: 'Chat ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Chat details',
    type: ChatResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Chat not found',
    type: ErrorResponseDto,
  })
  async getChat(
    @Param('id') id: string,
  ): Promise<ChatResponseDto> {
    const chat = await this.chatService.getChat(id);
    return chat;
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a chat' })
  @ApiParam({ name: 'id', description: 'Chat ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Chat updated successfully',
    type: ChatResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Chat not found',
    type: ErrorResponseDto,
  })
  async updateChat(
    @Param('id') id: string,
    @Body() dto: UpdateChatDto,
  ): Promise<ChatResponseDto> {
    const chat = await this.chatService.updateChat(id, dto);
    return chat;
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get messages for a chat with pagination' })
  @ApiParam({ name: 'id', description: 'Chat ID' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated messages',
    type: PaginatedResponseDto<MessageResponseDto>,
  })
  async getMessages(
    @Param('id') id: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<MessageResponseDto>> {
    const { messages, ...result } = await this.chatService.getMessages(
      id,
      pagination.page,
      pagination.limit,
    );
    return { ...result, data: messages }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a chat' })
  @ApiParam({ name: 'id', description: 'Chat ID' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Chat deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Chat not found',
    type: ErrorResponseDto,
  })
  async deleteChat(@Param('id') id: string): Promise<any> {
    await this.chatService.deleteChat(id);
    return { message: 'Chat deleted successfully', statusCode: HttpStatus.NO_CONTENT };
  }
}

