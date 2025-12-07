import { Injectable } from '@nestjs/common';

@Injectable()
export class ChunkService {
  private readonly chunkSize: number = 1000; // characters
  private readonly chunkOverlap: number = 200; // characters

  chunkText(text: string): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + this.chunkSize, text.length);
      let chunk = text.slice(start, end);

      // Try to break at sentence boundaries
      if (end < text.length) {
        const lastPeriod = chunk.lastIndexOf('.');
        const lastNewline = chunk.lastIndexOf('\n');
        const breakPoint = Math.max(lastPeriod, lastNewline);

        if (breakPoint > this.chunkSize * 0.5) {
          // Only break if we're past halfway point
          chunk = chunk.slice(0, breakPoint + 1);
          start += breakPoint + 1;
        } else {
          start = end - this.chunkOverlap;
        }
      } else {
        start = end;
      }

      chunks.push(chunk.trim());
    }

    return chunks.filter((chunk) => chunk.length > 0);
  }
}

