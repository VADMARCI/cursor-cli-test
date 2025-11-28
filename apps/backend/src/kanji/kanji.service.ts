import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JLPTLevel } from '@prisma/client';

@Injectable()
export class KanjiService {
  constructor(private prisma: PrismaService) {}

  async findAllByLevel(level: JLPTLevel, skip = 0, take = 50) {
    const [items, total] = await Promise.all([
      this.prisma.kanji.findMany({
        where: {
          levels: {
            some: { level },
          },
        },
        include: {
          levels: {
            where: { level },
          },
          radicals: {
            include: {
              radical: true,
            },
          },
          vocab: {
            where: level ? { level } : undefined,
            take: 10,
            orderBy: { priority: 'desc' },
          },
        },
        skip,
        take,
        orderBy: {
          levels: {
            _count: 'asc',
          },
        },
      }),
      this.prisma.kanji.count({
        where: {
          levels: {
            some: { level },
          },
        },
      }),
    ]);

    return { items, total, skip, take };
  }

  async findById(id: string) {
    return this.prisma.kanji.findUnique({
      where: { id },
      include: {
        levels: true,
        radicals: {
          include: {
            radical: true,
          },
          orderBy: { order: 'asc' },
        },
        vocab: {
          orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
          take: 10,
        },
      },
    });
  }

  async findByCharacter(character: string) {
    return this.prisma.kanji.findUnique({
      where: { character },
      include: {
        levels: true,
        radicals: {
          include: {
            radical: true,
          },
          orderBy: { order: 'asc' },
        },
        vocab: {
          orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
          take: 10,
        },
      },
    });
  }

  async getRadicalById(id: string) {
    return this.prisma.radical.findUnique({
      where: { id },
      include: {
        kanji: {
          include: {
            kanji: {
              include: {
                levels: true,
              },
            },
          },
        },
      },
    });
  }

  async getRadicalByCharacter(character: string) {
    return this.prisma.radical.findUnique({
      where: { character },
      include: {
        kanji: {
          include: {
            kanji: {
              include: {
                levels: true,
              },
            },
          },
        },
      },
    });
  }

  async getLevelCoverage(level: JLPTLevel, userId?: string) {
    const kanji = await this.prisma.kanji.findMany({
      where: {
        levels: {
          some: { level },
        },
      },
      include: {
        levels: {
          where: { level },
        },
        progress: userId
          ? {
              where: { userId },
              take: 1,
            }
          : false,
      },
    });

    const total = kanji.length;
    let mastered = 0;
    let meaningKnown = 0;
    let readingKnown = 0;
    let vocabKnown = 0;

    kanji.forEach((k) => {
      const progress = k.progress?.[0];
      if (progress) {
        if (progress.mastery >= 80) mastered++;
        if (progress.meaningKnown) meaningKnown++;
        if (progress.readingKnown) readingKnown++;
        if (progress.vocabKnown) vocabKnown++;
      }
    });

    return {
      total,
      mastered,
      meaningKnown,
      readingKnown,
      vocabKnown,
      masteryPercentage: total > 0 ? (mastered / total) * 100 : 0,
      meaningPercentage: total > 0 ? (meaningKnown / total) * 100 : 0,
      readingPercentage: total > 0 ? (readingKnown / total) * 100 : 0,
      vocabPercentage: total > 0 ? (vocabKnown / total) * 100 : 0,
    };
  }

  async updateProgress(
    userId: string,
    kanjiId: string,
    data: {
      mastery?: number;
      meaningKnown?: boolean;
      readingKnown?: boolean;
      vocabKnown?: boolean;
    },
  ) {
    return this.prisma.kanjiProgress.upsert({
      where: {
        userId_kanjiId: {
          userId,
          kanjiId,
        },
      },
      update: {
        ...data,
        lastReviewedAt: new Date(),
        updatedAt: new Date(),
      },
      create: {
        userId,
        kanjiId,
        ...data,
        lastReviewedAt: new Date(),
      },
    });
  }

  async createKanji(data: {
    character: string;
    meanings: string[];
    onyomi: string[];
    kunyomi: string[];
    strokeCount: number;
    frequency?: number;
    mnemonic?: string;
    etymology?: string;
    strokeOrder?: any;
    levels?: { level: JLPTLevel; order: number }[];
  }) {
    const { levels, ...kanjiData } = data;

    return this.prisma.kanji.create({
      data: {
        ...kanjiData,
        levels: levels
          ? {
              create: levels,
            }
          : undefined,
      },
      include: {
        levels: true,
      },
    });
  }

  async createRadical(data: {
    character: string;
    name: string;
    meaning: string;
    strokeCount: number;
    code?: string;
    strokeOrder?: any;
  }) {
    return this.prisma.radical.create({ data });
  }

  async linkKanjiToRadical(
    kanjiId: string,
    radicalId: string,
    order?: number,
  ) {
    return this.prisma.kanjiRadical.create({
      data: {
        kanjiId,
        radicalId,
        order,
      },
    });
  }

  async addKanjiVocab(data: {
    kanjiId: string;
    word: string;
    reading: string;
    meaning: string;
    level?: JLPTLevel;
    priority?: boolean;
  }) {
    return this.prisma.kanjiVocab.create({ data });
  }
}
