import { Controller, Get, Post, Param, Query, UseGuards, Request } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JLPTLevel, LessonCategory } from '@prisma/client';

@Controller('lessons')
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @Get()
  async findAll(
    @Query('category') category?: LessonCategory,
    @Query('jlptLevel') jlptLevel?: JLPTLevel
  ) {
    return this.lessonsService.findAll({ category, jlptLevel });
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.lessonsService.findById(id);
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

  @Post('seed')
  async seed() {
    return this.lessonsService.seedLessons();
  }
}
