import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('story_chunks')
export class StoryChunk {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'uuid' })
    docId: string;

    @Column({ type: 'text' })
    chunk: string;

    @Column({ type: 'vector', length: 768 })
    embedding: string;

    @CreateDateColumn()
    createdAt: Date;
}

