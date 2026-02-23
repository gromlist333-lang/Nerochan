import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { readingCompleteSchema, readingProgressSchema } from '@nero/shared';
import { CurrentUserId } from '@/common/current-user-id';
import { ZodValidationPipe } from '@/common/zod-validation.pipe';
import { ReadingService } from './reading.service';

@Controller('reading')
export class ReadingController {
  constructor(private readonly readingService: ReadingService) {}

  @Post('progress')
  @UsePipes(new ZodValidationPipe(readingProgressSchema))
  saveProgress(@CurrentUserId() userId: number, @Body() body: { chapterId: number; scrollPercent: number; timeSpentSec: number; isCompleted?: boolean }) {
    return this.readingService.saveProgress(userId, body);
  }

  @Post('complete')
  @UsePipes(new ZodValidationPipe(readingCompleteSchema))
  complete(@CurrentUserId() userId: number, @Body() body: { chapterId: number; scrollPercent: number; timeSpentSec: number }) {
    return this.readingService.complete(userId, body);
  }
}
