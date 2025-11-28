import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JLPTLevel, LessonCategory, LessonStatus } from '@prisma/client';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { category?: LessonCategory; jlptLevel?: JLPTLevel; userId?: string }) {
    const { category, jlptLevel, userId } = params;

    const where: any = {};
    if (category) where.category = category;
    if (jlptLevel) where.jlptLevel = jlptLevel;

    const lessons = await this.prisma.lesson.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        vocabulary: {
          include: {
            vocabulary: true,
          },
        },
        ...(userId && {
          progress: {
            where: { userId },
          },
        }),
      },
    });

    return lessons.map((lesson) => ({
      ...lesson,
      vocabularyCount: lesson.vocabulary.length,
      userProgress: userId ? lesson.progress?.[0] : undefined,
    }));
  }

  async findById(id: string, userId?: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        vocabulary: {
          include: {
            vocabulary: true,
          },
          orderBy: { order: 'asc' },
        },
        ...(userId && {
          progress: {
            where: { userId },
          },
        }),
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return {
      ...lesson,
      userProgress: userId ? lesson.progress?.[0] : undefined,
    };
  }

  async startLesson(userId: string, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      update: {
        status: LessonStatus.IN_PROGRESS,
      },
      create: {
        userId,
        lessonId,
        status: LessonStatus.IN_PROGRESS,
      },
    });
  }

  async completeLesson(userId: string, lessonId: string, score?: number) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Update streak
    await this.updateStreak(userId);

    return this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      update: {
        status: LessonStatus.COMPLETED,
        completedAt: new Date(),
        score,
      },
      create: {
        userId,
        lessonId,
        status: LessonStatus.COMPLETED,
        completedAt: new Date(),
        score,
      },
    });
  }

  private async updateStreak(userId: string) {
    const streak = await this.prisma.streak.findUnique({
      where: { userId },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (streak) {
      const lastActivity = new Date(streak.lastActivityDate);
      lastActivity.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor(
        (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
      );

      let newStreak = streak.currentStreak;
      if (dayDiff === 1) {
        newStreak += 1;
      } else if (dayDiff > 1) {
        newStreak = 1;
      }

      await this.prisma.streak.update({
        where: { userId },
        data: {
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, streak.longestStreak),
          lastActivityDate: new Date(),
        },
      });
    }
  }

  async getUserProgress(userId: string) {
    return this.prisma.lessonProgress.findMany({
      where: { userId },
      include: {
        lesson: true,
      },
    });
  }

  async seedLessons() {
    const lessons = [
      {
        title: 'Introduction to Hiragana',
        description: 'Learn the basics of the Japanese hiragana alphabet',
        category: LessonCategory.ALPHABET,
        jlptLevel: JLPTLevel.N5,
        order: 1,
        duration: 30,
        content: `# Introduction to Hiragana

Hiragana (ひらがな) is one of the three writing systems in Japanese. It consists of 46 basic characters, each representing a syllable.

## Why Learn Hiragana?

- It's the foundation of Japanese writing
- Used for native Japanese words
- Essential for reading and writing

## The A-row (あ行)

| Character | Romaji | Sound |
|-----------|--------|-------|
| あ | a | ah |
| い | i | ee |
| う | u | oo |
| え | e | eh |
| お | o | oh |

## Practice Tips

1. Write each character multiple times
2. Use flashcards for memorization
3. Practice reading simple words`,
      },
      {
        title: 'Basic Greetings',
        description: 'Learn essential Japanese greetings for everyday situations',
        category: LessonCategory.VOCABULARY,
        jlptLevel: JLPTLevel.N5,
        order: 2,
        duration: 20,
        content: `# Basic Japanese Greetings

Master these essential greetings to start communicating in Japanese!

## Common Greetings

### おはようございます (Ohayou gozaimasu)
Good morning (polite)

### こんにちは (Konnichiwa)
Hello / Good afternoon

### こんばんは (Konbanwa)
Good evening

### さようなら (Sayounara)
Goodbye

### ありがとうございます (Arigatou gozaimasu)
Thank you very much (polite)

## Practice Exercise

Try using these greetings throughout your day!`,
      },
      {
        title: 'Numbers 1-10',
        description: 'Learn to count from 1 to 10 in Japanese',
        category: LessonCategory.VOCABULARY,
        jlptLevel: JLPTLevel.N5,
        order: 3,
        duration: 15,
        content: `# Japanese Numbers 1-10

Learning numbers is essential for everyday conversations!

## The Numbers

| Number | Kanji | Hiragana | Romaji |
|--------|-------|----------|--------|
| 1 | 一 | いち | ichi |
| 2 | 二 | に | ni |
| 3 | 三 | さん | san |
| 4 | 四 | よん/し | yon/shi |
| 5 | 五 | ご | go |
| 6 | 六 | ろく | roku |
| 7 | 七 | なな/しち | nana/shichi |
| 8 | 八 | はち | hachi |
| 9 | 九 | きゅう/く | kyuu/ku |
| 10 | 十 | じゅう | juu |

## Note on 4, 7, and 9

These numbers have two readings. The alternative readings (shi, shichi, ku) are sometimes avoided because they sound like words for death (死) and suffering (苦).`,
      },
    ];

    for (const lesson of lessons) {
      await this.prisma.lesson.upsert({
        where: { id: lesson.title.toLowerCase().replace(/\s+/g, '-') },
        update: lesson,
        create: {
          id: lesson.title.toLowerCase().replace(/\s+/g, '-'),
          ...lesson,
        },
      });
    }

    return { seeded: lessons.length };
  }
}
