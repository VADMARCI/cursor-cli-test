import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JLPTLevel, VocabCategory } from '@prisma/client';

@Injectable()
export class VocabularyService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    category?: VocabCategory;
    jlptLevel?: JLPTLevel;
    search?: string;
  }) {
    const { skip = 0, take = 20, category, jlptLevel, search } = params;

    const where: any = {};
    if (category) where.category = category;
    if (jlptLevel) where.jlptLevel = jlptLevel;
    if (search) {
      where.OR = [
        { japanese: { contains: search, mode: 'insensitive' } },
        { hiragana: { contains: search, mode: 'insensitive' } },
        { romaji: { contains: search, mode: 'insensitive' } },
        { english: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.vocabulary.findMany({
        where,
        skip,
        take,
        orderBy: { japanese: 'asc' },
      }),
      this.prisma.vocabulary.count({ where }),
    ]);

    return { items, total, skip, take };
  }

  async findById(id: string) {
    return this.prisma.vocabulary.findUnique({
      where: { id },
    });
  }

  async getCategories() {
    return Object.values(VocabCategory);
  }

  async getByCategory(category: VocabCategory) {
    return this.prisma.vocabulary.findMany({
      where: { category },
      orderBy: { japanese: 'asc' },
    });
  }

  async getHiragana() {
    return this.prisma.vocabulary.findMany({
      where: { category: VocabCategory.HIRAGANA },
      orderBy: { romaji: 'asc' },
    });
  }

  async getKatakana() {
    return this.prisma.vocabulary.findMany({
      where: { category: VocabCategory.KATAKANA },
      orderBy: { romaji: 'asc' },
    });
  }

  async getReviewItems(userId: string, limit: number = 10) {
    // Get items that are due for review using spaced repetition
    return this.prisma.vocabulary.findMany({
      where: {
        progress: {
          some: {
            userId,
            nextReviewAt: { lte: new Date() },
          },
        },
      },
      include: {
        progress: {
          where: { userId },
        },
      },
      take: limit,
      orderBy: {
        progress: {
          _count: 'asc',
        },
      },
    });
  }

  async create(data: {
    japanese: string;
    hiragana: string;
    romaji: string;
    english: string;
    category: VocabCategory;
    jlptLevel: JLPTLevel;
    exampleSentence?: string;
    exampleTranslation?: string;
  }) {
    return this.prisma.vocabulary.create({ data });
  }

  async seedBasicVocabulary() {
    const hiragana = [
      {
        japanese: 'あ',
        hiragana: 'あ',
        romaji: 'a',
        english: 'a',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'い',
        hiragana: 'い',
        romaji: 'i',
        english: 'i',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'う',
        hiragana: 'う',
        romaji: 'u',
        english: 'u',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'え',
        hiragana: 'え',
        romaji: 'e',
        english: 'e',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'お',
        hiragana: 'お',
        romaji: 'o',
        english: 'o',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'か',
        hiragana: 'か',
        romaji: 'ka',
        english: 'ka',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'き',
        hiragana: 'き',
        romaji: 'ki',
        english: 'ki',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'く',
        hiragana: 'く',
        romaji: 'ku',
        english: 'ku',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'け',
        hiragana: 'け',
        romaji: 'ke',
        english: 'ke',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'こ',
        hiragana: 'こ',
        romaji: 'ko',
        english: 'ko',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'さ',
        hiragana: 'さ',
        romaji: 'sa',
        english: 'sa',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'し',
        hiragana: 'し',
        romaji: 'shi',
        english: 'shi',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'す',
        hiragana: 'す',
        romaji: 'su',
        english: 'su',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'せ',
        hiragana: 'せ',
        romaji: 'se',
        english: 'se',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: 'そ',
        hiragana: 'そ',
        romaji: 'so',
        english: 'so',
        category: VocabCategory.HIRAGANA,
        jlptLevel: JLPTLevel.N5,
      },
    ];

    const basicWords = [
      {
        japanese: '水',
        hiragana: 'みず',
        romaji: 'mizu',
        english: 'water',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
        exampleSentence: '水をください。',
        exampleTranslation: 'Please give me water.',
      },
      {
        japanese: '火',
        hiragana: 'ひ',
        romaji: 'hi',
        english: 'fire',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '山',
        hiragana: 'やま',
        romaji: 'yama',
        english: 'mountain',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '川',
        hiragana: 'かわ',
        romaji: 'kawa',
        english: 'river',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '空',
        hiragana: 'そら',
        romaji: 'sora',
        english: 'sky',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '猫',
        hiragana: 'ねこ',
        romaji: 'neko',
        english: 'cat',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
        exampleSentence: '猫が好きです。',
        exampleTranslation: 'I like cats.',
      },
      {
        japanese: '犬',
        hiragana: 'いぬ',
        romaji: 'inu',
        english: 'dog',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '食べる',
        hiragana: 'たべる',
        romaji: 'taberu',
        english: 'to eat',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '飲む',
        hiragana: 'のむ',
        romaji: 'nomu',
        english: 'to drink',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
      {
        japanese: '行く',
        hiragana: 'いく',
        romaji: 'iku',
        english: 'to go',
        category: VocabCategory.WORD,
        jlptLevel: JLPTLevel.N5,
      },
    ];

    const allVocab = [...hiragana, ...basicWords];

    for (const vocab of allVocab) {
      await this.prisma.vocabulary.upsert({
        where: { id: vocab.japanese },
        update: vocab,
        create: vocab,
      });
    }

    return { seeded: allVocab.length };
  }
}
