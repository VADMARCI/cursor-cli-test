import { Controller, Get, Post, Param, Query, UseGuards, Request, Body } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JLPTLevel, LessonCategory } from '@prisma/client';

@Controller('lessons')
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @Get()
  async findAll(
    @Query('category') category?: LessonCategory,
    @Query('jlptLevel') jlptLevel?: JLPTLevel,
    @Request() req?: any
  ) {
    const userId = req?.user?.userId;
    return this.lessonsService.findAll({ category, jlptLevel, userId });
  }

  @Get(':id')
  async findById(@Param('id') id: string, @Request() req?: any) {
    const userId = req?.user?.userId;
    return this.lessonsService.findById(id, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/start')
  async startLesson(@Request() req: any, @Param('id') id: string) {
    return this.lessonsService.startLesson(req.user.userId, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/complete')
  async completeLesson(@Request() req: any, @Param('id') id: string) {
    return this.lessonsService.completeLesson(req.user.userId, id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('user/progress')
  async getUserProgress(@Request() req: any) {
    return this.lessonsService.getUserProgress(req.user.userId);
  }

  @Get(':id/tasks')
  async getLessonTasks(@Param('id') id: string, @Request() req?: any) {
    const userId = req?.user?.userId;
    return this.lessonsService.getLessonTasks(id, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/tasks/:taskId/submit')
  async submitTaskAnswer(
    @Request() req: any,
    @Param('id') lessonId: string,
    @Param('taskId') taskId: string,
    @Body() body: { answer: string }
  ) {
    return this.lessonsService.submitTaskAnswer(req.user.userId, lessonId, taskId, body.answer);
  }

  @Post('seed')
  async seed() {
    return this.lessonsService.seedLessons();
  }
}
