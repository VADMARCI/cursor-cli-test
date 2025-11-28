import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private progressService: ProgressService) {}

  @Get()
  async getUserProgress(@Request() req: any) {
    return this.progressService.getUserVocabularyProgress(req.user.userId);
  }

  @Get('stats')
  async getStats(@Request() req: any) {
    return this.progressService.getProgressStats(req.user.userId);
  }

  @Get('review-queue')
  async getReviewQueue(@Request() req: any, @Query('limit') limit?: string) {
    return this.progressService.getReviewQueue(
      req.user.userId,
      limit ? parseInt(limit) : undefined
    );
  }

  @Post('update')
  async updateProgress(
    @Request() req: any,
    @Body() body: { vocabularyId: string; isCorrect: boolean }
  ) {
    return this.progressService.updateVocabularyProgress(
      req.user.userId,
      body.vocabularyId,
      body.isCorrect
    );
  }
}
