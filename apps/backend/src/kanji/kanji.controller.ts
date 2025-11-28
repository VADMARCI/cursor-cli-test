import {
  Controller,
  Get,
  Post,
  Put,
  Query,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { KanjiService } from './kanji.service';
import { JLPTLevel } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('kanji')
export class KanjiController {
  constructor(private kanjiService: KanjiService) {}

  @Get('level/:level')
  async findByLevel(
    @Param('level') level: JLPTLevel,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.kanjiService.findAllByLevel(
      level,
      skip ? parseInt(skip) : 0,
      take ? parseInt(take) : 50,
    );
  }

  @Get('coverage/:level')
  @UseGuards(JwtAuthGuard)
  async getLevelCoverage(
    @Param('level') level: JLPTLevel,
    @Query('userId') userId?: string,
  ) {
    return this.kanjiService.getLevelCoverage(level, userId);
  }

  @Get('character/:character')
  async findByCharacter(@Param('character') character: string) {
    return this.kanjiService.findByCharacter(character);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.kanjiService.findById(id);
  }

  @Get('radical/:id')
  async getRadicalById(@Param('id') id: string) {
    return this.kanjiService.getRadicalById(id);
  }

  @Get('radical/character/:character')
  async getRadicalByCharacter(@Param('character') character: string) {
    return this.kanjiService.getRadicalByCharacter(character);
  }

  @Put(':id/progress')
  @UseGuards(JwtAuthGuard)
  async updateProgress(
    @Param('id') kanjiId: string,
    @Query('userId') userId: string,
    @Body()
    data: {
      mastery?: number;
      meaningKnown?: boolean;
      readingKnown?: boolean;
      vocabKnown?: boolean;
    },
  ) {
    return this.kanjiService.updateProgress(userId, kanjiId, data);
  }
}
