import {
  Controller,
  Post,
  Get,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  ParseFilePipe,
  MaxFileSizeValidator,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { UploadDocumentResponseDto } from './dto/upload-document.dto';
import { UploadDocumentsResponseDto } from './dto/upload-documents.dto';
import { DocumentResponseDto } from './dto/document-response.dto';
import { ErrorResponseDto } from '../../common/dto/base-response.dto';
import { PaginationDto, PaginatedResponseDto } from '../../common/dto/pagination.dto';
import { FILE_CONSTANTS } from '../../common/constants/app.constants';
import { API_TAGS } from '../../common/constants/api.constants';
import { FileExtensionValidator } from '../../common/validators/file-extension.validator';

@ApiTags(API_TAGS.DOCUMENTS)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload multiple documents' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Documents uploaded successfully',
    type: UploadDocumentsResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid files',
    type: ErrorResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files', 10)) // Allow up to 10 files
  async uploadDocuments(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: FILE_CONSTANTS.MAX_FILE_SIZE }),
        ],
        fileIsRequired: false, // Allow empty array
      }),
    )
    files: Express.Multer.File[],
  ): Promise<UploadDocumentsResponseDto> {
    if (!files || files.length === 0) {
      throw new Error('No files provided');
    }

    // Validate file extensions
    const validatedFiles = files
      .map((file) => {
        try {
          return new FileExtensionValidator(
            FILE_CONSTANTS.ALLOWED_FILE_TYPES as unknown as string[],
          ).transform(file);
        } catch (error) {
          return null;
        }
      })
      .filter((file) => file !== null) as Express.Multer.File[];

    const result = await this.documentsService.uploadMultipleDocuments(validatedFiles);

    return {
      documents: result.documents,
      total: files.length,
      successful: result.successful,
      failed: result.failed,
    };
  }

  @Post('single')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload a single document' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Document uploaded successfully',
    type: UploadDocumentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid file',
    type: ErrorResponseDto,
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: FILE_CONSTANTS.MAX_FILE_SIZE }),
        ],
      }),
    )
    file: Express.Multer.File,
  ): Promise<UploadDocumentResponseDto> {
    const validatedFile = new FileExtensionValidator(
      FILE_CONSTANTS.ALLOWED_FILE_TYPES as unknown as string[],
    ).transform(file);
    const result = await this.documentsService.uploadDocument(validatedFile);
    return result;
  }

  @Get()
  @ApiOperation({ summary: 'List all documents with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of documents',
    type: PaginatedResponseDto<DocumentResponseDto>,
  })
  async listDocuments(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<DocumentResponseDto>> {
    const { documents, ...result } = await this.documentsService.listDocumentsPaginated(
      pagination.page,
      pagination.limit,
    );

    return { ...result, data: documents };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document by ID' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Document details',
    type: DocumentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Document not found',
    type: ErrorResponseDto,
  })
  async getDocument(
    @Param('id') id: string,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentsService.getDocument(id);
    return document;
  }

  @Get(':id/content')
  @ApiOperation({ summary: 'Get document content' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Document content',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Document not found',
    type: ErrorResponseDto,
  })
  async getDocumentContent(
    @Param('id') id: string,
  ): Promise<{ content: string; fileName: string; fileType: string }> {
    return await this.documentsService.getDocumentContent(id);
  }
}

