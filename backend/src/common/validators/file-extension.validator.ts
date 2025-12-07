import {
    PipeTransform,
    Injectable,
    BadRequestException,
} from '@nestjs/common';

@Injectable()
export class FileExtensionValidator implements PipeTransform {
    constructor(private readonly allowedExtensions: string[]) { }

    transform(value: Express.Multer.File) {
        if (!value) {
            throw new BadRequestException('File is required');
        }

        const fileExtension = value.originalname
            .split('.')
            .pop()
            ?.toLowerCase();

        if (!fileExtension) {
            throw new BadRequestException('File must have an extension');
        }

        if (!this.allowedExtensions.includes(fileExtension)) {
            throw new BadRequestException(
                `File type .${fileExtension} is not allowed. Allowed types: ${this.allowedExtensions.join(', ')}`,
            );
        }

        return value;
    }
}

