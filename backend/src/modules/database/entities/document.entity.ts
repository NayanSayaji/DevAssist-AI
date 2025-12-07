import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('documents')
export class Document {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 255 })
    fileName: string;

    @Column({ type: 'varchar', length: 50 })
    fileType: string;

    @Column({ type: 'bigint' })
    fileSize: number;

    @Column({ type: 'varchar', length: 500 })
    filePath: string;

    @Column({ type: 'varchar', length: 50, default: 'pending' })
    status: string; // pending, processing, completed, failed

    @CreateDateColumn()
    createdAt: Date;
}

