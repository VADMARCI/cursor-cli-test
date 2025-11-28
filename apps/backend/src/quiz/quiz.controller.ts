import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JLPTLevel, QuizCategory } from '@prisma/client';

@Controller('quiz')
export class QuizController {
  constructor(private quizService: QuizService) {}

  @Get()
  async findAll(
    @Query('jlptLevel') jlptLevel?: JLPTLevel,
    @Query('category') category?: QuizCategory
  ) {
    return this.quizService.findAll({ jlptLevel, category });
  }

  @Get('practice')
  @UseGuards(JwtAuthGuard)
  async generatePractice(@Request() req: any, @Query('count') count?: string) {
    return this.quizService.generatePracticeQuiz(
      req.user.userId,
      count ? parseInt(count) : undefined
    );
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.quizService.findById(id);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  async submitQuiz(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { answers: Record<string, string>; timeTaken?: number }
  ) {
    return this.quizService.submitQuiz(req.user.userId, id, body.answers, body.timeTaken);
  }

  @Get('attempts/me')
  @UseGuards(JwtAuthGuard)
  async getMyAttempts(@Request() req: any, @Query('quizId') quizId?: string) {
    return this.quizService.getUserAttempts(req.user.userId, quizId);
  }

  @Post('seed')
  async seed() {
    return this.quizService.seedQuizzes();
  }
}
