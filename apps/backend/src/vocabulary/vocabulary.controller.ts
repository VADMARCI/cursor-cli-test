import { Controller, Get, Post, Query, Param } from '@nestjs/common';
import { VocabularyService } from './vocabulary.service';
import { JLPTLevel, VocabCategory } from '@prisma/client';

@Controller('vocabulary')
export class VocabularyController {
  constructor(private vocabularyService: VocabularyService) {}

  @Get()
  async findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('category') category?: VocabCategory,
    @Query('jlptLevel') jlptLevel?: JLPTLevel,
    @Query('search') search?: string
  ) {
    return this.vocabularyService.findAll({
      skip: skip ? parseInt(skip) : undefined,
      take: take ? parseInt(take) : undefined,
      category,
      jlptLevel,
      search,
    });
  }

  @Get('categories')
  async getCategories() {
    return this.vocabularyService.getCategories();
  }

  @Get('hiragana')
  async getHiragana() {
    return this.vocabularyService.getHiragana();
  }

  @Get('katakana')
  async getKatakana() {
    return this.vocabularyService.getKatakana();
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.vocabularyService.findById(id);
  }

  @Post('seed')
  async seed() {
    return this.vocabularyService.seedBasicVocabulary();
  }
}
