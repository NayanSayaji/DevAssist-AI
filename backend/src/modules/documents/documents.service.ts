import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { DocumentRepository } from './repositories/document.repository';
import { FILE_CONSTANTS, DOCUMENT_STATUS } from '../../common/constants/app.constants';
import { UploadDocumentResponseDto } from './dto/upload-document.dto';
import { DocumentResponseDto } from './dto/document-response.dto';

@Injectable()
export class DocumentsService {
  private readonly uploadsDir = path.join(process.cwd(), FILE_CONSTANTS.UPLOADS_DIR);

  constructor(private readonly documentRepository: DocumentRepository) {
    // Ensure uploads directory exists
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async uploadDocument(file: Express.Multer.File): Promise<UploadDocumentResponseDto> {
    const docId = uuidv4();
    const fileExtension = path.extname(file.originalname);
    const fileName = `${docId}${fileExtension}`;
    const filePath = path.join(this.uploadsDir, fileName);

    // Save file to disk
    fs.writeFileSync(filePath, file.buffer);

    // Store document metadata in database
    const document = await this.documentRepository.create({
      id: docId,
      fileName: file.originalname,
      fileType: fileExtension.substring(1),
      fileSize: file.size,
      filePath,
      status: DOCUMENT_STATUS.PENDING,
    });

    return {
      docId: document.id,
      fileName: document.fileName,
      fileSize: document.fileSize,
    };
  }

  async uploadMultipleDocuments(
    files: Express.Multer.File[],
  ): Promise<{ documents: UploadDocumentResponseDto[]; successful: number; failed: number }> {
    const results: UploadDocumentResponseDto[] = [];
    let successful = 0;
    let failed = 0;

    for (const file of files) {
      try {
        // Validate file extension
        const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
        if (!fileExtension || !FILE_CONSTANTS.ALLOWED_FILE_TYPES.includes(fileExtension as any)) {
          failed++;
          continue;
        }

        // Validate file size
        if (file.size > FILE_CONSTANTS.MAX_FILE_SIZE) {
          failed++;
          continue;
        }

        const result = await this.uploadDocument(file);
        results.push(result);
        successful++;
      } catch (error) {
        failed++;
        console.error(`Failed to upload ${file.originalname}:`, error);
      }
    }

    return {
      documents: results,
      successful,
      failed,
    };
  }

  async listDocuments(): Promise<DocumentResponseDto[]> {
    const documents = await this.documentRepository.findAll();
    return documents.map(this.toDto);
  }

  async listDocumentsPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    documents: DocumentResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    const { documents, total } = await this.documentRepository.findAllPaginated(
      page,
      limit,
    );

    const totalPages = Math.ceil(total / limit);

    return {
      documents: documents.map(this.toDto),
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async getDocument(id: string): Promise<DocumentResponseDto> {
    const document = await this.documentRepository.findById(id);
    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }
    return this.toDto(document);
  }

  async updateDocumentStatus(id: string, status: string): Promise<void> {
    await this.documentRepository.update(id, { status });
  }

  getDocumentPath(docId: string): string | null {
    const files = fs.readdirSync(this.uploadsDir);
    const file = files.find((f) => f.startsWith(docId));
    return file ? path.join(this.uploadsDir, file) : null;
  }

  async getDocumentContent(id: string): Promise<{ content: string; fileName: string; fileType: string }> {
    const document = await this.documentRepository.findById(id);
    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    const filePath = this.getDocumentPath(id);
    if (!filePath || !fs.existsSync(filePath)) {
      throw new NotFoundException(`Document file not found for ID ${id}`);
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    return {
      content,
      fileName: document.fileName,
      fileType: document.fileType,
    };
  }

  private toDto(document: any): DocumentResponseDto {
    return {
      id: document.id,
      fileName: document.fileName,
      fileType: document.fileType,
      fileSize: document.fileSize,
      filePath: document.filePath,
      status: document.status,
      createdAt: document.createdAt,
    };
  }
}

